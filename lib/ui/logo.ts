/**
 * THE MARK'S GEOMETRY: "ASCENT" (chosen by the owner, 29 Nov 2026)
 *
 * Five towers stepping up like a rising chart on a 512 grid; the tallest is
 * gold, lit, with a spire, and stands on a gold ground line. One list of
 * shapes, drawn by `components/brand/LogoMark.tsx` in the game and by
 * `scripts/build-brand.ts` into the PNG icons, so the icon on a Home Screen
 * and the mark in a header can never drift apart.
 */

export type LogoPaint = "dim" | "gold";

export interface LogoRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  paint: LogoPaint | "window";
  opacity: number;
  /** Which tower it belongs to (0 to 4), for the loading screen's rise; -1
      for the ground line, which does not rise. */
  tower: number;
}

const W = 52;
const GAP = 14;
const BASE = 404;
const HEIGHTS = [96, 142, 196, 254, 318];
const DIM = [0.28, 0.42, 0.56, 0.72];

export const TILE = { size: 512, radius: 112, top: "#14284A", bottom: "#08111F" };
export const GOLD = { top: "#FFD58A", bottom: "#E0A043" };
export const DIM_FILL = "#DCE6F2";
export const WINDOW_FILL = "#08111F";

export function logoRects(): LogoRect[] {
  const x0 = 256 - (5 * W + 4 * GAP) / 2;
  const out: LogoRect[] = [];
  HEIGHTS.forEach((h, i) => {
    const x = x0 + i * (W + GAP);
    const y = BASE - h;
    if (i < 4) {
      out.push({ x, y, width: W, height: h, rx: 6, paint: "dim", opacity: DIM[i], tower: i });
      return;
    }
    out.push({ x, y, width: W, height: h, rx: 6, paint: "gold", opacity: 1, tower: 4 });
    out.push({ x: x + W / 2 - 3, y: y - 42, width: 6, height: 46, rx: 3, paint: "gold", opacity: 1, tower: 4 });
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 2; c++) {
        out.push({
          x: x + 12 + c * 18,
          y: y + 20 + r * 42,
          width: 10,
          height: 20,
          rx: 2,
          paint: "window",
          /* One window left lit: someone is still at work. */
          opacity: r === 1 && c === 0 ? 0 : 0.55,
          tower: 4,
        });
      }
    }
  });
  out.push({
    x: x0 - 10,
    y: BASE + 14,
    width: 5 * W + 4 * GAP + 20,
    height: 8,
    rx: 4,
    paint: "gold",
    opacity: 0.9,
    tower: -1,
  });
  return out;
}

/**
 * The mark as an SVG document, for the icon builder. `inset` shrinks the
 * drawing inside the tile (a maskable icon must keep its content in the
 * middle 80%); `tile: false` draws no rounded tile, for an icon whose shape
 * the operating system cuts itself.
 */
export function logoSvg({
  size = 512,
  inset = 1,
  rounded = true,
}: { size?: number; inset?: number; rounded?: boolean } = {}): string {
  const k = inset;
  const shift = (512 - 512 * k) / 2;
  const rects = logoRects()
    .map((r) => {
      const fill = r.paint === "gold" ? "url(#au)" : r.paint === "dim" ? DIM_FILL : WINDOW_FILL;
      return `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="${r.rx}" fill="${fill}" fill-opacity="${r.opacity}"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TILE.top}"/><stop offset="1" stop-color="${TILE.bottom}"/></linearGradient>
<linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD.top}"/><stop offset="1" stop-color="${GOLD.bottom}"/></linearGradient>
</defs>
<rect width="512" height="512" rx="${rounded ? TILE.radius : 0}" fill="url(#bg)"/>
<g transform="translate(${shift} ${shift}) scale(${k})">${rects}</g>
</svg>`;
}
