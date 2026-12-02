import { tr } from "@/lib/i18n/core";
import { LogoMark } from "./brand/LogoMark";

/**
 * The mark beside the name (redrawn Nov 2026: "Ascent", `brand/LogoMark`).
 *
 * The name is real text in the game's display face, not a picture of text:
 * it stays sharp at any size, reads to a screen reader as the heading it is,
 * and changes with the type if the design system changes. The mark is drawn
 * inline from exact geometry and is decorative, because the words already
 * say what it is.
 */
export function BrandLockup({
  as: Heading = "h1",
  size = "lg",
}: {
  as?: "h1" | "p";
  /** "sm" is one line, for the top of a screen that has work to do. */
  size?: "lg" | "md" | "sm";
}) {
  const mark = size === "lg" ? 72 : size === "md" ? 52 : 34;
  if (size === "sm") {
    return (
      <Heading className="flex items-center gap-2.5">
        <LogoMark size={mark} className="shrink-0" />
        <span className="display text-[21px] leading-none tracking-tight text-ink">
          {tr("Earn Your")} <span className="text-gold">{tr("Skyline")}</span>
        </span>
      </Heading>
    );
  }
  return (
    <Heading className="flex items-center gap-4">
      <LogoMark
        size={mark}
        className="shrink-0 drop-shadow-[0_8px_24px_rgba(244,184,96,0.3)]"
      />
      <span
        className={`display leading-[0.95] tracking-tight text-ink ${
          size === "lg" ? "text-[40px] sm:text-[52px]" : "text-[30px]"
        }`}
      >
        {tr("Earn Your")}
        <br />
        <span className="text-gold">{tr("Skyline")}</span>
      </span>
    </Heading>
  );
}
