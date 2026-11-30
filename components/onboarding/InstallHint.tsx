"use client";

import { tr } from "@/lib/i18n/core";
import { useEffect, useState } from "react";
import { MoveProgress } from "../MoveProgress";

/**
 * HOW TO PUT THE GAME ON AN IPHONE'S HOME SCREEN
 *
 * The game is installable (`app/manifest.ts`, `appleWebApp` in the layout),
 * but an iPhone never offers to install a website: there is no prompt for a
 * page to trigger, only "Add to Home Screen" in the Share menu, and nothing
 * in an app's built-in browser (Instagram, WhatsApp, the Google app). The
 * owner tried to install it on an iPhone and could not (28 Nov 2026). This
 * card says how, only on an iPhone or iPad that is not already running the
 * installed game, until the player closes it.
 *
 * It also says the thing nobody would guess: the Home Screen game keeps its
 * progress apart from Safari's. Hence the "Move my progress" link.
 *
 * Decided after mount, because the server cannot know the device: the first
 * paint never shows it, so there is no hydration mismatch.
 */
const DISMISSED_KEY = "career-tycoon:install-hint:v1";

type Where = "safari" | "in-app";

function whereAmI(): Where | null {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const ua = nav.userAgent;
  const ios =
    /iPhone|iPad|iPod/.test(ua) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
  if (!ios) return null;
  const installed =
    nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  if (installed) return null;
  /* Apps that open links in their own browser, where Add to Home Screen is
     missing. Safari, Chrome, Edge and Firefox on iOS 16.4+ all have it. */
  if (/FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|TikTok|musical_ly|LinkedInApp|Twitter|GSA\//.test(ua)) {
    return "in-app";
  }
  return "safari";
}

export function InstallHint({ className = "" }: { className?: string }) {
  const [where, setWhere] = useState<Where | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(DISMISSED_KEY) === "1") return;
    } catch {
      /* Storage blocked: show it; closing it then lasts for this visit. */
    }
    setWhere(whereAmI());
  }, []);

  if (!where) return null;

  const close = () => {
    setWhere(null);
    try {
      window.localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      /* Nothing to do: it stays closed until the page reloads. */
    }
  };

  return (
    <section
      aria-labelledby="install-title"
      className={`rounded-lg border border-gold/40 bg-gold-tint p-4 ${className}`}
    >
      <h2 id="install-title" className="text-[14px] font-semibold text-ink">
        {tr("Play it like an app")}
      </h2>
      {where === "in-app" ? (
        <p className="mt-1 text-[13px] leading-snug text-ink-soft">
          {tr("You opened this inside another app, which can't add it to your Home Screen. Open this page in Safari first: tap the menu (often")}{" "}
          <span aria-hidden>•••</span>
          <span className="sr-only">{tr("three dots")}</span>{tr(") and choose Open in Safari.")}
        </p>
      ) : (
        <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[13px] leading-snug text-ink-soft">
          <li>
            {tr("Tap")} <span className="font-medium text-ink">{tr("Share")}</span> {tr("(the square with an arrow, at the bottom of Safari).")}
          </li>
          <li>
            {tr("Scroll down and tap")}{" "}
            <span className="font-medium text-ink">{tr("Add to Home Screen")}</span>.
          </li>
          <li>{tr("Open Skyline from your Home Screen.")}</li>
        </ol>
      )}
      <p className="mt-2 text-[12px] leading-snug text-ink-faint">
        {tr("Your iPhone keeps the Home Screen game's progress apart from Safari's. Already playing here? Bring it with you.")}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <MoveProgress className="btn btn-secondary btn-sm" />
        <button type="button" onClick={close} className="btn btn-quiet btn-sm">
          {tr("Not now")}
        </button>
      </div>
    </section>
  );
}
