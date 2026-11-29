import { en, type Messages } from "./messages/en";

/** The plain part of the language system (no React), so the engine checks
    in scripts/commands.ts can test it. See lib/i18n/index.tsx. */

export interface Language {
  id: string;
  /** The language's name in itself: "Español", not "Spanish". */
  name: string;
  messages: Messages;
  /** Written right to left (Arabic, Persian, Hebrew). */
  rtl?: boolean;
}

export const LANGUAGES: readonly Language[] = [{ id: "en", name: "English", messages: en }];

export const LANGUAGE_KEY = "career-tycoon:lang:v1";

/** The first of the device's languages the game has, else English. */
export function detectLanguage(preferred: readonly string[]): string {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split("-")[0];
    const hit = LANGUAGES.find((l) => l.id === tag.toLowerCase() || l.id === base);
    if (hit) return hit.id;
  }
  return "en";
}

/** Look a key up in a language, falling back to English, and fill "{name}". */
export function translate(
  langId: string,
  key: keyof Messages,
  vars?: Record<string, string | number>,
): string {
  const lang = LANGUAGES.find((l) => l.id === langId);
  let text: string = lang?.messages[key] ?? en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v));
  }
  return text;
}
