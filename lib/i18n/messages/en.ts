/**
 * ENGLISH: the source language. Every other language file has exactly these
 * keys (TypeScript checks it). Keys are grouped by screen: `settings.*`.
 * British English, the game's dry plain voice (COMMUNICATION.md, rule 5).
 */
export const en = {
  "settings.open": "Settings",
  "settings.title": "Settings",
  "settings.close": "Close",
  "settings.theme": "Look",
  "settings.theme.hint": "Light or dark. System follows your phone or computer.",
  "settings.theme.system": "System",
  "settings.theme.light": "Light",
  "settings.theme.dark": "Dark",
  "settings.language": "Language",
  "settings.language.hint": "More languages are on the way.",
};

export type Messages = Record<keyof typeof en, string>;
