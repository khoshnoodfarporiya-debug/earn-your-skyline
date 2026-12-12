"use client";

import { tr, trx } from "@/lib/i18n/core";
import Image from "next/image";
import type { PurchaseItem, PurchaseState } from "@/lib/ui/purchases";
import { money } from "@/lib/game/format";
import { MedIcon } from "../visuals/MedIcon";

/**
 * THE THING YOU CAN BUY, AS ONE COMPACT ROW
 *
 * A small picture, the name, one line of what it does, the price and the
 * weekly cost, one status line, and two buttons. Tapping the picture or
 * "Details" opens `PurchaseDetail`, a sheet with the picture full width and
 * everything else. The owner asked for this in Nov 2026: the old 4:3 cards
 * made the Physician's Build screen about 13,300px tall on a phone.
 *
 * One card for a hospital, a scanner, a house and a watch. The five catalogues
 * behind them have nothing in common; `lib/ui/purchases.ts` normalises them,
 * and this renders exactly one shape.
 *
 * ------------------------------------------------------------ the hierarchy
 *
 * Name, then one line of what it does, then the price. In that
 * order, at that weight. The previous card led with a title and buried the
 * effect in a bulleted list — which is a settings menu, not a purchase.
 *
 * The card itself is an <article> with a <button> for the action, never a
 * button wrapping everything: a card-as-button gives a screen reader an
 * accessible name four sentences long, and makes the picture a control.
 *
 * -------------------------------------------------------------- the states
 *
 * Never carried by colour alone. Every one has a word on the status line
 * (or the corner tag for Locked and Prestige), a border and its own button
 * label:
 *
 *   active        In service      teal border, "Owned"
 *   owned         Owned           teal border, "Sell for …"
 *   affordable    (category)      plain border, "Buy · £x"
 *   unaffordable  £x short        plain border, dimmed button, "£x short"
 *   locked        Locked          dashed border, padlock, reason on the face
 *
 * Nothing glows. Gold is reserved for the genuinely prestigious end of the
 * catalogue — a country estate, a private jet — and is a border and a label,
 * not a shadow.
 */
export function PurchaseCard({
  item,
  onOpen,
  onBuy,
  busy,
  justAffordable,
}: {
  item: PurchaseItem;
  /** Crossed from out of reach into affordable since the last render. */
  justAffordable?: boolean;
  /** Opens the detail view. The card body is the trigger. */
  onOpen: () => void;
  /** The one-tap path, for players who do not want the detail view. */
  onBuy: () => void;
  /** True while a purchase is in flight — see `usePurchase`. */
  busy?: boolean;
}) {
  const skin = SKIN[item.state];
  /* Prestige is a price band, not a category: the most expensive rung of any
     group earns the gold treatment. */
  const prestige = item.price >= 900_000;

  /* One line under the price: the thing that decides this row, most
     urgent first. The detail panel has the rest. */
  const status = justAffordable ? (
    <span className="text-gold">{tr("Now within reach")}</span>
  ) : item.lock && !item.owned ? (
    <span className="text-caution">{item.lock}</span>
  ) : item.coverage && item.owned ? (
    <>
      {/* The word on its own: the same vocabulary as the Team rota. */}
      <span className={`t-label ${COVER_TEXT[item.coverage.level]}`}>
        {COVER_WORD[item.coverage.level]}
      </span>
      <span className="num text-ink-soft">
        {" "}
        {tr("· takes severity")} {item.coverage.covered} {tr("of")} {item.coverage.needed}
      </span>
    </>
  ) : item.shortfall > 0 && !item.owned ? (
    /* Short and a trade-in at once: both, because the refund is part of
       how the player gets there. */
    <>
      <span className="num text-caution">{money(item.shortfall)} {tr("short")}</span>
      {item.tradeIn && (
        <span className="num text-good">
          {" "}
          · {money(item.tradeIn.refund)} {tr("back for the")} {item.tradeIn.label.toLowerCase()}
        </span>
      )}
    </>
  ) : item.tradeIn && !item.owned ? (
    <span className="num text-good">
      {money(item.tradeIn.refund)} {tr("back for the")} {item.tradeIn.label.toLowerCase()}
    </span>
  ) : skin.word && item.state !== "unaffordable" ? (
    <span className="text-clinical">{skin.word}</span>
  ) : null;

  return (
    <article
      aria-label={trx(item.label)}
      className={`group relative flex gap-3 overflow-hidden rounded-panel border bg-card p-2.5 transition ${
        prestige && item.state !== "locked" ? "border-gold/35" : skin.border
      }`}
    >
      {/* The department's own wayfinding colour, as a 3px edge rather than a
          saturated background — the same hue that identifies the field on the
          caseload, the rota and the outbreak chips. */}
      {item.accent && (
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-[3px]"
          style={{ background: item.accent }}
        />
      )}
      {/*
       * The picture, small. Tapping it opens the detail panel, where it is
       * shown large — a pointer shortcut, not a second control: hidden from
       * assistive technology and out of the tab order, because the labelled
       * "Details" button does the same job.
       */}
      <button
        type="button"
        onClick={onOpen}
        tabIndex={-1}
        aria-hidden
        className="relative block h-[84px] w-[84px] shrink-0 self-start overflow-hidden rounded-form bg-paper sm:h-24 sm:w-24"
      >
        {item.art ? (
          <Image
            src={item.art.src}
            alt={item.art.alt}
            fill
            sizes="96px"
            loading="lazy"
            className={`object-cover transition duration-300 motion-reduce:transition-none ${
              item.state === "locked"
                ? "opacity-40 grayscale"
                : item.owned || item.active
                  ? "opacity-100"
                  : "opacity-90 group-hover:opacity-100"
            }`}
            style={{ objectPosition: item.art.focus }}
          />
        ) : (
          /* No artwork: the item's own icon rather than a shared "image
             missing" graphic. */
          <span className="flex h-full w-full items-center justify-center bg-card-high text-ink-faint">
            <MedIcon name={item.icon} className="h-8 w-8" />
          </span>
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="min-w-0 truncate text-[14.5px] font-semibold leading-tight text-ink">
            {trx(item.label)}
          </h4>
          {(prestige || item.state === "locked") && (
            <span
              className={`shrink-0 text-[10.5px] font-semibold uppercase tracking-wider ${
                item.state === "locked" ? "text-ink-faint" : "text-gold"
              }`}
            >
              {item.state === "locked" ? tr("Locked") : tr("Prestige")}
            </span>
          )}
        </div>
        <p className="mt-0.5 line-clamp-1 text-[12px] leading-snug text-ink-soft">
          {trx(item.headline)}
        </p>
        {/* Price and the recurring cost together — the second number is the
            one that decides whether the first is affordable. */}
        <p className="num mt-1 flex flex-wrap items-baseline gap-x-2 leading-tight">
          <span
            className={`text-[15px] font-semibold ${prestige ? "text-gold" : "text-ink"}`}
          >
            {money(item.price)}
          </span>
          {item.upkeep > 0 && (
            <span className="text-[11.5px] text-caution">
              {money(item.upkeep)}{tr("/wk after")}
            </span>
          )}
        </p>
        {status && (
          <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug">{status}</p>
        )}
        {!item.owned && item.shortfall > 0 && item.price > 0 && (
          <div
            aria-hidden
            className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-rule-soft"
          >
            <span
              className="block h-full rounded-full bg-caution/75 transition-[width] duration-300"
              style={{
                width: `${Math.max(4, Math.min(96, Math.round(((item.price - item.shortfall) / item.price) * 100)))}%`,
              }}
            />
          </div>
        )}

        <div className="mt-2 flex gap-2">
          <Action item={item} onBuy={onBuy} busy={busy} />
          <button
            type="button"
            onClick={onOpen}
            className="btn btn-quiet btn-sm shrink-0"
          >
            {tr("Details")}
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * The primary control.
 *
 * Its label carries the state on its own: "Buy · £34,000", "£12,400 short",
 * "Owned", "Locked". A disabled button that still says "Buy" makes the player
 * click it to find out why.
 */
function Action({
  item,
  onBuy,
  busy,
}: {
  item: PurchaseItem;
  onBuy: () => void;
  busy?: boolean;
}) {
  const base =
    "min-h-[40px] flex-1 whitespace-nowrap rounded-form px-2 text-[12.5px] font-semibold transition disabled:cursor-not-allowed";

  if (item.state === "locked") {
    return (
      <button
        type="button"
        disabled
        className={`${base} bg-paper text-ink-faint`}
      >
        {tr("Locked")}
      </button>
    );
  }
  if (item.active || (item.owned && item.kind !== "facility")) {
    return (
      <button
        type="button"
        disabled
        className={`${base} bg-clinical-tint text-clinical`}
      >
        {item.active && item.kind === "lifestyle" ? tr("In service") : tr("Owned")}
      </button>
    );
  }
  if (!item.affordable) {
    return (
      <button
        type="button"
        disabled
        className={`${base} bg-paper text-ink-faint`}
      >
        {tr("Not enough cash")}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onBuy}
      disabled={busy}
      className={`${base} bg-clinical text-on-accent hover:bg-clinical-hover disabled:opacity-60`}
    >
      {busy ? tr("Buying…") : item.owned ? tr("Buy another") : tr("Buy")}
    </button>
  );
}

/**
 * Coverage as a word first.
 *
 * "Covered" / "Thin" / "Uncovered" is the same vocabulary the Team screen's
 * rota uses, so a player learns it once. The colours agree with the words
 * rather than replacing them.
 */
const COVER_WORD: Record<string, string> = {
  covered: "Covered",
  partial: "Thin",
  uncovered: "Uncovered",
};

const COVER_TEXT: Record<string, string> = {
  covered: "text-good",
  partial: "text-caution",
  uncovered: "text-alarm",
};

const SKIN: Record<
  PurchaseState,
  {
    border: string;
    word: string | null;
  }
> = {
  active: {
    border: "border-clinical/45",
    word: "In service",
  },
  owned: {
    border: "border-clinical/30",
    word: "Owned",
  },
  affordable: {
    border: "border-rule",
    word: null,
  },
  unaffordable: {
    border: "border-rule",
    word: "Saving toward",
  },
  locked: {
    border: "border-dashed border-rule",
    word: "Locked",
  },
};
