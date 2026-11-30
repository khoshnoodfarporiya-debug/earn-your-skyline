"use client";

import { tr, trx } from "@/lib/i18n/core";
import { useEffect, useState } from "react";
import {
  CAREER_PREVIEWS,
  SUGGESTED_FIRST,
  getCareer,
  previewCareersOn,
} from "@/lib/game/careers";
import { careerVisual } from "@/lib/ui/visuals";
import { ArtFrame } from "./visuals/ArtFrame";
import { StartCityPicker } from "./StartCityPicker";
import { BetaBadge } from "./BetaBadge";
import { Settings } from "./Settings";
import { BrandLockup } from "./BrandLockup";
import { InstallHint } from "./onboarding/InstallHint";
import { MoveProgress } from "./MoveProgress";

/**
 * Career selection.
 *
 * Each career is a short card: cover art, its name, how hard it is and one
 * line on the life. The first tap opens the card's detail (what it hands you,
 * what can go wrong, its rule); the second moves on to *where* you start.
 *
 * The detail used to be on every card at once, under a large title and a
 * paragraph of introduction: on a phone the screen was over 6,000px tall and a
 * newcomer met forty bullet points before choosing anything. The owner asked
 * for smaller headers and less to read on the first screen (Nov 2026), so the
 * page now opens with a one-line title, "Pick a career", and seven short
 * cards. Nothing was removed; it waits behind the first tap.
 *
 * Two questions, two screens: which life, then which city. They are separate
 * because they are separate decisions — the city changes what the work is
 * worth and what it costs to be there, and asking both at once on a phone
 * would mean neither could be read properly.
 *
 * Closed careers are still legible: they are `disabled`, marked as such, and
 * carry the same information, because "why can't I play this" is a question
 * the screen should answer.
 */
export function CareerSelect({
  onPick,
  hasSave,
  onContinue,
  playerName = "",
  onSignOut,
}: {
  onPick: (careerId: string, cityId?: string) => void;
  hasSave: boolean;
  onContinue: () => void;
  /** Who is signed in, for the greeting. Empty is a valid state. */
  playerName?: string;
  onSignOut?: () => void;
}) {
  const [armed, setArmed] = useState<string | null>(null);
  /* "Coming soon" careers open only behind the preview switch. Read after
     mount, so the server's HTML (always locked) and the first client frame
     agree. */
  const [preview, setPreview] = useState(false);
  useEffect(() => setPreview(previewCareersOn()), []);
  /* The career whose start city is being chosen, if we are on that step. */
  const [placing, setPlacing] = useState<string | null>(null);

  const placingCareer = placing ? getCareer(placing) : undefined;
  if (placingCareer && (placingCareer.startCities?.length ?? 0) > 0) {
    return (
      <StartCityPicker
        careerLabel={placingCareer.label}
        cities={placingCareer.startCities!}
        onBegin={(cityId) => onPick(placingCareer.id, cityId)}
        onBack={() => setPlacing(null)}
      />
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 pb-10 pt-5 sm:px-8 sm:pt-10">
      {/* One line: the name, and the build. The big lockup lives on the
          front door; by here the player has already met it. */}
      <header className="rise">
        <div className="flex items-center justify-between gap-3">
          <BrandLockup size="sm" />
          <div className="flex items-center gap-2">
            <BetaBadge compact />
            <Settings />
          </div>
        </div>

        {/*
          Who is playing, and the way out. A signed-in game with no way to
          say "not me" is a trap for anybody sharing a computer.
        */}
        {playerName && (
          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-ink-faint">
            <span>
              {tr("Signed in as")}{" "}
              <span className="font-medium text-ink-soft">{playerName}</span>
            </span>
            {onSignOut && (
              <>
                <span aria-hidden>·</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-[32px] rounded-form px-1 text-clinical underline-offset-2 transition hover:underline"
                >
                  {tr("Not you?")}
                </button>
              </>
            )}
          </p>
        )}
      </header>

      <InstallHint className="rise mt-4" />

      {hasSave && (
        <button
          onClick={onContinue}
          className="btn btn-primary btn-lg rise mt-4 w-full sm:w-fit"
        >
          {tr("Continue your run")}
        </button>
      )}

      <div className="rise mt-6">
        <h2 className="text-[19px] font-semibold leading-tight text-ink">
          {hasSave ? tr("Or start a new career") : tr("Pick a career")}
        </h2>
        {/*
          The steer, in one line. Seven careers is a lot to meet at once, and
          "which one teaches me the game" is a question the screen answers.
          The Chef's card carries the same mark.
        */}
        <p className="mt-1 text-[13px] leading-snug text-ink-soft">
          {!hasSave && (
            <>
              <span className="font-medium text-gold">{tr("New here?")}</span> {tr("Start with the Chef.")}{" "}
            </>
          )}
          {tr("Tap a card to see more.")}
        </p>
      </div>

      <div className="mt-4 grid items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {CAREER_PREVIEWS.map((c, i) => {
          const soon = !!c.comingSoon && !preview;
          const open = c.available && !soon;
          const selected = open && armed === c.id;
          const suggested = c.id === SUGGESTED_FIRST;
          return (
            <button
              key={c.id}
              type="button"
              disabled={!open}
              aria-pressed={open ? selected : undefined}
              onClick={() => {
                if (!open) return;
                /* Armed already: on to where. A career with nowhere to choose
                   between starts immediately, which is what a career with one
                   place has always done. */
                if (selected) {
                  const def = getCareer(c.id);
                  if ((def?.startCities?.length ?? 0) > 0) setPlacing(c.id);
                  else onPick(c.id);
                } else {
                  setArmed(c.id);
                }
              }}
              style={{ animationDelay: `${i * 70}ms` }}
              className={`rise group flex flex-col overflow-hidden rounded-form border bg-card text-left outline-none transition-[border-color,box-shadow,transform] duration-200 motion-reduce:transition-none ${
                open
                  ? selected
                    ? "-translate-y-0.5 border-clinical shadow-[0_0_0_1px_rgb(var(--accent)/0.5),0_10px_30px_-12px_rgb(var(--accent)/0.45)]"
                    : "border-rule hover:-translate-y-0.5 hover:border-clinical/70 focus-visible:border-clinical focus-visible:shadow-[0_0_0_2px_rgb(var(--accent)/0.55)]"
                  : "cursor-not-allowed border-rule-soft opacity-70"
              }`}
            >
              {/*
               * A compact row (Nov 2026, the owner: the cards were too big
               * and too much to read to help anyone choose). A small cover,
               * the name and how hard it is, and one line on who it suits.
               * The first tap opens a few lines more; the second goes on to
               * where you start.
               */}
              <div className="flex items-center gap-3 p-2.5">
                {/* "Open" stays first in the card's name for assistive tech
                    (and the tests); a closed card says so on its face. */}
                {open ? <span className="sr-only">{tr("Open")}</span> : null}
                <div className="relative w-[76px] shrink-0 overflow-hidden rounded-form sm:w-[84px]">
                  <ArtFrame
                    visual={careerVisual(c.id)}
                    ratio="aspect-square"
                    sizes="84px"
                    /* Every cover is eager: whichever one the browser picks
                       as the largest paint must not be lazy, and nothing
                       else competes for bandwidth on this screen. */
                    priority
                    imageClassName={`brightness-[1.18] contrast-[1.05] transition-transform duration-500 motion-reduce:transition-none ${
                      open ? "group-hover:scale-[1.06]" : "grayscale brightness-[0.9]"
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="display text-[19px] leading-tight text-ink">{trx(c.label)}</h3>
                    <span className="sign text-[10.5px] text-caution">{trx(c.difficulty)}</span>
                    {/* The one card a newcomer should look at first.
                        aria-hidden: the "New here? Start with the Chef" line
                        above already says it, and anything else inside this
                        button would rename it for a screen reader. */}
                    {suggested && (
                      <span
                        aria-hidden
                        className="rounded-full border border-gold/60 px-1.5 py-px text-[9.5px] tracking-widest text-gold"
                      >
                        {tr("START HERE")}
                      </span>
                    )}
                    {soon && (
                      <span className="rounded-full border border-gold/40 px-1.5 py-px text-[9.5px] tracking-widest text-gold/90">
                        {tr("COMING SOON")}
                      </span>
                    )}
                    {!c.available && (
                      <span className="rounded-full border border-rule px-1.5 py-px text-[9.5px] tracking-widest text-ink-faint">
                        {tr("CLOSED")}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-ink-soft">
                    {trx(c.pitch)}
                  </p>
                </div>
                <span
                  aria-hidden
                  className={`shrink-0 text-[18px] transition-transform motion-reduce:transition-none ${
                    selected ? "rotate-90 text-clinical" : open ? "text-ink-faint" : "opacity-0"
                  }`}
                >
                  ›
                </span>
              </div>

              {/* A little more, once the player has shown interest: the
                  situation, one thing that helps, one that hurts. */}
              {selected && (
                <div className="card-open border-t border-rule-soft px-3 pb-3 pt-2.5">
                  <p className="text-[13px] leading-snug text-ink">{trx(c.tagline)}</p>
                  <ul className="mt-2 space-y-1">
                    <li className="flex gap-1.5 text-[12.5px] leading-snug text-ink-soft">
                      <span aria-hidden className="text-good">+</span>
                      {c.advantages[0]}
                    </li>
                    <li className="flex gap-1.5 text-[12.5px] leading-snug text-ink-soft">
                      <span aria-hidden className="text-alarm">−</span>
                      {c.risks[0]}
                    </li>
                  </ul>
                  <span className="sign mt-3 flex items-center justify-center gap-1.5 rounded-form bg-clinical px-3 py-2.5 text-[12px] text-on-accent">
                    {tr("Choose where →")}
                  </span>
                </div>
              )}
              {!c.available && (
                <span className="sign px-3 pb-2.5 text-[11px] text-ink-faint">{tr("Not built yet")}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Another device, or the game on the Home Screen: see MoveProgress. */}
      <div className="mt-6 flex justify-center">
        <MoveProgress />
      </div>
    </main>
  );
}
