"use client";

import { useEffect } from "react";
import { I18nProvider } from "@/lib/i18n";
import { applyTheme, loadTheme } from "@/lib/ui/theme";

/**
 * What every screen sits inside: the language, and the theme kept in step
 * with the device while "System" is chosen (a phone that switches to dark at
 * sunset switches the game too).
 */
export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    applyTheme(loadTheme());
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const follow = () => {
      if (loadTheme() === "system") applyTheme("system");
    };
    mq.addEventListener("change", follow);
    return () => mq.removeEventListener("change", follow);
  }, []);
  return <I18nProvider>{children}</I18nProvider>;
}
