/**
 * THE BETA, AND WHAT CHANGED IN IT.
 *
 * The game is in beta until it ships (owner's decision, 26 Nov 2026). Every
 * update a player can notice gets an entry at the TOP of `CHANGELOG`, in
 * plain words a player would understand, and `APP_VERSION` moves with it.
 * `package.json` carries the same version; an engine check keeps them equal.
 *
 * Numbering: each beta update bumps the last number — 0.9.0-beta.1,
 * 0.9.0-beta.2, and so on — until the owner calls a release, which is 1.0.0.
 */
export const APP_VERSION = "0.9.0-beta.19";

export interface ChangelogEntry {
  version: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "0.9.0-beta.19",
    date: "2026-12-02",
    changes: [
      "A clearer start for the Chef: a short practice week, early milestones, stock ordering from the Week screen and plans with time to rest.",
      "Kitchen results include food used and wasted. Spoiled crates no longer take cash a second time.",
      "New artwork illustrates the kitchen, life outside work, and the decisions you face as a Chef or Physician.",
      "People in the Physician’s practice now answer visits in their own words.",
    ],
  },
  {
    version: "0.9.0-beta.18",
    date: "2026-11-30",
    changes: [
      "The front door now says what the game is: you run a career from nothing, one week at a time, and learn how a business really works.",
      "Much more French: the Physician's and the Chef's events, messages, screens, staff, menus and help are now translated, about 3,500 more lines.",
      "Sound: short sounds when a week ends, money is spent or a message arrives, and calm music you can switch on. Both are in Settings.",
    ],
  },
  {
    version: "0.9.0-beta.17",
    date: "2026-11-29",
    changes: [
      "A practice week. Your mentor's tutorial now plays on a copy of your game, so it no longer uses up your real first week. When it ends, week 1 starts exactly as it was. \"Practice a week again\" under your mentor's advice brings it back whenever you like.",
      "The week's results open with one plain sentence on how the week went and the biggest thing behind it.",
      "Your name and your people, in every career: a reputation you have to hold, and your family and an old friend, who drift if you never rest. Close people ease your burnout. On the Week screen, and in each week's results when your name moves.",
      "Le jeu parle français : a French phone gets French, and the language can be changed in Settings. The first session of the Physician and the Chef is translated; their stories still come in English for now.",
      "Pictures in the tutorial: each stop of the tour shows the screen it is talking about.",
      "A fuller tutorial: the practice week now gives you one real task first (a new Chef stocks the larder), then visits every tab and the phone and says what each is for.",
      "\"What now\" on every screen: the most urgent thing, and a button that takes you there.",
      "Love, fame and a week by the sea: your friend can set you up, and a partner can become living together and a wedding (small, or the talk of the city). A good name brings invitations from invented famous people. Holidays, parties at a big enough home, and the odd burglary.",
      "A Life tab in every career: buy your first flat, then a town house, a penthouse or a country estate, cars and comforts. A better home eases burnout and raises your name; it costs upkeep every week.",
      "Clearer messages: every reply shows what it changes before you pick it (Trust +2, Scrutiny +6), and a tap on someone's face opens their card: who they are, how they feel about you, and everything between you. Your family and your friend write to you too.",
      "Settings, behind the cog at the top: a light look as well as the dark one, or System to follow your phone. And a language choice, ready for the translations to come.",
    ],
  },
  {
    version: "0.9.0-beta.16",
    date: "2026-11-29",
    changes: [
      "The Solicitor, Founder, Politician, Architect and Engineer are \"Coming soon\" while they get new art and more to do. The Physician and the Chef are ready to play. If you already have a run in one of the others, Continue still takes you back to it.",
    ],
  },
  {
    version: "0.9.0-beta.15",
    date: "2026-11-29",
    changes: [
      "A real first-week tutorial: your mentor now walks you through eleven steps, covering what you are playing for, your money and burnout, what each block of your week does, the other plans, the one rule of your career, and exactly what to focus on in weeks one to three. Each step has a heading and a few short points, and you can go back to re-read.",
    ],
  },
  {
    version: "0.9.0-beta.14",
    date: "2026-11-29",
    changes: [
      "Choosing a career is simpler: each career is one short row with a small picture, how hard it is, and one line on who it suits. Tap it for the situation, one thing that helps and one that hurts; tap again to choose where to start.",
    ],
  },
  {
    version: "0.9.0-beta.13",
    date: "2026-11-29",
    changes: [
      "A loading screen: opening the game now shows the logo with its towers rising and the name settling, instead of a blank screen.",
      "A new logo, drawn by hand: five towers stepping up like a rising chart, the tallest one gold and lit. It is the app icon on your Home Screen too.",
      "Fixed: on an iPhone, the in-game phone's Home and Close buttons sat under the iPhone's own status bar, so you could open Messages and not get out. They now sit below it and are bigger to tap.",
    ],
  },
  {
    version: "0.9.0-beta.12",
    date: "2026-11-29",
    changes: [
      "A compact shop: everything you can buy is now a short row with a small picture, its price and what it costs each week. Tap the picture or Details to see it full size with everything about it.",
      "Physician: premises, departments and equipment share one shop with tabs, and the stage list under the practice picture is folded. On a phone the Build screen is about an eighth as long.",
      "Fixed: the details of something you can't afford said you were short by its whole price, not by the gap.",
    ],
  },
  {
    version: "0.9.0-beta.11",
    date: "2026-11-28",
    changes: [
      "New artwork: 22 redrawn scenes for the Founder, Politician, Architect and Engineer (events and screen banners) and the victory scenes of six careers, with clearer faces and stories that read at a glance.",
    ],
  },
  {
    version: "0.9.0-beta.10",
    date: "2026-11-28",
    changes: [
      "On an iPhone, the first screen now shows how to put the game on your Home Screen (Safari's Share button, then Add to Home Screen), and says to open Safari first if you came from another app.",
      "Move my progress: copy a code here and paste it in the Home Screen game, another phone or another browser to carry on where you left off. An iPhone keeps the Home Screen game's progress apart from Safari's, so this is how to bring it with you.",
      "Fixed: the first-week tour never appeared for anyone who had met their mentor in an older version. It now shows once, and \"Show me around again\" under your mentor's advice replays it any time.",
    ],
  },
  {
    version: "0.9.0-beta.9",
    date: "2026-11-28",
    changes: [
      "Physician: outbreaks now spread. Each week a running outbreak may reach another city where you have premises, likelier the nearer the city and the worse the pathogen. Containing it cuts the odds to a quarter.",
      "Physician: the world map shows it. An outbreak is a red ring (bigger when it is worse, pulsing until contained); a city it could reach this week has a dashed amber ring and a dashed route with the real odds, like \"1 in 4\". The Outbreaks tab lists every route in words.",
    ],
  },
  {
    version: "0.9.0-beta.8",
    date: "2026-11-28",
    changes: [
      "Choosing where to start is a richer screen: the city you pick appears as a full photograph with what changes there, the map flies to it with a glowing marker and an arc from your last pick, the other cities twinkle, and every city in the list has its own photo.",
    ],
  },
  {
    version: "0.9.0-beta.7",
    date: "2026-11-28",
    changes: [
      "A lighter first screen: a one-line title, \"Pick a career\", and seven short cards. Tap a card to see what it gives you and what can go wrong; tap again to choose where to start. On a phone the page is less than a third as long.",
    ],
  },
  {
    version: "0.9.0-beta.6",
    date: "2026-11-28",
    changes: [
      "Your phone opens on a home screen: everything waiting for you at the top (a message to answer, news, this week's post, an empty larder), each one tap from the right app, and every app with a line on what it is for.",
      "Safer spending on the phone: after anything you buy or hire, the phone shows what it cost and what you have left. A purchase that would leave less than one week of your costs asks for a second tap first.",
      "New icons: every activity in every career has its own picture now (before, most showed a plain circle), the phone's app icons are more detailed, and each career's emblem sits on its own tile.",
    ],
  },
  {
    version: "0.9.0-beta.5",
    date: "2026-11-28",
    changes: [
      "Your week is planned for you: every week arrives with a recommended plan and one line on why. Press Commit, pick another plan in one tap, or change it block by block.",
      "On your first week, your mentor shows you around: they point at your money, your plan and the Commit button, one step at a time. You can skip it.",
      "Fixed: on a phone, the Commit button on the Week screen could end up at the bottom of the page instead of the bottom of the screen.",
    ],
  },
  {
    version: "0.9.0-beta.4",
    date: "2026-11-27",
    changes: [
      "Every career now has a mentor who meets you at the start of your first week: three short tips you can skip, and reread any time under \"More this week\".",
      "Smoother screens: switching screens, opening a row and changing your plan now move gently, and a number that changes glows once so you can see what moved. Turn on Reduce Motion to switch it off.",
      "Clearer controls: every career has its own icon, tabs that run off the edge fade instead of cutting words, and the plan bar on every screen says \"Plan the week\".",
      "On a computer, the planner beside each screen no longer squeezes action names onto one word a line.",
      "Every career's screens now open the same way: the section, the title and one line on what the screen is for. The Physician's warnings are calmer cards, like \"Needs you\" on the Week screen.",
    ],
  },
  {
    version: "0.9.0-beta.3",
    date: "2026-11-26",
    changes: [
      "A calmer Week screen: what needs you is one short list, your week comes straight after it, and the goal, the loan and the history fold away until you want them.",
      "The week and your city are under your name at the top of every screen.",
      "Your phone's news no longer runs the same story week after week.",
    ],
  },
  {
    version: "0.9.0-beta.2",
    date: "2026-11-26",
    changes: [
      "New lettering: an editorial serif for headings and clearer numbers, plus bigger, clearer buttons. The planner's + and − are easier to tap.",
      "Controls now look like what they do: buttons act, round pills pick an option, and underlined tabs switch screens.",
      "The week's free time shows as a row of dots, lit for every block still to plan.",
      "Calmer spacing: every screen has the same breathing room, and wider margins on a phone.",
      "On a small iPhone the phone button no longer slips off the edge of the screen.",
    ],
  },
  {
    version: "0.9.0-beta.1",
    date: "2026-11-26",
    changes: [
      "The first beta. You can add the game to your iPhone home screen and it opens full screen, like an app.",
      "A new logo: one lit window in a tower at dusk. Your place in the city.",
      "Every career now opens its week on its own picture, not a doctor's.",
      "New colours: warm lamplight instead of hospital teal, and a quieter colour of its own for every career.",
      "Every Founder, Politician, Architect and Engineer event now has its own picture.",
      "Reach your career's goal and retire, and the end screen shows your career's own victory scene.",
      "The week planner is a compact list; tap an action to see everything it does.",
      "On a computer, the commit button stays on screen while you plan.",
      "Kitchens that run out of money can now recover, and staff wages are fairer.",
      "Elections can be lost: support has a ceiling, time in office costs goodwill, and polling day has a mood of its own.",
    ],
  },
];
