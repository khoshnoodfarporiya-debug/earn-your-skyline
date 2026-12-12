import { fr } from "./messages/fr";

/**
 * THE LANGUAGE SYSTEM, plain part (no React): the engine checks in
 * scripts/commands.ts test it. See lib/i18n/index.tsx and docs/TRANSLATION.md.
 *
 * The English sentence is the key (30 Nov 2026, for French). The game's text
 * lives in two places: the screens, and the careers' own files (alerts,
 * activities, goals, the mentors' lines). Giving each of ~5,500 strings an
 * invented key would have meant rewriting both; with the English as the key,
 * a screen wraps what it shows in `tr("…")`, a language file maps English to
 * its own words, and anything not yet translated stays English instead of
 * breaking. Text with numbers in it uses "{name}" placeholders:
 * `tr("{n} blocks free", { n: 3 })`.
 *
 * The language in use is held here, so text built outside React (a week's
 * verdict, an alert) is translated too. The provider sets it and redraws the
 * app when it changes.
 */

export type Catalogue = Readonly<Record<string, string>>;

export interface Language {
  id: string;
  /** The language's name in itself: "Français", not "French". */
  name: string;
  /** English → this language. Empty for English itself. */
  messages: Catalogue;
  /** Written right to left (Arabic, Persian, Hebrew). */
  rtl?: boolean;
}

export const LANGUAGES: readonly Language[] = [
  { id: "en", name: "English", messages: {} },
  { id: "fr", name: "Français", messages: fr },
];

export const LANGUAGE_KEY = "career-tycoon:lang:v1";

let current = "en";
/** Set by the provider when the player's language is known. */
export function setCurrentLanguage(id: string): void {
  current = LANGUAGES.some((l) => l.id === id) ? id : "en";
}
export const currentLanguage = () => current;

/** The first of the device's languages the game has, else English. */
export function detectLanguage(preferred: readonly string[]): string {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split("-")[0];
    const hit = LANGUAGES.find((l) => l.id === tag.toLowerCase() || l.id === base);
    if (hit) return hit.id;
  }
  return "en";
}

const fill = (text: string, vars?: Record<string, string | number | null | undefined>) => {
  if (!vars) return text;
  let out = text;
  for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v ?? ""));
  return out;
};

/** English → a given language, with "{name}" filled in. Missing: English. */
export function translate(
  langId: string,
  english: string,
  vars?: Record<string, string | number | null | undefined>,
): string {
  const lang = LANGUAGES.find((l) => l.id === langId);
  return fill(lang?.messages[english] ?? english, vars);
}

/**
 * Untranslated text met while playing in another language, for whoever is
 * filling in the language file (read it in the browser's console:
 * `window.__untranslated`).
 */
const missing = new Set<string>();
/* A language's own words, so text translated twice is not reported. */
const valueSets = new Map<string, Set<string>>();
const valuesOf = (l: Language) => {
  let v = valueSets.get(l.id);
  if (!v) valueSets.set(l.id, (v = new Set(Object.values(l.messages))));
  return v;
};

/** English → the language in use. The one call the game makes. */
export function tr(english: string, vars?: Record<string, string | number | null | undefined>): string {
  if (current !== "en") {
    const lang = LANGUAGES.find((l) => l.id === current);
    if (lang && lang.messages[english] === undefined && english.trim() && !valuesOf(lang).has(english)) {
      missing.add(english);
      if (typeof window !== "undefined") {
        (window as unknown as { __untranslated?: string[] }).__untranslated = [...missing];
      }
    }
  }
  return translate(current, english, vars);
}

/** `tr` for a value that may not be a string (a label that is sometimes a
    node): strings are translated, anything else passes through. */
export function trx<T>(x: T): T {
  return (typeof x === "string" ? tr(x) : x) as T;
}
