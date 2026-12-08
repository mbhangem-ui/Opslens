import { describe, expect, it } from "vitest";
import {
  RISE_STEPS,
  TITLE_STEPS,
  riseKeyframes,
  slideKeyframes,
  stepsToOffsets,
} from "./motion";

describe("stepsToOffsets", () => {
  it("starts at 0 and ends at 1", () => {
    const offsets = stepsToOffsets([1, 2, 3]);
    expect(offsets[0]).toBe(0);
    expect(offsets.at(-1)).toBe(1);
  });

  it("is monotonic", () => {
    const offsets = stepsToOffsets(TITLE_STEPS);
    for (let i = 1; i < offsets.length; i += 1) {
      expect(offsets[i]).toBeGreaterThanOrEqual(offsets[i - 1]);
    }
  });

  it("produces one more offset than steps", () => {
    expect(stepsToOffsets(RISE_STEPS)).toHaveLength(RISE_STEPS.length + 1);
  });
});

describe("slideKeyframes", () => {
  it("starts off-screen and settles at 0", () => {
    const frames = slideKeyframes(TITLE_STEPS, 100);
    expect(frames[0].transform).toBe("translateX(-100px)");
    expect(frames.at(-1)?.transform).toBe("translateX(0px)");
  });
});

describe("riseKeyframes", () => {
  it("starts below and settles at 0", () => {
    const frames = riseKeyframes(RISE_STEPS, 50);
    expect(frames[0].transform).toBe("translateY(50px)");
    expect(frames.at(-1)?.transform).toBe("translateY(0px)");
  });
});
