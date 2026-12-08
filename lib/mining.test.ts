import { describe, expect, it } from "vitest";
import {
  detectColumns,
  detectDateOrder,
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

describe("detectDateOrder", () => {
  it("detects month-first only when a value requires it", () => {
    expect(detectDateOrder(["01/05/2026", "01/20/2026"])).toBe("mdy");
    expect(detectDateOrder(["13/05/2026", "01/05/2026"])).toBe("dmy");
    expect(detectDateOrder(["01/05/2026"])).toBe("dmy");
  });

  it("applies the detected order when parsing rows", () => {
    const parsed = toEvents(
      [
        { id: "1", act: "A", ts: "01/05/2026 09:00" },
        { id: "1", act: "B", ts: "01/20/2026 10:00" },
      ],
      { caseId: "id", activity: "act", timestamp: "ts" }
    );
    expect(new Date(parsed.events[0].timestamp).getMonth()).toBe(0);
    expect(new Date(parsed.events[1].timestamp).getMonth()).toBe(0);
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

  it("keeps the resource column when mapped", () => {
    const parsed = toEvents(
      [{ id: "1", act: "Start", ts: "2026-01-05 09:00:00", who: "sam" }],
      { ...mapping, resource: "who" }
    );
    expect(parsed.events[0].resource).toBe("sam");
  });

  it("collapses whitespace in activity names", () => {
    const parsed = toEvents(
      [{ id: "1", act: "Tech   Interview", ts: "2026-01-05 09:00:00" }],
      mapping
    );
    expect(parsed.events[0].activity).toBe("Tech Interview");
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

  it("sorts events per case before building edges", () => {
    const result = mine([
      { caseId: "x", activity: "B", timestamp: at("2026-01-01T10:00:00") },
      { caseId: "x", activity: "A", timestamp: at("2026-01-01T09:00:00") },
    ]);
    expect(result.edges).toEqual([expect.objectContaining({ source: "A", target: "B" })]);
    expect(result.nodes.find((node) => node.id === "A")?.firstCount).toBe(1);
  });

  it("handles single-event cases", () => {
    const result = mine([
      { caseId: "x", activity: "Only", timestamp: at("2026-01-01T09:00:00") },
    ]);
    expect(result.cases).toBe(1);
    expect(result.avgLeadTimeMs).toBe(0);
    expect(result.edges).toHaveLength(0);
    expect(result.variants[0].path).toEqual(["Only"]);
  });

  it("flags cycles as rework", () => {
    const result = mine([
      { caseId: "c", activity: "A", timestamp: at("2026-01-01T09:00:00") },
      { caseId: "c", activity: "B", timestamp: at("2026-01-01T10:00:00") },
      { caseId: "c", activity: "A", timestamp: at("2026-01-01T11:00:00") },
    ]);
    expect(result.reworkRate).toBe(1);
    expect(
      result.edges.find((edge) => edge.source === "B" && edge.target === "A")?.reworkCount
    ).toBe(1);
  });
});
