"use client";

/**
 * THE LIVING SKYLINE
 *
 * "One lit window in a tall building, late at night, that is yours because you
 * paid for every floor beneath it." (docs/BRAND.md)
 *
 * A compact architectural silhouette of five stepped towers. As the career's
 * objective progress climbs from 0% to 100%, windows light up from the ground
 * floors upward in warm career lamplight. Pure vector, zero images, crisp at
 * any pixel density, and calm under reduced motion.
 */

interface WindowRect {
  x: number;
  y: number;
  threshold: number;
}

const TOWERS = [
  { x: 2, y: 16, w: 12, h: 20 },
  { x: 17, y: 11, w: 13, h: 25 },
  { x: 33, y: 5, w: 15, h: 31, spire: true },
  { x: 51, y: 9, w: 13, h: 27 },
  { x: 67, y: 14, w: 11, h: 22 },
];

// 20 windows ordered roughly from ground up across the skyline (5% each).
const WINDOWS: WindowRect[] = [
  // Row 1 (ground)
  { x: 5, y: 31, threshold: 0.02 },
  { x: 20, y: 31, threshold: 0.07 },
  { x: 36, y: 31, threshold: 0.12 },
  { x: 54, y: 31, threshold: 0.17 },
  { x: 70, y: 31, threshold: 0.22 },
  // Row 2
  { x: 9, y: 26, threshold: 0.27 },
  { x: 25, y: 26, threshold: 0.32 },
  { x: 42, y: 26, threshold: 0.37 },
  { x: 59, y: 26, threshold: 0.42 },
  { x: 70, y: 26, threshold: 0.47 },
  // Row 3
  { x: 5, y: 21, threshold: 0.52 },
  { x: 20, y: 21, threshold: 0.57 },
  { x: 36, y: 21, threshold: 0.62 },
  { x: 54, y: 21, threshold: 0.67 },
  { x: 70, y: 21, threshold: 0.72 },
  // Row 4 (upper floors)
  { x: 25, y: 16, threshold: 0.77 },
  { x: 42, y: 16, threshold: 0.82 },
  { x: 59, y: 16, threshold: 0.87 },
  // Penthouse & crown
  { x: 36, y: 11, threshold: 0.92 },
  { x: 42, y: 11, threshold: 0.98 },
];

export function SkylineProgress({
  progress,
  className = "",
}: {
  /** Objective progress from 0 to 1. */
  progress: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <svg
      viewBox="0 0 80 38"
      className={`h-7 w-14 shrink-0 ${className}`.trim()}
      aria-hidden
      focusable="false"
    >
      {/* Ground line */}
      <line
        x1={0}
        y1={36.5}
        x2={80}
        y2={36.5}
        stroke="rgb(var(--accent) / 0.35)"
        strokeWidth={1}
      />

      {/* Tower silhouettes */}
      {TOWERS.map((t, i) => (
        <g key={i}>
          {t.spire && (
            <line
              x1={t.x + t.w / 2}
              y1={1}
              x2={t.x + t.w / 2}
              y2={t.y}
              stroke={clamped >= 1 ? "rgb(var(--accent))" : "#263A55"}
              strokeWidth={1.2}
              strokeLinecap="round"
              className="transition-colors duration-500"
            />
          )}
          <rect
            x={t.x}
            y={t.y}
            width={t.w}
            height={t.h}
            rx={1}
            fill="#0D192A"
            stroke={clamped >= 0.95 && t.spire ? "rgb(var(--accent) / 0.65)" : "#263A55"}
            strokeWidth={0.8}
            className="transition-colors duration-500"
          />
        </g>
      ))}

      {/* Windows lighting up as you earn your skyline */}
      {WINDOWS.map((w, i) => {
        const lit = clamped >= w.threshold;
        return (
          <rect
            key={i}
            x={w.x}
            y={w.y}
            width={2.6}
            height={2.8}
            rx={0.5}
            fill={lit ? "rgb(var(--accent))" : "#1B2A40"}
            opacity={lit ? 0.95 : 0.45}
            className="skyline-window"
          />
        );
      })}
    </svg>
  );
}
