"use client";

import { tr, trx } from "@/lib/i18n/core";
import { useId, type ReactNode } from "react";
import type { RunState } from "@/lib/game/types";
import { kitchen } from "@/lib/game/careers/chef";
import {
  SHORTLIST_WEEKS,
  larderCovers,
  premisesOf,
  shortlistLive,
} from "@/lib/game/careers/kitchen";
import {
  awaitingReplyIn,
  canPostIn,
  phoneOf,
  unreadMessagesIn,
  unreadNewsIn,
} from "@/lib/ui/phoneAccess";
import { lifeOf, unreadLife } from "@/lib/game/life";
import { Avatar } from "../ui/Avatar";
import { AppIcon, appAccent } from "./AppIcon";
import type { PhoneApp, PhoneAppDef } from "./PhoneShell";

/**
 * THE PHONE'S HOME SCREEN
 *
 * The phone used to open straight into one app, picked by whichever had
 * unread items, with the others as a row of small icons at the bottom. A
 * player had to know what each app was for and open each one to find out
 * whether anything was waiting (owner's brief, Nov 2026: make the phone
 * "much more easier").
 *
 * So it opens here, the way a handset does. At the top, everything that is
 * waiting on you, each one a tap straight into the right app: a message to
 * answer, news you have not read, this week's post, and for the Chef a
 * larder that is short and cooks the agency found. Under it, every app as a
 * big icon with one line saying what it is for.
 *
 * A screen that "makes the call" (the larder ringing a supplier) still
 * opens straight on its app, past this screen.
 */

/** What each app is for, in a few words, under its icon. */
const PURPOSE: Record<PhoneApp, string> = {
  pulse: "Post, and see your standing",
  messages: "People who want an answer",
  news: "What is being said",
  market: "Order produce",
  agency: "Hire cooks",
  listings: "Hearings and counsel",
  roll: "Hire solicitors",
};

interface Waiting {
  key: string;
  app: PhoneApp;
  /** The app the tap opens, said first so the button is named for it. */
  title: string;
  detail: string;
  lead?: ReactNode;
  urgent?: boolean;
}

function waitingFor(state: RunState, apps: PhoneAppDef[]): Waiting[] {
  const phone = phoneOf(state);
  if (!phone) return [];
  const has = (id: PhoneApp) => apps.some((a) => a.id === id);
  const out: Waiting[] = [];

  /* Your family's and friend's messages count too (lib/game/life.ts). */
  const life = lifeOf(state);
  const lifeRows = (life.messages ?? []).map((m) => ({
    from:
      m.from === "world"
        ? (m.sender ?? "Someone")
        : (life.circle.find((p) => p.id === m.from)?.name ?? "Your family"),
    handle: m.from === "world" ? `life-world-${m.sender}` : `life-${m.from}`,
    body: m.body,
    read: m.read,
    open: m.answered === undefined,
  }));
  const awaiting = [
    ...awaitingReplyIn(phone),
    ...lifeRows.filter((m) => m.open),
  ];
  const unreadMsgs = unreadMessagesIn(phone) + unreadLife(state);
  if (awaiting.length > 0 || unreadMsgs > 0) {
    const msg =
      awaiting[0] ?? phone.messages.find((m) => !m.read) ?? lifeRows.find((m) => !m.read)!;
    const n = Math.max(awaiting.length, unreadMsgs);
    out.push({
      key: "messages",
      app: "messages",
      title:
        awaiting.length > 0
          ? tr("{n} waiting for your answer", { n: awaiting.length })
          : n === 1
            ? tr("1 new message")
            : tr("{n} new messages", { n }),
      detail: `${trx(msg.from)}: ${trx(msg.body)}`,
      lead: <Avatar name={msg.from} handle={msg.handle} size={36} />,
      urgent: awaiting.length > 0,
    });
  }

  const unreadNews = unreadNewsIn(phone);
  if (unreadNews > 0) {
    const item = phone.news.find((x) => !x.read)!;
    out.push({
      key: "news",
      app: "news",
      title: unreadNews === 1 ? tr("1 new story") : tr("{n} new stories", { n: unreadNews }),
      detail: `${trx(item.outlet)}: ${trx(item.headline)}`,
    });
  }

  if (canPostIn(state)) {
    out.push({
      key: "pulse",
      app: "pulse",
      title: "This week's post is still yours to make",
      detail: "One post a week. It moves your standing.",
    });
  }

  if (state.careerId === "chef") {
    const k = kitchen(state);
    if (has("market")) {
      const short = Math.max(0, premisesOf(k).capacity - larderCovers(k));
      if (short > 0) {
        out.push({
          key: "market",
          app: "market",
          title: `The larder is ${short} covers short`,
          detail: "Order produce before the week, or seats go empty.",
          urgent: larderCovers(k) === 0,
        });
      }
    }
    const live = shortlistLive(k, state.week);
    if (has("agency") && live.length > 0) {
      const until = (k.shortlistWeek ?? state.week) + SHORTLIST_WEEKS - 1;
      out.push({
        key: "agency",
        app: "agency",
        title: `${live.length} cook${live.length === 1 ? "" : "s"} waiting to hear from you`,
        detail: `The agency's shortlist, free until week ${until}.`,
      });
    }
  }

  return out;
}

export function HomeScreen({
  state,
  apps,
  badges,
  onOpen,
}: {
  state: RunState;
  apps: PhoneAppDef[];
  badges: Partial<Record<PhoneApp, number>>;
  onOpen: (app: PhoneApp) => void;
}) {
  const waiting = waitingFor(state, apps);
  const uid = useId();
  const nameOf = (id: PhoneApp) => apps.find((a) => a.id === id)?.label ?? id;

  return (
    <div className="phone-home px-4 pb-6 pt-5">
      <p className="sign text-[11px] text-ink-faint">{tr("Your phone")}</p>
      <h3 className="display mt-1 text-[26px] leading-none text-ink">{tr("Week")} {state.week}</h3>

      {/* ------------------------------------------------ what is waiting */}
      <section aria-labelledby={`${uid}-waiting`} className="mt-5">
        <h4 id={`${uid}-waiting`} className="sign text-[11px] text-ink-faint">
          {waiting.length > 0 ? tr("Waiting for you") : tr("Nothing waiting")}
        </h4>
        {waiting.length === 0 ? (
          <p className="mt-2 rounded-form border border-dashed border-rule px-3 py-3 text-[13.5px] text-ink-soft">
            {tr("You are caught up. Anything new arrives here first.")}
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {waiting.map((w) => {
              const id = `${uid}-${w.key}`;
              return (
                <li key={w.key}>
                  <button
                    type="button"
                    onClick={() => onOpen(w.app)}
                    aria-label={tr("Open {v0}: {title}", { v0: nameOf(w.app), title: w.title })}
                    aria-describedby={id}
                    className={`flex w-full items-center gap-3 rounded-[14px] border bg-card px-3 py-2.5 text-left transition hover:bg-card-high ${
                      w.urgent ? "border-caution/60" : "border-rule"
                    }`}
                  >
                    <span className="shrink-0">
                      {w.lead ?? <AppIcon app={w.app} size={36} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          aria-hidden
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: appAccent(w.app) }}
                        />
                        <span className="sign text-[10.5px] text-ink-faint">{nameOf(w.app)}</span>
                      </span>
                      <span className="mt-0.5 block text-[14px] font-semibold leading-snug text-ink">
                        {trx(w.title)}
                      </span>
                      <span id={id} className="mt-0.5 block truncate text-[12.5px] text-ink-soft">
                        {trx(w.detail)}
                      </span>
                    </span>
                    <svg aria-hidden width="8" height="14" viewBox="0 0 8 14" className="shrink-0 text-ink-faint">
                      <path d="M1.5 1.5 6.5 7l-5 5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ----------------------------------------------------- every app */}
      <section aria-labelledby={`${uid}-apps`} className="mt-6">
        <h4 id={`${uid}-apps`} className="sign text-[11px] text-ink-faint">
          {tr("Apps")}
        </h4>
        <ul className="mt-3 grid grid-cols-3 gap-x-2 gap-y-4">
          {apps.map((a) => {
            const count = badges[a.id] ?? 0;
            const id = `${uid}-app-${a.id}`;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => onOpen(a.id)}
                  aria-label={trx(a.label)}
                  aria-describedby={id}
                  className="group flex w-full flex-col items-center rounded-[14px] px-1 py-1.5 text-center transition hover:bg-card"
                >
                  <span className="relative block transition-transform duration-150 group-active:scale-95">
                    <AppIcon app={a.id} size={58} />
                    {count > 0 && (
                      <span
                        aria-hidden
                        className="absolute -right-1.5 -top-1.5 flex h-[20px] min-w-[20px] items-center justify-center rounded-full border-2 border-paper bg-alarm px-1 text-[11.5px] font-bold leading-none text-on-alarm"
                      >
                        {count > 9 ? "9+" : count}
                      </span>
                    )}
                  </span>
                  <span className="mt-1.5 block text-[13px] font-semibold leading-tight text-ink">
                    {trx(a.label)}
                  </span>
                  <span id={id} className="mt-0.5 block text-[11.5px] leading-snug text-ink-faint">
                    {PURPOSE[a.id]}
                    {count > 0 && <span className="sr-only">{tr(", {count} unread", { count: count })}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
