export interface EventRecord {
  caseId: string;
  activity: string;
  timestamp: number;
  resource?: string;
}

export interface ColumnMapping {
  caseId: string;
  activity: string;
  timestamp: string;
  resource?: string;
}

export interface ParsedLog {
  events: EventRecord[];
  skipped: number;
  warnings: string[];
}

export interface MiningNode {
  id: string;
  count: number;
  firstCount: number;
  lastCount: number;
}

export interface MiningEdge {
  source: string;
  target: string;
  count: number;
  avgWaitMs: number;
  reworkCount: number;
}

export interface VariantInfo {
  key: string;
  path: string[];
  count: number;
  share: number;
  avgDurationMs: number;
}

export interface BottleneckInfo {
  source: string;
  target: string;
  label: string;
  count: number;
  avgWaitMs: number;
  score: number;
}

export interface AutomationCandidate {
  activity: string;
  occurrences: number;
  repeats: number;
  avgWaitMs: number;
  score: number;
  reason: string;
}

export interface MiningResult {
  cases: number;
  events: number;
  activities: number;
  avgLeadTimeMs: number;
  medianLeadTimeMs: number;
  reworkRate: number;
  rangeStart: number;
  rangeEnd: number;
  nodes: MiningNode[];
  edges: MiningEdge[];
  variants: VariantInfo[];
  bottlenecks: BottleneckInfo[];
  automation: AutomationCandidate[];
}

export const COLUMN_ALIASES: Record<keyof ColumnMapping, string[]> = {
  caseId: ["case_id", "caseid", "case", "order_id", "order", "id", "ticket_id", "application_id", "student_id"],
  activity: ["activity", "event", "step", "stage", "action", "status"],
  timestamp: ["timestamp", "time", "datetime", "date", "occurred_at", "start_time"],
  resource: ["resource", "user", "actor", "team", "who", "owner", "department"],
};

const normalize = (header: string) => header.toLowerCase().replace(/[\s_-]+/g, "");

/** Best-effort mapping from CSV headers to the columns the engine needs. */
export function detectColumns(headers: string[]): ColumnMapping | null {
  const find = (aliases: string[]) => {
    const wanted = aliases.map(normalize);
    return headers.find((header) => wanted.includes(normalize(header)));
  };
  const caseId = find(COLUMN_ALIASES.caseId);
  const activity = find(COLUMN_ALIASES.activity);
  const timestamp = find(COLUMN_ALIASES.timestamp);
  if (!caseId || !activity || !timestamp) return null;
  return { caseId, activity, timestamp, resource: find(COLUMN_ALIASES.resource) };
}

/** Accepts ISO, `yyyy-mm-dd hh:mm:ss`, `dd/mm/yyyy` (or `mm/dd/yyyy`), Excel serials and `Date.parse` formats. */
export function parseTimestamp(value: string, dateOrder: "dmy" | "mdy" = "dmy"): number | null {
  const raw = value.trim();
  if (!raw) return null;

  if (/^\d+(\.\d+)?$/.test(raw)) {
    const serial = Number(raw);
    if (serial > 20_000) return Math.round((serial - 25_569) * 86_400_000);
  }

  const dmy = raw.match(
    /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (dmy) {
    const [, a, b, year, hours = "0", minutes = "0", seconds = "0"] = dmy;
    const day = Number(dateOrder === "dmy" ? a : b);
    const month = Number(dateOrder === "dmy" ? b : a);
    const fullYear = Number(year) < 100 ? 2000 + Number(year) : Number(year);
    const date = new Date(
      fullYear,
      month - 1,
      day,
      Number(hours),
      Number(minutes),
      Number(seconds)
    );
    return Number.isNaN(date.getTime()) ? null : date.getTime();
  }

  const parsed = Date.parse(raw.includes("T") ? raw : raw.replace(" ", "T"));
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Guesses whether ambiguous `dd/mm/yyyy` values are day-first or month-first.
 * A value with a component above 12 settles it; otherwise we assume day-first.
 */
export function detectDateOrder(values: string[]): "dmy" | "mdy" {
  let dayFirst = 0;
  let monthFirst = 0;

  for (const value of values) {
    const match = value.trim().match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.]\d{2,4}/);
    if (!match) continue;
    const first = Number(match[1]);
    const second = Number(match[2]);
    if (first > 12 && second <= 12) dayFirst += 1;
    else if (second > 12 && first <= 12) monthFirst += 1;
  }

  return monthFirst > dayFirst ? "mdy" : "dmy";
}

/** Turns CSV rows into clean events, reporting unreadable rows instead of throwing. */
export function toEvents(rows: Record<string, string>[], mapping: ColumnMapping): ParsedLog {
  const events: EventRecord[] = [];
  const warnings: string[] = [];
  let skipped = 0;
  const dateOrder = detectDateOrder(rows.map((row) => row[mapping.timestamp] ?? ""));

  rows.forEach((row, index) => {
    const caseId = (row[mapping.caseId] ?? "").trim();
    const activity = (row[mapping.activity] ?? "").trim().replace(/\s+/g, " ");
    const timestampRaw = (row[mapping.timestamp] ?? "").trim();
    const timestamp = parseTimestamp(timestampRaw, dateOrder);

    if (!caseId || !activity || timestamp === null) {
      skipped += 1;
      if (warnings.length < 3) {
        const reason = !caseId
          ? "missing case id"
          : !activity
            ? "missing activity"
            : `unreadable timestamp "${timestampRaw}"`;
        warnings.push(`Row ${index + 2}: ${reason}`);
      }
      return;
    }

    events.push({
      caseId,
      activity,
      timestamp,
      resource: mapping.resource ? (row[mapping.resource] ?? "").trim() || undefined : undefined,
    });
  });

  if (skipped > 0) warnings.push(`${skipped} row(s) skipped in total.`);
  return { events, skipped, warnings };
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Deterministic process-mining core: DFG, variants, bottlenecks, rework, automation. */
export function mine(input: EventRecord[]): MiningResult {
  const seen = new Set<string>();
  const events: EventRecord[] = [];
  for (const event of input) {
    const key = `${event.caseId}\u0000${event.activity}\u0000${event.timestamp}`;
    if (seen.has(key)) continue;
    seen.add(key);
    events.push(event);
  }

  const byCase = new Map<string, EventRecord[]>();
  for (const event of events) {
    const list = byCase.get(event.caseId);
    if (list) list.push(event);
    else byCase.set(event.caseId, [event]);
  }

  const nodeMap = new Map<string, MiningNode>();
  const edgeMap = new Map<
    string,
    { source: string; target: string; count: number; totalWaitMs: number; reworkCount: number }
  >();
  const repeatMap = new Map<string, number>();
  const variantMap = new Map<
    string,
    { path: string[]; count: number; totalDurationMs: number }
  >();
  const durations: number[] = [];
  let reworkCases = 0;
  let rangeStart = Number.POSITIVE_INFINITY;
  let rangeEnd = Number.NEGATIVE_INFINITY;

  for (const list of byCase.values()) {
    list.sort((a, b) => a.timestamp - b.timestamp);
    const start = list[0].timestamp;
    const end = list[list.length - 1].timestamp;
    durations.push(end - start);
    rangeStart = Math.min(rangeStart, start);
    rangeEnd = Math.max(rangeEnd, end);

    const occurred = new Set<string>();
    let caseHasRework = false;

    list.forEach((event, index) => {
      const node = nodeMap.get(event.activity) ?? {
        id: event.activity,
        count: 0,
        firstCount: 0,
        lastCount: 0,
      };
      node.count += 1;
      if (index === 0) node.firstCount += 1;
      if (index === list.length - 1) node.lastCount += 1;
      nodeMap.set(event.activity, node);

      if (occurred.has(event.activity)) {
        caseHasRework = true;
        repeatMap.set(event.activity, (repeatMap.get(event.activity) ?? 0) + 1);
      }

      if (index > 0) {
        const previous = list[index - 1];
        const key = `${previous.activity}\u0000${event.activity}`;
        const edge = edgeMap.get(key) ?? {
          source: previous.activity,
          target: event.activity,
          count: 0,
          totalWaitMs: 0,
          reworkCount: 0,
        };
        edge.count += 1;
        edge.totalWaitMs += event.timestamp - previous.timestamp;
        if (occurred.has(event.activity)) edge.reworkCount += 1;
        edgeMap.set(key, edge);
      }

      occurred.add(event.activity);
    });

    const path = list.map((event) => event.activity);
    const key = path.join(" → ");
    const variant = variantMap.get(key) ?? { path, count: 0, totalDurationMs: 0 };
    variant.count += 1;
    variant.totalDurationMs += end - start;
    variantMap.set(key, variant);

    if (caseHasRework) reworkCases += 1;
  }

  const cases = byCase.size;
  const nodes = [...nodeMap.values()].sort((a, b) => b.count - a.count);
  const edges: MiningEdge[] = [...edgeMap.values()].map((edge) => ({
    source: edge.source,
    target: edge.target,
    count: edge.count,
    avgWaitMs: edge.totalWaitMs / edge.count,
    reworkCount: edge.reworkCount,
  }));

  const variants: VariantInfo[] = [...variantMap.values()]
    .map((variant) => ({
      key: variant.path.join(" → "),
      path: variant.path,
      count: variant.count,
      share: cases > 0 ? variant.count / cases : 0,
      avgDurationMs: variant.totalDurationMs / variant.count,
    }))
    .sort((a, b) => b.count - a.count);

  const bottlenecks: BottleneckInfo[] = edges
    .filter((edge) => edge.count >= 2)
    .map((edge) => ({
      source: edge.source,
      target: edge.target,
      label: `${edge.source} → ${edge.target}`,
      count: edge.count,
      avgWaitMs: edge.avgWaitMs,
      score: edge.avgWaitMs * edge.count,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const incomingWait = new Map<string, { total: number; count: number }>();
  for (const edge of edges) {
    const entry = incomingWait.get(edge.target) ?? { total: 0, count: 0 };
    entry.total += edge.avgWaitMs * edge.count;
    entry.count += edge.count;
    incomingWait.set(edge.target, entry);
  }

  const automation: AutomationCandidate[] = nodes
    .map((node) => {
      const repeats = repeatMap.get(node.id) ?? 0;
      const incoming = incomingWait.get(node.id);
      const avgWaitMs = incoming && incoming.count > 0 ? incoming.total / incoming.count : 0;
      const score = repeats * 3 + avgWaitMs / 3_600_000 + node.count / 10;
      const reason =
        repeats > 0
          ? `repeats ${repeats}× across cases`
          : avgWaitMs > 8 * 3_600_000
            ? "long waits before this step"
            : "high volume, rule-based step";
      return { activity: node.id, occurrences: node.count, repeats, avgWaitMs, score, reason };
    })
    .filter((candidate) => candidate.occurrences >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return {
    cases,
    events: events.length,
    activities: nodes.length,
    avgLeadTimeMs:
      durations.length > 0 ? durations.reduce((sum, value) => sum + value, 0) / durations.length : 0,
    medianLeadTimeMs: median(durations),
    reworkRate: cases > 0 ? reworkCases / cases : 0,
    rangeStart: Number.isFinite(rangeStart) ? rangeStart : 0,
    rangeEnd: Number.isFinite(rangeEnd) ? rangeEnd : 0,
    nodes,
    edges,
    variants,
    bottlenecks,
    automation,
  };
}
