// Builds public/images from images-src/ before every build.
//   PREVIEW_MODE = true  → photos max 1200px wide, WebP q55 (fine on screen, useless for a real site)
//   PREVIEW_MODE = false → photos max 2560px wide, WebP q82 (go-live quality)
// Logos/icons (logo*, icon*, .svg, .ico) are copied as-is. Full-res originals stay in
// images-src/ (private repo, never served). Files already in public/images that have no
// source in images-src/ are left alone.
import { readFileSync, readdirSync, mkdirSync, copyFileSync, statSync, existsSync } from "node:fs";
import { join, extname, basename, dirname, relative } from "node:path";
import sharp from "sharp";

const root = new URL("..", import.meta.url).pathname;
const SRC = join(root, "images-src");
const OUT = join(root, "public", "images");

const siteTs = readFileSync(join(root, "src/lib/site.ts"), "utf8");
const preview = /export const PREVIEW_MODE\s*=\s*true/.test(siteTs);
const opts = preview ? { width: 1200, quality: 55 } : { width: 2560, quality: 82 };

if (!existsSync(SRC)) {
  console.log("[site-images] no images-src/ — skipped");
  process.exit(0);
}

const PHOTO = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff"]);
const isAsIs = (name) => /^(logo|icon)/i.test(name) || !PHOTO.has(extname(name).toLowerCase());

function* walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (!f.startsWith(".") && !/\.(md|txt)$/i.test(f)) yield p;
  }
}

let n = 0;
for (const file of walk(SRC)) {
  const rel = relative(SRC, file);
  const name = basename(file);
  if (isAsIs(name)) {
    const dest = join(OUT, rel);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(file, dest);
  } else {
    const dest = join(OUT, rel.slice(0, -extname(rel).length) + ".webp");
    mkdirSync(dirname(dest), { recursive: true });
    await sharp(file)
      .rotate()
      .resize({ width: opts.width, withoutEnlargement: true })
      .webp({ quality: opts.quality })
      .toFile(dest);
  }
  n++;
}
console.log(
  `[site-images] ${n} files → public/images (${preview ? "PREVIEW low-res" : "LIVE full quality"})`,
);
