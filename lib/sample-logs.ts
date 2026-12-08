import type { Mode } from "./modes";

export interface SampleLog {
  id: Mode;
  name: string;
  description: string;
  csv: string;
}

/** Deterministic PRNG so the sample logs are identical on every run. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

function formatStamp(ms: number): string {
  const date = new Date(ms);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

interface Step {
  gapMinutes: number;
  resource: string;
}

function buildLog(
  prefix: string,
  count: number,
  paths: string[][],
  steps: Record<string, Step>,
  seed: number
): string {
  const random = mulberry32(seed);
  const lines = ["case_id,activity,timestamp,resource"];
  const base = new Date(2026, 0, 5, 9, 0, 0).getTime();
  const day = 24 * 60 * 60 * 1000;

  for (let index = 0; index < count; index += 1) {
    const path = paths[Math.floor(random() * paths.length)];
    const caseId = `${prefix}-${1001 + index}`;
    let time = base + random() * 60 * day;

    path.forEach((activity, stepIndex) => {
      const step = steps[activity] ?? { gapMinutes: 30, resource: "team" };
      if (stepIndex > 0) {
        const jitter = 0.5 + random();
        time += step.gapMinutes * 60_000 * jitter;
      }
      lines.push(`${caseId},${activity},${formatStamp(time)},${step.resource}`);
    });
  }

  return lines.join("\n");
}

const CAMPUS_STEPS: Record<string, Step> = {
  Application: { gapMinutes: 0, resource: "portal" },
  Screening: { gapMinutes: 1440, resource: "admissions" },
  "Aptitude Test": { gapMinutes: 2880, resource: "exam cell" },
  "Tech Interview": { gapMinutes: 4320, resource: "faculty" },
  "HR Interview": { gapMinutes: 2880, resource: "hr" },
  Offer: { gapMinutes: 1440, resource: "hr" },
  Documents: { gapMinutes: 2880, resource: "office" },
  Joining: { gapMinutes: 10080, resource: "office" },
  Rejected: { gapMinutes: 1440, resource: "hr" },
};

const INDUSTRY_STEPS: Record<string, Step> = {
  "Order placed": { gapMinutes: 0, resource: "shop" },
  "Payment failed": { gapMinutes: 20, resource: "gateway" },
  "Payment confirmed": { gapMinutes: 45, resource: "gateway" },
  "Warehouse pick": { gapMinutes: 1440, resource: "warehouse" },
  Packing: { gapMinutes: 240, resource: "packer" },
  "Quality check": { gapMinutes: 120, resource: "qc" },
  Shipping: { gapMinutes: 1440, resource: "courier" },
  Delivered: { gapMinutes: 2880, resource: "courier" },
  Cancelled: { gapMinutes: 30, resource: "shop" },
};

const CAMPUS_HAPPY = [
  "Application",
  "Screening",
  "Aptitude Test",
  "Tech Interview",
  "HR Interview",
  "Offer",
  "Documents",
  "Joining",
];

const INDUSTRY_HAPPY = [
  "Order placed",
  "Payment confirmed",
  "Warehouse pick",
  "Packing",
  "Quality check",
  "Shipping",
  "Delivered",
];

const CAMPUS_PATHS: string[][] = [
  ...Array(4).fill(CAMPUS_HAPPY),
  ...Array(2).fill([
    "Application",
    "Screening",
    "Aptitude Test",
    "Tech Interview",
    "Tech Interview",
    "HR Interview",
    "Offer",
    "Documents",
    "Joining",
  ]),
  ...Array(1).fill([
    "Application",
    "Screening",
    "Aptitude Test",
    "Tech Interview",
    "HR Interview",
    "HR Interview",
    "Offer",
    "Documents",
    "Documents",
    "Joining",
  ]),
  ...Array(2).fill(["Application", "Screening", "Aptitude Test", "Rejected"]),
  ...Array(1).fill([
    "Application",
    "Screening",
    "Aptitude Test",
    "Tech Interview",
    "Rejected",
  ]),
  ...Array(1).fill([
    "Application",
    "Screening",
    "Aptitude Test",
    "Tech Interview",
    "HR Interview",
    "Offer",
    "Documents",
    "Joining",
  ]),
];

const INDUSTRY_PATHS: string[][] = [
  ...Array(4).fill(INDUSTRY_HAPPY),
  ...Array(2).fill([
    "Order placed",
    "Payment failed",
    "Payment confirmed",
    "Warehouse pick",
    "Packing",
    "Quality check",
    "Shipping",
    "Delivered",
  ]),
  ...Array(1).fill([
    "Order placed",
    "Payment confirmed",
    "Warehouse pick",
    "Packing",
    "Packing",
    "Quality check",
    "Shipping",
    "Delivered",
  ]),
  ...Array(1).fill(["Order placed", "Payment failed", "Cancelled"]),
  ...Array(1).fill([
    "Order placed",
    "Payment confirmed",
    "Warehouse pick",
    "Packing",
    "Quality check",
    "Quality check",
    "Shipping",
    "Delivered",
  ]),
];

export const SAMPLE_LOGS: Record<Mode, SampleLog> = {
  campus: {
    id: "campus",
    name: "Placement process",
    description:
      "44 student placement cases: applications, tests, interviews, offers and joining - with repeated interview rounds.",
    csv: buildLog("CMP", 44, CAMPUS_PATHS, CAMPUS_STEPS, 7),
  },
  industry: {
    id: "industry",
    name: "Order-to-delivery",
    description:
      "40 e-commerce orders: payment retries, packing rework and a few cancellations.",
    csv: buildLog("ORD", 40, INDUSTRY_PATHS, INDUSTRY_STEPS, 11),
  },
};
