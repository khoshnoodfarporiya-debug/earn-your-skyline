"use client";

import { tr, trx } from "@/lib/i18n/core";
import Image from "next/image";
import { lifeMessageScene } from "@/lib/ui/lifeArt";
import { useState } from "react";
import type { RunState } from "@/lib/game/types";
import type { PostEffect } from "@/lib/game/medical/types";
import { phoneOf, roleLabel } from "@/lib/ui/phoneAccess";
import { canAfford, closenessWord, lifeOf, type LifeReplyEffect } from "@/lib/game/life";
import { personIn, standingOf } from "@/lib/game/people";
import { getCareer } from "@/lib/game/careers";
import { effectChips, lifeChips, type EffectChip } from "@/lib/ui/replyEffects";
import { Avatar } from "../ui/Avatar";
import { EndOfList } from "./EndOfList";

/**
 * Messages: private conversations that react to the run.
 *
 * Some carry decisions with real consequences, and those stay open until
 * answered — an unanswered message from a regulator is supposed to sit there
 * making you uncomfortable.
 *
 * Clearer since 29 Nov 2026 (owner: talking to people should be "more
 * understandable"):
 *   - every reply shows what it changes, read from its effect;
 *   - a tap on a face or a name opens that person's card: who they are, how
 *     they feel about you, and everything between you;
 *   - your family and your old friend write here too, in every career
 *     (lib/game/life.ts), answered through the engine's `answerLife`.
 */

/** One row of the inbox, from the career's phone or from your people. */
interface Row {
  key: string;
  week: number;
  from: string;
  handle: string;
  /** A short word for who they are. */
  tag: string;
  body: string;
  read: boolean;
  scene?: string;
  replies?: { label: string; detail?: string; reply: string; chips: EffectChip[]; afford?: boolean }[];
  answered?: number;
  /** The command and the id that answer it. */
  answer: (i: number) => [string, string];
}

const ROLE_HINT: Record<string, string> = {
  staff: "Works for you. How you treat them travels round the team.",
  recruiter: "Wants your people, or you. Flattering, and not on your side.",
  journalist: "Writes about you. Assume anything you say may be printed.",
  regulator: "Can sanction you. A straight answer is usually the cheap one.",
  rival: "Competes with you for the same work and the same people.",
  peer: "In your line of work. Today's favour is next year's referral.",
};

const level = (n: number) => (n >= 50 ? "High" : n >= 15 ? "Good" : n >= -15 ? "Mixed" : "Low");

export function MessagesApp({
  state,
  dispatch,
}: {
  state: RunState;
  dispatch: (cmd: string, arg: string) => void;
}) {
  const [card, setCard] = useState<string | null>(null);
  const phone = phoneOf(state);
  const life = lifeOf(state);

  const rows: Row[] = [
    ...(phone?.messages ?? []).map(
      (msg): Row => ({
        key: `p-${msg.id}`,
        week: msg.week,
        from: msg.from,
        handle: msg.handle,
        tag: roleLabel(state.careerId, msg.role),
        body: msg.body,
        read: msg.read,
        replies: msg.choices?.map((c) => ({
          label: c.label,
          detail: c.detail,
          reply: c.reply,
          chips: effectChips(state.careerId, c.effect as PostEffect),
        })),
        answered: msg.answered,
        answer: (i) => ["answerMessage", `${msg.id}|${i}`],
      }),
    ),
    ...(life.messages ?? []).map((msg): Row => {
      const who = life.circle.find((p) => p.id === msg.from);
      const name = msg.from === "world" ? (msg.sender ?? "Someone") : (who?.name ?? "Your family");
      return {
        key: `l-${msg.id}`,
        scene: lifeMessageScene(msg.id),
        week: msg.week,
        from: name,
        handle: msg.from === "world" ? `life-world-${name}` : `life-${msg.from}`,
        tag:
          msg.from === "world"
            ? (msg.tag ?? "Message")
            : msg.from === "family"
              ? "Family"
              : msg.from === "partner"
                ? "Partner"
                : "Old friend",
        body: msg.body,
        read: msg.read,
        replies: msg.choices.map((c) => ({
          label: c.label,
          reply: c.reply,
          chips: lifeChips(
            c.effect as LifeReplyEffect,
            msg.from === "family" ? "your family" : msg.from === "world" ? "them" : name,
          ),
          afford: canAfford(state, c.effect as LifeReplyEffect),
        })),
        answered: msg.answered,
        answer: (i) => ["answerLife", `${msg.id}|${i}`],
      };
    }),
  ].sort((a, b) => b.week - a.week);

  if (card) {
    return (
      <PersonCard
        state={state}
        name={card}
        rows={rows.filter((r) => r.from === card)}
        onBack={() => setCard(null)}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <p className="px-4 py-8 text-center text-[14px] leading-relaxed text-ink-soft">
        {tr("No messages. People get in touch when something is going unusually well or unusually badly, and the people close to you every few weeks.")}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-rule/40">
      {rows.map((msg) => {
        const pending = msg.replies && msg.answered === undefined;
        return (
          <li key={msg.key} className={`px-4 py-3.5 ${!msg.read ? "bg-clinical-tint/40" : ""}`}>
            <div className="flex items-start gap-2.5">
              {/* The face and the name open the person's card. */}
              <button
                type="button"
                onClick={() => setCard(msg.from)}
                className="shrink-0 rounded-full"
                aria-label={tr("About {from}", { from: msg.from })}
              >
                <Avatar name={msg.from} handle={msg.handle} size={48} />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <button
                    type="button"
                    onClick={() => setCard(msg.from)}
                    className="text-left text-[14.5px] font-semibold text-ink underline-offset-2 hover:underline"
                  >
                    {msg.from}
                  </button>
                  <span className="sign rounded-sm bg-card px-1.5 py-0.5 text-[11.5px] text-ink-faint">
                    {msg.tag}
                  </span>
                  <span className="num text-[12px] text-ink-faint">{tr("wk")} {msg.week}</span>
                  {!msg.read && <span className="sign text-[11.5px] text-clinical">{tr("New")}</span>}
                </div>

                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{trx(msg.body)}</p>

                {msg.scene && (
                  <Image src={msg.scene} alt="" width={720} height={480}
                    sizes="(max-width: 640px) 75vw, 320px"
                    className="mt-2 aspect-[21/9] w-full rounded-form object-cover" />
                )}

                {pending && (
                  <div className="mt-3 space-y-2">
                    {msg.replies!.map((choice, i) => (
                      <button
                        key={i}
                        onClick={() => dispatch(...msg.answer(i))}
                        disabled={choice.afford === false}
                        className="min-h-[48px] w-full rounded-form border border-rule bg-card px-3 py-2 text-left transition hover:border-clinical hover:bg-clinical-tint disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        <span className="block text-[14px] font-semibold text-ink">{trx(choice.label)}</span>
                        {choice.afford === false && (
                          <span className="block text-[12.5px] text-alarm">{tr("Not enough cash")}</span>
                        )}
                        {choice.detail && (
                          <span className="block text-[12.5px] text-ink-soft">{trx(choice.detail)}</span>
                        )}
                        <Chips chips={choice.chips} />
                      </button>
                    ))}
                  </div>
                )}

                {/*
                  Guarded even though the save validator now bounds
                  `answered`: this component renders whatever storage handed
                  it. A missing choice renders nothing rather than crashing.
                */}
                {msg.replies && msg.answered !== undefined && msg.replies[msg.answered] && (
                  <div className="mt-2 border-l-2 border-clinical/60 pl-2.5">
                    <p className="text-[13.5px] italic leading-snug text-ink-soft">
                      {trx(msg.replies[msg.answered].reply)}
                    </p>
                    <Chips chips={msg.replies[msg.answered].chips} />
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
      <li>
        <EndOfList>{tr("Nothing else in your inbox")}</EndOfList>
      </li>
    </ul>
  );
}

/** What a reply changes: one small label per number it moves. */
function Chips({ chips }: { chips: EffectChip[] }) {
  if (chips.length === 0) {
    return <span className="mt-1 block text-[12px] text-ink-faint">{tr("Changes nothing")}</span>;
  }
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <span
          key={c.label}
          className={`num rounded-full border px-2 py-px text-[11.5px] ${
            c.good ? "border-good/40 bg-good-tint text-good" : "border-alarm/40 bg-alarm-tint text-alarm"
          }`}
        >
          {c.value ? `${c.label} ${c.value}` : c.label}
          <span className="sr-only">{c.good ? tr(" (good)") : tr(" (bad)")}</span>
        </span>
      ))}
    </span>
  );
}

/**
 * A PERSON'S CARD: who they are, how they feel about you, and everything
 * between you. For a cast member, their warmth, trust and respect; for your
 * family or friend, how close you are; for anyone else, what their role means.
 */
function PersonCard({
  state,
  name,
  rows,
  onBack,
}: {
  state: RunState;
  name: string;
  rows: Row[];
  onBack: () => void;
}) {
  const life = lifeOf(state);
  const circle = life.circle.find((p) => p.name === name);
  const def = getCareer(state.careerId)?.cast?.find((d) => d.name === name);
  const person = def ? personIn(state, def.id) : undefined;
  const role = (phoneOf(state)?.messages ?? []).find((m) => m.from === name)?.role;
  const handle = rows[0]?.handle ?? def?.handle ?? name;

  return (
    <div className="px-4 py-4">
      <button type="button" onClick={onBack} className="btn btn-sm btn-quiet">
        {tr("← Messages")}
      </button>
      <div className="mt-3 flex items-center gap-3">
        <Avatar name={name} handle={handle} size={64} />
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold text-ink">{name}</h3>
          <p className="text-[13px] text-ink-soft">
            {circle
              ? circle.id === "family"
                ? tr("Your family")
                : circle.id === "partner"
                  ? life.partnerStage === "married"
                    ? tr("Your husband or wife")
                    : life.partnerStage === "together"
                      ? tr("Your partner; you live together")
                      : tr("Your partner; you are seeing each other")
                  : tr("Your oldest friend")
              : (def?.title ?? (role ? roleLabel(state.careerId, role) : rows[0]?.tag))}
          </p>
        </div>
      </div>

      {def?.bio && <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{def.bio}</p>}
      {!def && !circle && role && ROLE_HINT[role] && (
        <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{ROLE_HINT[role]}</p>
      )}

      {(circle || person) && (
        <dl className="mt-4 grid grid-cols-3 gap-2">
          {circle ? (
            <div className="col-span-3 rounded-form bg-paper px-3 py-2">
              <dt className="t-label text-ink-faint">{tr("How close")}</dt>
              <dd className="text-[14px] text-ink">
                {closenessWord(circle.closeness)} <span className="num text-ink-faint">({circle.closeness})</span>
              </dd>
              <dd className="mt-1 text-[12.5px] text-ink-soft">
                {tr("Rest blocks are time with them. Close people ease your burnout.")}
              </dd>
            </div>
          ) : (
            person &&
            (
              [
                ["Feeling", standingOf(person)],
                ["Trust", level(person.trust)],
                ["Respect", level(person.respect)],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="rounded-form bg-paper px-3 py-2">
                <dt className="t-label text-ink-faint">{k}</dt>
                <dd className="text-[14px] text-ink">{v}</dd>
              </div>
            ))
          )}
        </dl>
      )}

      {person && person.recent.length > 0 && (
        <>
          <h4 className="t-label mt-4 text-ink-faint">{tr("What they remember")}</h4>
          <ul className="mt-1.5 space-y-1 text-[13.5px] text-ink-soft">
            {person.recent.slice(0, 4).map((r, i) => (
              <li key={i}>
                <span className="num text-ink-faint">{tr("wk")} {r.week}</span> · {trx(r.text)}
              </li>
            ))}
          </ul>
        </>
      )}

      <h4 className="t-label mt-4 text-ink-faint">{tr("Between you")}</h4>
      <ul className="mt-1.5 space-y-2.5">
        {rows.map((r) => (
          <li key={r.key} className="rounded-form bg-paper px-3 py-2 text-[13.5px]">
            <p className="num text-[11.5px] text-ink-faint">{tr("wk")} {r.week}</p>
            <p className="text-ink-soft">{trx(r.body)}</p>
            {r.replies && r.answered !== undefined && r.replies[r.answered] && (
              <p className="mt-1 italic text-ink">{tr("You:")} {trx(r.replies[r.answered].reply)}</p>
            )}
            {r.replies && r.answered === undefined && (
              <p className="mt-1 text-clinical">{tr("Waiting for your answer")}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
