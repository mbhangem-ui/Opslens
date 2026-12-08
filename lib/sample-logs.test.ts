import Papa from "papaparse";
import { describe, expect, it } from "vitest";
import { detectColumns, mine, toEvents } from "./mining";
import { SAMPLE_LOGS } from "./sample-logs";

describe("SAMPLE_LOGS", () => {
  for (const [mode, sample] of Object.entries(SAMPLE_LOGS)) {
    it(`${mode}: every row has 4 columns and a known header`, () => {
      const lines = sample.csv.split("\n");
      expect(lines[0]).toBe("case_id,activity,timestamp,resource");
      for (const line of lines) expect(line.split(",")).toHaveLength(4);
      expect(lines.length).toBeGreaterThan(50);
    });

    it(`${mode}: parses and mines end to end`, () => {
      const parsed = Papa.parse<Record<string, string>>(sample.csv, {
        header: true,
        skipEmptyLines: true,
      });
      expect(parsed.errors).toHaveLength(0);

      const mapping = detectColumns(parsed.meta.fields ?? []);
      expect(mapping).not.toBeNull();

      const { events, skipped } = toEvents(parsed.data, mapping!);
      expect(skipped).toBe(0);
      expect(events.length).toBe(parsed.data.length);

      const result = mine(events);
      expect(result.cases).toBeGreaterThan(20);
      expect(result.activities).toBeGreaterThan(4);
      expect(result.reworkRate).toBeGreaterThan(0);
      expect(result.variants.length).toBeGreaterThan(1);
      expect(result.bottlenecks.length).toBeGreaterThan(0);
    });
  }
});
