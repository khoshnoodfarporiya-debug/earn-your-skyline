import { tr } from "@/lib/i18n/core";
import type { PostEffect } from "@/lib/game/medical/types";
import type { LifeReplyEffect } from "@/lib/game/life";
import { getCareer } from "@/lib/game/careers";
import { money } from "@/lib/game/format";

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

/* Labels with no number (a new partner, a wedding) leave `value` empty. */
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
  if (effect.closeness) out.push({ label: tr("Close to {who}", { who: who }), value: sign(effect.closeness), good: effect.closeness > 0 });
  if (effect.burnout) out.push({ label: tr("Burnout"), value: sign(effect.burnout), good: effect.burnout < 0 });
  if (effect.cash) out.push({ label: tr("Cash"), value: `${effect.cash > 0 ? "+" : "−"}${money(Math.abs(effect.cash))}`, good: effect.cash > 0 });
  if (effect.name) out.push({ label: tr("Your name"), value: sign(effect.name), good: effect.name > 0 });
  if (effect.join) out.push({ label: tr("Start seeing {join}", { join: effect.join }), value: "", good: true });
  if (effect.stage === "together") out.push({ label: tr("Live together"), value: "", good: true });
  if (effect.stage === "married") out.push({ label: tr("Married"), value: "", good: true });
  if (effect.meet) out.push({ label: tr("Meet {meet}", { meet: effect.meet }), value: "", good: true });
  return out;
}
