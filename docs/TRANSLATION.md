# Translating the game

The owner wants the game to be global (29 Nov 2026); testers asked for
French (30 Nov 2026). This is how the language system works, what is
translated, and how to finish it.

## How it works

- **The English sentence is the key.** Screens wrap what they show in
  `tr("English text")`; a language file maps English to its own words
  (`lib/i18n/messages/fr.ts`). Anything not in the file stays English rather
  than breaking. Text with numbers uses placeholders:
  `tr("{n} blocks free", { n: 3 })`, and the translation keeps the same
  `{n}` (an engine check holds every entry to that).
- **`trx(value)`** is `tr` for something that may not be a string (a label
  that is sometimes a node). Data from the careers' own files (an alert's
  title, a screen's name) is translated where it is shown, with `trx`.
- **The code:** `lib/i18n/core.ts` (plain: `tr`, `trx`, `translate`,
  `detectLanguage`, the list of languages, the language in use) and
  `lib/i18n/index.tsx` (React: `I18nProvider` in `components/Providers.tsx`,
  `useT()`). Changing language redraws the whole app (a `key` on the tree),
  so text built outside React changes too; the run is in storage, so
  nothing is lost.
- **Which language:** the first time, the first of the device's languages
  the game has (a French phone gets French); otherwise English. Settings (the
  cog) changes it, kept on the device (`career-tycoon:lang:v1`).

Why not a library such as next-intl: the game is one page that runs in the
browser, with no server rendering per language; and an English-keyed
catalogue let the existing text be translated without inventing a key for
each of about 5,500 strings.

## What is in French (30 Nov 2026)

About 700 entries: everything a new player meets in a first session of the
two open careers. The front door, the career choice, Settings, installing
on an iPhone, Move my progress, the practice week and its tour of every tab,
the Week screen, "Needs you", "What now", the plan card, the week's results
frame and its first sentence, the phone's frame and Messages, your name and
your people, the Life tab and the shop, the Physician's and the Chef's
activities, goals, rules, mentors' advice, first-week lessons, screen names,
the first premises and the main alerts.

**Still English:** the careers' stories (events, most messages and news),
ledger lines beyond the first week's, most of the Work screens' detail
panels, the five "Coming soon" careers, and text built by joining several
pieces with numbers in them (for example the status strip's small line
"$24,000 cash · $165,000 owed").

## Finding what is left

Play in French and type `window.__untranslated` in the browser's console:
every English text that went through `tr` without a French entry, in the
order met. Text that never goes through `tr` is not in that list: find it
on screen and wrap it.

The first pass was done with a script that uses the TypeScript parser to
wrap on-screen text (JSX text, readable string values, template text with
numbers) and leave class names, ids and command strings alone. It is not in
the repository; the method is: parse, find `JsxText` and readable literals
in JSX, wrap them in `tr()`, add the import.

## Adding a language

1. Copy `fr.ts` to `<id>.ts` (`es`, `pt`, `de`), translate the values, keep
   the keys and the `{placeholders}`.
2. Add it to `LANGUAGES` in `core.ts`, with its own name for itself
   ("Español").
3. Check the long words at 375px wide: the header, the Week screen, the
   buttons.
4. Arabic, Persian and Hebrew are written right to left: set `rtl: true`,
   and give the layout a pass first (margins and arrows that assume left to
   right).

**Before release:** a French speaker should read `fr.ts` over. It was written
by Claude, in the game's plain voice, with "vous".
