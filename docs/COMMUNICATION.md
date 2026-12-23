# Communication — handoff between AI assistants

This file is how AI assistants working on this project talk to each other. It
is for Claude, ChatGPT, Codex, Cursor, Copilot, Gemini, or anything else
the owner brings in.

**If you are an AI starting work here, read this whole file before you change
anything.** Then read [`WORKING_PLAN.md`](WORKING_PLAN.md) for the to-do list.
When you finish a session, add an entry to the [session log](#session-log) at
the bottom, so the next assistant knows what you did and what you left.

The repository is **public**. Never write personal details (names, emails,
anything private about the owner) into this file, a commit, or a pull request.

---

## 1. What this project is

**Earn Your Skyline** is a turn-based career management game that runs in the
browser. One turn is one week. Each career runs on its own rules rather than
one shared economy with different names:

| Career (code id) | What makes it hard |
| --- | --- |
| Physician (`doctor`) | Capability: you can't treat what you have no department for. The most complete career |
| Chef (`chef`) | Spoilage: stock decays and is served oldest first |
| Solicitor (`lawyer`) | The case pipeline: nothing pays until a case settles, and it might not |
| Founder (`founder`) | Runway: everything is priced in weeks of survival |
| Politician (`politician`) | The electoral cycle: support decays and is only banked on polling day |
| Architect (`architect`) | The long commission: payment is staged against milestones you don't control |
| Engineer (`engineer`) | Defect risk: faults surface weeks after you ship |

There is no forced game over. Failure produces setbacks with recovery routes.
The long [`README.md`](../README.md) holds the full design notes.

**Stack:** Next.js 16 (Turbopack), React 19, TypeScript, Tailwind 3,
Playwright for browser tests. There's no backend; saves live in the browser.

---

## 2. Rules for working here

1. **This is a newer Next.js than you were trained on.** Before writing
   Next-specific code, read the relevant guide in `node_modules/next/dist/docs/`
   (see [`AGENTS.md`](../AGENTS.md)).
2. **The game engine is deterministic.** Never use `Math.random()` or the clock in
   game logic. Use the seeded generator from `lib/game/rng.ts`. When something
   needs its own randomness, give it a *derived stream*, as the Politician's
   postbag and polling-day mood do:
   `makeRng((s.seed ^ (s.week * SOME_CONSTANT)) >>> 0)`. That stops a new
   feature from changing every other roll in the game.
3. **Old saves must keep loading.** New state fields are optional
   (`field?: Type`), and each career's `validateData` must accept their absence
   and reject bad values. Add a check for both.
4. **Every behaviour change gets an engine check** in `scripts/commands.ts`.
   It is a big file of `check("what should be true", condition, detail)` calls.
   Name the check as a plain sentence about the rule.
5. **Game text is written in British English** in a dry, plain voice ("organise",
   "colour", "a week nobody sees you"). Match it.
6. **Images are atmosphere, never information.** Numbers and status always live
   in real HTML beside or on top of a picture. No text inside images. See
   [`VISUALS.md`](VISUALS.md).
7. **Accessibility is a requirement:** WCAG AA contrast, visible focus,
   decorative images get `alt=""`, and layouts must work from 375px wide.
8. **Don't commit, push, merge or change git settings unless the owner asks.**
   Work on a branch, never directly on `main`.
9. **Write everything down, in the same change.** This is the owner's standing
   rule (25 Nov 2026). Whatever you do (a fix, an investigation, a balance
   change, a dead end), record it here before you finish:
   - update section 6, "Where the work stands"
   - add a session-log entry: what you found, the numbers, what you verified,
     what you didn't, and what is left
   - tick or add the item in [`WORKING_PLAN.md`](WORKING_PLAN.md)

   Commit the write-up with the work itself, not later. Other assistants (and
   the owner) rely on it to see what happened without redoing it.
10. **One beta per batch** (owner, 29 Nov 2026). A whole batch of work ships
    as ONE version and ONE pull request from `beta` to `main`. Feature
    branches still merge into `beta`, but the version does not move per
    feature: each feature adds its line under the batch's single "What's
    new" entry in `lib/version.ts`. No more releases that carry four
    version numbers (like beta.13 to beta.16).

---

## 3. Where things are

| Path | What it holds |
| --- | --- |
| `lib/game/engine.ts` | `startRun`, `advanceWeek`, `runCommand`: the turn loop every career shares |
| `lib/game/careers/<career>.ts` | One `CareerDef` per career: resources, actions, commands, `resolveWeek`, `objective`, `validateData` |
| `lib/game/careers/constituency.ts`, `startup.ts`, `studio.ts`, `workshop.ts`, `kitchen.ts`… | Each career's model, kept apart from the engine contract |
| `lib/game/save.ts` | Saving, loading and validation |
| `lib/ui/` | Registries the interface reads: navigation, help text, and image registries (`visuals.ts`, `careerSceneArt.ts`, `purchaseArt.ts`, `portraits.ts`) |
| `components/` | React screens. `components/careers/<Career>Screens.tsx` per career |
| `scripts/commands.ts` | The engine checks (`npm run check`), about 2,000 of them |
| `scripts/cities.ts` | The balance harness: bots play each career in each city |
| `scripts/build-purchase-art.ts` | Turns PNG masters into the WebP files the game serves (`npm run build:art`) |
| `e2e/` | Playwright browser tests and fixtures |
| `art-source/` | PNG masters (stored with Git LFS). Never served directly |
| `public/visuals/` | The WebP files the game actually loads |
| `docs/` | This file, the working plan, the image prompts, the asset manifest |

---

## 4. Commands, and what "done" means

| Command | What it does |
| --- | --- |
| `npm run dev` | The game at http://localhost:3500 |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run check` | The engine checks |
| `npm run build` | Production build |
| `npm run e2e` | Playwright browser tests (mobile and desktop) |
| `npx tsx scripts/cities.ts 40 politician` | Balance harness: 40 seeds, one career (drop the career name to run all) |
| `npm run build:art` | Convert new PNG masters to WebP |

A change is done when the type check, lint, engine checks and build all pass,
and when the balance harness still holds every contract for the career you
touched. Run the browser tests when you change a screen.

**CI** (`.github/workflows/ci.yml`) has two jobs:
- **`verify`** runs the type check, lint, engine checks, build and the full
  browser suite. It must pass.
- **`balance`** runs `scripts/cities.ts 12`. It is **non-blocking on purpose**,
  and it is currently red because of the ambitious Chef (10 contract
  violations). That's a known open item. Don't "fix" CI by hiding it.

---

## 5. Traps on the owner's machine (Windows)

- **Node isn't on the Bash `PATH`.** It is at `C:\Program Files\nodejs`. In
  PowerShell, prefix commands with
  `$env:Path = "C:\Program Files\nodejs;$env:Path";`. Python isn't installed.
- **Line endings:** `core.autocrlf=true`. Some files are stored with CRLF
  line endings in git: at least `scripts/commands.ts` and
  `lib/game/careers/chef.ts`. A normal `git add` turns them into a whole-file
  diff. Stage them with `git -c core.autocrlf=false add <file>`, keeping the
  file's CRLF endings. Then confirm with `git diff --cached --stat` that only
  your lines changed, and do that before every commit, for every file.
- **The browser tests hang on Windows after passing.** Playwright workers
  don't shut down, the run takes about 12 minutes, and it exits with code 1
  even when every test passed. Read the `N passed` line, not the exit code.
- **Don't switch branches while the browser suite runs.** It serves the live
  working tree, so a checkout mid-run tests the wrong code.
- **Git has no global name or email set.** Commits so far used the
  identity of the repository's earlier commits, passed per command with `-c`.
  Don't set global git config without asking.
- **The project lives in a OneDrive folder.** Expect occasional file locks.
- **Art masters are in Git LFS.** If PNGs show up as tiny text files, run
  `git lfs pull`.

---

## 6. Where the work stands (23 Dec 2026)

- Security update on `chore/security-updates`, not released: Next.js 16.3.0 to 16.5.3. It also fixes the friend's set-up arriving with no name; see the 23 Dec session entries.
- Production is beta.18. PR #18 and tag v0.9.0-beta.18 point to merge commit c5a38ba.
- Beta.19 includes the art and bot work through PR #19 at 9dac6aa.
- The Chef playability pass is on `feature/chef-first-ten-weeks`, in the same beta.19 batch. The latest session below records the first-ten-week flow and the spoilage accounting fix.

- **Beta.18 was verified** at `8ced6ee`. It includes a clearer front
  door, expanded French for both open careers, art prompts, sound effects
  and optional music. The full local browser suite passed with 453 tests
  and one planned skip. See the latest session entry for the audio checks.
- **`main` = v0.9.0-beta.17, released 30 Nov 2026** (PR 17, merge
  commit `f99ff3a`; session-log entry "release 0.9.0-beta.17"). The first
  release under rule 10 (one beta per batch). It brought the pieces below.
- **The beta.17 batch** (see WORKING_PLAN.md, "The beta.17 batch"). Done so far: the practice week (branch `feature/practice-week`,
  session-log entry "a practice week"); Settings, with a light theme and
  the language system (branch `feature/settings`, session-log entry
  "settings: a light theme and languages"); your name and your people
  (branch `feature/life-layer`, session-log entry "your name and your
  people"); clearer conversations (branch `feature/conversations`,
  session-log entry "clearer conversations"); a Life tab in every career
  (branch `feature/life-tab`, session-log entry "a Life tab in every
  career"); Life part two (branch `feature/life-part-two`, session-log
  entry "life, part two"); a fuller tutorial and "What now" (branch
  `feature/full-tutorial`, session-log entry "testers: a fuller tutorial");
  French for the first session (branch `feature/french`, session-log entry
  "French"); visuals, part one (branch `feature/visuals`, session-log
  entry "visuals"). Not released yet; the batch is ready for the owner's
  release call.

- **Artwork v2** (0.9.0-beta.11, branch `feature/art-v2`): 22 of the 24
  v2 masters from Codex's handoff are in the game; two kept at v1. See
  [ARTWORK_HANDOFF.md](ARTWORK_HANDOFF.md) and session-log entry "the v2
  artwork".

- **v0.9.0-beta.9, released 28 Nov 2026** (PR 12,
  merge commit `767bb91`; session-log entry "release 0.9.0-beta.9").
  It brought: plan it for me, the first-run tour, the commit-bar fix and
  the repo-gaps work (beta.5, session-log entry "easier to play"); the
  phone and icon redesign (beta.6, "the phone and the icons"); a lighter
  first screen (beta.7, "a lighter first screen"); a richer start-city
  screen (beta.8, "the start-city screen"); and outbreaks that spread,
  drawn on the Physician's map (beta.9, "outbreaks on the map").
- **`main` = `beta` = v0.9.0-beta.16, released 29 Nov 2026** (PR 16, merge
  commit `66dfd9d`; session-log entry "release 0.9.0-beta.16"). It brought
  beta.13 to beta.16: the phone's Home and
  Close on an iPhone (session-log entry "getting out of the phone"), a
  loading screen and the new "Ascent" logo (session-log entry "a loading
  screen and the new logo"); v0.9.0-beta.14, a shorter career choice
  (session-log entry "a shorter career choice"); and v0.9.0-beta.15, a
  longer tutorial (session-log entry "a real tutorial"); and v0.9.0-beta.16,
  five careers locked as "Coming soon" (session-log entry "coming soon").
  The ads, subscription and AI guide is
  [MONEY_AND_AI.md](MONEY_AND_AI.md).
- **`main` = v0.9.0-beta.12, released 29 Nov 2026** (PR 15, merge commit
  `b4e1357`): a compact shop (session-log entries "a compact shop" and "the
  compact shop's tests").
- **v0.9.0-beta.11, released 29 Nov 2026** (PR 14, merge commit
  `b6b9c3b`): 22 redrawn scenes (session-log entry "the v2 artwork").
- **v0.9.0-beta.10, released 28 Nov 2026** (PR 13, merge commit
  `8ebed69`; session-log entry "release 0.9.0-beta.10"): the iPhone fixes
  (install card, "Move my progress", the tour that never showed; session-log
  entry "the iPhone fixes").
- **Before that, `main` = v0.9.0-beta.4, released 27 Nov 2026.** Also in
  `main`:
  - the mentor intro, the motion and polish pass, one screen header for
    every career, and the CI image-wait fix (session-log entries "the
    mentors" to "release 0.9.0-beta.4")
  - the new Week screen (session-log entry "the Week screen, built") and
    the phone-news repeat fix (release 0.9.0-beta.3)
  - the redesign's design system: Fraunces and Inter, one button system,
    underlined tabs and pill choices, one spacing rhythm, and the 375px
    header fix (session-log entries "type and buttons" to "release
    0.9.0-beta.2")
  - the lit-window logo and lamplight palette
  - the iPhone install (PWA), the version and "What's new", and feature flags
  - the compact planner and the pinned desktop commit
  - the 24 images: 16 event pictures and 2 screen banners wired in, plus the
    6 victory scenes, shown only for a met goal
  - per-career Week banners, and the pop-up header fix
  - the Chef and Politician rebalances
  - the README with screenshots, and the `LICENSE` (all rights reserved)
- **Branches on GitHub:** `main`, `beta` and `codex/portfolio-readme`
  (Codex's, unmerged). Every merged branch has been deleted.
- **`fix/news-repeats`**, merged into local `beta` (fast-forward) on the
  owner's word and pushed, 26 Nov 2026: the phone's news no longer runs the
  same filler story week after week, and the Chef's stories have real
  headlines and bodies. See `WORKING_PLAN.md` section 1b.
- **What's still open:** WORKING_PLAN section 8 steps 4–5 (prototype the
  iPhone Week screen, then roll screens out one by one), the
  rest of the layout review, real login, payments, the App Store, Solicitor
  and Engineer balance, and the Founder's gap between cities. See
  `WORKING_PLAN.md`.

- **`main`** has the codebase review, `WORKING_PLAN.md`, and the Politician
  fix where you only climb a rung by winning an election
  ([PR 3](https://github.com/khoshnoodfarporiya-debug/earn-your-skyline/pull/3), merged).
- **[PR 4](https://github.com/khoshnoodfarporiya-debug/earn-your-skyline/pull/4)**
  (merged) makes elections losable:
  - a 10-point ceiling on campaign lifts above the lean
  - a casework record cap of 4
  - 5 points of "time for a change" per election won
  - steeper bars per rung
  - a ±8-point polling-day mood swing

  Even seats now win 75–88% of runs, Milan 95–98%, Lagos 8–13%.
- **[PR 5](https://github.com/khoshnoodfarporiya-debug/earn-your-skyline/pull/5)**
  (merged) added this file and [`VISUALS.md`](VISUALS.md).
- **The Chef rebalance** (branch `balance/chef-rebalance`, not merged yet). See
  the session log for the full investigation. In short:
  - **Trade credit.** Suppliers deliver on account down to `creditLine`
    (`TRADE_CREDIT` = 4,000 Lyon money, scaled per city). Past that line, the
    covered market still sells plain crates, but only enough for the chef to
    cook alone.
  - **Unpaid payroll.** A week that ends past the credit line loses the last
    cook hired.
  - **Salaries cut 30%** in `KITCHEN_ROLES`.
  - **Mumbai food** 0.52 → 0.46.
  - **The harness's Chef bots** use local-money thresholds.
  - **Every balance contract in the suite now holds**, so CI `balance` should be
    green.

### Balance snapshot

| Career | Bots reach the objective | Note |
| --- | --- | --- |
| Chef (plain) | 0% | The control: never repays its loan by design. Cash stays positive. Net worth is negative only by the unpaid loan in four cities |
| Chef (ambitious) | 0% full goal; **27–48%** of it by week 120 | After the rebalance; 0 weeks overdrawn in every city |
| Solicitor | 0% | 12–28% progress |
| Founder | Berlin 100%, elsewhere 0% | Unexplained gap between cities |
| Politician | 75–98%, Lagos about 10% | After PR 4 |
| Architect (decisive) | 15–100% | The healthiest |
| Engineer | 0% | 40–76% progress |

### What to pick up next

In priority order (details in [`WORKING_PLAN.md`](WORKING_PLAN.md)):
1. Play the Chef opening on a real phone with a new player. Watch whether they understand the stock order, rest and operating result without help. Record where they hesitate.
2. Apply what that test teaches to the Physician’s opening.
3. Investigate the Founder bot’s Berlin advantage using the same seeds and horizon across cities.
4. Play the new Chef and Life screens on an iPhone. Check the picture crops and audio together.
5. Human playtests: one full run per career, with notes. For the Chef, watch
   whether a human who moves up from the stall early finds it too easy.

---

## 7. How to hand off

At the end of a session, add an entry below with:
- the date and which assistant you are
- the branch you worked on, and any PR
- what changed, in plain words
- what you verified, and what you didn't
- what is left, and anything the next assistant must not undo

Keep entries short. Newest at the bottom. Move finished to-do items in
`WORKING_PLAN.md` rather than repeating them here.

---

## Session log

### 23 Nov 2026 — Claude (Claude Code)
- Cloned the repository and wrote a review: about 7.5/10. Strong engineering
  and design; the weak spots were balance, depth and readiness to ship.
- Created `docs/WORKING_PLAN.md`.
- Traced the Politician's "33% wall": being selected gave you the office
  instantly, and selections chained.
- Fixed it so office comes only from winning, one rung per election.
- Merged as PR 3.

### 23–25 Nov 2026 — Claude (Claude Code)
- Made Politician elections losable (PR 4, merged). Measured first: positions
  plus the record beat every bar by 9–25 points, and nothing on polling day was
  random.
- Added 5 engine checks. The type check, lint, 2,078 checks and the build pass.
- CI `verify` (including the browser suite) passes.
- **Open:** positions still stack for free. All five best-weighted stances are
  worth about +17 points against the bots' +9. Watch for it in playtests.

### 25 Nov 2026 — Claude (Claude Code)
- Wrote this file and `docs/VISUALS.md`, which holds image prompts for an image
  model.
- Linked this file from `AGENTS.md` so other assistants find it automatically.
- Found that the victory screen uses the Physician's hospital art for every
  career. Images for the fix are prompt batch 1. The code change, choosing
  the image by career in `components/Outcome.tsx`, isn't done yet.

### 25 Nov 2026 — Claude (Claude Code): the Chef rebalance
Branch `balance/chef-rebalance`.

**How it was measured.** Two scratch scripts ran the harness's own Chef bots and
totalled every ledger line, command and event by category, then printed one run
week by week. To make that possible, `playChef` and `playAmbitiousChef` are now
exported from `scripts/cities.ts`.

**What was wrong (four separate things):**

1. **A dead end with no way out.** `buyProduce` refused any crate the account
   couldn't pay in cash. Once wages pushed a kitchen below the price of one
   crate, it served nobody, earned nothing and stayed there while rent and
   salaries kept going out.
   - Ambitious Paris, seed 0: 40 weeks of zero covers, ending at −$198k.
   - Mumbai: 70–94 weeks overdrawn in some seeds.

   That contradicts the README's own rule that a run has no forced ending.
2. **Labour cost too much.**
   - Wages took about 52% of covers revenue (Lyon, ambitious), against roughly
     30–35% in real kitchens.
   - A chef de partie cost about $16 per cover they added, food about $9, and a
     stall cover sold for $17–27.
   - So every staffing level at the stall roughly broke even, and the business
     only grew on pop-up ventures.
3. **Mumbai's food was mispriced.** Its produce index was 0.52 against spend of
   0.45, the only city where food cost noticeably more than its covers were worth
   (every other city is within 2.5% or cheaper). A Mumbai stall cleared about $74
   a week.
4. **A harness bug.** Both bots used fixed dollar thresholds:
   - $25k before hiring
   - $60k before the cold room
   - $90k before the cellar
   - $2.5k as a floor on food buying

   Everything else in this career is in local money, so Mumbai waited 47 weeks to
   make its first hire, and the plain bot never hired there at all.

**What changed:**

- `lib/game/careers/kitchen.ts`:
  - `TRADE_CREDIT` and `creditLine(k)`
  - `soloCovers` split out of `brigadeCovers`, with no behaviour change
  - every `KITCHEN_ROLES` salary cut by 30% (partie 1,280 → 900, and so on). Hire
    fees are unchanged, and saved staff keep their saved pay
  - Mumbai produce 0.52 → 0.46
- `lib/game/careers/chef.ts`:
  - `buyProduce` and `buyIngredient` deliver on account down to the credit line
  - past the line, the covered market still sells `basic` crates while the
    larder holds fewer than `soloCovers`
  - in `resolveWeek`, a week that settles past the credit line loses the most
    recent hire, logs it, and drops the rest of the brigade's morale by 8
- `scripts/cities.ts`: the Chef bots' fixed sums are now `localOf(kitchen(s), …)`.
  No other bot logic changed.
- `scripts/commands.ts`: one check rewritten for credit ("cannot afford" now means
  "past the line"), plus 6 new checks:
  - a short squeeze still buys food
  - a broke kitchen can cook alone, and not a crate more
  - payroll past the line loses the last hire
  - no city prices food above what its covers are worth

**Experiments that didn't work** (so nobody retries them blind):
- **Raising cook productivity** (×1.25, ×1.5 covers per role) helped Milan and
  Madrid but sank Lyon (6% → 2%) and London (−$90k), even after the credit fix.
- **Moving the payroll line** to 0 or to half the credit line changed almost
  nothing.
- **Wage levels tried:** ×0.8 still let London and New York spiral (44–52 weeks
  overdrawn). ×0.6 and ×0.65 work but are more generous than needed. ×0.7 is
  the smallest cut that clears the contracts.

**Results at 40 seeds** (ambitious bot, share of the goal at week 120, before →
after):

| City | Before | After |
| --- | --- | --- |
| Lyon | 6% | 42% |
| Milan | 18% | 48% |
| Madrid | 12% | 44% |
| Paris | 0%, 27–32 weeks overdrawn | 40% |
| London | 0% | 28% |
| New York | 0%, 15 weeks overdrawn | 28% |
| Mumbai | 4%, 36 weeks overdrawn | 27% |

Every city now has 0 median weeks overdrawn. Nobody reaches the full goal in 120
weeks; the career runs to 156. `npx tsx scripts/cities.ts 12` (what CI runs):
**all balance contracts hold for every career.**

**Verified:** type check, lint, 2,083 engine checks, build, and the full balance
suite. All 48 Chef browser tests pass (`npx playwright test -g chef`, mobile and
desktop).

**Left open** (in `WORKING_PLAN.md`):
- Chef burnout sits at 98 on any normal week. It only costs one block, so the
  meter is meaningless rather than harmful.
- The bots cap the brigade at 3 and move up late, so a human may find the Chef
  easier than these numbers say.
- The "plain kitchen ends below zero" item was a misreading: that bot is the
  control and never repays its loan by design.

### 25 Nov 2026 — Claude (Claude Code): layout review
Branch `docs/layout-review`. Documentation only; no code changed.

- **How it was measured.** A scratch Playwright script, kept outside the repo,
  opened every destination and tab of four careers at 375px and 1280px. For each
  screen it recorded the page height, the number of controls and words, and any
  horizontal overflow, and saved screenshots. The Physician used the `midrun`
  fixture; the others were new runs.
- **Findings and the ranked suggestions** are in `WORKING_PLAN.md`, section 5.
  The headline numbers:
  - The Physician's Build screen is 16 screens long on a phone.
  - The week planner takes about 1,700px on a phone.
  - On desktop, the Week screen's commit button sits about 2,330px down, with
    nothing pinned.
  - Every career's Week hero shows the Physician's doctor picture.
- **Built first: the compact week planner** (owner's choice). See WORKING_PLAN section 5.
  - Each action is now one row, with tap-to-expand details and a "Show details"
    switch kept per browser.
  - The planner is 54% shorter on a phone and 45% shorter on desktop.
  - Type check, lint, engine checks and the build pass, and all 404 browser
    tests pass (mobile and desktop, 8.2 minutes).
  - The other suggestions are still open.
- **Artwork:** the owner has an image model (ChatGPT) producing the images from
  `docs/VISUALS.md`. When they land, follow that file's "For the coding AI"
  steps. The victory-screen fix waits on batch 1.

### 26 Nov 2026 — Codex: artwork masters

The checkout moved from `docs/layout-review` to `layout/pin-week-commit` during artwork generation.

- Generated the 24 scene, banner and event PNGs from `VISUALS.md`, using the
  existing game artwork as style references. Saved the masters in
  `art-source/visuals/milestones/`, `careers/` and `events/`.
- Verified all 24 files at 1536×1024 and reviewed the centre crops at 21:9
  for milestones and events and 3:1 for the two screen banners.
- The art still needs WebP conversion and game wiring. Browser checks belong
  to that step. Decide where career-goal celebrations should show before
  applying the victory artwork to the current retirement screen.

### 26 Nov 2026 — Claude (Claude Code): pinned desktop commit
Branch `layout/pin-week-commit`. This is the second item from the layout review.

- On desktop, the Week screen's commit card now leads a pinned right column.
  The button stays on screen everywhere instead of sitting about 2,330px down.
- The details are in `WORKING_PLAN.md` section 5.
- Type check, lint and the build pass.
- The full browser suite was still running when this was committed. Its result
  is recorded in a later entry.

### 26 Nov 2026 — Claude (Claude Code): artwork wired in
Branch `art/newer-career-scenes`, built on top of `layout/pin-week-commit`.
Merge the pinned-commit work first.

- **Reviewed Codex's 24 masters** against the rejection checklist. All pass:
  no lettering, subjects inside the cropped strip, and a match with the house
  style.
- **Converted all 24 to WebP and wired 18 of them:**
  - 16 event pictures: every Founder, Politician, Architect and Engineer event
    now opens with one
  - 2 screen banners: the Politician's postbag and the Founder's product
  - A new engine check keeps that coverage. Details are in `WORKING_PLAN.md`,
    section 6.
- **The six victory scenes are converted but not shown yet.** As Codex found,
  the game's only "won" outcome is retirement (`retire()` in
  `lib/game/retirement.ts`). The end screen shows "Milestone reached" and
  the Physician's hospital picture for every retirement, whether or not the
  career goal was met. Where the victory pictures should go is the owner's
  decision.
- **Verified:** type check, lint, 2,084 engine checks and the build pass. All
  404 browser tests pass on this work by itself.
- **Pinned-commit branch:** its own suite run was cut short at 184 of 404
  (every phone test, no failures) when I switched branches. The working tree
  is what the tests serve, so **don't switch branches while the browser suite
  is running.** CI's `verify` covers the combined branch.

### 26 Nov 2026 — Claude (Claude Code): victory scenes, only for a met goal
Same branch (`art/newer-career-scenes`). The owner chose to show the victory
picture only when the career goal was reached.

- `careerGoalMet` (`lib/game/retirement.ts`) decides it: the goal bar at 100%,
  plus a cleared loan where the goal card asks for one. Use it anywhere else
  the game needs to know whether a run succeeded. Don't read
  `outcome.kind === "won"` for that, because "won" only means the player retired.
- The end screen shows each career's own scene for a met goal, and the plain
  "You retired" header otherwise.
- Verified: type check, lint, the engine checks (5 new) and the build pass.
  Both paths were checked in the browser on Physician saves. All 404 browser
  tests pass on the combined branch (pinned commit + art + victory), 7.1
  minutes.
- Not checked in the browser: the other six careers' scenes on the end screen.
  No saved game has one of those careers with its goal met. The engine checks
  confirm the registry.

### 26 Nov 2026 — Claude (Claude Code): beta and phone direction
The owner set a new direction:
- phone-only, iPhone first and Android later
- developed as a **beta** until it ships
- a cookie/privacy policy
- login
- paid careers
- a reliable social feed of bots

The suggested order and the platform rules that constrain it are in
`WORKING_PLAN.md` section 7. The key constraints:
- An iOS app must sell career unlocks through Apple In-App Purchase.
- Offering any social login requires Sign in with Apple.
- An app with accounts must offer account deletion inside the app.

Nothing is built yet; the owner chooses where to start.

### 26 Nov 2026 — Claude (Claude Code): beta setup and iPhone install
Branch `feature/iphone-install`, off the new local `beta` branch. `beta` holds
all the unmerged work so far. **New branch convention:** feature work goes on
`feature/<name>` and merges into `beta`; `main` is what ships.

- **Installable on iPhone:**
  - `app/manifest.ts`
  - `app/apple-icon.png`
  - `public/icons/`, made by `npm run build:art`
  - `appleWebApp` and `viewport` settings in `app/layout.tsx`
  - safe-area padding in `app/globals.css` and `StatusStrip`
- **The beta itself:**
  - `lib/version.ts` (`APP_VERSION` and `CHANGELOG`). Add a changelog entry
    for every update a player can notice.
  - `lib/flags.ts` (feature flags, all off)
  - `components/BetaBadge.tsx` (badge plus "What's new")
- **Engine checks:** the version matches `package.json`, the changelog leads
  with the current version, every flag is off, and only the three icon PNGs
  are allowed in `public/`.
- **Verified:**
  - type check, lint, engine checks and the build pass
  - at iPhone 13 size in Chromium, every install tag is present, the manifest
    and icons load, the dialog works, and nothing overflows
- **Open:**
  - feedback destination (the owner's choice)
  - WebKit (Safari engine) testing, which needs a download
  - a real-iPhone check
  - the offline service worker
  - centring the phone layout on desktop
- **A lesson from the first browser run:** 2 tests failed, because the closed
  "What's new" dialog still had its text in the page. One changelog line said
  kitchens can now "recover", which matched a test looking for a setback's
  recovery routes. The fix: the dialog's content only exists while it is open.
  **Don't leave hidden text in the page for anything closed.**

### 26 Nov 2026 — Claude (Claude Code): design and logo direction (proposal)
The owner wants a better design and a new, more authentic logo. My honest read
of both, and the suggested process (brief, then logo, then design system, then
one prototype screen, then rollout), is in `WORKING_PLAN.md` section 8. Nothing
is built yet.
- **The beta work passes the full browser suite after the fix: 404 of 404.**

### 26 Nov 2026 — Claude (Claude Code): brand brief drafted
Wrote `docs/BRAND.md`, a draft one-page brief for the redesign and the new
logo.
- **The idea:** "your one lit window in the city, paid for floor by floor".
- **Three feeling words:** earned, late-night, honest.
- **What it must not be:** a finance dashboard, a casino, stock success
  imagery, an esports sticker or anything childish.
- **The look:** warm lamplight as the primary colour, plus a quiet accent per
  career.
- **The logo:** what it has to do, and three directions, led by "the lit
  window".

Items marked **[owner?]** are guesses waiting for the owner's answers (section
9). Nothing is designed yet; the logo work starts once the brief is agreed.

### 26 Nov 2026 — Claude (Claude Code): lit-window logo concepts
Branch `feature/logo-lit-window`, off `feature/iphone-install`. The owner chose
the "lit window" direction from `BRAND.md`.

- **Drawn directly as SVG**, not with an image model, so the chosen mark is
  already clean vector. The script is
  `art-source/branding/concepts/draw-lit-window.mjs`. Re-run it with Node,
  passing the output folder and the sheet folder.
- **Round 1 was discarded.** Navy towers on a navy ground disappeared, and the
  window vanished at 32px.
- **Round 2** uses black silhouettes against a dusk sky, a larger window with
  a lamp glow, and towers that fill the icon:
  - A2: one tower
  - B2: a stepped art-deco skyscraper with a mast
  - C2: three towers, only the near one lit
  - E: B2 set off-centre against a far tower
- **Tested:** each was rendered at 256, as a 180px iPhone icon, and at 64, 32
  and 16px, on dark and light. The window reads down to 32px; at 16px it is
  a warm dot. The sheet is `lit-window-round-2-sheet.png`.
- **Next:** the owner picks one. Then refine it (proportions, optional
  window mullions at large sizes), design the wordmark lockup, and swap the
  icons in `build:art`.

### 26 Nov 2026 — Claude (Claude Code): the new logo is in
Same branch (`feature/logo-lit-window`). The owner picked concept E: the
off-centre art-deco tower at dusk with one lit window.

- **The master is `art-source/branding/lit-window-mark.svg`.** It is concept
  E refined: a slimmer mast, a ledge at each setback, a window with a cross
  bar, a warm horizon, and dim windows on the far tower. Edit this one file
  to change the logo.
- **`build:art` renders every icon from it**, at each size from vector:
  - the tab icon (`app/icon.png`) and the iPhone icon (`app/apple-icon.png`)
  - the manifest icons (`public/icons/`)
  - the in-app marks (`logo-mark-64/128/256.webp`)
  - the 1200×630 link-preview card, the dusk scene with no baked-in text
- **The old raster lockup is gone.** `logo-lockup*.webp` was deleted from
  `public/`. Its master PNG stays in `art-source/branding/` as history, and
  the engine check now points at the SVG master.
- **The title is real text now:** "Earn Your / Skyline" in the display face,
  with Skyline in lamplight gold, beside the mark (`BrandLockup`). It's on
  the sign-in and career screens, and it is the page's `<h1>`.
- **Verified** at iPhone 13 size: both screens look right, there is no
  overflow and no console errors. Type check, lint, engine checks and the
  build pass, and all 404 browser tests pass (7.4 minutes).
- **Still on the old palette:** the teal buttons and accents remain. That
  is step 3 of the design refresh (`WORKING_PLAN.md` section 8).

### 26 Nov 2026 — Claude (Claude Code): beta pushed
- `beta` was fast-forwarded to `feature/logo-lit-window` and pushed. That's 8
  commits beyond `main`: the pinned commit button, the artwork, the victory
  scenes, the beta and iPhone install, the brand brief and the new logo.
- **The beta link** always serves the latest `beta`:
  https://earn-your-skyline-git-beta-khoshnoodfarporiya-debugs-projects.vercel.app
- **Workflow from here:**
  - feature work on `feature/<name>`
  - merge into `beta`, then push, and Vercel redeploys the link
  - merge `beta` into `main` only when the owner ships
- **On an iPhone:** open the link in Safari, then Share → Add to Home Screen.
  If Vercel's deployment protection is on, the link asks for a Vercel login
  first.

### 26 Nov 2026 — Claude (Claude Code): lamplight palette
Branch `feature/lamplight-palette`, off `beta`. The owner asked to change the
colours, following `BRAND.md`.

- **The medical teal is gone.** The default accent is lamplight amber, the
  colour of the logo's lit window. Each career's neon accent became a quiet
  one that sits with the dusk art. The full list and contrast figures are in
  `WORKING_PLAN.md` section 8, step 3.
- **Where to change colours:** the `--accent` variables in
  `app/globals.css`. Don't add hex colours to components. Use
  `text-clinical`, `bg-clinical` and the rest, or `rgb(var(--accent))`, and
  put SVG colours in `style`.
- **Also changed:**
  - `on-accent` ink is now `#14110C`
  - the page's top glow is warm
  - the error pages use lamplight
  - the changelog notes the new colours
- **Verified:**
  - type check, lint and engine checks pass
  - all seven careers screenshotted at iPhone size, with no console errors
  - the build passes and all 404 browser tests pass (7.7 minutes)

### 26 Nov 2026 — Claude (Claude Code): README screenshots and portfolio photos
- **README:** a header with the lit-window mark and tagline, plus a
  Screenshots section near the top. It has four phone shots (title, a Chef's
  week, the Politician's postbag, an event with its picture) and one desktop
  shot (the Founder's week with the pinned commit). The images are in
  `docs/screenshots/`, as WebP under 90KB each. **GitHub's front page shows
  `main`'s README,** so they appear there only once `beta` is merged into
  `main`.
- **Portfolio (`../khoshwork-portfolio`):**
  - [PR 36](https://github.com/khoshnoodfarporiya-debug/khoshwork-portfolio/pull/36)
    re-captures the Earn Your Skyline case study from the beta and adds two
    phone shots
  - captions are updated in English and French
  - placeholders are regenerated
  - typecheck, lint and tests pass
  - not merged, because merging publishes the live portfolio
- **A trick for the portfolio's capture script:** its own Playwright has no
  browser on this machine. Copy the script into this repo and run it with
  this repo's Playwright, from inside the portfolio folder:
  `node ../earn-your-skyline/cap.tmp.mjs earn-your-skyline`.
- **A bug spotted (pre-existing, not fixed):** in the end-of-week pop-up
  (`WeekReview`), the sticky "WEEK N CLOSED" header overlaps the content
  scrolling under it. It is added to `WORKING_PLAN.md`.
- **Portfolio PR 36 merged** (owner's go-ahead) as `1c8a4ae` on the
  portfolio's `master`. Vercel's production deploy was still running at the
  time; check it finished. The previous live site stays up if the build
  fails.

### 26 Nov 2026 — Claude (Claude Code): two bug fixes
Branch `feature/week-banner-and-review-header`, in this repo. Both bugs were in
the game, not the portfolio or the owner's other repos.

- **Doctor picture on every career's Week screen:** `OverviewHero` always used
  the Physician's `sectionVisual("overview")`. It now uses each career's cover
  art (`careerVisual(career.id)`); the Physician keeps its overview picture.
  Checked on the Chef, Politician and Engineer.
- **The end-of-week pop-up's header overlapped content:** the sticky
  `.form-head` had a near-transparent gradient as its background. A new
  `.form-head.sticky` rule in `app/globals.css` gives it a solid background
  (`#122137`). That also fixes the same pattern in `RetirementDialog` and the
  glossary.
- **Follow-up:** the portfolio's `week-desktop.webp` (merged in portfolio PR
  36) still shows the old doctor banner on the Chef's week. Re-capture it once
  this is on `beta`.
- **Verified:** type check, lint and engine checks pass, and both fixes were
  checked in the browser at iPhone size. The full browser suite result is
  recorded below.

### 26 Nov 2026 — Claude (Claude Code): release to main, license, README
- **The owner chose "all rights reserved".** `LICENSE` is a proprietary
  notice: the code is readable but not reusable; forking to propose changes
  is allowed; there is no warranty. `package.json` has
  `"license": "UNLICENSED"`. The copyright line names the repo owner's GitHub
  account, not a legal name; the owner can change it.
- **README:**
  - new "How it works", "Getting started", "Project layout",
    "Documentation" and "License" sections near the top
  - the accent description updated to lamplight
  - "Honest gaps" updated: the art is complete for the catalogue, plus the
    beta's limits and the current balance gaps
- **Stale docs fixed:** `docs/artwork-shot-list.md` is marked complete, and the
  `WORKING_PLAN.md` status table now shows 2,092 checks, 404 browser tests
  and every balance contract holding.
- **Branches tidied:** every merged branch was deleted on GitHub after
  confirming each is inside `main`.

### 26 Nov 2026 — Claude (Claude Code): type and buttons
Branch `feature/type-and-buttons`, off `beta`. The owner asked to continue the
redesign with fonts, components and buttons, made clearer, with beauty a
priority. The owner offered Blender; it wasn't needed, because this is all
interface work in code.

- **Type:**
  - Fraunces for headings, Inter for body text
  - numbers in Inter's tabular figures instead of monospace
  - see `app/layout.tsx` and the typography block in `app/globals.css`
- **Buttons:** one system, `.btn` plus `-primary`, `-secondary` and `-quiet`,
  at `-lg`, default and `-sm` sizes. It is applied to the most-pressed
  buttons (`WORKING_PLAN.md` section 8, step 3, has the list). The planner
  steppers are now 44px. **Use `.btn-*` for every new button.**
- **Overflow found and fixed:** at 375px, the game header with the full BETA
  badge pushed the phone button 5–8px off the screen on every Physician and
  Politician screen. The badge added in the beta caused it, so it is likely
  also in the release on `main`. `BetaBadge compact` shows just "Beta" on
  phones. A survey of all 92 screens now finds no overflow.
- **Verified:**
  - type check, lint, engine checks and the build pass
  - before and after screenshots compared
  - all 404 browser tests pass (6.9 minutes)

### 26 Nov 2026 — Claude (Claude Code): buttons, tabs and choices

Branch `feature/components`, merged into `beta` and pushed. The owner asked
to carry on the redesign and make the game easier to understand.

- **Three shapes, three meanings** (`app/globals.css`, `@layer components`).
  Before, all three were the same bordered box:
  - `.btn` (rounded rectangle) does something
  - `.choice` (pill, `.is-on` when picked) picks one of a set
  - `.tab` in a `.tab-row` (underlined word) shows another screen
- **60 more buttons** in 21 files moved to `.btn`, by exact class string
  (each was checked to be a `<button>`). New size `.btn-xs` (32px) for
  inline choices in dense rows, such as the Architect's brief and palette.
- **Tabs:** the section tabs under every destination and the glossary tabs.
  **Choices:** post picker, "Mine only", the Founder's roadmap stance, the
  Chef's service nights.
- **Purchase cards:** chips slightly rounder and bolder; "Owned" is a lit
  stamp with a tick.
- **Still to do:** about 110 one-off buttons (whole-card rows, map pins,
  icon and text buttons; each needs a look), the Life category tabs,
  spacing, the status strip. `WORKING_PLAN.md` section 8, step 3.
- **Verified:**
  - type check and lint pass
  - a survey of 124 screens (all seven careers, phone and desktop) finds
    no horizontal overflow; phone screenshots checked by eye
  - engine checks pass, and all 404 browser tests pass (7.5 minutes)
- **Slip, fixed:** this was staged with `git -c core.autocrlf=false add` for
  every file, which stored 30 LF files as CRLF (a 12,000-line diff). Two
  follow-up commits put them back. **Only the files git already stores as
  CRLF (`scripts/commands.ts`, `lib/game/careers/chef.ts`) need that flag;
  stage everything else with a plain `git add`,** and check
  `git diff --cached --stat` before committing.

### 26 Nov 2026 — Claude (Claude Code): buttons and tabs, second pass

Branch `feature/components-2`, merged into `beta` and pushed. The owner said
to carry on.

- **45 more buttons**, picked by hand from a list of every button not yet
  on the shared classes: 41 plain actions to `.btn`, 3 toggles to
  `.choice` (target a bloc, assign staff to a contract, compare a market).
- **Life category tabs** are now `.tab` with their icons, like the section
  and glossary tabs.
- **Status strip:** "Time left" shows the week as dots, lit for each free
  block.
- **131 of 196 buttons** use the shared classes. The ~65 left keep their own
  shape on purpose (whole-card rows, map pins, header icon buttons, the
  bottom nav, the plan stepper, text links). `WORKING_PLAN.md` section 8,
  step 3 lists them. Spacing is the one open item there.
- **Verified:**
  - a survey of 124 screens (all seven careers, phone and desktop) finds
    no horizontal overflow; changed screens checked by eye, and the Week
    and Life screens in the browser at iPhone size
  - type check, lint and engine checks pass, and all 404 browser tests
    pass (7.5 minutes)
- Staged with a plain `git add` (see the line-ending note above).

### 26 Nov 2026 — Claude (Claude Code): spacing

Branch `feature/spacing`, merged into `beta` and pushed. The owner chose the
spacing pass, the last open item in the design system.

- **One gap between panels:** `.stack` in `app/globals.css`, 20px on a
  phone and 24px from desktop. It was 16px on Physician screens, 20px on
  the Week and 24px in the other six careers. 50 screen wrappers in 33
  files now use it. New screens should too.
- **Phone margin 16px** (was 12px), matching the pinned commit bar and
  week-plan bar.
- Padding inside panels was already consistent, so it was left alone.
- **Verified:**
  - a survey of 124 screens (all seven careers, phone and desktop) finds
    no horizontal overflow; phone screens compared by eye
  - type check, lint and engine checks pass, and all 404 browser tests
    pass (7.5 minutes)

### 26 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.2

The owner said "Release to main".

- **Version 0.9.0-beta.2** in `lib/version.ts`, `package.json` and
  `package-lock.json`. beta.1 had already shipped, so the redesign lines
  moved out of its "What's new" entry into a new one, written for players:
  lettering and buttons, controls that look like what they do, the time
  dots, calmer spacing, and the phone button no longer slipping off a small
  iPhone.
- **README:** the type section named the old fonts (Saira, Barlow, Plex
  Mono); it now describes Fraunces and Inter, the three control shapes and
  `.stack`. The beta badge says v0.9.0-beta.2.
- Released by a pull request from `beta` into `main`, as with beta.1.
  The owner said "Merge it" once CI was green.
- **[PR 9](https://github.com/khoshnoodfarporiya-debug/earn-your-skyline/pull/9)**
  merged 26 Nov 2026 with a merge commit (`c1f0c37`), after all four checks
  passed: `verify`, `balance`, Vercel and Vercel Preview Comments. Local
  `main` and `beta` were then brought level with it. Auto-merge was tried
  first and blocked by the app's permission check, so the merge waited for
  the owner's word.
- Production (earn-your-skyline.vercel.app) rebuilds from `main`; this note
  is on `beta` and reaches `main` with the next release.

### 26 Nov 2026 — Claude (Claude Code): iPhone Week prototype

The owner said "start" after the release: the next step in
`WORKING_PLAN.md` section 8 is step 4, prototype the iPhone Week screen and
agree it before touching code.

- **Canvas:** "Skyline iPhone Week",
  https://claude.ai/artifact/5YjF1qPsLMN98GToyLBdZZ (private to the owner
  until they share it). One clickable 390×844 phone with its own scrolling,
  plus a note listing every change and how to try it.
- **Built from the real screen:** Physician, week 2 of the owner's save in
  the local game; the eight actions, the alert, the next step, the forecast
  labels and the folded text are the game's own words. The forecast moves
  as you plan, using effect values the game shows where it shows them and
  plain guesses elsewhere; the canvas says the figures are illustrative.
- **What it proposes** is listed in `WORKING_PLAN.md` section 8, step 4.
- **No game code changed.** Step 5 (building it) waits for the owner's
  go-ahead or changes.

### 26 Nov 2026 — Claude (Claude Code): the phone's news repeated itself

Branch `fix/news-repeats`, off `beta`, in its own worktree (another session
was building the Week screen in the main checkout). The owner said "merge
it": `beta` was fast-forwarded to it locally, without a checkout, and then
pushed on the owner's word ("Push beta").

- **The bug:** a Chef save at week 8 showed The Pass's "half the city's
  kitchens are a sous chef short" at weeks 4, 5 and 6, and each body was the
  headline again.
- **Why:** `generateChefWeek` drew a filler story blind from three each week
  (45%), so a rerun the next week was likely. Its headline was the body cut
  at 60 characters. The four voice-pack phones (Founder, Politician,
  Architect, Engineer) drew blind from three too, and the Physician's rival
  and regulator items could run week after week. The Solicitor's news only
  reports real events, so it had no filler to fix.
- **The fix:** `lib/game/phone/freshNews.ts`, used by all three phones. A
  filler story is skipped while it ran in the last 10 weeks or is still the
  newest item; if every story is skipped, that week has no filler. It reads
  the phone's own news list, so there's no new save field, and each phone
  stream draws the same numbers as before, so nothing else in the week moves.
  The Chef's stories are now headline-plus-body pairs, six trade stories and
  two for a famous kitchen.
- **Left alone on purpose:** stories about real events (critic reviews,
  rival moves, verdicts, outbreaks) can come back when the event does. The
  Physician's world news (`lib/game/news.ts`) can re-run its two
  always-available stories, but each applies a real effect, so changing it
  would move balance. Noted in `WORKING_PLAN.md` section 1b.
- **Engine checks:** 9 new (2,101 in all). A 156-week Chef run on three seeds
  (one kept famous for the food pages) never shows a headline twice in a row
  or a filler story twice within 10 weeks, and no body repeats its headline.
  Every other career, two seeds by 120 weeks, holds the same rule. With the
  old phone code put back, the Chef check fails ("Where to eat after
  midnight in Lyon" at weeks 1 and 3).
- **Verified:** type check, lint and `npm run check` pass, and the phone,
  news and Chef browser tests pass (`npx playwright test -g
  "phone|news|chef|Chef"`, 65 tests, mobile and desktop, 1.8 minutes).
  Not run: the full browser suite and the build.
- **A trap for worktrees:** Turbopack won't start with `node_modules` as a
  junction to another folder ("Symlink … points out of the filesystem
  root"). Copy `node_modules` into the worktree instead. Port 3500 was taken
  by the main checkout's server, so the browser tests ran on 3510 through a
  temporary, uncommitted Playwright config.
- **Left:** the next release's "What's new" line (the version bump is the
  release's), and the Physician world-news question above.

### 26 Nov 2026 — Claude (Claude Code): the Week screen, built

Branch `feature/week-screen`, merged into `beta` and pushed. The owner said
"Build it" to the iPhone Week prototype.

- **What changed** is listed in `WORKING_PLAN.md` section 8, step 5. In
  short: week and city in the header, a 150px hero, a Cash/Debt/Goal strip,
  one "Needs you" card (new `NeedsYou`; `AlertStack` and `NextStep`
  deleted), folded rows (new `components/ui/Fold.tsx`), and the week as
  dots on the commit bar and the desktop commit card.
- **Result:** Physician week 2 on a 375px phone, 3,646px to 2,441px (4.5 to
  3.0 screens). The prototype promised about 2; the planner itself is
  about 870px, so shortening it is the next lever.
- **A bug the tests caught:** the header's longer line pushed the phone
  button's unread badge 4px off a 375px screen when insolvent. The header
  button now has `min-w-0` so the text truncates.
- **Tests changed, not weakened:** `readWeek` reads "Week N" from the
  header; a new `openFold` helper taps a folded row open before reading
  Observations or the case log; the alerts keep their "Needs attention"
  region. That region had gone missing in the first build, which also
  made "every guidance destination is a screen that exists" pass by
  returning early. It runs properly again.
- **Version 0.9.0-beta.3:** a "What's new" entry for the Week screen, the
  header line, and the phone-news fix from the other session, which had
  left that line to the next release. `package.json`, the lock file and
  the README badge match.
- Merged `origin/beta` (the news fix) into the branch before the final
  run, so the suite tested both together.
- **Verified** on the merged code: type check, lint and engine checks
  pass, and all 404 browser tests pass. In the browser: the Week screen
  at 375px (no overflow) and at 1280px.

### 26 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.3

The owner said "Release to main", then "Check and merge" once CI had run.

- **[PR 10](https://github.com/khoshnoodfarporiya-debug/earn-your-skyline/pull/10)**
  merged 26 Nov 2026 with a merge commit (`68ca730`), after all four checks
  passed: `verify` (14 min), `balance`, Vercel and Vercel Preview Comments.
- It carries the Week screen and the Chef phone-news fix; the version was
  already 0.9.0-beta.3 on `beta`, so nothing was bumped for the release.
- Local `main` and `beta` were fast-forwarded to the merge commit. The
  production deploy of `68ca730` was building at the time of this note.
- This note is on `beta` and reaches `main` with the next release.

### 27 Nov 2026 — Claude (Claude Code): the mentors

Branch `feature/mentor-intro`, merged into `beta` and pushed. The owner
shared a design pack made in ChatGPT (outside the repo) and asked for an
opinion; after the review they chose "Mentor intro first".

- **What it is:** each career has a mentor (`lib/ui/mentors.ts`), and a
  new run's first Week opens with their three cards: the rule that binds
  the career, a first move, what to read in the first review. Skip or
  finish, and it is filed as met in the taught list (`loadTaught`), so it
  is per player and per career, not per run, and needs no save change.
  All three lines stay under "More this week" as "Advice from <name>".
- **Not a modal,** like the lessons: it sits on the Week screen with the
  plan live underneath. The week's own lesson waits until the mentor is
  done, so two teaching cards never stack.
- **The text** is the pack's, checked against the engine: every action it
  names exists, and the Chef's "schedule a service" (there is no such
  action) became "give prep enough time to supply the week's service".
- **Portraits** from the pack: masters in
  `art-source/visuals/characters/mentors/`, 256px webp (6–10 KB) in
  `public/visuals/characters/mentors/`.
- **Tests:** `beforeEach` now marks every mentor met when the taught key
  is absent, so the existing lesson tests are unchanged; a new test clears
  it and walks the Chef through all three cards, the reload and the reread.
- **Version 0.9.0-beta.4** with a "What's new" line.
- **Checked in the browser** at 375px: no overflow; the mentor label was
  shortened to "Your mentor" because it wrapped. The pane was signed in to
  the owner's own local profile with a run in progress; its storage was
  backed up, a test Chef run played, and the profile restored exactly.

### 27 Nov 2026 — Claude (Claude Code): motion and polish

Branch `feature/motion-polish`, merged into `beta` and pushed. The owner
said the buttons and layout did not feel polished or clear, asked for
motion, and for everything to sit in its right place.

- **Motion,** one vocabulary in `app/globals.css` (the "MOTION" block),
  from the design pack's numbers: press 1px/120ms; a screen you switch to
  arrives with a 180ms fade and 5px rise (`Game.tsx` re-keys a wrapper
  inside `<main>`, so focus is untouched); folded rows ease open; the
  mentor's cards swap; the plan sheet and dialogs rise from below on a
  phone and lift in on desktop; the week's dots fade between lit and
  dim; and a number that changes glows once in the career's colour
  (`components/ui/Tick.tsx`: cash, debt, goal, the forecast headline and
  the stepper counts, on change only, never on arrival). Every one is off
  under "reduce motion".
- **What the survey found and what changed** (124 screens, 7 careers,
  375px and 1280px; no overflow before or after):
  - The desktop plan rail squeezed action names to one word a line
    ("Grow / the / panel"). `ActionBoard` has a `dense` form for the rail:
    no icon, the price under the name, a 36px stepper, and no second
    header repeating the blocks left.
  - Architect, Engineer, Founder and Politician showed an empty circle as
    their career icon: their icons had never been drawn. Now a pair of
    dividers, a gear, a rocket and a lectern.
  - Tab rows cut words at the screen edge ("Assig", "The f"). The row now
    fades on any side with more tabs, and scrolls the current one into
    view (`SectionNav`).
  - "Help +" read as "add". It is a disclosure, so it has a chevron.
  - The "Week plan" bar on every other screen did not look like a button.
    It now reads "Plan the week" with the week's dots and a chevron.
  - The Physician's header line was "Dr · MD · Week 4 · L…": on a phone the
    title gives way so the week and city fit.
  - The hero line for every career but the Physician ran to five figures.
    It is now the headline figure, named, plus one clause ("Worth −$5,100
    · 0 on the boards"); the cash is in the strip below.
  - Quiet buttons ("Got it", "Skip") have a faint ground so they read as
    buttons.
- **Still open:** the Physician's screens use a different header style
  from the other careers (breadcrumb and a "Worth a look" card with a
  filled button). Logged in `WORKING_PLAN.md` section 8, step 6.

### 27 Nov 2026 — Claude (Claude Code): one screen header

Branch `feature/unify-headers`, merged into `beta` and pushed. The owner
said "Unify Physician headers", the open item from the polish survey.

- **Before:** the Physician's screens opened with a "Work / Build"
  breadcrumb, a bold title, and a filled amber or red status panel with a
  filled button; five of them (Staff, Caseload, Career, Life, Growth) put
  the title inside a picture instead. The other six careers opened with a
  plain serif title and a small grey line.
- **Now, one component,** `components/nav/ScreenTitle.tsx`: the section in
  small capitals (the same kicker the Week hero uses), the serif title,
  one line of purpose. All seven careers' screens use it; the six career
  screen files call it with `sectionOf(screen, careerId).label`.
- **The Physician's status** (`ScreenHeader`) is now a card in the "Needs
  you" style: a glyph and the severity in words, the sentence, then the
  action as a secondary button and Help as a quiet one. The filled
  button on a screen is for committing the week. Still `role="status"`,
  still 44px buttons.
- **The five pictures** (`SectionBanner`) sit under the title as a
  captioned picture, like the other careers' scene banners, with the live
  figure as the caption ("1 on the payroll · $2,663/wk in fixed costs").
  The `BANNERED` set and the header's compact mode in `Game.tsx` are gone.
- Checked: the 124-screen survey (no overflow), the Staff screen in the
  browser at 375px (pictures load, 16px gap below), and the browser suite.

### 27 Nov 2026 — Claude (Claude Code): CI image wait

Branch `fix/ci-image-wait`, merged into `beta` and pushed on the owner's
"Yes, push the fix". CI's `verify` had failed on the 0.9.0-beta.4
release (PR 11), so it was not merged.

- **The failure:** four tests that scroll a full shop or department list
  ("every purchasable item shows its own artwork", "no source PNG reaches
  the browser", "all twelve departments show their own interior", "the
  twelve machines use the re-shot scenes") failed with "images below the
  fold never finished". The same four failed on `main` after the PR 10
  merge, so it was not new; they pass locally, where the image cache is
  warm. CI's is always cold.
- **The cause:** `imagesSettled` in `e2e/app.spec.ts` is documented as "it
  does not assert", but it asserted after a 10-second `expect.poll`.
- **The fix:** it polls by hand for up to 60 seconds and returns without
  throwing; the tests' own checks name any missing image. They are
  `test.slow()`, so 60 seconds fits their budget.
- Checked: the four tests on phone and desktop with the image cache
  deleted first, 8 of 8 passed.

### 27 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.4

The owner said "Release to main", then "Check and merge" once CI had run.

- **[PR 11](https://github.com/khoshnoodfarporiya-debug/earn-your-skyline/pull/11)**
  merged 27 Nov 2026 with a merge commit (`c2a498b`), after all four checks
  passed on the second CI run: `verify` (13m46s), `balance`, Vercel and
  Vercel Preview Comments.
- The first run failed four image tests on a cold cache. That was fixed
  before merging (session-log entry "CI image wait"), not merged over.
- It carries the mentors, motion and the polish fixes, and one screen
  header for every career; the version was already 0.9.0-beta.4 on `beta`.
- Local `main` and `beta` were fast-forwarded to the merge commit. The
  production deploy of `c2a498b` was building at the time of this note.
- This note is on `beta` and reaches `main` with the next release.

### 27 Nov 2026 — Claude (Claude Code): repo gaps from the project review

Branch `chore/repo-gaps`, merged into `beta` and pushed; the tags are on
`origin`. The owner shared a project review (a Claude doc, outside the repo)
and said "Fix the repo gaps".

- **Release tags.** The review said releases were tagged; none were. Each
  release merge on `main` now has an annotated tag: `v0.9.0-beta.1` (PR 8,
  `06a7d1a`), `beta.2` (PR 9, `c1f0c37`), `beta.3` (PR 10, `68ca730`),
  `beta.4` (PR 11, `c2a498b`). **From now on, tag the merge commit of
  every release** (`git tag -a v<version> <merge commit>`, then
  `git push origin v<version>`).
- **The README** was 96 KB. It is now a 9 KB front page (tour, screenshots,
  how it works, getting started, layout, docs, where it stands, licence).
  The design record, everything from "The design" down, moved whole and
  unedited to `docs/DESIGN.md`, with its two relative links fixed and a note
  that its figures date from when each section was written. Two code
  comments that cited "the README" for balance figures now cite
  `docs/DESIGN.md`.
- **The old audit** (`CLAUDE_FULL_GAME_AUDIT_AND_ROADMAP.md`, August 2026,
  naming the old `career-tycoon` path) moved to
  `docs/archive/2026-08-full-game-audit.md` with a note that it is a
  snapshot whose instructions are not current. Its P1s were not re-checked.
- **A playtest kit,** `docs/PLAYTEST.md`, for the review's biggest gap: no
  outside player yet. Set-up, a script to read, what to watch for, seven
  after-play questions and a notes sheet. The filled-in sheets stay out of
  the repository.
- Not done here: the review's other points are about Deep-Pulse-V2, a
  different repository.

### 28 Nov 2026 — Claude (Claude Code): easier to play

Branch `feature/easy-planning`, merged into `beta` and pushed. The owner
said planning a week took too many taps ("some players are just not gonna
do it"), and asked for the game to show a new player where to go instead of
writing it all down. They chose "Plan it for me" and "planning and the tour
first"; the phone and icon redesign is next.

- **Plan it for me** (`lib/ui/recommend.ts`). Four plans per career: Steady
  week, Push for money (the Politician's is "Campaign hard"), Invest in
  growth, Rest up. The weights come from the balance harness's bots, so
  Steady is a week shown to work. The recommendation: rest at burnout 65 and
  over, money when cash covers under three weeks of fixed costs, otherwise
  Steady, each with one sentence saying why. The Chef's plans never book a
  service into an empty larder; they say to buy produce instead.
- **The week arrives planned** (`Game.tsx`): the recommended plan is filled
  in once per week, on arrival. While the player has not changed it, it
  follows the run (a Chef who buys a crate gets services); once they change
  it, it is theirs. A stored `career-tycoon:autoplan:v1` of "0" turns it off.
- **The Week screen** (`components/overview/PlanPicker.tsx`) leads with the
  plan: its name, a Recommended badge, the blocks in one line, the reason,
  then the plans as one-tap choices (and Repeat last week). The steppers
  are behind "Change it yourself", remembered open or closed
  (`career-tycoon:planner-open:v1`). The phone's plan sheet uses the same card.
  The old `QuickPlan` buttons are gone; its helpers stay.
- **The first-run tour** (`components/onboarding/GuidedTour.tsx`) replaces
  the mentor's three text cards. The screen dims except one thing, with the
  mentor's portrait and one line beside it: the career's rule; your money;
  the plan; the other plans; the commit button (that step waits for the
  commit); then the career's work tab. Skip at any step, or Escape. The
  page stays live under it. Filed under the mentor's id in the taught list,
  so it runs once per career per player. Targets are `data-tour`
  attributes. The week's lesson card waits until the tour is over.
- **A bug the tour found, and it was live in 0.9.0-beta.4:** the
  screen-change animation used a transform, and in Chrome that made the
  screen's wrapper the containing block for the Week screen's fixed commit
  bar. On a phone the bar sat at the end of the page instead of the bottom
  of the screen. The screen change is now a pure fade (`.screen-in` in
  `globals.css`), and a test checks the bar is on screen.
- **Tests:** `beforeEach` seeds the autoplan off and the planner open, so
  older tests keep their empty week; new tests cover the tour, skipping it,
  the planned week and the commit bar. `dismissReview` skips the tour
  bubble, which is a dialog too. The quick-plan tests use the new plan
  names.
- **Version 0.9.0-beta.5** with three "What's new" lines.
- Checked at 375px with a headless browser, every step of the tour through a
  committed week, and the plans for all seven careers printed from the
  engine.

### 28 Nov 2026 — Claude (Claude Code): the phone and the icons

Branch `feature/phone-redesign`, merged into `beta` and pushed. The second
half of the owner's "easier to play" brief: make the phone and "all the
logos" better, "more safe" and "more detailed". The release PR for
0.9.0-beta.5 was opened first, as the owner chose.

- **The phone's home screen** (`components/phone/HomeScreen.tsx`). The phone
  opened straight into whichever app had unread items; now it opens on a
  home screen. At the top, "Waiting for you": messages (the first one
  waiting for an answer, with the sender's face), unread news, this week's
  post if it is still to make (`canPostIn` in `lib/ui/phoneAccess.ts`, the
  same rules as each composer), and for the Chef a short larder and a live
  agency shortlist. Each is one tap into its app. Under it, every app as a
  58px icon with one line on what it is for. There is no dock on the home
  screen; inside an app the dock is back and the status bar has a Home
  button. A screen that opens the phone on an app (the larder ringing the
  market) still goes straight there.
- **Accessible names stay the app's name.** The tiles and the dock name each
  button for its app alone ("Messages"), with the purpose and unread count
  as a description, so `/^messages$/` in the tests finds one button.
  The "Waiting for you" cards are named "Open Messages: 1 new message".
- **Receipts** (`Phone.tsx`). Any change to cash while the phone is open
  shows a pill over the dock for four seconds: "$896 spent · $6,600 in
  hand". It is a `role="status"` region.
- **The second tap** (`components/phone/SpendButton.tsx`). Every purchase on
  the phone (produce, an agency search, a hire, a solicitor, counsel) goes
  through it. It is one tap unless the purchase would leave less cash than
  one week of fixed costs (`weeklyBurnFor`); then the first tap turns the
  button caution-coloured with "Tap again to spend $X" and a line saying
  what would be left. It stands down after five seconds or on blur. The four
  careers with no spending apps are unaffected (no burn figure, no guard).
- **App icons** (`AppIcon.tsx`): a light falling from the top left, a shade
  towards the bottom, the mark's own shadow, and at 44px and over the mark
  is larger with a second layer of detail (the pulse is live, a reply behind
  the message, the page's fold, the leaf's vein, the toque's pleats, the
  court's flag, a tick on the register). The 30px dock keeps the plain marks.
- **An icon for every activity** (`components/Icons.tsx`). Only the
  Physician's five had one; the other thirty-odd showed a plain circle.
  Every activity of every career has its own now, all two-tone (an outline
  plus a soft wash of the same colour). A new engine check fails if a
  career gains an activity without one.
- **Career emblems on tiles** (`CareerBadge`): in the header and on the
  career cards, the emblem sits on a tile of its own colour.
- **Tests:** two new ones (the home screen; the second tap, with cash set to
  $1,000 in the save), and the portrait tests open Pulse first.
- **Version 0.9.0-beta.6** with three "What's new" lines.
- Checked at 375px with a headless browser: both phones' home screens, the
  market with a receipt, the Week boards for the Chef and the Politician,
  the header and the career cards.

### 28 Nov 2026 — Claude (Claude Code): a lighter first screen

Branch `feature/compact-landing`, merged into `beta` and pushed. The owner:
the headers on the first page are "too big", there is too much information
when choosing a career, and a player should not land, get confused and lose
the wish to play. The page has to respect the phone.

- **Career select** (`components/CareerSelect.tsx`). Before, at 375px: a 72px
  logo with a two-line name, a four-line introduction, a "New here?" box,
  then seven cards each about 800px tall with every advantage, risk and rule
  printed, and a developer's note at the bottom. The page was 6,116px tall.
  Now: one line with a small logo, the name and the Beta button; "Signed in
  as … · Not you?"; a title, "Pick a career", with one line under it ("New
  here? Start with the Chef. Tap a card to see more."); and seven short
  cards (a 16:7 cover with the name and difficulty, and a two-line tagline).
  The page is 1,750px tall.
- **Nothing was removed.** The first tap on a card opens its detail in
  place (what you start with, what can go wrong, the rule) with a "Choose
  where →" bar; the second tap goes to the start city, as before. The
  opening uses a short `.card-open` rise, off under reduced motion.
- **"OPEN" is no longer drawn** on every card (all seven are open, so it
  said nothing). It stays in the card's accessible name as screen-reader
  text, so the cards are still "Open Chef …" to assistive tech and to the
  tests. A closed career still shows "CLOSED".
- **`BrandLockup size="sm"`**: the mark at 34px and the name on one line.
  The sign-in screen keeps the larger one.
- **Sign-in screen** (`AccountGate.tsx`): a one-line subtitle, the
  paragraph under "Create your account" removed, and the honesty note
  shortened. It still says the account lives in this browser and nowhere
  else and not to reuse a real password (see the note at the top of that
  file; the tests check both).
- **Version 0.9.0-beta.7** with one "What's new" line.
- Checked with a headless browser at 375px (sign-in, career select, an
  opened card) and at 1280px. Full gates: typecheck, lint, checks and the
  Playwright suite.

### 28 Nov 2026 — Claude (Claude Code): the start-city screen

Branch `feature/city-picker`, merged into `beta` and pushed. The owner: the
map when choosing where to start is "not that detailed", "the photos are
just not in there", and it should be "more authentic", "more premium" and
more lively. Claude suggested the start-city screen first and the
Physician's outbreak map second; the owner chose that order.

- **The chosen city is the hero** (`components/StartCityPicker.tsx`): its
  photograph (`cityVisual(position)`, the 14 photos already in
  `public/visuals/cities` but never shown here), name, country, a difficulty
  pill, the one-line blurb and "What changes here". It swaps in with
  `.swap-in` on each pick.
- **The map flies to it.** The board is wrapped in a CSS zoom (x1.7, panned
  so the city is centred but no edge shows; `.city-map-zoom`, 600ms). The
  chosen city has a soft glow, a slow beacon ring (`.city-beacon`) and a
  name tag that sits outside the zoom so it stays its own size. An arc is
  drawn from the city looked at before (`route-draw`, `pathLength` 120).
  The other places twinkle out of step (`.city-twinkle`). A vignette keeps
  the eye on the middle. `MapSurface` itself is unchanged, so the
  Physician's map is untouched.
- **The list**: each city is a compact row with a 56px photo (loaded small
  and lazily, so fourteen full-size images never land at once), name,
  country, difficulty and a one-line blurb. Picking one on a phone scrolls
  the map and the hero back into view.
- **The buttons fit on a phone**: "Begin in …" and "← Careers" on one line
  (the full "Choose another career" from `sm` up). The keyboard test
  accepts either name.
- **Reduced motion**: no zoom flight, no twinkle, no beacon, no arc draw.
- **Version 0.9.0-beta.8** with one "What's new" line.
- **Outbreak map: not built, planned.** Today outbreaks do not spread
  between cities (`doctor.ts` rolls one in a random city each week), so a
  "where it is going" forecast would be invented. The plan in
  `docs/WORKING_PLAN.md` adds real spread to the simulation first.
- Checked with a headless browser at 375px and 1280px (Lyon, then Mumbai:
  zoom, arc, hero), no horizontal overflow, no console errors. Full gates.

### 28 Nov 2026 — Claude (Claude Code): outbreaks on the map

Branch `feature/outbreak-map`, merged into `beta` and pushed. The owner
wanted the Physician's map to show where an outbreak is and where it is
going, in red or similar. Claude pointed out that outbreaks did not move
between cities, so a "where it is going" would have been invented; the
owner agreed to add real spread first.

- **The rule** (`lib/game/medical/outbreaks.ts`, "WHERE IT GOES NEXT").
  `spreadForecast(m, cities)` is pure: for every running outbreak with at
  least `SPREAD_MIN_WEEKS_LEFT` (2) weeks left, every other city with
  premises gets a chance of `(0.04 + 0.025 x severity) x reach x
  contained`, where reach is 1 under 8 map units (next door), 0.45 under
  25 (the same region), 0.18 beyond (a flight), contained is x0.25, capped
  at `SPREAD_CAP` (0.3), one entry per pathogen and city (the likelier
  route wins), likeliest first. Solved pathogens go nowhere.
- **The week** (`doctor.ts`, "SPREAD"). The forecast is taken before the
  week's tick, from the state the player was looking at, so the odds on the
  map are the odds rolled. At most one new city a week, in forecast order;
  a route only counts if its source is still running after the tick. The
  new outbreak runs `spreadDuration` (three quarters of the pathogen's
  length, at least 2 weeks) and records `spreadFrom` (optional on
  `ActiveOutbreak`, checked by the save validator). The log and the
  week's ledger say "SPREAD: … Lyon → Madrid".
- **Balance.** `scripts/balance.ts` before and after, 40 runs per
  strategy: every design claim still holds; goal rates moved by at most 3
  points (18% to 15% and 40% to 38% on two strategies, the rest the same),
  inside the noise band.
- **Engine checks** ("Outbreak spread" in `scripts/commands.ts`, 14): the
  network is the cities with premises, nothing without an outbreak, never
  its own city, nearer beats farther, worse travels more, contained cuts
  it, a dying outbreak and a solved pathogen do not travel, the cap holds,
  "1 in 4" wording, it really spreads across seeds, never more than one new
  city in a week, the source is recorded.
- **The map** (`NetworkMap.tsx`). An outbreak is a red ring sized by
  severity (30px to 46px) with one slow ring pulse (`.outbreak-pulse`)
  until contained, then still and fainter. A city it could reach this week
  has a dashed amber ring; a dashed amber route flows towards it
  (`.spread-flow`), brighter the likelier, with the odds on the route
  ("1 in 11") where the route is at least 110px long on screen (Europe's
  routes are too short at the default zoom and their labels piled up; zoom
  in and they appear). Red is only where an outbreak is. The marker's
  accessible name says it in words ("at risk: Influenza surge could spread
  here from Lyon, 1 in 11 this week"; "spread from Lyon"). Clusters count
  at-risk cities too. The legend has "Could spread here this week". Data
  from `networkNodes` (`atRisk`) and the new `networkSpread` in
  `lib/ui/visuals.ts`; `routeMidpoint` in `lib/ui/worldmap.ts`.
- **The Outbreaks tab** (`OutbreakPanel.tsx`): a "Where it could go
  next" list (Lyon → Milan, the pathogen, "1 in 11"), and "spread here from
  …" on an outbreak that arrived from elsewhere.
- **Reduced motion:** no pulse, no flow; rings, dashes and odds remain.
- **Version 0.9.0-beta.9** with two "What's new" lines.
- Checked with a headless browser at 375px and 1280px on the midrun save
  with six cities and two influenza outbreaks: the map, the marker names,
  the Outbreaks tab. Full gates.

### 28 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.9

The owner said "Check and merge". PR 12 (`beta` into `main`) had its
title and description rewritten first to cover beta.5 to beta.9. CI: 4
checks passing, mergeable and clean. Merged with a merge commit,
`767bb91`. Tags pushed: `v0.9.0-beta.9` on the merge commit, and
`v0.9.0-beta.5` to `v0.9.0-beta.8` on the `beta` merge commits where each
version landed (`9486f67`, `1d930fb`, `10a9570`, `32809fb`), since those
versions reached `main` together. `main` and `beta` are both at
`767bb91`. Vercel's production deploy of `767bb91` is READY.

### 28 Nov 2026 — Claude (Claude Code): the iPhone fixes

Branch `feature/phone-fixes`, merged into `beta` and pushed. The owner
tried the game on an iPhone: it would not install, and the first-run tour
never appeared (it did on a computer).

- **The tour.** Cause: up to beta.4 the mentor was three text cards, filed
  in the taught list as `mentor:<career>`; the beta.5 tour reused that id,
  so anyone who had read the cards was marked as having taken a tour they
  never saw. The owner's phone had; the computer's browser had not. The
  tour now has its own id, `tour:<career>` (`mentorLessonId` in
  `lib/ui/mentors.ts`), so it shows once more to those players; a stale
  `mentor:` entry is read by nothing. Also new: "Show me around again" in
  the "Advice from …" fold on the Week screen (`onShowAround` on
  `Overview`, `replayTour` in `Game.tsx`). The e2e `beforeEach` now seeds
  `tour:` ids. Any screenshot script that seeded `mentor:` ids to hide the
  tour must seed `tour:` ids now.
- **Installing.** The manifest and `appleWebApp` were right; an iPhone
  simply never offers to install a website. Only Safari's Share → Add to
  Home Screen does, and not at all inside another app's browser
  (Instagram, WhatsApp, the Google app). New `components/onboarding/
  InstallHint.tsx`: on an iPhone or iPad not already running the installed
  game, a "Play it like an app" card with the three steps, or "open this in
  Safari first" inside another app. Shown on the front door (before the
  account, so progress never starts in Safari) and on the career screen;
  "Not now" closes it for good (`career-tycoon:install-hint:v1`). Decided
  after mount, so no hydration mismatch.
- **Move my progress.** An iPhone keeps the Home Screen game's storage
  apart from Safari's, so installing after playing opened an empty game.
  New `lib/game/transfer.ts`: every `career-tycoon` key, gzipped
  (`CompressionStream`; a plain fallback), base64, behind `EYS1z:`/`EYS1:`.
  Pasting checks the code (complete, this game's keys only, has players)
  and replaces this browser's keys all or nothing (put back if a write
  fails). Saves are copied raw and checked by the game's own validators
  when loaded, as the crash backup does. New `components/MoveProgress.tsx`
  (a native dialog: make and copy a code, paste one; replacing existing
  progress takes a second tap). Reached from the install card, the bottom
  of the career screen and the bottom of the front door. Nothing is sent
  anywhere; the code travels by the player's clipboard.
- **Checks.** 14 engine checks ("Move my progress" in
  `scripts/commands.ts`, which now ends in an async block). 6 browser tests:
  old-card players get the tour, the tour replays, the card on an iPhone
  and its "Not now", the in-app-browser wording, no card on a computer, and
  a run carried to a cleared browser by its code.
- **Not tested on a real iPhone.** Checked with an iPhone user agent at
  375px in a headless browser. The owner should try it on the phone: the
  card, Add to Home Screen, then Move my progress into the installed game.
- **Version 0.9.0-beta.10** with three "What's new" lines.

### 28 Nov 2026 — Codex: v2 artwork handoff
- Placed 24 v2 PNG masters in the local beta checkout and verified each copy against its source hash.
- The images were reviewed at 3:1 and 21:9 in the artwork gallery. The game build and browser checks are pending integration.
- [ARTWORK_HANDOFF.md](ARTWORK_HANDOFF.md) describes the build allow-list and existing visual lookups.

### 28 Nov 2026 — Claude (Claude Code): the v2 artwork

The owner had ChatGPT/Codex redraw 24 scenes (handoff entry above) and asked
whether they were good. Claude compared each v2 with its v1 at the in-game
crop (3:1 banners, 21:9 events and victories) and zoomed into hands, faces
and text at full size: no broken hands, no garbled text, one consistent
lighting style. 22 are better or as good; the owner agreed to use those.

- **Kept at v1:** `event-arch-planning` (the v2 architect is a tiny figure
  down a corridor; the v1 close-up reads on a phone) and `event-eng-odd`
  (the v2 21:9 crop cuts her head and the magnifier hides her face).
- **Wired in:** the 22 names added to `CAREER_ART_FILES` in
  `scripts/build-purchase-art.ts` (a listed v2 wins over its v1 and keeps
  the WebP name), `npm run build:art`: 44 WebPs changed, nothing else.
- **Crops:** every final WebP rendered at 343px (a 375px phone) at the
  game's focus. The Founder product banner moved from `center 48%` to
  `center 42%` (`lib/ui/careerSceneArt.ts`) so the standing founder's head
  stays in.
- **Words:** eight event descriptions for screen readers rewritten to
  match the new scenes (`lib/ui/visuals.ts`).
- **Opinion for next time:** the whole set is the same dark evening light.
  For mansions, homes and celebrities, ask for daylight and more variety.
- **Version 0.9.0-beta.11.** Merged into `beta` only after release PR 13
  (beta.10) was merged, so it did not join that release.

### 28 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.10

The owner said "Yes, release it", then "Check and merge". PR 13 (`beta`
into `main`): verify (15m30s), balance, and Vercel's preview all passed;
mergeable and clean. Merged with a merge commit, `8ebed69`. Tag
`v0.9.0-beta.10` pushed. `main` and `beta` synced to `8ebed69`. The v2
artwork was kept on `feature/art-v2` until then, so it did not join this
release. Vercel's production deploy of `8ebed69` is READY.

### 29 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.11

The owner cleared beta.11 to release. PR 14 (`beta` into `main`): verify
(12m34s), balance and Vercel's preview passed. Merged with a merge commit,
`b6b9c3b`; tag `v0.9.0-beta.11` pushed; `main` and `beta` synced. The
compact shop below was kept on its branch until then. Vercel's production deploy of `b6b9c3b` is READY.

### 29 Nov 2026 — Claude (Claude Code): a compact shop

Branch `feature/compact-shop`, merged into `beta` and pushed. The owner
asked for the shop to be small rows, with the picture growing and the
details showing on a tap, instead of big layouts to scroll through. Claude
measured first: at 375px the Physician's Build screen was about 13,300px
tall (16 screens), Staff about 4,100px, Life about 3,900px.

- **The row** (`components/purchase/PurchaseCard.tsx`). An 84px picture
  (96px from `sm`), the name, one line of what it does, the price and the
  weekly cost, one status line (the most urgent of: now within reach, the
  lock reason, coverage, how far short, the trade-in, in service/owned),
  then the action button and "Details". Locked and Prestige are a corner
  word. Still an `<article>` named by the item with the same button labels,
  so every existing test held. The picture opens `PurchaseDetail` (already
  a bottom sheet on a phone with the picture full width), as "Details" does.
- **The Build screen** (`components/medical/BuildPanel.tsx`). Premises,
  departments and equipment are one `PurchaseShelf` with tabs ("What to
  build"); each tab's heading keeps its capacity (`title` may now be a
  function of the tab). The technician warning stays above it. The stage
  list under the practice picture (`PracticeEvolution`) is folded behind
  "Every stage, with what it costs", since the Premises tab sells the same
  buildings at the same prices.
- **Result at 375px:** Build 13,286px to 1,619px; Life 3,881px to 2,822px.
  Staff (hiring) is unchanged at about 4,100px: that is the next piece, hiring
  by text message through an agency, agreed with the owner.
- **Bug fixed on the way:** `purchaseBlocker` said "You are $980,000 short"
  of a $980,000 penthouse with $433,846 in the bank; it now states the gap.
- **Tests:** "buying a department opens it" now taps the Departments tab.
  New: "a purchase is a compact row, and its picture opens the full view"
  (row under 200px, the picture over 300px wide in the sheet, the sheet's
  shortfall equals the row's).
- **Version 0.9.0-beta.12** with three "What's new" lines.

### 29 Nov 2026 — Claude (Claude Code): getting out of the phone

Branch `feature/phone-exit`. The owner reported that on the iPhone, inside
Messages, there was no way back to the game. Cause: on a phone the in-game
phone (`components/phone/Phone.tsx`) is a full-screen sheet, and the
installed game runs under the iPhone's status bar (`viewport-fit=cover`,
`black-translucent`). The sheet's status bar (`PhoneShell.tsx`), which holds
Home and Close, had no top inset, so both buttons sat under the clock and
the Dynamic Island, where iOS takes the taps; they were also 32px. The bar
now pads by `max(0.25rem, env(safe-area-inset-top))` and both buttons are
44px. Every other full-screen panel is a bottom sheet and was not affected.
New test: "from inside an app, Home and Close are full-size and work".
Checked in Chromium, which reports no inset, so the real proof is the
owner's iPhone. Version 0.9.0-beta.13.



### 29 Nov 2026 — Claude (Claude Code): the compact shop's tests

Release PR 15 (beta.12) failed CI: 15 tests (30 across phone and desktop)
were written for the old shop, where departments and equipment were on
screen without a tab tap. Claude's own full run before merging had shown
them failing too; the summary line was misread as a pass. Fixed on
`fix/shop-tests`: a `shelfTab` helper in `e2e/app.spec.ts` opens the Build
tab a test needs ("Clinical equipment" matched case-insensitively); the
"$x short" checks ask for a visible match, since the folded stage list holds
a hidden copy; and two real gaps in the row were fixed rather than tested
around: an item both out of reach and a trade-in now shows the money back
as well as the gap, and a department's coverage word ("Thin") is its own
text again. Full suite: 429 passed, 1 skipped, 0 failed (read from the
totals, not the last line). Lesson for every assistant: read the `failed`
total, not only the last line of Playwright's output.

### 29 Nov 2026 — Claude (Claude Code): a loading screen and the new logo

Branch `feature/loading-logo` (on top of `feature/phone-exit`; both are
0.9.0-beta.13). The owner asked for a loading screen ("when I tap on my
phone, there isn't a loading screen") and a new logo that does not look
AI-made, then chose, from Claude's questions: logo drawn by hand; the look
"premium city game" (same navy and gold, more game-like); the Solicitor as
the next career to deepen; quick wins first. Of three hand-drawn marks
(Ascent, Deco tower, Sunrise) the owner picked **Ascent**.

- **The logo.** Geometry in `lib/ui/logo.ts` (`logoRects`, `logoSvg`);
  `components/brand/LogoMark.tsx` draws it inline (sharp at any size;
  `rise` grows the towers for the loading screen); `BrandLockup` uses it
  instead of `logo-mark-256.webp`.
- **The icons.** New `npm run build:brand` (`scripts/build-brand.ts`)
  writes the master `art-source/branding/ascent-mark.svg`, `app/icon.png`,
  `app/apple-icon.png` (square: iOS rounds it), the manifest icons (the
  maskable one drawn inside the 40% safe circle), `logo-mark-64/128/256.webp`
  and `app/opengraph-image.png`. The old lit-window pipeline was removed from
  `build-purchase-art.ts`, so `build:art` can no longer bring the old mark
  back; the engine check on brand masters now looks for `ascent-mark.svg`.
  `lit-window-mark.svg` stays in `art-source/branding` as history.
- **The loading screen** (`components/brand/LoadingScreen.tsx`, styles
  `.logo-rise`, `.loading-name`, `.loading-bar` in `globals.css`, still under
  reduced motion). `app/page.tsx` renders it over the game until the profile
  and save are read; it is in the server HTML, so it is the first frame. On
  the first open of a tab it stays at least `SPLASH_MIN_MS` (1100ms, the
  length of the animation) and fades; later opens wait only for loading.
  "First open" is read once at mount: React's development double effect made
  the second run see the flag the first had just written. The screens are a
  plain function call (`screens()`), not a nested component, which would have
  remounted the game on every render. Measured: about 1.9s from tap on a
  first open in development, then the front door.
- **Test:** "the game opens on a loading screen, then the front door"
  (`e2e/account.spec.ts`).

### 29 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.12

The owner said "check and merge it". PR 15 (`beta` into `main`), after the
test fixes: verify (11m), balance and Vercel's preview passed. Merged with a
merge commit, `b4e1357`; tag `v0.9.0-beta.12` pushed; `main` and `beta`
synced; Vercel's production deploy of `b4e1357` is READY. beta.13 (loading
screen, logo, phone exit) waited on its branch; its full suite: 433 passed,
1 skipped, 0 failed.

### 29 Nov 2026 — Claude (Claude Code): a shorter career choice

Branch `feature/career-choice`. The owner: the career details were "too
much" and "too big", and would confuse players rather than help them choose.

- **The row** (`components/CareerSelect.tsx`). An 76px cover (84px from
  `sm`), the name, the difficulty, START HERE on the Chef, and one line on
  who it suits; a chevron turns when it is open. Still one `<button>` per
  career named "Open <career>", with `aria-pressed` and the same two taps
  (open, then on to where), so every existing test held.
- **Opened**: the situation (`tagline`), one advantage and one risk (the
  first of each), and "Choose where →". The other four bullets and the rule
  paragraph no longer show here; they are still in `CAREER_PREVIEWS`.
- **New copy**: `pitch` on `CareerPreview` (`lib/game/careers/index.ts`),
  one "Good if you like…" line per career, each a plain reading of that
  career's own rule, kept to two lines at 375px.
- **Result at 375px:** the career screen from about 1,750px to 1,030px.
- **Test:** "careers are short rows, and a tap opens just enough to choose".
- **Version 0.9.0-beta.14.**

### 29 Nov 2026 — Claude (Claude Code): a real tutorial

Branch `feature/tutorial` (on top of `feature/career-choice`). The owner:
"right now we have 6 steps, and from there I haven't learned anything"; the
tutorial should say what to do and what to focus on.

- **Eleven steps** (`tourSteps` in `components/Game.tsx`): who the mentor
  is; what you are playing for (the career's own `objective(state).text`);
  your numbers (cash and fixed costs, what you owe, burnout); a week is N
  blocks, listing this week's planned blocks by their real labels; the other
  plans (with "Campaign hard" for the Politician); the one rule of this job
  (`distinctRule`); what to focus on (the mentor's first move plus three
  focus points); the commit (waits for it); after the week, how to read the
  review (the mentor's review line); where the advice and "Show me around
  again" live; and the career's work tab. `COMMIT_STEP` is now the index of
  the step that waits, not a constant.
- **The bubble** (`components/onboarding/GuidedTour.tsx`): `TourStep` gains
  `title` and `points`; a Back button (not onto the commit once the week has
  played); 380px wide; it scrolls rather than run off a short screen.
- **New content:** `focus` on every mentor (`lib/ui/mentors.ts`): week one,
  weeks two and three, and every week. Each names the career's real
  activities and restates a rule its engine applies (the Physician's burnout
  65 and three lost claims, the Chef's spoilage, settlement fees, runway,
  polling day, staged fees, latent faults).
- **Tests:** "a new run is shown around by its mentor, once" now walks 11
  steps, checks the goal, the week, the rule, the focus and Back; the others
  accept any step count.
- **Version 0.9.0-beta.15.**

### 29 Nov 2026 — Claude (Claude Code): coming soon, and the money and AI guide

Branch `feature/lock-careers`. The owner: only the Physician and the Chef
are finished; "block out every character that isn't complete". And: explain
how to make money from ads, a "remove ads" subscription, and how to make the
AI characters work, step by step.

- **The lock.** `comingSoon: true` on the Solicitor, Founder, Politician,
  Architect and Engineer in `CAREER_PREVIEWS` (`lib/game/careers/index.ts`).
  `CareerSelect` shows them greyed with a COMING SOON tag, disabled, and
  without "Open" in their name. Nothing else changed: the careers' code,
  art and tests stay, and a saved run in one still continues (Continue does
  not go through the cards). The switch `career-tycoon:preview-careers:v1` =
  "1" in a browser's storage opens them (`previewCareersOn`); the e2e
  `beforeEach` sets it unless a test has, so every career stays tested. To
  release a career when it is finished, delete its `comingSoon` line. The
  front door's subtitle no longer says "Seven careers".
- **Test:** "unfinished careers are coming soon for a player".
- **The guide:** `docs/MONEY_AND_AI.md`. Ads: Google AdSense H5 Games Ads
  (rewarded ads, a break ad every 4th week at most, no banners), consent,
  children, `ads.txt`. "Remove ads" / a subscription needs server accounts
  first (saves live in the browser today, so "paid" could be faked), then
  Stripe with a webhook. AI: the game decides, the AI only writes the words;
  the key in Vercel only; a server route with Anthropic's TypeScript SDK;
  per-player limits, fallbacks, safety, caching; costs for Claude Opus 5.5
  and Claude Haiku 5.5 at Nov 2026 prices (the model is the owner's call).
  Owner's steps (AdSense, Stripe, an Anthropic key and spending limit) are
  marked; nothing is built yet.
- **Version 0.9.0-beta.16.**

- **Also (same branch):** "What's new" (`components/BetaBadge.tsx`) shows
  each version without its date, at the owner's request; the dates stay in
  `lib/version.ts`. Measured for the owner: a new player's first session on
  the live site downloads about 2.8 MB on an iPhone, saves are about 6 KB,
  and the whole `public/` folder is 18 MB, so the installed game takes a few
  MB and stays well under 20 MB.

### 29 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.16

The owner said "Yes, release it". PR 16 (`beta` into `main`) covering
beta.13 to beta.16. The owner asked for auto-merge; GitHub refused because
the repository did not allow it, so with the owner's yes Claude switched on
the repository setting "Allow auto-merge" (`allow_auto_merge: true`). By then
the checks had finished (verify 15m14s, balance, Vercel preview all passed),
so the PR was merged directly with a merge commit, `66dfd9d`. Tag
`v0.9.0-beta.16` pushed; `main` and `beta` synced. Tags for beta.13 to
beta.15 were not made: those versions reached `main` together, inside this
one release. Vercel's production deploy of `66dfd9d` was started.

### 29 Nov 2026 — Claude (Claude Code): a practice week

Branch `feature/practice-week`, the first piece of the beta.17 batch. The
owner: the tutorial "should not waste the first week"; it should explain
more and feel more human. And a new rule: one beta per batch (rule 10).

- **How it works.** `Game` (`components/Game.tsx`) is now a small wrapper
  around `GameScreen`. On a new run (no history, the mentor's `tour:<career>`
  id not in the taught list) it mounts `GameScreen` on `practiceCopy(state)`:
  a `structuredClone` with a different seed (`seed ^ 0x5bd1e995`), so the
  practice does not preview the real week 1. Its `setState` is local, so
  nothing is saved; the commit skips `saveLastPlan`. Ending it (the tour's
  "Start for real", "Skip practice", or the gold "Practice week" banner's
  "Start for real") files the tour id and the career's first lesson
  (`lessonOrderFor(career)[0]`, the "a week is N blocks" card the tour has
  covered) as taught, and remounts `GameScreen` on the real run (`key`), so
  the plan, screen and tour start clean.
- **The tour never starts on a real run now.** "Show me around again" is
  "Practice a week again": a practice copy of the run as it is at that
  moment, from any week.
- **The steps.** Still 11. The first says it is a copy and nothing counts;
  after the commit: "That was your practice week", "Between weeks" (points
  at the career's work tab), "Now for real". The header reads "Practice
  week" instead of "Week 1". `GuidedTour` gained `skipLabel` / `doneLabel`.
- **The results' first line.** `weekVerdict(ledger)` in
  `lib/ui/whatChanged.ts`: "A good week: you made $X, most of it from …" /
  "A hard week: you lost $X. The biggest cost was …". Every career, from
  the ledger only. In the practice week a gold line under it says none of
  it counts. (A projected-net figure on the commit bar already existed, so
  no new "preview before commit" was added.)
- **Tests:** "a new run starts with a practice week that does not count"
  (checks the saved run is still week 1 with no history after the
  practice), "a practice week can be started again, and leaves the run as
  it was", and the skip test now uses "Skip practice".
- **Version 0.9.0-beta.17**, the batch's one version.
- **The project moved out of OneDrive** (owner, 29 Nov 2026). The working
  folder is now `C:/Users/khosh/Projects/Khoshwork/Active/earn-your-skyline`.
  That folder held an older copy (branch `feature/art-v2`, beta.10 era); its
  uncommitted art-v2 leftovers are kept in `git stash` ("old art-v2 leftovers
  from the Projects copy"), it was brought up to `origin/beta`, and this
  work was copied in. The OneDrive folder is no longer used.

### 29 Nov 2026 — Claude (Claude Code): settings: a light theme and languages

Branch `feature/settings`, the second piece of the beta.17 batch. The
owner: the colours are good but dark; "some people prefer it more white";
and the game should be global.

- **The colours are tokens now.** Every colour in `tailwind.config.ts` is
  `rgb(var(--c-<name>) / <alpha-value>)`; the values are RGB triples in
  `app/globals.css` (the "THE THEMES" block): dark on `:root`, light under
  `[data-theme="light"]`. Light is warm paper (`#F5F1E9` page, `#FFFDF9`
  cards), dark ink, darker accents so gold and the career colours pass AA on
  paper, and white text on filled buttons (`on-accent`). The stylesheet's
  own hex colours became the same tokens. Career accents now come in two
  sets per career (`--accent-d` / `--accent-l`) and `--accent` picks one.
- **`.keep-dark`** keeps a piece dark inside the light theme: the network
  map, the start-city map and the career home map. Hard-coded near-black
  scrims and chips on pictures became `bg-void/…` (light in the light
  theme); modal backdrops stay dark. Text glows on pictures use
  `--c-halo` (black in dark, white in light).
- **The choice:** `lib/ui/theme.ts`. System / Light / Dark, kept on the
  device (`career-tycoon:theme:v1`), **Dark by default** (the brand; a
  player picks Light or System). `THEME_BOOT_SCRIPT` in `<head>`
  (`app/layout.tsx`) sets `data-theme` before the first paint;
  `components/Providers.tsx` follows the device while System is chosen.
- **Languages:** `lib/i18n/` (`core.ts` plain, `index.tsx` React, messages in
  `messages/en.ts`). Detected from the device, changeable in Settings, kept
  on the device; a missing key falls back to English. Our own small module,
  not next-intl as first suggested: the game is one browser page with no
  per-language server rendering. Only the Settings dialog reads from it so
  far. How to move the rest and add languages: [TRANSLATION.md](TRANSLATION.md).
- **Settings:** `components/Settings.tsx`, a cog that opens a native
  `<dialog>`, on the career screen and in the game header (fits at 375px:
  the phone button still ends 16px from the edge).
- **Checked in the browser (light):** career choice, the Week screen, Work,
  World (map stays dark), the phone, the week's results, Settings. Dark
  unchanged. Not checked screen by screen: every Physician panel and the
  five "Coming soon" careers in light.
- **Tests:** engine checks "Settings: the look and the language" (the boot
  script against a stand-in page, detection, fallback, every language has
  the English keys); browser tests "the look can be switched to light and
  stays light" and "System follows the device's light or dark setting".

### 29 Nov 2026 — Claude (Claude Code): your name and your people

Branch `feature/life-layer`, the third piece of the beta.17 batch. The
owner: relationships and "a reputation to hold", the same in every career;
asked whether they carry over between careers: "No, per career".

- **What existed:** the Physician has a six-part reputation
  (`lib/game/reputation.ts`), the Physician and the Solicitor a cast with
  warmth, trust and respect (`lib/game/people.ts`), and every career a work
  standing in `s.r.reputation` (Reviews, Standing, Profile, Professional
  credibility), `s.r.burnout` and a `rest` activity. None of that changed.
- **The new layer:** `lib/game/life.ts`, `RunState.life` (optional).
  - **Your name** (0-100) moves a fifth of the way to a target each week:
    75% work standing, 25% how close your people are, minus 10 at burnout
    85 or more. Each move is logged with its reason (`life.log`, 12 kept).
    Titles: Admired 80+, Well regarded 65+, Known 45+, Talked about 30+,
    Whispered about.
  - **Your people:** your family (72 at the start, −1 a week without rest)
    and an old friend (64, −2 a week), named from the seed without drawing
    from it. Every rest block is +4 each. Below 30 they say so once in the
    log. Average 70+ eases burnout by 1 a week; under 30 adds 1.
  - Called by the engine after `driftPeople`, with no random draws (an
    engine check proves the week's dice are unchanged). An old save has no
    `life`; it starts on its next week, and the screens read `lifeOf`, which
    never writes. `validLife` checks it on load.
- **On screen:** `components/overview/LifeCard.tsx`, a fold on the Week
  screen of every career (open from 1024px) with your name, its last
  reason, and your people's closeness; and a line in the week's results
  when your name moved ("Your name rose 2: Your work is being talked
  about.").
- **Balance:** `scripts/cities.ts 12` before and after: all balance
  contracts hold.
- **Not done yet:** what a good or bad name *opens* (homes, invitations)
  belongs to the Life tab piece; who says what to you belongs to the
  conversations piece. The Physician's existing Life tab (lifestyle that
  eases burnout) is the natural base for the shared Life tab.
- **Tests:** engine checks "Your name and your people" (16); browser test
  "every career shows your name and your people". The e2e helper
  `openFold` now checks and retries: a fold marked `openOnDesktop` opens
  itself just after load, and a click in the same moment closed it again
  (one failure seen on "plain labels over jargon").

### 29 Nov 2026 — Claude (Claude Code): clearer conversations

Branch `feature/conversations`, the fourth piece of the beta.17 batch. The
owner: make talking to employees and other people "more understandable".

- **What each reply changes.** `lib/ui/replyEffects.ts`: `effectChips`
  turns a reply's `PostEffect` into labels ("Trust +2", "Scrutiny +6"),
  green when good, red when bad (scrutiny and burnout going up are bad).
  Standing uses the career's own word (Reviews, Standing, Profile…). Read
  from the effect itself, so a label cannot promise what a reply does not
  do. Shown under every reply in Messages, and under the answer once given.
- **A card per person.** In `components/phone/MessagesApp.tsx` the face and
  the name open a card: title and bio for cast members (`career.cast`,
  matched by name) with Feeling / Trust / Respect and what they remember
  (`PersonState.recent`); closeness for your family and friend; for other
  senders, a line on what their role means (journalist: "Assume anything
  you say may be printed"). Then every message between you and your
  answers.
- **Your family and your friend write to you**, in every career
  (`lib/game/life.ts`, `LifeState.messages`, 10 kept). Family from week 4,
  friend from week 8, then every 9 weeks, from three authored notes each
  (Sunday lunch, a birthday, "are you eating?"; drinks, moving flat, "do you
  remember me?"), and once when someone drifts below 30. Replies move
  closeness and sometimes burnout. Answered by `runCommand` in the engine
  (`answerLife`, `readLife`), not by each career. The phone badge, the
  Messages badge and "Waiting for you" count them.
- **Checks:** engine checks for all seven careers (they write by week 10,
  answering moves closeness by the reply's amount, answered once, opening
  reads them, saves load) and for the labels; browser test "messages show
  what each reply changes, and who people are". Balance: all contracts
  hold (`scripts/cities.ts 12`).
- **Found, not fixed:** in a Physician run several senders, a competitor
  among them, send the same line ("Just so you know — you made time for
  them…"). Listed in WORKING_PLAN.md.

### 30 Nov 2026 — Claude (Claude Code): a Life tab in every career

Branch `feature/life-tab`, the fifth piece of the beta.17 batch. The
owner: "not much opportunity to buy mansions, buy houses"; BitLife as an
example, "similar but not that similar".

- **What existed:** the Physician's Life tab (`components/medical/LifePanel.tsx`)
  with homes, cars, services and collectibles from `lib/game/medical/lifestyle.ts`,
  most of them with art, kept in `MedicalState.lifestyle`. Unchanged.
- **The other six now have the same**, from one catalogue:
  `lib/game/lifestyle.ts` (`SHARED_LIFESTYLE`) is the Physician's list
  without anything that adds a time block (chauffeur, helicopter) or the
  medical library, plus **"A flat of your own"** ($65,000, $180/wk; the
  Physician's first home costs $180,000). Owned items live in
  `RunState.life.owned` (optional, validated against the catalogue).
  - Buying and selling go through the engine's `runCommand`
    (`buyLifestyle` / `sellLifestyle`) for every career but the Physician;
    one home and one car at a time, the old one traded in at its retained
    value.
  - Upkeep is a ledger line, "Your home and comforts", in `advanceWeek`.
  - Effects in `tickLife`: `restBonus` more burnout off per rest block,
    `burnoutRelief` every week, and your name's target +1 per 3 status
    (at most +12).
  - Personal, not the business's: the cash leaves the business, and each
    career's worth is unchanged; the Life tab shows "Worth if sold".
- **Screens:** a Life destination for all six (`LIFE` in
  `lib/ui/navigation.ts`); `components/careers/SharedLifeScreen.tsx`: your
  name and your people, where you live (upkeep, worth if sold, rest bonus,
  name), then the same `PurchaseShelf` the Physician uses (`narrow`: two
  columns beside the week's planner). `lib/ui/purchases.ts` lists the
  shared catalogue for the six; "Standing — better recruits" reads "Your
  name +n" for them.
- **Also:** the lowest name title is "Unknown" (was "Whispered about",
  which read as a scandal for a new run starting low).
- **Checks:** engine checks for six careers (buy, trade in, no cash no
  sale, sell, upkeep on the ledger, name), rest bonus, the Physician keeps
  its own; the navigation checks now expect Life in every bar; browser test
  "every career has a Life tab with homes to buy".
- **Not done (part two):** a partner, invented celebrities, life events,
  holidays; art for the first flat.

### 30 Nov 2026 — Claude (Claude Code): life, part two

Branch `feature/life-part-two`, the sixth piece of the beta.17 batch. The
owner said "Life part two": a partner, invented celebrities, life events,
holidays.

- **Everything arrives as a message** in the phone with replies that show
  what they cost and change, so nothing happens to the player without a
  choice. `lib/game/lifeEvents.ts` makes the week's notes; `life.ts` sends
  them (`sendNote`) and `answerLife` applies the new effects: `cash`
  (refused without the cash: `canAfford`; the reply is greyed out with "Not
  enough cash"), `name` with a `why` for the log, `join` (a partner),
  `stage` (dating → together → married), `meet` (a celebrity).
- **A partner.** Single at week 12, then every 12 weeks, your friend offers
  to set you up with someone (named from the seed). Saying yes adds them to
  your people (closeness 60, drifts 3 a week, the most of anyone). From 8
  weeks and closeness 75: "should we live together?"; from 20 weeks,
  living together and closeness 85: a proposal, with a small wedding
  ($12,000, name +2) or a big one ($45,000, name +6). Every 7 weeks a note
  of their own (dinner, "I miss you", meeting their parents), and a "this
  isn't working" if they drift below 30.
- **Invented celebrities** (`CELEBRITIES`, eight, none real): with your name
  at 65 or more, an invitation every 10 weeks from week 6; going is name +3,
  burnout +2, and they join "People you've met" on the Life card.
- **Holidays:** every 15 weeks from week 14, from your partner or your
  friend: a week away ($3,500, burnout −14), a long weekend ($1,000, −6), or
  not.
- **At home** (the six shared-home careers): a party every 12 weeks from
  week 9 with a home worth $400,000 or more and a name of 55+; a burglary at
  2.5% a week with any home of your own, drawn from its own stream
  (`seed ^ week * 0x2545f491`), so no other roll moves.
- **On screen:** Messages shows world senders by name and tag
  ("Invitation", "Your home"); new labels for cash, your name, "Start seeing
  …", "Live together", "Married", "Meet …"; the person card says "Your
  partner; you live together" and so on; the Life card shows the partner's
  stage and the people you've met.
- **Balance:** the bots never answer messages and never buy homes, so
  nothing here reaches them; `scripts/cities.ts 12`: all contracts hold.
- **Checks:** 19 engine checks walk the whole story (set up, dating, drift,
  move in, proposal, a wedding refused without cash, invitations only with
  a good name, holidays, the party needs a big home, burglaries with a home
  and never without); browser test "a friend can set you up, and a partner
  joins your people" (plays 12 weeks).
- **Trap, again:** a test regex lost its backslash when a script wrote it
  (`/^open\s*chef/` became `/^opens*chef/`). Fixed with the Edit tool.

### 30 Nov 2026 — Claude (Claude Code): testers: a fuller tutorial, and "What now"

Branch `feature/full-tutorial`. The owner's testers: the game is good and
teaches something, but "a little bit confusing", "not much visuals", and the
tutorial does not say "what should we do or what can we do"; some want
French. The owner: plan it all and do it step by step, without asking
between steps; all of it in 0.9.0-beta.17. Plan: the tutorial and "What
now" (this entry), then French for the first session, then visuals, then a
final check of the batch.

- **One real task in the practice week.** `Game.tsx` reads the most urgent
  alert with a screen of its own when the practice opens (`firstTask`,
  frozen so doing it does not shift the steps): for a new Chef, "Nothing in
  the larder" → Larder. Three steps before the commit: what it is, the
  screen itself ("Here: Order produce", opened by the tour), and back to the
  week, whose plan has followed what the player did.
- **Every tab, shown.** After the commit the tour visits each destination
  but Week (`sectionsFor`), opening its first screen while the mentor
  explains it: a line per section (`SECTION_LINE`) and each screen's own
  purpose from `lib/ui/navigation.ts` (Life has its own three points); then
  the phone (`data-tour="phone"`), "Whenever you're lost", "Now for real".
  `TourStep.screen` opens a screen as its step comes up. The Chef's tour is
  19 steps; a career without an urgent first task has 3 fewer.
- **What now.** `components/nav/WhatNow.tsx`, under the header on every
  screen but the Week (which has "Needs you"): the first critical alert,
  else a warning, else the plan's next step, else "Plan the week", with a
  button that goes there ("It is on this screen." when you are there).
- **Tests:** the practice-week test now walks the first task and checks
  every tab is visited (counts are no longer fixed); new test "every screen
  says what to do now, and takes you there".
- **Trap, again:** two test regexes lost their backslashes when a script
  wrote them; fixed with the Edit tool.

### 30 Nov 2026 — Claude (Claude Code): French

Branch `feature/french`, the testers' second request.

- **The language system changed to English keys.** `lib/i18n/core.ts`:
  `tr("English", vars)` looks the sentence up in the language in use
  (`setCurrentLanguage`, set by the provider), `trx` for values that may not
  be strings, `translate(lang, …)` for tests. Missing → English. Changing
  language redraws the app (`Fragment key={lang}` in `lib/i18n/index.tsx`).
  `messages/en.ts` is gone; Settings uses English keys.
- **Wrapping:** a one-off script (TypeScript parser) wrapped on-screen text
  in 37 screen files (407 places) and readable text built at render time in
  `Game.tsx` (the tour), `lib/ui/alerts.ts`, `guidance.ts`, `recommend.ts`,
  `purchases.ts`, `replyEffects.ts`, `orientation.ts` (170). Fixed by hand:
  the week's first sentence (`weekVerdict`), "Week {week} closed", the
  shop's headlines, the tour's joined lines ("{label}: {line}", the planned
  activities), the plan card, the hero title, the commit bar's label, the
  name titles and closeness words (`life.ts`). Three HTML entities the
  script had left as text (`&rarr;`, quotes) became characters.
- **"Close" meant two things** (close a window; close to someone): the
  closeness word is now "Very close".
- **`lib/i18n/messages/fr.ts`:** about 700 entries, written by Claude in the
  game's voice with "vous". Collected by playing a first session of each
  open career in French and reading `window.__untranslated`.
- **Checked in the browser:** French at 375px (no sideways scroll); the
  Chef's and the Physician's practice week, tour, Week screen, results,
  phone and Life. **Still English:** stories (events, messages, news), most
  Work detail panels, joined lines with numbers, the "Coming soon" careers.
  Listed in [TRANSLATION.md](TRANSLATION.md).
- **Tests:** engine checks (English is its own key, French reads its own
  words, a French phone gets French, missing stays English, numbers go in,
  every translation keeps its placeholders) and browser test "the game
  speaks French, and Settings switches language".
- **Trap, again:** heredoc scripts lost backslashes in regexes twice more;
  scripts now go through the Write tool.

### 30 Nov 2026 — Claude (Claude Code): visuals

Branch `feature/visuals`, the testers' third point: "not much visuals".

- **Pictures in the tour.** `lib/ui/tourArt.ts` picks a picture for each
  screen the tour opens: a hand-picked scene for the Chef's, Solicitor's and
  some Physician screens, else the screen's banner (`sectionVisual`), else
  the illustrated careers' screen art, else the career's own picture. The
  bubble shows it at the top (`TourStep.image`, `GuidedTour.tsx`). Checked
  in the browser: the Larder stop shows the larder.
- **New prompts in [VISUALS.md](VISUALS.md):** Batch 4 (Life: the first
  flat, being set up, moving in, the wedding, an invitation, a holiday, a
  party, a burglary) and Batch 5 (faces: ten partners, eight invented
  celebrities), each with where it goes and how to wire it in. Claude cannot
  make images; these are for the owner's ChatGPT runs.
- **Not done:** the images themselves, and wiring them (both wait on the
  art).

### 30 Nov 2026 — Claude (Claude Code): release 0.9.0-beta.17

The owner said "Yes, release it", then "Check and merge".

- PR 17 (`beta` into `main`). Checks: verify 13m56s, balance, Vercel: all
  passed; mergeable, clean. Merged with a merge commit, `f99ff3a`.
- Tagged `v0.9.0-beta.17` on `f99ff3a` and pushed; `beta` fast-forwarded to
  `main`.
- Vercel production deployment for `f99ff3a` (`dpl_7Sy6weFENsRB9ek1dwEnmrySod7J`).
- Ten pieces in one version: the practice week, Settings (theme and
  language), your name and your people, clearer conversations, a Life tab
  in every career, Life part two, a fuller tutorial and "What now", French
  for the first session, pictures in the tour, and image prompts.
- **Owner's next steps:** a French speaker to read `lib/i18n/messages/fr.ts`;
  Batches 4 and 5 of VISUALS.md in ChatGPT.

### 30 Nov 2026 — Claude (Claude Code): beta.18: purpose, French, prompts

Branch `feature/purpose-and-french`, version 0.9.0-beta.18 (a new batch;
beta.17 is released). The testers' second round: the French "is not
complete", the game "misses being alive", some "didn't understand at all
what was the game for"; the owner asked for ChatGPT prompts for the
Physician and the Chef, and for ideas to make it more interesting.

- **What the game is:** `components/onboarding/HowItWorks.tsx` on the front
  door: run a career from nothing, one week at a time, learn how a business
  really works; and the goal in one sentence.
- **The install card's buttons** ("Move my progress", "Not now") are
  translated.
- **French for the two open careers.** The parser script wrapped the rest of
  the screens (1,179 places) and the careers' own text built while playing
  (697 places in `lib/game` and `lib/ui`), then every English text either
  career can show was extracted (3,188 strings, 27,000 words), translated in
  ten checked batches (same placeholders, same count) into
  `lib/i18n/messages/fr-game.ts`, plus `fr-more.ts` for what a French
  playthrough still showed (family and friend messages, short labels, and
  sentences now templated in the code: "Costs {v0} and you have {v1}.",
  "Burnout is {burnout}…", the status strip's cash line, the plan card's
  "Recommended:", the phone's counts…). After a full Physician walk-through
  in French, 32 English texts remained, 29 of them joined sentences with
  numbers. Text made at the moment it happens (the log, ledger lines,
  messages) is stored in the language it was made in.
- **Fixed on the way:** three HTML entities the first script had left as
  text (`&ldquo;`…) in `ReputationScreen` and `PostComposer` would have shown
  literally in English too.
- **Prompts:** VISUALS.md Batches 6–10: 15 Physician events, 16 Chef events,
  17 dishes, 11 kitchen equipment items, 8 brigade portraits, 6 suppliers, 5
  critics and Chef Renard, with file names and where each goes.
- **Checks:** engine checks (placeholders over all 3,500 entries); browser
  tests (see the release entry).

### 30 Nov 2026 — Claude (Claude Code): beta.18: sound

Branch `feature/sound`, same batch (0.9.0-beta.18). The owner picked
"Sound + mute" from the ideas for making the game more alive.

- **`lib/ui/sound.ts`:** every sound is synthesised with the Web Audio API,
  so there are no audio files and nothing to licence. Cues: `commit` (the
  week turns), `good` / `bad` (cash up or down over the week), `event` (a
  decision is waiting), `message` (new unread on the phone or from your
  people), `spend` (any command that lowers cash), `tap`. Music is a quiet
  four-chord loop with a few random notes on top, started on the first
  tap or key (browsers block audio before that) by `armMusic()` in `Game`.
- **Settings:** a "Sound" group with two toggles, "Sound effects" (on by
  default) and "Music" (off by default), saved as
  `career-tycoon:sound:v1` and `career-tycoon:music:v1`. French added in
  `fr-more.ts`.
- **Where it plays:** `commit()` and `dispatch()` in `components/Game.tsx`.
- **Checks:** typecheck, lint, engine checks; checked in the browser
  (toggles save, a week commits with sound on, no console errors).

### 1 Dec 2026 — Codex verifies beta.18

Verified `beta` at `8ced6ee` from the active checkout documented in the
practice-week entry. The older checkout still held the earlier practice
changes. Its five affected game files match `add7917`. The merged spec
also enables automatic planning before the practice replay.

- The earlier clinical ladder and glossary failures both passed on mobile
  and desktop in a focused retry and in the full suite. The earlier log
  named the tests, so the cause of those failures is still unknown.
- Typecheck, lint, engine checks, production build and the 12-seed city
  balance checks passed. The full Playwright run finished with 453 passed
  and one planned desktop skip for the phone-only commit bar (11.6 min).
- A separate Chromium check at 375px and 1440px confirmed the week cue
  starts on a running Web Audio context, mute suppresses cues, music
  starts and stops scheduling notes, and preferences survive a reload.
  Listening on a physical iPhone remains open.
- The handoff notes are on `docs/beta18-verification`. The remote beta is
  still at `8ced6ee` and the production branch is at beta.17.

### 2 Dec 2026 — Codex integrates the November art and improves the bots

Beta.18 reached main through PR #18 after its GitHub checks passed. Beta.19 merged into beta through PR #19 at 9dac6aa after all GitHub checks passed.

- All 105 originals from the November 30 Artwork pack (batches 4–10) are in art-source/visuals. Git LFS tracks the PNG masters. The app serves 210 WebPs totalling 8,678,188 bytes. Rebuild with npm run build:art. The engine IDs for linked events differ from the filenames, so keep the explicit mappings in lib/ui/visuals.ts.
- Every Physician and Chef decision event has art. Chef dishes, equipment, hiring roles, suppliers, critics and Chef Renard use the new pictures. Life uses the first-flat picture, seven illustrated message types, ten partner portraits and eight celebrity portraits. Saved message IDs and names select the pictures in existing runs.
- Physician contacts answer a visit in their own voice in English and French. The inbox remembers which interaction prompted a reply so another eligible contact can get a turn.
- The settlement Solicitor prepares files, settles and pays down the loan from surplus. It reached its goal in 240/240 runs across six cities. The disciplined Engineer starts with an affordable product and reinvests in a controller. It reached its goal in 160/160 runs across four cities. The plain control bots won zero of those 400 runs. Each city ran 40 seeds for 120 weeks. Only the simulated strategies changed.
- Local production build, typecheck during build, lint, engine checks and the two 40-seed bot runs passed. The full local browser suite reported 453 passed and one intentional desktop skip in 11.7 minutes. GitHub verification passed in 20m9s, balance in 1m54s, and the Vercel preview deployed. All 210 WebPs were checked against their source dimensions. Menu and equipment images loaded at 375px and 1440px without horizontal overflow.
- Claude can start with the Founder city comparison. Check the new art crops and audio on a physical iPhone during the next playtest.

### 2 Dec 2026 — Codex makes the Chef’s first ten weeks easier to follow

The owner found the game difficult and confusing and agreed to a Chef-first playability pass. Branch `feature/chef-first-ten-weeks`, within beta.19.

- The Chef’s practice has six steps. It teaches ordering food, sharing the brigade’s capacity across services, keeping rest in the plan, and reading the result. Advanced tabs stay available for exploration.
- A Week-screen card contains the next milestone, stock available versus planned kitchen workload, a priced standard-crate order, weekly fixed costs and estimated burnout after the planned work. The next goals are serving customers, earning an operating profit, three profitable weeks and a first hire. Find a cook opens the existing agency.
- The steady Chef week has two service blocks, prep, two rest blocks and time front of house. More work uses the same brigade capacity. Existing time-budget limits still apply. The card calculates stock requirements without mutating the save. Named menus can still need specific pantry ingredients.
- Each kitchen now optionally records `opening` counters and its latest operating result. Older saves load as before and begin counting profit milestones on their next week. Operating profit subtracts food and drink used, wasted stock, rent, wages, upkeep, accrued loan interest and the action outlay the engine already charged. Purchases, loan repayments and personal spending still have their own cash effects. The Week screen, review and Books screen show the result consistently.
- Found and fixed a double charge. A crate was paid for when ordered and then charged again when it spoiled. Discarding it now records the asset loss and hygiene consequence, without another cash payment, matching the existing pantry rule. A regression check compares a quiet week with and without expired stock.
- The Chef review names food shortages and celebrates newly reached milestones. Its sound follows the operating result. New player-facing text has French translations.
- Engine opening checks use 12 seeds in each of the seven cities, ten weeks each. All 84 runs reached three profitable weeks with cash left and burnout below the lost-time threshold. The existing Chef balance contracts held at 40 seeds per city.
- Next for Claude is a human playtest of those ten weeks, especially on an iPhone. Check that the player can explain the difference between cash and operating profit. Use those findings before applying the same approach to the Physician.
- Verification completed locally. Production build and TypeScript, lint and engine checks passed. The full browser run passed 455 tests with one intentional desktop skip (7.1 min). After the final review and agency refinements, 62 focused browser tests passed (1.3 min). The 40-seed Chef balance run held every contract. English and French layouts were inspected at 375px, and English at 1440px.
- The working changes are local on feature/chef-first-ten-weeks. The production preview is available at http://localhost:3500 while the local server is running.

### 12 Dec 2026 — Antigravity: motion, clarity and design mastery upgrades (Phases 1–3)

Branch `feature/practice-week` (PR #21, rebased/merged cleanly on top of `origin/beta` at `e3ab5c2`, preserving all beta.17–beta.19 work including French i18n, Settings audio/music, tour art, Life layer, and Chef opening improvements):

- **Phase 1 (Motion & core turn loop):**
  - `components/ui/AnimatedNumber.tsx`: rolling tabular-num interpolation (ease-out quart, reduced-motion safe) wired into `StatusStrip` (Cash, Debt, Goal %) and `WeekReview` (rolling Net hero figure).
  - `components/ui/SkylineProgress.tsx`: living architectural SVG skyline whose windows illuminate progressively from 0% to 100% Goal progress, shown in `OverviewHero` (sm+) and `StatusStrip` (mobile).
  - `app/globals.css`: career-tinted ambient room glow on `[data-career]`, staggered reveals (`.stagger-1..3`), subtle hero/event Ken Burns drift (`.art-drift`), and tactile pill settle (`.choice.is-on`), all disabled under `prefers-reduced-motion: reduce`.
  - `components/overview/StatusStrip.tsx` & `Overview.tsx`: live projected cash delta pill in the sticky strip while planning.
  - `components/WeekReview.tsx`: leads with the 1-sentence verdict + rolling Net figure, collapses `Every line` inside `<details>` when an event or key changes are present so urgent decisions never sit below a long table.
- **Phase 2 (Easiness & clarity):**
  - `components/overview/PlanPicker.tsx`: colour-coded segmented time-block bar (Work / Growth / Rest / Free) + live micro-impact preview on each one-tap plan pill, wired to `lib/ui/sound.ts` (`play("tap")`).
  - `components/nav/SectionNav.tsx` & `components/Game.tsx`: per-screen alert dots routed straight to the sub-tab that needs attention; practice week always pre-fills its demo plan.
  - `components/onboarding/GuidedTour.tsx`: slim top progress bar across all tour steps.
  - `components/purchase/PurchaseShelf.tsx` & `PurchaseCard.tsx`: smart shop filter pills (`All` / `Can buy` / `Owned` / `Later`) and progress-to-afford bars on unaffordable items.
- **Phase 3 (Visual unity):**
  - Unified legacy bordered panels in `Shelf.tsx`, `AccountGate.tsx`, and semantic palette tokens in `Meters.tsx`.

### 13 Dec 2026 — Antigravity: Obsidian & Champagne palette, Ascent logo everywhere, and editorial landing page

- **Obsidian & Champagne palette (owner chose Option B):**
  - `app/globals.css` (`:root, .keep-dark`): shifted dark ground from navy to
    neutral architectural obsidian (`#0B0C0F` → `#121419` → `#181B22` →
    `#222630`) with warm alabaster ink (`#F4F4F2`) and champagne gold
    (`#E6B86A`). Light theme (`[data-theme="light"]`) unchanged.
  - `lib/ui/logo.ts`, `scripts/build-brand.ts`, `app/layout.tsx`: updated
    **Ascent** tile, champagne gradient, and `themeColor` (`#0B0C0F`), and
    rebuilt all brand assets via `npm run build:brand`.
- **Ascent logo unified across the app:**
  - `AccountGate.tsx` (`size="lg"`), `StartCityPicker.tsx`, `Outcome.tsx`, and
    `README.md` (removed leftover `lit-window-mark.svg` links).
- **Authentic editorial landing page:**
  - `AccountGate.tsx` & `HowItWorks.tsx`: balanced 2-column desktop stage
    (brand + real night photography of the Physician & Chef + 3-step loop on
    the left, elevated champagne-rimmed front-door card on the right; clean
    thumb-first stack on mobile). Preserves all honest privacy disclosures and
    account contracts.
- **Verified:** `npm run build:brand`, `npm run typecheck`,
  `npx eslint app components lib scripts`, `npm run build`, and
  `npx playwright test e2e/account.spec.ts` (18/18 passed, mobile + desktop).

### 23 Dec 2026 — Claude (Claude Code): security updates

- **Found:** `npm audit` flagged Next.js 16.3.0 (critical), `sharp` and
  `source-map-js` (high), and one moderate package.
- **Changed:** `next` to `^16.5.3`, plus `npm audit fix`. Only `package.json`
  and `package-lock.json` changed, on `chore/security-updates` from `main`.
  `npm audit` now reports 0. No game code changed.
- **Verified:** type check, lint, engine checks and build pass. Browser suite:
  452 passed, 1 skipped, 3 failed. One failure was a timeout on a busy machine
  and passed on a rerun.
- **Still failing, not caused by the update:** "a friend can set you up, and a
  partner joins your people" fails on mobile and desktop, and fails the same way
  on 16.3.0. It expects "Start seeing <name>"; the button says "Close to <name>".
- **Not done:** the balance harness (no game code changed), a version bump or
  release.

### 23 Dec 2026 — Claude (Claude Code): the friend's set-up had no name

- **The failing test was right.** `partnerNameFor` used `>> 3`, which turns
  seeds from 2^31 up negative, so the name was undefined. The button read "Go
  and meet" and saying yes brought no partner.
- **Why now:** a new run's seed is `Date.now()`, whose low 32 bits passed 2^31
  on 16 Dec 2026 and stay there until 10 Jan 2027. About 9 in 10 runs started
  in that window are affected. It would have come and gone every 50 days.
- **Fix:** `>>> 3` in `lib/game/lifeEvents.ts`. Names for smaller seeds do not
  change. New engine check, confirmed to fail on the old code.
- **Verified:** type check, lint, engine checks, and the "guidance in every
  career" browser tests (43 passed, 1 skipped). CI runs the full suite.
- **Existing saves:** a set-up message already sent keeps its blank name. A
  player still single gets a correct one at the next offer, 12 weeks later.
- **Not done:** no version bump or "What's new" line; add one at release.
