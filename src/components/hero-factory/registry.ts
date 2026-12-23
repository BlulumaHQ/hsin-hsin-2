// Hero 工廠 v2 — every axis is a list of parts. A hero = one pick per axis.
// Code format: L07-B03-R01.06.09-T02.05.08-F12-C02-P04

export type Part = { id: number; key: string; name: string; zh: string; tags?: string[] };

export const LAYOUTS: Part[] = [
  { id: 1, key: "left", name: "Left stack", zh: "文字靠左" },
  { id: 2, key: "center", name: "Centred statement", zh: "置中大標" },
  { id: 3, key: "giant", name: "Bottom giant type", zh: "底部超大字" },
  { id: 4, key: "split", name: "Split panel", zh: "左右分割" },
  { id: 5, key: "editorial", name: "Editorial cover", zh: "雜誌封面" },
  { id: 6, key: "index", name: "Side index list", zh: "側邊編號清單" },
  { id: 7, key: "card", name: "Floating card", zh: "浮動資訊卡" },
  { id: 8, key: "corner", name: "Corner caption", zh: "角落標題" },
  { id: 9, key: "framed", name: "Inset frame", zh: "內框照片" },
  { id: 10, key: "vertical", name: "Vertical title rail", zh: "直式標題" },
  { id: 11, key: "band", name: "Marquee band", zh: "跑馬燈字條" },
  { id: 12, key: "stack", name: "Photo stack", zh: "照片堆疊" },
];

export const BACKGROUNDS: Part[] = [
  { id: 1, key: "flow", name: "Flow lines", zh: "流線 wave" },
  { id: 2, key: "dots", name: "Dot grid", zh: "點陣" },
  { id: 3, key: "blueprint", name: "Blueprint grid", zh: "藍圖格線" },
  { id: 4, key: "mesh", name: "Gradient mesh", zh: "漸層光暈" },
  { id: 5, key: "constellation", name: "Constellation", zh: "星座連線" },
  { id: 6, key: "topo", name: "Contour lines", zh: "等高線" },
  { id: 7, key: "ripples", name: "Ripples", zh: "漣漪" },
  { id: 8, key: "rain", name: "Diagonal streaks", zh: "斜線流光" },
  { id: 9, key: "pixels", name: "Pixel field", zh: "像素方塊" },
  { id: 10, key: "marquee", name: "Type marquee", zh: "文字跑馬燈" },
  { id: 11, key: "rings", name: "Orbit rings", zh: "軌道圓環" },
  { id: 12, key: "noise", name: "Film grain + spotlight", zh: "顆粒聚光" },
  // Brand-made (from the client's logo mark) — preferred for real sites.
  { id: 13, key: "markSwarm", name: "Logo particle swarm", zh: "Logo 粒子聚散" },
  { id: 14, key: "markField", name: "Logo field follows cursor", zh: "Logo 陣列轉向游標" },
  { id: 15, key: "markEcho", name: "Logo echo rings", zh: "Logo 回音層" },
];
/** Background ids drawn from the client's own logo. Library ids 1–12 are generic samples: each may be used on a real site only once (see design_recent). */
export const BRAND_BACKGROUNDS = [13, 14, 15];

export const REVEALS: Part[] = [
  { id: 1, key: "shutters", name: "Shutters", zh: "直向百葉" },
  { id: 2, key: "slices", name: "Slices", zh: "橫向切片" },
  { id: 3, key: "circle", name: "Circle iris", zh: "圓形擴散" },
  { id: 4, key: "diagonal", name: "Diagonal wipe", zh: "斜角擦開" },
  { id: 5, key: "zoom", name: "Zoom through", zh: "穿越放大" },
  { id: 6, key: "fade", name: "Cross fade", zh: "淡入" },
  { id: 7, key: "blocks", name: "Pixel blocks", zh: "像素方塊" },
  { id: 8, key: "curtain", name: "Curtain split", zh: "左右拉幕" },
  { id: 9, key: "blinds", name: "Thin blinds", zh: "細百葉窗" },
  { id: 10, key: "push", name: "Push slide", zh: "推移換頁" },
  { id: 11, key: "rise", name: "Wipe up", zh: "由下升起" },
  { id: 12, key: "inset", name: "Frame open", zh: "方框展開" },
];

export const TEXTFX: Part[] = [
  { id: 1, key: "chars", name: "Letters rise", zh: "逐字升起" },
  { id: 2, key: "words", name: "Words fade up", zh: "逐詞浮現" },
  { id: 3, key: "lines", name: "Masked lines", zh: "遮罩逐行" },
  { id: 4, key: "blur", name: "Un-blur", zh: "模糊變清楚" },
  { id: 5, key: "typewriter", name: "Typewriter", zh: "打字機" },
  { id: 6, key: "scramble", name: "Decode", zh: "亂碼解碼" },
  { id: 7, key: "scale", name: "Scale in", zh: "縮放進場" },
  { id: 8, key: "tracking", name: "Tracking collapse", zh: "字距收合" },
  { id: 9, key: "flip", name: "3D flip", zh: "3D 翻轉" },
  { id: 10, key: "skew", name: "Skew slide", zh: "斜切滑入" },
];

export const CONTROLS: Part[] = [
  { id: 1, key: "bars", name: "Progress bars", zh: "進度條" },
  { id: 2, key: "numbers", name: "01 / 04", zh: "數字頁碼" },
  { id: 3, key: "dots", name: "Dots", zh: "圓點" },
  { id: 4, key: "thumbs", name: "Thumbnails", zh: "縮圖" },
  { id: 5, key: "vertical", name: "Vertical list", zh: "直式清單" },
  { id: 6, key: "ring", name: "Ring timer", zh: "圓形倒數" },
];

export type FontPair = { id: number; display: string; body: string; dw: string; bw: string; upper?: boolean; italic?: boolean; tags: string[] };
// dw/bw = Google Fonts weight spec. Tags = moods/industries this pairing suits.
export const FONTS: FontPair[] = [
  { id: 1, display: "Playfair Display", body: "Lato", dw: "ital,wght@0,600;1,600", bw: "wght@400;700", italic: true, tags: ["luxury", "legal", "hospitality"] },
  { id: 2, display: "Cormorant", body: "Figtree", dw: "ital,wght@0,500;1,500", bw: "wght@400;600", italic: true, tags: ["luxury", "heritage", "beauty"] },
  { id: 3, display: "Fraunces", body: "Manrope", dw: "ital,wght@0,500;1,500", bw: "wght@400;600", italic: true, tags: ["warm", "trades", "food"] },
  { id: 4, display: "DM Serif Display", body: "DM Sans", dw: "ital@0;1", bw: "wght@400;600", italic: true, tags: ["editorial", "food", "clinic"] },
  { id: 5, display: "Libre Baskerville", body: "Plus Jakarta Sans", dw: "ital,wght@0,700;1,400", bw: "wght@400;600", italic: true, tags: ["professional", "beauty"] },
  { id: 6, display: "Bodoni Moda", body: "Jost", dw: "ital,opsz,wght@0,6..96,500;1,6..96,500", bw: "wght@300;500", italic: true, tags: ["fashion", "beauty", "luxury"] },
  { id: 7, display: "Shippori Mincho", body: "Zen Kaku Gothic New", dw: "wght@600", bw: "wght@400;500", tags: ["japanese", "calm", "beauty"] },
  { id: 8, display: "Instrument Serif", body: "Inter Tight", dw: "ital@0;1", bw: "wght@400;600", italic: true, tags: ["tech", "studio", "modern"] },
  { id: 9, display: "Young Serif", body: "Instrument Sans", dw: "wght@400", bw: "wght@400;600", tags: ["friendly", "food", "kids"] },
  { id: 10, display: "Gloock", body: "Outfit", dw: "wght@400", bw: "wght@300;500", tags: ["bold-serif", "realestate"] },
  { id: 11, display: "Newsreader", body: "Geist", dw: "ital,opsz,wght@0,6..72,500;1,6..72,500", bw: "wght@400;600", italic: true, tags: ["editorial", "finance", "legal"] },
  { id: 12, display: "Bricolage Grotesque", body: "Nunito Sans", dw: "opsz,wght@12..96,700", bw: "wght@400;600", tags: ["playful", "trades", "food"] },
  { id: 13, display: "Syne", body: "Public Sans", dw: "wght@700;800", bw: "wght@400;600", tags: ["creative", "construction"] },
  { id: 14, display: "Unbounded", body: "Karla", dw: "wght@600", bw: "wght@400;600", tags: ["tech", "loud", "trades"] },
  { id: 15, display: "Archivo", body: "Space Mono", dw: "wdth,wght@125,800", bw: "wght@400", upper: true, tags: ["industrial", "engineering"] },
  { id: 16, display: "Anton", body: "Libre Franklin", dw: "wght@400", bw: "wght@400;600", upper: true, tags: ["loud", "sport", "trades"] },
  { id: 17, display: "Big Shoulders Display", body: "Work Sans", dw: "wght@800", bw: "wght@400;600", upper: true, tags: ["industrial", "safety"] },
  { id: 18, display: "Barlow Condensed", body: "IBM Plex Sans", dw: "wght@600;700", bw: "wght@400;600", upper: true, tags: ["trades", "construction"] },
  { id: 19, display: "Oswald", body: "Source Sans 3", dw: "wght@600", bw: "wght@400;600", upper: true, tags: ["construction", "auto"] },
  { id: 20, display: "Bebas Neue", body: "Rubik", dw: "wght@400", bw: "wght@400;500", upper: true, tags: ["sport", "auto", "loud"] },
  { id: 21, display: "Sora", body: "Source Sans 3", dw: "wght@700", bw: "wght@400;600", tags: ["tech", "clinic", "modern"] },
  { id: 22, display: "Space Grotesk", body: "Inter", dw: "wght@700", bw: "wght@400;600", tags: ["tech", "saas"] },
  { id: 23, display: "Clash Grotesk", body: "Satoshi", dw: "", bw: "", tags: ["fallback"] },
  { id: 24, display: "Epilogue", body: "Epilogue", dw: "wght@800", bw: "wght@400;500", tags: ["modern", "studio"] },
  { id: 25, display: "Familjen Grotesk", body: "Albert Sans", dw: "wght@700", bw: "wght@400;600", tags: ["construction", "modern"] },
  { id: 26, display: "Red Hat Display", body: "Red Hat Text", dw: "wght@800", bw: "wght@400;500", tags: ["corporate", "clinic"] },
  { id: 27, display: "Urbanist", body: "Mulish", dw: "wght@800", bw: "wght@400;600", tags: ["realestate", "modern"] },
  { id: 28, display: "Lexend", body: "Lexend", dw: "wght@700", bw: "wght@400", tags: ["clinic", "education", "kids"] },
  { id: 29, display: "Chivo", body: "Chivo Mono", dw: "wght@800", bw: "wght@400", tags: ["engineering", "industrial"] },
  { id: 30, display: "Instrument Sans", body: "Instrument Sans", dw: "wdth,wght@75..100,700", bw: "wght@400", tags: ["minimal", "studio"] },
  { id: 31, display: "Spectral", body: "Karla", dw: "ital,wght@0,600;1,500", bw: "wght@400;600", italic: true, tags: ["heritage", "legal", "editorial"] },
  { id: 32, display: "Cinzel", body: "Raleway", dw: "wght@600", bw: "wght@400;600", upper: true, tags: ["heritage", "luxury", "construction"] },
  { id: 33, display: "Marcellus", body: "Montserrat", dw: "wght@400", bw: "wght@400;600", tags: ["heritage", "spa"] },
  { id: 34, display: "Italiana", body: "Nunito", dw: "wght@400", bw: "wght@400;600", tags: ["beauty", "fashion"] },
  { id: 35, display: "Abril Fatface", body: "Poppins", dw: "wght@400", bw: "wght@400;500", tags: ["loud", "food", "fashion"] },
  { id: 36, display: "Rozha One", body: "Hind", dw: "wght@400", bw: "wght@400;500", tags: ["bold-serif", "food"] },
  { id: 37, display: "Teko", body: "Barlow", dw: "wght@600", bw: "wght@400;600", upper: true, tags: ["auto", "construction", "sport"] },
  { id: 38, display: "Saira Condensed", body: "Saira", dw: "wght@700", bw: "wght@400", upper: true, tags: ["engineering", "auto"] },
  { id: 39, display: "Krona One", body: "Manrope", dw: "wght@400", bw: "wght@400;600", tags: ["construction", "tech", "wide"] },
  { id: 40, display: "Michroma", body: "IBM Plex Sans", dw: "wght@400", bw: "wght@400;600", upper: true, tags: ["engineering", "wide"] },
  { id: 41, display: "Libre Caslon Display", body: "Libre Franklin", dw: "wght@400", bw: "wght@400;600", tags: ["heritage", "legal", "editorial"] },
  { id: 42, display: "Darker Grotesque", body: "Darker Grotesque", dw: "wght@800", bw: "wght@500", tags: ["creative", "fashion"] },
].filter((f) => f.dw !== ""); // drop non-Google fallbacks

export type Palette = { id: number; name: string; bg: string; ink: string; accent: string; light: string; tags: string[] };
export const PALETTES: Palette[] = [
  { id: 1, name: "Espresso & brass", bg: "#211A16", ink: "#F4EFE7", accent: "#D9B26A", light: "#F4EFE7", tags: ["heritage"] },
  { id: 2, name: "Ink & hi-vis", bg: "#141414", ink: "#F7F6F3", accent: "#F2A900", light: "#ECEAE5", tags: ["construction"] },
  { id: 3, name: "Night blueprint", bg: "#0E1A2B", ink: "#EAF1F8", accent: "#5BC0EB", light: "#F2F5F8", tags: ["engineering"] },
  { id: 4, name: "Forest & lime", bg: "#16261D", ink: "#EEF2EA", accent: "#C8E66E", light: "#EEF1EA", tags: ["green"] },
  { id: 5, name: "Oxblood & cream", bg: "#2A1013", ink: "#F6EFE6", accent: "#E7B98A", light: "#F6EFE6", tags: ["luxury"] },
  { id: 6, name: "Graphite & signal red", bg: "#1C1F22", ink: "#F1F1EF", accent: "#E5432B", light: "#EFEFEC", tags: ["safety"] },
  { id: 7, name: "Navy & coral", bg: "#0F1E3D", ink: "#F5F3EF", accent: "#FF7A59", light: "#F5F3EF", tags: ["clinic"] },
  { id: 8, name: "Plum & blush", bg: "#2B1630", ink: "#F8EFF2", accent: "#F2A7C3", light: "#F8EFF2", tags: ["beauty"] },
  { id: 9, name: "Slate & teal", bg: "#1B2530", ink: "#EEF3F4", accent: "#2EC4B6", light: "#EEF3F4", tags: ["tech"] },
  { id: 10, name: "Charcoal & copper", bg: "#1E1C1A", ink: "#F3EEE8", accent: "#C8733F", light: "#F3EEE8", tags: ["trades"] },
  { id: 11, name: "Midnight & electric", bg: "#0B0B1A", ink: "#F1F0FF", accent: "#7C83FF", light: "#F1F0FF", tags: ["tech"] },
  { id: 12, name: "Olive & sand", bg: "#2A2B1E", ink: "#F3EFE3", accent: "#E3C77A", light: "#F3EFE3", tags: ["natural"] },
  { id: 13, name: "Kingsgate espresso & brass", bg: "#1E1713", ink: "#F4EFE7", accent: "#C9A15A", light: "#F4EFE7", tags: ["heritage", "construction"] },
  { id: 14, name: "Steel night & amber", bg: "#0F1B2A", ink: "#EEF2F6", accent: "#F2A93B", light: "#E9EDF1", tags: ["engineering", "construction"] },
];

export type Combo = { L: number; B: number; R: number[]; T: number[]; F: number; C: number; P: number };

const pad = (n: number) => String(n).padStart(2, "0");
export const encode = (c: Combo) =>
  `L${pad(c.L)}-B${pad(c.B)}-R${c.R.map(pad).join(".")}-T${c.T.map(pad).join(".")}-F${pad(c.F)}-C${pad(c.C)}-P${pad(c.P)}`;

export function decode(code: string): Combo | null {
  const m = /^L(\d+)-B(\d+)-R([\d.]+)-T([\d.]+)-F(\d+)-C(\d+)-P(\d+)$/.exec(code.trim());
  if (!m) return null;
  return { L: +m[1], B: +m[2], R: m[3].split(".").map(Number), T: m[4].split(".").map(Number), F: +m[5], C: +m[6], P: +m[7] };
}

// small seeded RNG (mulberry32)
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)];
function pickDistinct(r: () => number, ids: number[], n: number, avoid: number[] = []) {
  const pool = ids.filter((i) => !avoid.includes(i));
  const out: number[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out;
}

export type Lock = Partial<Combo>;
/** avoid = combos already used recently (or the sibling A/B version): no axis value is reused. */
export function generate(seed: number, lock: Lock = {}, avoid: Combo[] = []): Combo {
  const r = rng(seed);
  const used = (k: "L" | "B" | "F" | "C" | "P") => avoid.map((a) => a[k]);
  const freshPick = (list: { id: number }[], k: "L" | "B" | "F" | "C" | "P") => {
    const pool = list.map((x) => x.id).filter((id) => !used(k).includes(id));
    return pick(r, pool.length ? pool : list.map((x) => x.id));
  };
  return {
    L: lock.L ?? freshPick(LAYOUTS, "L"),
    B: lock.B ?? freshPick(BACKGROUNDS, "B"),
    R: lock.R ?? pickDistinct(r, REVEALS.map((x) => x.id).filter((i) => i !== 6), 3, avoid.flatMap((a) => a.R)),
    T: lock.T ?? pickDistinct(r, TEXTFX.map((x) => x.id), 4, avoid.flatMap((a) => a.T)),
    F: lock.F ?? freshPick(FONTS, "F"),
    C: lock.C ?? freshPick(CONTROLS, "C"),
    P: lock.P ?? freshPick(PALETTES, "P"),
  };
}

export const byId = <T extends { id: number }>(list: T[], id: number) => list.find((x) => x.id === id) ?? list[0];

export function fontHref(ids: number[]) {
  const fams = new Set<string>();
  ids.map((id) => byId(FONTS, id)).forEach((f) => {
    fams.add(`family=${f.display.replace(/ /g, "+")}:${f.dw}`);
    if (f.body !== f.display) fams.add(`family=${f.body.replace(/ /g, "+")}:${f.bw}`);
  });
  return `https://fonts.googleapis.com/css2?${[...fams].join("&")}&display=swap`;
}

/** For real client sites. history = hero combos logged in design_recent (oldest first).
 *  Background guidance (Sony, Dec 17 2026 — flexible, not a ban): don't let the same background
 *  keep showing up. A library background can come back when it truly fits the client, but not
 *  on any of the last 6 sites, and it must look different (bgScale / bgSpeed / colours / layout).
 *  Brand-made backgrounds (13–15, from the client's own logo) are a good default and
 *  look different per client anyway. Every other axis avoids the last 8 sites. */
export function generateForSite(seed: number, history: Combo[], lock: Lock = {}): Combo {
  const c = generate(seed, lock, history.slice(-8));
  if (lock.B) return c;
  const last6 = new Set(history.slice(-6).map((h) => h.B));
  const pool = BACKGROUNDS.map((b) => b.id).filter((b) => !last6.has(b));
  const r = rng(seed + 7);
  return { ...c, B: pool.length ? pool[Math.floor(r() * pool.length)] : c.B };
}
