import type { RunState } from "./types";
import type { LifeReply, LifeState } from "./life";
import { makeRng } from "./rng";
import { SHARED_LIFESTYLE_BY_ID, ownedIds, usesSharedLifestyle } from "./lifestyle";

/**
 * LIFE, PART TWO (owner, 29-30 Nov 2026: a partner, relationships, mansions,
 * "BitLife ... similar but not that similar"): a partner, invented
 * celebrities a good name opens the door to, holidays, and things that
 * happen at home. All of it arrives as a message with replies that say
 * what they cost and change (components/phone/MessagesApp.tsx), so nothing
 * happens to the player without a choice.
 *
 * Schedules are fixed weeks, so they draw nothing. The one chance (a
 * burglary) draws from a stream of its own (COMMUNICATION.md, rule 2), so
 * no other roll in the run moves. The bots never answer messages, so none
 * of this can change the balance harness.
 *
 * The home events (a party, a burglary) are for the six careers that keep
 * their home in the shared layer; the Physician's home lives in its own
 * state, which this file cannot read without an import cycle.
 */

/** What a note becomes once `life.ts` sends it. */
export interface LifeNote {
  key: string;
  /** Who it is from: someone close, or the world (with a name and a tag). */
  from: "family" | "friend" | "partner" | "world";
  sender?: string;
  tag?: string;
  body: string;
  choices: LifeReply[];
}

/** Invented people. Any likeness to a real one would be a mistake. */
export const CELEBRITIES: readonly { name: string; what: string; where: string }[] = [
  { name: "Marlowe Vance", what: "the film director", where: "the premiere of his new film" },
  { name: "Ines Okafor", what: "the singer", where: "her album launch" },
  { name: "Teo Lindqvist", what: "the tennis champion", where: "a charity dinner he is hosting" },
  { name: "Celeste Arno", what: "the novelist", where: "her book party" },
  { name: "Dario Benedetti", what: "the fashion designer", where: "the after-party of his show" },
  { name: "Hana Mori", what: "the architect everyone quotes", where: "the opening of her museum" },
  { name: "Rafe Calloway", what: "the actor", where: "a rooftop dinner for twelve" },
  { name: "Yara Haddad", what: "the tech founder", where: "her foundation's gala" },
];

const PARTNER_NAMES = ["Alex", "Noor", "Jamie", "Elena", "Kofi", "Mira", "Luca", "Sasha", "Ren", "Camille"];

/** The name your partner would have, fixed by the seed. */
export const partnerNameFor = (s: RunState) =>
  PARTNER_NAMES[(Math.abs(s.seed) >> 3) % PARTNER_NAMES.length];

/** First week your friend offers to set you up, then every 12 while single. */
const SETUP_FROM = 12;
const SETUP_EVERY = 12;
/** Invitations: every 10 weeks, from week 6, while your name is 65 or more. */
const INVITE_NAME = 65;
/** A holiday is suggested every 15 weeks, from week 14. */
const HOLIDAY_FROM = 14;
const HOLIDAY_EVERY = 15;
/** A party at your place: every 12 weeks from week 9, in a big enough home. */
const PARTY_HOME_COST = 400_000;
/** Chance of a burglary in a week, with a home of your own. */
const BURGLARY = 0.025;

const sent = (life: LifeState, key: string) => (life.messages ?? []).some((m) => m.id.includes(`-${key}-`));

/** This week's notes, besides the family's and friend's own (life.ts). */
export function lifeEventsFor(s: RunState, life: LifeState): LifeNote[] {
  const w = s.week;
  const out: LifeNote[] = [];
  const partner = life.circle.find((p) => p.id === "partner");
  const friend = life.circle.find((p) => p.id === "friend");

  /* ------------------------------------------------------------ dating */
  if (!partner && w >= SETUP_FROM && (w - SETUP_FROM) % SETUP_EVERY === 0) {
    const name = partnerNameFor(s);
    out.push({
      key: `setup${w}`,
      from: "friend",
      body: `There's someone I think you'd like. ${name}. Funny, kind, and has heard far too much about you. Drinks on Thursday?`,
      choices: [
        {
          label: `Go and meet ${name}`,
          reply: "Fine. Thursday. If this is a disaster I'm blaming you.",
          effect: { join: name, closeness: 4, burnout: -2 },
        },
        { label: "Not now", reply: "Not now. Work is everything at the moment.", effect: { closeness: -2 } },
      ],
    });
  }

  /* --------------------------------------------------------- the partner */
  if (partner) {
    const since = w - (partner.since ?? w);
    const stage = life.partnerStage ?? "dating";
    if (stage === "dating" && since >= 8 && partner.closeness >= 75 && !sent(life, "movein")) {
      out.push({
        key: "movein",
        from: "partner",
        body: "I've been thinking. Half my things are at yours anyway. Should we just live together?",
        choices: [
          { label: "Yes, move in", reply: "Yes. Bring the plant. Not the other plant.", effect: { closeness: 12, stage: "together", burnout: -2 } },
          { label: "Not yet", reply: "I want to. Just not yet.", effect: { closeness: -8 } },
        ],
      });
    }
    if (stage === "together" && since >= 20 && partner.closeness >= 85 && !sent(life, "propose")) {
      out.push({
        key: "propose",
        from: "partner",
        body: "I'm asking properly, so read this twice. Will you marry me?",
        choices: [
          {
            label: "Yes, a small wedding",
            reply: "Yes. Small, close, and the good wine.",
            effect: { closeness: 15, stage: "married", cash: -12_000, name: 2, why: "You got married." },
          },
          {
            label: "Yes, a big one",
            reply: "Yes. Everyone. A band. Possibly a swan.",
            effect: { closeness: 15, stage: "married", cash: -45_000, name: 6, why: "Your wedding was the talk of the city." },
          },
          { label: "Not yet", reply: "I love you. I'm not ready to say yes yet.", effect: { closeness: -15 } },
        ],
      });
    }
    /* And they want to see you, more often than anyone. */
    if (since > 0 && since % 7 === 0) {
      const notes = PARTNER_NOTES;
      out.push(notes[Math.floor(since / 7) % notes.length]);
    }
  }

  /* --------------------------------------------------------- invitations */
  if (life.name >= INVITE_NAME && w >= 6 && (w - 6) % 10 === 0) {
    const met = new Set(life.met ?? []);
    const who = CELEBRITIES.find((c) => !met.has(c.name));
    if (who) {
      out.push({
        key: `invite${w}`,
        from: "world",
        sender: who.name,
        tag: "Invitation",
        body: `${who.name}, ${who.what}, would be glad of your company at ${who.where}. Your name came up.`,
        choices: [
          {
            label: "Go",
            reply: "Accepted. Something to wear, and something to say.",
            effect: { name: 3, burnout: 2, meet: who.name, why: `You were seen with ${who.name}.` },
          },
          { label: "Send your regrets", reply: "With thanks, and regrets. Another time.", effect: {} },
        ],
      });
    }
  }

  /* ------------------------------------------------------------ holidays */
  if (w >= HOLIDAY_FROM && (w - HOLIDAY_FROM) % HOLIDAY_EVERY === 0) {
    const from = partner ? "partner" : "friend";
    out.push({
      key: `holiday${w}`,
      from,
      body:
        from === "partner"
          ? "A week away. Somewhere with a sea and no signal. Say yes before you think about it."
          : "A few of us are renting a place by the coast. There's a room with your name on it.",
      choices: [
        { label: "Book a week away", reply: "Booked. Out of office is on. Do not call me.", effect: { cash: -3_500, burnout: -14, closeness: 10 } },
        { label: "A long weekend", reply: "I can do a long weekend. Friday to Monday.", effect: { cash: -1_000, burnout: -6, closeness: 5 } },
        { label: "Can't get away", reply: "I can't. Not now. Send pictures.", effect: { closeness: -5 } },
      ],
    });
  }

  /* -------------------------------------------------------- at your home */
  if (usesSharedLifestyle(s)) {
    const home = ownedIds(s)
      .map((id) => SHARED_LIFESTYLE_BY_ID.get(id))
      .find((l) => l?.category === "home");
    if (home && friend && home.cost >= PARTY_HOME_COST && life.name >= 55 && w >= 9 && (w - 9) % 12 === 0) {
      out.push({
        key: `party${w}`,
        from: "friend",
        body: `Your ${home.label.toLowerCase()} is the obvious venue and you know it. Party?`,
        choices: [
          { label: "Throw a party", reply: "Saturday. Tell everyone. Tell nobody about the pool.", effect: { cash: -6_000, name: 4, closeness: 8, burnout: 2, why: "Everyone is talking about your party." } },
          { label: "A small dinner", reply: "Dinner for six. Bring wine.", effect: { cash: -800, closeness: 4 } },
          { label: "Not this year", reply: "Not this year. I need the quiet.", effect: { closeness: -3 } },
        ],
      });
    }
    if (home) {
      const rng = makeRng((s.seed ^ (w * 0x2545f491)) >>> 0);
      if (rng.chance(BURGLARY)) {
        out.push({
          key: `burglary${w}`,
          from: "world",
          sender: "The police",
          tag: "Your home",
          body: "Someone got into your home while you were at work. The television, a laptop and your nerves. A report number is on its way.",
          choices: [
            { label: "Claim on the insurance", reply: "Claim filed. The excess stings.", effect: { cash: -1_500, burnout: 3 } },
            { label: "Claim, and fit better locks", reply: "Claim filed, locks changed, alarm fitted. Sleeping a little better.", effect: { cash: -4_000, burnout: 1 } },
          ],
        });
      }
    }
  }

  return out;
}

const PARTNER_NOTES: LifeNote[] = [
  {
    key: "datenight",
    from: "partner",
    body: "Dinner on Friday? Just us. Phones in a drawer.",
    choices: [
      { label: "Book the table", reply: "Booked. The place with the candles.", effect: { closeness: 10, burnout: -3, cash: -150 } },
      { label: "Cook at home", reply: "I'll cook. Lower your expectations.", effect: { closeness: 6, burnout: -2 } },
      { label: "Work late again", reply: "I'm sorry. Next Friday, I promise.", effect: { closeness: -9 } },
    ],
  },
  {
    key: "missyou",
    from: "partner",
    body: "I miss you, and you live here. Are you all right?",
    choices: [
      { label: "Tell the truth", reply: "Not really. Can we talk tonight?", effect: { closeness: 10, burnout: -3 } },
      { label: "Say it's a busy patch", reply: "Busy patch. It'll pass.", effect: { closeness: 1 } },
    ],
  },
  {
    key: "parents",
    from: "partner",
    body: "My parents are in town this weekend. They'd like to finally meet you properly.",
    choices: [
      { label: "Charm them", reply: "I'll bring flowers and laugh at your dad's jokes.", effect: { closeness: 9, burnout: 1 } },
      { label: "Make an excuse", reply: "This weekend is impossible. Soon.", effect: { closeness: -10 } },
    ],
  },
];
