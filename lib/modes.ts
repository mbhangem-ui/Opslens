export type Mode = "campus" | "industry";

export interface ModeConfig {
  label: string;
  sample: string;
  activities: [string, string, string, string];
  lead: string;
  rework: string;
}

export const MODES: Record<Mode, ModeConfig> = {
  campus: {
    label: "Campus",
    sample: "placement process",
    activities: ["Apply", "Verify", "Interview", "Offer"],
    lead: "2.8 d",
    rework: "31%",
  },
  industry: {
    label: "Industry",
    sample: "order-to-delivery",
    activities: ["Order", "Pay", "Pack", "Ship"],
    lead: "1.9 d",
    rework: "26%",
  },
};

export const MODE_STORAGE_KEY = "opslens-mode";

export function isMode(value: string | null): value is Mode {
  return value === "campus" || value === "industry";
}
