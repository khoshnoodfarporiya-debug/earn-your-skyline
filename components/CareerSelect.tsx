"use client";

import { useState } from "react";
import {
  CAREER_PREVIEWS,
  SUGGESTED_FIRST,
  getCareer,
} from "@/lib/game/careers";
import { careerVisual } from "@/lib/ui/visuals";
import { CareerBadge } from "./Icons";
import { ArtFrame } from "./visuals/ArtFrame";
import { StartCityPicker } from "./StartCityPicker";
import { BetaBadge } from "./BetaBadge";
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
          <BetaBadge compact />
        </div>

        {/*
          Who is playing, and the way out. A signed-in game with no way to
          say "not me" is a trap for anybody sharing a computer.
        */}
        {playerName && (
          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-ink-faint">
            <span>
              Signed in as{" "}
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
                  Not you?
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
          Continue your run
        </button>
      )}

      <div className="rise mt-6">
        <h2 className="text-[19px] font-semibold leading-tight text-ink">
          {hasSave ? "Or start a new career" : "Pick a career"}
        </h2>
        {/*
          The steer, in one line. Seven careers is a lot to meet at once, and
          "which one teaches me the game" is a question the screen answers.
          The Chef's card carries the same mark.
        */}
        <p className="mt-1 text-[13px] leading-snug text-ink-soft">
          {!hasSave && (
            <>
              <span className="font-medium text-gold">New here?</span> Start
              with the Chef.{" "}
            </>
          )}
          Tap a card to see more.
        </p>
      </div>

      <div className="mt-4 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CAREER_PREVIEWS.map((c, i) => {
          const selected = armed === c.id;
          const suggested = c.id === SUGGESTED_FIRST;
          return (
            <button
              key={c.id}
              type="button"
              disabled={!c.available}
              aria-pressed={c.available ? selected : undefined}
              onClick={() => {
                if (!c.available) return;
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
              className={`rise group flex flex-col overflow-hidden rounded-form border text-left outline-none transition-[border-color,box-shadow,transform] duration-200 motion-reduce:transition-none ${
                c.available
                  ? selected
                    ? "-translate-y-0.5 border-clinical shadow-[0_0_0_1px_rgb(var(--accent)/0.5),0_10px_30px_-12px_rgb(var(--accent)/0.45)]"
                    : "border-rule hover:-translate-y-0.5 hover:border-clinical/70 focus-visible:border-clinical focus-visible:shadow-[0_0_0_2px_rgb(var(--accent)/0.55)]"
                  : "cursor-not-allowed border-rule-soft opacity-70"
              }`}
            >
              {/* Cover. Cropped, never stretched, with a scrim under the name. */}
              <ArtFrame
                visual={careerVisual(c.id)}
                ratio="aspect-[16/7]"
                scrim="bottom"
                sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                /*
                 * Every cover is eager, and that is the point rather than an
                 * oversight.
                 *
                 * Whichever one the browser picks as the Largest Contentful
                 * Paint must not be lazy, and which one it picks is not
                 * predictable: it moves with the viewport, with the row the
                 * grid happens to wrap at, and with what is already cached.
                 * Marking only the first left Next warning about the third;
                 * marking the first three left it warning about the seventh
                 * once more cards were added. There is nothing else competing
                 * for bandwidth on this screen, so the honest answer is that
                 * all of them load.
                 */
                priority
                /* The source art is night-lit; a small lift keeps the subject
                   readable under the caption scrim. */
                imageClassName={`brightness-[1.18] contrast-[1.05] transition-transform duration-500 motion-reduce:transition-none ${
                  c.available
                    ? "group-hover:scale-[1.04]"
                    : "grayscale brightness-[0.9]"
                }`}
              >
                <div className="absolute inset-x-0 top-0 flex items-start justify-end gap-2 p-2.5">
                  {/* Every career is open, so "OPEN" on all seven said nothing
                      to the eye. It stays in the card's name for assistive
                      tech (and the tests); a closed card still shows it. */}
                  {c.available ? (
                    <span className="sr-only">Open</span>
                  ) : (
                    <span className="mr-auto rounded-full border border-rule bg-[#070E19]/70 px-2 py-0.5 text-[10.5px] tracking-widest text-ink-faint">
                      CLOSED
                    </span>
                  )}
                  {/* The one card a newcomer should look at first. Marked
                      rather than reordered, so the list stays stable. */}
                  {/*
                    `aria-hidden` on purpose. This badge is a visual echo of
                    the "New here? Start with the Chef" line in the header,
                    which a screen reader already reads — and anything inside
                    this button becomes part of its accessible name, so an
                    un-hidden badge would rename the card to "OPEN START HERE
                    Chef" for assistive tech and for every test that finds it
                    by name.
                  */}
                  {suggested && (
                    <span
                      aria-hidden
                      className="mr-auto rounded-full border border-gold/60 bg-[#070E19]/70 px-2 py-0.5 text-[10.5px] tracking-widest text-gold"
                    >
                      START HERE
                    </span>
                  )}
                  <span
                    className={c.available ? "text-clinical" : "text-ink-faint"}
                  >
                    <CareerBadge name={c.icon} size="sm" onArt />
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-3 pb-2.5">
                  <h3 className="display text-[22px] leading-none">{c.label}</h3>
                  <span className="sign shrink-0 text-[11.5px] text-caution">
                    {c.difficulty}
                  </span>
                </div>
              </ArtFrame>

              <div className="flex flex-col bg-card px-3 py-2.5">
                <p
                  className={`text-[13.5px] leading-snug text-ink-soft ${
                    selected ? "" : "line-clamp-2"
                  }`}
                >
                  {c.tagline}
                </p>

                {/* The detail, once the player has shown interest. */}
                {selected && (
                  <div className="card-open mt-3">
                    <dl className="space-y-2.5">
                      <div>
                        <dt className="sign text-[11px] text-good">
                          You start with
                        </dt>
                        <dd>
                          <ul className="mt-1 space-y-1">
                            {c.advantages.map((a) => (
                              <li
                                key={a}
                                className="flex gap-1.5 text-[13px] leading-snug text-ink"
                              >
                                <span aria-hidden className="text-good">
                                  +
                                </span>
                                {a}
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt className="sign text-[11px] text-alarm">
                          What can go wrong
                        </dt>
                        <dd>
                          <ul className="mt-1 space-y-1">
                            {c.risks.map((r) => (
                              <li
                                key={r}
                                className="flex gap-1.5 text-[13px] leading-snug text-ink"
                              >
                                <span aria-hidden className="text-alarm">
                                  −
                                </span>
                                {r}
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-3 border-t border-rule-soft pt-2.5">
                      <p className="sign text-[11px] text-ink-faint">The rule</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
                        {c.distinctRule}
                      </p>
                    </div>
                    <span className="sign mt-3 flex items-center justify-center gap-1.5 rounded-form bg-clinical px-3 py-2.5 text-[12px] text-on-accent">
                      Choose where →
                    </span>
                  </div>
                )}
                {!c.available && (
                  <span className="sign mt-2 text-[11px] text-ink-faint">
                    Not built yet
                  </span>
                )}
              </div>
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
