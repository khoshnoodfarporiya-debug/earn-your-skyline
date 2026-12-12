"use client";

import { tr, trx } from "@/lib/i18n/core";
import { useEffect, useMemo, useRef, useState } from "react";
import type {
  CareerDef,
  GameEventDef,
  LedgerLine,
  RunState,
} from "@/lib/game/types";
import {
  advanceWeek,
  resolveEventChoice,
  runCommand,
  timeSpent,
  type Allocation,
} from "@/lib/game/engine";
import { med, weeklyCosts } from "@/lib/game/careers/doctor";
import {
  loadLastPlan,
  loadTaught,
  saveLastPlan,
  saveTaught,
} from "@/lib/game/save";
import { lessonFor, lessonOrderFor, lessonStatus } from "@/lib/ui/onboarding";
import { glossaryFor } from "@/lib/ui/glossary";
import { LessonCard } from "./onboarding/LessonCard";
import { GuidedTour, type TourStep } from "./onboarding/GuidedTour";
import { sectionsFor } from "@/lib/ui/navigation";
import { kitchen } from "@/lib/game/careers/chef";
import { planChoices, samePlan } from "@/lib/ui/recommend";
import { mentorFor, mentorLessonId } from "@/lib/ui/mentors";
import { Glossary } from "./onboarding/Glossary";
import { money } from "@/lib/game/format";
import { SectionBanner } from "./visuals/SectionBanner";
import { titleFor } from "@/lib/game/medical/progression";
import { deriveAlerts } from "@/lib/ui/alerts";
import { nextStep } from "@/lib/ui/guidance";
import { sectionOf, screenOf, type ScreenId, type SectionId } from "@/lib/ui/navigation";
import { CareerBadge } from "./Icons";
import { MedIcon } from "./visuals/MedIcon";
import { PrimaryNav } from "./nav/PrimaryNav";
import { SectionNav } from "./nav/SectionNav";
import { ScreenHeader } from "./nav/ScreenHeader";
import { whatChanged, type WeekChanges } from "@/lib/ui/whatChanged";

/** Screens whose illustrated banner already states section, title and purpose. */
import { Overview } from "./overview/Overview";
import { WeeklyPlanRail } from "./plan/WeeklyPlanRail";
import {
  WeeklyPlanSheet,
  WeeklyPlanTrigger,
} from "./plan/WeeklyPlanSheet";
import { WeekReview } from "./WeekReview";
import { Outcome } from "./Outcome";
import { BuildPanel } from "./medical/BuildPanel";
import { StaffPanel } from "./medical/StaffPanel";
import { SuppliesPanel } from "./medical/SuppliesPanel";
import { CasesPanel } from "./medical/CasesPanel";
import { CitiesPanel } from "./medical/CitiesPanel";
import { OutbreakPanel } from "./medical/OutbreakPanel";
import { CareerPanel } from "./medical/CareerPanel";
import { StandingPanel } from "./medical/StandingPanel";
import { PeoplePanel } from "./medical/PeoplePanel";
import { TimelinePanel } from "./medical/TimelinePanel";
import { ContractsPanel } from "./medical/ContractsPanel";
import { TeamPanel } from "./medical/TeamPanel";
import { MoneyPanel } from "./medical/MoneyPanel";
import { RivalsPanel } from "./medical/RivalsPanel";
import { CrisisPanel } from "./medical/CrisisPanel";
import { SetbackPanel } from "./medical/SetbackPanel";
import { OperationPanel } from "./careers/OperationPanel";
import { FounderScreens } from "./careers/FounderScreens";
import { PoliticianScreens } from "./careers/PoliticianScreens";
import { ArchitectScreens } from "./careers/ArchitectScreens";
import { EngineerScreens } from "./careers/EngineerScreens";
import { ChefScreens } from "./careers/ChefScreens";
import { LawyerScreens } from "./careers/LawyerScreens";
import { HomeMap } from "./careers/HomeMap";
import { CharacterPanel } from "./medical/CharacterPanel";
import { RetirementDialog } from "./RetirementDialog";
import {
  retire,
  retirementSummary,
  type RetirementSummary,
} from "@/lib/game/retirement";
import { archiveCharacter } from "@/lib/game/save";
import { backgroundOf } from "@/lib/game/backgrounds";
import { netWorth } from "@/lib/game/careers/doctor";
import { cityOf } from "@/lib/game/medical/cities";
import { GrowthPanel } from "./medical/GrowthPanel";
import { LifePanel } from "./medical/LifePanel";
import { SharedLifeScreen } from "./careers/SharedLifeScreen";
import { phoneOf, unreadTotalIn } from "@/lib/ui/phoneAccess";
import { unreadLife } from "@/lib/game/life";
import { armMusic, play } from "@/lib/ui/sound";
import { Phone } from "./phone/Phone";
import { BetaBadge } from "./BetaBadge";
import { Settings } from "./Settings";
import { WhatNow } from "./nav/WhatNow";
import { tourArt } from "@/lib/ui/tourArt";

/** Handset glyph for the shell button. */
function PhoneIcon() {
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
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10.5 5.5h3M11 18.5h2" />
    </svg>
  );
}

/** Each tab in a few words, for the tour of every tab. */
const SECTION_LINE: Partial<Record<SectionId, string>> = {
  work: "where the job happens",
  world: "the city around you",
  career: "you, rather than the business",
  life: "what the money is for",
};

/** A screen's name and what it is for, from the navigation. */
const screenLabel = (id: ScreenId) => tr("the {label} screen", { label: trx(screenOf(id).label) });
const screenPurpose = (id: ScreenId) => trx(screenOf(id).purpose);

interface PendingWeek {
  week: number;
  ledger: LedgerLine[];
  event: { def: GameEventDef; body: string } | null;
  /**
   * What moved this week and why, diffed at commit time.
   *
   * Computed here rather than in the dialog because it needs the state as it
   * was *before* the week resolved, and by the time the dialog renders that
   * state no longer exists anywhere.
   */
  changes: WeekChanges;
}

interface GameProps {
  career: CareerDef;
  state: RunState;
  setState: (s: RunState) => void;
  onMenu: () => void;
  onRestart: () => void;
}

/**
 * A throwaway copy of the run for the practice week. A different seed, so
 * practising does not show the player what their real week 1 will bring.
 */
function practiceCopy(state: RunState): RunState {
  const copy = structuredClone(state);
  copy.seed = (state.seed ^ 0x5bd1e995) >>> 0;
  return copy;
}

/**
 * THE PRACTICE WEEK (owner, 29 Nov 2026: the tutorial "should not waste the
 * first week"). A new run's tour plays on a copy of the run that is never
 * saved; when it ends ("Start for real", Skip, or the banner), the real run
 * comes back exactly as it was, week 1 untouched. "Practice a week again"
 * on the Week screen does the same from wherever the run is.
 *
 * The two are separate mounts of `GameScreen` (`key`), so the plan, the
 * open screen and the tour all start clean when the real run returns.
 */
export function Game(props: GameProps) {
  const { state } = props;
  const [practice, setPractice] = useState<RunState | null>(null);
  /* Decided once, after mount: the taught list lives in the browser's
     storage, which the server render cannot read. */
  const [decided, setDecided] = useState(false);
  useEffect(() => armMusic(), []);
  useEffect(() => {
    const first =
      !!mentorFor(state.careerId) &&
      state.history.length === 0 &&
      !loadTaught().includes(mentorLessonId(state.careerId));
    if (first) setPractice(practiceCopy(state));
    setDecided(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const endPractice = () => {
    /* Taught: the tour, and the career's "first week" lesson the tour has
       just covered, so real week 1 does not teach it a second time. */
    const first = lessonOrderFor(state.careerId)[0];
    const ids = [mentorLessonId(state.careerId), ...(first ? [first] : [])];
    saveTaught([...new Set([...loadTaught(), ...ids])]);
    setPractice(null);
  };
  if (!decided) return null;
  if (practice) {
    return (
      <GameScreen
        key="practice"
        {...props}
        state={practice}
        setState={setPractice}
        practice
        onEndPractice={endPractice}
      />
    );
  }
  return (
    <GameScreen
      key="real"
      {...props}
      onPractice={
        mentorFor(state.careerId) ? () => setPractice(practiceCopy(state)) : undefined
      }
    />
  );
}

/**
 * Shell only: routing, the week transaction, and the header. Every screen is
 * its own component so this file stays a map of the game rather than the game
 * itself.
 */
function GameScreen({
  career,
  state,
  setState,
  onMenu,
  onRestart,
  practice = false,
  onEndPractice,
  onPractice,
}: GameProps & {
  /** This mount is the practice week: a copy, never saved. */
  practice?: boolean;
  onEndPractice?: () => void;
  /** Start a practice week from the real run. */
  onPractice?: () => void;
}) {
  const [alloc, setAlloc] = useState<Allocation>({});
  /*
   * What was committed last week, so the player can repeat it in one tap.
   *
   * Seeded from its own storage key rather than from the save, because most
   * sessions start by resuming — offering "repeat last week" only after you
   * have already played a week in this sitting would withhold the button
   * exactly when it is most wanted.
   *
   * Read lazily so the server render and the first client render agree; a
   * localStorage read in the initial value would not hydrate.
   */
  const [lastWeek, setLastWeek] = useState<Allocation | null>(null);
  useEffect(() => {
    setLastWeek(loadLastPlan(career.id));
  }, [career.id]);
  const [pending, setPending] = useState<PendingWeek | null>(null);
  /*
   * PLAN IT FOR ME. Each week arrives with the recommended plan filled in
   * (`lib/ui/recommend.ts`), so a player can simply commit. Once per week:
   * a player who clears the plan gets an empty week, not a refill. A stored
   * "0" turns it off; null until read, so nothing is filled on the server
   * render or before the preference is known.
   */
  const [autoplan, setAutoplan] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setAutoplan(window.localStorage.getItem("career-tycoon:autoplan:v1") !== "0");
    } catch {
      setAutoplan(true);
    }
  }, []);
  const filledWeek = useRef<number | null>(null);
  /* The plan the game filled in, so it can keep it current (a Chef who buys
     produce gets services) until the player changes it themselves. */
  const autoFilled = useRef<Allocation | null>(null);
  const [screen, setScreen] = useState<ScreenId>("overview");
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [phoneOpen, setPhoneOpen] = useState(false);
  /* Which app the handset opens on. Screens set it when they "make a call"
     — the larder ringing a supplier, the brigade ringing the agency. */
  const [phoneApp, setPhoneApp] = useState<
    import("./phone/PhoneShell").PhoneApp | undefined
  >(undefined);
  const openPhoneOn = (app?: import("./phone/PhoneShell").PhoneApp) => {
    setPhoneApp(app);
    setPhoneOpen(true);
  };
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  /* The weekly plan sheet — the phone-sized door to the same allocation the
     Week screen edits. Openable from every screen but the Week itself. */
  const [planOpen, setPlanOpen] = useState(false);
  const planButtonRef = useRef<HTMLButtonElement>(null);
  /*
   * Which lessons the player has closed.
   *
   * Read lazily in an effect rather than in the initial value, for the same
   * reason as `lastWeek`: a localStorage read during the first render makes
   * the server and client markup disagree and hydration fails.
   */
  const [taught, setTaught] = useState<string[]>([]);
  useEffect(() => {
    setTaught(loadTaught());
  }, []);
  const teach = (id: string) => {
    const next = [...new Set([...taught, id])];
    setTaught(next);
    saveTaught(next);
  };
  const reopen = (id: string) => {
    const next = taught.filter((x) => x !== id);
    setTaught(next);
    saveTaught(next);
  };
  /* Null until the player asks. Opening it computes a summary and writes
     nothing; only `confirmRetire` touches the run. */
  const [retireSummary, setRetireSummary] = useState<RetirementSummary | null>(
    null,
  );
  const phoneButtonRef = useRef<HTMLButtonElement>(null);
  const glossaryButtonRef = useRef<HTMLButtonElement>(null);
  /**
   * Focus lands here when the weekly review closes. Not the commit button:
   * committing empties the allocation, which disables it, and a disabled
   * element cannot take focus — so focus would fall to <body> and a keyboard
   * user would lose their place entirely.
   */
  const mainRef = useRef<HTMLElement>(null);

  const budget = career.timeBudget(state);
  const spent = timeSpent(career, alloc);
  useEffect(() => {
    if ((!practice && autoplan !== true) || state.outcome) return;
    if (filledWeek.current === state.week) return;
    filledWeek.current = state.week;
    if (spent > 0) return;
    const best = planChoices(career, state, budget)[0];
    if (best) {
      setAlloc(best.alloc);
      autoFilled.current = best.alloc;
    }
    // Once per week, on arrival: deliberately not on every change of state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplan, practice, state.week]);
  /* Between arrival and commit the run can change (a purchase, a hire). While
     the week is still exactly the plan the game filled in, follow the new
     recommendation; once the player has changed it, it is theirs. */
  useEffect(() => {
    const was = autoFilled.current;
    if (autoplan !== true || !was || !samePlan(alloc, was)) return;
    const best = planChoices(career, state, budget)[0];
    if (best && !samePlan(best.alloc, alloc)) {
      setAlloc(best.alloc);
      autoFilled.current = best.alloc;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, budget]);
  const briefing = useMemo(
    () => career.briefing(state, alloc),
    [career, state, alloc],
  );
  const alerts = useMemo(() => deriveAlerts(state), [state]);
  /* What a lesson needs to know about the run, beyond the state itself. */
  const teachCtx = useMemo(
    () => ({ allocated: spent, hasReport: state.history.length > 0 }),
    [spent, state.history.length],
  );
  const lesson = useMemo(
    () => lessonFor(screen, state, teachCtx, taught),
    [screen, state, teachCtx, taught],
  );
  /*
   * THE TOUR. The mentor walks the practice week by pointing: where the
   * money is, the plan, how to change it, the commit button (`GuidedTour`).
   * It only runs in the practice week (see `Game`), which is filed in the
   * taught list under the mentor's id when it ends, so it starts by itself
   * once per career for this player.
   */
  const mentor = mentorFor(state.careerId);
  const mentorId = mentorLessonId(state.careerId);
  const [tourStep, setTourStep] = useState<number | null>(null);
  /*
   * THE PRACTICE WEEK'S ONE REAL TASK (owner's testers, 30 Nov 2026: the
   * tutorial did not say "what should we do or what can we do"). The most
   * urgent thing the game can see on arrival, with a screen to fix it on:
   * a new Chef's empty larder. Read once, when the practice opens, so doing
   * it does not shift the steps under the player's feet.
   */
  const [firstTask] = useState(() => {
    if (!practice) return null;
    return (
      deriveAlerts(state).find(
        (a) => a.severity === "critical" && a.destination !== "overview",
      ) ?? null
    );
  });
  const tourWeek = useRef<number | null>(null);
  useEffect(() => {
    if (practice && mentor) {
      tourWeek.current = state.week;
      setTourStep(0);
    }
    // Once, when the practice week opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* Ending the tour ends the practice: the real run comes back. */
  const endTour = () => {
    setTourStep(null);
    if (practice) onEndPractice?.();
    else teach(mentorId);
  };
  /*
   * THE TOUR'S STEPS (longer since 29 Nov 2026: the owner found six one-line
   * steps taught nothing). Every sentence is either this career's own words
   * (its objective, its activities' labels, its mentor's lines) or a rule
   * every career's engine applies, so the tour never promises a mechanic
   * that is not there. Order: who and what for, the numbers, the week, the
   * plans, what to focus on, the commit, then the review and where to go.
   */
  const plannedLines = Object.entries(alloc)
    .filter(([, n]) => (n ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .map(([id, n]) => {
      const label = career.actions.find((a) => a.id === id)?.label ?? id;
      return `${n} × ${tr(label)}`;
    });
  const tourSteps: TourStep[] = mentor
    ? state.careerId === "chef"
      ? [
          {
            title: tr("Let's open your kitchen"),
            text: tr("Nothing you do here counts. Try one service week, then your real week 1 starts with your cash untouched."),
          },
          {
            target: "chef-ready",
            screen: "overview",
            title: tr("Stock the kitchen"),
            text: tr("Press Order portions below. It buys a standard crate for the price shown. Prep improves capacity; it does not buy food."),
          },
          {
            target: "plan",
            title: tr("Work, prep and rest"),
            text: tr("The steady plan opens two services and leaves time for prep and rest. The brigade's capacity is shared by all services; adding services does not add cooks."),
          },
          {
            target: "commit",
            title: tr("Play the week"),
            text: tr("Check your stock, then commit. You'll see takings, costs and the kitchen's operating result."),
            waitFor: "Tap Commit week",
          },
          {
            title: tr("Read your result"),
            text: tr("Operating profit includes the food used and wasted. Cash also changes when you buy stock or equipment. Your next milestone stays on the Week screen."),
          },
          {
            screen: "overview",
            title: tr("Now for real"),
            text: tr("Start with your first customers. Learn the menu, hiring and the city as you grow. You can explore every tab whenever you like."),
          },
        ]
      : [
        {
          title: tr("Hi, I'm {name}", { name: mentor.name }),
          text: tr("I've done this job. Let's play a practice week together, one thing at a time."),
          points: [
            "This is a copy of your game. Nothing you do here counts, so try things.",
            "When it's over, your real week starts exactly as it is now: same cash, nothing spent.",
            "You can go back, or skip, whenever you like.",
          ],
        },
        {
          target: "status",
          title: tr("What you're playing for"),
          text: career.objective(state).text,
        },
        {
          target: "status",
          title: tr("Your numbers"),
          text: tr("This strip stays at the top of every screen."),
          points: [
            "Cash is what you can spend right now. Every week some of it goes on fixed costs, even in a quiet week.",
            "What you owe is part of your goal: clear it and keep growing.",
            "Burnout rises with work and falls with rest. The higher it gets, the worse you do the job.",
          ],
        },
        {
          target: "plan",
          title: tr("A week is {budget} blocks of your time", { budget: budget }),
          text: plannedLines.length
            ? "I've planned this one for you. Each block is one thing you do this week:"
            : "Each block is one thing you do this week. Put them into the activities below.",
          points: plannedLines.length ? plannedLines.slice(0, 5) : undefined,
        },
        {
          target: "choices",
          title: tr("Other ways to spend the week"),
          text: tr("One tap swaps the whole plan:"),
          points: [
            "Steady week: a balance of work and rest. Good most weeks.",
            (state.careerId === "politician" ? "Campaign hard" : "Push for money") + ": more work, more to show for it, more burnout.",
            "Invest in growth: time on getting better, less money now.",
            "Rest up: when burnout is high, this brings it down.",
          ],
        },
        {
          title: tr("The one rule of this job"),
          text: career.distinctRule,
        },
        {
          title: tr("What to focus on"),
          text: mentor.lines[1],
          points: mentor.focus,
        },
        ...(firstTask
          ? [
              {
                title: tr("Before you play: one thing"),
                text: `${firstTask.title}. ${firstTask.detail}`,
                points: [
                  "I'll take you to the screen where you fix it. Try it there: it's practice.",
                  "Then press Next, and I'll bring you back to plan the week.",
                ],
              },
              {
                screen: firstTask.destination,
                title: tr("Here: {actionLabel}", { actionLabel: trx(firstTask.actionLabel) }),
                text: tr("This is {v0}. {v1}", { v0: screenLabel(firstTask.destination), v1: screenPurpose(firstTask.destination) }),
                points: ["Do it now, then press Next."],
              },
              {
                screen: "overview",
                title: tr("Back to your week"),
                text: tr("Your plan has caught up with what you just did. Have a look, then play the week."),
              },
            ]
          : []),
        {
          target: "commit",
          title: tr("Play the week"),
          text: tr("Happy with the plan? Commit the week. It plays out, and you see exactly what happened and why. It's practice, so don't worry about getting it right."),
          waitFor: "Tap Commit week",
        },
        {
          title: tr("That was your practice week"),
          text: tr("The review you just read is how you learn this job. Every week, look at what changed and why."),
          points: [
            mentor.lines[2],
            "The top line of the review says in one sentence how the week went.",
            "Each week arrives planned. Change the plan when the review shows you a problem.",
          ],
        },
        /* WHAT YOU CAN DO: a visit to every tab, each shown while I talk
           about it, with what each of its screens is for. */
        ...sectionsFor(state.careerId)
          .filter((sec) => sec.id !== "week")
          .map((sec) => ({
            target: `nav-${sec.id}`,
            screen: sec.screens[0].id,
            title: tr("{label}: {line}", {
              label: tr(sec.label),
              line: tr(SECTION_LINE[sec.id] ?? "more of your career"),
            }),
            text: sec.screens.length > 1 ? tr("Its screens, along the top:") : tr(sec.screens[0].purpose ?? ""),
            points:
              sec.id === "life"
                ? [
                    "Your name: what people say about you. It has to be held.",
                    "Your people: rest blocks are time with them; they write to you on the phone.",
                    "Homes, cars and comforts: each eases burnout and raises your name, and costs upkeep every week.",
                  ]
                : sec.screens.length > 1
                  ? sec.screens
                      .slice(0, 6)
                      .map((sc) => tr("{label}: {line}", { label: tr(sc.label), line: tr(sc.purpose) }))
                  : undefined,
          })),
        ...(phoneOf(state)
          ? [
              {
                target: "phone",
                screen: "overview",
                title: tr("Your phone: the people"),
                text: tr("Messages from people who want something from you, the news, and your public posts."),
                points: [
                  "Every reply shows what it changes before you pick it.",
                  "Tap someone's face to see who they are and how they feel about you.",
                  "Your family and friends write too. Rest blocks are time with them.",
                ],
              },
            ]
          : []),
        {
          title: tr("Whenever you're lost"),
          text: tr("My advice stays under \"Advice from\" on the Week screen, with \"Practice a week again\" to replay all of this."),
          points: ["\"Needs you\" at the top of the Week screen always says what is most urgent, with a button that goes there."],
        },
        {
          title: tr("Now for real"),
          text: tr("Your real career starts now, with everything as it was before the practice: your full cash, and week 1 still to play."),
        },
      ]
    : [];
  /* The step that waits for the commit; the steps after it happen once the
     week has played. */
  const COMMIT_STEP = tourSteps.findIndex((t) => t.waitFor);
  /* A picture of each screen the tour opens (lib/ui/tourArt.ts). */
  for (const st of tourSteps) {
    if (st.screen && st.screen !== "overview" && !st.image) st.image = tourArt(state.careerId, st.screen) ?? undefined;
  }
  /* The commit step waits for the commit itself: the week moving on. */
  useEffect(() => {
    if (tourStep === COMMIT_STEP && tourWeek.current !== null && state.week > tourWeek.current) {
      if (tourSteps.length > COMMIT_STEP + 1) setTourStep(COMMIT_STEP + 1);
      else endTour();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.week]);
  /* A step that shows a screen opens it (the tour of every tab). */
  useEffect(() => {
    const want = tourStep !== null ? tourSteps[tourStep]?.screen : undefined;
    if (want && want !== screen) setScreen(want as ScreenId);
    // Only when the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourStep]);
  const showMentor = tourStep !== null;
  const step = useMemo(() => {
    const s = nextStep(state, alloc, spent, budget, state.history.length > 0);
    return s && !dismissed.includes(s.id) ? s : null;
  }, [state, alloc, spent, budget, dismissed]);

  const dispatch = (cmd: string, arg: string) => {
    const next = runCommand(career, state, cmd, arg);
    /* Money going out on a purchase or a hire: the register's ching. */
    if ((next.r.cash ?? 0) < (state.r.cash ?? 0)) play("spend");
    setState(next);
  };

  const commit = () => {
    const result = advanceWeek(career, state, alloc);
    /* The week turning over, then how it went: up or down in cash. */
    const unreadOf = (x: RunState) => {
      const ph = phoneOf(x);
      return (ph ? unreadTotalIn(ph) : 0) + unreadLife(x);
    };
    play("commit");
    const improved = state.careerId === "chef"
      ? (kitchen(result.state).opening?.lastProfit ?? 0) >= 0
      : (result.state.r.cash ?? 0) >= (state.r.cash ?? 0);
    play(improved ? "good" : "bad");
    if (result.event) play("event");
    else if (unreadOf(result.state) > unreadOf(state)) play("message");
    setState(result.state);
    setLastWeek(alloc);
    if (!practice) saveLastPlan(career.id, alloc);
    setAlloc({});
    setPending({
      week: state.week,
      ledger: result.ledger,
      event: result.event,
      changes: whatChanged(state, result.state, result.ledger),
    });
  };

  /**
   * Open the retirement summary. Read-only by construction — `retirementSummary`
   * computes from state and returns; nothing here mutates the run.
   */
  const openRetirement = () => {
    if (!m) return;
    setRetireSummary(
      retirementSummary(state, {
        careerLabel: career.label,
        name: titleFor(m),
        backgroundLabel: backgroundOf(state)?.label ?? "No background",
        path: m.qualifications.length > 1 ? "Specialist" : null,
        netWorth: netWorth(state),
        cities: m.cities.map((c) => cityOf(c).name),
        businesses: m.facilities.length,
      }),
    );
  };

  const confirmRetire = (note: string) => {
    if (!retireSummary) return;
    const next = runCommand(career, state, "noop", "");
    const archived = retire(next, retireSummary, note);
    archiveCharacter(archived);
    setRetireSummary(null);
    setState(next);
  };

  const resolveChoice = (index: number) => {
    if (!pending?.event) return;
    setState(resolveEventChoice(career, state, pending.event.def, index));
    setPending(null);
  };

  // The week review always plays out first — a run that ends on a lawsuit
  // should show you the lawsuit before it shows you the obituary.
  if (state.outcome && !pending) {
    return (
      <Outcome
        career={career}
        state={state}
        onRestart={onRestart}
        onMenu={onMenu}
      />
    );
  }

  const m = state.careerId === "doctor" ? med(state) : null;
  /* The Physician can move cities, so read where the practice is now; every
     other career stays where its run began. */
  const homeCityName = m
    ? cityOf(m.homeCity).name
    : (career.startCities?.find((c) => c.id === state.startCity) ??
        career.startCities?.[0])?.name;
  const activeSection = sectionOf(screen, state.careerId).id;
  /* The phone is career-aware now: any career that carries one gets the
     button, the badge and the handset. One without one gets nothing, which
     is absence rather than breakage. */
  const phone = phoneOf(state);
  /* With your family's and friend's messages (lib/game/life.ts). */
  const unread = (phone ? unreadTotalIn(phone) : 0) + unreadLife(state);
  const hasGlossary = glossaryFor(state.careerId).length > 0;

  // Route alerts to the destination that fixes them, so a badge on a nav
  // item always corresponds to something actionable inside it.
  const badges: Partial<
    Record<
      SectionId,
      { severity: "critical" | "warning" | "info"; count: number }
    >
  > = {};
  const screenBadges: Partial<
    Record<
      ScreenId,
      { severity: "critical" | "warning" | "info"; count: number }
    >
  > = {};
  for (const alert of alerts) {
    const target = sectionOf(alert.destination, state.careerId).id;
    const existing = badges[target];
    if (!existing) {
      badges[target] = { severity: alert.severity, count: 1 };
    } else {
      existing.count += 1;
      if (alert.severity === "critical") existing.severity = "critical";
    }
    const existingScreen = screenBadges[alert.destination];
    if (!existingScreen) {
      screenBadges[alert.destination] = { severity: alert.severity, count: 1 };
    } else {
      existingScreen.count += 1;
      if (alert.severity === "critical") existingScreen.severity = "critical";
    }
  }

  return (
    /* Overview carries both the nav bar and the sticky commit bar, so it
       needs more bottom clearance than the other screens. */
    /*
     * The map screen gets a wider container than the rest of the game. Every
     * other screen is a column of text and controls that reads badly past
     * ~1150px; the map is the one thing that wants all the room it can get,
     * and side-by-side with the intelligence panel inside a 6xl column left
     * it about 700px wide — small enough that the cities crowded.
     */
    <div
      /* The career accent: globals.css keys --accent off this attribute, and
         the `clinical` token reads it, so everything active, owned or
         pressable takes this career's colour from here down. */
      data-career={state.careerId}
      className={`mx-auto px-4 pt-3 sm:px-6 sm:pt-6 md:pb-10 ${
        screen === "cities" ? "max-w-[1680px]" : "max-w-6xl"
      } ${screen === "overview" ? "pb-36" : "pb-24"}`}
    >
      {tourStep !== null &&
        mentor &&
        !pending &&
        !retireSummary &&
        !phoneOpen &&
        !glossaryOpen &&
        !planOpen &&
        (screen === "overview" || tourStep > COMMIT_STEP || !!tourSteps[tourStep]?.screen) && (
          <GuidedTour
            mentor={mentor}
            steps={tourSteps}
            step={tourStep}
            onNext={() =>
              tourStep + 1 < tourSteps.length ? setTourStep(tourStep + 1) : endTour()
            }
            /* Back, except onto the commit step once the week has played. */
            onBack={
              tourStep > 0 && tourStep !== COMMIT_STEP + 1
                ? () => setTourStep(tourStep - 1)
                : undefined
            }
            onSkip={endTour}
            skipLabel={practice ? tr("Skip practice") : undefined}
            doneLabel={practice ? tr("Start for real") : undefined}
          />
        )}

      {practice && (
        <div
          role="note"
          className="mb-3 flex items-center gap-3 rounded-form border border-gold/40 bg-gold-tint px-3 py-2"
        >
          <p className="min-w-0 flex-1 text-[13px] leading-snug text-ink">
            <span className="sign mr-1.5 text-[11px] text-gold">{tr("Practice week")}</span>
            {tr("A copy of your game. Nothing here is saved.")}
          </p>
          <button
            type="button"
            onClick={endTour}
            className="btn btn-sm btn-secondary shrink-0"
          >
            {tr("Start for real")}
          </button>
        </div>
      )}

      {retireSummary && (
        <RetirementDialog
          summary={retireSummary}
          state={state}
          onCancel={() => setRetireSummary(null)}
          onConfirm={confirmRetire}
        />
      )}

      {/* ------------------------------------------------------------ header */}
      <header className="mb-3 flex items-center gap-3">
        <button
          onClick={onMenu}
          /* `min-w-0` lets the name and the "Week · City" line truncate
             instead of pushing the phone button off a 375px screen. */
          className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-form px-1 text-left transition hover:opacity-75"
        >
          <span className="text-clinical">
            <CareerBadge name={career.icon} size="sm" />
          </span>
          <span className="min-w-0">
            <span className="display block truncate text-[15px] leading-tight">
              {trx(career.label)}
            </span>
            {/* Where and when, in one line under the name. The Week screen's
                hero used to repeat both; this is now the one place they live,
                and it is on every screen, not only the Week. */}
            <span className="num block truncate text-[12px] text-ink-soft">
              {m && <span className="hidden text-clinical sm:inline">{titleFor(m)} · </span>}
              {practice ? tr("Practice week") : tr("Week {week}", { week: state.week })}
              {homeCityName ? ` · ${homeCityName}` : ""}
            </span>
          </span>
          <span className="sr-only">{tr("Back to career select")}</span>
        </button>

        <BetaBadge className="shrink-0" compact />

        <div className="ml-auto hidden lg:block">
          <PrimaryNav
            active={activeSection}
            careerId={state.careerId}
            onNavigate={setScreen}
            badges={badges}
          />
        </div>

        {/* Every career with a vocabulary of its own gets the control that
            explains it. The gate used to be `m &&`, which is why two of the
            three careers had no way to look a word up. */}
        {hasGlossary && (
          <button
            ref={glossaryButtonRef}
            onClick={() => setGlossaryOpen(true)}
            aria-haspopup="dialog"
            className="ml-auto flex min-h-[44px] min-w-[44px] items-center justify-center rounded-form border border-rule bg-card text-ink-soft transition hover:border-clinical hover:text-clinical lg:ml-3"
          >
            <MedIcon name="certificate" className="h-5 w-5" />
            <span className="sr-only">{tr("What the words mean")}</span>
          </button>
        )}

        {/* Settings: the look and the language. Pushed right when there is no
            glossary button to do it. */}
        <Settings className={hasGlossary ? "" : "ml-auto lg:ml-3"} />

        {phone && (
          <button
            ref={phoneButtonRef}
            data-tour="phone"
            onClick={() => openPhoneOn()}
            aria-haspopup="dialog"
            className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-form border border-rule bg-card text-ink-soft transition hover:border-clinical hover:text-clinical"
          >
            <PhoneIcon />
            {unread > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-alarm px-1 text-[12px] font-bold leading-none text-on-alarm">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
            <span className="sr-only">
              {unread > 0 ? tr("Open phone — {unread} unread", { unread: unread }) : tr("Open phone")}
            </span>
          </button>
        )}
      </header>

      {/* What now: the most urgent thing, on every screen but the Week,
          which has "Needs you" (owner's testers, 30 Nov 2026). */}
      {screen !== "overview" && (
        <WhatNow screen={screen} alerts={alerts} step={step} onNavigate={setScreen} />
      )}

      {screen !== "overview" && (
        <SectionNav
          active={screen}
          careerId={state.careerId}
          onNavigate={setScreen}
          badges={screenBadges}
        />
      )}

      {/*
        * Phase 4: the plan rides beside the decision on desktop. Every screen
        * except two gets the two-column grid — the Week already IS the plan,
        * and the map wants the whole stage (its right rail becomes city
        * intelligence when the World shell lands).
        */}
      <div
        className={
          screen !== "overview" && screen !== "cities"
            ? "lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-6"
            : undefined
        }
      >
      <main ref={mainRef} tabIndex={-1} className="min-w-0 outline-none">
        {/* Re-keyed on the screen, so each one arrives (180ms fade and a 5px
            rise) rather than cutting in. Inside <main>, so focus and the
            ref that the review returns focus to are untouched. */}
        <div key={screen} className="screen-in">
        {/*
         * A crisis outranks the screen you happen to be on.
         *
         * Above the switch rather than inside it: a multi-week crisis is the
         * thing that most needs a decision, and a system the player has to go
         * looking for is one they will leave until it escalates — which is
         * precisely the failure mode the escalation rules punish.
         */}
        {/* A setback outranks even a crisis: it is the state most likely to
            be mistaken for a game over, so the way out is the first thing on
            screen. */}
        {(state.setbacks ?? []).length > 0 && (
          <div className="mb-4">
            <SetbackPanel state={state} dispatch={dispatch} />
          </div>
        )}
        {(state.crises ?? []).length > 0 && (
          <div className="mb-4">
            <CrisisPanel state={state} dispatch={dispatch} />
          </div>
        )}
        {/*
         * The lesson for this screen, above everything it describes.
         *
         * Below the setback and crisis panels though — a player being taught
         * what a time block is while their licence is suspended has a more
         * pressing problem than vocabulary.
         */}
        {/* The tour first, the lesson after: the week's lesson card waits
            until the mentor has shown the player around. */}
        {lesson && !showMentor && (
          <div className="mb-4">
            <LessonCard
              lesson={lesson}
              onDismiss={() => teach(lesson.id)}
              onNavigate={setScreen}
            />
          </div>
        )}
        {screen === "overview" && (
          <Overview
            career={career}
            state={state}
            alloc={alloc}
            budget={budget}
            spent={spent}
            briefing={briefing}
            alerts={alerts}
            step={step}
            onAllocate={setAlloc}
            lastWeek={lastWeek}
            onCommit={commit}
            onNavigate={setScreen}
            onDismissStep={(id) => setDismissed((d) => [...d, id])}
            onPayLoan={() => dispatch("payLoan", "")}
            dispatch={dispatch}
            onFindCook={() => openPhoneOn("agency")}
            onShowAround={practice ? undefined : onPractice}
          />
        )}

        {/*
         * The one screen a career that is not the Physician has.
         *
         * Placed here for two reasons found the hard way. It must sit outside
         * the `{m && …}` gate below, because everything in there reads medical
         * state that is null for a Chef — inside it, the panel rendered
         * nothing at all. And it must sit outside the header, because the
         * career name is itself a <button>: nested inside it, every "buy"
         * control was a button within a button, which React flagged as a
         * hydration error and which sent the first click to the back-to-menu
         * handler instead of the kitchen.
         */}
        {screen === "operation" && (
          <OperationPanel state={state} onCommand={dispatch} />
        )}
        {/* The Founder's three, on the same terms as the two careers below:
            venture state rather than medical state, and outside the header's
            button. */}
        <FounderScreens screen={screen} state={state} onCommand={dispatch} />
        <PoliticianScreens screen={screen} state={state} onCommand={dispatch} />
        <ArchitectScreens screen={screen} state={state} onCommand={dispatch} />
        <EngineerScreens screen={screen} state={state} onCommand={dispatch} />
        {/* The Chef's five screens, for the same two reasons: they read
            kitchen state, not medical state, and they must not be nested
            inside the header's button. */}
        <ChefScreens
          screen={screen}
          state={state}
          onCommand={dispatch}
          onCall={openPhoneOn}
        />
        {/* And the Solicitor's four, on the same terms — practice state, and
            outside the header's button. */}
        <LawyerScreens
          screen={screen}
          state={state}
          onCommand={dispatch}
          onCall={openPhoneOn}
        />
        {screen === "home" && <HomeMap state={state} />}
        {/* Life, for every career but the Physician, whose own is below. */}
        {!m && screen === "life" && <SharedLifeScreen state={state} dispatch={dispatch} />}

        {m && (
          <>
            {/*
             * Where you are, what is true here, and the one thing worth doing
             * about it. Computed per screen from the actual run — see
             * `lib/ui/orientation.ts`.
             */}
            {screen !== "overview" && (
              <ScreenHeader
                state={state}
                screen={screen}
                onNavigate={setScreen}
              />
            )}

            {/*
             * One picture under the title, never per subsection, the way every
             * other career's screens show theirs (Nov 2026: it used to carry
             * the title itself, and the header below it went compact).
             * Only screens with registered artwork get one; the rest keep
             * their existing headers, which is why this is a lookup and not a
             * wrapper around every panel.
             */}
            {screen === "staff" && (
              <SectionBanner
                section="staff"
                kicker={tr("Work")}
                title={tr("Your people")}
                status={tr("{length} on the payroll · {v1}/wk in fixed costs", { length: m.staff.length, v1: money(weeklyCosts(state)) })}
              />
            )}
            {screen === "caseload" && (
              <SectionBanner
                section="caseload"
                kicker={tr("Work")}
                title={tr("The caseload")}
                status={tr("{v0} cases arrived last week", { v0: m.lastCases.reduce((n, c) => n + c.arrived, 0) })}
              />
            )}
            {screen === "career" && (
              <SectionBanner
                section="career"
                kicker={tr("Career")}
                title={tr("Your credentials")}
                status={tr("{length} held · {v1} learning points banked", { length: m.qualifications.length, v1: Math.round(state.r.cpd) })}
              />
            )}
            {screen === "life" && (
              <SectionBanner
                section="life"
                kicker={tr("Life")}
                title={tr("What it is all for")}
                status={tr("{length} thing{v1} bought · burnout {v2}", { length: m.lifestyle.length, v1: m.lifestyle.length === 1 ? "" : "s", v2: Math.round(state.r.burnout) })}
              />
            )}
            {screen === "growth" && (
              <SectionBanner
                section="growth"
                kicker={tr("World")}
                title={tr("Growth")}
                status={tr("{length} campaign{v1} running", { length: m.campaigns.length, v1: m.campaigns.length === 1 ? "" : "s" })}
              />
            )}


            {screen === "build" && (
              <BuildPanel state={state} dispatch={dispatch} />
            )}
            {screen === "staff" && (
              <StaffPanel state={state} dispatch={dispatch} />
            )}
            {screen === "supplies" && (
              <SuppliesPanel state={state} dispatch={dispatch} />
            )}
            {screen === "caseload" && (
              <CasesPanel
                state={state}
                dispatch={dispatch}
                onNavigate={setScreen}
                clinicBlocks={alloc.clinic ?? 0}
              />
            )}
            {screen === "cities" && (
              <CitiesPanel state={state} dispatch={dispatch} />
            )}
            {screen === "outbreaks" && (
              <OutbreakPanel
                state={state}
                dispatch={dispatch}
                onNavigate={setScreen}
              />
            )}
            {screen === "growth" && (
              <GrowthPanel state={state} dispatch={dispatch} />
            )}
            {screen === "career" && (
              <CareerPanel state={state} dispatch={dispatch} />
            )}
            {screen === "contracts" && (
              <ContractsPanel
                state={state}
                dispatch={dispatch}
                onNavigate={setScreen}
              />
            )}
            {screen === "team" && (
              <TeamPanel
                state={state}
                dispatch={dispatch}
                onNavigate={setScreen}
              />
            )}
            {screen === "money" && (
              <MoneyPanel
                state={state}
                dispatch={dispatch}
                onNavigate={setScreen}
              />
            )}
            {screen === "rivals" && <RivalsPanel state={state} />}
            {screen === "character" && (
              <CharacterPanel
                state={state}
                dispatch={dispatch}
                onRetire={openRetirement}
              />
            )}
            {screen === "standing" && (
              <StandingPanel state={state} onNavigate={setScreen} />
            )}
            {screen === "people" && <PeoplePanel state={state} />}
            {screen === "timeline" && <TimelinePanel state={state} />}
            {screen === "life" && (
              <LifePanel
                state={state}
                dispatch={dispatch}
                onNavigate={setScreen}
              />
            )}
          </>
        )}
        </div>
      </main>

      {screen !== "overview" && screen !== "cities" && (
        <WeeklyPlanRail
          career={career}
          state={state}
          alloc={alloc}
          budget={budget}
          spent={spent}
          alerts={alerts}
          onAllocate={setAlloc}
          onCommit={commit}
          onNavigate={setScreen}
        />
      )}
      </div>

      {/* Mobile: the week plan one tap away on every screen but the Week,
          which already ends in the sticky commit bar. */}
      {screen !== "overview" && (
        <WeeklyPlanTrigger
          state={state}
          spent={spent}
          budget={budget}
          buttonRef={planButtonRef}
          onOpen={() => setPlanOpen(true)}
        />
      )}
      {planOpen && (
        <WeeklyPlanSheet
          career={career}
          state={state}
          alloc={alloc}
          budget={budget}
          spent={spent}
          lastWeek={lastWeek}
          onAllocate={setAlloc}
          onCommit={commit}
          onClose={() => setPlanOpen(false)}
          returnFocusTo={planButtonRef}
        />
      )}

      {/* Mobile: the same five destinations, within thumb reach. */}
      <div className="lg:hidden">
        <PrimaryNav
          active={activeSection}
          careerId={state.careerId}
          onNavigate={setScreen}
          badges={badges}
        />
      </div>

      {phoneOpen && phone && (
        <Phone
          key={phoneApp ?? "default"}
          state={state}
          dispatch={dispatch}
          initialApp={phoneApp}
          onClose={() => {
            setPhoneOpen(false);
            setPhoneApp(undefined);
          }}
          returnFocusTo={phoneButtonRef}
        />
      )}

      {glossaryOpen && (
        <Glossary
          careerId={state.careerId}
          lessons={lessonStatus(state, teachCtx, taught)}
          onReopen={reopen}
          onClose={() => setGlossaryOpen(false)}
          onNavigate={setScreen}
          returnFocusTo={glossaryButtonRef}
        />
      )}

      {pending && (
        <WeekReview
          week={pending.week}
          ledger={pending.ledger}
          event={pending.event}
          changes={pending.changes}
          practice={practice}
          onNavigate={setScreen}
          state={state}
          onChoose={resolveChoice}
          onClose={() => setPending(null)}
          returnFocusTo={mainRef}
        />
      )}
    </div>
  );
}
