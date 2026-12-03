"use client";

import { useState } from "react";
import { tr } from "@/lib/i18n/core";
import type { RunState } from "@/lib/game/types";
import type { Allocation } from "@/lib/game/engine";
import { money } from "@/lib/game/format";
import { chefWeek, chefMilestones } from "@/lib/ui/chefWeek";
import { kitchen } from "@/lib/game/careers/chef";
import type { ScreenId } from "@/lib/ui/navigation";

export function ChefWeek({ state, alloc, dispatch, onNavigate, onFindCook }: {
  state: RunState;
  alloc: Allocation;
  dispatch: (command: string, arg: string) => void;
  onNavigate: (screen: ScreenId) => void;
  onFindCook: () => void;
}) {
  const [ordered, setOrdered] = useState(false);
  const week = chefWeek(state, alloc);
  const milestones = chefMilestones(state);
  const next = milestones.find((milestone) => !milestone.done);
  const opening = kitchen(state).opening;
  return (
    <section data-tour="chef-ready" aria-label={tr("Ready for service")} className="form px-4 py-4">
      {(state.week <= 10 || next) && (
        <div className="mb-4 border-b border-rule-soft pb-3">
          <p className="sign text-[11px] text-chef">{tr("Your next milestone")}</p>
          <h2 className="mt-1 text-[17px] font-semibold text-ink">
            {next?.title ?? tr("Your kitchen is finding its feet")}
          </h2>
          <p className="mt-1 text-[13.5px] leading-snug text-ink-soft">
            {next?.detail ?? tr("Keep a profit, protect your rest and grow when the kitchen can afford it.")}
          </p>
          <details className="mt-2 text-[13px] text-ink-soft">
            <summary className="min-h-[32px] cursor-pointer">
              {tr("{done} of {total} milestones reached", { done: milestones.filter((m) => m.done).length, total: milestones.length })}
            </summary>
            <ul className="mt-1 space-y-1">
              {milestones.map((m) => <li key={m.title}>{m.done ? "✓ " : "○ "}{m.title}</li>)}
            </ul>
          </details>
        </div>
      )}
      <h2 className="text-[15px] font-semibold text-ink">{tr("Ready for service")}</h2>
      <p className="mt-1 text-[13.5px] text-ink-soft">
        {week.services > 0
          ? tr("{stock} portions in stock. Your planned kitchen workload can use about {target}.", { stock: Math.floor(week.stock), target: week.target })
          : tr("Choose a service plan to see how much stock your kitchen can use.")}
      </p>
      {week.needsStock && (
        <div className="mt-3">
          <button data-tour="chef-stock" type="button" className="btn btn-secondary" disabled={state.r.cash < week.price}
            onClick={() => { dispatch("buyProduce", "market:basic"); setOrdered(true); }}>
            {tr("Order {portions} portions — {price}", { portions: week.crateCovers, price: money(week.price) })}
          </button>
          <p className="mt-1 text-[12.5px] text-ink-soft">
            {state.r.cash < week.price
              ? tr("Cash is short. Open the Larder to check supplier credit and smaller orders.")
              : tr("Paid now. Check the stock count after ordering; a supplier can miss a delivery.")}
          </p>
        </div>
      )}
      {ordered && <p role="status" className="mt-2 text-[13px] text-ink-soft">
        {tr("Order processed. Current stock: {stock} portions.", { stock: Math.floor(week.stock) })}
      </p>}
      <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-rule-soft pt-3">
        <div><dt className="text-[12px] text-ink-soft">{tr("Weekly fixed costs")}</dt>
          <dd className="num text-[17px] text-ink">{money(week.fixedCosts)}</dd></div>
        <div><dt className="text-[12px] text-ink-soft">{tr("Burnout after planned work")}</dt>
          <dd className={`num text-[17px] ${week.plannedBurnout > 78 ? "text-alarm" : "text-ink"}`}>{week.plannedBurnout}/100</dd></div>
      </dl>
      <p className="mt-1 text-[12px] text-ink-faint">{tr("Food orders cost extra. Burnout is an estimate before events and life effects. Above 78, next week loses one time block.")}</p>
      {opening && <p className="mt-3 text-[13px] text-ink-soft">
        {tr("Last operating result: {profit}. Food used and wasted: {food}.", { profit: money(opening.lastProfit), food: money(opening.lastFoodCost) })}
      </p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-sm btn-quiet" onClick={() => onNavigate("larder")}>{tr("Check the Larder")}</button>
        {next === milestones[3] && <button type="button" className="btn btn-sm btn-quiet" onClick={onFindCook}>{tr("Find a cook")}</button>}
      </div>
    </section>
  );
}
