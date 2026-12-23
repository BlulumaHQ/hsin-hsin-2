// 網站零件工廠 — shared kit for every part: brand theme, scroll root, helpers, demo content.
// Parts read colours/fonts/logo from <PartsTheme>, so the same part restyles itself for any client.
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };
import { labelOn, quietOpacity, readable } from "@/lib/contrast";

export type Theme = {
  bg: string; ink: string; accent: string; light: string; // light = pale section background
  display: string; body: string; // font families
  brand: string; short: string; // "Northgate Restoration", "Northgate"
  markPath?: string; // single SVG path (viewBox 0 0 100 100) used for motif, loader draw, logo
  photos: string[];
  accentText?: string; // accent to start from for text on "light" (default: accent)
};
/** Text colours worked out from the palette. accent itself is for fills, lines and shapes only, never for text. */
export type Tones = { onDark: string; onLight: string; onAccent: string; quiet: number };

// Demo emblem: a shield with a chevron cut — replaced per client by the real logo mark.
export const DEMO_MARK = "M50 4 L92 20 V52 C92 75 74 90 50 96 C26 90 8 75 8 52 V20 Z M50 30 L28 52 L36 60 L50 46 L64 60 L72 52 Z";

export const DEFAULT_THEME: Theme = {
  bg: "#16261D", ink: "#EEF2EA", accent: "#C8E66E", light: "#EEF1EA",
  display: "Krona One", body: "Manrope", brand: "Northgate Restoration", short: "Northgate",
  markPath: DEMO_MARK,
  photos: ["/images/kgr-hero-tower.webp", "/images/kgr-hero-balconies.webp", "/images/kgr-hero-finished.webp", "/images/kgr-project-02.webp", "/images/kgr-site-13.webp", "/images/lume-front-desk.webp", "/images/lume-team.webp", "/images/yourcompany-home-01.webp"],
};

const ThemeCtx = createContext<Theme>(DEFAULT_THEME);
const toneCache = new WeakMap<Theme, Theme & Tones>();
/** onDark / onLight = accent-coloured text on bg / light · onAccent = label on an accent fill · quiet = opacity of secondary text. */
export function withTones(t: Theme): Theme & Tones {
  const hit = toneCache.get(t);
  if (hit) return hit;
  const full = { ...t, onDark: readable(t.accent, t.bg), onLight: readable(t.accentText ?? t.accent, t.light), onAccent: labelOn(t.accent, t.bg, t.ink), quiet: quietOpacity([[t.ink, t.bg], [t.bg, t.light]]) };
  toneCache.set(t, full);
  return full;
}
/** Secondary text uses the class opacity-(--quiet), so it dims only as far as the palette allows. */
export const PartsTheme = ({ value, children }: { value: Theme; children: ReactNode }) => <ThemeCtx.Provider value={value}><div className="contents" style={{ "--quiet": withTones(value).quiet } as CSSProperties}>{children}</div></ThemeCtx.Provider>;
export const useTheme = () => withTones(useContext(ThemeCtx));

/** Scroll container for parts that react to scrolling. null = the window (real sites). */
const ScrollCtx = createContext<HTMLElement | null>(null);
export const ScrollRoot = ({ el, children }: { el: HTMLElement | null; children: ReactNode }) => <ScrollCtx.Provider value={el}>{children}</ScrollCtx.Provider>;
export const useScrollRoot = () => useContext(ScrollCtx);

export function useScrollY() {
  const root = useScrollRoot();
  const [y, setY] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  useEffect(() => {
    const t: HTMLElement | Window = root ?? window;
    let last = 0;
    const read = () => { const v = root ? root.scrollTop : window.scrollY; setDir(v > last ? 1 : -1); last = v; setY(v); };
    t.addEventListener("scroll", read, { passive: true });
    read();
    return () => t.removeEventListener("scroll", read);
  }, [root]);
  return { y, dir };
}

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/** Runs a gsap context with ScrollTrigger bound to the right scroller. */
export function useGsap(fn: (scroller: HTMLElement | undefined, el: HTMLElement) => void, deps: unknown[] = []) {
  const ref = useRef<HTMLDivElement>(null);
  const root = useScrollRoot();
  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => fn(root ?? undefined, ref.current!), ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root, ...deps]);
  return ref;
}

export const markUrl = (path = DEMO_MARK) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path fill-rule='evenodd' d='${path}'/></svg>`)}")`;

/** Logo mark painted in any colour (CSS mask), so it works as motif, bullet, watermark. */
export function MarkShape({ color, className = "", style }: { color?: string; className?: string; style?: CSSProperties }) {
  const t = useTheme();
  const m = markUrl(t.markPath);
  return <span aria-hidden className={`inline-block ${className}`} style={{ background: color ?? t.accent, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center", ...style }} />;
}

/** Stroked mark for draw-on animations (loader, logo). */
export function MarkStroke({ className = "", color, width = 2.5 }: { className?: string; color?: string; width?: number }) {
  const t = useTheme();
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path data-draw d={t.markPath} fill="none" stroke={color ?? t.accent} strokeWidth={width} strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ light = true, className = "" }: { light?: boolean; className?: string }) {
  const t = useTheme();
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <MarkShape className="h-9 w-9 shrink-0" color={t.accent} />
      <span className="leading-none" style={{ fontFamily: t.display, color: light ? t.ink : t.bg }}>
        <span className="block text-[17px] tracking-tight">{t.short}</span>
        <span className="block text-xs uppercase tracking-[0.18em] opacity-(--quiet)">{t.brand.replace(t.short, "").trim() || "Studio"}</span>
      </span>
    </span>
  );
}

/** Small label above a heading. Use it only when it adds something the heading doesn't say (an offer, an instruction): at most one or two per page. */
export const Eyebrow = ({ children, color }: { children: ReactNode; color?: string }) => {
  const t = useTheme();
  return <p className="m-0 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: color ?? t.onDark, fontFamily: t.body }}>{children}</p>;
};

export const H = ({ children, className = "", color, style }: { children: ReactNode; className?: string; color?: string; style?: CSSProperties }) => {
  const t = useTheme();
  return <h2 className={`m-0 leading-[1.02] tracking-[-0.01em] ${className}`} style={{ fontFamily: t.display, color, fontSize: "clamp(30px,4.2vw,58px)", fontWeight: 600, ...style }}>{children}</h2>;
};

export const stop = (e: React.MouseEvent) => e.preventDefault();

// Demo content shared by all parts (swap per client).
export const SERVICES = [
  { t: "Parking garages", d: "Slab repair, membranes and traffic coatings for occupied parkades." },
  { t: "Building envelope", d: "Exterior walls, sealants and windows on mid- and high-rise towers." },
  { t: "Balconies & railings", d: "Concrete rehabilitation and railing replacement around residents." },
  { t: "Roofs & waterproofing", d: "Roof replacement and below-grade waterproofing." },
  { t: "Masonry & heritage", d: "Brick, stone and heritage facade restoration." },
  { t: "Site work", d: "Asphalt, curbs, retaining walls and drainage." },
];
export const STATS = [{ n: 32, s: "years", l: "in business" }, { n: 1200, s: "+", l: "projects delivered" }, { n: 0, s: "", l: "lost-time incidents in 2025" }, { n: 98, s: "%", l: "on-schedule completion" }];
export const QUOTES = [
  { q: "They kept 300 residents informed for eight months and finished two weeks early.", n: "Property manager", c: "Lakeshore Towers" },
  { q: "The cleanest garage restoration we've had in twenty years of managing this building.", n: "Board president", c: "YCC 412" },
  { q: "Clear pricing, clear schedule, no surprises. That's rare in this trade.", n: "Engineer of record", c: "Halcrow Consulting" },
];
export const CLIENTS = ["Lakeshore Towers", "Halcrow", "YCC 412", "Brookfield", "Del Condos", "Tridel", "FirstService", "Crossbridge"];
export const STEPS = [["Assess", "Site walk and scope review."], ["Plan", "Price, phasing and access plan."], ["Restore", "Our own crews, weekly updates."], ["Close out", "Deficiencies cleared, documents handed over."]];
