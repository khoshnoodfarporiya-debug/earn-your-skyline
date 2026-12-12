import type { Config } from "tailwindcss";

/**
 * THE DESIGN SYSTEM
 *
 * One palette for the whole game. Token names are deliberately unchanged from
 * the previous treatment — `paper`, `card`, `ink*`, `clinical` — so the entire
 * interface re-skins from this file rather than from four hundred call sites.
 *
 * Two rules govern colour here:
 *
 *   1. Surfaces are a ladder, not a set. `void` sits behind everything, then
 *      `paper`, then `card`, then `card-high`. Depth comes from stepping up
 *      that ladder, which is what lets most panels drop their border entirely.
 *
 *   2. Every accent has exactly one job. Teal is the primary action and the
 *      active state. Gold is progression, wealth and achievement. Red is
 *      danger, debt and destruction. Amber is a warning that has not happened
 *      yet. Blue is neutral information. Nothing is used decoratively, which
 *      is why a teal element anywhere means "this is the thing to press".
 */
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        /* ---------------------------------------------------- the ladder */
        /** Behind everything. The page itself. */
        void: "rgb(var(--c-void) / <alpha-value>)",
        /** Recessed: wells, insets, the ground a card sits on. */
        paper: "rgb(var(--c-paper) / <alpha-value>)",
        /** A card. The default surface for content. */
        card: "rgb(var(--c-card) / <alpha-value>)",
        /** A card on a card, or a row that needs to come forward. */
        "card-high": "rgb(var(--c-card-high) / <alpha-value>)",
        /** The only border most things need. */
        rule: "rgb(var(--c-rule) / <alpha-value>)",
        /** A divider inside a surface, where a full border would be too much. */
        "rule-soft": "rgb(var(--c-rule-soft) / <alpha-value>)",

        /* ------------------------------------------------------ the text */
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        "ink-soft": "rgb(var(--c-ink-soft) / <alpha-value>)",
        "ink-faint": "rgb(var(--c-ink-faint) / <alpha-value>)",

        /* ---------------------------------------------------- the accents */
        /**
         * Primary action, active state, things you own.
         *
         * Since Phase 4 this is the CAREER ACCENT: the raw values live in
         * globals.css keyed by `data-career` on the game's root, teal when
         * nobody is signed in. The token kept its name so the whole
         * interface re-skins from the variables rather than from four
         * hundred call sites.
         */
        clinical: "rgb(var(--accent) / <alpha-value>)",
        "clinical-hover": "rgb(var(--accent-hover) / <alpha-value>)",
        "clinical-tint": "rgb(var(--accent-tint) / <alpha-value>)",
        /** Dark ink for use ON any career accent or gold (7:1 or better on all). */
        "on-accent": "rgb(var(--c-on-accent) / <alpha-value>)",
        /** Text on a filled alarm badge. */
        "on-alarm": "rgb(var(--c-on-alarm) / <alpha-value>)",

        /** Progression, wealth, achievement, opportunity. */
        gold: "rgb(var(--c-gold) / <alpha-value>)",
        "gold-tint": "rgb(var(--c-gold-tint) / <alpha-value>)",

        /**
         * The Chef's own accent: muted copper, taken from the warm end of that
         * career's artwork.
         *
         * It exists because teal is the app's "yours / active / do this" and a
         * kitchen photographed under heat lamps fights it. Copper is used only
         * where a Chef screen needs to mark its own state — a live service, the
         * room you are in — and never as a second action colour, so `clinical`
         * still means the same thing in every career.
         */
        chef: "rgb(var(--c-chef) / <alpha-value>)",
        "chef-tint": "rgb(var(--c-chef-tint) / <alpha-value>)",

        /** It went well. */
        good: "rgb(var(--c-good) / <alpha-value>)",
        "good-tint": "rgb(var(--c-good-tint) / <alpha-value>)",
        /** It has not gone wrong yet, but it will. */
        caution: "rgb(var(--c-caution) / <alpha-value>)",
        "caution-tint": "rgb(var(--c-caution-tint) / <alpha-value>)",
        /** It has gone wrong. Debt, danger, outbreak, destruction. */
        alarm: "rgb(var(--c-alarm) / <alpha-value>)",
        "alarm-tint": "rgb(var(--c-alarm-tint) / <alpha-value>)",
        /** Neutral information, with no judgement attached. */
        info: "rgb(var(--c-info) / <alpha-value>)",
        "info-tint": "rgb(var(--c-info-tint) / <alpha-value>)",
      },
      borderRadius: {
        /* One family of radii. Panels, buttons and fields all agree. */
        form: "10px",
        panel: "14px",
        pill: "999px",
      },
      boxShadow: {
        /* Depth by elevation, not by outline. */
        form: "0 1px 0 rgba(255,255,255,0.03) inset, 0 2px 10px rgba(0,0,0,0.30)",
        raised: "0 1px 0 rgba(255,255,255,0.04) inset, 0 10px 28px rgba(0,0,0,0.42)",
        lift: "0 1px 0 rgba(255,255,255,0.05) inset, 0 24px 60px rgba(0,0,0,0.62)",
        /* A focus/selected ring, not a permanent glow. */
        ring: "0 0 0 2px rgb(var(--accent) / 0.55)",
      },
      spacing: {
        /* The rhythm between major sections. */
        section: "1.5rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
