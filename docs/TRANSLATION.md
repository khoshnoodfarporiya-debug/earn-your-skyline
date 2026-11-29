# Translating the game

The owner wants the game to be global (29 Nov 2026). This is how the
language system works, and how to add text and languages.

## How it works

- **The code:** `lib/i18n/`. `core.ts` is the plain part: the list of
  languages, `detectLanguage` and `translate`. `index.tsx` is the React part:
  `I18nProvider` (in `components/Providers.tsx`, around every screen) and
  `useT()`.
- **The text:** `lib/i18n/messages/en.ts` is the source. Every other language
  is a file with exactly the same keys, for example `messages/es.ts`.
  TypeScript refuses a language file with a missing or extra key, and an
  engine check ("every language has exactly the English keys") does too.
- **Which language:** the first time, the first of the device's languages
  the game has (`navigator.languages`), otherwise English. The player can
  change it in Settings (the cog). The choice is kept on the device
  (`career-tycoon:lang:v1`).
- **A missing key** in a language falls back to English, so a
  half-translated language never shows a blank.

Why not a library such as next-intl: the game is one page that runs in the
browser, with no server rendering per language, so all it needs is a lookup
and a setting. A library would add routing and server set-up the game does
not use.

## Moving text into the message files

Today only the Settings dialog reads its text from `en.ts`. Everything else
is still written straight into the components and the career files. Move it
screen by screen:

1. Add keys to `en.ts`, grouped by screen (`week.commit`, `review.title`).
   Keep the game's voice: British English, dry and plain.
2. In the component: `const { t } = useT();` and `t("week.commit")`. For a
   value, put `{name}` in the text and call `t("review.lost", { amount })`.
3. Text built in `lib/game/` (events, ledger lines, career copy) is read
   outside React. Pass the language in, or return keys and values and let
   the screen translate them. Decide this once, before the first career.
4. Numbers, money and dates: use `Intl.NumberFormat` /
   `Intl.DateTimeFormat` with the player's language, not hand-built strings.

Do the most-seen screens first: the front door, career choice, the Week
screen, the week's results, the tutorial.

## Adding a language

1. Copy `en.ts` to `<id>.ts` (`es`, `pt`, `fr`, `de`), typed as `Messages`.
2. Translate. Plan: Claude drafts the whole file in one pass, keeping the
   keys and the `{name}` placeholders; a native speaker checks the main
   languages before release. No live machine translation while playing (it
   costs money on every screen and names the same thing three ways).
3. Add it to `LANGUAGES` in `core.ts` with its own name for itself
   ("Español").
4. Check the long words: German and French run about 30% longer. Look at
   the Week screen, the header and the buttons at 375px wide.
5. Arabic, Persian and Hebrew are written right to left: set `rtl: true`.
   The layout needs a pass for that (margins and arrows that assume left to
   right) before such a language ships.

Open question for the owner: which languages first. Suggested: Spanish,
Portuguese, French, German.
