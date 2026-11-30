"use client";

import { tr } from "@/lib/i18n/core";
import type { RunState } from "@/lib/game/types";
import { money } from "@/lib/game/format";
import {
  SHARED_LIFESTYLE_BY_ID,
  nameFromThings,
  ownedIds,
  sharedRelief,
  sharedRestBonus,
  sharedUpkeep,
  sharedValue,
} from "@/lib/game/lifestyle";
import { LifeCard } from "../overview/LifeCard";
import { PurchaseShelf } from "../purchase/PurchaseShelf";

/**
 * THE LIFE TAB for every career but the Physician (who has its own,
 * `components/medical/LifePanel.tsx`). Your name and your people first, then
 * where you live and what you own, then the shop: homes, cars, comforts and
 * the things that hold their value. The catalogue and the rules are in
 * lib/game/lifestyle.ts.
 */
export function SharedLifeScreen({
  state,
  dispatch,
}: {
  state: RunState;
  dispatch: (cmd: string, arg: string) => void;
}) {
  const owned = ownedIds(state)
    .map((id) => SHARED_LIFESTYLE_BY_ID.get(id))
    .filter((l) => !!l);
  const home = owned.find((l) => l!.category === "home");

  return (
    <div className="stack">
      <header>
        <p className="sign text-[11.5px] text-clinical">{tr("Life")}</p>
        <h1 className="t-page">{tr("What it is all for")}</h1>
        <p className="mt-1 text-[14px] text-ink-soft">
          {tr("Where you live, what you own, and the people who notice either way.")}
        </p>
      </header>

      <LifeCard state={state} />

      <section className="form p-4" aria-label={tr("Where you live")}>
        <h2 className="t-card">{home ? home.label : tr("A rented room")}</h2>
        <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">
          {home
            ? home.blurb
            : tr("Somebody else's furniture and a landlord who texts at night. Your first place of your own is in the shop below.")}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            [
              ["Upkeep", `${money(sharedUpkeep(state))}/wk`],
              ["Worth if sold", money(sharedValue(state))],
              ["Each rest block", `−${sharedRestBonus(state)} burnout more`],
              ["Your name", `+${nameFromThings(state)}`],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="rounded-form bg-paper px-3 py-2">
              <dt className="t-label text-ink-faint">{k}</dt>
              <dd className="num text-[14px] text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        {sharedRelief(state) > 0 && (
          <p className="mt-2 text-[13px] text-ink-soft">
            {tr("And −")}{sharedRelief(state)} {tr("burnout every week, whatever you do.")}
          </p>
        )}
        <p className="mt-2 text-[12.5px] text-ink-faint">
          {tr("Yours, not the business's: what you buy here leaves the business's cash.")}
        </p>
      </section>

      <PurchaseShelf
        state={state}
        dispatch={dispatch}
        groups={["homes", "vehicles", "services", "luxury"]}
        title={tr("What the money is for")}
        narrow
      />
    </div>
  );
}
