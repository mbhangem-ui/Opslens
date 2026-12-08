"use client";

import { useMemo } from "react";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import type { MiningEdge, MiningNode } from "@/lib/mining";

interface ActivityData {
  label: string;
  count: number;
  first: number;
  last: number;
}

function ActivityNode({ data }: NodeProps) {
  const activity = data as unknown as ActivityData;
  return (
    <div
      className={`pm-node${activity.first ? " is-start" : ""}${activity.last ? " is-end" : ""}`}
    >
      <Handle type="target" position={Position.Left} className="pm-handle" />
      <span className="pm-node-label">{activity.label}</span>
      <span className="pm-node-count">{activity.count}×</span>
      <Handle type="source" position={Position.Right} className="pm-handle" />
    </div>
  );
}

const nodeTypes = { activity: ActivityNode };

/** Above this, aggregate visual noise would make the map unreadable and slow. */
const MAX_NODES = 18;

interface ProcessMapProps {
  nodes: MiningNode[];
  edges: MiningEdge[];
}

export default function ProcessMap({ nodes, edges }: ProcessMapProps) {
  const { flowNodes, flowEdges, hidden } = useMemo(() => {
    const ranked = [...nodes]
      .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
      .slice(0, MAX_NODES);
    const visible = new Set(ranked.map((node) => node.id));
    const keptEdges = edges.filter(
      (edge) => visible.has(edge.source) && visible.has(edge.target)
    );
    return { ...layout(ranked, keptEdges), hidden: nodes.length - ranked.length };
  }, [nodes, edges]);

  return (
    <>
      {hidden > 0 && (
        <p className="pm-note">
          Showing the {MAX_NODES} most frequent activities ({hidden} more hidden to keep the map
          fast).
        </p>
      )}
      <div className="pm-wrap">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.3}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
      >
        <Background gap={26} color="rgba(20,17,35,.08)" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
    </>
  );
}

/** Simple layered layout: rank by BFS from start activities, back-edges just bend. */
function layout(
  nodes: MiningNode[],
  edges: MiningEdge[]
): { flowNodes: Node[]; flowEdges: Edge[] } {
  const outgoing = new Map<string, string[]>();
  for (const edge of edges) {
    const list = outgoing.get(edge.source) ?? [];
    if (!list.includes(edge.target)) list.push(edge.target);
    outgoing.set(edge.source, list);
  }

  const rank = new Map<string, number>();
  const queue: string[] = [];
  const starts = nodes.filter((node) => node.firstCount > 0);
  const seeds = starts.length > 0 ? starts : nodes.slice(0, 1);
  for (const seed of seeds) {
    rank.set(seed.id, 0);
    queue.push(seed.id);
  }

  while (queue.length > 0) {
    const id = queue.shift() as string;
    const current = rank.get(id) ?? 0;
    for (const next of outgoing.get(id) ?? []) {
      if (!rank.has(next)) {
        rank.set(next, current + 1);
        queue.push(next);
      }
    }
  }

  const maxRank = Math.max(0, ...rank.values());
  for (const node of nodes) {
    if (!rank.has(node.id)) rank.set(node.id, maxRank + 1);
  }

  const byRank = new Map<number, string[]>();
  for (const node of nodes) {
    const r = rank.get(node.id) ?? 0;
    const list = byRank.get(r) ?? [];
    list.push(node.id);
    byRank.set(r, list);
  }

  const xGap = 210;
  const yGap = 96;
  const positions = new Map<string, { x: number; y: number }>();
  for (const [r, ids] of byRank) {
    ids.forEach((id, index) => {
      positions.set(id, { x: r * xGap, y: (index - (ids.length - 1) / 2) * yGap });
    });
  }

  const flowNodes: Node[] = nodes.map((node) => ({
    id: node.id,
    type: "activity",
    position: positions.get(node.id) ?? { x: 0, y: 0 },
    data: {
      label: node.id,
      count: node.count,
      first: node.firstCount,
      last: node.lastCount,
    } satisfies ActivityData,
  }));

  const maxCount = Math.max(1, ...edges.map((edge) => edge.count));
  const flowEdges: Edge[] = edges.map((edge, index) => {
    const isRework = edge.reworkCount > 0;
    return {
      id: `edge-${index}-${edge.source}-${edge.target}`,
      source: edge.source,
      target: edge.target,
      type: "smoothstep",
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 14,
        height: 14,
        color: isRework ? "#d9584f" : "#8f8ac9",
      },
      style: {
        stroke: isRework ? "#d9584f" : "#8f8ac9",
        strokeWidth: 1 + (edge.count / maxCount) * 2,
        strokeDasharray: isRework ? "6 5" : undefined,
      },
      animated: isRework,
    };
  });

  return { flowNodes, flowEdges };
}
