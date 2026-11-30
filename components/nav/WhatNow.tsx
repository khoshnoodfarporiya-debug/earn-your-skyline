"use client";

import { tr, trx } from "@/lib/i18n/core";
import type { Alert } from "@/lib/ui/alerts";
import type { Step } from "@/lib/ui/guidance";
import { screenOf, type ScreenId } from "@/lib/ui/navigation";

/**
 * WHAT NOW (owner's testers, 30 Nov 2026: the game is "a little bit
 * confusing", and nothing said "what should we do"). One line under the
 * header on every screen but the Week (which has "Needs you"): the most
 * urgent thing the game can see, with a button that goes there. Nothing
 * urgent: the next step of the plan, or "Plan the week" back on Week.
 */
export function WhatNow({
  screen,
  alerts,
  step,
  onNavigate,
}: {
  screen: ScreenId;
  alerts: Alert[];
  step: Step | null;
  onNavigate: (s: ScreenId) => void;
}) {
  const top = alerts.find((a) => a.severity === "critical") ?? alerts.find((a) => a.severity === "warning");
  const item = top
    ? { title: top.title, go: top.destination, label: top.actionLabel, urgent: top.severity === "critical" }
    : step
      ? { title: step.title, go: step.destination ?? ("overview" as ScreenId), label: step.actionLabel ?? "Go", urgent: false }
      : { title: "Nothing urgent. Plan the week, then commit it.", go: "overview" as ScreenId, label: "Plan the week", urgent: false };
  const here = item.go === screen;

  return (
    <div
      role="status"
      aria-label={tr("What now")}
      className={`mb-3 flex items-center gap-3 rounded-form border px-3 py-2 ${
        item.urgent ? "border-alarm/40 bg-alarm-tint" : "border-rule bg-card"
      }`}
    >
      <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink">
        <span className={`sign mr-1.5 text-[11px] ${item.urgent ? "text-alarm" : "text-clinical"}`}>{tr("What now")}</span>
        {trx(item.title)}
        {here && <span className="text-ink-soft"> {tr("It is on this screen.")}</span>}
      </p>
      {!here && (
        <button
          type="button"
          onClick={() => onNavigate(item.go)}
          className="btn btn-sm btn-secondary shrink-0"
          title={trx(screenOf(item.go).purpose)}
        >
          {trx(item.label)} →
        </button>
      )}
    </div>
  );
}
