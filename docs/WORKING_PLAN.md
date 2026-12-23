# Working plan

## Current focus — making the first ten weeks playable

- [x] Chef milestones, stock ordering and cost/burnout guidance on the Week screen.
- [x] A six-step Chef practice week and a recommended plan with rest.
- [x] Operating results that include food used, with save validation and French text.
- [x] Stop charging a second cash payment for prepaid crates that spoil.
- [x] Check ten guided weeks across all seven Chef cities and retain the balance contracts.
- [ ] Watch new players play those ten weeks on a physical phone and record what still confuses them.
- [ ] Apply the findings to the Physician’s opening.

Started 23 Nov 2026 on branch `docs/review-and-plan`. This is the live to-do
list for the next stretch of work. Tick items off as they land; move anything
abandoned to "Dropped" with a one-line reason instead of deleting it.

## Where things stand (verified 26 Nov 2026, release of 0.9.0-beta.2 to `main`)

| Gate | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run check` | pass, 2,092 checks |
| `npm run build` | pass |
| `npm run e2e` | pass, 404 tests (phone and desktop) |
| `npx tsx scripts/cities.ts 12` (what CI runs) | all balance contracts hold, for every career |

The balance snapshot below is from 23 Nov and is kept as history. The current
figures are in the Politician and Chef items under "Next up": the Politician
wins 8–98% of runs depending on the seat, and the ambitious Chef reaches
27–48% of its goal.

The August audit's P1 code defects are all fixed:

- [x] Archive read and write use the same scoped key, and old unscoped archives are moved over (`lib/game/save.ts`)
- [x] Root validator requires every declared resource, not just "whatever is there is finite" (`save.ts:456`)
- [x] Phone answer index is range-checked on load and render (`MessagesApp.tsx`)
- [x] Founder, Politician, Architect and Engineer validate their phone state (`lib/game/phone/validate.ts`)
- [x] A stale active-profile ID goes back to the front door (`app/page.tsx`)
- [x] CI workflow exists (`.github/workflows/ci.yml`)

Balance snapshot (4 seeds, 120 weeks, so treat this as a signal, not a verdict):

| Career | Bot reaches objective | Note |
| --- | --- | --- |
| Chef (plain) | 0% in every city | Ends with negative net worth everywhere |
| Chef (ambitious) | 0% | Up to 35 weeks overdrawn (Mumbai, Paris) |
| Solicitor | 0% | 15–28% progress |
| Founder | 100% Berlin, 0% elsewhere | Earns $1.5M in London and still reaches 0% |
| Politician | 0% | Exactly 33% in every city with both bots, which looks like a wall |
| Architect (decisive) | 25–100% | The healthiest new career |
| Engineer (both bots) | 0% | 40–76% progress |

## Next up

### 1. Balance (the biggest problem)
- [x] Find out why both Politician bots stop at exactly 1 of 3 elections in every city
  (traced London, seed 1; the fix is still to do):
  - `seekSelection` sets `c.office` at once, so you draw that office's pay before any vote
  - Selections chain with no election between them: Councillor, MP, Minister by week 7
  - Two casework blocks a week halve the drift *and* lift every group, so support settles
    around 98% against a 48% bar. The drift the career is built on never bites
  - The minister's 156-week term puts the second election at week 215, past the
    120-week harness, which is the "33%" itself
  - Winning the week-40 election as "candidate" doesn't promote you (pay stays 0)
  - Party standing rose +20 and +16 in weeks 2–3, more than the actions explain (source not found yet)
- [x] Fix the Politician: office only on winning, one rung per election, casework rebalanced
  - New optional `standingFor` on the campaign; `contestedOffice()` decides what a count is for
  - Casework's all-group lift cut from 1.8 to 0.6 (`CASEWORK_LIFT`)
  - The harness judges the Politician over 156 weeks (`POLITICIAN_HORIZON`)
  - 7 new engine checks; the old "selection gives you the office" check was replaced
  - All 22 Politician browser tests pass (`npx playwright test -g politician`, mobile and desktop).
    On Windows the run exits 1 anyway because workers don't shut down after the tests; that isn't a test failure
  - Result at 40 seeds: **100% in every city, with both bots.** The wall is gone, but the career is now too easy
- [x] Make the Politician lose sometimes (branch `balance/politician-can-lose`)
  - Measured first: the lean alone (two positions + a full casework record) beat every bar by
    9–25 points, campaigning added ~34 more, and nothing on polling day was random
  - Campaign lifts shrink as a bloc rises above its lean and stop at 10 points (`HEADROOM`)
  - The casework record is capped at 4 points per bloc, down from 12 (`RECORD_CAP`)
  - Every count won costs 5 points of lean with every bloc (`TERM_FATIGUE`)
  - Higher rungs attract more opposition: member +6 points, minister +12 (was +3 and +6)
  - Polling day draws a mood swing of up to ±8 points (`POLLING_DAY_SWING`), so the poll band is honest
  - 5 new engine checks; previews and the briefing show the lift that actually lands
  - Result at 40 seeds (plain / ground game): London 75% / 85%, Lyon 83% / 88%,
    Milan 95% / 98%, Lagos 13% / 8% (Lagos median progress 67%). All contracts hold
- [ ] Positions still stack for free: taking all five best-weighted stances is worth about
      +17 points of lean against the bot's +9. A human who reads the turnout weights may
      find the even seats easy again; watch for it in the playtest
- [x] Rebalance the Chef (branch `balance/chef-rebalance`). Full write-up in
      `docs/COMMUNICATION.md`, section 6 and the session log
  - Traced where the money goes with the harness's own bots. Four findings:
    1. **A dead end:** below the price of one crate a kitchen could never cook
       again, while wages kept going out (Paris: 40 weeks serving nobody, −$200k)
    2. **Labour cost too much:** wages took ~52% of covers revenue against ~30–35%
       in real kitchens, so every staffing level at the stall roughly broke even
    3. **Mumbai's food cost 15% more than its covers were worth,** relative to
       every other city, so its stall made nothing
    4. **Harness bug:** both bots used fixed dollar thresholds in a career where
       everything is in local money, so Mumbai waited 47 weeks to hire
  - Fixes:
    - trade credit (`TRADE_CREDIT`, `creditLine`)
    - a market last resort to cook alone
    - unpaid payroll sheds the last hire
    - salaries cut 30%
    - Mumbai produce 0.52 → 0.46
    - local-money bot thresholds
  - Result at 40 seeds, ambitious bot: 27–48% of the goal in every city, 0 weeks
    overdrawn. **Every balance contract in the suite now holds, so CI `balance`
    should go green**
- [x] ~~Rebalance the Chef until the plain kitchen doesn't end below zero~~: **not a
      real problem.** The plain bot is the control and never repays its fit-out
      loan by design. Its cash stays positive everywhere (London ends with $31k in
      the bank). The negative net worth is the unpaid loan compounding
- [x] Bring the ambitious Chef back inside its contract: done, see above
- [ ] Chef burnout sits at 98 for almost the whole run on any normal week (a full
      week adds about 19 and only 1.6 drains). It costs one block, nothing more, so
      the meter is meaningless rather than harmful. Worth a design look
- [ ] The Chef bots never leave the market stall until late, and cap the brigade at 3.
      A human who moves up sooner may find the Chef easier than these numbers say
- [x] Give the Solicitor and Engineer winning strategies (beta.19). At 40 seeds per city, the settlement Solicitor won 240/240 runs and the disciplined Engineer won 160/160.
- [ ] Look into the Founder's gap between cities (Berlin 100%, London 0%)
- [ ] Rerun at 40+ seeds before calling anything fixed

### 1b. Bugs
- [ ] Browser test "a friend can set you up, and a partner joins your people" fails on `main`: it expects "Start seeing <name>" but the button says "Close to <name>". Decide which is right (found 23 Dec 2026)
- [x] **The phone's news repeated itself** (branch `fix/news-repeats`, merged into
      local `beta` 26 Nov 2026, pushed).
      A beta save showed The Pass's sous chef survey at weeks 4, 5 and 6, each
      with a body that was its own headline again.
  - Cause: filler stories were drawn blind from a pool of three each week
    (45% chance), and the Chef's headline was the body cut at 60 characters.
    The Founder, Politician, Architect and Engineer phones (`voicePack.ts`,
    40%, pools of three) and the Physician's rival and regulator items had the
    same blind draw
  - Fix: `lib/game/phone/freshNews.ts`. A filler story is not re-run while it
    ran in the last 10 weeks (`NEWS_REPEAT_WEEKS`) or is still the newest
    item; if the whole pool is excluded, nothing is posted. No new save field:
    the news list is the record. The phone streams draw the same numbers as
    before
  - The Chef's stories now have a short headline and a body that adds to it,
    and the pools grew: six trade stories (was three) and two about a famous
    kitchen (was one)
  - Not changed: stories that report a real event (a critic's review, a
    rival's move, a verdict, an outbreak) come back when the event does. The
    check holds them to "never twice in a row"
  - 9 new engine checks, including a 156-week Chef run on three seeds and
    every other career on two
- [ ] The next release's "What's new" should say the phone's news no longer
      repeats the same story (not added on the fix branch, to leave the
      version bump to the release)
- [ ] The Physician's world news (`lib/game/news.ts`, `state.news`) can also
      re-run its two always-available stories, but each one applies a real
      effect (a contract boost), so de-duplicating it would change balance.
      Left alone; worth a design look

### 2. Human playtest
- [ ] Play one full run of each career to week 52, with notes on boring or confusing weeks
- [ ] Get 3–5 outside players for a first session, and record where they get stuck
  - [x] The kit: `docs/PLAYTEST.md` (set-up, what to say, what to watch, the
        after-play questions and a notes sheet), 27 Nov 2026
  - [ ] The sessions themselves: the owner's to run

### 3. Repo hygiene
- [x] Move `CLAUDE_FULL_GAME_AUDIT_AND_ROADMAP.md` into `docs/`: now
      `docs/archive/2026-08-full-game-audit.md`, with a note that it is a
      snapshot (27 Nov 2026)
  - [ ] Mark which of its P1s are fixed (not re-checked when archived)
- [x] Split the 1,800-line README: a 9 KB front page, and the design
      record moved whole to `docs/DESIGN.md` (27 Nov 2026)
- [x] Tag each release on `main` (`v0.9.0-beta.1` to `v0.9.0-beta.12`, then `v0.9.0-beta.16`), and tag
      every release from now on
- [ ] Split `scripts/commands.ts` (17k lines) by domain, e.g. `scripts/checks/<career>.ts`
- [ ] Split `e2e/app.spec.ts` (7.3k lines) into one spec per career
- [ ] Self-host fonts so an offline build works

### 4. Product
- [ ] Decide which 3 careers ship first, and hide or label the rest as "early access"
- [ ] Error reporting and a "send feedback" button before any public playtest
- [ ] Save export and import (a JSON download) as a cheap stand-in for cloud saves

### 5. Layout and efficiency (review of 25 Nov 2026)

Measured with a Playwright script over every destination and tab of the
Physician (mid-run save), Chef, Politician and Founder, at 375px and 1280px.
"Screens" means the page height divided by one viewport.

Findings:
- **Length varies wildly.**
  - Phone: Physician Work → Build is 13,260px (**16 screens**), Life → Luxury 8.3,
    the Week screens 4.5–6.6.
  - Desktop: Build is 6.4 screens.
  - Most Politician and Founder tabs are about 1 screen. Politician Count and
    Ladder are about 80 words each.
- **The week planner is the tallest thing on the most-used screen.** Each action
  is a card with a blurb and 2–3 chips, so 8 Chef actions take about 1,700px on
  a phone and about 1,000px on desktop. It is used every week, 156 times a run.
- **Desktop Week has no pinned commit.** On the Chef's Week screen the commit
  button sits about 2,330px down. The Work screens already pin the planner in
  the right column, and phones pin a commit bar.
- **The same numbers repeat.** On the Chef's Week screen, cash appears 3 times:
  hero, status strip and observations. Week appears twice.
- **The "Learning the ropes" card** is about 330px at the top of the Week screen.
- **Desktop forecast grid** ("If you commit this week"): 5 tiles in a 4-column
  grid leave a large blank area.
- **Cramped chips on desktop.** In the narrow right-column planner (Politician
  Work), the chips wrap to one or two words per line.
- **Bug: every career's Week hero shows the Physician's banner** (a doctor in a
  white coat), because `OverviewHero` always uses `sectionVisual("overview")`.
- **Good news:** no screen overflows horizontally at 375px.

Suggestions, highest value first:
- [x] **Compact week planner** (`components/ActionBoard.tsx`, used by the Week
      screen, the desktop rail and the phone sheet).
  - Each row is icon, name, cost, the first effect line (up to two lines) and
    the stepper.
  - The name opens the blurb and every effect line (`aria-expanded`).
  - "Show details" in the header opens every row. That preference is kept per
    browser in localStorage (`career-tycoon:planner-details:v1`), not in the save.
  - Planner height on a phone: Chef 1,530 → 701px, Politician 1,499 → 718px,
    Physician 1,461 → 739px.
  - Planner height on desktop: about 1,000 → 577px.
  - The Chef's Week page on a phone: 5,180 → 3,992px.
  - Rows came out at about 75px, not the 56px target, because the effect line
    was too useful to truncate to one line.
- [x] **Pin the commit on desktop Week** (`components/overview/Overview.tsx`).
  - The inline commit button at the foot of the forecast card is gone.
  - A commit card now leads the right column: blocks free, the key forecast
    figure, and the button with the same labels as before.
  - The whole right column is pinned under the status strip
    (`lg:sticky lg:top-24`), and scrolls on its own if it is taller than the
    window, like the Work rail. Pinning only the card let the meters slide
    under it.
  - The alerts and the next step moved from full width into the left column,
    so the right column starts level with them.
  - Result at 1280 and 1024 wide: the commit is on screen at the top (468px),
    the middle and the bottom of every Week screen. Before, it was about
    2,330px down on the Chef.
  - On week 1 the "Learning the ropes" card still pushes it to 882px, just
    below the fold, until that card is hidden.
  - Phones keep their CommitBar unchanged.
- [x] **Build screen as a shop, not a gallery.** (Completed 12 Dec 2026: compact
      rows landed in beta.12; smart filter pills `All / Can buy / Owned / Later`
      and progress-to-afford bars added to `PurchaseShelf` and `PurchaseCard`.)
- [x] **One status source.** Keep the sticky strip. Drop the duplicated figures
      from the hero, or shrink the hero to a slim title bar after week 1.
      (Done with the Week screen build, section 8 step 5.)
- [ ] **Collapse onboarding after first read** to a single line that reopens it,
      or move its content into the glossary.
- [x] **Merge alerts and the next step** into one compact list, one row each,
      with the action button inline. (`NeedsYou`, section 8 step 5.)
- [x] **Fix the forecast grid** so the tiles fill their row. (Columns follow
      the tile count on desktop; an odd last tile spans both on a phone.)
- [ ] **Merge thin tabs.**
  - Politician: Count + Ladder.
  - Founder: Runway + Raising.
  - Fewer taps for the same information.
- [x] **End-of-week pop-up overlap** (found and fixed 26 Nov 2026). A
      `.form-head` that is `sticky` now gets a solid background
      (`app/globals.css`). This fixes `WeekReview`, `RetirementDialog` and the
      glossary together.
- [x] **Per-career Week hero art** (fixed 26 Nov 2026). `OverviewHero` uses each
      career's own cover art (`careerVisual`); the Physician keeps its
      overview picture.

### 6. Artwork

- [x] Place the 24 v2 PNG masters in the checkout and document the [handoff](ARTWORK_HANDOFF.md).
- [x] Register the v2 filenames, rebuild the WebPs and check the new crops in the game
      (branch `feature/art-v2`, 28 Nov 2026): 22 of 24 used. Kept at v1:
      `event-arch-planning` (the architect is a tiny figure on a phone) and
      `event-eng-odd` (the crop cuts her head; the magnifier hides her face).

- [x] Generate the 24 PNG masters specified in [`VISUALS.md`](VISUALS.md).
- [x] Convert the masters to WebP, wire the two banners and sixteen event
      images, and check their crops in the game (branch `art/newer-career-scenes`)
  - All 24 masters reviewed against the `VISUALS.md` rejection checklist on
    contact sheets, with the 21:9 strip marked. Close-ups of the riskiest two
    (hi-vis vests, a laptop chart) show no lettering. All 24 pass.
  - `npm run build:art` converts all 24, including the six victory scenes,
    which are converted but not used yet. Every existing WebP came out
    byte-identical.
  - The 16 events are in `EVENT_VISUALS`, each with a category and a
    description over 30 characters, built by `eventScene` from the generated
    sizes.
  - New banners: the Politician's postbag (`constituents`) and the Founder's
    `product`, with captions in `CareerSceneBanner`.
  - New engine check: every Founder, Politician, Architect and Engineer event
    has artwork.
  - Checked in the game on phone and desktop. Both banners load with no
    console or network errors.
- [x] Choose where the victory scenes go, then wire them. **Owner's decision
      (26 Nov 2026): only when the career goal was reached.**
  - `careerGoalMet(career, s)` in `lib/game/retirement.ts`: objective progress
    of at least 100%, plus a cleared loan for the Physician, Chef and
    Solicitor, whose goal cards say to clear it. That matches how the balance
    harness has always counted "reached".
  - `VICTORY_VISUALS` in `lib/ui/visuals.ts` holds one scene per career, served
    at the 1200px derivative. The Physician keeps the hospital.
  - `components/Outcome.tsx` shows "Milestone reached" over the career's scene
    only when the goal was met. Any other retirement gets the plain
    "You retired" header. Before this, every retirement showed the Physician's
    hospital, whatever the career and whether or not the goal was met.
  - 5 new engine checks:
    - every career has its own scene
    - a fresh run hasn't met its goal
    - a full bar with the loan owed doesn't count
    - a cleared loan does
    - the Politician's campaign debt doesn't block its goal
  - Checked in the browser: the `midrun` save (goal at 0%) gets the plain
    header; the `nearly-won` save after one week (goal at 100%) gets the scene.

### 7. Beta, iPhone and business features (proposal, 26 Nov 2026)

The owner wants a phone-only app (iPhone first, Android later), developed as a
beta until it ships, with a cookie/privacy policy, real login, paid careers and
a reliable social feed. Nothing below is built yet; this is the suggested
order. What exists today:
- no manifest or home-screen icon
- no cookies, network calls or server
- local profiles only
- no payments
- a deterministic social feed per career on the in-game phone

1. **Beta setup** (branch `feature/iphone-install`, off `beta`)
   - [x] A local `beta` branch exists, made from all the unmerged work. Feature
         branches are named `feature/…`, because git can't have a branch
         called `beta` alongside branches named `beta/…`. They merge into
         `beta`.
     - [x] `beta` pushed 26 Nov 2026. The beta link, which always serves the
           latest beta:
           https://earn-your-skyline-git-beta-khoshnoodfarporiya-debugs-projects.vercel.app
   - [x] Version `0.9.0-beta.1` in `lib/version.ts` and `package.json`, kept
         equal by an engine check.
   - [x] "BETA vX" badge on the title screen and in the game header.
   - [x] "What's new" changelog behind the badge (native `<dialog>`). Add an
         entry for every update a player can notice.
   - [x] Feature flags in `lib/flags.ts` (`paidCareers`, `cloudSaves`,
         `feedback`), all off and locked by an engine check.
   - [ ] Feedback button. **The owner must choose where feedback goes** (an
         email address, a form, GitHub issues). It sits behind the `feedback`
         flag.
2. **iPhone, stage A: installable web app**
   - [x] `app/manifest.ts`: standalone display, portrait, navy theme, and
         192, 512 and maskable icons.
   - [x] `app/apple-icon.png` (180px) plus the `public/icons/` PNGs, all made
         by `npm run build:art` from the brand master. The no-PNG engine check
         allows exactly these three files.
   - [x] `appleWebApp` metadata (`black-translucent`, title "Skyline") and
         `viewport` (`viewport-fit=cover`, theme colour, zoom still allowed).
   - [x] Safe areas: the body pads top, left and right by the insets, and the
         sticky status strip offsets by the top inset. The bottom was already
         handled.
   - [x] Checked at iPhone 13 size in Chromium:
     - every install tag is present
     - the manifest and all four icons load
     - "What's new" opens, and closes with Escape
     - no horizontal overflow
     - no console errors
   - [ ] Test in WebKit, the engine Safari uses. This needs Playwright's WebKit
         download, plus testing on a real iPhone ("Add to Home Screen").
   - [ ] Offline service worker. Self-host the fonts first.
   - [ ] Phone-first desktop: show the phone layout centred on large screens.
3. [ ] **Privacy policy and cookies**
   - Today nothing is tracked, so no cookie banner is legally needed yet.
   - Write the privacy policy and terms before login and payments; the App
     Store requires a privacy policy URL anyway.
   - Prefer cookieless analytics, so no consent banner is needed.
   - Have a lawyer check it.
4. [ ] **Real login and cloud saves** (needs a backend: Supabase, or Clerk +
   database)
   - email magic link plus **Sign in with Apple**, which Apple requires if
     any other social login is offered
   - "play as guest" kept
   - in-app account deletion, which Apple also requires
5. [ ] **Paid careers** (needs login)
   - **Inside an iOS app, unlocking careers must use Apple In-App Purchase**
     (Google Play Billing on Android); Stripe only works on the web.
   - RevenueCat can manage all three.
   - Suggested model: 2–3 free careers, then a one-time "All careers" unlock;
     no subscription at first.
   - Everything stays unlocked in the beta behind a flag.
6. [ ] **iPhone, stage B: App Store**
   - a Capacitor wrapper
   - an Apple Developer account
   - TestFlight for beta testers
   - App Review
7. [ ] **Social feed you can rely on** (no backend needed, can run in parallel)
   - Keep the bots deterministic and rule-driven, not live AI.
   - Every reply should cite a real fact from the player's run, checked by
     engine checks.
   - A profile per bot says who they are.
   - Label them clearly as in-game characters.
   - Live AI or player-to-player social features come later: they need a
     server, moderation and money per player.

### 8. Brand and design refresh (proposal, 26 Nov 2026)

The owner feels the design isn't good and that the logo doesn't feel
authentic. Honest read of what's there:

- **The logo is an AI raster image built from stock clichés:** a skyline,
  stairs and an upward arrow. Its edges are ragged ("EARN YOUR" is smudged),
  there is no vector, and its sticker/esports look clashes with the moody,
  photographic game art.
- **The interface still looks like the medical dashboard it started as.** The
  accent token is literally `clinical` (teal), every career shares it, and
  there are many monospace figures and text walls. It reads like a finance
  tool, not a game, while the art reads like a film.

Suggested process. Agree on the brief first, then the logo, then the UI, one
screen at a time:
1. [x] **Brand brief (one page, `docs/BRAND.md`):** drafted 26 Nov 2026, waiting on the owner's answers in its section 9
   - who it's for
   - three feeling words
   - what it must not be
   - three reference apps or games
   - one sentence on what "earning your skyline" means
2. [x] **Logo.** Owner chose "the lit window", then concept E (26 Nov 2026). Master: `art-source/branding/lit-window-mark.svg`. Every icon is rendered from it by `build:art`. The name is real text beside the mark (`components/BrandLockup.tsx`). Explore 3 directions, generate rough options with an image
   model, then rebuild the winner as a real SVG. Test it at 16px, as a 180px
   app icon, and on dark and light backgrounds. Candidate directions:
   - the lit window in a tower at night
   - a type-led "Skyline" wordmark
   - an "S" built from a building's stepped setbacks
3. [ ] **Design system refresh:**
   - [ ] a mood board taken from the existing art
   - [x] **Palette** (branch `feature/lamplight-palette`, 26 Nov 2026)
     - Lamplight `#F4B860` is the default and the Physician's accent.
     - The other careers have quiet accents: copper (Chef), ink-blue
       (Solicitor), soft violet (Founder), rose (Politician), sage
       (Architect), olive (Engineer).
     - All are set as `--accent` in `app/globals.css`; the `clinical` token
       just reads them.
     - Contrast is 6.0–9.1:1 as text on cards and 7.0–10.7:1 under the new
       dark `on-accent` ink.
     - Hard-coded teal in components now uses the variable. SVG `fill` and
       `stroke` moved into `style`, where `var()` works.
     - Screenshots of all seven careers:
       `art-source/branding/concepts/lamplight-palette-sheet.png`.
     - Open: the semantic "caution" orange `#F59E55` now sits close to
       lamplight and copper. It still carries an icon and a label, but it is
       worth separating during the design pass.
   - [x] **Type** (branch `feature/type-and-buttons`, 26 Nov 2026)
     - **Fraunces** (editorial serif, optical sizes, a little of its soft
       axis) for headings, `.display` and the title.
     - **Inter** for everything else.
     - **Numbers** (`.num`, `.t-value`) use Inter's tabular figures instead
       of IBM Plex Mono, which stays loaded but is barely used.
   - [x] **Buttons:** one system in `app/globals.css` (`@layer components`)
     - `.btn` plus `.btn-primary`, `.btn-secondary` and `.btn-quiet`
     - `.btn-lg` (52px), default (44px), `.btn-sm` (36px)
     - one focus ring
     - disabled buttons keep their shape
     - Applied to the shared `ActionButton` (every purchase card), all three
       commit buttons, alerts, the next step, quick plan, the city picker,
       begin, sign-in and the end screen.
     - The planner's +/− grew from 32px to 44px, Apple's touch minimum.
     - **The other ~170 buttons still have their own classes.** Move them
       over screen by screen.
   - [x] Before and after:
         `art-source/branding/concepts/type-and-buttons-before-after.png`.
   - [x] **Buttons, tabs and choices** (branch `feature/components`,
         26 Nov 2026)
     - 60 more buttons in 21 files moved to `.btn` (every career's Work
       screens, the phone apps, the visuals). A new `.btn-xs` (32px) is for
       inline choices in a dense row.
     - **Three shapes, three meanings,** so a player can tell what a control
       does before touching it: a rounded rectangle (`.btn`) does something;
       a pill (`.choice` + `.is-on`) picks one of a set; an underlined word
       (`.tab` in a `.tab-row`) shows another screen. Section tabs and the
       glossary tabs are now `.tab`; the post picker, "Mine only", the
       Founder's roadmap stance and the Chef's service nights are `.choice`.
     - Chips on purchase cards are a little rounder and bolder; "Owned" is
       a lit stamp with a tick.
     - A survey of 124 screens (all seven careers, phone and desktop) finds
       no horizontal overflow.
   - [x] **Second pass** (branch `feature/components-2`, 26 Nov 2026)
     - 45 more buttons moved, each picked by hand from a list of all the
       rest: 41 plain actions to `.btn` (dialog actions, the purchase
       sheet's Buy and Sell, week-review and empty-state actions, every
       career's remaining small buttons) and 3 toggles to `.choice` (target
       a bloc, assign staff to a contract, compare a market).
     - The Life category tabs (Homes, Vehicles, …) are `.tab`, with their
       icons, so all three tab rows in the game now look alike.
     - `.choice:disabled` added (dim, not-allowed), for "compare" when
       three markets are already chosen.
     - Status strip: "Time left" shows the week as a row of dots, lit for
       each block still free.
     - 131 of 196 buttons now use the shared classes. **The other ~65 keep
       their own shape on purpose:** whole-card rows (a market, a case, a
       staff member), map pins, icon buttons in the header, the bottom nav,
       the plan stepper, and inline text links. Leave them unless a screen
       redesign touches them.
   - [x] **Spacing** (branch `feature/spacing`, 26 Nov 2026)
     - One gap between the panels of a screen: `.stack` in
       `app/globals.css`, 20px on a phone and 24px from desktop. It was
       16px on every Physician screen, 20px on the Week and 24px in the
       other six careers. 50 screen wrappers in 33 files now use it.
     - The page margin on a phone is 16px, the iOS standard (it was 12px).
       The pinned commit bar and the week-plan bar match it.
     - Inside panels the padding was already consistent (headers and rows
       line up), so it was left alone.
     - **New screens: wrap the panels in `<div className="stack">`.**
4. [x] **Prototype one screen** (the iPhone Week screen) in Figma or as an
   artifact, and agree it before touching code.
   - **Agreed 26 Nov 2026** (the owner said "Build it"): a clickable canvas,
     "Skyline iPhone Week", on claude.ai (private to the owner; the link is
     in the session log). Physician, week 2, real figures from that save.
   - What it proposes, against today's Week screen (4.5 phone screens;
     the proposal is about 2, with the decision in the first):
     - **One status source.** The hero stops repeating Week, Based in and
       Practice; week and city go in the top bar, Time left becomes dots in
       the commit bar, and the strip keeps Cash, Debt and Goal.
     - **A shorter hero:** picture, practice name, one line (about 150px,
       was about 330px).
     - **"Needs you"** merges the alerts and the next step into one list,
       one row each, action inline. The next step hides itself once a
       block is assigned.
     - **Your week** follows at once: quick-plan pills, then the actions
       with 44px steppers.
     - **"If you commit"** is a 2×2 grid that fills its row.
     - **Folded rows** for the goal's paragraph, the loan, recent weeks,
       how you are, and case notes.
     - **The commit bar** shows the week as dots and names what the button
       will do ("Commit · 2 unused").
   - This covers four open items from section 5: one status source, merge
     alerts and the next step, the forecast grid, and (by folding) much of
     the onboarding weight.
5. [ ] **Roll out screen by screen** on `feature/` branches into `beta`,
   checking the browser suite each time.
   - [x] **The Week screen** (branch `feature/week-screen`, 26 Nov 2026),
     built from the prototype:
     - **Header:** "Week N · City" under the career name, on every screen
       (`Game.tsx`). The Physician's title stays in front of it.
     - **Hero** (`OverviewHero`): picture, name and one line, 150px on a
       phone (200px from `sm`). The Week / Based in / Practice facts and
       the warning badge are gone.
     - **Status strip:** Cash, Debt, Goal (with a small bar). Week and Time
       left left it.
     - **Needs you** (`components/overview/NeedsYou.tsx`): the top alerts
       and the next step in one card, one row each, action inline. It
       replaces `AlertStack` and `NextStep`, which are deleted. The
       "N blocks still unassigned" step is not shown, because the commit
       bar says it beside the button.
     - **Forecast:** fills its row at any tile count.
     - **Folded rows** (`components/ui/Fold.tsx`, native `<details>`): the
       goal, the loan with its Pay button, recent weeks, Observations and
       the case notes. Observations starts open from 1024px, where it sits
       beside the week; the rest start closed everywhere.
     - **Commit bar and the desktop commit card:** the week as dots.
       The button labels are unchanged ("Commit week", "Assign time").
     - **Result:** the Physician's week-2 Week screen on a 375px phone went
       from 3,646px (4.5 screens) to 2,441px (3.0). The prototype's "about
       2" was optimistic: the eight-action planner alone is about 870px.
       Making the planner shorter is the next lever.
   - [ ] The other screens, one at a time.
6. **From the design pack** (ChatGPT, "Earn Your Skyline - Design Pack",
   reviewed 27 Nov 2026). Take the art and the new ideas; keep our Week
   screen, type and tabs, which the pack predates.
   - [x] **Mentor intro** (branch `feature/mentor-intro`, 27 Nov 2026):
     one mentor per career (`lib/ui/mentors.ts`), three skippable cards at
     the top of a new run's first Week (`MentorIntro`), rereadable under
     "More this week". Portraits from the pack, 256px webp in
     `public/visuals/characters/mentors/`, masters in
     `art-source/visuals/characters/mentors/`.
   - [ ] Painted art: try the portraits and Life scenes first, then a
     painted banner beside a current photo at 375px before replacing any.
   - [ ] The Week review remembering people, and "Ask <mentor>" on the
     career's own screen.
   - [x] **Motion and a polish pass** (branch `feature/motion-polish`,
     27 Nov 2026): one motion vocabulary in `globals.css` (press, arrive,
     swap, unfold, sheet, tick), all off under reduced motion; and the
     fixes a 124-screen survey found. Details in COMMUNICATION.md's
     session log, "motion and polish".
   - [x] **One screen header for every career** (branch
     `feature/unify-headers`, 27 Nov 2026): `components/nav/ScreenTitle.tsx`
     (section in small capitals, serif title, one line) in all seven
     careers. The Physician's status is a card in the "Needs you" style,
     its action a secondary button, Help a quiet one. Its five section
     pictures sit under the title, captioned, like the other careers'.
   - [ ] The Life system (friends, dating, family, home). A new part of the
     game with its own save data: plan it on its own first.
7. **Easier to play** (owner's brief, 28 Nov 2026: planning a week was too
   many taps, and the game should show a new player where to go rather than
   explain in text). Order agreed: planning and the tour, then the phone and
   the icons.
   - [x] **Plan it for me** (branch `feature/easy-planning`): each week arrives
     with a recommended plan and a reason; four plans per career in one tap;
     the steppers behind "Change it yourself".
   - [x] **The first-run tour:** the mentor points at the money, the plan,
     the other plans, the commit button and the career's screens.
   - [x] **Redesign the phone and the icons,** for all seven careers (branch
     `feature/phone-redesign`): the phone's home screen, receipts and the
     second tap on risky purchases, detailed app icons, an icon for every
     activity, career emblems on tiles.
   - [x] **A lighter first screen** (branch `feature/compact-landing`): a
     one-line header, short career cards whose detail opens on the first
     tap, and less text on the sign-in screen.
   - [x] **A richer start-city screen** (branch `feature/city-picker`): the
     chosen city's photograph as the hero, a map that zooms to it with a
     beacon and an arc, twinkling cities, a photo on every city card.
   - **The beta.17 batch** (owner, 29 Nov 2026). All of it ships as ONE
     version, 0.9.0-beta.17, in ONE pull request to `main` (see
     COMMUNICATION.md, rule 10). In order:
     - [x] **A practice week** (branch `feature/practice-week`): the tour
       plays on a throwaway copy of the run; real week 1 is untouched. Plus
       a one-sentence summary at the top of the week's results.
     - [x] **Settings** (branch `feature/settings`): light / dark /
       system theme, and the language system with a picker (English only).
       Our own small module, not next-intl; see [TRANSLATION.md](TRANSLATION.md).
       Next for languages: move the text into `lib/i18n/messages/en.ts`
       screen by screen.
     - [x] **Your name and your people** (branch `feature/life-layer`):
       the same reputation and relationships in every career, kept per run
       (owner's answer, 29 Nov 2026: "No, per career": nothing carries over
       to another career). `lib/game/life.ts`.
     - [x] **Clearer conversations** (branch `feature/conversations`):
       every reply shows what it changes; a card per person; messages from
       your family and friend in every career. Not done: "what they want"
       on the card (needs authored wants per cast member).
     - [x] Physician contacts answer visits in their own voice (beta.19).
     - [x] **The Life tab, part one** (branch `feature/life-tab`): every
       career has Life, with homes (a rented room, then a first flat to a
       country estate), cars, comforts and collectibles, from the
       Physician's catalogue and art. `lib/game/lifestyle.ts`.
     - [x] **The Life tab, part two** (branch `feature/life-part-two`): a
       partner (set up by your friend; dating, living together, married),
       invented celebrities, holidays, a party at a big home, burglaries.
       `lib/game/lifeEvents.ts`.
     - [ ] **Still to come for Life:** art for "A flat of your own" (a
       building icon stands in); portraits for the partner and the invented
       celebrities; home events for the Physician (its home lives in its own
       state); children, and getting older, if the owner wants them.
     - [x] **Testers' feedback (30 Nov 2026): a fuller tutorial and "What
       now"** (branch `feature/full-tutorial`).
     - [x] **French, first session** (branch `feature/french`): see
       [TRANSLATION.md](TRANSLATION.md). About 700 entries.
     - [x] **French, the rest** (beta.18, branch `feature/purpose-and-french`):
       the two open careers' own text, about 3,500 entries in
       `fr-game.ts` and `fr-more.ts`. Left: about 30 joined sentences with
       numbers, and the five locked careers.
   - **The beta.18 batch** (owner, 30 Nov 2026, second round of testers'
     feedback: French incomplete, the game "misses being alive", the
     purpose unclear, prompts for the Physician and the Chef):
     - [x] What the game is, on the front door (`HowItWorks`).
     - [x] French for the two open careers.
     - [x] Image prompts for every missing Physician and Chef picture
       (VISUALS.md, Batches 6–10).
     - [x] Sound (the owner's first pick from the "more alive" ideas):
       `lib/ui/sound.ts`, toggles in Settings.
     - [x] Verify beta.18 at `8ced6ee` (1 Dec 2026). Build, engine and
       balance checks passed. Playwright reported 453 passed and one
       planned skip. Chromium confirmed the week cue, mute, music and
       saved settings at mobile and desktop widths.
     - [ ] Listen to beta.18 audio on a physical iPhone.
     - [ ] Next "more alive" ideas: animated moments, weekly goals, a
       mentor line after each week.
     - [x] **Visuals, part one** (branch `feature/visuals`): a picture in
       every tour stop from existing art (`lib/ui/tourArt.ts`); prompts for
       Life (Batch 4: the first flat and seven life moments) and faces for
       Life (Batch 5: ten partners, eight invented celebrities) in
       [VISUALS.md](VISUALS.md).
     - [x] Integrate the 105 generated images from Batches 4–10 (beta.19).
   - [x] **Unfinished careers locked as "Coming soon"** (branch
     `feature/lock-careers`, 29 Nov 2026): Solicitor, Founder, Politician,
     Architect, Engineer. Each opens again when it reaches the Physician's
     standard: remove `comingSoon` from its entry in
     `lib/game/careers/index.ts`. The Solicitor is first.
   - [ ] **Money and AI** (owner, 29 Nov 2026): ads, a "remove ads" upgrade
     and AI characters. Guide and order in [MONEY_AND_AI.md](MONEY_AND_AI.md);
     nothing built yet. Owner's steps first: AdSense, Stripe, an Anthropic key.
   - [x] **A longer, real tutorial** (branch `feature/tutorial`, 29 Nov
     2026). Next in the owner's order: the game-like redesign.
   - [x] **A shorter career choice** (branch `feature/career-choice`,
     29 Nov 2026).
   - [x] **A loading screen and the new logo** (branch
     `feature/loading-logo`, 29 Nov 2026). Owner's order for the rest
     (29 Nov 2026): a shorter career choice, a longer and real tutorial, a
     game-like redesign ("premium city game", same colours), then bring the
     Solicitor up to the Physician's depth, then the other careers.
   - [x] **Getting out of the phone on an iPhone** (branch
     `feature/phone-exit`, 29 Nov 2026).
   - [x] **A compact shop** (branch `feature/compact-shop`, done 29 Nov
     2026): purchase rows with a small picture, the full view one tap away;
     the Physician's three Build shops behind tabs. Agreed next: hiring by
     text message through a recruitment agency (see the session log entry
     "a compact shop").
   - [x] **Phone fixes from the owner's iPhone** (branch
     `feature/phone-fixes`, done 28 Nov 2026): how to install on an iPhone,
     "Move my progress", and the first-run tour that never appeared for
     players who had met the old mentor cards.
   - [x] **Outbreaks on the Physician's map** (branch
     `feature/outbreak-map`, done 28 Nov 2026; one difference from the plan
     below: a contained outbreak is drawn still and fainter, rather than
     grey for a week after it ends, which would need new saved state).
     Agreed with the owner as the next map piece (28 Nov 2026). Today an outbreak starts in a random city
     the Physician works in and never moves, so there is no "where it is
     going" to show. Plan: add real spread to the simulation (an active
     outbreak may jump to the nearest cities in the network each week;
     containing it lowers the chance), re-run the bot balance, then draw it:
     red marker with one slow pulse for an active outbreak (bigger for worse
     severity), an amber dashed ring and dashed arrow with the real chance
     ("1 in 4 next week") for cities at risk, grey for a week once contained.
     Never colour alone: a symbol and a word as well. Keep red for where it
     is, not the whole map.

## Dropped

_Nothing yet._
