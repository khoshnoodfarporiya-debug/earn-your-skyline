/**
 * The brand files, all made from the logo's own geometry.
 *
 * Run: npm run build:brand
 *
 * The mark is "Ascent" (chosen by the owner, 29 Nov 2026): five towers
 * stepping up, the tallest gold and lit. Its shapes live in `lib/ui/logo.ts`;
 * the game draws them inline (`components/brand/LogoMark.tsx`) and this turns
 * the same shapes into every file a platform needs, so a Home Screen icon and
 * the header mark cannot drift apart. It replaced the "lit window" mark and
 * its pipeline in `build-purchase-art.ts`.
 *
 *   art-source/branding/ascent-mark.svg  the master, kept beside the old ones
 *   app/icon.png                    256  the browser tab icon (Next file convention)
 *   app/apple-icon.png              180  an iPhone's Home Screen; square, iOS rounds it
 *   public/icons/icon-192.png       192  Android and desktop install (manifest)
 *   public/icons/icon-512.png       512
 *   public/icons/icon-maskable-512  512  Android cuts its own shape: the drawing sits
 *                                        inside the central safe zone, the tile is full bleed
 *   public/visuals/brand/logo-mark-{64,128,256}.webp  the mark with its rounded tile
 *   app/opengraph-image.png  1200x630  the link-preview card
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { logoSvg } from "../lib/ui/logo";

const png = (svg: string, size: number) =>
  sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png({ compressionLevel: 9 });

async function main() {
  writeFileSync("art-source/branding/ascent-mark.svg", logoSvg({ rounded: false }) + "\n");

  /* Square and full bleed: iOS and Android round icons themselves, and a
     pre-rounded tile would show the page colour in its corners. */
  const square = (inset: number) => logoSvg({ rounded: false, inset });
  await png(square(0.92), 256).toFile("app/icon.png");
  await png(square(0.9), 180).toFile("app/apple-icon.png");
  await png(square(0.92), 192).toFile("public/icons/icon-192.png");
  await png(square(0.92), 512).toFile("public/icons/icon-512.png");
  /* The maskable safe zone is a circle of 40% radius: the spire must sit
     inside it, so the drawing is smaller here. */
  await png(square(0.72), 512).toFile("public/icons/icon-maskable-512.png");

  for (const size of [64, 128, 256]) {
    await sharp(Buffer.from(logoSvg({ rounded: true })), { density: 300 })
      .resize(size, size)
      .webp({ quality: 92, effort: 6 })
      .toFile(`public/visuals/brand/logo-mark-${size}.webp`);
  }

  /* The link-preview card: the night sky, a gold glow on the horizon, and
     the mark in the middle. The title travels as text in the card's own
     metadata, so none is drawn here. */
  const mark = await sharp(Buffer.from(logoSvg({ rounded: true })), { density: 300 })
    .resize(300, 300)
    .png()
    .toBuffer();
  const sky = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<defs>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1E38"/><stop offset="1" stop-color="#060D18"/></linearGradient>
<radialGradient id="g" cx="0.5" cy="1" r="0.7"><stop offset="0" stop-color="#F4B860" stop-opacity="0.28"/><stop offset="1" stop-color="#F4B860" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1200" height="630" fill="url(#s)"/>
<rect width="1200" height="630" fill="url(#g)"/>
</svg>`;
  await sharp(Buffer.from(sky))
    .composite([{ input: mark, left: 450, top: 150 }])
    .png({ compressionLevel: 9 })
    .toFile("app/opengraph-image.png");

  console.log("  brand: master svg, app icons, manifest icons, logo-mark 64/128/256, opengraph card");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
