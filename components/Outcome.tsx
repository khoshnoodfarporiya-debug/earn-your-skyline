"use client";

import { tr, trx } from "@/lib/i18n/core";
import type { CareerDef, RunState } from "@/lib/game/types";
import { formatResource } from "@/lib/game/format";
import { careerGoalMet } from "@/lib/game/retirement";
import { victoryVisual } from "@/lib/ui/visuals";
import { ArtFrame } from "./visuals/ArtFrame";
import { BrandLockup } from "./BrandLockup";

export function Outcome({
  career,
  state,
  onRestart,
  onMenu,
}: {
  career: CareerDef;
  state: RunState;
  onRestart: () => void;
  onMenu: () => void;
}) {
  const outcome = state.outcome!;
  const won = outcome.kind === "won";
  /*
   * "Won" in the engine only means the run ended on the player's terms — and
   * the only way it does is retiring, at any point, goal or no goal. The
   * victory scene is for a run that met its career's goal; a retirement that
   * fell short gets the plain stamped header instead (owner's decision,
   * November 2026). Each career has its own scene; the Physician keeps the
   * hospital.
   */
  const victory = won && careerGoalMet(career, state) ? victoryVisual(career.id) : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-5 py-14 sm:px-8">
      <div className="rise mb-6">
        <BrandLockup size="sm" as="p" />
      </div>
      {/*
       * The milestone artwork is shown for a run that met its goal and
       * nothing else — see `victory` above. Anything short of that gets the
       * plain stamped header below, because it has not been earned.
       */}
      {victory && (
        <ArtFrame
          visual={victory}
          ratio="aspect-[21/9]"
          scrim="full"
          sizes="(min-width: 768px) 672px, 100vw"
          priority
          className="rise mb-8 rounded-form border border-clinical/40 shadow-[0_0_40px_-16px_rgb(var(--accent)/0.55)]"
        >
          <div className="absolute inset-0 flex flex-col justify-end p-5">
            <span className="sign text-[11.5px] text-clinical drop-shadow-[0_1px_4px_rgb(var(--c-halo)/0.9)]">
              {tr("Milestone reached")}
            </span>
            {/* The page heading, not a styled paragraph: a won run must still
                announce itself to a screen reader the way a lost one does. */}
            <h1 className="display mt-1 text-3xl leading-none text-ink drop-shadow-[0_2px_8px_rgb(var(--c-halo)/0.95)] sm:text-4xl">
              {trx(outcome.title)}
            </h1>
          </div>
        </ArtFrame>
      )}

      {/* The file is closed and stamped. */}
      <div className="rise">
        <div className="flex items-baseline gap-3">
          <span
            className={`sign text-[11.5px] ${won ? "text-good" : "text-alarm"}`}
          >
            {won ? tr("Case closed") : tr("File closed")}
          </span>
          <span className="h-px flex-1 bg-rule" />
          <span className="num text-[12px] text-ink-faint">
            {tr("WEEK")} {state.week}
          </span>
        </div>

        {!victory && (
          <h1 className="display mt-6 text-5xl leading-[1.02] sm:text-6xl">
            {trx(outcome.title)}
          </h1>
        )}
        <p
          className={`text-[15px] leading-relaxed text-ink-soft ${victory ? "mt-4" : "mt-5"}`}
        >
          {trx(outcome.body)}
        </p>
      </div>

      <div className="form rise mt-10" style={{ animationDelay: "80ms" }}>
        <h2 className="form-head sign px-5 py-2.5 text-[11.5px] text-ink-soft">
          {tr("Final position")}
        </h2>
        <div className="grid grid-cols-2 gap-px bg-rule-soft sm:grid-cols-4">
          {career.resources.map((def) => (
            <div key={def.id} className="bg-card px-4 py-3">
              <p className="sign text-[11.5px] text-ink-faint">{trx(def.label)}</p>
              <p className="num mt-0.5 text-base">
                {formatResource(def, state.r[def.id] ?? 0)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div
        className="rise mt-7 flex flex-wrap gap-3"
        style={{ animationDelay: "160ms" }}
      >
        <button
          onClick={onRestart}
          className="btn btn-primary"
        >
          {tr("Run it again")}
        </button>
        <button
          onClick={onMenu}
          className="btn btn-secondary"
        >
          {tr("Choose another career")}
        </button>
      </div>

      <div className="form rise mt-10" style={{ animationDelay: "240ms" }}>
        <h2 className="form-head sign px-5 py-2.5 text-[11.5px] text-ink-soft">
          {tr("How it went")}
        </h2>
        <ol className="scroll-thin max-h-64 overflow-y-auto">
          {state.log.map((entry, i) => (
            <li
              key={i}
              className="spine flex gap-3 border-b border-rule-soft px-4 py-2.5 text-[13.5px] leading-relaxed last:border-0"
              style={{
                ["--dept" as string]:
                  entry.tone === "bad"
                    ? "#FF6B6B"
                    : entry.tone === "good"
                      ? "#4ADE80"
                      : "rgb(var(--c-rule))",
              }}
            >
              <span className="num shrink-0 text-ink-faint">w{entry.week}</span>
              <span className="text-ink-soft">{trx(entry.text)}</span>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
