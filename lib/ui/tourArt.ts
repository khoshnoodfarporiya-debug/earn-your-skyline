import type { Visual } from "./visuals";
import { careerVisual, sectionVisual } from "./visuals";
import { CAREER_SCREEN_ART, type IllustratedCareerId } from "./careerSceneArt";

/**
 * A PICTURE FOR EACH STOP OF THE TOUR (owner's testers, 30 Nov 2026: "not
 * much visuals"). The tour opens a screen and talks about it; this is the
 * picture shown in the mentor's bubble while it does, from art the game
 * already has: the screen's own banner where there is one, a scene from the
 * same career otherwise, and the career's own picture as the last resort.
 */

const art = (path: string, focus = "center 50%"): Visual => ({
  src: `/visuals/${path}.webp`,
  width: 720,
  height: 480,
  alt: "",
  focus,
});

const BY_SCREEN: Record<string, Record<string, Visual>> = {
  doctor: {
    build: art("practice-progression"),
    cities: art("healthcare-network-map"),
    supplies: art("careers/chef-supplier-delivery"),
  },
  chef: {
    kitchen: art("careers/chef-premises-bistro"),
    larder: art("careers/chef-larder-fresh"),
    menu: art("careers/chef-dinner-service"),
    pass: art("careers/chef-service-lunch"),
    brigade: art("careers/chef-brigade-briefing"),
    books: art("careers/chef-supplier-delivery"),
    reviews: art("careers/chef-event-critic"),
    home: art("careers/chef-market-kitchen"),
    scene: art("careers/chef-market-kitchen"),
    craft: art("careers/chef-service-tasting"),
    beyond: art("careers/chef-service-private-event"),
  },
  lawyer: {
    instructions: art("careers/solicitor-client-meeting"),
    casework: art("careers/solicitor-case-files"),
    ledger: art("careers/solicitor-chambers"),
    firm: art("careers/solicitor-legal-team"),
    home: art("careers/solicitor-court-corridor"),
  },
};

export function tourArt(careerId: string, screen: string | undefined): Visual | null {
  if (!screen) return null;
  const own = BY_SCREEN[careerId]?.[screen];
  if (own) return own;
  const section = sectionVisual(screen);
  if (section) return { src: section.src, width: section.width, height: section.height, alt: "", focus: section.focus };
  const illustrated = CAREER_SCREEN_ART[careerId as IllustratedCareerId]?.[screen];
  if (illustrated) return { ...illustrated, alt: "" };
  return careerVisual(careerId);
}
