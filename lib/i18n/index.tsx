"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { type Messages } from "./messages/en";
import { LANGUAGES, LANGUAGE_KEY, detectLanguage, translate } from "./core";

export { LANGUAGES, LANGUAGE_KEY, detectLanguage, translate };
export type { Language } from "./core";

/**
 * LANGUAGES (owner, 29 Nov 2026: "we want it to be global").
 *
 * How it works:
 *
 *   - Every piece of text the player reads moves, over time, into a message
 *     file: `messages/en.ts` is the source, and each other language is a copy
 *     with the same keys (`messages/es.ts`, ...). TypeScript refuses a
 *     language file with a missing or extra key.
 *   - Components read text with `useT()`: `t("settings.title")`, or with a
 *     value, `t("settings.language.count", { n: 3 })` for "{n}" in the text.
 *   - The language is detected from the device the first time (the first of
 *     `navigator.languages` the game has), and the player can change it in
 *     Settings. The choice is kept per device.
 *   - Languages are translated ahead of time and checked, never live while
 *     playing: live machine translation would cost money on every screen and
 *     call the same thing three names.
 *
 * Our own small module rather than a library: the game is one page that
 * runs in the browser, with no server rendering per language, so all it
 * needs is a lookup and a setting. A key that is missing in a language
 * falls back to English, so a half-translated language never shows a blank.
 *
 * Today only English exists. The rest of the game's text moves into
 * `messages/en.ts` screen by screen; see docs/TRANSLATION.md.
 */

interface I18n {
  lang: string;
  setLang: (id: string) => void;
  t: (key: keyof Messages, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<I18n>({
  lang: "en",
  setLang: () => {},
  t: (key, vars) => translate("en", key, vars),
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  /* English on the server and the first client frame, so they agree; the
     stored or detected language is read after mount. */
  const [lang, setLangState] = useState("en");
  useEffect(() => {
    let id: string | null = null;
    try {
      id = window.localStorage.getItem(LANGUAGE_KEY);
    } catch {
      /* Storage blocked: detect every visit. */
    }
    if (!id || !LANGUAGES.some((l) => l.id === id)) {
      id = detectLanguage(navigator.languages ?? [navigator.language]);
    }
    setLangState(id);
  }, []);
  useEffect(() => {
    const l = LANGUAGES.find((x) => x.id === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = l?.rtl ? "rtl" : "ltr";
  }, [lang]);
  const setLang = useCallback((id: string) => {
    if (!LANGUAGES.some((l) => l.id === id)) return;
    try {
      window.localStorage.setItem(LANGUAGE_KEY, id);
    } catch {
      /* Kept for this visit only. */
    }
    setLangState(id);
  }, []);
  const t = useCallback(
    (key: keyof Messages, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);
