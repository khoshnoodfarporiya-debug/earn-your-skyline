import type { RunState } from "./types";
import { isFiniteNumber, isInt, isObj, isStr, every, oneOf } from "./validate";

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

export type CircleId = "family" | "friend";
export const CIRCLE_IDS: readonly CircleId[] = ["family", "friend"];

export interface CirclePerson {
  id: CircleId;
  name: string;
  /** 0-100: how close you are. */
  closeness: number;
  /** The last week you made time for them. */
  lastTime: number;
  /** Set once they have said they miss you, so they say it once. */
  missed?: boolean;
}

export interface NameChange {
  week: number;
  delta: number;
  why: string;
}

export interface LifeState {
  /** Your name, 0-100. */
  name: number;
  circle: CirclePerson[];
  /** Why your name moved, newest first, at most `LOG_MAX`. */
  log: NameChange[];
}

const LOG_MAX = 12;
/** How much of your name is your work; the rest is your people. */
const WORK_SHARE = 0.75;
/** Closeness lost in a week without time for someone. */
const DRIFT: Record<CircleId, number> = { family: 1, friend: 2 };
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
  if ((s.r.burnout ?? 0) >= EMPTY) t -= 10;
  return t;
}

/** What your name is known for, in a few words. */
export function nameTitle(n: number): string {
  if (n >= 80) return "Admired";
  if (n >= 65) return "Well regarded";
  if (n >= 45) return "Known";
  if (n >= 30) return "Talked about";
  return "Whispered about";
}

/** How close someone is, in a word. */
export function closenessWord(n: number): string {
  if (n >= CLOSE) return "Close";
  if (n >= 45) return "Fine";
  if (n >= LONELY) return "Drifting";
  return "Distant";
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
    }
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
    every(
      v.circle,
      (p) =>
        isObj(p) &&
        oneOf(p.id, CIRCLE_IDS) &&
        isStr(p.name) &&
        isFiniteNumber(p.closeness) &&
        isInt(p.lastTime) &&
        (p.missed === undefined || typeof p.missed === "boolean"),
    ) &&
    every(v.log, (e) => isObj(e) && isInt(e.week) && isFiniteNumber(e.delta) && isStr(e.why))
  );
}
