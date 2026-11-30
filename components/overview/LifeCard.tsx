"use client";

import type { RunState } from "@/lib/game/types";
import { closenessWord, lifeOf, nameTitle } from "@/lib/game/life";
import { Fold } from "../ui/Fold";

/**
 * YOUR NAME AND YOUR PEOPLE, on the Week screen of every career
 * (lib/game/life.ts). One fold: your name with what it is known for and why
 * it last moved, then the people close to you and how close.
 */
export function LifeCard({ state }: { state: RunState }) {
  const life = lifeOf(state);
  const last = life.log[0];
  const tone = (n: number) =>
    n >= 65 ? "rgb(var(--c-good))" : n >= 45 ? "rgb(var(--accent))" : n >= 30 ? "rgb(var(--c-caution))" : "rgb(var(--c-alarm))";

  return (
    <section className="form overflow-hidden" aria-label="Your name and your people">
      <Fold
        label="Your name and your people"
        hint={`${life.name} · ${nameTitle(life.name)}`}
        openOnDesktop
      >
        <div className="space-y-4">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[14px] font-semibold text-ink">Your name</p>
              <p className="num text-[14px] text-ink">
                {life.name}
                <span className="ml-1.5 text-[12.5px] font-normal text-ink-soft">{nameTitle(life.name)}</span>
              </p>
            </div>
            <div
              className="gauge mt-1.5"
              style={{ ["--fill" as string]: `${life.name}%`, ["--tone" as string]: tone(life.name) }}
              role="meter"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={life.name}
              aria-label="Your name"
            />
            <p className="mt-1.5 text-[13px] leading-snug text-ink-soft">
              {last
                ? `${last.delta > 0 ? "Up" : "Down"} ${Math.abs(last.delta)} in week ${last.week}: ${last.why}`
                : "What people say about you. It follows your work and how you treat the people close to you, so it has to be held."}
            </p>
          </div>

          <ul className="space-y-2.5">
            {life.circle.map((p) => (
              <li key={p.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[14px] text-ink">
                    {p.name}
                    {p.id === "partner" && (
                      <span className="ml-1.5 text-[12.5px] text-ink-soft">
                        {life.partnerStage === "married"
                          ? "· married"
                          : life.partnerStage === "together"
                            ? "· you live together"
                            : "· seeing each other"}
                      </span>
                    )}
                  </p>
                  <p className="text-[12.5px] text-ink-soft">{closenessWord(p.closeness)}</p>
                </div>
                <div
                  className="gauge mt-1"
                  style={{ ["--fill" as string]: `${p.closeness}%`, ["--tone" as string]: tone(p.closeness) }}
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={p.closeness}
                  aria-label={`How close you are to ${p.id === "family" ? "your family" : p.name}`}
                />
              </li>
            ))}
          </ul>
          {(life.met ?? []).length > 0 && (
            <p className="text-[13px] leading-snug text-ink-soft">
              <span className="t-label mr-1.5 text-ink-faint">People you&apos;ve met</span>
              {(life.met ?? []).join(", ")}
            </p>
          )}
          <p className="text-[12.5px] leading-snug text-ink-faint">
            Every rest block is time with them. Close people ease your burnout; drifting apart adds to it.
          </p>
        </div>
      </Fold>
    </section>
  );
}
