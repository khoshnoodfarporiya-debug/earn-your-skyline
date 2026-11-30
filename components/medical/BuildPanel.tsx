"use client";

import { tr } from "@/lib/i18n/core";
import { PurchaseShelf } from "../purchase/PurchaseShelf";
import type { RunState } from "@/lib/game/types";
import { med } from "@/lib/game/careers/doctor";
import {
  departmentSlots,
  facilitySlots,
  techniciansNeeded,
} from "@/lib/game/medical/sim";
import { PracticeEvolution } from "../visuals/PracticeEvolution";

export function BuildPanel({
  state,
  dispatch,
}: {
  state: RunState;
  dispatch: (cmd: string, arg: string) => void;
}) {
  const m = med(state);
  const cash = state.r.cash;
  const deptUsed = m.departments.length;
  const deptMax = departmentSlots(m);
  const techs = m.staff.filter((s) => s.role === "technician").length;
  const techNeed = techniciansNeeded(m);

  return (
    <div className="stack">
      {/* Environmental progression, directly above the premises it refers to. */}
      <PracticeEvolution m={m} cash={cash} />

      {techs < techNeed && (
        <p className="form border border-alarm/30 bg-alarm-tint px-5 py-3 text-[12.5px] leading-relaxed text-alarm">
          {tr("Short of technicians — every machine-dependent case is being turned away. Any machine bought now sits idle and still charges upkeep.")}
        </p>
      )}

      {/*
       * Premises, departments and equipment: one shelf, three tabs, compact
       * rows (Nov 2026). They used to be three shelves of large cards one
       * after another, about 13,300px of scrolling on a phone. Each tab's
       * heading carries its own capacity, as each shelf's did. A department
       * row carries its coverage; the detail panel carries the rest, read
       * from `coverageFor`, the same function the resolver calls.
       */}
      <PurchaseShelf
        state={state}
        dispatch={dispatch}
        groups={["facilities", "departments", "equipment"]}
        tabsLabel={tr("What to build")}
        title={(g) =>
          g === "facilities"
            ? `Premises · ${Math.round(facilitySlots(m))} slots · ${deptUsed}/${deptMax} departments`
            : g === "departments"
              ? `Departments · ${deptUsed}/${deptMax} slots used`
              : `Equipment · ${techs}/${techNeed} technicians`
        }
      />
    </div>
  );
}
