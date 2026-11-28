# Artwork handoff

All 24 second-version PNG masters from [VISUALS.md](VISUALS.md) are available in this checkout. Each measures 1536 × 1024 and retains its original framing. The first-version masters are available for comparison.

| Folder | Contents |
| --- | --- |
| [art-source/visuals/milestones](../art-source/visuals/milestones) | Six `milestone-victory-*-v2.png` scenes for Chef, Solicitor, Founder, Politician, Architect and Engineer |
| [art-source/visuals/careers](../art-source/visuals/careers) | `politician-postbag-v2.png` and `founder-product-v2.png` |
| [art-source/visuals/events](../art-source/visuals/events) | Sixteen `event-*-v2.png` scenes across Founder, Politician, Architect and Engineer |

To integrate the set on a feature branch, add the 24 new filenames to `CAREER_ART_FILES` in `scripts/build-purchase-art.ts`. The allow-list is applied before version selection. Once a v2 master is listed, the builder selects it over the matching v1 and keeps the same WebP output stem, so existing screen, event and victory lookups should continue to work.

Run `npm run build:art`. Check the regenerated 720px and 1200px WebPs, the existing visual lookups, and framing at 375px and desktop widths. Banners use a 3:1 frame. Event and victory frames use 21:9. Keep the Physician’s existing hospital scene and the reached-goal condition for victory art. Run the repository checks before release.

The PNGs were reviewed in the wide crop previews and verified after copying. The game build, runtime artwork and deployment are pending this integration.

## Integrated (28 Nov 2026, Claude, branch `feature/art-v2`)

22 of the 24 are in the game as 0.9.0-beta.11. Each v2 was compared with
its v1 at the in-game crop, and checked at full size for hands, faces and
text. Two stay at v1 and are not in the allow-list: `event-arch-planning-v2`
(the architect is a small figure far down a corridor, unreadable on a phone)
and `event-eng-odd-v2` (the 21:9 crop cuts the top of her head and the
magnifier hides her face). The Founder product banner's focus moved from
48% to 42% for the new framing. Screen-reader descriptions of eight events
were rewritten to match the new scenes.

