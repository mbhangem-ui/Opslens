import { describe, expect, it } from "vitest";
import { formatCount, formatDate, formatDuration, formatPercent } from "./format";

describe("formatDuration", () => {
  it("formats minutes, hours and days", () => {
    expect(formatDuration(30_000)).toBe("<1 min");
    expect(formatDuration(5 * 60_000)).toBe("5 min");
    expect(formatDuration(2.5 * 3_600_000)).toBe("2.5 h");
    expect(formatDuration(3 * 86_400_000)).toBe("3.0 d");
  });

  it("handles invalid input", () => {
    expect(formatDuration(Number.NaN)).toBe("0 min");
    expect(formatDuration(-5)).toBe("0 min");
  });
});

describe("formatPercent", () => {
  it("rounds to whole percentages", () => {
    expect(formatPercent(0)).toBe("0%");
    expect(formatPercent(0.314)).toBe("31%");
    expect(formatPercent(1)).toBe("100%");
  });
});

describe("formatCount", () => {
  it("groups thousands", () => {
    expect(formatCount(1204)).toBe("1,204");
  });
});

describe("formatDate", () => {
  it("formats dates in en-GB", () => {
    expect(formatDate(new Date(2026, 0, 5).getTime())).toBe("05 Jan 2026");
  });
});
