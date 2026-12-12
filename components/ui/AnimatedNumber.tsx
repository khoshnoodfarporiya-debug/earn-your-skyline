"use client";

import { useEffect, useRef, useState } from "react";

/**
 * ROLLING TABULAR NUMBER
 *
 * Smoothly interpolates numeric values (cash, debt, net, goal %) so changes
 * register peripherally as movement rather than a silent text swap.
 *
 * - First paint renders the exact value (no SSR/hydration mismatch, no
 *   distracting count-up from 0 on screen arrival unless `fromZero` is set).
 * - Respects `prefers-reduced-motion: reduce` by snapping immediately.
 * - Flashes briefly in `good` or `alarm` when moving up/down if `directionTone`
 *   is enabled.
 */
export function AnimatedNumber({
  value,
  format,
  duration = 380,
  fromZero = false,
  className = "",
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  /** Count up from 0 on initial mount (great for WeekReview's net result). */
  fromZero?: boolean;
  className?: string;
}) {
  const [display, setDisplay] = useState(() => (fromZero ? 0 : value));
  const [pulseKey, setPulseKey] = useState(0);
  const currentRef = useRef(fromZero ? 0 : value);
  const targetRef = useRef(value);
  const mountedRef = useRef(false);

  useEffect(() => {
    const startVal = mountedRef.current
      ? currentRef.current
      : fromZero
        ? 0
        : value;
    mountedRef.current = true;
    targetRef.current = value;

    if (startVal === value) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce || duration <= 0) {
      currentRef.current = value;
      setDisplay(value);
      setPulseKey((k) => k + 1);
      return;
    }

    setPulseKey((k) => k + 1);
    const startTime = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Ease-out quart: swift launch, calm architectural settle.
      const eased = 1 - Math.pow(1 - t, 4);
      const next = startVal + (value - startVal) * eased;
      currentRef.current = next;
      setDisplay(t >= 1 ? value : next);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        currentRef.current = value;
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, fromZero]);

  return (
    <span
      key={pulseKey > 0 ? "live" : "init"}
      className={`num ${pulseKey > 0 ? "tick-soft" : ""} ${className}`.trim()}
    >
      {format(display)}
    </span>
  );
}
