"use client";

import { useEffect, useRef, useState } from "react";
import { LANGUAGES, useT } from "@/lib/i18n";
import {
  THEME_CHOICES,
  loadTheme,
  saveTheme,
  type ThemeChoice,
} from "@/lib/ui/theme";
import { musicOn, setMusic, setSound, soundOn } from "@/lib/ui/sound";

/** A cog: the usual sign for settings. */
function CogIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  );
}

/**
 * SETTINGS (owner, 29 Nov 2026): the look (System, Light, Dark) and the
 * language. A cog button that opens a native <dialog>, like "What's new":
 * the browser traps focus and closes it on Escape. Shown on the career
 * screen and in the game's header.
 */
export function Settings({ className = "" }: { className?: string }) {
  const { t, lang, setLang } = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>("dark");
  const [sfx, setSfx] = useState(true);
  const [music, setMusicState] = useState(false);
  useEffect(() => {
    if (!open) return;
    setTheme(loadTheme());
    setSfx(soundOn());
    setMusicState(musicOn());
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  const choose = (c: ThemeChoice) => {
    setTheme(c);
    saveTheme(c);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-form border border-rule bg-card text-ink-soft transition hover:border-clinical hover:text-clinical ${className}`}
      >
        <CogIcon />
        <span className="sr-only">{t("Settings")}</span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="settings-title"
        className="w-[min(92vw,26rem)] rounded-lg border border-rule bg-card p-0 text-ink backdrop:bg-black/60"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        {open && (
          <>
            <div className="form-head px-5 py-3">
              <h2 id="settings-title" className="t-card">
                {t("Settings")}
              </h2>
            </div>
            <div className="space-y-5 px-5 py-4">
              <fieldset>
                <legend className="t-label text-ink-faint">{t("Look")}</legend>
                <p className="mt-1 text-[13px] text-ink-soft">{t("Light or dark. System follows your phone or computer.")}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {THEME_CHOICES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={theme === c}
                      onClick={() => choose(c)}
                      className={`choice ${theme === c ? "is-on" : ""}`}
                    >
                      {t({ system: "System", light: "Light", dark: "Dark" }[c])}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="t-label text-ink-faint">{t("Sound")}</legend>
                <p className="mt-1 text-[13px] text-ink-soft">{t("Short sounds when a week ends, money moves or a message arrives, and calm music behind the game.")}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={sfx}
                    onClick={() => {
                      setSfx(!sfx);
                      setSound(!sfx);
                    }}
                    className={`choice ${sfx ? "is-on" : ""}`}
                  >
                    {t("Sound effects")}
                  </button>
                  <button
                    type="button"
                    aria-pressed={music}
                    onClick={() => {
                      setMusicState(!music);
                      setMusic(!music);
                    }}
                    className={`choice ${music ? "is-on" : ""}`}
                  >
                    {t("Music")}
                  </button>
                </div>
              </fieldset>

              <div>
                <label htmlFor="settings-language" className="t-label text-ink-faint">
                  {t("Language")}
                </label>
                <select
                  id="settings-language"
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="mt-2 block min-h-[44px] w-full rounded-form border border-rule bg-paper px-3 text-[14px] text-ink"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
                {LANGUAGES.length < 2 && (
                  <p className="mt-1.5 text-[13px] text-ink-soft">{t("More languages are on the way.")}</p>
                )}
              </div>
            </div>
            <div className="border-t border-rule-soft p-3">
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="btn btn-secondary w-full"
              >
                {t("Close")}
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
