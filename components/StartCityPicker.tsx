"use client";

import { tr, trx } from "@/lib/i18n/core";
import Image from "next/image";
import { useRef, useState } from "react";
import type { StartCity } from "@/lib/game/types";
import { MAP_VIEWBOX, sy } from "@/lib/ui/worldmap";
import { CITY_POSITIONS } from "@/lib/ui/worldmap.generated";
import { cityVisual } from "@/lib/ui/visuals";
import { MapSurface } from "@/components/visuals/map/MapSurface";
import { ArtFrame } from "@/components/visuals/ArtFrame";
import { BrandLockup } from "./BrandLockup";

/**
 * WHERE DO YOU START?
 *
 * The second half of choosing a career, and a real decision rather than a
 * flavour dropdown: every city on this screen changes numbers the simulation
 * reads, and each one states which. The careers generate those lines from
 * their own tables (see `startCities` on each `CareerDef`), so a city cannot
 * advertise a market that does not exist.
 *
 * ------------------------------------------------------------ the look
 *
 * This screen used to be a flat map with 4px dots above a list of text
 * cards, and none of the fourteen city photographs the game already has
 * (owner, Nov 2026: "not that detailed… the photos are just not in there…
 * more authentic and more premium, more lively"). Now:
 *
 *   - the chosen city is the hero: its photograph, its name, how hard it is,
 *     and what changes there;
 *   - the map flies to it (a CSS zoom, 600ms), with a beacon on it and an
 *     arc drawn from the city you looked at before. The other places your
 *     career can start twinkle softly, out of step, like lit windows;
 *   - every card in the list carries a small photo of its city.
 *
 * All the motion stops under reduced motion. The photographs load small
 * (56px on the cards) and only the chosen one loads large, so fourteen
 * full-size images never land at once.
 *
 * ------------------------------------------------------------- the map
 *
 * The map answers "where *is* that". It is a second view of the list, not
 * the only way to choose: every city is reachable from the list, which is the
 * reliable path for a screen reader and on a phone, where a marker is not a
 * touch target. It is the same coastline the Physician's network map draws
 * (`MapSurface` is shared), so the world does not change shape between
 * screens; the glow, the vignette and the beacon are this screen's own.
 */

/** How far the map zooms in on the chosen city. */
const ZOOM = 1.7;
/** How far the map may pan before its edge would show. */
const PAN = 50 - 50 / ZOOM;
const clamp = (v: number) => Math.max(-PAN, Math.min(PAN, v));

const DIFFICULTY = {
  hard: { word: "Hard", tone: "text-alarm border-alarm/50" },
  even: { word: "Even", tone: "text-caution border-caution/50" },
  gentle: { word: "Gentle", tone: "text-good border-good/50" },
} as const;

/** A city's place on the map, as percentages of the board. */
function placeOf(c: StartCity): { x: number; y: number } | null {
  const p = CITY_POSITIONS[c.position];
  if (!p) return null;
  return { x: p.x, y: (sy(p.y) / MAP_VIEWBOX.h) * 100 };
}

export function StartCityPicker({
  careerLabel,
  cities,
  onBegin,
  onBack,
}: {
  careerLabel: string;
  cities: StartCity[];
  onBegin: (cityId: string) => void;
  onBack: () => void;
}) {
  const [picked, setPicked] = useState(cities[0]?.id ?? "");
  /* The city looked at before, so the map can draw the hop between them. */
  const [from, setFrom] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const chosen = cities.find((c) => c.id === picked) ?? cities[0];
  if (!chosen) return null;

  const pick = (id: string) => {
    if (id === picked) return;
    setFrom(picked);
    setPicked(id);
    /* On a phone the list is below the fold; bring the map and the answer
       back into view. */
    if (window.matchMedia("(max-width: 1023px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      top.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  };

  const here = placeOf(chosen);
  const pan = here
    ? { x: clamp(50 - here.x), y: clamp(50 - here.y) }
    : { x: 0, y: 0 };
  /* Where a point on the board lands on screen, once zoomed and panned. */
  const onScreen = (p: { x: number; y: number }) => ({
    left: `${50 + ZOOM * (p.x + pan.x - 50)}%`,
    top: `${50 + ZOOM * (p.y + pan.y - 50)}%`,
  });
  const prev = from ? cities.find((c) => c.id === from) : undefined;
  const there = prev ? placeOf(prev) : null;
  const visual = cityVisual(chosen.position);
  const diff = DIFFICULTY[chosen.difficulty];

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-4 pt-5 sm:px-8 sm:pt-10">
      <header className="rise">
        <div className="mb-3 flex items-center justify-between gap-3">
          <BrandLockup size="sm" as="p" />
        </div>
        <div className="flex items-center gap-3">
          <span className="sign text-[11.5px] text-clinical">{careerLabel}</span>
          <span className="h-px flex-1 bg-rule" />
          <span className="num text-[11.5px] text-ink-faint">
            {cities.length} {tr("PLACES")}
          </span>
        </div>
        <h1 className="mt-3 text-[22px] font-semibold leading-tight text-ink">
          {tr("Where do you start?")}
        </h1>
        <p className="mt-1 text-[13px] leading-snug text-ink-soft">
          {tr("Each city changes what the work pays and what it costs to be there.")}
        </p>
      </header>

      <div ref={top} className="mt-4 grid scroll-mt-3 items-start gap-3 lg:grid-cols-[1.25fr_1fr]">
        {/* ----------------------------------------------------------- map */}
        <section
          className="keep-dark rise city-map relative overflow-hidden rounded-[14px] border border-rule bg-[#0A1526]"
          aria-label={tr("Map of where a {careerLabel} can start", { careerLabel: careerLabel })}
        >
          <div className="relative w-full" style={{ aspectRatio: "100 / 56" }}>
            <div
              className="city-map-zoom absolute inset-0"
              style={{
                transform: `scale(${ZOOM}) translate(${pan.x}%, ${pan.y}%)`,
              }}
            >
              <MapSurface viewBox={MAP_VIEWBOX} />
              <svg
                viewBox={`0 0 ${MAP_VIEWBOX.w} ${MAP_VIEWBOX.h}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                aria-hidden
              >
                <defs>
                  <radialGradient id="city-glow">
                    <stop offset="0" stopColor="rgb(var(--accent))" stopOpacity="0.55" />
                    <stop offset="1" stopColor="rgb(var(--accent))" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* The hop from the city looked at before. Keyed, so it
                    draws again on every new pick. */}
                {here && there && (
                  <path
                    key={`${from}-${chosen.id}`}
                    d={arc(there, here)}
                    pathLength={120}
                    fill="none"
                    stroke="rgb(var(--accent))"
                    strokeWidth={1}
                    strokeLinecap="round"
                    strokeDasharray="120"
                    opacity={0.7}
                    vectorEffect="non-scaling-stroke"
                    className="route-draw"
                  />
                )}

                {cities.map((c, i) => {
                  const p = placeOf(c);
                  if (!p || c.id === chosen.id) return null;
                  const y = (p.y * MAP_VIEWBOX.h) / 100;
                  return (
                    <g key={c.id}>
                      <circle cx={p.x} cy={y} r={1.1} fill="#F4B860" opacity={0.12} />
                      <circle
                        cx={p.x}
                        cy={y}
                        r={0.42}
                        fill="#F6D9A8"
                        className="city-twinkle"
                        style={{ animationDelay: `${(i * 0.7) % 3.2}s` }}
                      />
                    </g>
                  );
                })}

                {here && (
                  <g key={chosen.id}>
                    <circle
                      cx={here.x}
                      cy={(here.y * MAP_VIEWBOX.h) / 100}
                      r={4.5}
                      fill="url(#city-glow)"
                    />
                    <circle
                      cx={here.x}
                      cy={(here.y * MAP_VIEWBOX.h) / 100}
                      r={1.6}
                      fill="none"
                      stroke="rgb(var(--accent))"
                      strokeWidth={1.2}
                      vectorEffect="non-scaling-stroke"
                      className="city-beacon"
                    />
                    <circle
                      cx={here.x}
                      cy={(here.y * MAP_VIEWBOX.h) / 100}
                      r={0.62}
                      fill="#FFF4E0"
                      stroke="rgb(var(--accent))"
                      strokeWidth={1.4}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                )}
              </svg>
            </div>

            {/* Light falling off towards the edges, so the eye lands on the
                city rather than the frame. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(4,9,18,0.65)_100%)]"
            />

            {/*
             * The name, in HTML rather than SVG: the board is drawn with a
             * non-uniform `preserveAspectRatio`, which would stretch text, and
             * outside the zoom so it stays its own size.
             */}
            {here && (
              <span
                aria-hidden
                className="city-map-label pointer-events-none absolute -translate-x-1/2 translate-y-3 whitespace-nowrap rounded-full border border-clinical/50 bg-[#070E19]/80 px-2 py-0.5 text-[11px] font-medium tracking-wide text-clinical backdrop-blur-sm"
                style={onScreen(here)}
              >
                {chosen.name}
              </span>
            )}
          </div>
        </section>

        {/* ---------------------------------------------------------- hero */}
        <div
          key={chosen.id}
          className="swap-in overflow-hidden rounded-[14px] border border-rule bg-card"
        >
          <ArtFrame
            visual={visual}
            ratio="aspect-[16/8]"
            scrim="bottom"
            sizes="(min-width: 1024px) 480px, 100vw"
            priority
            imageClassName="brightness-[1.12]"
          >
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-3.5 pb-3">
              <div>
                <h2 className="display text-[26px] leading-none text-ink">
                  {chosen.name}
                </h2>
                <p className="mt-1 text-[12.5px] text-ink-soft">{chosen.country}</p>
              </div>
              <span
                className={`sign shrink-0 rounded-full border bg-[#070E19]/70 px-2 py-0.5 text-[11px] ${diff.tone}`}
              >
                {diff.word}
              </span>
            </div>
          </ArtFrame>
          <div className="px-3.5 pb-3.5 pt-3">
            <p className="text-[13.5px] leading-snug text-ink-soft">{trx(chosen.blurb)}</p>
            <p className="sign mt-3 text-[11px] text-ink-faint">{tr("What changes here")}</p>
            <ul className="mt-1.5 space-y-1">
              {chosen.effects.map((e) => (
                <li key={e} className="flex gap-2 text-[13px] leading-snug text-ink">
                  <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-clinical" />
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------- the list */}
      <h2 className="sign mt-6 text-[11px] text-ink-faint">{tr("All")} {cities.length} {tr("places")}</h2>
      <ul className="rise mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((c) => {
          const on = c.id === chosen.id;
          const v = cityVisual(c.position);
          const d = DIFFICULTY[c.difficulty];
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => pick(c.id)}
                aria-pressed={on}
                className={`flex h-full w-full items-center gap-3 rounded-[12px] border p-2 text-left transition ${
                  on
                    ? "border-clinical bg-clinical-tint"
                    : "border-rule bg-card hover:border-clinical/60"
                }`}
              >
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[9px] bg-paper">
                  {v && (
                    <Image
                      src={v.src}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                      style={{ objectPosition: v.focus }}
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="display text-[17px] leading-none text-ink">{c.name}</span>
                    <span className={`sign shrink-0 text-[10.5px] ${d.tone.split(" ")[0]}`}>
                      {d.word}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11.5px] text-ink-faint">{c.country}</span>
                  <span className="mt-1 line-clamp-1 text-[12.5px] leading-snug text-ink-soft">
                    {trx(c.blurb)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* --------------------------------------------------------- commit */}
      <div className="sticky bottom-0 mt-5 flex flex-wrap items-center gap-2 border-t border-rule bg-void/95 py-3 backdrop-blur">
        <button
          type="button"
          onClick={() => onBegin(chosen.id)}
          className="btn btn-primary btn-lg flex-1 whitespace-nowrap sm:flex-none"
        >
          {tr("Begin in")} {chosen.name}
        </button>
        {/* "Careers" on a phone, so both buttons fit on one line. */}
        <button
          type="button"
          onClick={onBack}
          className="btn btn-secondary btn-lg whitespace-nowrap"
        >
          <span aria-hidden>←</span> <span className="sm:hidden">{tr("Careers")}</span>
          <span className="hidden sm:inline">{tr("Choose another career")}</span>
        </button>
      </div>
    </main>
  );
}

/** A gentle arc between two board points (percent units), bowed upwards. */
function arc(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const h = MAP_VIEWBOX.h / 100;
  const ax = a.x, ay = a.y * h, bx = b.x, by = b.y * h;
  const dist = Math.hypot(bx - ax, by - ay);
  const cx = (ax + bx) / 2;
  const cy = (ay + by) / 2 - Math.max(2, dist * 0.35);
  return `M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`;
}
