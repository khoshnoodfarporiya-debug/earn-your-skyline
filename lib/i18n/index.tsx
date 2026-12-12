"use client";

import { Fragment, createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  LANGUAGES,
  LANGUAGE_KEY,
  detectLanguage,
  setCurrentLanguage,
  tr,
  translate,
} from "./core";

export { LANGUAGES, LANGUAGE_KEY, detectLanguage, translate, tr };
export type { Language } from "./core";

/**
 * LANGUAGES (owner, 29 Nov 2026: "we want it to be global"; testers, 30 Nov:
 * French). The plain part is lib/i18n/core.ts; this is the React part.
 *
 *   - The language is detected from the device the first time (the first of
 *     `navigator.languages` the game has: a French phone gets French), and
 *     the player can change it in Settings. Kept per device.
 *   - Components call `tr("English text")` (or `t` from `useT()`, the same
 *     function). Text outside React calls `tr` too.
 *   - A change of language redraws the whole app (a `key` on the tree), so
 *     text that does not read the context still changes. The run is in the
 *     page's own state and storage, so nothing is lost.
 */

interface I18n {
  lang: string;
  setLang: (id: string) => void;
  t: typeof tr;
}

const Ctx = createContext<I18n>({ lang: "en", setLang: () => {}, t: tr });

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
    setCurrentLanguage(id);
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
    setCurrentLanguage(id);
    setLangState(id);
  }, []);
  return (
    <Ctx.Provider value={{ lang, setLang, t: tr }}>
      <Fragment key={lang}>{children}</Fragment>
    </Ctx.Provider>
  );
}

export const useT = () => useContext(Ctx);
