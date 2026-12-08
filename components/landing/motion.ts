/**
 * Motion helpers. Keyframes are rebuilt from the per-frame step arrays
 * measured on the reference design, so the easing matches its curve
 * instead of a generic CSS ease.
 */

export function stepsToOffsets(steps: number[]): number[] {
  const total = steps.reduce((sum, step) => sum + step, 0);
  let acc = 0;
  return [0, ...steps.map((step) => (acc += step) / total)];
}

export function slideKeyframes(steps: number[], distance: number): Keyframe[] {
  return stepsToOffsets(steps).map((p) => ({
    transform: `translateX(${-distance * (1 - p)}px)`,
  }));
}

export function riseKeyframes(steps: number[], distance: number): Keyframe[] {
  return stepsToOffsets(steps).map((p) => ({
    transform: `translateY(${distance * (1 - p)}px)`,
  }));
}

export const TITLE_STEPS = [13, 63, 69, 66, 57, 47, 40, 32, 26, 22, 17, 13, 10, 7, 5, 3, 1];
export const RISE_STEPS = [87, 71, 61, 51, 42, 34, 28, 21, 17, 13, 9, 6, 5, 2, 1];

export function playTitle(element: HTMLElement, u: number): void {
  element.animate(slideKeyframes(TITLE_STEPS, 491 * u), {
    duration: 530,
    easing: "linear",
    fill: "backwards",
  });
}

export function playFade(element: HTMLElement, duration = 650, delay = 0): void {
  element.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration,
    delay,
    easing: "linear",
    fill: "both",
  });
}

export function playRise(
  element: HTMLElement,
  u: number,
  delay = 0,
  mobile = false
): void {
  element.animate(riseKeyframes(RISE_STEPS, 448 * u * (mobile ? 1.2 : 1)), {
    duration: 550,
    delay,
    easing: "linear",
    fill: "backwards",
  });
}
