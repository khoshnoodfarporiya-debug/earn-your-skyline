import type { RunState } from "./types";
import { tr } from "../i18n/core";
import { isFiniteNumber, isInt, isObj, isStr, every, oneOf } from "./validate";
import {
  SHARED_LIFESTYLE_BY_ID,
  nameFromThings,
  sharedRelief,
  sharedRestBonus,
  usesSharedLifestyle,
} from "./lifestyle";
import { lifeEventsFor, type LifeNote } from "./lifeEvents";

/**
 * YOUR NAME AND YOUR PEOPLE (owner, 29 Nov 2026)
 *
 * "A player needs to hold his reputation", in every career, the same way.
 * Each career already has its own work standing (`s.r.reputation`: Reviews,
 * Standing, Profile, Professional credibility). This is the layer above it,
 * identical in all seven careers and kept per run (the owner: per career,
 * nothing carries over when you start another):
 *
 *   - YOUR NAME, 0-100: what people say about you. It follows a target made
 *     of your work standing and how you treat the people close to you, a
 *     fifth of the gap each week, so it has to be held rather than won once.
 *     Running on empty (burnout 85+) is seen and pulls it down.
 *   - YOUR PEOPLE: your family and an old friend. Closeness falls each week
 *     you do not make time; every rest block is time with them. Close people
 *     ease burnout a little; drifting apart adds to it.
 *
 * Deterministic and drawn from no random stream, so it cannot change any
 * other roll in a run (COMMUNICATION.md, rule 2). Optional on the save: a
 * run without it starts from `initialLife` the first time a week resolves,
 * and the screens read `lifeOf`, which never writes.
 *
 * Later pieces build on this: the conversations (who says what to you) and
 * the Life tab (homes and invitations a good name opens).
 */

export type CircleId = "family" | "friend" | "partner";
export const CIRCLE_IDS: readonly CircleId[] = ["family", "friend", "partner"];
/** Where a message can come from: someone close, or the world. */
export const SENDERS: readonly string[] = [...CIRCLE_IDS, "world"];
export type PartnerStage = "dating" | "together" | "married";
export const PARTNER_STAGES: readonly PartnerStage[] = ["dating", "together", "married"];

export interface CirclePerson {
  id: CircleId;
  name: string;
  /** 0-100: how close you are. */
  closeness: number;
  /** The last week you made time for them. */
  lastTime: number;
  /** Set once they have said they miss you, so they say it once. */
  missed?: boolean;
  /** The week they came into your life (a partner). */
  since?: number;
}

export interface NameChange {
  week: number;
  delta: number;
  why: string;
}

/** What a reply to a message in your life does. */
export interface LifeReplyEffect {
  /** Closeness with the person who wrote. */
  closeness?: number;
  burnout?: number;
  /** Money spent (negative). Refused without the cash. */
  cash?: number;
  /** Straight onto your name, with `why` in its log. */
  name?: number;
  why?: string;
  /** Someone new: your partner, by name. */
  join?: string;
  /** Where you are with your partner now. */
  stage?: PartnerStage;
  /** Someone you have now met (a celebrity). */
  meet?: string;
}

export interface LifeReply {
  label: string;
  /** What you said, kept in the thread once chosen. */
  reply: string;
  effect: LifeReplyEffect;
}

/** A message from your family or your friend, in the phone's Messages. */
export interface LifeMessage {
  id: string;
  week: number;
  from: CircleId | "world";
  /** For "world": who it is from, and a word for what it is. */
  sender?: string;
  tag?: string;
  body: string;
  read: boolean;
  choices: LifeReply[];
  answered?: number;
}

export interface LifeState {
  /** Your name, 0-100. */
  name: number;
  circle: CirclePerson[];
  /** Why your name moved, newest first, at most `LOG_MAX`. */
  log: NameChange[];
  /** Their messages, newest first, at most `MESSAGES_MAX`. Optional:
      added after the first version of this layer. */
  messages?: LifeMessage[];
  /** Homes, cars and comforts you own, for every career but the Physician,
      who keeps its own (lib/game/lifestyle.ts). Optional, added later. */
  owned?: string[];
  /** With a partner: how far along. */
  partnerStage?: PartnerStage;
  /** Famous people you have met through your name. */
  met?: string[];
}

const MESSAGES_MAX = 10;

const LOG_MAX = 12;
/** How much of your name is your work; the rest is your people. */
const WORK_SHARE = 0.75;
/** Closeness lost in a week without time for someone. */
const DRIFT: Record<CircleId, number> = { family: 1, friend: 2, partner: 3 };
/** Closeness gained per rest block. */
const PER_REST = 4;
const CLOSE = 70;
const LONELY = 30;
const EMPTY = 85;

/** An old friend's name, fixed by the run's seed without drawing from it. */
const FRIEND_NAMES = ["Rosa", "Tom", "Priya", "Leo", "Ines", "Sam", "Nadia", "Jonas", "Ama", "Theo"];

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function initialLife(s: RunState): LifeState {
  const circle: CirclePerson[] = [
    { id: "family", name: "Your family", closeness: 72, lastTime: s.week },
    {
      id: "friend",
      name: FRIEND_NAMES[Math.abs(s.seed) % FRIEND_NAMES.length],
      closeness: 64,
      lastTime: s.week,
    },
  ];
  return { name: clamp(target(s, circle)), circle, log: [] };
}

/** The run's life layer, for reading. Never writes. */
export const lifeOf = (s: RunState): LifeState => s.life ?? initialLife(s);

const work = (s: RunState) => (isFiniteNumber(s.r.reputation) ? s.r.reputation : 40);
const circleAvg = (c: CirclePerson[]) =>
  c.length ? c.reduce((n, p) => n + p.closeness, 0) / c.length : 50;

/** Where your name is heading this week. */
function target(s: RunState, circle: CirclePerson[]): number {
  let t = WORK_SHARE * work(s) + (1 - WORK_SHARE) * circleAvg(circle);
  /* What you own is seen (lib/game/lifestyle.ts). */
  if (usesSharedLifestyle(s)) t += nameFromThings(s);
  if ((s.r.burnout ?? 0) >= EMPTY) t -= 10;
  return t;
}

/** What your name is known for, in a few words. */
export function nameTitle(n: number): string {
  if (n >= 80) return tr("Admired");
  if (n >= 65) return tr("Well regarded");
  if (n >= 45) return tr("Known");
  if (n >= 30) return tr("Talked about");
  return tr("Unknown");
}

/** How close someone is, in a word. */
export function closenessWord(n: number): string {
  if (n >= CLOSE) return tr("Very close");
  if (n >= 45) return tr("Fine");
  if (n >= LONELY) return tr("Drifting");
  return tr("Distant");
}

/**
 * One week of it. Called by the engine after the career's own week, with
 * the plan the player committed. Returns the lines for the week's log.
 */
export function tickLife(s: RunState, alloc: Record<string, number | undefined>): string[] {
  const life: LifeState = s.life
    ? { ...s.life, circle: s.life.circle.map((p) => ({ ...p })), log: [...s.life.log] }
    : initialLife(s);
  const lines: string[] = [];

  /* Your people: rest is time with them. */
  const rest = Math.max(0, alloc.rest ?? 0);
  for (const p of life.circle) {
    if (rest > 0) {
      p.closeness = clamp(p.closeness + PER_REST * rest);
      p.lastTime = s.week;
      p.missed = false;
    } else {
      p.closeness = clamp(p.closeness - DRIFT[p.id]);
    }
    if (p.closeness < LONELY && !p.missed) {
      p.missed = true;
      lines.push(
        p.id === "family"
          ? "Your family has stopped asking when you are coming home. A rest week is time with them."
          : `${p.name} has stopped asking how you are. A rest week is time with them.`,
      );
      send(life, s.week, p, MISSED[p.id]);
    }
  }

  /* And they get in touch on their own, every few weeks. */
  for (const p of life.circle) {
    const start = FIRST_MESSAGE[p.id];
    const pool = NOTES[p.id];
    if (start !== undefined && pool && s.week >= start && (s.week - start) % EVERY === 0) {
      send(life, s.week, p, pool[Math.floor((s.week - start) / EVERY) % pool.length]);
    }
  }

  /* A partner, invitations, holidays, your home (lib/game/lifeEvents.ts). */
  for (const note of lifeEventsFor(s, life)) sendNote(life, s.week, note);

  /* Your home and comforts ease it too: more from each rest block, and some
     every week (lib/game/lifestyle.ts). */
  if (usesSharedLifestyle(s) && isFiniteNumber(s.r.burnout)) {
    const eased = sharedRestBonus(s) * rest + sharedRelief(s);
    if (eased > 0) s.r.burnout = Math.max(0, s.r.burnout - eased);
  }

  /* They ease the weight, or add to it. */
  const avg = circleAvg(life.circle);
  if (isFiniteNumber(s.r.burnout)) {
    if (avg >= CLOSE) s.r.burnout = Math.max(0, s.r.burnout - 1);
    else if (avg < LONELY) s.r.burnout = Math.min(100, s.r.burnout + 1);
  }

  /* Your name follows its target, a fifth of the gap a week. */
  const gap = target(s, life.circle) - life.name;
  const step = Math.abs(gap) < 1 ? 0 : Math.sign(gap) * Math.max(1, Math.round(Math.abs(gap) / 5));
  if (step !== 0) {
    life.name = clamp(life.name + step);
    life.log = [{ week: s.week, delta: step, why: whyMoved(s, life, step) }, ...life.log].slice(0, LOG_MAX);
  }

  s.life = life;
  return lines;
}

/* ---------------------------------------------------------- messages */

/** A message before it is sent: the friend's name goes in for "{name}". */
interface Note {
  key: string;
  body: string;
  choices: LifeReply[];
}

const EVERY = 9;
const FIRST_MESSAGE: Partial<Record<CircleId, number>> = { family: 4, friend: 8 };

const NOTES: Partial<Record<CircleId, Note[]>> = {
  family: [
    {
      key: "lunch",
      body: "Sunday lunch, if you can get away. Your gran keeps asking after you.",
      choices: [
        { label: "I'll be there", reply: "I'll be there. Save me the crispy bits.", effect: { closeness: 12, burnout: -3 } },
        { label: "Ring them instead", reply: "Can't get away this week. I'll ring on Sunday evening, properly.", effect: { closeness: 5 } },
        { label: "Not this week", reply: "Not this week. Soon, I promise.", effect: { closeness: -6 } },
      ],
    },
    {
      key: "birthday",
      body: "Your dad's birthday is on Saturday. No pressure. (Some pressure.)",
      choices: [
        { label: "Go, with a present", reply: "Wouldn't miss it. Don't tell him what I got him.", effect: { closeness: 14, burnout: -2 } },
        { label: "Send a card", reply: "Card's in the post. Give him a hug from me.", effect: { closeness: 3 } },
        { label: "Forget to answer", reply: "(You meant to answer. You did not.)", effect: { closeness: -10 } },
      ],
    },
    {
      key: "eating",
      body: "We saw your name mentioned somewhere. Very proud. Are you eating?",
      choices: [
        { label: "Tell them the truth", reply: "Honestly? Not well. It's a lot at the moment.", effect: { closeness: 9, burnout: -2 } },
        { label: "Laugh it off", reply: "Eating like a king. Mostly crisps.", effect: { closeness: 4 } },
        { label: "Leave it on read", reply: "(Seen.)", effect: { closeness: -5 } },
      ],
    },
  ],
  friend: [
    {
      key: "drinks",
      body: "Drinks on Friday? Everyone's coming. Even you, apparently.",
      choices: [
        { label: "Go", reply: "Fine. One drink. (It will not be one drink.)", effect: { closeness: 12, burnout: -3 } },
        { label: "Join for an hour", reply: "I can do an hour. Order me something.", effect: { closeness: 6, burnout: -1 } },
        { label: "Can't", reply: "Can't this week. Next time, really.", effect: { closeness: -8 } },
      ],
    },
    {
      key: "moving",
      body: "I'm moving flat on Saturday. I will pay in pizza.",
      choices: [
        { label: "Help carry boxes", reply: "I'll bring the tape. You're buying two pizzas.", effect: { closeness: 14, burnout: 1 } },
        { label: "Send a takeaway", reply: "Can't lift a thing this week, but dinner's on me tonight.", effect: { closeness: 5 } },
        { label: "Say you're busy", reply: "Swamped, sorry. Good luck with the sofa.", effect: { closeness: -7 } },
      ],
    },
    {
      key: "remember",
      body: "Saw you're doing well. Do you remember me, or do I need to book an appointment?",
      choices: [
        { label: "Call them now", reply: "Ringing you in five minutes. Pick up.", effect: { closeness: 10, burnout: -2 } },
        { label: "Send a joke back", reply: "My people will call your people.", effect: { closeness: 3 } },
        { label: "Ignore it", reply: "(You did not reply.)", effect: { closeness: -6 } },
      ],
    },
  ],
};

/** When someone has drifted far enough to say so. */
const MISSED: Record<CircleId, Note> = {
  family: {
    key: "missed",
    body: "We haven't heard from you in a while. Is everything all right?",
    choices: [
      { label: "Call tonight", reply: "Sorry. I'll call tonight, I mean it.", effect: { closeness: 10 } },
      { label: "Say you're just busy", reply: "All fine, just busy. You know how it is.", effect: { closeness: 2 } },
    ],
  },
  partner: {
    key: "missed",
    body: "We live together and I haven't seen you awake in a week. This isn't working.",
    choices: [
      { label: "Take a day off together", reply: "Tomorrow. All of it. Yours.", effect: { closeness: 14, burnout: -3 } },
      { label: "Promise it'll change", reply: "It'll change. I promise.", effect: { closeness: 3 } },
    ],
  },
  friend: {
    key: "missed",
    body: "Are you alive? Genuine question.",
    choices: [
      { label: "Make a plan", reply: "Alive. Barely. Saturday, you and me, no work talk.", effect: { closeness: 10, burnout: -1 } },
      { label: "Say you're just busy", reply: "Alive and busy. Soon.", effect: { closeness: 2 } },
    ],
  },
};

function send(life: LifeState, week: number, p: CirclePerson, note: Note) {
  const msg: LifeMessage = {
    id: `${p.id}-${note.key}-${week}`,
    week,
    from: p.id,
    body: note.body.split("{name}").join(p.name),
    read: false,
    choices: note.choices.map((c) => ({ ...c, effect: { ...c.effect } })),
  };
  life.messages = [msg, ...(life.messages ?? [])].slice(0, MESSAGES_MAX);
}

/** Send one of part two's notes (lib/game/lifeEvents.ts). */
function sendNote(life: LifeState, week: number, note: LifeNote) {
  const who = note.from === "world" ? undefined : life.circle.find((p) => p.id === note.from);
  if (note.from !== "world" && !who) return;
  const msg: LifeMessage = {
    id: `${note.from}-${note.key}-${week}`,
    week,
    from: note.from,
    sender: note.sender,
    tag: note.tag,
    body: note.body.split("{name}").join(who?.name ?? ""),
    read: false,
    choices: note.choices.map((c) => ({ ...c, effect: { ...c.effect } })),
  };
  life.messages = [msg, ...(life.messages ?? [])].slice(0, MESSAGES_MAX);
}

/** Whether a reply can be afforded. */
export const canAfford = (s: RunState, effect: LifeReplyEffect) =>
  !effect.cash || effect.cash >= 0 || (s.r.cash ?? 0) >= -effect.cash;

/**
 * Answer a message from your family or your friend: "messageId|choiceIndex".
 * Called by the engine's `runCommand` for every career.
 */
export function answerLife(s: RunState, arg: string): void {
  if (!s.life) return;
  const [id, raw] = arg.split("|");
  const msg = s.life.messages?.find((m) => m.id === id);
  if (!msg || msg.answered !== undefined) return;
  const index = Number(raw);
  const choice = msg.choices[index];
  if (!choice || !canAfford(s, choice.effect)) return;
  const life: LifeState = {
    ...s.life,
    circle: s.life.circle.map((p) => ({ ...p })),
    log: [...s.life.log],
    messages: s.life.messages!.map((m) => (m.id === id ? { ...m, answered: index, read: true } : m)),
  };
  const who = life.circle.find((p) => p.id === msg.from);
  if (who && choice.effect.closeness) {
    who.closeness = clamp(who.closeness + choice.effect.closeness);
    if (choice.effect.closeness > 0) {
      who.lastTime = s.week;
      who.missed = false;
    }
  }
  if (choice.effect.burnout && isFiniteNumber(s.r.burnout)) {
    s.r.burnout = Math.max(0, Math.min(100, s.r.burnout + choice.effect.burnout));
  }
  const e = choice.effect;
  if (e.cash) s.r.cash += e.cash;
  if (e.join && !life.circle.some((p) => p.id === "partner")) {
    life.circle.push({ id: "partner", name: e.join, closeness: 60, lastTime: s.week, since: s.week });
    life.partnerStage = "dating";
  }
  if (e.stage && life.circle.some((p) => p.id === "partner")) life.partnerStage = e.stage;
  if (e.meet) life.met = [...new Set([...(life.met ?? []), e.meet])];
  if (e.name) {
    life.name = clamp(life.name + e.name);
    life.log = [{ week: s.week, delta: e.name, why: e.why ?? "People heard about it." }, ...life.log].slice(0, LOG_MAX);
  }
  s.life = life;
}

/** Mark their messages read (opening Messages). */
export function readLife(s: RunState): void {
  if (!s.life?.messages?.some((m) => !m.read)) return;
  s.life = { ...s.life, messages: s.life.messages.map((m) => ({ ...m, read: true })) };
}

export const unreadLife = (s: RunState): number =>
  (s.life?.messages ?? []).filter((m) => !m.read).length;
export const awaitingLife = (s: RunState): LifeMessage[] =>
  (s.life?.messages ?? []).filter((m) => m.answered === undefined);

/** The biggest reason behind a move, in the player's words. */
function whyMoved(s: RunState, life: LifeState, step: number): string {
  if (step < 0 && (s.r.burnout ?? 0) >= EMPTY) return "People can see you are running on empty.";
  const fromWork = work(s) - life.name;
  const fromPeople = circleAvg(life.circle) - life.name;
  if (step > 0) {
    return fromWork >= fromPeople
      ? "Your work is being talked about."
      : "The people close to you speak well of you.";
  }
  return fromWork <= fromPeople
    ? "Your work is not living up to your name."
    : "The people close to you have stopped speaking up for you.";
}

/** Shape check for a saved run's `life`. Absent is fine. */
export function validLife(v: unknown): boolean {
  if (v === undefined) return true;
  return (
    isObj(v) &&
    isFiniteNumber(v.name) &&
    (v.owned === undefined || every(v.owned, (id) => isStr(id) && SHARED_LIFESTYLE_BY_ID.has(id))) &&
    every(
      v.circle,
      (p) =>
        isObj(p) &&
        oneOf(p.id, CIRCLE_IDS) &&
        isStr(p.name) &&
        isFiniteNumber(p.closeness) &&
        isInt(p.lastTime) &&
        (p.missed === undefined || typeof p.missed === "boolean") &&
        (p.since === undefined || isInt(p.since)),
    ) &&
    (v.partnerStage === undefined || oneOf(v.partnerStage, PARTNER_STAGES)) &&
    (v.met === undefined || every(v.met, isStr)) &&
    every(v.log, (e) => isObj(e) && isInt(e.week) && isFiniteNumber(e.delta) && isStr(e.why)) &&
    (v.messages === undefined ||
      every(
        v.messages,
        (m) =>
          isObj(m) &&
          isStr(m.id) &&
          isInt(m.week) &&
          oneOf(m.from, SENDERS) &&
          (m.sender === undefined || isStr(m.sender)) &&
          (m.tag === undefined || isStr(m.tag)) &&
          isStr(m.body) &&
          typeof m.read === "boolean" &&
          every(
            m.choices,
            (c) =>
              isObj(c) &&
              isStr(c.label) &&
              isStr(c.reply) &&
              isObj(c.effect) &&
              Object.entries(c.effect).every(([k, x]) =>
                k === "why" || k === "join" || k === "meet"
                  ? isStr(x)
                  : k === "stage"
                    ? oneOf(x, PARTNER_STAGES)
                    : isFiniteNumber(x),
              ),
          ) &&
          (m.answered === undefined ||
            (isInt(m.answered) && m.answered >= 0 && m.answered < (m.choices as unknown[]).length)),
      ))
  );
}
