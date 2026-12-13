"use client";

import { tr } from "@/lib/i18n/core";
import { careerVisual } from "@/lib/ui/visuals";
import { ArtFrame } from "../visuals/ArtFrame";

/**
 * WHAT THIS GAME IS (owner's testers, 30 Nov 2026: "some people didn't
 * understand at all what was the game for, what it did, and what was the
 * purpose"). Upgraded Dec 2026 into an authentic visual preview using the
 * game's own night photography alongside its honest three-line pitch.
 */
const SHOWCASE: { id: "chef" | "doctor"; label: string; rule: string }[] = [
  {
    id: "chef",
    label: "Chef",
    rule: "Produce spoils on a clock. Takings clear the same night.",
  },
  {
    id: "doctor",
    label: "Physician",
    rule: "Patients arrive whether or not you are ready for them.",
  },
];

const POINTS: { step: string; title: string; text: string }[] = [
  {
    step: "01",
    title: "Run a career from nothing",
    text: "A doctor's practice or a chef's kitchen, starting with one rented room and a loan.",
  },
  {
    step: "02",
    title: "One week at a time",
    text: "Each week you plan your time, press Commit, and see exactly what happened and why.",
  },
  {
    step: "03",
    title: "Learn how a business really works",
    text: "Cash, debt, staff, reputation and burnout all pull against each other, the way they do in real life.",
  },
];

export function HowItWorks({ className = "" }: { className?: string }) {
  return (
    <section
      aria-labelledby="how-it-works"
      className={`form overflow-hidden ${className}`}
    >
      {/* Real in-game photography of the two playable lives: atmosphere first,
          never stock graphics or marketing fluff. */}
      <div className="grid grid-cols-2 gap-px bg-rule-soft">
        {SHOWCASE.map((c) => (
          <div key={c.id} className="relative bg-card">
            <ArtFrame
              visual={careerVisual(c.id)}
              ratio="aspect-[16/10]"
              scrim="bottom"
              sizes="(min-width: 1024px) 260px, 50vw"
              priority
              imageClassName="art-drift brightness-[1.08]"
            >
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="display text-[17px] leading-none text-ink drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                  {tr(c.label)}
                </p>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-ink-soft drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                  {tr(c.rule)}
                </p>
              </div>
            </ArtFrame>
          </div>
        ))}
      </div>

      <div className="p-4 sm:p-5">
        <h2 id="how-it-works" className="sign text-[11px] text-clinical">
          {tr("How it works")}
        </h2>
        <ol className="mt-3 space-y-3">
          {POINTS.map((p) => (
            <li key={p.title} className="flex items-start gap-3">
              <span className="num mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-clinical/35 bg-clinical-tint text-[11px] font-semibold text-clinical">
                {p.step}
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold text-ink">
                  {tr(p.title)}
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">
                  {tr(p.text)}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-rule-soft pt-3 text-[13px] leading-relaxed text-ink">
          {tr(
            "The goal: build something worth millions, clear your debt, and keep your name and your people on the way.",
          )}
        </p>
      </div>
    </section>
  );
}
