import { tr } from "@/lib/i18n/core";
import { LogoMark } from "./LogoMark";

/**
 * THE LOADING SCREEN
 *
 * What a player sees from the moment they tap the game until their profile
 * and save are read. Before it, that moment was a blank navy page (the owner,
 * 29 Nov 2026: "there isn't a loading screen").
 *
 * It is server-rendered: the page's first HTML already contains it, so it is
 * the first frame on a slow phone, not something that arrives after the
 * JavaScript. The towers of the mark grow in, the name settles, and a thin
 * gold line runs underneath. Reduced motion: everything is shown still.
 *
 * `role="status"` with a plain sentence, so a screen reader hears that the
 * game is loading rather than nothing.
 */
export function LoadingScreen({ leaving = false }: { leaving?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center bg-void transition-opacity duration-300 motion-reduce:transition-none ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* The skyline glow behind the mark. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_at_bottom,rgba(244,184,96,0.14),transparent_70%)]"
      />
      <LogoMark size={112} rise className="drop-shadow-[0_18px_40px_rgba(244,184,96,0.25)]" />
      <p className="loading-name display mt-6 text-center text-[30px] leading-[0.95] tracking-tight text-ink">
        {tr("Earn Your")} <span className="text-gold">{tr("Skyline")}</span>
      </p>
      <div aria-hidden className="mt-7 h-[3px] w-40 overflow-hidden rounded-full bg-rule/60">
        <div className="loading-bar h-full w-1/3 rounded-full bg-gold" />
      </div>
      <p className="mt-3 text-[12.5px] text-ink-faint">{tr("Loading your city…")}</p>
    </div>
  );
}
