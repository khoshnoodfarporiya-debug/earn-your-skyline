import { tr } from "../i18n/core";
import type { RunState } from "../game/types";
import type { Allocation } from "../game/engine";
import { kitchen, weeklyOutgoings } from "../game/careers/chef";
import {
  SERVICES, PRODUCE_BY_ID, SUPPLIER_BY_ID, brigadeCovers, extraShelfLife,
  isSpoiled, menuFactors, priceFrom, produceIndex, standingWith,
} from "../game/careers/kitchen";

/** Stock needed to fill the brigade's planned workload, rather than every empty seat. */
export function chefWeek(state: RunState, alloc: Allocation) {
  const k = kitchen(state);
  const services = SERVICES.reduce((n, service) => n + (alloc[service.id] ?? 0), 0);
  const crewLoad = SERVICES.reduce((n, service) =>
    n + (alloc[service.id] ?? 0) * service.crewLoad, 0);
  const hands = brigadeCovers(k, state.r.skill) *
    (1 + (alloc.prep ?? 0) * 0.18) * menuFactors(k, state.r.skill).prepLoad;
  const target = crewLoad > 0 ? Math.ceil(hands * services / crewLoad) : 0;
  const stock = k.larder.filter((lot) => !isSpoiled(lot, state.week, extraShelfLife(k)))
    .reduce((n, lot) => n + lot.left, 0);
  const crate = PRODUCE_BY_ID.get("basic")!;
  const market = SUPPLIER_BY_ID.get("market")!;
  const price = priceFrom(market, crate, standingWith(k, market.id), produceIndex(k));
  const workBurnout = SERVICES.reduce((n, service) =>
    n + (alloc[service.id] ?? 0) * service.burnout, 0) +
    (alloc.prep ?? 0) * 2.2 + (alloc.develop ?? 0) * 1.6 +
    (alloc.practise ?? 0) * 1.4 + (alloc.room ?? 0) * 1.8 -
    (alloc.rest ?? 0) * 9 - 1.6;
  return {
    services, stock, target, price, crateCovers: crate.covers,
    needsStock: services > 0 && stock < target,
    fixedCosts: weeklyOutgoings(k),
    plannedBurnout: Math.round(Math.max(0, Math.min(100, state.r.burnout + workBurnout))),
  };
}

/** Existing saves begin counting these milestones on their next resolved week. */
export function chefMilestones(state: RunState) {
  const k = kitchen(state);
  const opening = k.opening;
  return [
    { title: tr("Serve your first customers"), done: (opening?.serviceWeeks ?? 0) > 0 || (k.lastService?.served ?? 0) > 0,
      detail: tr("Order a standard crate, keep the steady plan, then start the week.") },
    { title: tr("Earn your first operating profit"), done: (opening?.profitableWeeks ?? 0) > 0,
      detail: tr("Takings must cover food used, waste, rent, wages, upkeep, loan interest and planned work.") },
    { title: tr("Finish three profitable weeks"), done: (opening?.profitableWeeks ?? 0) >= 3,
      detail: tr("{count} of 3 profitable weeks. They do not have to be consecutive.", { count: Math.min(3, opening?.profitableWeeks ?? 0) }) },
    { title: tr("Hire your first cook"), done: !!opening?.hired || k.staff.length > 0,
      detail: tr("Use the agency when you can cover the hiring fee and several weeks of wages.") },
  ];
}
