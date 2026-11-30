"use client";

import { tr } from "@/lib/i18n/core";
import { useEffect, useRef, useState } from "react";
import type { RunState } from "@/lib/game/types";
import { money } from "@/lib/game/format";
import {
  phoneOf,
  unreadMessagesIn,
  unreadNewsIn,
} from "@/lib/ui/phoneAccess";
import { unreadLife } from "@/lib/game/life";
import {
  CHEF_APPS,
  CORE_APPS,
  LAWYER_APPS,
  PhoneShell,
  type PhoneApp,
  type PhoneView,
} from "./PhoneShell";
import { HomeScreen } from "./HomeScreen";
import { MarketApp } from "./MarketApp";
import { AgencyApp } from "./AgencyApp";
import { ListingsApp } from "./ListingsApp";
import { RollApp } from "./RollApp";
import { PulseApp } from "./PulseApp";
import { MessagesApp } from "./MessagesApp";
import { NewsApp } from "./NewsApp";

/**
 * The phone as a modal dialog.
 *
 * Full-bleed on mobile, a centred handset on desktop. Focus moves in, is
 * trapped, and returns to the button that opened it; Escape always closes,
 * because unlike the weekly review nothing here is a decision the run is
 * blocked on.
 *
 * It opens on its home screen (`HomeScreen`): what is waiting for you, and
 * every app. A screen that "makes the call" opens straight on its app.
 *
 * Opening an app marks it read, which is the only mutation the phone makes
 * outside the composer — and it still goes through the command path.
 */
export function Phone({
  state,
  dispatch,
  onClose,
  initialApp,
  returnFocusTo,
}: {
  state: RunState;
  dispatch: (cmd: string, arg: string) => void;
  onClose: () => void;
  /** Open straight onto one app — how a screen "makes the call" for you. */
  initialApp?: PhoneApp;
  returnFocusTo?: React.RefObject<HTMLElement | null>;
}) {
  /* The career-aware door. The mount already guarantees a phone exists,
     but a components tree must never crash on a shape it can also be handed
     mid-migration, so the empty fallback stays. */
  const phone = phoneOf(state);
  const apps =
    state.careerId === "chef" ? CHEF_APPS : state.careerId === "lawyer" ? LAWYER_APPS : CORE_APPS;
  const [app, setApp] = useState<PhoneView>(initialApp ?? "home");

  /* A receipt for every change to your cash while the phone is open: what
     it cost and what is left, so a tap that spent money says so. */
  const cash = state.r.cash;
  const lastCash = useRef(cash);
  const [receipt, setReceipt] = useState<{ delta: number; left: number; at: number } | null>(null);
  useEffect(() => {
    const delta = cash - lastCash.current;
    lastCash.current = cash;
    if (Math.abs(delta) < 0.5) return;
    setReceipt({ delta, left: cash, at: Date.now() });
    const t = window.setTimeout(() => setReceipt(null), 4000);
    return () => window.clearTimeout(t);
  }, [cash]);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingId = "phone-title";

  // Mark the opened app read. Runs on app change as well as on open.
  useEffect(() => {
    if (app === "messages" && phone && unreadMessagesIn(phone) > 0)
      dispatch("readMessages", "");
    if (app === "messages" && unreadLife(state) > 0) dispatch("readLife", "");
    if (app === "news" && phone && unreadNewsIn(phone) > 0)
      dispatch("readNews", "");
    // dispatch and m are recreated each render; keying on the app and the
    // counts is what actually decides whether anything needs marking.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app, phone ? unreadMessagesIn(phone) : 0, phone ? unreadNewsIn(phone) : 0, unreadLife(state)]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;

    const focusables = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    focusables()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    /* Resolved while the phone is open — see the note in WeekReview: reading
       the ref during cleanup can return a stale or unmounted node. */
    const focusOnClose = returnFocusTo?.current ?? previouslyFocused;

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = priorOverflow;
      focusOnClose?.focus?.();
    };
  }, [onClose, returnFocusTo]);

  return (
    <div className="fade fixed inset-0 z-50 flex items-stretch justify-center bg-[#04080F]/75 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="phone-in flex h-full w-full flex-col overflow-hidden border-rule bg-paper sm:h-[min(760px,90vh)] sm:w-[400px] sm:rounded-[28px] sm:border-4 sm:shadow-lift"
      >
        <h2 id={headingId} className="sr-only">
          {tr("Phone")}
        </h2>

        <div className="min-h-0 flex-1">
          <PhoneShell
            week={state.week}
            app={app}
            apps={apps}
            onSelect={setApp}
            onHome={() => setApp("home")}
            onClose={onClose}
            notice={
              <p role="status" aria-live="polite" className="text-center">
                {receipt && (
                  <span
                    key={receipt.at}
                    className="phone-receipt inline-flex items-center gap-2 rounded-full border border-rule bg-card-high px-3.5 py-1.5 text-[13px] text-ink shadow-lift"
                  >
                    <span className={`num font-semibold ${receipt.delta < 0 ? "text-caution" : "text-good"}`}>
                      {receipt.delta < 0 ? tr("{v0} spent", { v0: money(-receipt.delta) }) : `+${money(receipt.delta)}`}
                    </span>
                    <span className="text-ink-faint">·</span>
                    <span className={`num ${receipt.left < 0 ? "text-alarm" : "text-ink-soft"}`}>
                      {money(receipt.left)} {tr("in hand")}
                    </span>
                  </span>
                )}
              </p>
            }
            badges={{
              messages: (phone ? unreadMessagesIn(phone) : 0) + unreadLife(state),
              news: phone ? unreadNewsIn(phone) : 0,
            }}
          >
            {app === "home" && (
              <HomeScreen
                state={state}
                apps={apps}
                badges={{
                  messages: (phone ? unreadMessagesIn(phone) : 0) + unreadLife(state),
                  news: phone ? unreadNewsIn(phone) : 0,
                }}
                onOpen={setApp}
              />
            )}
            {app === "pulse" && <PulseApp state={state} dispatch={dispatch} />}
            {app === "messages" && (
              <MessagesApp state={state} dispatch={dispatch} />
            )}
            {app === "news" && <NewsApp state={state} />}
            {app === "market" && (
              <MarketApp state={state} dispatch={dispatch} />
            )}
            {app === "agency" && (
              <AgencyApp state={state} dispatch={dispatch} />
            )}
            {app === "listings" && (
              <ListingsApp state={state} dispatch={dispatch} />
            )}
            {app === "roll" && <RollApp state={state} dispatch={dispatch} />}
          </PhoneShell>
        </div>
      </div>
    </div>
  );
}
