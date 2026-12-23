// Style 圖層 — code-drawn artwork for ST01–ST20. Pure functions returning SVG markup:
// no DOM, deterministic (seeded), so they render the same on the server and in the browser.
// Every colour comes from the palette passed in, so the same style restyles itself per client.

import { blend } from "@/lib/contrast";

export type View = "hero" | "poster" | "band";
export type Pal = { bg: string; ink: string; a: string; b: string; c: string };
export type Ctx = { w: number; h: number; v: View; p: Pal; id: string; photo?: string };
type Art = (c: Ctx) => string;

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const n = (x: number) => Math.round(x * 10) / 10;
const { sin, cos, PI, min, max, sqrt, abs, floor } = Math;
const range = (k: number) => Array.from({ length: max(0, floor(k)) }, (_, i) => i);
const rect = (x: number, y: number, w: number, h: number, f: string, x2 = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${x2}/>`;
const circ = (x: number, y: number, r: number, f: string, x2 = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${x2}/>`;
const path = (d: string, f = "none", x2 = "") => `<path d="${d}" fill="${f}" ${x2}/>`;
const stroke = (c: string, w: number, x = "") => `stroke="${c}" stroke-width="${w}" ${x}`;
const g = (inner: string, x = "") => `<g ${x}>${inner}</g>`;
const poly = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;

/** Where the subject sits: right of the copy in a hero, below the title on a poster. */
const focus = ({ w, h, v }: Ctx) => (v === "hero" ? { x: w * 0.74, y: h * 0.5, s: h * 0.42 } : v === "poster" ? { x: w * 0.5, y: h * 0.62, s: w * 0.4 } : { x: w / 2, y: h / 2, s: h * 0.5 });

/* ---------- 5×7 pixel alphabet, used for stitched / pixel / dotted headlines ---------- */
const GLYPH: Record<string, string> = {
  A: "01110100011000111111100011000110001", B: "11110100011000111110100011000111110", C: "01111100001000010000100001000001111", D: "11110100011000110001100011000111110",
  E: "11111100001000011110100001000011111", F: "11111100001000011110100001000010000", G: "01111100001000010011100011000101111", H: "10001100011000111111100011000110001",
  I: "11111001000010000100001000010011111", J: "00111000100001000010000101001001100", K: "10001100101010011000101001001010001", L: "10000100001000010000100001000011111",
  M: "10001110111010110101100011000110001", N: "10001110011010110011100011000110001", O: "01110100011000110001100011000101110", P: "11110100011000111110100001000010000",
  Q: "01110100011000110001101011001001101", R: "11110100011000111110101001001010001", S: "01111100001000001110000010000111110", T: "11111001000010000100001000010000100",
  U: "10001100011000110001100011000101110", V: "10001100011000110001100010101000100", W: "10001100011000110101101011010101010", X: "10001100010101000100010101000110001",
  Y: "10001100010101000100001000010000100", Z: "11111000010001000100010001000011111", "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110",
  "2": "01110100010000100110010001000011111", "&": "01100100101010001000101011001001101", "!": "00100001000010000100001000000000100", ".": "00000000000000000000000000110001100",
};
/** Cells of a word laid out on a grid, 6 columns per letter. */
export function pixelWord(word: string) {
  const cells: [number, number][] = [];
  [...word.toUpperCase()].forEach((ch, k) => {
    const gl = GLYPH[ch];
    if (gl) [...gl].forEach((b, i) => b === "1" && cells.push([k * 6 + (i % 5), floor(i / 5)]));
  });
  return { cells, cols: word.length * 6 - 1, rows: 7 };
}
const bitmap = (rows: string[], mirror = false) => {
  const out: { x: number; y: number; k: string }[] = [];
  rows.forEach((r, y) => {
    const full = mirror ? r + [...r].reverse().slice(1).join("") : r;
    [...full].forEach((k, x) => k !== "." && out.push({ x, y, k }));
  });
  const cols = mirror ? rows[0].length * 2 - 1 : rows[0].length;
  return { out, cols, rows: rows.length };
};

/* ---------- shared defs ---------- */
const grain = (id: string, freq = 0.8, strength = 0.35, dark = 0) =>
  `<filter id="${id}-gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 ${dark} 0 0 0 0 ${dark} 0 0 0 0 ${dark} 0 0 0 ${strength * 4} ${-strength * 1.6}"/></filter>`;
const grainRect = (c: Ctx) => `<rect width="${c.w}" height="${c.h}" filter="url(#${c.id}-gr)"/>`;
/** Wobbly edge: turns clean vectors into crayon, lino or torn paper. */
const rough = (id: string, name: string, freq: number, scale: number) =>
  `<filter id="${id}-${name}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;

/* ST01 ---------- Cross-stitch ---------- */
const stitch = (cells: { x: number; y: number }[], ox: number, oy: number, u: number, color: string) => {
  const q = u * 0.06;
  let a = "", b = "";
  for (const { x, y } of cells) {
    const X = ox + x * u, Y = oy + y * u;
    a += `M${n(X + q)} ${n(Y + u - q)}L${n(X + u - q)} ${n(Y + q)}`;
    b += `M${n(X + q)} ${n(Y + q)}L${n(X + u - q)} ${n(Y + u - q)}`;
  }
  const sw = n(u * 0.3);
  return path(a, "none", `${stroke(color, sw)} stroke-linecap="round" opacity=".82"`) + path(b, "none", `${stroke(color, sw)} stroke-linecap="round"`);
};
const SAMPLER = [
  "..............a", ".............aa", "......a.....aab", ".....aaa....abb", "....aabaa..aabb", "....abbba...aab", "....aabaa....aa", ".....aaa......c",
  "......c....c..c", "..cc..c..ccc..c", "..ccc.c.cccc..c", "...cccc.ccc...c", ".....cc..cc...c", "......ccc.cc..c", ".aa.....cc.cc.c", "aaaa......cccsc",
  "abba.aa.....ccc", "aaaacaaa......c", ".aa.cabba.....c", "..ccccaaa..cccc", "....cc.a..ccccc", ".....cccccc...c", "..............c", "......aaaaaaaaa",
  ".......abababab", ".......aaaaaaaa", "........bababab", "........aaaaaaa", ".........aaaaaa",
].map((r) => r.replace("s", "c"));
const crossStitch: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  const weave = `<pattern id="${c.id}-w" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.5H6M0 4.5H6" ${stroke(p.ink, 0.5)} opacity=".10"/><path d="M1.5 0V6M4.5 0V6" ${stroke(p.ink, 0.5)} opacity=".10"/></pattern>`;
  let o = `<defs>${weave}</defs>` + rect(0, 0, w, h, p.bg) + rect(0, 0, w, h, `url(#${c.id}-w)`);
  const row = ["..a...", ".aba..", "abcba.", ".aba.b", "..a..."];
  const border = (x: number, y: number, u: number, len: number) => {
    const bm = bitmap(row); let s = "";
    (["a", "b", "c"] as const).forEach((k) => {
      const cells = range(len / (6 * u)).flatMap((i) => bm.out.filter((q) => q.k === k).map((q) => ({ x: q.x + i * 6, y: q.y })));
      s += stitch(cells, x, y, u, k === "a" ? p.a : k === "b" ? p.b : p.c);
    });
    return s;
  };
  if (v === "band") { const u = h / 9; return o + border(0, u * 2, u, w + u * 6); }
  const bm = bitmap(SAMPLER, true), u = (f.s * 2.02) / bm.rows;
  const ox = f.x - (bm.cols * u) / 2, oy = f.y - (bm.rows * u) / 2;
  (["a", "b", "c"] as const).forEach((k) => { o += stitch(bm.out.filter((q) => q.k === k), ox, oy, u, k === "a" ? p.a : k === "b" ? p.b : p.c); });
  const bu = v === "hero" ? 9 : 8;
  return o + border(v === "hero" ? w * 0.5 : 0, h - bu * 6, bu, v === "hero" ? w * 0.5 : w + 40);
};

/* ST02 ---------- Polka dots: the subject is built only from dots ---------- */
const polka: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c), r = rng(11);
  const cols = [p.a, p.b, p.c, p.ink];
  let o = rect(0, 0, w, h, p.bg);
  if (v === "band") {
    const u = h / 4;
    range(w / u + 2).forEach((i) => range(5).forEach((j) => { o += circ(i * u + (j % 2 ? u / 2 : 0), j * u, u * (0.2 + 0.12 * ((i + j) % 3)), cols[(i * 2 + j) % 4]); }));
    return o;
  }
  const S = f.s * (v === "poster" ? 0.86 : 1.06), cx = f.x, cy = f.y - S * (v === "poster" ? -0.06 : 0.08);
  // gelato: three scoops + cone
  const inside = (x: number, y: number): number => {
    const X = (x - cx) / S, Y = (y - cy) / S;
    if (Y > 0.12 && Y < 1.06 && abs(X) < 0.46 * (1 - (Y - 0.12) / 0.98)) return 4;
    if (Y > 0.04 && Y < 0.14 && abs(X) < 0.54) return 5;
    if (X * X + (Y + 0.72) ** 2 < 0.1) return 1;
    if ((X + 0.27) ** 2 + (Y + 0.22) ** 2 < 0.108) return 2;
    if ((X - 0.27) ** 2 + (Y + 0.22) ** 2 < 0.108) return 3;
    return 0;
  };
  const step = S * 0.056;
  for (let j = 0; j * step * 0.87 < h; j++)
    for (let i = 0; i * step < w; i++) {
      const x = i * step + (j % 2 ? step / 2 : 0), y = j * step * 0.87, k = inside(x, y);
      if (!k) continue;
      const wob = 0.4 + 0.1 * r();
      const X = (x - cx) / S, Y = (y - cy) / S;
      const wafer = (floor((X + Y) * 9) + floor((Y - X) * 9)) % 2 === 0;
      const col = k === 1 ? (r() < 0.86 ? p.a : p.ink) : k === 2 ? (r() < 0.86 ? p.b : p.ink) : k === 3 ? (r() < 0.86 ? p.c : p.ink) : k === 5 ? p.ink : wafer ? p.ink : p.c;
      o += circ(x, y, step * wob, col);
    }
  const placed: [number, number][] = [];
  const spacing = v === "hero" ? 62 : 60;
  for (let t = 0; t < 2600; t++) {
    const x = r() * w, y = r() * h;
    if (v === "hero" && x < w * 0.5) continue;
    if (v === "poster" && y < h * 0.36) continue;
    const near = [0, 1, 2, 3, 4, 5, 6, 7].some((k) => inside(x + cos((k * PI) / 4) * 34, y + sin((k * PI) / 4) * 34)) || inside(x, y);
    if (near || placed.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < spacing ** 2)) continue;
    placed.push([x, y]);
    const fade = v === "hero" ? min(1, (x - w * 0.48) / (w * 0.16)) : 1;
    o += circ(x, y, (6 + r() * 11) * fade, cols[floor(r() * 4)]);
  }
  return o;
};

/* ST03 ---------- Naive design: crayon + uneven line ---------- */
const naive: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c), r = rng(5);
  const defs = `<defs>${rough(c.id, "cr", 0.035, 9)}<filter id="${c.id}-wax" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="3" result="t"/><feColorMatrix in="t" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -7 4.4" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="x"/><feDisplacementMap in="x" in2="t" scale="7"/></filter></defs>`;
  let o = defs + rect(0, 0, w, h, p.bg);
  let clip = 0;
  const scribble = (d: string, x: number, y: number, W: number, H: number, col: string, gap = 11) => {
    const id = `${c.id}-k${clip++}`;
    let z = `M${n(x)} ${n(y + H)}`;
    range((W + H) / gap + 1).forEach((i) => { const t = i * gap; z += i % 2 ? `L${n(x + t + r() * 6)} ${n(y - 6 + r() * 12)}` : `L${n(x + t - H * 0.55)} ${n(y + H + r() * 10)}`; });
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + g(path(z, "none", `${stroke(col, gap * 1.15)} stroke-linecap="round" stroke-linejoin="round"`), `clip-path="url(#${id})" filter="url(#${c.id}-wax)"`);
  };
  const line = (d: string, sw = 7, col = p.ink) => path(d, "none", `${stroke(col, sw)} stroke-linecap="round" stroke-linejoin="round" filter="url(#${c.id}-cr)"`);
  if (v === "band") {
    range(w / 150 + 1).forEach((i) => {
      const x = i * 150 + 60, col = [p.a, p.b, p.c][i % 3];
      o += line(`M${x} ${h * 0.95}Q${x - 8} ${h * 0.75} ${x} ${h * 0.5}`, 6, p.ink);
      range(6).forEach((k) => { o += g(circ(x + cos((k * PI) / 3) * h * 0.14, h * 0.34 + sin((k * PI) / 3) * h * 0.14, h * 0.1, col), `filter="url(#${c.id}-wax)"`); });
      o += circ(x, h * 0.34, h * 0.07, p.ink);
    });
    return o;
  }
  const S = f.s, X = (x: number) => n(f.x + x * S), Y = (y: number) => n(f.y + y * S);
  // sun
  const sx = v === "hero" ? 0.92 : 0.6, sy = v === "hero" ? -0.72 : -0.72;
  o += scribble(`M${X(sx - 0.2)} ${Y(sy)}a${n(S * 0.2)} ${n(S * 0.2)} 0 1 0 ${n(S * 0.4)} 0a${n(S * 0.2)} ${n(S * 0.2)} 0 1 0 ${n(-S * 0.4)} 0Z`, X(sx - 0.2), Y(sy - 0.2), S * 0.4, S * 0.4, p.c);
  range(11).forEach((k) => { const a = (k / 11) * 2 * PI; o += line(`M${X(sx + cos(a) * 0.26)} ${Y(sy + sin(a) * 0.26)}L${X(sx + cos(a) * 0.36)} ${Y(sy + sin(a) * 0.36)}`, 8, p.c); });
  // sleepy cat loaf
  const body = `M${X(-0.82)} ${Y(0.66)}C${X(-0.98)} ${Y(0.1)} ${X(-0.5)} ${Y(-0.06)} ${X(-0.02)} ${Y(0)}C${X(0.5)} ${Y(0.02)} ${X(0.78)} ${Y(0.24)} ${X(0.72)} ${Y(0.66)}Z`;
  const head = `M${X(-0.86)} ${Y(-0.06)}L${X(-0.82)} ${Y(-0.52)}L${X(-0.6)} ${Y(-0.3)}Q${X(-0.42)} ${Y(-0.35)} ${X(-0.26)} ${Y(-0.29)}L${X(-0.04)} ${Y(-0.5)}L${X(-0.02)} ${Y(-0.04)}C${X(0)} ${Y(0.28)} ${X(-0.9)} ${Y(0.32)} ${X(-0.86)} ${Y(-0.06)}Z`;
  o += scribble(body, X(-1), Y(-0.08), S * 1.85, S * 0.8, p.a, 13) + line(body);
  o += path(head, p.bg) + scribble(head, X(-0.95), Y(-0.55), S, S * 0.85, p.a, 13) + line(head);
  o += line(`M${X(0.7)} ${Y(0.6)}C${X(1.1)} ${Y(0.6)} ${X(1.08)} ${Y(0.12)} ${X(0.9)} ${Y(0.06)}`, 20, p.a) + line(`M${X(0.72)} ${Y(0.66)}C${X(1.18)} ${Y(0.68)} ${X(1.16)} ${Y(0.06)} ${X(0.92)} ${Y(0)}`);
  o += line(`M${X(-0.68)} ${Y(-0.04)}q${n(S * 0.06)} ${n(S * 0.07)} ${n(S * 0.13)} 0M${X(-0.34)} ${Y(-0.04)}q${n(S * 0.06)} ${n(S * 0.07)} ${n(S * 0.13)} 0M${X(-0.48)} ${Y(0.06)}l${n(S * 0.05)} ${n(S * 0.04)}l${n(S * 0.05)} ${n(-S * 0.05)}M${X(-0.43)} ${Y(0.1)}v${n(S * 0.04)}`);
  o += line(`M${X(-0.9)} ${Y(0.04)}l${n(-S * 0.16)} ${n(-S * 0.03)}M${X(-0.9)} ${Y(0.12)}l${n(-S * 0.15)} ${n(S * 0.04)}M${X(0.02)} ${Y(0.04)}l${n(S * 0.16)} ${n(-S * 0.05)}M${X(0.02)} ${Y(0.12)}l${n(S * 0.16)} ${n(S * 0.03)}`, 5);
  // rug + flowers
  o += scribble(`M${X(-1.15)} ${Y(0.72)}L${X(1.15)} ${Y(0.7)}L${X(1.22)} ${Y(0.86)}L${X(-1.22)} ${Y(0.88)}Z`, X(-1.25), Y(0.68), S * 2.5, S * 0.22, p.b, 12);
  [[1.02, 0.55, p.b], [-1.12, 0.5, p.c]].forEach(([a, b, col]) => {
    const x = a as number, y = b as number;
    if (v === "poster" && x > 1) return;
    o += line(`M${X(x)} ${Y(y + 0.2)}Q${X(x - 0.03)} ${Y(y)} ${X(x)} ${Y(y - 0.3)}`, 6);
    range(5).forEach((k) => { o += g(circ(X(x + cos((k * 2 * PI) / 5) * 0.09), Y(y - 0.36 + sin((k * 2 * PI) / 5) * 0.09), S * 0.065, col as string), `filter="url(#${c.id}-wax)"`); });
    o += circ(X(x), Y(y - 0.36), S * 0.04, p.ink);
  });
  return o;
};

/* ST04 ---------- American Dynamism: industrial data poster ---------- */
const dynamism: Art = (c) => {
  const { w, h, p, v } = c;
  const u = v === "band" ? h / 6 : 25;
  let gridD = "";
  range(w / u + 1).forEach((i) => (gridD += `M${n(i * u)} 0V${h}`)); range(h / u + 1).forEach((i) => (gridD += `M0 ${n(i * u)}H${w}`));
  let o = rect(0, 0, w, h, p.bg) + path(gridD, "none", `${stroke(p.ink, 0.7)} opacity=".2"`);
  if (v === "band") { range(w / (u * 2) + 1).forEach((i) => { o += rect(i * u * 2, h - u, u, u, p.a) + rect(i * u * 2, 0, u, u / 2, p.ink); }); return o; }
  const base = v === "hero" ? h * 0.84 : h * 0.9, x0 = v === "hero" ? w * 0.5 : 50, x1 = w - 50;
  // transmission towers with sagging lines
  const tower = (x: number, H: number) => {
    const t = base - H, a = H * 0.16, arms = [0.1, 0.24, 0.38];
    let d = `M${n(x - a)} ${base}L${n(x - a * 0.22)} ${n(t + H * 0.45)}L${n(x - a * 0.16)} ${n(t + H * 0.06)}L${n(x)} ${n(t)}L${n(x + a * 0.16)} ${n(t + H * 0.06)}L${n(x + a * 0.22)} ${n(t + H * 0.45)}L${n(x + a)} ${base}`;
    range(5).forEach((i) => {
      const y1 = t + H * (0.45 + i * 0.11), y2 = y1 + H * 0.11, k = (y: number) => a * (0.22 + ((y - t - H * 0.45) / (H * 0.55)) * 0.78);
      d += `M${n(x - k(y1))} ${n(y1)}L${n(x + k(y2))} ${n(y2)}M${n(x + k(y1))} ${n(y1)}L${n(x - k(y2))} ${n(y2)}M${n(x - k(y2))} ${n(y2)}H${n(x + k(y2))}`;
    });
    arms.forEach((q, i) => { const L = H * [0.15, 0.2, 0.17][i], y = t + H * q; d += `M${n(x - L)} ${n(y)}L${n(x)} ${n(y - H * 0.035)}L${n(x + L)} ${n(y)}Z`; });
    return { d, ends: arms.map((q, i) => ({ L: H * [0.15, 0.2, 0.17][i], y: t + H * q })) };
  };
  const W = x1 - x0, big = v === "hero" ? h * 0.72 : h * 0.5;
  const T = [tower(x0 + W * 0.36, big), tower(x0 + W * 0.74, big * 0.72), tower(x0 + W * 0.96, big * 0.5)];
  const xs = [x0 + W * 0.36, x0 + W * 0.74, x0 + W * 0.96];
  let wires = "";
  [0, 1, 2].forEach((k) => [-1, 1].forEach((s) => {
    const pt = (i: number) => [xs[i] + s * T[i].ends[k].L, T[i].ends[k].y];
    const [ax, ay] = pt(0), [bx, by] = pt(1), [dx, dy] = pt(2);
    wires += `M${n(v === "hero" ? w * 0.5 : -10)} ${n(ay - 14)}Q${n((x0 + ax) / 2)} ${n(ay + 40)} ${n(ax)} ${n(ay)}Q${n((ax + bx) / 2)} ${n((ay + by) / 2 + 60)} ${n(bx)} ${n(by)}Q${n((bx + dx) / 2)} ${n((by + dy) / 2 + 34)} ${n(dx)} ${n(dy)}Q${n((dx + w) / 2)} ${n(dy + 18)} ${w + 10} ${n(dy + 10)}`;
  }));
  o += circ(x0 + W * 0.6, base - big * 0.55, big * 0.36, p.a);
  o += path(wires, "none", stroke(p.ink, 2)) + T.map((t, i) => path(t.d, "none", `${stroke(p.ink, [5.5, 4, 3][i])} stroke-linejoin="round"`)).join("");
  o += rect(x0, base, W, 8, p.ink);
  range(W / 25).forEach((i) => { if (i % 2 === 0) o += rect(x0 + i * 25, base + 8, 25, 16, p.a); });
  const mono = `font-family="'Space Mono',monospace" font-size="${v === "hero" ? 15 : 16}" fill="${p.ink}" letter-spacing="1"`;
  const dx = x0 + W * 0.36 - big * 0.28;
  o += path(`M${n(dx)} ${n(base - big)}V${n(base)}M${n(dx - 9)} ${n(base - big)}h18M${n(dx - 9)} ${n(base)}h18`, "none", stroke(p.ink, 2));
  o += `<text x="${n(dx - 14)}" y="${n(base - big * 0.5)}" text-anchor="end" ${mono}>148 FT</text>`;
  return o;
};

/* ST05 ---------- Magazine cover: B/W photo + one slab of ink ---------- */
const magazine: Art = (c) => {
  const { w, h, p, v } = c;
  if (v === "band") { let o = rect(0, 0, w, h, p.a); const r = rng(3); let x = 30; while (x < w) { const b = 3 + floor(r() * 4) * 4; o += rect(x, h * 0.22, b, h * 0.56, p.ink); x += b + 4 + floor(r() * 3) * 5; } return o; }
  const img = `<image href="${c.photo ?? "/images/kgr-hero-tower.webp"}" x="${v === "hero" ? w * 0.47 : -w * 0.93}" y="${v === "hero" ? -40 : h * 0.17}" width="${v === "hero" ? w * 0.6 : h * 1.9}" height="${v === "hero" ? h + 80 : h}" preserveAspectRatio="xMidYMid slice" filter="url(#${c.id}-bw)"/>`;
  const split = v === "hero" ? w * 0.8 : w * 0.6;
  return `<defs><filter id="${c.id}-bw" color-interpolation-filters="sRGB"><feColorMatrix values="-.3 .75 1.05 0 -.22 -.3 .75 1.05 0 -.22 -.3 .75 1.05 0 -.22 0 0 0 1 0"/><feComponentTransfer><feFuncR type="linear" slope="1.5" intercept="-.02"/><feFuncG type="linear" slope="1.5" intercept="-.02"/><feFuncB type="linear" slope="1.5" intercept="-.02"/></feComponentTransfer></filter></defs>` +
    rect(0, 0, w, h, p.bg) + img + rect(split, 0, w - split, h, p.a, `style="mix-blend-mode:multiply"`);
};

/* ST06 ---------- Airbrush: grainy light ---------- */
const airbrush: Art = (c) => {
  const { w, h, p, v, id } = c, f = focus(c);
  const lin = (k: string, a: string, b: string, x2 = 0, y2 = 1) => `<linearGradient id="${id}-${k}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rad = (k: string, stops: [number, string, number][], cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}-${k}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
  const defs = `<defs>${lin("sky", p.bg, p.b)}${rad("glow", [[0, p.a, 1], [0.45, p.a, 0.55], [1, p.a, 0]])}${rad("orb", [[0, p.c, 1], [0.4, p.a, 1], [1, p.b, 1]], 0.36, 0.3, 0.8)}${lin("d1", p.a, p.b, 0.3, 1)}${lin("d2", p.b, p.bg, 0.1, 1)}${lin("d3", p.c, p.b, 0.2, 1)}
  <filter id="${id}-gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.9 -.95"/></filter><filter id="${id}-gl" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="21"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 2.1 -1.12"/></filter><filter id="${id}-bl"><feGaussianBlur stdDeviation="26"/></filter></defs>`;
  const tex = `<rect width="${w}" height="${h}" filter="url(#${id}-gr)" opacity=".75"/><rect width="${w}" height="${h}" filter="url(#${id}-gl)" opacity=".5" style="mix-blend-mode:soft-light"/>`;
  if (v === "band") return defs + rect(0, 0, w, h, `url(#${id}-sky)`) + range(9).map((i) => circ((i + 0.5) * (w / 9), h * 0.5, h * 0.34, `url(#${id}-orb)`)).join("") + tex;
  const S = f.s, H = v === "hero" ? h * 0.68 : h * 0.78;
  const dune = (y: number, a: number, k: string, ph: number, x0 = 0) => { let d = `M${x0} ${h}V${n(y)}`; range(41).forEach((i) => { const t = i / 40; d += `L${n(x0 + (w - x0) * t)} ${n(y - a * sin(t * PI * 1.5 + ph) - a * 0.35 * sin(t * PI * 3 + ph))}`; }); return path(d + `V${h}Z`, `url(#${id}-${k})`); };
  return defs + rect(0, 0, w, h, `url(#${id}-sky)`) +
    circ(f.x, f.y - S * 0.28, S * 1.5, `url(#${id}-glow)`) + circ(f.x, f.y - S * 0.28, S * 0.62, `url(#${id}-orb)`) +
    dune(H + S * 0.02, S * 0.16, "d3", 0.4) + dune(H + S * 0.2, S * 0.18, "d1", 2.1) + dune(H + S * 0.42, S * 0.12, "d2", 4) +
    `<ellipse cx="${n(f.x)}" cy="${n(H + S * 0.34)}" rx="${n(S * 0.42)}" ry="${n(S * 0.05)}" fill="${p.c}" opacity=".55" filter="url(#${id}-bl)"/>` + tex;
};

/* ST07 ---------- Supergraphics: 70s stripes that drive the eye ---------- */
const supergraphics: Art = (c) => {
  const { w, h, p, v } = c, cols = [p.c, p.a, p.b, p.ink];
  let o = `<defs>${grain(c.id, 0.9, 0.22, 0.1)}</defs>` + rect(0, 0, w, h, p.bg);
  if (v === "band") { const t = h / 6; cols.forEach((k, i) => { o += rect(0, t * (i + 1), w, t + 0.6, k); }); return o + grainRect(c); }
  const hero = v === "hero", t = hero ? 33 : 34, N = 4;
  // one ribbon: runs along the bottom, loops once, leaves top right
  const y0 = hero ? h * 0.885 : h * 0.83, cx = hero ? w * 0.72 : w * 0.5, R = hero ? h * 0.24 : w * 0.21;
  cols.forEach((k, i) => {
    const r1 = R + (N - 1 - i) * t;
    const base = y0 + (N - 1 - i) * t - (N - 1) * t * 0.5, cy = base - r1;
    o += path(`M-20 ${n(base)}H${n(cx)}A${n(r1)} ${n(r1)} 0 1 0 ${n(cx - r1)} ${n(cy)}A${n(r1)} ${n(r1)} 0 0 0 ${n(cx)} ${n(base)}H${w + 20}`, "none", stroke(k, t + 0.8));
  });
  const cy = y0 - (N - 1) * t * 0.5 - R;
  o += circ(cx, cy, R * 0.52, p.a);
  return o + grainRect(c);
};

/* ST08 ---------- Halftone / pop art ---------- */
const halftone: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  let o = rect(0, 0, w, h, p.bg);
  const dots = (tone: (x: number, y: number) => number, u: number, col: string, x0 = 0, y0 = 0, x1 = w, y1 = h) => {
    let d = "";
    const a = PI / 4, C = cos(a), S = sin(a), R = sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2) / u, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    for (let i = -floor(R); i < R; i++) for (let j = -floor(R); j < R; j++) {
      const x = mx + (i * C - j * S) * u, y = my + (i * S + j * C) * u;
      if (x < x0 - u || x > x1 + u || y < y0 - u || y > y1 + u) continue;
      const r = u * 0.72 * sqrt(max(0, min(1, tone(x, y))));
      if (r > 0.7) d += `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0`;
    }
    return path(d, col);
  };
  if (v === "band") return o + dots((_, y) => 1 - y / h, h / 11, p.a);
  // rays
  range(18).forEach((k) => { if (k % 2) return; const a = (k / 18) * 2 * PI, b = ((k + 1) / 18) * 2 * PI, L = w * 1.4; o += path(poly([[f.x, f.y], [f.x + cos(a) * L, f.y + sin(a) * L], [f.x + cos(b) * L, f.y + sin(b) * L]]), p.b); });
  if (v === "hero") o += `<defs><linearGradient id="${c.id}-f"><stop offset="0" stop-color="${p.bg}"/><stop offset=".72" stop-color="${p.bg}"/><stop offset="1" stop-color="${p.bg}" stop-opacity="0"/></linearGradient></defs>` + rect(0, 0, w * 0.58, h, `url(#${c.id}-f)`);
  else o += rect(0, 0, w, h * 0.3, p.bg);
  o += dots((x, y) => { const d = sqrt((x - f.x) ** 2 + (y - f.y) ** 2) / (f.s * 1.6); return d < 1.5 ? (1.12 - d) * 0.75 : 0; }, 17, p.c, v === "hero" ? w * 0.4 : 0, v === "hero" ? 0 : h * 0.3);
  // pizza slice
  const S = f.s * 1.06, P = (x: number, y: number): [number, number] => { const a = 0.2; return [f.x + (x * cos(a) - y * sin(a)) * S, f.y + (x * sin(a) + y * cos(a)) * S]; };
  const pt = (x: number, y: number) => P(x, y).map(n).join(" ");
  const crust = `M${pt(-0.74, -0.56)}C${pt(-0.8, -0.82)} ${pt(-0.6, -0.9)} ${pt(-0.4, -0.88)}C${pt(-0.1, -1)} ${pt(0.24, -1)} ${pt(0.44, -0.86)}C${pt(0.66, -0.88)} ${pt(0.82, -0.74)} ${pt(0.74, -0.54)}Q${pt(0, -0.8)} ${pt(-0.74, -0.56)}Z`;
  const cheese = `M${pt(-0.66, -0.57)}Q${pt(0, -0.78)} ${pt(0.66, -0.55)}L${pt(0.3, 0.2)}C${pt(0.3, 0.44)} ${pt(0.2, 0.42)} ${pt(0.19, 0.4)}L${pt(0.04, 0.82)}Q${pt(0, 0.9)} ${pt(-0.05, 0.8)}L${pt(-0.2, 0.46)}C${pt(-0.2, 0.74)} ${pt(-0.33, 0.72)} ${pt(-0.32, 0.52)}L${pt(-0.36, 0.1)}Z`;
  const line = `${stroke(p.ink, 9)} stroke-linejoin="round"`;
  o += `<g transform="translate(16 18)">${path(cheese, p.ink) + path(crust, p.ink)}</g>`;
  o += `<clipPath id="${c.id}-ch"><path d="${cheese}"/></clipPath><clipPath id="${c.id}-cr"><path d="${crust}"/></clipPath>`;
  const box = [f.x - S * 1.1, f.y - S * 1.1, f.x + S * 1.1, f.y + S * 1.1] as const;
  o += path(cheese, p.b) + g(dots((x, y) => ((x - f.x) / S) * 0.75 + ((y - f.y) / S) * 0.2 + 0.1, 13, p.a, ...box), `clip-path="url(#${c.id}-ch)"`) + path(cheese, "none", line);
  [[-0.3, -0.38, 0.15], [0.28, -0.4, 0.155], [0, -0.02, 0.15], [0.03, 0.42, 0.11]].forEach(([x, y, r], i) => {
    const [X, Y] = P(x, y), R = r * S;
    o += `<clipPath id="${c.id}-p${i}"><circle cx="${n(X)}" cy="${n(Y)}" r="${n(R)}"/></clipPath>` + circ(X, Y, R, p.a) + g(dots((a, b) => ((a - X) / R) * 0.5 + ((b - Y) / R) * 0.4 + 0.1, 9, p.ink, X - R, Y - R, X + R, Y + R), `clip-path="url(#${c.id}-p${i})"`) + circ(X, Y, R, "none", stroke(p.ink, 7));
  });
  return o + path(crust, "#fff") + g(dots((_, y) => (y - f.y) / S + 1.0, 12, p.a, ...box), `clip-path="url(#${c.id}-cr)"`) + path(crust, "none", line);
};

/* ST09 ---------- Pixel / 8-bit ---------- */
const ROBOT = [
  "........kk", "........ka", ".......kkk", "...kkkkkkk", "..kbbbbbbb", "..kbwwwwww", ".kkbwkkwww", ".kabwkkwww", ".kabwwwwww", ".kkbwwwkkk", "..kbbbbbbb", "...kkkkkkk",
  "....kbbbbb", ".kkkkkkkkk", "kaakbbbccc", "kaakbbbcwc", "kkkkbbbccc", "..kkbbbbbb", "..kakkkkkk", "..kkkbbbkk", "....kbbbk.", "...kkkkkk.", "...kaaaak.", "...kkkkkk.",
];
const pixel: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  const u = v === "band" ? h / 8 : floor((f.s * (v === "poster" ? 1.5 : 1.75)) / 24);
  const cell = (x: number, y: number, W: number, H: number, k: string) => rect(x, y, W + 0.4, H + 0.4, k, `shape-rendering="crispEdges"`);
  let o = rect(0, 0, w, h, p.bg);
  const ground = (gy: number) => {
    let s = cell(0, gy, w, h - gy, p.b) + cell(0, gy, w, u, p.c);
    range(w / u + 1).forEach((i) => { if (i % 4 < 2) s += cell(i * u, gy + u, u, u, p.c); range((h - gy) / u).forEach((j) => { if (j > 2 && (i * 7 + j * 5) % 11 === 0) s += cell(i * u, gy + j * u, u * 2, u, p.ink); }); });
    return s;
  };
  if (v === "band") return o + ground(u * 2);
  const r = rng(8);
  range(60).forEach(() => { const x = floor((r() * w) / u) * u, y = floor((r() * h * 0.72) / u) * u; if (v === "poster" && y < h * 0.36) return; if (v === "hero" && x < w * 0.5) return; o += cell(x, y, u / 2, u / 2, p.ink === "#111" ? p.a : "#fff"); });
  const cloud = (x: number, y: number) => [[2, 0, 4], [1, 1, 8], [0, 2, 11]].map(([a, b, L]) => cell(x + a * u, y + b * u, L * u, u, "#fff")).join("");
  const gy = h - u * (v === "hero" ? 7 : 8);
  o += ground(gy);
  const bm = bitmap(ROBOT, true), ox = floor((f.x - (bm.cols * u) / 2) / u) * u, oy = gy - bm.rows * u;
  const col: Record<string, string> = { k: p.ink, a: p.a, b: p.b, c: p.c, w: "#fff" };
  o += cloud(ox - u * 15, oy + u * 2) + cloud(ox + u * 21, oy + u * 7);
  bm.out.forEach((q) => { o += cell(ox + q.x * u, oy + q.y * u, u, u, col[q.k]); });
  const heart = bitmap([".kk.kk.", "kaakaak", "kawaaak", "kaaaaak", ".kaaak.", "..kak..", "...k..."]);
  (v === "hero" ? [[-10, 15], [23, 0]] : [[21, 3]]).forEach(([a, b]) => heart.out.forEach((q) => { o += cell(ox + (a + q.x) * u, oy + (b + q.y) * u, u, u, col[q.k]); }));
  const block = (x: number, y: number) => cell(x, y, u * 5, u * 5, p.ink) + cell(x + u, y + u, u * 3, u * 3, p.c) + cell(x + u * 2, y + u * 2, u, u, p.ink);
  return o + block(ox + u * 24, gy - u * 5) + block(ox + u * 29, gy - u * 5) + block(ox + u * 26, gy - u * 10);
};

/* ST10 ---------- Blueprint ---------- */
const blueprint: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  let d1 = "", d2 = "";
  const u = v === "band" ? h / 10 : 20;
  range(w / u + 1).forEach((i) => (i % 5 ? (d1 += `M${n(i * u)} 0V${h}`) : (d2 += `M${n(i * u)} 0V${h}`))); range(h / u + 1).forEach((i) => (i % 5 ? (d1 += `M0 ${n(i * u)}H${w}`) : (d2 += `M0 ${n(i * u)}H${w}`)));
  let o = rect(0, 0, w, h, p.bg) + path(d1, "none", `${stroke(p.ink, 0.6)} opacity=".13"`) + path(d2, "none", `${stroke(p.ink, 0.9)} opacity=".26"`);
  const L = (d: string, sw = 2.4, x = "") => path(d, "none", `${stroke(p.ink, sw)} stroke-linejoin="round" ${x}`);
  const txt = (x: number, y: number, s: string, a = "middle", sz = 14) => `<text x="${n(x)}" y="${n(y)}" text-anchor="${a}" font-family="'Chivo Mono',monospace" font-size="${sz}" fill="${p.ink}">${s}</text>`;
  const dim = (x1: number, x2: number, y: number, s: string) => L(`M${n(x1)} ${n(y)}H${n(x2)}M${n(x1 - 5)} ${n(y + 5)}l10 -10M${n(x2 - 5)} ${n(y + 5)}l10 -10M${n(x1)} ${n(y - 12)}v24M${n(x2)} ${n(y - 12)}v24`, 1.3) + `<rect x="${n((x1 + x2) / 2 - 42)}" y="${n(y - 10)}" width="84" height="20" fill="${p.bg}"/>` + txt((x1 + x2) / 2, y + 5, s);
  if (v === "band") { range(w / 320 + 1).forEach((i) => (o += dim(i * 320 + 30, i * 320 + 320, h / 2, `${[12, 8, 16, 10][i % 4]}'-0"`))); return o; }
  const S = f.s * 1.14, X = (x: number) => n(f.x + x * S), Y = (y: number) => n(f.y + 0.1 * S + y * S);
  const box = (x: number, y: number, W: number, H: number) => `M${X(x)} ${Y(y)}H${X(x + W)}V${Y(y + H)}H${X(x)}Z`;
  // modern two-storey house elevation
  o += L(`M${X(-1.12)} ${Y(0.5)}H${X(1.12)}`, 5);
  o += L(box(-0.9, -0.02, 1.16, 0.52) + box(-0.56, -0.6, 1.36, 0.58), 3.4);
  o += L(`M${X(-0.64)} ${Y(-0.6)}L${X(-0.6)} ${Y(-0.68)}H${X(0.84)}L${X(0.88)} ${Y(-0.6)}ZM${X(-0.98)} ${Y(-0.02)}V${Y(-0.08)}H${X(-0.56)}`, 3);
  o += L(box(-0.44, -0.46, 0.5, 0.36) + `M${X(-0.19)} ${Y(-0.46)}V${Y(-0.1)}` + box(0.18, -0.46, 0.22, 0.36) + box(0.5, -0.46, 0.22, 0.36) + box(-0.78, 0.1, 0.34, 0.26) + `M${X(-0.61)} ${Y(0.1)}V${Y(0.36)}` + box(-0.3, 0.08, 0.18, 0.42) + box(-0.04, 0.1, 0.22, 0.4) + `M${X(0.07)} ${Y(0.1)}V${Y(0.5)}`, 2);
  o += L(box(0.4, 0.06, 0.4, 0.44) + range(5).map((i) => `M${X(0.4)} ${Y(0.06 + (i + 1) * 0.073)}H${X(0.8)}`).join(""), 1.7);
  // siding hatch
  o += `<clipPath id="${c.id}-s"><path d="${box(-0.56, -0.6, 0.12, 0.58)}${box(0.06, -0.6, 0.12, 0.58)}${box(0.72, -0.6, 0.08, 0.58)}"/></clipPath>` + g(L(range(60).map((i) => `M${X(-0.6)} ${Y(-0.6 + i * 0.022)}L${X(0.9)} ${Y(-0.6 + i * 0.022 - 0.0)}`).join(""), 0.9), `clip-path="url(#${c.id}-s)"`);
  // trees
  o += L(`M${X(-1.06)} ${Y(0.5)}V${Y(0.1)}` + `M${X(0.98)} ${Y(0.5)}V${Y(-0.05)}`, 1.6) + circ(+X(-1.06), +Y(-0.02), S * 0.14, "none", stroke(p.ink, 1.4)) + circ(+X(0.98), +Y(-0.2), S * 0.17, "none", stroke(p.ink, 1.4)) + circ(+X(-1.06), +Y(-0.02), S * 0.09, "none", `${stroke(p.ink, 1)} stroke-dasharray="4 4"`) + circ(+X(0.98), +Y(-0.2), S * 0.11, "none", `${stroke(p.ink, 1)} stroke-dasharray="4 4"`);
  o += dim(+X(-0.9), +X(0.8), +Y(0.64), `42'-6"`) + dim(+X(-0.56), +X(0.8), +Y(-0.82), `34'-0"`);
  // redline note in the accent colour
  o += path(`M${X(0.06)} ${Y(-0.28)}m${n(-S * 0.3)} 0a${n(S * 0.3)} ${n(S * 0.22)} 0 1 0 ${n(S * 0.6)} 0a${n(S * 0.3)} ${n(S * 0.22)} 0 1 0 ${n(-S * 0.6)} 0`, "none", `${stroke(p.a, 3.4)} stroke-dasharray="14 5" transform="translate(${n(-S * 0.25)} 0)"`);
  o += `<text x="${X(-1.06)}" y="${Y(-0.42)}" font-family="'Chivo Mono',monospace" font-weight="700" font-size="${v === "hero" ? 17 : 16}" fill="${p.a}">BIGGER</text><text x="${X(-1.06)}" y="${n(+Y(-0.42) + 20)}" font-family="'Chivo Mono',monospace" font-weight="700" font-size="${v === "hero" ? 17 : 16}" fill="${p.a}">WINDOW</text>`;
  return o;
};

/* ST11 ---------- Linocut ---------- */
const linocut: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c), r = rng(17);
  const defs = `<defs>${rough(c.id, "li", 0.045, 7)}<filter id="${c.id}-ink"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 6.6"/><feComposite in="SourceGraphic" operator="in"/></filter></defs>`;
  let o = defs + rect(0, 0, w, h, p.bg);
  const gouge = (x: number, y: number, len: number, a: number, t: number, _ = "") => { const c1 = cos(a), s1 = sin(a), nx = -s1 * t, ny = c1 * t; return `M${n(x)} ${n(y)}Q${n(x + c1 * len * 0.5 + nx)} ${n(y + s1 * len * 0.5 + ny)} ${n(x + c1 * len)} ${n(y + s1 * len)}Q${n(x + c1 * len * 0.5 - nx)} ${n(y + s1 * len * 0.5 - ny)} ${n(x)} ${n(y)}Z`; };
  const wrap = (s: string) => g(s, `filter="url(#${c.id}-li)"`);
  if (v === "band") { let d = ""; range(w / 12).forEach((i) => range(3).forEach((j) => (d += gouge(i * 12 + (j % 2) * 6 + r() * 5, h * (0.1 + j * 0.3) + r() * 6, h * 0.24, PI / 2 + (r() - 0.5) * 0.2, 4, "x")))); return o + rect(0, 0, w, h, p.ink) + wrap(path(d, p.bg)); }
  const S = f.s * 1.08, L = f.x - S * 1.12, R = f.x + S * 1.12, T = f.y - S * (v === "hero" ? 1.0 : 0.82), B = f.y + S * (v === "hero" ? 1.0 : 0.86), W = R - L, H = B - T;
  const sx = f.x + S * 0.2, sy = T + H * 0.36, sr = S * 0.27;
  let s = rect(L, T, W, H, p.ink);
  // carved sky: rays around the sun
  let rays = "";
  range(5).forEach((ring) => { const k = 44 + ring * 10; range(k).forEach((i) => { const a = (i / k) * 2 * PI + ring * 0.07 + (r() - 0.5) * 0.02; rays += gouge(sx + cos(a) * sr * (1.22 + ring * 0.66), sy + sin(a) * sr * (1.22 + ring * 0.66), sr * 0.54, a, 4 + ring * 1.3, "x"); }); });
  s += path(rays, p.bg) + circ(sx, sy, sr, p.a);
  const ridge = (pts: [number, number][], fill: string) => { const q = pts.map(([x, y]) => [L + x * W, T + y * H] as [number, number]); return path(poly([...q, [R, B], [L, B]]), fill); };
  s += ridge([[0, 0.62], [0.13, 0.46], [0.22, 0.55], [0.4, 0.28], [0.52, 0.46], [0.6, 0.4], [0.8, 0.6], [0.9, 0.52], [1, 0.6]], p.ink);
  let cuts = "";
  [[0.4, 0.29, 0.34], [0.13, 0.47, 0.18], [0.6, 0.41, 0.2], [0.9, 0.53, 0.12]].forEach(([x, y, d]) => { range(16).forEach((i) => { const t = i / 16; cuts += gouge(L + (x - t * 0.02) * W, T + (y + t * d) * H, (14 + t * 90) * (S / 320), PI * 0.8 + (r() - 0.5) * 0.16, 4, "x"); }); });
  s += path(cuts, p.bg);
  // river + fields
  s += ridge([[0, 0.72], [0.3, 0.66], [0.6, 0.7], [1, 0.64]], p.b);
  let field = "";
  range(26).forEach((i) => range(5).forEach((j) => (field += gouge(L + (i / 26) * W + j * 9, T + (0.755 + j * 0.052) * H + r() * 8, W / 32, (r() - 0.5) * 0.2, 4.4, "x"))));
  s += path(field, p.bg);
  // conifers
  const tree = (x: number, y: number, z: number) => { let q = rect(x - z * 0.035, y - z * 0.1, z * 0.07, z * 0.14, p.ink), cut = ""; range(5).forEach((i) => { const yy = y - z * 0.1 - i * z * 0.17, hw = z * (0.27 - i * 0.046); q += path(poly([[x - hw, yy], [x, yy - z * 0.3], [x + hw, yy]]), p.ink); range(4).forEach((k) => (cut += gouge(x - hw * 0.55 + k * hw * 0.36, yy - z * 0.035, z * 0.09, -PI / 2 + (k - 1.5) * -0.22, 2.6, "x"))); }); return q + path(cut, p.bg); };
  [[0.08, 0.95, 0.62], [0.23, 1.0, 0.8], [0.93, 0.98, 0.86], [0.78, 0.93, 0.5]].forEach(([x, y, z]) => (s += tree(L + x * W, T + y * H, z * S * 0.82)));
  s += path(`M${L} ${T}H${R}V${B}H${L}Z`, "none", stroke(p.ink, 16));
  return o + g(wrap(s), `filter="url(#${c.id}-ink)"`);
};

/* ST12 ---------- Art Deco ---------- */
const deco: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  let o = rect(0, 0, w, h, p.bg);
  const gold = (d: string, sw = 2.5, x = "") => path(d, "none", `${stroke(p.a, sw)} ${x}`);
  if (v === "band") { const R = h * 0.5; range(w / R + 2).forEach((i) => range(3).forEach((j) => range(5).forEach((k) => (o += circ(i * R * 2 - (j % 2 ? R : 0), h * 1.0 - j * R * 0.5 + R * 0.2, R * (1 - k * 0.19), k % 2 ? p.bg : j === 1 ? p.b : p.bg, stroke(p.a, 2)))))); return o; }
  if (v === "poster") f.y += h * 0.01;
  const S = f.s * (v === "poster" ? 0.9 : 1.06), x = f.x, b = f.y + S * 0.94;
  const arch = (hw: number, top: number) => `M${n(x - hw)} ${n(b)}V${n(top + hw)}A${n(hw)} ${n(hw)} 0 0 1 ${n(x + hw)} ${n(top + hw)}V${n(b)}`;
  [1, 0.94, 0.9].forEach((k, i) => (o += path(arch(S * 0.9 * k, f.y - S * (1.0 - i * 0.05)) + "Z", i === 0 ? p.b : "none", stroke(p.a, [5, 1.6, 1.6][i]))));
  const id = `${c.id}-a`, hz = f.y + S * 0.32;
  o += `<clipPath id="${id}"><path d="${arch(S * 0.81, f.y - S * 0.9)}Z"/></clipPath>`;
  let s = rect(x - S, f.y - S, S * 2, S * 2, p.bg);
  range(30).forEach((k) => { const a = PI + (k / 30) * PI, a2 = PI + ((k + 0.5) / 30) * PI, L = S * 2; s += path(poly([[x, hz], [x + cos(a) * L, hz + sin(a) * L], [x + cos(a2) * L, hz + sin(a2) * L]]), p.b); s += gold(`M${n(x)} ${n(hz)}L${n(x + cos(a) * L)} ${n(hz + sin(a) * L)}`, 1.5); });
  [0.46, 0.4, 0.34].forEach((k, i) => (s += circ(x, hz, S * k, i === 2 ? p.a : p.bg, stroke(p.a, i === 0 ? 5 : 2))));
  // stepped tower
  [[0.3, -0.06], [0.22, -0.3], [0.14, -0.5], [0.07, -0.66]].forEach(([hw, t]) => { s += rect(x - hw * S, f.y + t * S, hw * 2 * S, S * 1.3, p.ink, stroke(p.bg, 3)); range(floor((hw * 2 * S) / 16)).forEach((i) => { if (i) s += rect(x - hw * S + i * 16 - 2, f.y + t * S + 12, 4, S * 1.2, p.bg); }); });
  s += path(poly([[x - 5, f.y - 0.66 * S], [x, f.y - 0.86 * S], [x + 5, f.y - 0.66 * S]]), p.ink);
  // scalloped sea
  range(4).forEach((j) => range(13).forEach((i) => [0.135, 0.095, 0.055].forEach((R, k) => (s += circ(x - S * 0.95 + i * S * 0.2 + (j % 2 ? S * 0.1 : 0), f.y + S * (0.68 + j * 0.1), S * R, k === 1 ? p.b : p.bg, stroke(p.a, 2.2))))));
  o += g(s, `clip-path="url(#${id})"`) + gold(arch(S * 0.81, f.y - S * 0.9) + "Z", 4);
  o += rect(x - S * 1.04, b, S * 2.08, 10, p.a) + rect(x - S * 1.1, b + 16, S * 2.2, 4, p.a);
  const wing = (sx: number) => range(6).map((i) => gold(`M${n(x + sx * S * (0.97 + i * 0.045))} ${n(b)}V${n(b - S * (0.9 - i * 0.15))}`, 3)).join("");
  return o + wing(1) + wing(-1);
};

/* ST13 ---------- Japanese woodblock (ukiyo-e) ---------- */
const ukiyo: Art = (c) => {
  const { w, h, p, v, id } = c, f = focus(c);
  const defs = `<defs><linearGradient id="${id}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${blend(p.b, p.bg, 0.38)}"/><stop offset=".26" stop-color="${p.bg}"/><stop offset="1" stop-color="${p.bg}"/></linearGradient><linearGradient id="${id}-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.b}"/><stop offset="1" stop-color="${p.ink}"/></linearGradient><filter id="${id}-gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".015 .35" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .55 -.18"/></filter></defs>`;
  const sei = (y0: number, R: number, rows: number, x0 = 0, x1 = w) => { let s = ""; range(rows).forEach((j) => range((x1 - x0) / (R * 2) + 2).forEach((i) => { const cx = x0 + i * R * 2 + (j % 2 ? R : 0) - R, cy = y0 + j * R * 0.5 + R; [1, 0.76, 0.52, 0.28].forEach((k, q) => (s += circ(cx, cy, R * k, q % 2 ? p.bg : j % 3 === 2 ? p.ink : p.b, q ? "" : stroke(p.bg, 3)))); })); return s; };
  if (v === "band") return defs + rect(0, 0, w, h, p.bg) + sei(-h * 0.1, h * 0.36, 8) + grainRect(c);
  const S = f.s;
  let o = defs + rect(0, 0, w, h, `url(#${id}-s)`);
  o += circ(f.x + S * 0.1, f.y - S * 0.26, S * 0.6, p.a);
  // suyari-gasumi cloud bars across the sun
  const bar = (x: number, y: number, L: number, t: number) => `<rect x="${n(x)}" y="${n(y)}" width="${n(L)}" height="${t}" rx="${t / 2}" fill="${p.bg}" ${stroke(p.ink, 2.5)}/>`;
  o += bar(f.x - S * 1.0, f.y - S * 0.3, S * 1.15, 26) + bar(f.x - S * 0.72, f.y - S * 0.3 + 24, S * 1.5, 26) + bar(f.x + S * 0.12, f.y - S * 0.62, S * 0.95, 22) + bar(f.x + S * 0.34, f.y - S * 0.62 + 20, S * 0.9, 22);
  // cranes
  const crane = (x: number, y: number, z: number) => g(path("M0 0C18 -10 34 -30 62 -34C46 -20 36 -8 30 4C44 4 58 10 70 20C52 18 34 16 22 14C10 18 -6 18 -18 12L-46 8L-18 5C-12 2 -6 1 0 0Z", "#fff", `${stroke(p.ink, 2.4 / z)} stroke-linejoin="round"`) + path("M62 -34C54 -30 48 -24 42 -18L52 -20ZM70 20C62 14 56 12 50 10L54 17Z", p.ink) + circ(-20, 7, 3.4, p.a), `transform="translate(${n(x)} ${n(y)}) scale(${z})"`);
  o += crane(f.x - S * 0.62, f.y - S * 0.62, S / 330) + (v === "hero" ? crane(f.x - S * 0.22, f.y - S * 0.9, S / 480) : "");
  // swelling waves: layered crests with line rhythm
  const base = v === "hero" ? h * 0.66 : h * 0.72;
  const crest = (x: number, y: number, z: number, fill: string) => {
    const P = (a: number, b: number) => `${n(x + a * z)} ${n(y + b * z)}`;
    const body = `M${P(-1.5, 1.4)}C${P(-1.0, 0.7)} ${P(-0.72, 0.02)} ${P(-0.1, -0.3)}C${P(0.36, -0.5)} ${P(0.8, -0.28)} ${P(0.86, 0.08)}C${P(0.62, -0.1)} ${P(0.4, -0.08)} ${P(0.3, 0.1)}C${P(0.16, 0.42)} ${P(0.62, 0.9)} ${P(1.5, 1.4)}Z`;
    const ln = [0.0, 0.14, 0.28, 0.42].map((k) => `M${P(-1.2 + k * 1.1, 1.4)}C${P(-0.8 + k, 0.75)} ${P(-0.56 + k * 0.8, 0.16 + k * 0.3)} ${P(-0.04 + k * 0.3, -0.14 + k * 0.5)}`).join("");
    const foam = [[0.84, 0.1, 0.1], [0.72, -0.1, 0.12], [0.52, -0.24, 0.13], [0.28, -0.34, 0.12], [0.04, -0.34, 0.1], [-0.16, -0.26, 0.08], [0.66, 0.06, 0.07], [0.48, -0.06, 0.08]].map(([a, b, r]) => circ(x + a * z, y + b * z, r * z, "#fff", stroke(p.ink, 2.6))).join("") + path(`M${P(-0.2, -0.2)}C${P(0.2, -0.4)} ${P(0.62, -0.3)} ${P(0.78, 0.02)}`, "none", `${stroke("#fff", z * 0.13)} stroke-linecap="round"`);
    return path(body, fill, stroke(p.ink, 3)) + path(ln, "none", stroke("#fff", 4)) + foam;
  };
  o += crest(f.x + S * 0.95, base, S * 0.62, p.b) + crest(f.x - S * 0.75, base + S * 0.06, S * 0.6, p.b) + crest(f.x + S * 0.12, base + S * 0.12, S * 0.78, `url(#${id}-w)`);
  o += sei(h - S * 0.36, S * 0.16, 8, 0, w);
  return o + grainRect(c);
};

/* ST14 ---------- Paper cut ---------- */
const paperCut: Art = (c) => {
  const { w, h, p, v, id } = c, f = focus(c), r = rng(23);
  const defs = `<defs><filter id="${id}-sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#000" flood-opacity=".34"/></filter><filter id="${id}-gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 -.2"/></filter></defs>`;
  const lift = (s: string) => g(s, `filter="url(#${id}-sh)"`);
  const mix = (a: string, b: string, t: number) => { const q = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const A = q(a), B = q(b); return `#${A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, "0")).join("")}`; };
  if (v === "band") { let o = defs + rect(0, 0, w, h, p.bg); range(4).forEach((j) => { let d = `M0 ${h}V${n(h * (0.2 + j * 0.2))}`; range(w / 80 + 1).forEach((i) => (d += `q40 ${n((i + j) % 2 ? h * 0.2 : -h * 0.2)} 80 0`)); o += lift(path(d + `V${h}Z`, mix(p.b, p.ink, j * 0.25))); }); return o + grainRect(c); }
  const S = f.s * (v === "hero" ? 0.92 : 0.84);
  if (v === "hero") f.x += w * 0.025; else f.y += h * 0.03;
  let o = defs + rect(0, 0, w, h, p.bg);
  const blob = (R: number, sd: number) => { const rr = rng(sd), k = 9, pts = range(k).map((i) => { const a = (i / k) * 2 * PI, q = R * (0.93 + rr() * 0.14); return [f.x + cos(a) * q, f.y + sin(a) * q]; }); let d = ""; pts.forEach((q, i) => { const m = pts[(i + 1) % k], mx = (q[0] + m[0]) / 2, my = (q[1] + m[1]) / 2; d += i ? `Q${n(q[0])} ${n(q[1])} ${n(mx)} ${n(my)}` : `M${n(mx)} ${n(my)}`; }); const q = pts[0], m = pts[1]; return d + `Q${n(q[0])} ${n(q[1])} ${n((q[0] + m[0]) / 2)} ${n((q[1] + m[1]) / 2)}Z`; };
  // stacked sheets, each with a hole: looks down into a small world
  const deep = `${id}-d`;
  o += `<clipPath id="${deep}"><path d="${blob(S * 1.06, 1)}"/></clipPath>`;
  let s = rect(f.x - S * 1.3, f.y - S * 1.3, S * 2.6, S * 2.6, p.c);
  s += lift(circ(f.x + S * 0.26, f.y - S * 0.22, S * 0.27, "#fff8e6")) + lift(circ(f.x + S * 0.26, f.y - S * 0.22, S * 0.19, p.a));
  const hill = (y: number, a: number, ph: number, col: string) => { let d = `M${n(f.x - S * 1.3)} ${n(f.y + S * 1.3)}`; range(31).forEach((i) => { const t = i / 30; d += `L${n(f.x - S * 1.3 + t * S * 2.6)} ${n(f.y + S * (y - a * sin(t * PI * 2.2 + ph)))}`; }); return lift(path(d + `L${n(f.x + S * 1.3)} ${n(f.y + S * 1.3)}Z`, col)); };
  const cl = (x: number, y: number, z: number) => lift(path(`M${n(x)} ${n(y)}h${n(z * 2.4)}a${n(z * 0.42)} ${n(z * 0.42)} 0 0 0 -${n(z * 0.3)} -${n(z * 0.8)}a${n(z * 0.62)} ${n(z * 0.62)} 0 0 0 -${n(z * 1.15)} -${n(z * 0.3)}a${n(z * 0.5)} ${n(z * 0.5)} 0 0 0 -${n(z * 0.75)} ${n(z * 0.4)}a${n(z * 0.36)} ${n(z * 0.36)} 0 0 0 -${n(z * 0.2)} ${n(z * 0.7)}Z`, "#fffdf6"));
  s += cl(f.x - S * 0.78, f.y - S * 0.3, S * 0.2) + hill(0.2, 0.14, 0.4, mix(p.b, "#ffffff", 0.45)) + hill(0.36, 0.13, 2.4, mix(p.b, "#ffffff", 0.2));
  const trees = (y: number, col: string, k: number) => range(k).map(() => { const x = f.x - S * 0.85 + r() * S * 1.7, z = S * (0.1 + r() * 0.07); return lift(path(poly([[x - z * 0.7, f.y + S * y], [x, f.y + S * y - z * 2.3], [x + z * 0.7, f.y + S * y]]), col)); }).join("");
  s += trees(0.46, p.b, 6) + hill(0.54, 0.1, 4.2, p.b) + trees(0.72, mix(p.b, p.ink, 0.45), 5) + hill(0.74, 0.08, 1.2, mix(p.b, p.ink, 0.5));
  // paper plane
  const px = f.x - S * 0.2, py = f.y - S * 0.04, z = S * 0.36;
  s += path(`M${n(px - z * 1.6)} ${n(py + z * 0.55)}q${n(z * 0.5)} ${n(z * 0.5)} ${n(z * 1.2)} ${n(-z * 0.2)}`, "none", `${stroke("#fff", 4)} stroke-dasharray="3 13" stroke-linecap="round"`);
  s += lift(path(poly([[px - z * 0.4, py + z * 0.1], [px + z, py - z * 0.5], [px + z * 0.28, py + z * 0.62], [px + z * 0.06, py + z * 0.24]]), "#ffffff") + path(poly([[px + z * 0.06, py + z * 0.24], [px + z, py - z * 0.5], [px + z * 0.1, py + z * 0.56]]), mix("#ffffff", p.b, 0.35)));
  o += g(s, `clip-path="url(#${deep})"`);
  [[p.b, 1.0], [mix(p.b, "#ffffff", 0.35), 1.1], [p.a, 1.2]].forEach(([col, inner], i) => {
    const R = [1.14, 1.24, 1.34][i] * S;
    o += lift(`<path fill-rule="evenodd" fill="${col}" d="${blob(R, 30 + i)}${blob((inner as number) * S * 0.98, 60 + i)}"/>`);
  });
  return o + grainRect(c);
};

/* ST15 ---------- Isometric ---------- */
const iso: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  const u = v === "band" ? h / 3.2 : f.s * (v === "hero" ? 0.2 : 0.21), C = cos(PI / 6), S2 = 0.5;
  let cx = f.x, cy = f.y + f.s * 0.2;
  const P = (x: number, y: number, z: number): [number, number] => [cx + (x - y) * C * u, cy + (x + y) * S2 * u - z * u];
  const face = (pts: [number, number, number][], col: string) => path(poly(pts.map(([x, y, z]) => P(x, y, z))), col, `${stroke(col, 0.8)} stroke-linejoin="round"`);
  const shade = (hex: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(max(0, min(255, parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("")}`;
  const box = (x: number, y: number, z: number, a: number, b: number, d: number, col: string) =>
    face([[x, y, z + d], [x + a, y, z + d], [x + a, y + b, z + d], [x, y + b, z + d]], shade(col, 1.12)) + face([[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + d], [x, y + b, z + d]], shade(col, 0.9)) + face([[x + a, y, z], [x + a, y + b, z], [x + a, y + b, z + d], [x + a, y, z + d]], shade(col, 0.68));
  let o = rect(0, 0, w, h, p.bg);
  if (v === "band") { range(w / (C * u * 2) + 2).forEach((i) => { cx = i * C * u * 2; cy = h * 0.42; o += box(0, 0, 0, 0.8, 0.8, [0.5, 1, 0.75][i % 3], [p.a, p.b, p.c][i % 3]); }); return o; }
  let gd = ""; range(13).forEach((i) => { const a = P(i - 6, -6, 0), b = P(i - 6, 6, 0), d = P(-6, i - 6, 0), e = P(6, i - 6, 0); gd += `M${a.map(n)}L${b.map(n)}M${d.map(n)}L${e.map(n)}`; });
  o += path(gd, "none", `${stroke(p.ink, 1)} opacity=".14"`);
  o += face([[-3.4, -3.4, 0], [3.6, -3.4, 0], [3.6, 3.6, 0], [-3.4, 3.6, 0]], shade(p.bg, 0.92));
  // warehouse
  o += box(-3, -3, 0, 3.6, 2.6, 1.9, "#ffffff");
  o += face([[-3, -3, 1.9], [0.6, -3, 1.9], [0.6, -1.7, 2.7], [-3, -1.7, 2.7]], p.a) + face([[-3, -1.7, 2.7], [0.6, -1.7, 2.7], [0.6, -0.4, 1.9], [-3, -0.4, 1.9]], shade(p.a, 0.86)) + face([[0.6, -3, 1.9], [0.6, -0.4, 1.9], [0.6, -1.7, 2.7]], shade("#ffffff", 0.68));
  [-2.7, -1.5, -0.3].forEach((x, i) => { o += face([[x, -0.4, 0], [x + 0.75, -0.4, 0], [x + 0.75, -0.4, 1.15], [x, -0.4, 1.15]], i === 1 ? p.ink : p.b); range(4).forEach((k) => { const a = P(x, -0.4, 0.25 + k * 0.25), b = P(x + 0.75, -0.4, 0.25 + k * 0.25); o += path(`M${a.map(n)}L${b.map(n)}`, "none", `${stroke("#fff", 1.4)} opacity=".5"`); }); });
  // parcels
  const parcel = (x: number, y: number, z: number, s: number) => { const t = box(x, y, z, s, s, s, p.c); return t + face([[x + s * 0.4, y, z + s], [x + s * 0.6, y, z + s], [x + s * 0.6, y + s, z + s], [x + s * 0.4, y + s, z + s]], p.a) + face([[x + s * 0.4, y + s, z + s], [x + s * 0.6, y + s, z + s], [x + s * 0.6, y + s, z + s * 0.5], [x + s * 0.4, y + s, z + s * 0.5]], shade(p.a, 0.85)); };
  o += parcel(1.5, -3, 0, 0.8) + parcel(2.45, -3, 0, 0.8) + parcel(1.95, -2.95, 0.8, 0.7) + parcel(2.45, -2, 0, 0.8);
  // van
  const wheel = (x: number, y: number) => { const [a, b] = P(x, y, 0.2); return `<ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(u * 0.17)}" ry="${n(u * 0.25)}" transform="rotate(-30 ${n(a)} ${n(b)})" fill="${p.ink}"/><ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(u * 0.07)}" ry="${n(u * 0.11)}" transform="rotate(-30 ${n(a)} ${n(b)})" fill="#fff"/>`; };
  o += face([[-1.9, 0.9, 0], [2.1, 0.9, 0], [2.1, 2.5, 0], [-1.9, 2.5, 0]], shade(p.bg, 0.8));
  o += box(-1.8, 1, 0.22, 2.6, 1.3, 1.35, p.b) + box(0.8, 1, 0.22, 1.0, 1.3, 0.85, p.a);
  o += face([[1.8, 1.1, 0.62], [1.8, 2.2, 0.62], [1.8, 2.2, 1.0], [1.8, 1.1, 1.0]], shade(p.bg, 1)) + face([[1.0, 2.3, 0.62], [1.6, 2.3, 0.62], [1.6, 2.3, 0.98], [1.0, 2.3, 0.98]], shade(p.bg, 1));
  o += face([[-1.5, 2.3, 0.7], [0.5, 2.3, 0.7], [0.5, 2.3, 0.92], [-1.5, 2.3, 0.92]], "#ffffff") + wheel(-1.2, 2.32) + wheel(1.25, 2.32);
  // map pin trail + tree
  const tr = (x: number, y: number) => box(x, y, 0, 0.16, 0.16, 0.4, shade(p.c, 0.6)) + box(x - 0.22, y - 0.22, 0.4, 0.6, 0.6, 0.9, p.b);
  return o + tr(-3, 1.2) + tr(-3, 2.8) + tr(2.9, 0.2) + parcel(2.6, 2.6, 0, 0.6);
};

/* ST16 ---------- Guilloche / engraved ---------- */
const guilloche: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  let o = rect(0, 0, w, h, p.bg);
  const ros = (cx: number, cy: number, R: number, k: number, amp: number, copies: number, col: string, sw: number) => range(copies).map((q) => { let d = ""; const ph = (q / copies) * ((2 * PI) / k) * 1; const N = k * 14; for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * PI, rr = R * (1 + amp * sin(k * a + ph * k)); d += `${i ? "L" : "M"}${n(cx + cos(a) * rr)} ${n(cy + sin(a) * rr)}`; } return path(d, "none", `${stroke(col, sw)} opacity=".85"`); }).join("");
  const wave = (x0: number, x1: number, y: number, A: number, per: number, k: number, col: string) => range(k).map((q) => { let d = ""; const N = floor((x1 - x0) / 6); for (let i = 0; i <= N; i++) { const x = x0 + i * 6; d += `${i ? "L" : "M"}${n(x)} ${n(y + A * sin((x / per) * 2 * PI + (q / k) * 2 * PI) * cos((x / (per * 4)) * 2 * PI + q * 0.1))}`; } return path(d, "none", `${stroke(col, 1)} opacity=".8"`); }).join("");
  if (v === "band") return o + wave(0, w, h / 2, h * 0.42, 260, 14, p.a) + wave(0, w, h / 2, h * 0.3, 170, 8, p.b);
  const S = f.s * 1.02;
  if (v === "hero") o += `<defs><linearGradient id="${c.id}-m"><stop offset=".48" stop-color="#000"/><stop offset=".72" stop-color="#fff"/></linearGradient><mask id="${c.id}-mk"><rect width="${w}" height="${h}" fill="url(#${c.id}-m)"/></mask></defs>` + g(wave(w * 0.46, w, h * 0.5, h * 0.46, 520, 18, p.b), `mask="url(#${c.id}-mk)"`);
  else o += wave(0, w, f.y, h * 0.24, 620, 18, p.b);
  o += circ(f.x, f.y, S * 1.0, p.bg);
  o += ros(f.x, f.y, S * 0.9, 24, 0.09, 8, p.a, 1.1) + ros(f.x, f.y, S * 0.72, 16, 0.14, 8, p.ink, 1) + ros(f.x, f.y, S * 0.52, 12, 0.2, 8, p.a, 1.1) + ros(f.x, f.y, S * 0.99, 60, 0.018, 4, p.ink, 1);
  // engraved fir / crest: lines of varying weight shape a maple-free oak leaf disc
  o += circ(f.x, f.y, S * 0.36, p.bg, stroke(p.ink, 3)) + circ(f.x, f.y, S * 0.335, "none", stroke(p.ink, 1));
  const col = (x: number, hw: number) => { let d = ""; range(9).forEach((i) => { const t = (i - 4) / 4.4, X = x + t * hw; const sw = 1 + 3.6 * max(0, t + 0.25); d += path(`M${n(X)} ${n(f.y - S * 0.13)}V${n(f.y + S * 0.15)}`, "none", stroke(p.ink, n(sw))); }); return d; };
  [-0.17, 0, 0.17].forEach((k) => (o += col(f.x + k * S, S * 0.055)));
  o += path(poly([[f.x - S * 0.27, f.y - S * 0.15], [f.x, f.y - S * 0.27], [f.x + S * 0.27, f.y - S * 0.15]]), "none", `${stroke(p.ink, 4)} stroke-linejoin="round"`);
  range(5).forEach((i) => { const k = 1 - i * 0.17; o += path(`M${n(f.x - S * 0.22 * k)} ${n(f.y - S * (0.165 + i * 0.016))}H${n(f.x + S * 0.22 * k)}`, "none", stroke(p.ink, 1.2)); });
  o += rect(f.x - S * 0.26, f.y + S * 0.165, S * 0.52, 5, p.ink) + rect(f.x - S * 0.235, f.y + S * 0.205, S * 0.47, 4, p.ink);
  return o;
};

/* ST17 ---------- Transit map ---------- */
const transit: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  let o = rect(0, 0, w, h, p.bg);
  const t = v === "band" ? h * 0.13 : v === "hero" ? 19 : 18;
  const line = (d: string, col: string) => path(d, "none", `${stroke(col, t)} stroke-linecap="round" stroke-linejoin="round"`);
  const stop = (x: number, y: number, big = false) => circ(x, y, t * (big ? 0.95 : 0.62), "#fff", stroke(p.ink, big ? 6 : 4.4));
  if (v === "band") { [p.a, p.b, p.c].forEach((k, i) => (o += line(`M-20 ${h * (0.3 + i * 0.2)}H${w + 20}`, k))); range(w / 260 + 1).forEach((i) => (o += stop(i * 260 + 90, h * (0.3 + (i % 3) * 0.2)))); return o; }
  const S = f.s * 1.06, X = (x: number) => n(f.x + x * S), Y = (y: number) => n(f.y + y * S), q = S * 0.07;
  const route = (pts: [number, number][]) => { let d = `M${X(pts[0][0])} ${Y(pts[0][1])}`; for (let i = 1; i < pts.length - 1; i++) { const [ax, ay] = pts[i - 1], [x, y] = pts[i], [bx, by] = pts[i + 1]; const l1 = sqrt((x - ax) ** 2 + (y - ay) ** 2) * S, l2 = sqrt((bx - x) ** 2 + (by - y) ** 2) * S; d += `L${n(+X(x) + ((ax - x) * S * q) / l1)} ${n(+Y(y) + ((ay - y) * S * q) / l1)}Q${X(x)} ${Y(y)} ${n(+X(x) + ((bx - x) * S * q) / l2)} ${n(+Y(y) + ((by - y) * S * q) / l2)}`; } const e = pts[pts.length - 1]; return d + `L${X(e[0])} ${Y(e[1])}`; };
  o += line(route([[-1.05, 0.5], [-0.6, 0.5], [-0.1, 0], [0.45, 0], [0.8, -0.35], [1.6, -0.35]]), p.a);
  o += line(route([[-0.85, -0.82], [-0.45, -0.82], [-0.1, -0.47], [-0.1, 0.42], [0.22, 0.74], [1.6, 0.74]]), p.b);
  o += line(route([[-1.05, 0.02], [-0.72, -0.31], [0.1, -0.31], [0.45, 0.04], [0.45, 0.42], [0.72, 0.42], [0.95, 0.42]]), p.c);
  o += line(route([[0.2, -0.95], [0.2, -0.72], [0.45, -0.47], [0.45, 0]]), p.ink);
  const label = (x: number, y: number, s: string, sub = "", a = "start") => `<text x="${n(+X(x))}" y="${n(+Y(y))}" text-anchor="${a}" font-family="'Lexend',sans-serif" font-weight="700" font-size="${v === "hero" ? 19 : 18}" fill="${p.ink}" ${stroke(p.bg, 7)} paint-order="stroke">${s}${sub ? `<tspan x="${n(+X(x))}" dy="21" font-weight="400" font-size="15">${sub}</tspan>` : ""}</text>`;
  const st: [number, number, boolean?][] = [[-1.05, 0.5], [-0.6, 0.5], [-0.1, 0, true], [0.45, 0, true], [0.8, -0.35], [-0.85, -0.82], [-0.1, -0.31, true], [0.22, 0.74], [0.8, 0.74], [-1.05, 0.02], [0.95, 0.42], [0.2, -0.95]];
  st.forEach(([x, y, b]) => (o += stop(+X(x), +Y(y), b)));
  return o + label(-1.05, 0.66, "First visit", "40 min") + label(-0.02, 0.13, "Assessment", "") + label(0.53, 0.13, "Treatment plan") + label(0.8, -0.46, "Back to sport", "", "middle") + label(-0.76, -0.93, "Referral") + label(0.02, -0.4, "Gait lab") + label(0.22, 0.9, "Home program", "", "start") + label(0.95, 0.31, "Strength class", "", "middle") + label(-0.96, 0.05, "Walk-in") + label(0.28, -0.93, "Post-surgery");
};

/* ST18 ---------- Ticket / ephemera ---------- */
const ticket: Art = (c) => {
  const { w, h, p, v, id } = c, f = focus(c), r = rng(31);
  const defs = `<defs><filter id="${id}-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity=".3"/></filter><filter id="${id}-gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .12 0 0 0 0 0 0 0 0 .55 -.22"/></filter></defs>`;
  let o = defs + rect(0, 0, w, h, p.bg);
  const barcode = (x: number, y: number, W: number, H: number, col: string) => { let s = "", a = x; while (a < x + W) { const b = 2 + floor(r() * 3) * 2; s += rect(a, y, b, H, col); a += b + 2 + floor(r() * 3) * 2; } return s; };
  const shape = (W: number, H: number, k = 15) => { let d = `M0 0`; const m = floor(H / (k * 2)); const g2 = H / m; d += `H${W}`; range(m).forEach(() => (d += `a${n(g2 * 0.28)} ${n(g2 * 0.28)} 0 0 0 0 ${n(g2 * 0.56)}v${n(g2 * 0.44)}`)); d += `H0`; range(m).forEach(() => (d += `v${n(-g2 * 0.44)}a${n(g2 * 0.28)} ${n(g2 * 0.28)} 0 0 0 0 ${n(-g2 * 0.56)}`)); return d + "Z"; };
  const T = (x: number, y: number, rot: number, z: number, col: string, ink: string, big: string, small: string, num: string) => {
    const W = 520, H = 220;
    return g(path(shape(W, H), col) + path(`M24 20H${W - 24}V${H - 20}H24Z`, "none", stroke(ink, 3)) + path(`M${W - 118} 20V${H - 20}`, "none", `${stroke(ink, 3)} stroke-dasharray="7 7"`) +
      `<text x="${(W - 94) / 2 + 2}" y="${126}" text-anchor="middle" font-family="'Alfa Slab One',serif" font-size="${big.length > 9 ? 50 : 66}" fill="${ink}" textLength="${W - 118 - 64}" lengthAdjust="spacingAndGlyphs">${big}</text><text x="${(W - 94) / 2 + 2}" y="58" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="17" letter-spacing="4" fill="${ink}">${small}</text><text x="${(W - 94) / 2 + 2}" y="176" text-anchor="middle" font-family="'Space Mono',monospace" font-size="17" letter-spacing="3" fill="${ink}">GOOD FOR ONE · No. ${num}</text>` +
      `<text transform="translate(${W - 58} ${H / 2}) rotate(90)" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="30" letter-spacing="3" fill="${ink}">${num}</text>`, `transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${n(z * 100) / 100}) translate(${-W / 2} ${-H / 2})" filter="url(#${id}-sh)"`);
  };
  if (v === "band") { const z = h / 250; range(w / (530 * z) + 1).forEach((i) => (o += T(i * 520 * z + 200 * z, h / 2, 0, z, [p.a, "#fffaf0", p.c][i % 3], i % 3 === 0 ? "#fffaf0" : p.ink, ["BREAKFAST", "REFILL", "PIE SLICE"][i % 3], "RISE DINER", `0${i + 41}`))); return o; }
  const S = f.s, z = S / 330;
  // receipt behind
  const RW = 300, RH = 620; let rc = `M0 0`; range(15).forEach(() => (rc += "l10 -9l10 9")); rc += `V${RH}`; range(15).forEach(() => (rc += "l-10 9l-10 -9")); rc += "Z";
  const mono = (x: number, y: number, s: string, a = "start", sz = 17, b = 400) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="'Space Mono',monospace" font-size="${sz}" font-weight="${b}" fill="#2a211a">${s}</text>`;
  const items = [["2 EGGS ANY STYLE", "9.50"], ["SOURDOUGH", "3.00"], ["HASH BROWNS", "4.25"], ["COFFEE x2", "6.00"], ["PIE, CHERRY", "5.75"]];
  o += g(path(rc, "#fffdf7") + mono(150, 56, "RISE DINER", "middle", 27, 700) + mono(150, 82, "TABLE 07 · 06:42 AM", "middle", 15) + path("M24 102H276M24 264H276", "none", `${stroke("#2a211a", 2)} stroke-dasharray="6 5"`) + items.map(([a, b], i) => mono(24, 134 + i * 27, a, "start", 15) + mono(276, 134 + i * 27, b, "end", 15)).join("") + mono(24, 298, "TOTAL", "start", 24, 700) + mono(276, 298, "28.50", "end", 24, 700) + barcode(40, 500, 220, 70, "#2a211a") + mono(150, 598, "THANK YOU, COME BACK", "middle", 14), `transform="translate(${n(f.x + S * 0.38)} ${n(f.y)}) rotate(8) scale(${n(z * 1.04 * 100) / 100}) translate(${-RW / 2} ${-RH / 2})" filter="url(#${id}-sh)"`);
  o += T(f.x - S * 0.12, f.y - S * 0.55, -9, z * 1.0, p.a, "#fffaf0", "BREAKFAST", "RISE DINER", "0417") + T(f.x - S * 0.22, f.y + S * 0.02, 4, z * 0.98, p.c, p.ink, "REFILL", "BOTTOMLESS", "0418") + T(f.x - S * 0.06, f.y + S * 0.6, -5, z * 1.02, "#fffaf0", p.a, "PIE SLICE", "BAKED AT 5 AM", "0419");
  // rubber stamp
  const sx = f.x + S * 0.74, sy = f.y + S * 0.5, sr = S * 0.23;
  o += g(circ(0, 0, sr, "none", stroke(p.b, 6)) + circ(0, 0, sr * 0.82, "none", stroke(p.b, 2.5)) + `<text y="${n(sr * 0.13)}" text-anchor="middle" font-family="'Alfa Slab One',serif" font-size="${n(sr * 0.42)}" fill="${p.b}">PAID</text><text y="${n(sr * 0.46)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${n(sr * 0.2)}" fill="${p.b}">18 DEC</text><text y="${n(-sr * 0.36)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${n(sr * 0.2)}" fill="${p.b}">★ ★ ★</text>`, `transform="translate(${n(sx)} ${n(sy)}) rotate(-16)" opacity=".86" style="mix-blend-mode:multiply"`);
  return o + grainRect(c);
};

/* ST19 ---------- Mosaic / painted tile ---------- */
const mosaic: Art = (c) => {
  const { w, h, p, v } = c, f = focus(c);
  const motif = (x: number, y: number, t: number, k: number) => {
    const m = t / 2, q = (a: number) => n(a * t);
    let s = rect(x, y, t, t, "#fffdf6");
    const petal = (rot: number) => path(`M0 0C${q(0.16)} ${q(-0.1)} ${q(0.16)} ${q(-0.32)} 0 ${q(-0.43)}C${q(-0.16)} ${q(-0.32)} ${q(-0.16)} ${q(-0.1)} 0 0Z`, k % 2 ? p.a : p.b, `transform="translate(${n(x + m)} ${n(y + m)}) rotate(${rot})"`);
    s += [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { const X = x + a * t, Y = y + b * t, sx = a ? -1 : 1, sy = b ? -1 : 1; return path(`M${n(X)} ${n(Y)}h${q(0.34 * sx)}A${q(0.34)} ${q(0.34)} 0 0 ${a === b ? 1 : 0} ${n(X)} ${n(Y + 0.34 * t * sy)}Z`, p.b) + path(`M${n(X)} ${n(Y)}h${q(0.2 * sx)}A${q(0.2)} ${q(0.2)} 0 0 ${a === b ? 1 : 0} ${n(X)} ${n(Y + 0.2 * t * sy)}Z`, p.c); }).join("");
    s += [45, 135, 225, 315].map((a) => (k % 2 ? "" : petal(a))).join("") + [0, 90, 180, 270].map((a) => petal(a)).join("") + circ(x + m, y + m, t * 0.085, p.c, stroke("#fffdf6", t * 0.03));
    return s;
  };
  const grout = (t: number, x0: number, y0: number, x1: number, y1: number) => { let d = ""; for (let x = x0; x <= x1 + 1; x += t) d += `M${n(x)} ${y0}V${y1}`; for (let y = y0; y <= y1 + 1; y += t) d += `M${x0} ${n(y)}H${x1}`; return path(d, "none", stroke(p.bg, max(3, t * 0.045))); };
  let o = rect(0, 0, w, h, p.bg);
  if (v === "band") { const t = h / 2; range(w / t + 1).forEach((i) => range(2).forEach((j) => (o += motif(i * t, j * t, t, i + j)))); return o + grout(t, 0, 0, w, h); }
  const t = v === "hero" ? h / 6 : w / 8, x0 = v === "hero" ? w - t * 6.4 : 0, y0 = v === "hero" ? 0 : h - t * 7, cols = v === "hero" ? 7 : 8, rows = v === "hero" ? 6 : 7;
  range(cols).forEach((i) => range(rows).forEach((j) => { const edge = i === 0 || i === cols - 1 || j === 0 || j === rows - 1 || (v === "hero" && i === cols - 1); o += edge ? motif(x0 + i * t, y0 + j * t, t, i + j) : rect(x0 + i * t, y0 + j * t, t, t, "#fffdf6"); }));
  // lemons painted across the centre tiles
  const cx = x0 + (cols * t) / 2 - (v === "hero" ? t * 0.3 : 0) + (v === "hero" ? t * 0.3 : 0), cy = y0 + (rows * t) / 2, S = t * 1.0;
  const lemon = (x: number, y: number, z: number, rot: number) => g(path("M-78 0C-74 -44 -34 -58 6 -54C44 -50 64 -30 72 -10C84 -8 92 -2 94 4C90 12 82 14 72 14C60 40 30 56 -4 54C-44 52 -76 36 -78 0Z", p.c, stroke(p.b, 5)) + path("M-50 -18C-40 -34 -20 -40 0 -40M-58 -2C-57 -8 -56 -10 -54 -13", "none", `${stroke("#fffdf6", 7)} stroke-linecap="round"`) + path("M-40 30C-10 44 30 38 52 16", "none", `${stroke(p.a, 5)} stroke-linecap="round" opacity=".9"`), `transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${n((z / 100) * 100) / 100})"`);
  const leaf = (x: number, y: number, z: number, rot: number) => g(path("M0 0C30 -42 92 -44 130 -6C92 26 34 34 0 0Z", p.b) + path("M8 -1C46 -10 84 -10 118 -6M40 -8L56 -24M66 -10L84 -26M48 -8L66 10M74 -10L92 6", "none", stroke("#fffdf6", 3.4)), `transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${n((z / 100) * 100) / 100})"`);
  o += path(`M${n(cx + S * 1.3)} ${n(cy - S * 1.7)}C${n(cx + S * 0.6)} ${n(cy - S * 1.5)} ${n(cx)} ${n(cy - S * 1.2)} ${n(cx - S * 0.3)} ${n(cy - S * 0.5)}`, "none", `${stroke(p.b, 9)} stroke-linecap="round"`);
  o += leaf(cx - S * 0.2, cy - S * 0.8, S * 1.25, 190) + leaf(cx + S * 0.3, cy - S * 1.1, S * 1.2, 35) + leaf(cx - S * 0.1, cy - S * 1.1, S, 250);
  o += lemon(cx + S * 0.75, cy + S * 0.15, S * 1.1, 62) + lemon(cx - S * 0.62, cy + S * 0.35, S * 1.3, 112) + leaf(cx + S * 0.1, cy + S * 1.35, S * 1.1, -20) + leaf(cx - S * 0.2, cy + S * 1.45, S * 0.9, 200);
  return o + grout(t, x0, y0, v === "hero" ? w + t : w, h + 2);
};

/* ST20 ---------- Memphis ---------- */
const memphis: Art = (c) => {
  const { w, h, p, v, id } = c, f = focus(c), r = rng(44);
  const defs = `<defs><pattern id="${id}-st" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#fff"/><rect width="8" height="16" fill="${p.ink}"/></pattern><pattern id="${id}-dt" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${p.c}"/><circle cx="5" cy="5" r="3.4" fill="${p.ink}"/><circle cx="15" cy="15" r="3.4" fill="${p.ink}"/></pattern><pattern id="${id}-ck" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#fff"/><path d="M0 0H18V18H0ZM18 18H36V36H18Z" fill="${p.ink}"/></pattern></defs>`;
  const sq = (x: number, y: number, k: number, z: number, col: string, rot = 0) => { let d = `M0 0`; range(k).forEach((i) => (d += `q${n(z / 2)} ${i % 2 ? z : -z} ${z} 0`)); return path(d, "none", `${stroke(col, z * 0.34)} stroke-linecap="round" transform="translate(${n(x)} ${n(y)}) rotate(${rot})"`); };
  let o = defs + rect(0, 0, w, h, p.bg);
  const bits = (x: number, y: number, k: number) => [sq(x, y, 3, 18, p.ink, r() * 90), path(`M${n(x)} ${n(y)}l30 8l-16 26Z`, p.a), circ(x, y, 13, "none", stroke(p.b, 7)), path(`M${n(x)} ${n(y)}h30M${n(x + 15)} ${n(y - 15)}v30`, "none", stroke(p.ink, 8)), rect(x, y, 24, 24, p.b, `transform="rotate(20 ${n(x)} ${n(y)})"`)][k % 5];
  if (v === "band") { range(w / 90 + 1).forEach((i) => (o += bits(i * 90 + 30, h * (i % 2 ? 0.32 : 0.66), i))); return o; }
  const S = f.s, X = (x: number) => n(f.x + x * S), Y = (y: number) => n(f.y + y * S);
  // a still life of shapes: totem on a tilted plane
  o += path(poly([[+X(-1.1), +Y(0.5)], [+X(0.55), +Y(0.28)], [+X(1.2), +Y(0.7)], [+X(-0.5), +Y(1.02)]]), p.b);
  let gr = ""; range(9).forEach((i) => { const t = i / 8, a = [-1.1 + t * 1.65, 0.5 - t * 0.22], b = [-0.5 + t * 1.7, 1.02 - t * 0.32], d = [-1.1 + t * 0.6, 0.5 + t * 0.52], e = [0.55 + t * 0.65, 0.28 + t * 0.42]; gr += `M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}M${X(d[0])} ${Y(d[1])}L${X(e[0])} ${Y(e[1])}`; });
  o += path(gr, "none", `${stroke("#fff", 2.4)} opacity=".85"`);
  o += `<circle cx="${X(0.42)}" cy="${Y(-0.42)}" r="${n(S * 0.44)}" fill="${p.c}"/>`;
  o += rect(+X(-0.52), +Y(-0.2), S * 0.44, S * 0.92, `url(#${id}-st)`, stroke(p.ink, 6));
  o += path(`M${X(-0.72)} ${Y(-0.2)}A${n(S * 0.42)} ${n(S * 0.42)} 0 0 1 ${X(0.12)} ${Y(-0.2)}Z`, p.a, stroke(p.ink, 6));
  o += circ(+X(-0.3), +Y(-0.76), S * 0.14, p.bg, stroke(p.ink, 6));
  o += path(poly([[+X(0.02), +Y(0.74)], [+X(0.4), +Y(-0.12)], [+X(0.78), +Y(0.74)]]), `url(#${id}-dt)`, `${stroke(p.ink, 6)} stroke-linejoin="round"`);
  o += path(`M${X(0.72)} ${Y(0.74)}V${Y(0.34)}A${n(S * 0.18)} ${n(S * 0.18)} 0 0 1 ${X(1.08)} ${Y(0.34)}V${Y(0.74)}H${X(0.98)}V${Y(0.36)}A${n(S * 0.08)} ${n(S * 0.08)} 0 0 0 ${X(0.82)} ${Y(0.36)}V${Y(0.74)}Z`, p.a, stroke(p.ink, 6));
  o += rect(+X(-0.98), +Y(0.42), S * 0.4, S * 0.34, `url(#${id}-ck)`, stroke(p.ink, 6));
  o += sq(+X(0.5), +Y(-0.42), 6, S * 0.12, p.ink, -24) + sq(+X(-1.02), +Y(0.08), 4, S * 0.1, p.b, -62);
  const spots = v === "hero" ? [[-1.0, -0.7], [1.02, -0.86], [1.1, 0.02], [0.05, -0.98], [-1.1, 0.95], [0.9, 1.02]] : [[-0.98, -0.5], [1.0, -0.72], [1.02, 0.0], [0.05, -0.86]];
  spots.forEach(([x, y], i) => (o += bits(+X(x), +Y(y), i + 1)));
  return o;
};

export const ARTS: Art[] = [crossStitch, polka, naive, dynamism, magazine, airbrush, supergraphics, halftone, pixel, blueprint, linocut, deco, ukiyo, paperCut, iso, guilloche, transit, ticket, mosaic, memphis];

export function styleSvg(id: number, v: View, p: Pal, opt: { w?: number; h?: number; uid?: string; photo?: string } = {}) {
  const w = opt.w ?? (v === "poster" ? 800 : 1600), h = opt.h ?? (v === "poster" ? 1000 : v === "band" ? 160 : 750);
  const inner = ARTS[id - 1]({ w, h, v, p, id: opt.uid ?? `st${id}${v}`, photo: opt.photo });
  // Heroes crop from the right edge so the subject is never cut off; bands repeat the full height.
  const fit = v === "hero" ? "xMaxYMid slice" : "xMidYMid slice";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;display:block">${inner}</svg>`;
}

/** Headline drawn as stitches or pixels (keep the real text in aria-label). */
export function wordSvg(id: number, words: string[], color: string) {
  const u = 10, lines = words.map(pixelWord), cols = max(...lines.map((l) => l.cols)), H = words.length * 9 - 2;
  const body = lines.map((l, i) => { const cells = l.cells.map(([x, y]) => ({ x, y: y + i * 9 })); return id === 1 ? stitch(cells, 0, 0, u, color) : cells.map((q) => rect(q.x * u, q.y * u, u + 0.3, u + 0.3, color, `shape-rendering="crispEdges"`)).join(""); }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${cols * u + 2} ${H * u + 2}" aria-hidden="true" style="display:block;width:100%;height:auto">${body}</svg>`;
}
