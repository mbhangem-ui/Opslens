import { describe, expect, it } from "vitest";
import { MODES, isMode } from "./modes";

describe("isMode", () => {
  it("accepts known modes", () => {
    expect(isMode("campus")).toBe(true);
    expect(isMode("industry")).toBe(true);
  });

  it("rejects anything else", () => {
    for (const value of ["", "Campus", "admin", null]) {
      expect(isMode(value)).toBe(false);
    }
  });
});

describe("MODES", () => {
  it("defines activities, a sample and metrics for every mode", () => {
    for (const mode of Object.values(MODES)) {
      expect(mode.activities).toHaveLength(4);
      expect(mode.sample.length).toBeGreaterThan(0);
      expect(mode.lead).toMatch(/d$/);
      expect(mode.rework).toMatch(/%$/);
    }
  });
});
