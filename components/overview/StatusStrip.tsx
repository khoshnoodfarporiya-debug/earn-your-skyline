"use client";

import { tr, trx } from "@/lib/i18n/core";
import type { RunState } from "@/lib/game/types";
import { money } from "@/lib/game/format";
import { cashTone, weeklyBurnFor } from "@/lib/ui/constraint";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import { SkylineProgress } from "../ui/SkylineProgress";

/**
 * The three numbers a player should never have to hunt for: what is in the
 * bank, what is still owed, and how far along the goal is.
 *
 * It used to carry Week and Time left as well. The week now lives in the game
 * header on every screen, and the time left is the row of dots on the commit
 * bar, right beside the button that spends it (iPhone Week prototype, Nov
 * 2026). Each number now appears once.
 *
 * Sticky under the header so it stays true while scrolling a long screen.
 */
export function StatusStrip({
  state,
  goal,
  projectedCash,
}: {
  state: RunState;
  /** The career's objective progress, 0–1. */
  goal: number;
  /** Optional projected cash impact from the current week's plan. */
  projectedCash?: { value: string; tone: "good" | "bad" | "neutral" };
}) {
  /* Career-dispatched: the Chef's rent and wages, the Solicitor's chambers
     and salaries, the Physician's costs — each from its own model. Null means
     the career states its constraint its own way. */
  const burn = weeklyBurnFor(state) ?? 0;
  const pct = Math.round(Math.max(0, Math.min(1, goal)) * 100);

  const toneClass = {
    plain: "text-ink",
    good: "text-good",
    caution: "text-caution",
    alarm: "text-alarm",
  };

  const cells = [
    {
      label: "Cash",
      raw: state.r.cash,
      value: money(state.r.cash),
      /* "No fixed costs" is only claimable when the career's own model says
         the burn is genuinely zero — a Physician before the first lease. */
      sub:
        burn > 0
          ? tr("{v0}/wk out", { v0: money(burn) })
          : weeklyBurnFor(state) === 0
            ? "no fixed costs"
            : "",
      tone: cashTone(state),
      preview: projectedCash,
    },
    {
      label: "Debt",
      raw: state.r.debt,
      value: money(state.r.debt),
      sub: state.r.debt > 0 ? "to clear" : "cleared",
      tone: state.r.debt > 0 ? ("plain" as const) : ("good" as const),
      preview: undefined,
    },
  ] as const;

  return (
    <div data-tour="status" className="form sticky top-[calc(env(safe-area-inset-top)+0.5rem)] z-30 overflow-hidden">
      {/* A definition list, because that is what these are: labelled values.
          It gives each number an accessible name of its own. */}
      <dl className="grid grid-cols-3 gap-px bg-rule-soft">
        {cells.map((c) => (
          <div key={c.label} className="min-w-0 bg-card px-3 py-2.5 sm:px-4">
            <dt className="sign text-[11.5px] text-ink-faint">{trx(c.label)}</dt>
            <dd
              aria-label={`${c.label}: ${c.value} ${c.sub}`}
              className={`num mt-0.5 truncate text-[18px] font-semibold leading-tight tracking-tight sm:text-[22px] ${toneClass[c.tone]}`}
            >
              <AnimatedNumber value={c.raw} format={(n) => money(Math.round(n))} />
            </dd>
            <dd aria-hidden className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] leading-none text-ink-faint">
              <span className="truncate">{trx(c.sub)}</span>
              {c.preview && (
                <span
                  className={`num shrink-0 rounded px-1 py-0.5 text-[10.5px] font-semibold ${
                    c.preview.tone === "good"
                      ? "bg-good-tint text-good"
                      : c.preview.tone === "bad"
                        ? "bg-alarm-tint text-alarm"
                        : "bg-paper text-ink-soft"
                  }`}
                >
                  {c.preview.value}
                </span>
              )}
            </dd>
          </div>
        ))}
        <div className="min-w-0 bg-card px-3 py-2.5 sm:px-4">
          <div className="flex items-start justify-between gap-1">
            <div className="min-w-0">
              <dt className="sign text-[11.5px] text-ink-faint">{tr("Goal")}</dt>
              <dd
                aria-label={tr("Goal: {pct}% of the way", { pct: pct })}
                className="num mt-0.5 text-[18px] font-semibold leading-tight tracking-tight text-clinical sm:text-[22px]"
              >
                <AnimatedNumber value={pct} format={(n) => `${Math.round(n)}%`} />
              </dd>
            </div>
            <SkylineProgress progress={goal} className="hidden xs:block sm:hidden" />
          </div>
          <dd aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-rule">
            <span
              className="block h-full rounded-full bg-clinical transition-[width] duration-500 ease-out"
              style={{ width: `${Math.max(2, pct)}%` }}
            />
          </dd>
        </div>
      </dl>
    </div>
  );
}
