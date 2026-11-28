import type { ReactNode } from "react";

/**
 * THE GAME'S LINE ICONS
 *
 * Two sets, drawn on one 24×24 grid with one stroke weight so they read as
 * one family: the careers' emblems and the activities a week is planned
 * from. Each icon is two-tone: a 1.5px outline in `currentColor`, plus a
 * soft wash of the same colour (`TONE`) behind its main shape, which is what
 * keeps a 20px icon readable on a dark card instead of a thin scribble.
 *
 * Until Nov 2026 only the Physician's five activities had a picture; the
 * other thirty-odd showed a plain circle. Every activity of every career has
 * its own now, and an unknown id still falls back to the circle rather than
 * to nothing.
 */

/** The soft fill behind each icon's main shape. */
const TONE = { fill: "currentColor", fillOpacity: 0.18, stroke: "none" } as const;

function Svg({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/* ---------------------------------------------------------------- careers */

const CAREER_PATHS: Record<string, ReactNode> = {
  /* Physician: the stethoscope. */
  stethoscope: (
    <>
      <circle cx="19" cy="11" r="2.4" {...TONE} />
      <path d="M5 3v5a4 4 0 0 0 8 0V3" />
      <path d="M4 3h2M12 3h2" />
      <path d="M9 12v3a5 5 0 0 0 10 0v-1.6" />
      <circle cx="19" cy="11" r="2" />
    </>
  ),
  /* Chef: a cook's knife, blade and handle told apart. */
  knife: (
    <>
      <path d="M3.5 16.5 15 5c1.6-1.6 4-1.6 4.5.5L9 18.5z" {...TONE} />
      <path d="M3.5 16.5 15 5c1.6-1.6 4-1.6 4.5.5L9 18.5z" />
      <path d="M9 18.5l2.2 2.2a1.6 1.6 0 0 0 2.3 0l.4-.4a1.6 1.6 0 0 0 0-2.3L12 16" />
      <path d="M7 15l1.5 1.5" />
    </>
  ),
  /* Solicitor: the scales. */
  scales: (
    <>
      <path d="M2 14h6l-3-7zM16 14h6l-3-7z" {...TONE} />
      <path d="M12 3v18M7 21h10" />
      <path d="M5 7h14" />
      <circle cx="12" cy="4.5" r="1.2" />
      <path d="M5 7 2 14h6L5 7zM19 7l-3 7h6l-3-7z" />
    </>
  ),
  /* Architect: a pair of dividers over the drawing. */
  compass: (
    <>
      <path d="M4 20h16" />
      <circle cx="12" cy="4.5" r="1.8" {...TONE} />
      <circle cx="12" cy="4.5" r="1.8" />
      <path d="M11.2 6.2 6 19M12.8 6.2 18 19" />
      <path d="M8 14.5h8" />
    </>
  ),
  /* Engineer: a gear with real teeth. */
  gear: (
    <>
      <circle cx="12" cy="12" r="6.5" {...TONE} />
      <circle cx="12" cy="12" r="2.8" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
      <circle cx="12" cy="12" r="6.5" />
    </>
  ),
  /* Founder: a rocket leaving the ground. */
  rocket: (
    <>
      <path d="M12 2.5c3 2.2 4.5 5.6 4.5 9.5v4h-9v-4c0-3.9 1.5-7.3 4.5-9.5z" {...TONE} />
      <path d="M12 2.5c3 2.2 4.5 5.6 4.5 9.5v4h-9v-4c0-3.9 1.5-7.3 4.5-9.5z" />
      <circle cx="12" cy="10" r="1.6" />
      <path d="M7.5 13.5 5 16v3l2.5-1.5M16.5 13.5 19 16v3l-2.5-1.5" />
      <path d="M10.5 18.5 12 21.5l1.5-3" />
    </>
  ),
  /* Politician: a lectern with its microphone. */
  podium: (
    <>
      <path d="M5 8h14l-1.5 3h-11z" {...TONE} />
      <path d="M5 8h14l-1.5 3h-11z" />
      <path d="M8 11v10M16 11v10M6 21h12" />
      <path d="M12 8V5" />
      <rect x="10.8" y="2.5" width="2.4" height="3" rx="1.2" />
    </>
  ),
};

export function CareerIcon({
  name,
  className = "h-6 w-6",
}: {
  name: string;
  className?: string;
}) {
  return (
    <Svg className={className}>
      {CAREER_PATHS[name] ?? <circle cx="12" cy="12" r="8" />}
    </Svg>
  );
}

/**
 * A career's emblem on its own tile: the icon in the career's colour on a
 * soft wash of the same colour, with a hairline edge. The colour comes from
 * the surrounding text colour, so it follows whatever accent the card or
 * header already carries.
 */
export function CareerBadge({
  name,
  size = "md",
  onArt = false,
}: {
  name: string;
  size?: "sm" | "md";
  /** Sits over a picture: give the tile a dark backing so it stays legible. */
  onArt?: boolean;
}) {
  const box = size === "sm" ? "h-9 w-9 rounded-[11px]" : "h-11 w-11 rounded-[13px]";
  const icon = size === "sm" ? "h-[22px] w-[22px]" : "h-7 w-7";
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center ${box}`}>
      {onArt && <span aria-hidden className={`absolute inset-0 ${box} bg-[#070E19]/75`} />}
      <span aria-hidden className={`absolute inset-0 ${box} bg-current opacity-[0.13]`} />
      <span aria-hidden className={`absolute inset-0 ${box} border border-current opacity-40`} />
      <CareerIcon name={name} className={`relative ${icon}`} />
    </span>
  );
}

/* ------------------------------------------------------------- activities */

/* A person: head and shoulders. Shared by several activities. */
const person = (x: number, y: number, r: number) => (
  <>
    <circle cx={x} cy={y} r={r} />
    <path d={`M${x - r * 1.9} ${y + r * 3.6}a${r * 1.9} ${r * 1.9} 0 0 1 ${r * 3.8} 0`} />
  </>
);

const ACTION_PATHS: Record<string, ReactNode> = {
  /* ---- the Physician */
  clinic: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" {...TONE} />
      <path d="M12 8v8M8 12h8" />
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M8 4V2M16 4V2" />
    </>
  ),
  study: (
    <>
      <path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z" {...TONE} />
      <path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z" />
      <path d="M20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z" />
    </>
  ),
  rest: (
    <>
      <path d="M20 14a8 8 0 1 1-9.9-9.9A7 7 0 0 0 20 14z" {...TONE} />
      <path d="M20 14a8 8 0 1 1-9.9-9.9A7 7 0 0 0 20 14z" />
      <path d="M16 3.5h3l-3 3h3" />
    </>
  ),
  paperwork: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" {...TONE} />
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  /* Run the practice: the clipboard, ticked. */
  manage: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" {...TONE} />
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V2.8h6V4" />
      <path d="M9 13l2 2 4-4.5" />
    </>
  ),
  outreach: (
    <>
      <path d="M3 11v3a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z" {...TONE} />
      <path d="M3 11v3a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z" />
      <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />
    </>
  ),
  /* Two people: the ones who matter to you. */
  people: (
    <>
      <circle cx="9" cy="8" r="3" {...TONE} />
      {person(9, 8, 3)}
      <circle cx="17" cy="9" r="2.3" />
      <path d="M15.6 13.6A4.6 4.6 0 0 1 21.5 18" />
    </>
  ),
  /* Contacts joined up. */
  network: (
    <>
      <circle cx="12" cy="17.5" r="2.5" {...TONE} />
      <path d="M8 6h8M7.1 7.9l3.8 7.6M16.9 7.9l-3.8 7.6" />
      <circle cx="6" cy="6" r="2.2" />
      <circle cx="18" cy="6" r="2.2" />
      <circle cx="12" cy="17.5" r="2.5" />
    </>
  ),
  exercise: (
    <>
      <rect x="5" y="7" width="3" height="10" rx="1" {...TONE} />
      <rect x="16" y="7" width="3" height="10" rx="1" {...TONE} />
      <rect x="5" y="7" width="3" height="10" rx="1" />
      <rect x="16" y="7" width="3" height="10" rx="1" />
      <path d="M2.5 10v4M21.5 10v4M8 12h8" />
    </>
  ),
  /* Feed the feed: a phone with a like on it. */
  content: (
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" {...TONE} />
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
      <path d="M12 14l-2.3-2.3a1.6 1.6 0 0 1 2.3-2.2 1.6 1.6 0 0 1 2.3 2.2z" />
    </>
  ),
  /* The live file. */
  casework: (
    <>
      <path d="M3 9h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" {...TONE} />
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M3 10h18" />
    </>
  ),
  travel: (
    <>
      <path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z" {...TONE} />
      <path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z" />
      <circle cx="12" cy="11" r="2" />
    </>
  ),

  /* ---- the Chef */
  /* Lunch: a plate under the midday sun. */
  lunch: (
    <>
      <circle cx="12" cy="15" r="6" {...TONE} />
      <circle cx="12" cy="15" r="6" />
      <circle cx="12" cy="15" r="3" />
      <path d="M12 2.5v2M6.3 4.8l1.2 1.4M17.7 4.8l-1.2 1.4" />
    </>
  ),
  /* Dinner: the cloche. */
  dinner: (
    <>
      <path d="M5 17a7 7 0 0 1 14 0z" {...TONE} />
      <path d="M3.5 17h17M5 17a7 7 0 0 1 14 0" />
      <path d="M12 10V8M10.5 8h3" />
      <path d="M5 20h14" />
    </>
  ),
  /* A private event: a date with a star on it. */
  event: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" {...TONE} />
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="M12 12.3l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" />
    </>
  ),
  /* Catering: the van. */
  catering: (
    <>
      <path d="M3 6h11v10H3z" {...TONE} />
      <path d="M3 6h11v10H3zM14 9.5h4l3 3.5v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </>
  ),
  /* The tasting menu: a glass. */
  tasting: (
    <>
      <path d="M7.5 3h9l-.6 5.5a3.9 3.9 0 0 1-7.8 0z" {...TONE} />
      <path d="M7.5 3h9l-.6 5.5a3.9 3.9 0 0 1-7.8 0z" />
      <path d="M12 12.5V20M8.5 20.5h7M8 6.5h8" />
    </>
  ),
  /* The chef's counter: a bar and its stools. */
  counter: (
    <>
      <rect x="3" y="8" width="18" height="3" rx="1" {...TONE} />
      <rect x="3" y="8" width="18" height="3" rx="1" />
      <path d="M5 11v9M19 11v9" />
      <path d="M8 15h3M9.5 15v5M13 15h3M14.5 15v5" />
    </>
  ),
  /* Prep: the knife on the board. */
  prep: (
    <>
      <rect x="3" y="14" width="18" height="6" rx="2" {...TONE} />
      <rect x="3" y="14" width="18" height="6" rx="2" />
      <path d="M7 14 16 4.5l2.5 2.5L11.5 14" />
    </>
  ),
  /* Develop the menu: the idea. */
  develop: (
    <>
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" {...TONE} />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
      <path d="M9.5 18.5h5M10.5 21h3" />
    </>
  ),
  /* Practise: round and round. */
  practise: (
    <>
      <circle cx="12" cy="12" r="3" {...TONE} />
      <path d="M4 12a8 8 0 0 1 14-5.3M20 3.5v4h-4" />
      <path d="M20 12a8 8 0 0 1-14 5.3M4 20.5v-4h4" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  /* Work the room: two conversations. */
  room: (
    <>
      <path d="M4 4h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" {...TONE} />
      <path d="M4 4h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
      <path d="M18.5 8H20a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3-3h-4a2 2 0 0 1-2-2v-.5" />
    </>
  ),

  /* ---- the Solicitor and the Founder */
  /* A pitch: the board with the chart going up. */
  pitch: (
    <>
      <rect x="3" y="3.5" width="18" height="11.5" rx="1.5" {...TONE} />
      <rect x="3" y="3.5" width="18" height="11.5" rx="1.5" />
      <path d="M7 11l3-3 2 2 4.5-4" />
      <path d="M12 15v3M8 21l4-3 4 3" />
    </>
  ),
  research: (
    <>
      <circle cx="10.5" cy="10.5" r="6" {...TONE} />
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5.5 5.5M8 10.5h5" />
    </>
  ),
  /* Build: the blocks, stacked. */
  build: (
    <>
      <rect x="8.5" y="3.5" width="7" height="7" rx="1" {...TONE} />
      <rect x="4" y="13" width="7" height="7" rx="1" />
      <rect x="13" y="13" width="7" height="7" rx="1" />
      <rect x="8.5" y="3.5" width="7" height="7" rx="1" />
    </>
  ),
  /* Sell: the price tag. */
  sell: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" {...TONE} />
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8" r="1.5" />
    </>
  ),
  /* Market: the billboard. */
  market: (
    <>
      <rect x="3" y="4" width="18" height="10" rx="1.5" {...TONE} />
      <rect x="3" y="4" width="18" height="10" rx="1.5" />
      <path d="M8 14v6.5M16 14v6.5M7 8.5h7M7 11h4" />
    </>
  ),
  /* Talk to customers: a person and what they said. */
  interview: (
    <>
      <path d="M14.5 3.5h6a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-2l-2 2v-2h-2a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" {...TONE} />
      {person(8.5, 9, 3.3)}
      <path d="M14.5 3.5h6a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-2l-2 2v-2h-2a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" />
    </>
  ),

  /* ---- the Politician */
  /* Canvass: the front door. */
  canvass: (
    <>
      <path d="M4 10 12 4l8 6v10H4z" {...TONE} />
      <path d="M4 10 12 4l8 6v10H4z" />
      <path d="M10 20v-5.5h4V20" />
      <path d="M2.5 11.2 4 10M21.5 11.2 20 10" />
    </>
  ),
  /* Target a bloc: the bullseye. */
  target: (
    <>
      <circle cx="12" cy="12" r="4.5" {...TONE} />
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  /* Party work: the flag. */
  party: (
    <>
      <path d="M5 4h12l-2.2 4L17 12H5z" {...TONE} />
      <path d="M5 21V3.5M5 4h12l-2.2 4L17 12H5" />
    </>
  ),
  /* Organise: the volunteers' board. */
  organise: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" {...TONE} />
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <path d="M17 13.5v7M13.5 17h7" />
    </>
  ),
  /* Fundraise: the stack of coins. */
  fundraise: (
    <>
      <ellipse cx="12" cy="6" rx="6" ry="2.5" {...TONE} />
      <ellipse cx="12" cy="6" rx="6" ry="2.5" />
      <path d="M6 6v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6" />
      <path d="M6 10v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4" />
      <path d="M6 14v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4" />
    </>
  ),
  /* Media: the microphone. */
  media: (
    <>
      <rect x="9" y="2.5" width="6" height="11" rx="3" {...TONE} />
      <rect x="9" y="2.5" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
    </>
  ),

  /* ---- the Architect */
  /* At the board: the pencil. */
  draw: (
    <>
      <path d="M4 20l1-4L16 5l3 3L8 19z" {...TONE} />
      <path d="M4 20l1-4L16 5l3 3L8 19z" />
      <path d="M14 7l3 3M4 20h16" />
    </>
  ),
  /* See the client: a person in a tie. */
  client: (
    <>
      <circle cx="12" cy="7" r="3.5" {...TONE} />
      {person(12, 7, 3.5)}
      <path d="M12 13.2l-.9 2.6.9 1.6.9-1.6z" />
    </>
  ),
  /* Court work: the building where it is heard. */
  court: (
    <>
      <path d="M3 9l9-5 9 5z" {...TONE} />
      <path d="M3 9l9-5 9 5z" />
      <path d="M5.5 9v9M10 9v9M14 9v9M18.5 9v9M3 20.5h18" />
    </>
  ),
  /* Competition: the cup. */
  compete: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" {...TONE} />
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" />
      <path d="M12 13v4M8 20.5h8M10 17h4" />
    </>
  ),

  /* ---- the Engineer */
  /* At the bench: the chip. */
  design: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" {...TONE} />
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3" />
    </>
  ),
  /* Test it: the beaker. */
  test: (
    <>
      <path d="M7.4 15h9.2l2.6 4.5a1.4 1.4 0 0 1-1.2 2H6a1.4 1.4 0 0 1-1.2-2z" {...TONE} />
      <path d="M9 3h6M10 3v6l-5.2 10.5A1.4 1.4 0 0 0 6 21.5h12a1.4 1.4 0 0 0 1.2-2L14 9V3" />
      <path d="M7.4 15h9.2" />
    </>
  ),
  /* Support: the lifebuoy. */
  support: (
    <>
      <circle cx="12" cy="12" r="8.5" {...TONE} />
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M6 6l3.5 3.5M14.5 14.5 18 18M18 6l-3.5 3.5M9.5 14.5 6 18" />
    </>
  ),
};

/** Every activity id that has its own picture (the checks read this). */
export const ACTION_ICON_IDS = Object.keys(ACTION_PATHS);

export function ActionIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  return (
    <Svg className={className}>
      {ACTION_PATHS[name] ?? <circle cx="12" cy="12" r="7" />}
    </Svg>
  );
}
