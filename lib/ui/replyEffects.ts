import type { PostEffect } from "@/lib/game/medical/types";
import type { LifeReplyEffect } from "@/lib/game/life";
import { getCareer } from "@/lib/game/careers";

/**
 * WHAT A REPLY CHANGES, as small labels under each reply in Messages (owner,
 * 29 Nov 2026: make talking to people "more understandable"). Read straight
 * from the reply's effect, so a label can never promise what the reply does
 * not do. Scrutiny and burnout going up are bad; everything else going up is
 * good.
 */
export interface EffectChip {
  label: string;
  /** "+2", "−6". */
  value: string;
  good: boolean;
}

const sign = (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(Math.round(n))}`;

/** Labels in the player's words. Standing takes the career's own name for it. */
function labelFor(careerId: string, key: string): string {
  switch (key) {
    case "trust":
      return "Trust";
    case "sentiment":
      return "Public mood";
    case "followers":
      return "Followers";
    case "scrutiny":
      return "Scrutiny";
    case "reputation":
      return getCareer(careerId)?.resources.find((r) => r.id === "reputation")?.label ?? "Standing";
    case "cpd":
      return "Learning points";
    case "panel":
      return "Patients";
    case "recruitBoost":
      return "Your next hire";
    case "burnout":
      return "Burnout";
    default:
      return key;
  }
}

const BAD_WHEN_UP = new Set(["scrutiny", "burnout"]);

export function effectChips(careerId: string, effect: PostEffect): EffectChip[] {
  return Object.entries(effect)
    .filter(([, v]) => typeof v === "number" && Math.round(v) !== 0)
    .map(([k, v]) => ({
      label: labelFor(careerId, k),
      value: sign(v as number),
      good: BAD_WHEN_UP.has(k) ? (v as number) < 0 : (v as number) > 0,
    }));
}

/** The same for a reply to your family or friend. */
export function lifeChips(effect: LifeReplyEffect, who: string): EffectChip[] {
  const out: EffectChip[] = [];
  if (effect.closeness) out.push({ label: `Close to ${who}`, value: sign(effect.closeness), good: effect.closeness > 0 });
  if (effect.burnout) out.push({ label: "Burnout", value: sign(effect.burnout), good: effect.burnout < 0 });
  return out;
}
