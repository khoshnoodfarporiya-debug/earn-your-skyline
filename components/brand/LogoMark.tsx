import { useId } from "react";
import { DIM_FILL, GOLD, TILE, WINDOW_FILL, logoRects } from "@/lib/ui/logo";

/**
 * THE MARK: "ASCENT" (chosen by the owner, 29 Nov 2026)
 *
 * Five towers stepping up like a rising chart; the tallest is gold, lit, and
 * carries a spire. It says both halves of the name at once: earning (the
 * climb) and the skyline (the towers). It replaced a generated picture the
 * owner felt looked AI-made.
 *
 * Exact geometry from `lib/ui/logo.ts`, drawn inline, so it is sharp at 34px
 * in a header and at 512px as an app icon, and the PNG icons are made from
 * the same shapes (`scripts/build-brand.ts`).
 *
 * `rise` grows the towers one after another, for the loading screen. Reduced
 * motion is handled in CSS (`.logo-rise`).
 */
const RECTS = logoRects();

export function LogoMark({
  size = 48,
  rise = false,
  tile = true,
  className = "",
}: {
  size?: number;
  /** Grow the towers in, one after another. */
  rise?: boolean;
  /** The rounded navy tile behind it; off for the mark on its own. */
  tile?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const towers = [0, 1, 2, 3, 4];
  const paint = (p: string) =>
    p === "gold" ? `url(#au${id})` : p === "dim" ? DIM_FILL : WINDOW_FILL;
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      aria-hidden
      className={className}
      shapeRendering="geometricPrecision"
    >
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={TILE.top} />
          <stop offset="1" stopColor={TILE.bottom} />
        </linearGradient>
        <linearGradient id={`au${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={GOLD.top} />
          <stop offset="1" stopColor={GOLD.bottom} />
        </linearGradient>
      </defs>
      {tile && <rect width="512" height="512" rx={TILE.radius} fill={`url(#bg${id})`} />}
      {towers.map((t) => (
        <g
          key={t}
          className={rise ? "logo-rise" : undefined}
          style={rise ? { animationDelay: `${t * 110}ms` } : undefined}
        >
          {RECTS.filter((r) => r.tower === t).map((r, i) => (
            <rect
              key={i}
              x={r.x}
              y={r.y}
              width={r.width}
              height={r.height}
              rx={r.rx}
              fill={paint(r.paint)}
              fillOpacity={r.opacity}
            />
          ))}
        </g>
      ))}
      {RECTS.filter((r) => r.tower === -1).map((r, i) => (
        <rect
          key={`g${i}`}
          x={r.x}
          y={r.y}
          width={r.width}
          height={r.height}
          rx={r.rx}
          fill={paint(r.paint)}
          fillOpacity={r.opacity}
        />
      ))}
    </svg>
  );
}
