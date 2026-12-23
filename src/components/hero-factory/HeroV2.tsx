// Hero 工廠 v2 engine: one component, six swappable axes (layout, background, reveals, text fx, fonts, controls) + palette.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { DesignedBackground, type BgKey } from "./backgrounds";
import { AA, AA_LARGE, blend, button, contrast, labelOn, readable } from "@/lib/contrast";
import { BACKGROUNDS, CONTROLS, FONTS, LAYOUTS, PALETTES, REVEALS, TEXTFX, byId, type Combo } from "./registry";

export type HeroSlideData = {
  eyebrow: string;
  title: string; // wrap accent words in *stars*
  body: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  src?: string; // omit on slide 1 (designed slide)
  alt?: string;
};

type Props = {
  combo: Combo;
  slides: HeroSlideData[];
  brand: string;
  marqueeWord?: string;
  className?: string;
  intervalMs?: number;
  onLinkClick?: (e: MouseEvent) => void;
  compact?: boolean; // gallery thumbnails: smaller type
  bgScale?: number; // 0.6–1.8: same background, different size (grid cell, dot spacing, line count)
  bgSpeed?: number; // 0.5–1.6
  designedArt?: ReactNode; // Style 圖層 artwork for slide 1 (replaces the animated background)
  look?: { bg: string; ink: string; accent: string; display: string; body: string; upper: boolean; scale?: number; weight?: number }; // Style 圖層 colours + fonts, overrides combo F/P
  markPath?: string; // client logo mark (SVG path, viewBox 0 0 100 100) for the brand-made backgrounds B13–B15
};

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Title({ text, accent, as: H, style, className }: { text: string; accent: string; as: "h1" | "h2"; style?: CSSProperties; className?: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <H data-hero-title className={className} style={style}>
      {parts.map((p, i) =>
        p.startsWith("*") ? (
          <span key={i} style={{ color: accent, fontStyle: "var(--hf-italic)" as CSSProperties["fontStyle"] }}>{p.slice(1, -1)}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </H>
  );
}

/* ---------------- photo layer ---------------- */
function Photo({ src, alt, grid }: { src: string; alt: string; grid: [number, number] }) {
  const [cols, rows] = grid;
  if (cols * rows <= 1) return <img data-photo src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" draggable={false} />;
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      cells.push(
        <div key={`${r}-${c}`} data-cell className="absolute overflow-hidden" style={{ left: `${(100 / cols) * c}%`, top: `${(100 / rows) * r}%`, width: `${100 / cols + 0.15}%`, height: `${100 / rows + 0.15}%` }}>
          <img data-photo src={src} alt={r + c === 0 ? alt : ""} draggable={false} className="absolute max-w-none object-cover" style={{ width: `${cols * 100}%`, height: `${rows * 100}%`, left: `${-c * 100}%`, top: `${-r * 100}%` }} />
        </div>,
      );
  return <div className="absolute inset-0">{cells}</div>;
}

const gridFor = (reveal: string): [number, number] =>
  reveal === "shutters" ? [8, 1] : reveal === "slices" ? [1, 6] : reveal === "blinds" ? [1, 14] : reveal === "blocks" ? [8, 5] : reveal === "curtain" ? [2, 1] : [1, 1];

/* ---------------- controls ---------------- */
function Controls({ kind, n, cur, go, accent, tone, ink, bg, low, slides, barRef }: { kind: string; n: number; cur: number; go: (i: number) => void; accent: string; tone: string; ink: string; bg: string; low: boolean; slides: HeroSlideData[]; barRef: React.RefObject<HTMLSpanElement | null> }) {
  const base = "absolute z-30";
  if (kind === "numbers")
    return (
      <div className={`${base} ${low ? "bottom-0" : "bottom-5"} right-5 flex items-center gap-4 p-1.5 md:right-10`} style={{ color: ink, background: `${bg}d9` }}>
        <button type="button" aria-label="Previous slide" onClick={() => go(cur - 1)} className="grid h-11 w-11 place-items-center border" style={{ borderColor: `${ink}55` }}>←</button>
        <span className="font-mono text-sm tabular-nums"><b style={{ color: tone }}>{String(cur + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}</span>
        <button type="button" aria-label="Next slide" onClick={() => go(cur + 1)} className="grid h-11 w-11 place-items-center border" style={{ borderColor: `${ink}55` }}>→</button>
        <span className="relative hidden h-[2px] w-24 overflow-hidden sm:block" style={{ background: `${ink}33` }}><span ref={barRef} className="absolute inset-0 origin-left" style={{ background: accent }} /></span>
      </div>
    );
  if (kind === "dots")
    return (
      <div className={`${base} bottom-4 left-1/2 flex -translate-x-1/2 gap-1`}>
        {Array.from({ length: n }).map((_, i) => (
          <button key={i} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === cur} onClick={() => go(i)} className="grid h-11 w-11 place-items-center">
            <span className="block rounded-full transition-all" style={{ width: i === cur ? 26 : 9, height: 9, background: i === cur ? accent : `${ink}66` }} />
          </button>
        ))}
        <span ref={barRef} className="hidden" />
      </div>
    );
  if (kind === "thumbs")
    return (
      <div className={`${base} bottom-6 right-5 hidden gap-2 md:flex md:right-10`}>
        {slides.map((s, i) => (
          <button key={i} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === cur} onClick={() => go(i)} className="relative h-14 w-20 overflow-hidden border-2 transition" style={{ borderColor: i === cur ? accent : "transparent", opacity: i === cur || !s.src ? 1 : 0.6 }}>
            {s.src ? <img src={s.src} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center text-xs font-bold" style={{ background: accent, color: onAccent(accent) }}>01</span>}
            {i === cur && <span ref={barRef} className="absolute bottom-0 left-0 h-[3px] w-full origin-left" style={{ background: accent }} />}
          </button>
        ))}
      </div>
    );
  if (kind === "vertical")
    return (
      <div className={`${base} right-0 top-1/2 hidden -translate-y-1/2 flex-col py-3 pl-10 pr-3 md:flex`} style={{ background: `linear-gradient(270deg, ${bg}e6 70%, ${bg}00)` }}>
        {slides.map((s, i) => (
          <button key={i} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === cur} onClick={() => go(i)} className="flex h-11 items-center justify-end gap-3 text-right text-xs font-semibold tracking-wider" style={{ color: i === cur ? tone : `${ink}cc` }}>
            <span className="max-w-[160px] truncate">{s.eyebrow.split("·")[0]}</span>
            <span className="relative block h-8 w-[3px] overflow-hidden" style={{ background: `${ink}33` }}>
              {i === cur && <span ref={barRef} className="absolute inset-0 origin-top" style={{ background: accent }} />}
            </span>
          </button>
        ))}
      </div>
    );
  if (kind === "ring")
    return (
      <div className={`${base} ${low ? "bottom-0" : "bottom-5 p-1.5"} right-5 flex items-center gap-2 rounded-full md:right-10`} style={{ color: ink, background: `${bg}d9` }}>
        <button type="button" aria-label="Previous slide" onClick={() => go(cur - 1)} className="grid h-11 w-11 place-items-center rounded-full border" style={{ borderColor: `${ink}55` }}>‹</button>
        <button type="button" aria-label="Next slide" onClick={() => go(cur + 1)} className="relative grid h-14 w-14 place-items-center">
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90"><circle cx="28" cy="28" r="25" fill="none" stroke={`${ink}33`} strokeWidth="2" /><circle cx="28" cy="28" r="25" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="157" strokeDashoffset="157" data-ring /></svg>
          <span className="font-mono text-xs">{cur + 1}/{n}</span>
          <span ref={barRef} className="hidden" />
        </button>
      </div>
    );
  // bars (default)
  return (
    <div className={`${base} inset-x-0 bottom-3 mx-auto flex max-w-[1320px] items-center gap-2 px-5 md:px-10`}>
      {Array.from({ length: n }).map((_, i) => (
        <button key={i} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === cur} onClick={() => go(i)} className="flex h-11 w-11 items-center">
          <span className="relative block h-[3px] w-full overflow-hidden" style={{ background: `${ink}44` }}>
            {i === cur && <span ref={barRef} className="absolute inset-0 origin-left" style={{ background: accent }} />}
          </span>
        </button>
      ))}
    </div>
  );
}

/* ---------------- layouts ---------------- */
type LayoutProps = { L: string; s: HeroSlideData; i: number; slides: HeroSlideData[]; brand: string; accent: string; ink: string; bg: string; upper: boolean; compact?: boolean; ts?: number; onLinkClick?: (e: MouseEvent) => void };

/** Dark or light label, whichever reads better on the accent colour. */
const onAccent = (hex: string) => labelOn(hex);
function Ctas({ s, accent, ink, onLinkClick, square = false }: { s: HeroSlideData; accent: string; ink: string; onLinkClick?: (e: MouseEvent) => void; square?: boolean }) {
  return (
    <div data-hero-in className="flex flex-wrap gap-3">
      <a href={s.primary.href} onClick={onLinkClick} className={`px-6 py-3.5 text-[15px] font-semibold no-underline max-sm:px-5 max-sm:py-3 ${square ? "" : "rounded-full"}`} style={button(accent)}>{s.primary.label}</a>
      {s.secondary && (
        <a href={s.secondary.href} onClick={onLinkClick} className={`border px-6 py-3.5 text-[15px] font-semibold no-underline max-sm:px-5 max-sm:py-3 ${square ? "" : "rounded-full"}`} style={{ borderColor: `${ink}aa`, color: ink }}>{s.secondary.label}</a>
      )}
    </div>
  );
}

function LayoutText({ L, s, i, slides, brand, accent, ink, bg, upper, compact, ts = 1, onLinkClick }: LayoutProps) {
  const H = i === 0 ? "h1" : "h2";
  // On photo slides some of the photo shows through the tint: aim for the worst pixel it can leave behind the text.
  const back = s.src && L !== "framed" ? blend(contrast("#ffffff", bg) > contrast("#000000", bg) ? "#ffffff" : "#000000", bg, 0.18) : blend(accent, bg, 0.1);
  const tone = readable(accent, back); // accent for small text
  const big = readable(accent, back, compact ? AA : AA_LARGE); // accent words in the headline
  const tt = upper ? "uppercase" : "none";
  const size = (min: number, vw: number, max: number) => `clamp(${(compact ? min * 0.62 : min) * ts}px, ${(compact ? vw * 0.55 : vw) * ts}vw, ${(compact ? max * 0.55 : max) * ts}px)`;
  const titleCls = "m-0 font-[family-name:var(--hf-display)] [font-weight:var(--hf-weight)] leading-[0.98]";
  const eyebrow = <p data-hero-in className="m-0 text-[12px] font-semibold tracking-[0.24em]" style={{ color: tone }}>{s.eyebrow.toUpperCase()}</p>;
  const body = <p data-hero-in className="m-0 max-w-[520px] text-[17px] leading-relaxed max-md:text-base" style={{ color: `${ink}dd` }}>{s.body}</p>;
  const wrap = "mx-auto h-full max-w-[1320px] px-5 md:px-10";

  switch (L) {
    case "center":
      return (
        <div className={`${wrap} flex flex-col items-center justify-center gap-6 text-center`}>
          {eyebrow}
          <Title as={H} text={s.title} accent={big} className={`${titleCls} max-w-[980px]`} style={{ fontSize: size(40, 6.4, 104), textTransform: tt, color: ink }} />
          <div className="flex flex-col items-center gap-6">{body}<Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} /></div>
        </div>
      );
    case "giant":
      return (
        <div className={`${wrap} flex flex-col justify-end gap-5 pb-20 pt-10`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[480px] grid gap-4">{eyebrow}{body}</div>
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} square />
          </div>
          <Title as={H} text={s.title} accent={big} className={`${titleCls} leading-[0.86] tracking-[-0.02em]`} style={{ fontSize: `min(${size(48, 9.5, 168)}, 15svh)`, textTransform: tt, color: ink }} />
        </div>
      );
    case "split":
      return (
        <div className="grid h-full md:grid-cols-[44%_56%]">
          <div className="flex flex-col justify-center gap-6 px-5 md:px-12" style={{ background: i === 0 ? "transparent" : bg }}>
            {eyebrow}
            <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(36, 4.4, 76), textTransform: tt, color: ink }} />
            {body}
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} square />
          </div>
          <div />
        </div>
      );
    case "editorial":
      return (
        <div className={`${wrap} flex flex-col py-6`}>
          <div data-hero-in className="flex items-end justify-between border-b pb-3" style={{ borderColor: `${ink}44`, color: ink }}>
            <span className="font-[family-name:var(--hf-display)] text-[clamp(20px,2.6vw,40px)] leading-none" style={{ textTransform: tt }}>{brand}</span>
            <span className="text-xs tracking-[0.2em]">NO. {String(i + 1).padStart(2, "0")} · {new Date().getFullYear()}</span>
          </div>
          <div className="grid flex-1 items-center gap-8 md:grid-cols-[1fr_240px]">
            <div className="grid gap-5">
              {eyebrow}
              <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(40, 7, 120), textTransform: tt, color: ink }} />
              {body}
              <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} square />
            </div>
            <ul data-hero-in className="m-0 hidden list-none space-y-4 border-l p-0 pl-5 md:block" style={{ borderColor: `${ink}44` }}>
              {slides.map((o, j) => (
                <li key={j} className="text-sm leading-snug" style={{ color: j === i ? tone : `${ink}cc` }}>
                  <span className="block font-mono text-xs">{String(j + 1).padStart(2, "0")}</span>{o.eyebrow}
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    case "index":
      return (
        <div className={`${wrap} grid h-full items-center gap-10 md:grid-cols-[260px_1fr]`}>
          <ol data-hero-in className="m-0 hidden list-none space-y-3 p-0 md:block">
            {slides.map((o, j) => (
              <li key={j} className="flex items-baseline gap-3 text-sm" style={{ color: j === i ? ink : `${ink}cc` }}>
                <span className="font-mono text-xs" style={{ color: j === i ? tone : undefined }}>{String(j + 1).padStart(2, "0")}</span>
                <span className={j === i ? "font-semibold" : ""}>{o.eyebrow.split("·")[0]}</span>
              </li>
            ))}
          </ol>
          <div className="grid gap-6">
            {eyebrow}
            <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(40, 6, 100), textTransform: tt, color: ink }} />
            {body}
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} />
          </div>
        </div>
      );
    case "card":
      return (
        <div className={`${wrap} flex items-end pb-20 md:items-center md:pb-0`}>
          <div className="max-w-[560px] grid gap-5 p-8 backdrop-blur-md max-sm:p-5" style={{ background: `${bg}cc`, borderTop: `4px solid ${accent}` }}>
            {eyebrow}
            <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(32, 3.8, 62), textTransform: tt, color: ink }} />
            {body}
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} square />
          </div>
        </div>
      );
    case "corner":
      return (
        <div className={`${wrap} relative`}>
          <span data-hero-in aria-hidden className="absolute left-5 top-6 font-[family-name:var(--hf-display)] leading-none md:left-10" style={{ fontSize: size(60, 12, 200), color: "transparent", WebkitTextStroke: `1.5px ${ink}88` }}>{String(i + 1).padStart(2, "0")}</span>
          <div className="absolute bottom-20 right-5 max-w-[620px] grid gap-5 text-right md:right-10">
            {eyebrow}
            <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(36, 5, 86), textTransform: tt, color: ink }} />
            <div className="flex justify-end">{body}</div>
            <div className="flex justify-end"><Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} /></div>
          </div>
        </div>
      );
    case "framed":
      return (
        <div className={`${wrap} flex items-end pb-16`}>
          <div className="-ml-5 max-w-[640px] grid gap-5 px-8 py-8 md:-ml-10 md:px-12" style={{ background: bg }}>
            {eyebrow}
            <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(34, 4.6, 80), textTransform: tt, color: ink }} />
            {body}
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} square />
          </div>
        </div>
      );
    case "vertical":
      return (
        <div className={`${wrap} relative flex items-center`}>
          <p data-hero-in className="absolute left-3 top-1/2 m-0 hidden -translate-y-1/2 rotate-180 whitespace-nowrap [writing-mode:vertical-rl] text-xs font-semibold tracking-[0.4em] md:block" style={{ color: tone, left: 28 }}>{s.eyebrow.toUpperCase()}</p>
          <div className="ml-auto max-w-[760px] grid gap-6 md:mr-10">
            <div className="md:hidden">{eyebrow}</div>
            <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(40, 6.2, 108), textTransform: tt, color: ink }} />
            {body}
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} />
          </div>
        </div>
      );
    case "band":
      return (
        <div className="relative h-full">
          <div className={`${wrap} flex flex-col justify-center gap-6 pb-16`}>
            {eyebrow}
            <Title as={H} text={s.title} accent={big} className={`${titleCls} max-w-[900px]`} style={{ fontSize: size(40, 6, 100), textTransform: tt, color: ink }} />
            {body}
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} square />
          </div>
          <div data-hero-in className="absolute inset-x-0 bottom-14 overflow-hidden py-2.5" style={{ background: accent, color: onAccent(accent) }}>
            <div className="hf-marquee flex w-max gap-8 whitespace-nowrap font-[family-name:var(--hf-display)] text-lg font-bold" style={{ textTransform: "uppercase" }}>
              {Array.from({ length: 12 }).map((_, k) => <span key={k}>{s.eyebrow} ✦</span>)}
            </div>
          </div>
        </div>
      );
    case "stack":
      return (
        <div className={`${wrap} grid h-full items-center gap-8 md:grid-cols-2`}>
          <div className="grid gap-6">
            {eyebrow}
            <Title as={H} text={s.title} accent={big} className={titleCls} style={{ fontSize: size(36, 4.8, 84), textTransform: tt, color: ink }} />
            {body}
            <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} />
          </div>
          <div />
        </div>
      );
    default: // left
      return (
        <div className={`${wrap} flex flex-col justify-center gap-6`}>
          {eyebrow}
          <Title as={H} text={s.title} accent={big} className={`${titleCls} max-w-[820px]`} style={{ fontSize: size(40, 6.2, 96), textTransform: tt, color: ink }} />
          {body}
          <Ctas s={s} accent={accent} ink={ink} onLinkClick={onLinkClick} />
        </div>
      );
  }
}

/* where the photo sits for each layout */
function photoBox(L: string): CSSProperties {
  if (L === "split") return { left: "44%" };
  if (L === "framed") return { inset: 22 };
  return {};
}

/* Tint over the photo, strongest where the layout puts its text. */
function photoTint(L: string, bg: string): string {
  if (L === "giant" || L === "corner") return `linear-gradient(180deg, ${bg}40 0%, ${bg}d1 42%, ${bg}f2 100%)`;
  if (L === "center") return `${bg}d1`;
  if (L === "editorial" || L === "index") return `linear-gradient(90deg, ${bg}eb 0%, ${bg}d9 60%, ${bg}cc 100%)`;
  if (L === "vertical") return `linear-gradient(270deg, ${bg}eb 0%, ${bg}d9 62%, ${bg}80 80%, ${bg}d9 92%)`;
  return `linear-gradient(90deg, ${bg}eb 0%, ${bg}e0 55%, ${bg}8c 80%, ${bg}33 100%)`;
}

/* ---------------- engine ---------------- */
export function HeroV2({ combo, slides, brand, marqueeWord, className = "", intervalMs = 7000, onLinkClick, compact, markPath, bgScale = 1, bgSpeed = 1, designedArt, look }: Props) {
  const L = byId(LAYOUTS, combo.L).key;
  const B = byId(BACKGROUNDS, combo.B).key as BgKey;
  const reveals = combo.R.map((id) => byId(REVEALS, id).key);
  const fx = combo.T.map((id) => byId(TEXTFX, id).key);
  const ctl = byId(CONTROLS, combo.C).key;
  const font = byId(FONTS, combo.F);
  const pal = byId(PALETTES, combo.P);
  const { bg, ink, accent } = look ?? pal;
  const tone = readable(accent, bg); // accent for small text

  const [cur, setCur] = useState(0);
  const root = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const parallax = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  const go = useCallback((n: number) => setCur(((n % slides.length) + slides.length) % slides.length), [slides.length]);
  const revealOf = (i: number) => (i === 0 ? "fade" : reveals[(i - 1) % reveals.length]);
  const fxOf = (i: number) => fx[i % fx.length];

  useEffect(() => {
    gsap.registerPlugin(SplitText);
    const el = layers.current[cur], tx = texts.current[cur];
    if (!el || !tx) return;
    const reveal = revealOf(cur), textFx = fxOf(cur);
    const still = reduce();
    let timer: ReturnType<typeof setTimeout> | null = null;
    let restoreScramble: (() => void) | null = null;
    const ctx = gsap.context(() => {
      layers.current.forEach((l, i) => l && gsap.set(l, { zIndex: i === cur ? 2 : 1 }));
      texts.current.forEach((t, i) => t && gsap.set(t, { autoAlpha: i === cur ? 1 : 0 }));
      if (still) { gsap.set(el, { autoAlpha: 1, clipPath: "none", x: 0 }); return; }
      const tl = gsap.timeline({ onComplete: () => layers.current.forEach((l, i) => l && i !== cur && gsap.set(l, { autoAlpha: 0 })) });
      gsap.set(el, { autoAlpha: 1, clipPath: "none", x: 0, scale: 1 });
      const cells = el.querySelectorAll("[data-cell]");
      if (!first.current) {
        const E = "power4.inOut";
        if (reveal === "shutters" && cells.length) tl.fromTo(cells, { scaleY: 0, transformOrigin: (i: number) => (i % 2 ? "top" : "bottom") }, { scaleY: 1, duration: 0.9, ease: E, stagger: 0.06 });
        else if (reveal === "slices" && cells.length) tl.fromTo(cells, { xPercent: (i: number) => (i % 2 ? 100 : -100) }, { xPercent: 0, duration: 1, ease: "expo.inOut", stagger: 0.06 });
        else if (reveal === "blinds" && cells.length) tl.fromTo(cells, { scaleY: 0, transformOrigin: "top" }, { scaleY: 1, duration: 0.6, ease: "power3.out", stagger: 0.035 });
        else if (reveal === "blocks" && cells.length) tl.fromTo(cells, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out", stagger: { each: 0.012, from: "random" } });
        else if (reveal === "curtain" && cells.length) tl.fromTo(cells, { xPercent: (i: number) => (i === 0 ? -100 : 100) }, { xPercent: 0, duration: 1.15, ease: "expo.inOut" });
        else if (reveal === "circle") tl.fromTo(el, { clipPath: "circle(0% at 70% 50%)" }, { clipPath: "circle(150% at 70% 50%)", duration: 1.3, ease: "power3.inOut" });
        else if (reveal === "diagonal") tl.fromTo(el, { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" }, { clipPath: "polygon(0 0, 130% 0, 100% 100%, 0 100%)", duration: 1.2, ease: E });
        else if (reveal === "zoom") tl.fromTo(el, { scale: 1.35, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.4, ease: "expo.out" });
        else if (reveal === "push") tl.fromTo(el, { xPercent: 100 }, { xPercent: 0, duration: 1.1, ease: "expo.inOut" });
        else if (reveal === "rise") tl.fromTo(el, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.1, ease: E });
        else if (reveal === "inset") tl.fromTo(el, { clipPath: "inset(30% 30% 30% 30%)", autoAlpha: 0.4 }, { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.2, ease: "expo.inOut" });
        else tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: "power2.out" });
      }
      const photos = el.querySelectorAll("[data-photo]");
      if (photos.length) gsap.fromTo(photos, { scale: 1.08 }, { scale: 1, duration: intervalMs / 1000 + 1.5, ease: "none" });
      const stackCards = el.querySelectorAll("[data-stack]");
      if (stackCards.length) tl.from(stackCards, { y: 80, rotate: 0, autoAlpha: 0, duration: 0.9, ease: "back.out(1.4)", stagger: 0.12 }, 0.1);

      const title = tx.querySelector("[data-hero-title]") as HTMLElement | null;
      const rest = tx.querySelectorAll("[data-hero-in]");
      const at = first.current ? 0.15 : "-=0.45";
      if (title) {
        if (textFx === "scramble") {
          const spans = [...title.querySelectorAll("span")];
          const finals = spans.map((s) => s.textContent ?? "");
          const glyphs = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&*/";
          const o = { p: 0 };
          tl.fromTo(o, { p: 0 }, {
            p: 1, duration: 1.1, ease: "none",
            onUpdate: () => spans.forEach((s, k) => {
              const f = finals[k], n = Math.floor(f.length * o.p);
              s.textContent = f.slice(0, n) + f.slice(n).replace(/\S/g, () => glyphs[Math.floor(Math.random() * glyphs.length)]);
            }),
            onComplete: () => spans.forEach((s, k) => (s.textContent = finals[k])),
          }, at);
          restoreScramble = () => spans.forEach((s, k) => (s.textContent = finals[k]));
        } else if (textFx === "tracking") {
          tl.from(title, { letterSpacing: "0.5em", autoAlpha: 0, filter: "blur(8px)", duration: 1.2, ease: "expo.out" }, at);
        } else {
          const type = ["chars", "typewriter", "flip"].includes(textFx) ? "chars,words" : textFx === "lines" || textFx === "skew" ? "lines" : "words";
          const split = SplitText.create(title, textFx === "lines" ? { type, mask: "lines" } : { type });
          const parts = type === "chars,words" ? split.chars : type === "lines" ? split.lines : split.words;
          if (textFx === "typewriter") tl.from(parts, { autoAlpha: 0, duration: 0.01, stagger: 0.035 }, at);
          else if (textFx === "flip") { gsap.set(title, { perspective: 600 }); tl.from(parts, { rotationX: -95, autoAlpha: 0, transformOrigin: "50% 100%", duration: 0.8, ease: "back.out(1.6)", stagger: 0.03 }, at); }
          else if (textFx === "skew") tl.from(parts, { x: -70, skewX: 18, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.1 }, at);
          else if (textFx === "scale") tl.from(parts, { scale: 0.3, autoAlpha: 0, transformOrigin: "50% 80%", duration: 0.8, ease: "back.out(1.7)", stagger: 0.06 }, at);
          else {
            const from = textFx === "chars" ? { yPercent: 110, rotate: 6, autoAlpha: 0 } : textFx === "lines" ? { yPercent: 105 } : textFx === "blur" ? { autoAlpha: 0, filter: "blur(14px)", y: 10 } : { autoAlpha: 0, y: 28 };
            tl.from(parts, { ...from, duration: 0.9, ease: "expo.out", stagger: textFx === "chars" ? 0.025 : 0.07 }, at);
          }
        }
      }
      if (rest.length) tl.from(rest, { autoAlpha: 0, y: 18, duration: 0.7, ease: "power3.out", stagger: 0.1 }, "-=0.5");
      // progress
      if (ctl === "ring") {
        const ring = root.current?.querySelector("[data-ring]");
        if (ring) gsap.fromTo(ring, { strokeDashoffset: 157 }, { strokeDashoffset: 0, duration: intervalMs / 1000, ease: "none" });
      } else if (bar.current) gsap.fromTo(bar.current, ctl === "vertical" ? { scaleY: 0 } : { scaleX: 0 }, ctl === "vertical" ? { scaleY: 1, duration: intervalMs / 1000, ease: "none" } : { scaleX: 1, duration: intervalMs / 1000, ease: "none" });
    }, root);
    first.current = false;
    if (!still) timer = setTimeout(() => go(cur + 1), intervalMs);
    return () => { if (timer) clearTimeout(timer); ctx.revert(); restoreScramble?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, intervalMs, go, combo]);

  useEffect(() => {
    const el = root.current, p = parallax.current;
    if (!el || !p || reduce() || window.innerWidth < 1024) return;
    const xTo = gsap.quickTo(p, "x", { duration: 0.8, ease: "power3" }), yTo = gsap.quickTo(p, "y", { duration: 0.8, ease: "power3" });
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); xTo(((e.clientX - r.left) / r.width - 0.5) * -12); yTo(((e.clientY - r.top) / r.height - 0.5) * -8); };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  const photoSlides = slides.filter((s) => s.src);
  const vars = {
    "--hf-display": `"${look?.display ?? font.display}", ui-serif, Georgia, serif`,
    "--hf-body": `"${look?.body ?? font.body}", ui-sans-serif, system-ui, sans-serif`,
    "--hf-weight": look?.weight ?? "inherit",
    "--hf-italic": !look && font.italic ? "italic" : "normal",
    fontFamily: "var(--hf-body)",
    background: bg,
  } as CSSProperties;

  return (
    <section ref={root} aria-roledescription="carousel" aria-label="Featured" className={`relative overflow-hidden ${className}`} style={vars}>
      {slides.map((s, i) => (
        <div key={i} ref={(n) => { layers.current[i] = n; }} className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0, zIndex: i === 0 ? 2 : 1, background: bg }} aria-hidden={i !== cur}>
          {!s.src && designedArt ? (
            <div className="absolute inset-0 max-md:top-auto max-md:h-[230px]">{designedArt}</div>
          ) : !s.src ? (
            <DesignedBackground mode={B} bg={bg} color={accent} word={marqueeWord ?? brand.toUpperCase()} active={i === cur} mark={markPath} scale={bgScale} speed={bgSpeed} />
          ) : L === "stack" ? (
            <div className="absolute inset-0">
              <DesignedBackground mode={B} bg={bg} color={accent} word={marqueeWord ?? brand.toUpperCase()} active={false} mark={markPath} scale={bgScale} speed={bgSpeed} />
              <div className="absolute right-[6%] top-1/2 hidden h-[64%] w-[38%] -translate-y-1/2 md:block">
                {[...photoSlides.filter((p) => p !== s).slice(0, 2), s].map((p, k) => (
                  <img key={k} data-stack src={p.src} alt={k === 2 ? (s.alt ?? "") : ""} className="absolute inset-0 h-full w-full border-[6px] object-cover shadow-2xl" style={{ borderColor: "#fff", transform: `rotate(${[-7, 5, -1][k]}deg) translate(${[-40, 30, 0][k]}px, ${[10, -16, 0][k]}px)` }} />
                ))}
              </div>
              <img src={s.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 md:hidden" />
            </div>
          ) : (
            <>
              <div className="absolute inset-0 overflow-hidden" style={photoBox(L)}>
                <Photo src={s.src} alt={s.alt ?? ""} grid={gridFor(revealOf(i))} />
                {L !== "split" && L !== "framed" && <div className="pointer-events-none absolute inset-0" style={{ background: photoTint(L, bg) }} />}
                {L !== "split" && L !== "framed" && <div className="pointer-events-none absolute inset-0 md:hidden" style={{ background: `${bg}99` }} />}
                {(L === "split" || L === "framed") && <div className="pointer-events-none absolute inset-0" style={{ background: `${bg}22` }} />}
              </div>
              {L === "split" && <div className="absolute inset-0 md:hidden" style={{ background: `${bg}cc` }} />}
            </>
          )}
        </div>
      ))}
      <div ref={parallax} className={`relative z-10 h-full ${ctl === "vertical" ? "md:pr-52" : ""} ${ctl === "thumbs" ? "md:pb-16" : ""}`}>
        {slides.map((s, i) => (
          <div key={i} ref={(n) => { texts.current[i] = n; }} className={i === 0 ? `h-full ${designedArt ? "max-md:pb-[230px] md:[&_[data-hero-title]]:max-w-[46%]" : ""}` : `absolute inset-0 ${ctl === "vertical" ? "md:pr-52" : ""} ${ctl === "thumbs" ? "md:pb-16" : ""}`} style={{ opacity: i === 0 ? 1 : 0 }} aria-hidden={i !== cur}>
            <LayoutText L={L} s={s} i={i} slides={slides} brand={brand} accent={accent} ink={ink} bg={bg} upper={look ? look.upper : !!font.upper} compact={compact} ts={look?.scale} onLinkClick={onLinkClick} />
          </div>
        ))}
      </div>
      <Controls kind={ctl} n={slides.length} cur={cur} go={go} accent={accent} tone={tone} ink={ink} bg={bg} low={L === "band"} slides={slides} barRef={bar} />
    </section>
  );
}

export type { ReactNode };
