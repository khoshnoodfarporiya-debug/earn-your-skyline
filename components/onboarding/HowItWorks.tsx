"use client";

import { tr } from "@/lib/i18n/core";

/**
 * WHAT THIS GAME IS (owner's testers, 30 Nov 2026: "some people didn't
 * understand at all what was the game for, what it did, and what was the
 * purpose"). Three lines on the front door, before anyone makes an account:
 * what you play, what you do each week, and what you learn from it. Then the
 * goal, in one sentence.
 */
const POINTS: { icon: React.ReactNode; title: string; text: string }[] = [
  {
    icon: (
      <path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6" />
    ),
    title: "Run a career from nothing",
    text: "A doctor's practice or a chef's kitchen, starting with one rented room and a loan.",
  },
  {
    icon: (
      <>
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M4 10h16M9 3v4M15 3v4" />
      </>
    ),
    title: "One week at a time",
    text: "Each week you plan your time, press Commit, and see exactly what happened and why.",
  },
  {
    icon: (
      <path d="M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16.6 7.1 19.2l.9-5.5-4-3.9 5.5-.8z" />
    ),
    title: "Learn how a business really works",
    text: "Cash, debt, staff, reputation and burnout all pull against each other, the way they do in real life.",
  },
];

export function HowItWorks({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="how-it-works" className={`rounded-lg border border-rule bg-card/70 p-4 ${className}`}>
      <h2 id="how-it-works" className="sign text-[11px] text-clinical">
        {tr("How it works")}
      </h2>
      <ul className="mt-3 space-y-3">
        {POINTS.map((p) => (
          <li key={p.title} className="flex gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-form bg-clinical-tint text-clinical">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                {p.icon}
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-[14.5px] font-semibold text-ink">{tr(p.title)}</span>
              <span className="block text-[13.5px] leading-snug text-ink-soft">{tr(p.text)}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-rule-soft pt-3 text-[13.5px] leading-snug text-ink">
        {tr("The goal: build something worth millions, clear your debt, and keep your name and your people on the way.")}
      </p>
    </section>
  );
}
