// Text colours that stay readable on any palette (WCAG AA). Used by the parts, the heroes and the styles,
// so a new palette or client colour can't produce unreadable text. Hex in, hex out.

export const AA = 5.2; // small text needs 4.5:1 — margin for patterns, grids and grain behind it
export const AA_LARGE = 3.5; // 24px+, or 18.66px+ bold: 3:1

type V3 = [number, number, number];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as V3;
const toHex = (c: V3) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const unlin = (v: number) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

export const luminance = (hex: string) => { const [r, g, b] = rgb(hex); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export const contrast = (a: string, b: string) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** top painted at the given opacity over under. */
export const blend = (top: string, under: string, opacity: number) => { const a = rgb(top), b = rgb(under); return toHex([0, 1, 2].map((i) => a[i]! * opacity + b[i]! * (1 - opacity)) as V3); };

const toLch = (hex: string): V3 => {
  const [r, g, b] = rgb(hex).map(lin) as V3;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
};
/** OKLCH → hex, lowering chroma until the colour fits in sRGB (keeps the hue). */
const fromLch = ([L, C, h]: V3): string => {
  for (let c = C; ; c -= 0.005) {
    const A = Math.max(0, c) * Math.cos(h), B = Math.max(0, c) * Math.sin(h);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const out: V3 = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || out.every((v) => v > -0.002 && v < 1.002)) return toHex(out.map((v) => unlin(Math.max(0, v))) as V3);
  }
};

/** Same hue, lightness moved only as far as needed to read on bg. Already readable → unchanged. */
export function readable(color: string, bg: string, target = AA): string {
  if (contrast(color, bg) >= target) return color;
  const [L, C, h] = toLch(color), up = contrast("#ffffff", bg) > contrast("#000000", bg);
  for (let d = 0.01; d < 1; d += 0.01) {
    const l = up ? L + d : L - d;
    if (l <= 0 || l >= 1) break;
    const c = fromLch([l, C, h]);
    if (contrast(c, bg) >= target) return c;
  }
  return up ? "#ffffff" : "#000000";
}

/** Label colour on a filled colour (buttons, bands): the first candidate that reads, else black or white. */
export function labelOn(fill: string, ...prefer: string[]): string {
  const ok = [...prefer, "#111111", "#ffffff"].find((c) => contrast(c, fill) >= 4.55);
  return ok ?? (contrast("#000000", fill) >= contrast("#ffffff", fill) ? "#000000" : "#ffffff");
}

/** Button fill + label. A strong accent that only just misses AA with white is deepened a touch and keeps its white label. */
export function button(accent: string, dark = "#111111"): { background: string; color: string } {
  const w = contrast("#ffffff", accent);
  return w >= 3.6 && w < 4.55 ? { background: readable(accent, "#ffffff", 4.55), color: "#ffffff" } : { background: accent, color: labelOn(accent, dark) };
}

/** Opacity for secondary text: as quiet as `want`, raised until every [text, background] pair reads. */
export function quietOpacity(pairs: [string, string][], want = 0.72): number {
  for (let o = want; o < 1; o += 0.02) if (pairs.every(([t, b]) => contrast(blend(t, b, o), b) >= AA)) return Math.round(o * 100) / 100;
  return 1;
}
