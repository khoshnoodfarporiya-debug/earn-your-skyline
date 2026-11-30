import type { RunState } from "./types";
import type { LifestyleItem } from "./medical/types";
import { LIFESTYLE } from "./medical/lifestyle";

/**
 * HOMES, CARS AND COMFORTS FOR EVERY CAREER (owner, 29 Nov 2026: "not much
 * opportunity to buy mansions, buy houses"; a life sim in the spirit of
 * BitLife, but our own).
 *
 * The Physician has had this since Phase 3 (`lib/game/medical/lifestyle.ts`,
 * kept in `MedicalState.lifestyle`, charged in its own week). The other six
 * careers now buy from the same catalogue, kept in the shared life layer
 * (`RunState.life.owned`) and handled by the engine, so the art, the shop
 * and the rules are one set:
 *
 *   - one home and one car at a time: a new one trades the old one in at
 *     what it still holds of its price;
 *   - upkeep every week, on the week's ledger;
 *   - rest blocks ease more burnout (`restBonus`), some things ease it every
 *     week (`burnoutRelief`), and what you own raises your name (`status`,
 *     a third of it, at most 12).
 *
 * Personal, not the business's: buying takes the cash out of the business,
 * and its worth is shown on the Life tab instead. Left out for the six:
 * anything that adds a time block (each career's week is its own rule) and
 * the Physician's medical library. Added for them: a first flat, because the
 * Physician's first home costs more than most of their careers make in a
 * year.
 */

const STARTER_FLAT: LifestyleItem = {
  id: "first_flat",
  label: "A flat of your own",
  blurb: "One bedroom, your name on the door, and nobody else's dishes in the sink.",
  category: "home",
  cost: 65_000,
  upkeep: 180,
  retention: 0.95,
  restBonus: 1,
  status: 2,
};

const LEFT_OUT = new Set(["rare_books"]);

/** What the six careers can buy, cheapest home first. */
export const SHARED_LIFESTYLE: LifestyleItem[] = [
  STARTER_FLAT,
  ...LIFESTYLE.filter((l) => !l.timeBlocks && !LEFT_OUT.has(l.id)),
];
export const SHARED_LIFESTYLE_BY_ID = new Map(SHARED_LIFESTYLE.map((l) => [l.id, l]));

/** The careers that use this rather than the Physician's own. */
export const usesSharedLifestyle = (s: RunState) => s.careerId !== "doctor";

export const ownedIds = (s: RunState): string[] => s.life?.owned ?? [];
const owned = (s: RunState) =>
  ownedIds(s)
    .map((id) => SHARED_LIFESTYLE_BY_ID.get(id))
    .filter((l): l is LifestyleItem => !!l);

const sum = (s: RunState, f: (l: LifestyleItem) => number | undefined) =>
  owned(s).reduce((n, l) => n + (f(l) ?? 0), 0);

export const sharedUpkeep = (s: RunState) => sum(s, (l) => l.upkeep);
export const sharedRestBonus = (s: RunState) => sum(s, (l) => l.restBonus);
export const sharedRelief = (s: RunState) => sum(s, (l) => l.burnoutRelief);
export const sharedStatus = (s: RunState) => sum(s, (l) => l.status);
/** What it all still counts for, if sold. */
export const sharedValue = (s: RunState) => sum(s, (l) => Math.round(l.cost * l.retention));
/** Points on your name's target from what you own. */
export const nameFromThings = (s: RunState) => Math.min(12, Math.round(sharedStatus(s) / 3));

/** What a new home or car replaces. */
export function sharedSupersedes(s: RunState, item: LifestyleItem): string[] {
  if (item.category !== "home" && item.category !== "car") return [];
  return owned(s)
    .filter((l) => l.category === item.category)
    .map((l) => l.id);
}

/** Buy, trading in the old home or car. Called by the engine's runCommand. */
export function buyShared(s: RunState, id: string): void {
  const item = SHARED_LIFESTYLE_BY_ID.get(id);
  if (!item || !s.life || ownedIds(s).includes(id)) return;
  if (s.r.cash < item.cost) return;
  s.r.cash -= item.cost;
  let ids = [...ownedIds(s)];
  for (const oldId of sharedSupersedes(s, item)) {
    const old = SHARED_LIFESTYLE_BY_ID.get(oldId);
    if (old) s.r.cash += Math.round(old.cost * old.retention);
    ids = ids.filter((x) => x !== oldId);
  }
  s.life = { ...s.life, owned: [...ids, id] };
}

/** Sell for what it still holds of its price. */
export function sellShared(s: RunState, id: string): void {
  const item = SHARED_LIFESTYLE_BY_ID.get(id);
  if (!item || !s.life || !ownedIds(s).includes(id)) return;
  s.r.cash += Math.round(item.cost * item.retention);
  s.life = { ...s.life, owned: ownedIds(s).filter((x) => x !== id) };
}
