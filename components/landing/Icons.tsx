import type { Mode } from "@/lib/modes";

const INK = "#141123";
const WHITE = "#ffffff";
const LILAC = "#a9a5f3";
const BUTTER = "#f8ec9e";

export function LogoMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="6" cy="12" r="2.1" fill="currentColor" />
      <circle cx="18" cy="6" r="2.1" fill="currentColor" />
      <circle cx="18" cy="18" r="2.1" fill="currentColor" />
      <path
        d="M8 11.1 15.9 7M8 12.9l7.9 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ArrowIcon({ size = "52%" }: { size?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

/** Three stacked isometric slabs: butter, indigo, lilac (bottom to top). */
export function LayersIcon() {
  const slabs = [
    { cy: 48, top: "url(#lg-butter)", side: "#e2cd6c" },
    { cy: 32, top: "url(#lg-indigo)", side: "#5b56c2" },
    { cy: 16, top: "url(#lg-lilac)", side: "#8a85e6" },
  ];
  const halfW = 35.5;
  const halfH = 14;
  const thickness = 5;

  return (
    <svg className="layers-icon" viewBox="0 0 75 80" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lg-butter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf3b8" />
          <stop offset="1" stopColor="#efdc84" />
        </linearGradient>
        <linearGradient id="lg-indigo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8c87ec" />
          <stop offset="1" stopColor="#6b66d4" />
        </linearGradient>
        <linearGradient id="lg-lilac" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4c1fb" />
          <stop offset="1" stopColor="#9e99f0" />
        </linearGradient>
      </defs>
      {slabs.map((slab) => {
        const { cy } = slab;
        const topFace = `37.5,${cy - halfH} 73,${cy} 37.5,${cy + halfH} 2,${cy}`;
        const sideBand = `2,${cy} 37.5,${cy + halfH} 73,${cy} 73,${cy + thickness} 37.5,${cy + halfH + thickness} 2,${cy + thickness}`;
        return (
          <g key={cy}>
            <polygon points={sideBand} fill={slab.side} />
            <polygon points={topFace} fill={slab.top} />
          </g>
        );
      })}
    </svg>
  );
}

export type SourceName = "ERP" | "CRM" | "Helpdesk" | "LMS" | "Commerce";

export function SourceMark({ name }: { name: SourceName }) {
  const common = {
    viewBox: "0 0 44 44",
    fill: "none",
    stroke: "#eceaf4",
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
  };

  switch (name) {
    case "ERP":
      return (
        <svg {...common}>
          <rect x="9" y="26" width="6" height="9" rx="1.5" fill="#eceaf4" stroke="none" />
          <rect x="19" y="20" width="6" height="15" rx="1.5" fill="#eceaf4" stroke="none" />
          <rect x="29" y="14" width="6" height="21" rx="1.5" fill="#eceaf4" stroke="none" />
        </svg>
      );
    case "CRM":
      return (
        <svg {...common}>
          <circle cx="22" cy="16" r="5.5" />
          <path d="M11 34c1.8-6 6-9 11-9s9.2 3 11 9" />
        </svg>
      );
    case "Helpdesk":
      return (
        <svg {...common}>
          <path d="M12 24v-2a10 10 0 0 1 20 0v2" />
          <rect x="9" y="23" width="6" height="9" rx="3" />
          <rect x="29" y="23" width="6" height="9" rx="3" />
          <path d="M34 32v2a4 4 0 0 1-4 4h-5" />
        </svg>
      );
    case "LMS":
      return (
        <svg {...common}>
          <path d="M22 13c-4-3-9-3-12-2v22c3-1 8-1 12 2 4-3 9-3 12-2V11c-3-1-8-1-12 2Z" />
          <path d="M22 13v22" />
        </svg>
      );
    case "Commerce":
      return (
        <svg {...common}>
          <path d="M12 16h20l-2 18H14Z" />
          <path d="M17 16v-3a5 5 0 0 1 10 0v3" />
        </svg>
      );
  }
}

export type ServiceVariant = "watch" | "compliance" | "testing";

export function ServiceIcon({ variant }: { variant: ServiceVariant }) {
  if (variant === "watch") {
    return (
      <svg className="service-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <g fill="none" stroke={LILAC} strokeOpacity=".5" strokeWidth="1.2">
          <circle cx="50" cy="50" r="34" />
          <circle cx="50" cy="50" r="22" />
          <circle cx="50" cy="50" r="10" />
          <path d="M50 8v84M8 50h84" strokeOpacity=".16" />
        </g>
        <g className="radar-sweep">
          <path d="M50 50 50 16a34 34 0 0 1 30 20Z" fill="url(#sweep-grad)" />
        </g>
        <circle className="blip" cx="66" cy="38" r="2.6" fill={BUTTER} />
        <circle className="blip blip-2" cx="38" cy="62" r="2" fill={LILAC} />
        <defs>
          <linearGradient id="sweep-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={LILAC} stopOpacity=".7" />
            <stop offset="1" stopColor={LILAC} stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  if (variant === "compliance") {
    return (
      <svg className="service-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <g fill="#1a1533" stroke={LILAC} strokeOpacity=".55" strokeWidth="1.4">
          <rect x="24" y="50" width="50" height="12" rx="4" />
          <rect x="28" y="38" width="42" height="12" rx="4" />
          <rect x="32" y="26" width="34" height="12" rx="4" />
        </g>
        <g className="gear">
          <circle
            cx="70"
            cy="30"
            r="9"
            fill="none"
            stroke={BUTTER}
            strokeWidth="4"
            strokeDasharray="4 3"
          />
          <circle cx="70" cy="30" r="3" fill={BUTTER} />
        </g>
      </svg>
    );
  }

  return (
    <svg className="service-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path
        d="M50 16l24 9v18c0 16-10 27-24 33-14-6-24-17-24-33V25Z"
        fill="rgba(169,165,243,.12)"
        stroke={LILAC}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        className="tick"
        d="M39 49l8 8 15-16"
        fill="none"
        stroke={BUTTER}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Small process-graph illustration used in the hero media. */
export function HeroGraph({ mode, activities }: { mode: Mode; activities: [string, string, string, string] }) {
  const [a0, a1, a2, a3] = activities;
  const nodes = [
    { x: 30, y: 104, label: a0 },
    { x: 166, y: 48, label: a1 },
    { x: 302, y: 104, label: a2 },
    { x: 166, y: 190, label: a3 },
  ];
  const mainPath = "M74 122 C 110 122 122 66 210 66 C 290 66 300 122 346 122";

  return (
    <svg className="hero-graph" viewBox="0 0 420 260" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="edge-main" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={INK} stopOpacity=".28" />
          <stop offset="1" stopColor={INK} stopOpacity=".12" />
        </linearGradient>
      </defs>

      {/* happy path */}
      <path d="M74 122 C 110 122 122 66 210 66" fill="none" stroke="url(#edge-main)" strokeWidth="1.4" />
      <path d="M210 66 C 290 66 300 122 346 122" fill="none" stroke="url(#edge-main)" strokeWidth="1.4" />
      <path d="M346 136 C 300 170 240 200 210 200" fill="none" stroke="url(#edge-main)" strokeWidth="1.4" />

      {/* rework loop: interview back to verify */}
      <path
        className="edge-rework"
        d="M300 96 C 282 70 250 62 220 64"
        fill="none"
        stroke="#d9584f"
        strokeWidth="1.6"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <text x="246" y="52" className="edge-label" textAnchor="middle">
        rework
      </text>

      {/* moving token */}
      <circle className="graph-token" r="3" fill={LILAC}>
        <animateMotion dur="5.5s" repeatCount="indefinite" path={mainPath} />
      </circle>

      {/* nodes */}
      {nodes.map((node) => (
        <g key={node.label} className="graph-node">
          <rect
            x={node.x}
            y={node.y}
            width="88"
            height="36"
            rx="10"
            fill="#ffffff"
            fillOpacity=".72"
            stroke={INK}
            strokeOpacity=".14"
          />
          <text x={node.x + 44} y={node.y + 22.5} textAnchor="middle" className="node-label">
            {node.label}
          </text>
        </g>
      ))}

      <text x="8" y="252" className="graph-caption">
        {mode === "campus" ? "sample · placement" : "sample · order-to-delivery"}
      </text>
    </svg>
  );
}
