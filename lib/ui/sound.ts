/**
 * SOUND (owner, 30 Nov 2026: testers said the game "misses being alive").
 *
 * Short sounds at the moments that matter, and optional soft music. Every
 * sound is made in the browser with the Web Audio API, so there are no audio
 * files to download and nothing to licence.
 *
 * Sound effects are on by default and music is off. Both can be switched in
 * Settings, and both are saved on this device. Nothing plays until the
 * player has touched the page (browsers block audio before that), and every
 * call is safe to make on the server or in a browser without audio.
 */

export type Cue = "commit" | "good" | "bad" | "spend" | "message" | "event" | "tap";

const SOUND_KEY = "career-tycoon:sound:v1";
const MUSIC_KEY = "career-tycoon:music:v1";

function read(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === "1";
  } catch {
    return fallback;
  }
}
function write(key: string, on: boolean) {
  try {
    localStorage.setItem(key, on ? "1" : "0");
  } catch {
    /* private mode: the choice lasts this visit only */
  }
}

export const soundOn = () => read(SOUND_KEY, true);
export const musicOn = () => read(MUSIC_KEY, false);

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!A) return null;
    try {
      ctx = new A();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  return ctx;
}

/** One soft note: a sine with a quick rise and a gentle fade. */
function note(c: AudioContext, freq: number, at: number, len: number, vol = 0.12, type: OscillatorType = "sine") {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + len + 0.05);
}

const CUES: Record<Cue, (c: AudioContext) => void> = {
  /* A page turning over to the next week: two quick rising notes. */
  commit: (c) => {
    note(c, 392, 0, 0.18, 0.1, "triangle");
    note(c, 587, 0.08, 0.25, 0.1, "triangle");
  },
  /* A good week: a bright major arpeggio. */
  good: (c) => {
    [523, 659, 784, 1047].forEach((f, i) => note(c, f, 0.12 + i * 0.07, 0.35, 0.09));
  },
  /* A bad week: two low falling notes. */
  bad: (c) => {
    note(c, 330, 0.12, 0.3, 0.1, "triangle");
    note(c, 247, 0.3, 0.45, 0.1, "triangle");
  },
  /* Money spent: a short register "ching". */
  spend: (c) => {
    note(c, 1319, 0, 0.12, 0.07, "square");
    note(c, 1760, 0.05, 0.2, 0.06);
  },
  /* A message on the phone: the two-note ping. */
  message: (c) => {
    note(c, 880, 0.5, 0.15, 0.09);
    note(c, 1175, 0.62, 0.25, 0.09);
  },
  /* Something happened this week that needs a decision. */
  event: (c) => {
    note(c, 440, 0.4, 0.3, 0.09, "triangle");
    note(c, 554, 0.4, 0.3, 0.06, "triangle");
    note(c, 659, 0.55, 0.4, 0.08, "triangle");
  },
  tap: (c) => note(c, 660, 0, 0.08, 0.06),
};

export function play(cue: Cue) {
  if (!soundOn()) return;
  const c = audio();
  if (!c) return;
  try {
    CUES[cue](c);
  } catch {
    /* audio is never worth an error */
  }
}

export function setSound(on: boolean) {
  write(SOUND_KEY, on);
  if (on) play("tap");
}

/* ---------------------------------------------------------------- music
 *
 * A calm loop of four chords played as soft, slow pads, with a few notes on
 * top chosen at random from the chord, so it never repeats exactly. Quiet on
 * purpose: it sits under the game, not over it.
 */
const CHORDS = [
  [220, 261.6, 329.6], // A minor
  [174.6, 220, 261.6], // F
  [261.6, 329.6, 392], // C
  [196, 246.9, 293.7], // G
];
const BAR = 4; // seconds per chord
let musicTimer: ReturnType<typeof setInterval> | null = null;
let musicGain: GainNode | null = null;
let bar = 0;

function playBar(c: AudioContext, out: GainNode) {
  const chord = CHORDS[bar % CHORDS.length];
  bar++;
  const t = c.currentTime + 0.05;
  for (const f of chord) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 1.2);
    g.gain.linearRampToValueAtTime(0.0001, t + BAR + 0.8);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + BAR + 1);
  }
  for (let i = 0; i < 3; i++) {
    if (Math.random() < 0.35) continue;
    const f = chord[Math.floor(Math.random() * chord.length)] * 2;
    const at = t + i * (BAR / 3) + Math.random() * 0.3;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.035, at + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + 1.5);
  }
}

export function startMusic() {
  if (musicTimer || !musicOn()) return;
  const c = audio();
  if (!c) return;
  musicGain = c.createGain();
  musicGain.gain.value = 0.8;
  musicGain.connect(c.destination);
  const out = musicGain;
  playBar(c, out);
  musicTimer = setInterval(() => playBar(c, out), BAR * 1000);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  if (musicGain && ctx) {
    const g = musicGain;
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
    setTimeout(() => g.disconnect(), 1500);
  }
  musicGain = null;
}

export function setMusic(on: boolean) {
  write(MUSIC_KEY, on);
  if (on) startMusic();
  else stopMusic();
}

/**
 * Browsers only allow audio after the player has touched the page. Call once
 * on load: the first tap or key starts the music, if it is switched on.
 */
export function armMusic() {
  if (typeof window === "undefined") return;
  const go = () => {
    window.removeEventListener("pointerdown", go);
    window.removeEventListener("keydown", go);
    startMusic();
  };
  window.addEventListener("pointerdown", go);
  window.addEventListener("keydown", go);
}
