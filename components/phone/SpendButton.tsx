"use client";

import { tr } from "@/lib/i18n/core";
import { useEffect, useState, type ReactNode } from "react";
import type { RunState } from "@/lib/game/types";
import { money } from "@/lib/game/format";
import { weeklyBurnFor } from "@/lib/ui/constraint";

/**
 * A BUTTON THAT SPENDS MONEY, SAFELY
 *
 * Every purchase on the phone (produce, a search, a hire, counsel) goes
 * through this. Most of the time it is one tap, as before. It asks for a
 * second tap only when the purchase would leave less cash than one week of
 * your fixed costs, because that is the tap that makes next week's bills
 * bounce. The second tap is on the same button, so nothing moves under the
 * player's thumb, and it stands down after a few seconds or when focus
 * leaves (owner's brief, Nov 2026: the phone should be "more safe").
 *
 * What a purchase actually cost is said afterwards by the phone's receipt
 * (see `Phone.tsx`), so this only has to stop the risky ones.
 */
export function SpendButton({
  state,
  cost,
  onSpend,
  disabled = false,
  className = "",
  children,
}: {
  state: RunState;
  cost: number;
  onSpend: () => void;
  disabled?: boolean;
  className?: string;
  /** The button's face; given whether it is waiting for the second tap. */
  children: ReactNode | ((armed: boolean) => ReactNode);
}) {
  const [armed, setArmed] = useState(false);
  const cash = state.r.cash;
  const floor = Math.max(0, weeklyBurnFor(state) ?? 0);
  const left = cash - cost;
  const risky = !disabled && floor > 0 && left < floor;

  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 5000);
    return () => window.clearTimeout(t);
  }, [armed]);

  /* A purchase that stops being risky (or possible) stands the button down. */
  useEffect(() => {
    if (!risky) setArmed(false);
  }, [risky]);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (risky && !armed) {
            setArmed(true);
            return;
          }
          setArmed(false);
          onSpend();
        }}
        onBlur={() => setArmed(false)}
        data-armed={armed || undefined}
        className={`${className} ${armed ? "spend-armed" : ""}`}
      >
        {typeof children === "function" ? children(armed) : armed ? tr("Tap again to spend {v0}", { v0: money(cost) }) : children}
      </button>
      {armed && (
        <span role="status" className="block basis-full text-[12px] leading-snug text-caution">
          {tr("This leaves")} {money(left)}{tr(", less than one week of your costs (")}{money(floor)}{tr("). Tap again to go ahead.")}
        </span>
      )}
    </>
  );
}
