/**
 * Share images (Open Graph): public/images/og/<slug>.jpg, 1200 × 630, from each project's hero
 * (brief: "Open Graph image = its hero"). Applies the hero's Figma crop and flips; a hero pair
 * (REIGER_LAMP) is placed side by side. JPEG because several share targets don't accept WebP.
 * Also the default share image (landing / About / Gallery / 404): public/images/og/default.jpg — the name
 * WILLIAM / WALLACE / DYACK on white in the loader's type (Unica Bold, −7%), drawn from the loader's outlined
 * words (src/components/site/loaderWords.ts), so no web font is needed.
 * Run: npm run make:og (re-run whenever a hero changes).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { heroMedia, projects } from "../src/content/projects";
import type { Media } from "../src/content/types";
import { LOADER_WORDS } from "../src/components/site/loaderWords";

const W = 1200;
const H = 630;
const OUT = path.join(process.cwd(), "public/images/og");

async function tile(m: Media, width: number): Promise<Buffer> {
  const src = path.join(process.cwd(), "public", m.kind === "video" ? m.poster : m.src);
  let img = sharp(src);
  const { width: sw = m.width, height: sh = m.height } = await img.metadata();
  if (m.crop) {
    // Clamp to the source (rounding can overshoot an edge by a pixel).
    const left = Math.max(0, Math.round(m.crop.x * sw));
    const top = Math.max(0, Math.round(m.crop.y * sh));
    const width = Math.min(sw - left, Math.round(m.crop.w * sw));
    const height = Math.min(sh - top, Math.round(m.crop.h * sh));
    img = sharp(await img.extract({ left, top, width, height }).toBuffer());
  }
  if (m.transform === "flipX") img = img.flop();
  if (m.transform === "rotate180") img = img.rotate(180);
  return img.resize(width, H, { fit: "cover" }).toBuffer();
}

/** The name stacked in three lines, left-aligned on a 32px margin (like the loader's WILLIAM / WALLACE), ink on white. */
async function defaultImage() {
  const M = 32;
  const GAP = 18;
  const total = LOADER_WORDS.reduce((h, w) => h + w.viewBox[1], 0);
  const k = (H - 2 * M - GAP * (LOADER_WORDS.length - 1)) / total; // fill the height
  let y = M;
  const paths = LOADER_WORDS.map((w) => {
    const g = `<path transform="translate(${M} ${y.toFixed(1)}) scale(${k.toFixed(4)})" d="${w.d}" fill="#000000"/>`;
    y += w.viewBox[1] * k + GAP;
    return g;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#ffffff"/>${paths}</svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(OUT, "default.jpg"));
  console.log("og default");
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  await defaultImage();
  for (const p of projects) {
    const media = heroMedia(p);
    if (!media.length) throw new Error(`${p.slug}: no hero`);
    const w = Math.floor(W / media.length);
    const tiles = await Promise.all(media.map((m) => tile(m, w)));
    await sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
      .composite(tiles.map((input, i) => ({ input, left: i * w, top: 0 })))
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(OUT, `${p.slug}.jpg`));
    console.log("og", p.slug);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
