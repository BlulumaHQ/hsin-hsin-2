// Style 圖層 components. <StyleArt> fills its parent; put it behind a hero's slide 1, a band or a poster.
import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { styleSvg, wordSvg, type Pal, type View } from "./art";
import { AA, AA_LARGE, button, readable } from "@/lib/contrast";
import { styleFontHref, type GraphicStyle } from "./registry";

export function useStyleFonts(list: GraphicStyle[]) {
  const href = list.length ? styleFontHref(list) : "";
  useEffect(() => {
    if (!href || document.querySelector(`link[data-st="${href.length}-${href.slice(-60)}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = href; l.dataset.st = `${href.length}-${href.slice(-60)}`;
    document.head.appendChild(l);
  }, [href]);
}

/** pal overrides the style's demo colours with the client's own. photo = only used by ST05. */
export function StyleArt({ st, view = "hero", pal, photo, uid = "a", drift = true, className = "" }: { st: GraphicStyle; view?: View; pal?: Partial<Pal>; photo?: string; uid?: string; drift?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => styleSvg(st.id, view, { ...st.pal, ...pal }, { uid: `st${st.id}${view}${uid}`, photo }), [st, view, pal, photo, uid]);
  // Gentle cursor drift (desktop only, off for reduced motion).
  useEffect(() => {
    const el = ref.current, host = el?.parentElement;
    if (!drift || view !== "hero" || !el || !host || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    gsap.set(el, { scale: 1.03 });
    const x = gsap.quickTo(el, "x", { duration: 1, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 1, ease: "power3" });
    const move = (e: PointerEvent) => { const r = host.getBoundingClientRect(); x(((e.clientX - r.left) / r.width - 0.5) * 22); y(((e.clientY - r.top) / r.height - 0.5) * 14); };
    host.addEventListener("pointermove", move);
    return () => { host.removeEventListener("pointermove", move); gsap.killTweensOf(el); gsap.set(el, { x: 0, y: 0, scale: 1 }); };
  }, [drift, view]);
  // Own compositor layer: grain, shadows and blends paint once, not on every frame of the animations around them.
  // ST06 dunes run the full width: fade them out on the copy side so the text keeps a calm background.
  const fade = st.id === 6 && view === "hero" ? "linear-gradient(90deg, transparent 34%, #000 58%)" : undefined;
  return <div ref={ref} aria-hidden className={`absolute inset-0 overflow-hidden md:[mask-image:var(--art-fade)] ${className}`} style={{ "--art-fade": fade ?? "none", willChange: "transform", contain: "strict" } as CSSProperties} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Decorated strip between two sections. */
export const StyleBand = ({ st, h = 96, pal }: { st: GraphicStyle; h?: number; pal?: Partial<Pal> }) => (
  <div aria-hidden className="relative w-full overflow-hidden" style={{ height: h, background: st.pal.bg }}><StyleArt st={st} view="band" pal={pal} /></div>
);

/** Text colour on the style's own background (a few styles use ink only for drawing). */
export const copyColor = (st: GraphicStyle) => ([9, 18].includes(st.id) ? "#FFF8EA" : st.pal.ink);

const Accent = ({ text, color }: { text: string; color: string }) => <>{text.split(/(\*[^*]+\*)/g).filter(Boolean).map((p, i) => (p.startsWith("*") ? <span key={i} style={{ color }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}</>;

/** Sample website hero in the style, with a made-up brand. */
export function StyleHero({ st, className = "", uid = "h" }: { st: GraphicStyle; className?: string; uid?: string }) {
  const d = st.demo, ink = copyColor(st), len = d.title.replace(/\*/g, "").length;
  const wide = ["Press Start 2P", "Rubik Mono One", "Dela Gothic One", "Archivo", "Syne"].includes(st.display);
  const size = wide ? (st.id === 9 ? "clamp(22px,3.1cqw,50px)" : "clamp(30px,4.5cqw,72px)") : len > 30 ? "clamp(34px,5.3cqw,84px)" : "clamp(38px,6.2cqw,98px)";
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ containerType: "inline-size", background: st.pal.bg, color: ink, fontFamily: `'${st.body}',sans-serif` }}>
      <div className="absolute inset-0 max-md:top-[46%]"><StyleArt st={st} uid={uid} /></div>
      <div className="relative z-10 flex h-full flex-col p-[clamp(20px,3cqw,48px)]">
        <div className="flex items-center gap-8 text-[clamp(13px,1.05cqw,17px)] font-semibold">
          <span className="text-[clamp(18px,1.6cqw,26px)] leading-none" style={{ fontFamily: `'${st.display}'`, fontWeight: st.weight }}>{d.brand}</span>
        </div>
        <div className="my-auto flex w-[46%] flex-col items-start gap-[clamp(14px,1.8cqw,30px)] max-md:my-0 max-md:w-full max-md:pt-8">
          <p className="m-0 leading-[1.04]" style={{ fontFamily: `'${st.display}'`, fontWeight: st.weight, fontSize: size, textTransform: st.upper ? "uppercase" : "none", letterSpacing: st.track, textWrap: "balance", fontStretch: st.id === 4 ? "125%" : undefined, lineHeight: st.id === 9 ? 1.45 : undefined }}><Accent text={d.title} color={readable(st.accent, st.pal.bg, st.id === 14 ? AA : AA_LARGE)} /></p>
          <p className="m-0 max-w-[27em] text-[clamp(16px,1.2cqw,19px)] leading-relaxed">{d.sub}</p>
          <span className="inline-flex min-h-12 items-center px-[1.6em] text-[clamp(15px,1.1cqw,18px)] font-semibold" style={{ ...button(st.accent, "#17130F"), borderRadius: [4, 5, 9, 10].includes(st.id) ? 0 : 999 }}>{d.cta}</span>
        </div>
      </div>
    </div>
  );
}

/** 4:5 poster in the same style. */
export function StylePoster({ st, className = "", uid = "p" }: { st: GraphicStyle; className?: string; uid?: string }) {
  const ink = st.id === 5 ? st.pal.ink : copyColor(st), lines = st.demo.poster, longest = Math.max(...lines.map((l) => l.length));
  const k = { "Press Start 2P": 1.02, "Rubik Mono One": 0.82, "Dela Gothic One": 0.72, Archivo: 0.74, Syne: 0.72, Anton: 0.44, "Alfa Slab One": 0.66, Limelight: 0.62, Lexend: 0.6, Sora: 0.6 }[st.display] ?? 0.54;
  const size = Math.min(15.2, 86 / (longest * k));
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ containerType: "inline-size", aspectRatio: "4 / 5", background: st.pal.bg, color: ink }}>
      <StyleArt st={st} view="poster" uid={uid} />
      <div className="absolute inset-x-[6cqw] top-[6cqw]">
        {st.id === 1 ? <div className="w-[80%]" dangerouslySetInnerHTML={{ __html: wordSvg(1, lines, st.pal.a) }} /> : st.id === 9 ? <div className="w-[82%]" dangerouslySetInnerHTML={{ __html: wordSvg(9, lines, st.accent) }} /> : (
          <p className="m-0" style={{ fontFamily: `'${st.display}'`, fontWeight: st.weight, fontSize: `${st.id === 5 ? 27.5 : size}cqw`, lineHeight: 1.02, letterSpacing: st.track, textTransform: st.upper ? "uppercase" : "none", fontStretch: st.id === 4 ? "125%" : undefined, ...(st.id === 5 ? { color: "transparent", backgroundImage: `linear-gradient(90deg, ${st.pal.ink} 54cqw, #fff 54cqw)`, backgroundClip: "text", WebkitBackgroundClip: "text" } : {}) }}>{lines.map((l) => <span key={l} className="block whitespace-nowrap">{l}</span>)}</p>
        )}
      </div>
      <p className="absolute bottom-[3.4cqw] left-[6cqw] m-0 px-[1.6cqw] py-[.9cqw] font-semibold leading-tight" style={{ fontFamily: `'${st.body}'`, fontSize: "max(12px,2.5cqw)", background: st.pal.bg, color: ink, marginLeft: "-1.6cqw" }}>{st.demo.foot}</p>
    </div>
  );
}

/** Reference board: poster + website hero + pattern strip + palette. Exported to HQ as the style's reference image. */
export function StyleBoard({ st }: { st: GraphicStyle }) {
  return (
    <div data-board className="grid bg-white" style={{ width: 1800, height: 1000, gridTemplateColumns: "720px 1fr", gap: 20, padding: 20 }}>
      <StylePoster st={st} className="h-[900px] w-full self-start" uid="bp" />
      <div className="flex flex-col" style={{ gap: 20 }}>
        <StyleHero st={st} className="h-[490px]" uid="bh" />
        <div className="relative h-[130px] overflow-hidden"><StyleArt st={st} view="band" uid="bb" /></div>
        <div className="flex flex-1" style={{ gap: 20 }}>
          <div className="flex flex-1 flex-col justify-between p-7" style={{ background: st.pal.bg, color: copyColor(st) }}>
            <p className="m-0 text-[104px] leading-none" style={{ fontFamily: `'${st.display}'`, fontWeight: st.weight }}>Aa</p>
            <p className="m-0 text-[17px]" style={{ fontFamily: `'${st.body}'` }}>{st.display} + {st.body}</p>
          </div>
          <div className="grid w-[420px] grid-cols-5">{[st.pal.bg, st.pal.ink, st.pal.a, st.pal.b, st.pal.c].map((c, i) => <span key={i} style={{ background: c, boxShadow: "inset 0 0 0 1px #0001" }} />)}</div>
        </div>
      </div>
      <p className="absolute m-0 text-[26px] font-bold text-black" style={{ left: 22, top: 936, fontFamily: "Inter,Arial,sans-serif" }}>ST{String(st.id).padStart(2, "0")} {st.en}</p>
    </div>
  );
}
