/**
 * THE MENTORS
 *
 * One person per career who has done the job, and who meets you at the start
 * of your first week with three short things to know. From the design pack's
 * "Opening guides" (Nov 2026): the rule that binds this career, one move worth
 * making in week one, and what to look for in the first week's review.
 *
 * This is the one place the game talks before you play, so it is kept to
 * three sentences you can skip. The lessons in `onboarding.ts` still do the
 * real teaching, on the screen each system lives on; the mentor's card simply
 * comes first on a new run, and the week's lesson follows once it is done.
 *
 * Every action named here is one the career really offers (its label in
 * `lib/game/careers/<career>.ts`), and every rule is one its engine really
 * applies, so the mentor never promises a mechanic that is not there.
 */

export interface Mentor {
  name: string;
  /** Square portrait, 256px. Masters in `art-source/visuals/characters/mentors/`. */
  portrait: string;
  /** Exactly three: the rule, a first move, what to read in the review. */
  lines: readonly [string, string, string];
  /**
   * What to put your attention on, for the first-run tour (Nov 2026: the
   * owner found six one-line steps taught nothing). Three, in order: week
   * one, weeks two and three, and the thing to watch every week. Each names
   * the career's real activities by their labels and restates a rule its
   * engine really applies.
   */
  focus: readonly [string, string, string];
}

const portrait = (careerId: string) =>
  `/visuals/characters/mentors/${careerId}.webp`;

export const MENTORS: Record<string, Mentor> = {
  doctor: {
    name: "Dr Maya Laurent",
    portrait: portrait("doctor"),
    lines: [
      "Patients arrive whether or not you have the department they need. Some will have to be referred.",
      "Give yourself time to see patients. Leave a block to study or rest if you can.",
      "In your first review, look at the referrals. Space, qualified staff and equipment each fix a different gap.",
    ],
    focus: [
      "Week 1: spend most blocks on See patients yourself. At the start, that is where the money comes from.",
      "Weeks 2–3: read the referrals in your review, then fix the biggest gap: open a department, hire the staff, or buy the machine it needs.",
      "Every week: keep Burnout below about 65. Above it your skill drops, mistakes turn into claims, and three lost claims suspend your licence.",
    ],
  },
  chef: {
    name: "Luc Moreau",
    portrait: portrait("chef"),
    lines: [
      "Ingredients go off. The kitchen uses the oldest usable stock first, and stock ages even in a quiet week.",
      "Check the larder, then give prep enough time to supply the week's service.",
      "In your first review, look for food thrown away and diners turned away. Together they show where the kitchen is stretched.",
    ],
    focus: [
      "Week 1: check the larder, give Prep enough blocks, then run the services your stock can actually supply.",
      "Weeks 2–3: order only what you will serve. Food thrown away is money in the bin, and old stock on the plate costs you reviews.",
      "Every week: watch Reviews and diners turned away. A full room fills itself; an empty one gets emptier.",
    ],
  },
  lawyer: {
    name: "Amira Haddad",
    portrait: portrait("lawyer"),
    lines: [
      "A busy desk can still leave you short of cash. Most fees arrive when a case settles.",
      "Find the nearest deadline and give casework its time before you fill the week with pitches.",
      "In your first review, read case progress next to your cash. An advance or a retainer changes when the money comes in.",
    ],
    focus: [
      "Week 1: put Casework on the case with the nearest deadline before anything else.",
      "Weeks 2–3: Pitch for work once your cases are moving. Fees arrive when a case settles, so cash always comes late.",
      "Every week: keep a few weeks of costs in cash. A settlement offer is money now, for less than a win.",
    ],
  },
  founder: {
    name: "Jules Park",
    portrait: portrait("founder"),
    lines: [
      "Runway is how many weeks your cash lasts at today's rate of spending.",
      "Put time into building or selling, then check the runway before you take on a weekly cost.",
      "In your first review, see whether revenue is starting to cover the burn. Investment buys time and costs you ownership.",
    ],
    focus: [
      "Week 1: split the week between Build and Sell, and Talk to customers so you build what they will pay for.",
      "Weeks 2–3: check your runway before you add any weekly cost. Every hire shortens it.",
      "Every week: aim for default alive, when revenue covers what you spend. A raise buys time and costs you part of the company for good.",
    ],
  },
  politician: {
    name: "Rosa Alvarez",
    portrait: portrait("politician"),
    lines: [
      "A good poll is a snapshot. Voters drift before polling day.",
      "Try canvassing or a surgery, and watch both the trend and the weeks left to the count.",
      "In your first review, see where support moved. Keep time for the ward as polling day gets closer.",
    ],
    focus: [
      "Week 1: Canvass or hold a Surgery to start building support in your ward.",
      "Weeks 2–3: watch the trend and the weeks left to polling day. Support drains a little every week.",
      "Every week: support only counts on polling day, so save your strongest weeks for the run-up. Fundraise to pay for the campaign.",
    ],
  },
  architect: {
    name: "Noor Saleh",
    portrait: portrait("architect"),
    lines: [
      "Commissions pay in stages, and a client can send unfinished work back.",
      "Give the commission time at the board, and make time to see the client.",
      "In your first review, read the stage and the cash together. A finished drawing and an earned fee are not the same thing.",
    ],
    focus: [
      "Week 1: give the commission time At the board, and See the client.",
      "Weeks 2–3: keep seeing the client. One who has not seen you can send finished work back.",
      "Every week: you are paid when a stage is finished, so keep enough cash to reach the next one.",
    ],
  },
  engineer: {
    name: "Dev Patel",
    portrait: portrait("engineer"),
    lines: [
      "A product can ship with faults nobody has found yet. The fault count you see is only an estimate.",
      "Book bench time and a test. Check how sure the estimate is before you deliver.",
      "Keep time for support after shipping. A quiet first week is weak evidence that the product is sound.",
    ],
    focus: [
      "Week 1: book time At the bench, then Test it before you deliver anything.",
      "Weeks 2–3: Find buyers once the fault estimate is solid. Ship early and the faults come back later as costs.",
      "Every week: keep some Support time for what you have already shipped.",
    ],
  },
};

export function mentorFor(careerId: string): Mentor | null {
  return MENTORS[careerId] ?? null;
}

/**
 * The id the first-run tour is filed under in the taught list (`loadTaught`).
 *
 * `tour:`, not the old `mentor:`. Up to 0.9.0-beta.4 the mentor was three
 * text cards filed under `mentor:<career>`; the six-step tour (beta.5) reused
 * that id, so every player who had read the old cards was marked as having
 * taken a tour they never saw (found on the owner's iPhone, 28 Nov 2026). A
 * new id shows the tour once to those players too. A stale `mentor:` entry is
 * harmless: nothing reads it any more.
 */
export const mentorLessonId = (careerId: string) => `tour:${careerId}`;
