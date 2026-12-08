import { describe, expect, it } from "vitest";
import {
  detectColumns,
  mine,
  parseTimestamp,
  toEvents,
  type EventRecord,
} from "./mining";

const at = (iso: string) => new Date(iso).getTime();

describe("parseTimestamp", () => {
  it("reads ISO timestamps", () => {
    expect(parseTimestamp("2026-01-05T09:12:00")).toBe(at("2026-01-05T09:12:00"));
  });

  it("reads space-separated datetimes", () => {
    expect(parseTimestamp("2026-01-05 09:12:00")).toBe(at("2026-01-05T09:12:00"));
  });

  it("reads dd/mm/yyyy", () => {
    expect(parseTimestamp("05/01/2026 09:12")).toBe(at("2026-01-05T09:12:00"));
  });

  it("reads Excel serial dates", () => {
    expect(parseTimestamp("46027")).not.toBeNull();
  });

  it("rejects junk", () => {
    expect(parseTimestamp("")).toBeNull();
    expect(parseTimestamp("not a date")).toBeNull();
  });
});

describe("detectColumns", () => {
  it("finds common column names", () => {
    expect(
      detectColumns(["Order_ID", "Activity", "Timestamp", "User"])
    ).toEqual({
      caseId: "Order_ID",
      activity: "Activity",
      timestamp: "Timestamp",
      resource: "User",
    });
  });

  it("returns null when required columns are missing", () => {
    expect(detectColumns(["foo", "bar"])).toBeNull();
  });
});

describe("toEvents", () => {
  const mapping = { caseId: "id", activity: "act", timestamp: "ts" };

  it("skips unreadable rows with warnings", () => {
    const parsed = toEvents(
      [
        { id: "1", act: "Start", ts: "2026-01-05 09:00:00" },
        { id: "1", act: "Broken", ts: "yesterday-ish" },
        { id: "", act: "No case", ts: "2026-01-05 10:00:00" },
      ],
      mapping
    );
    expect(parsed.events).toHaveLength(1);
    expect(parsed.skipped).toBe(2);
    expect(parsed.warnings.length).toBeGreaterThan(0);
  });
});

describe("mine", () => {
  const events: EventRecord[] = [
    { caseId: "a", activity: "Start", timestamp: at("2026-01-01T09:00:00") },
    { caseId: "a", activity: "Review", timestamp: at("2026-01-01T10:00:00") },
    { caseId: "a", activity: "Review", timestamp: at("2026-01-01T12:00:00") },
    { caseId: "a", activity: "Done", timestamp: at("2026-01-01T13:00:00") },
    { caseId: "b", activity: "Start", timestamp: at("2026-01-01T09:00:00") },
    { caseId: "b", activity: "Review", timestamp: at("2026-01-01T11:00:00") },
    { caseId: "b", activity: "Done", timestamp: at("2026-01-01T12:00:00") },
    // duplicate event, must be dropped
    { caseId: "b", activity: "Done", timestamp: at("2026-01-01T12:00:00") },
  ];

  const result = mine(events);

  it("counts cases and deduplicates events", () => {
    expect(result.cases).toBe(2);
    expect(result.events).toBe(7);
    expect(result.activities).toBe(3);
  });

  it("detects rework", () => {
    expect(result.reworkRate).toBe(0.5);
    const reviewLoop = result.edges.find(
      (edge) => edge.source === "Review" && edge.target === "Review"
    );
    expect(reviewLoop?.reworkCount).toBe(1);
  });

  it("groups variants by path", () => {
    const paths = result.variants.map((variant) => variant.path.join(" > "));
    expect(paths).toContain("Start > Review > Review > Done");
    expect(paths).toContain("Start > Review > Done");
    expect(result.variants).toHaveLength(2);
  });

  it("computes lead times", () => {
    expect(result.medianLeadTimeMs).toBe(((4 + 3) * 3_600_000) / 2);
  });

  it("returns a stable empty result for empty input", () => {
    const empty = mine([]);
    expect(empty.cases).toBe(0);
    expect(empty.reworkRate).toBe(0);
    expect(empty.nodes).toHaveLength(0);
  });
});
