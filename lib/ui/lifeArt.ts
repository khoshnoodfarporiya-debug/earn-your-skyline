/** Life message ids are saved as sender-key-week. Recurring invitations also include the week in the key. */
const SCENES: Record<string, string> = {
  setup: "life-setup-drinks",
  movein: "life-moving-in",
  propose: "life-wedding",
  invite: "life-invitation-gala",
  holiday: "life-holiday",
  party: "life-party",
  burglary: "life-burglary",
};

export function lifeMessageScene(id: string): string | undefined {
  const match = /^[^-]+-([a-z]+)\d*-\d+$/.exec(id);
  const scene = match && SCENES[match[1]];
  return scene ? `/visuals/life/${scene}.webp` : undefined;
}
