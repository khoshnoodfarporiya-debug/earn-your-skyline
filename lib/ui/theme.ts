/**
 * THE THEME: dark, light, or whatever the device uses (owner, 29 Nov 2026).
 *
 * The choice is kept per device in the browser's storage, not in the save:
 * it is about the screen, not the run. Dark is the default, because it is the
 * game's look; "System" follows the phone's own light or dark setting.
 *
 * The colours themselves are tokens in app/globals.css; all this does is set
 * `data-theme` on <html>. `THEME_BOOT_SCRIPT` does the same before the first
 * paint (app/layout.tsx), so a light-theme player never sees a dark flash.
 */

export type ThemeChoice = "system" | "light" | "dark";
export type Theme = "light" | "dark";

export const THEME_KEY = "career-tycoon:theme:v1";
export const THEME_CHOICES: readonly ThemeChoice[] = ["system", "light", "dark"];
const DEFAULT_CHOICE: ThemeChoice = "dark";

/** The browser bar colour for each theme (the page's background). */
const BAR: Record<Theme, string> = { dark: "#08111F", light: "#F5F1E9" };

export function loadTheme(): ThemeChoice {
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return v === "system" || v === "light" || v === "dark" ? v : DEFAULT_CHOICE;
  } catch {
    return DEFAULT_CHOICE;
  }
}

export function resolveTheme(choice: ThemeChoice): Theme {
  if (choice !== "system") return choice;
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(choice: ThemeChoice): void {
  const theme = resolveTheme(choice);
  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", BAR[theme]));
}

export function saveTheme(choice: ThemeChoice): void {
  try {
    window.localStorage.setItem(THEME_KEY, choice);
  } catch {
    /* Storage blocked: the theme still changes for this visit. */
  }
  applyTheme(choice);
}

/**
 * Runs in <head> before the page paints. Plain ES5 in a string: it cannot
 * import anything, so the key and the default are repeated here and an
 * engine check keeps them equal to the constants above.
 */
export const THEME_BOOT_SCRIPT = `(function(){var t="dark";try{var c=localStorage.getItem("${THEME_KEY}");if(c==="light")t="light";else if(c==="system"&&window.matchMedia("(prefers-color-scheme: light)").matches)t="light";}catch(e){}document.documentElement.setAttribute("data-theme",t);})();`;
