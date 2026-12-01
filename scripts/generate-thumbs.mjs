/*
 * generate-thumbs.mjs — an "X-thumb.webp" next to every case image in
 * public/Assets (getThumbnail() in lib/shared.ts points at them; without
 * one, the full-size image is downloaded instead).
 *
 * It also keeps the FULL-SIZE photos light (what the lightbox opens): a
 * gallery photo or certificate scan bigger than MAX_EDGE px on its long side
 * (a phone photo is 4000+ px, 1–1.5 MB) is scaled down to MAX_EDGE in place,
 * its metadata kept. Runs on every deploy (CI: npm run thumbs), so a new
 * photo dropped in public/ is fixed by itself. Screenshots are never
 * touched (their text must stay sharp).
 *
 *   npm run thumbs             only what's missing
 *   npm run thumbs -- --dry    show what it would do
 *   npm run thumbs -- --force  regenerate everything
 *   npm run thumbs -- --all    include PNG/JPEG and the other folders
 */

import { readdirSync, statSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname, extname, basename, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");

/* Cards show thumbnails with object-fit in a fixed box: 640px is plenty */
const THUMB_WIDTH = 640;
const THUMB_QUALITY = 72;

/* Full-size photos: the long side is capped here (sharp on a 4K screen in
   the lightbox, a third of a phone photo's weight) */
const MAX_EDGE = 2560;
const FULL_QUALITY = 82;
const CAPPED_DIRS = ["Assets/gallery/", "Assets/certificates/"];

const args = new Set(process.argv.slice(2));
const FORCE = args.has("--force");
const DRY = args.has("--dry");

if (!existsSync(PUBLIC)) {
  console.error("✖ public/ not found.");
  process.exit(1);
}

const SOURCE_EXT = /\.(webp|png|jpe?g)$/i;

/* Case images (getThumbnail()), the certificates (Assets/certificates/,
   data/certificates.ts) and the personal photos (Assets/gallery/,
   data/gallery-photos.ts): .webp/.jpeg only (not old Assets/Cases/thumbnails/).
   --all lifts these limits. */
const ALL = args.has("--all");

const shouldProcess = (relPath) => {
  if (ALL) return true;
  if (!/\.(webp|jpe?g)$/i.test(relPath)) return false;
  if (relPath.startsWith("Assets/Cases/thumbnails/")) return false;
  return ["Assets/Cases/", "Assets/certificates/", "Assets/gallery/"].some((dir) => relPath.startsWith(dir));
};

/** Every image that isn't already a thumbnail */
const images = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
      continue;
    }
    if (!SOURCE_EXT.test(entry) || /-thumb\.\w+$/i.test(entry)) continue;

    const rel = relative(PUBLIC, full).split(/[\\/]/).join("/");
    if (shouldProcess(rel)) images.push(full);
  }
};
walk(PUBLIC);

/*
 * getThumbnail preserves the original extension: "1.png" → "1-thumb.png".
 * So we must write with the same extension, or the code will look for a file we never created.
 */
const thumbPathFor = (file) => {
  const ext = extname(file);
  return join(dirname(file), `${basename(file, ext)}-thumb${ext}`);
};

/* 1. Full-size photos over MAX_EDGE → scaled down in place */
let capped = 0;
for (const file of images) {
  const rel = relative(PUBLIC, file).split(/[\\/]/).join("/");
  if (!CAPPED_DIRS.some((dir) => rel.startsWith(dir))) continue;
  try {
    const { width = 0, height = 0 } = await sharp(file).metadata();
    if (Math.max(width, height) <= MAX_EDGE) continue;
    if (DRY) {
      console.log(`would scale   ${rel} (${width}×${height} → ${MAX_EDGE}px)`);
      continue;
    }
    const ext = extname(file).toLowerCase();
    const pipeline = sharp(file)
      .rotate() // respect the camera's orientation before the EXIF tag is rewritten
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .keepMetadata();
    if (ext === ".jpg" || ext === ".jpeg") pipeline.jpeg({ quality: FULL_QUALITY, mozjpeg: true });
    else pipeline.webp({ quality: FULL_QUALITY });
    const buffer = await pipeline.toBuffer();
    writeFileSync(file, buffer);
    capped++;
    /* Its thumbnail is remade below from the new pixels */
    rmSync(thumbPathFor(file), { force: true });
  } catch (error) {
    console.error(`✖ ${rel}: ${error instanceof Error ? error.message : error}`);
  }
}
if (capped) console.log(`Full-size photos scaled down to ${MAX_EDGE}px: ${capped}`);

/* 2. The thumbnails */
let created = 0;
let skipped = 0;
let failed = 0;
let sourceBytes = 0;
let thumbBytes = 0;

for (const file of images) {
  const target = thumbPathFor(file);

  if (!FORCE && existsSync(target)) {
    skipped++;
    continue;
  }

  const rel = relative(PUBLIC, file).split(/[\\/]/).join("/");

  if (DRY) {
    console.log(`would create  ${rel.replace(SOURCE_EXT, "-thumb$&")}`);
    created++;
    continue;
  }

  try {
    const pipeline = sharp(file).resize({
      width: THUMB_WIDTH,
      // No upscaling: images narrower than this width are copied as-is
      withoutEnlargement: true,
    });

    const ext = extname(file).toLowerCase();
    if (ext === ".png") pipeline.png({ quality: THUMB_QUALITY, compressionLevel: 9 });
    else if (ext === ".jpg" || ext === ".jpeg") pipeline.jpeg({ quality: THUMB_QUALITY, mozjpeg: true });
    else pipeline.webp({ quality: THUMB_QUALITY });

    await pipeline.toFile(target);

    sourceBytes += statSync(file).size;
    thumbBytes += statSync(target).size;
    created++;

    if (created % 50 === 0) console.log(`  … ${created} generated`);
  } catch (error) {
    failed++;
    console.error(`✖ ${rel}: ${error instanceof Error ? error.message : error}`);
  }
}

console.log("");
console.log(`Source images found : ${images.length}`);
console.log(`Thumbnails created  : ${created}${DRY ? " (dry run — nothing written)" : ""}`);
console.log(`Already present     : ${skipped}`);
if (failed > 0) console.log(`Failed              : ${failed}`);

if (!DRY && created > 0 && sourceBytes > 0) {
  const mb = (b) => (b / 1024 / 1024).toFixed(1);
  const saved = sourceBytes - thumbBytes;
  console.log("");
  console.log(`Full-size total     : ${mb(sourceBytes)} MB`);
  console.log(`Thumbnail total     : ${mb(thumbBytes)} MB`);
  console.log(`Saved per full load : ${mb(saved)} MB (${Math.round((saved / sourceBytes) * 100)}% smaller)`);
  console.log("");
  console.log("Commit the new -thumb files, then run `npm run check:links` to confirm.");
}

process.exit(failed > 0 ? 1 : 0);
