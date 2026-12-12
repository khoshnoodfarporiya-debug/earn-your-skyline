/**
 * QUIET LATE-NIGHT FOLEY (Web Audio API)
 *
 * Zero external audio files, zero network requests. Synthesises soft,
 * architectural tactile cues — a muted mechanical tick for time blocks, a
 * warm low chord when a profitable week closes, a soft brass tap on a
 * purchase. Always opt-outable with one tap in the header, and silently a
 * no-op in browsers without Web Audio or under reduced motion if muted.
 */

const SOUND_KEY = "career-tycoon:sound:v1";

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!soundEnabled()) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

export function soundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SOUND_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, on ? "1" : "0");
  } catch {
    /* Private mode: ignore. */
  }
}

function tone(
  freq: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = "sine",
  delay = 0,
  endFreq?: number,
) {
  const c = audioContext();
  if (!c) return;
  try {
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    /* Ignore browser autoplay blocks cleanly. */
  }
}

export const sfx = {
  /** Soft wooden/mechanical tick when assigning a time block. */
  tick: () => tone(520, 0.045, 0.035, "triangle", 0, 380),
  /** Crisp settle when picking a one-tap weekly plan. */
  select: () => {
    tone(420, 0.055, 0.03, "sine", 0);
    tone(560, 0.07, 0.025, "sine", 0.035);
  },
  /** Warm closing beat when committing a week. */
  commit: () => {
    tone(293.66, 0.14, 0.04, "sine", 0);
    tone(369.99, 0.16, 0.035, "sine", 0.055);
    tone(440, 0.22, 0.03, "sine", 0.11);
  },
  /** Calm positive confirmation on a profitable week or purchase. */
  good: () => {
    tone(392, 0.14, 0.035, "sine", 0);
    tone(523.25, 0.24, 0.03, "sine", 0.07);
  },
  /** Muted low note when a week loses money or an event arrives. */
  warn: () => {
    tone(246.94, 0.18, 0.035, "triangle", 0, 210);
  },
};
