"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";

/** True when the user asked the OS to reduce motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

/** True below the 820px breakpoint from the design brief. */
export function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return mobile;
}

/**
 * The layout unit from the brief: 1u = contentWidth / 1440 on desktop,
 * min(width / 390, 1.5px) on small screens. Exposed as a CSS variable and
 * returned in px so JS-driven animations can use it too.
 */
export function useU(): number {
  const [u, setU] = useState(1);

  useEffect(() => {
    const update = () => {
      const width = document.documentElement.clientWidth;
      const next = width > 820 ? width / 1440 : Math.min(width / 390, 1.5);
      setU(next);
      document.documentElement.style.setProperty("--u", `${next}px`);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return u;
}

/** Lenis smooth scroll + anchor handling, driven by a single rAF loop. */
export function useLenis(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const lenis = new Lenis({ lerp: 0.067, wheelMultiplier: 1, smoothWheel: true });
    let raf = 0;

    const loop = (time: number) => {
      // Skip work while the document is hidden; Lenis catches up on the next frame.
      if (!document.hidden) lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest?.(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      if (href === "#top") {
        event.preventDefault();
        lenis.scrollTo(0);
        return;
      }
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -10 });
    };

    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      document.removeEventListener("click", onClick);
    };
  }, [enabled]);
}

/** Runs `onEnter` once, when the element first intersects the given root margin. */
export function useEnterOnce(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin: string,
  onEnter: () => void,
  enabled = true
): void {
  const callback = useRef(onEnter);
  useEffect(() => {
    callback.current = onEnter;
  });

  useEffect(() => {
    if (!enabled) return;
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          callback.current();
        }
      },
      { rootMargin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, enabled]);
}

/**
 * Constant-speed marquee. `setRef` is the first (measured) set of cards;
 * the track is translated by one set width and wrapped seamlessly.
 */
export function useMarquee(
  trackRef: React.RefObject<HTMLDivElement | null>,
  setRef: React.RefObject<HTMLDivElement | null>,
  speedU: number,
  u: number,
  enabled: boolean
): void {
  useEffect(() => {
    if (!enabled) return;
    const track = trackRef.current;
    const set = setRef.current;
    if (!track || !set) return;

    let period = 0;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap || "0");
      period = set.getBoundingClientRect().width + (Number.isFinite(gap) ? gap : 0);
    };
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(set);

    let offset = 0;
    let last = performance.now();
    let raf = 0;
    let onScreen = true;

    // Stop moving the strip when it is off screen or the tab is hidden.
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    observer.observe(track);

    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      if (period > 0 && onScreen && !document.hidden) {
        offset = (offset + speedU * u * dt) % period;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      observer.disconnect();
    };
  }, [trackRef, setRef, speedU, u, enabled]);
}
