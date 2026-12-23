// CU cursors · MM mouse motion · SC scroll animations
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eyebrow, H, MarkShape, SERVICES, STATS, finePointer, gsap, reduced, stop, useGsap, useScrollRoot, useTheme } from "./kit";
import type { Group } from "./types";

/* ---------- CU: custom cursors (desktop only; hidden on touch) ---------- */
export function Cursor({ variant }: { variant: number }) {
  const t = useTheme();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  useEffect(() => {
    if (!finePointer()) return;
    const host = dot.current!.parentElement!;
    const xd = gsap.quickTo(dot.current, "x", { duration: 0.1 }), yd = gsap.quickTo(dot.current, "y", { duration: 0.1 });
    const xr = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" }), yr = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      xd(x); yd(y); xr(x); yr(y);
      const tgt = (e.target as HTMLElement).closest("[data-cursor]") as HTMLElement | null;
      setLabel(tgt?.dataset.cursor ?? "");
    };
    host.addEventListener("pointermove", move);
    host.style.cursor = "none";
    return () => { host.removeEventListener("pointermove", move); host.style.cursor = ""; };
  }, []);
  const big = variant === 2 && label;
  return (
    <>
      <div ref={dot} aria-hidden className="pointer-events-none absolute left-0 top-0 z-[60] -ml-1 -mt-1 h-2 w-2 rounded-full" style={{ background: variant === 3 ? "#fff" : t.accent, mixBlendMode: variant === 3 ? "difference" : undefined, display: variant === 4 ? "none" : undefined }} />
      <div ref={ring} aria-hidden className="pointer-events-none absolute left-0 top-0 z-[59] grid place-items-center rounded-full transition-[width,height,margin] duration-300"
        style={variant === 4
          ? { width: 44, height: 44, marginLeft: -22, marginTop: -22, background: `linear-gradient(${t.accent},${t.accent}) center/1px 100% no-repeat, linear-gradient(${t.accent},${t.accent}) center/100% 1px no-repeat` }
          : variant === 3
            ? { width: label ? 120 : 60, height: label ? 120 : 60, marginLeft: label ? -60 : -30, marginTop: label ? -60 : -30, background: "#fff", mixBlendMode: "difference" }
            : { width: big ? 96 : 36, height: big ? 96 : 36, marginLeft: big ? -48 : -18, marginTop: big ? -48 : -18, border: big ? "none" : `1.5px solid ${t.accent}`, background: big ? t.accent : "transparent" }}>
        {big && <span className="text-xs font-bold uppercase tracking-wider" style={{ color: t.onAccent }}>{label}</span>}
      </div>
    </>
  );
}
function CursorDemo({ variant }: { variant: number }) {
  const t = useTheme();
  return (
    <div className="relative min-h-[380px] overflow-hidden p-10" style={{ background: t.bg, color: t.ink }}>
      <Cursor variant={variant} />
      <Eyebrow>移動滑鼠看效果</Eyebrow>
      <H className="mt-3" color={t.ink}>Selected projects</H>
      <div className="mt-8 grid grid-cols-3 gap-4">
        {t.photos.slice(0, 3).map((p) => <a key={p} href="#" onClick={stop} data-cursor="View" className="block aspect-[4/3] overflow-hidden"><img src={p} alt="" className="h-full w-full object-cover" /></a>)}
      </div>
    </div>
  );
}

/* ---------- MM: mouse motion ---------- */
export function FollowMark({ side = "right" }: { side?: "left" | "right" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!finePointer() || reduced()) return;
    const el = ref.current!; const host = el.parentElement!;
    const x = gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }), r = gsap.quickTo(el, "rotate", { duration: 1.2 });
    const move = (e: PointerEvent) => { const b = host.getBoundingClientRect(); const nx = (e.clientX - b.left) / b.width - 0.5, ny = (e.clientY - b.top) / b.height - 0.5; x(nx * 80); y(ny * 60); r(nx * 8); };
    host.addEventListener("pointermove", move);
    return () => host.removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} aria-hidden className={`pointer-events-none absolute top-[5%] h-[90%] w-[50%] ${side === "right" ? "right-[-8%]" : "left-[-8%]"}`}><MarkShape className="h-full w-full" style={{ opacity: 0.1 }} /></div>;
}
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!finePointer() || reduced()) return;
    const el = ref.current!; const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1,0.4)" }), y = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1,0.4)" });
    const m = (e: PointerEvent) => { const b = el.getBoundingClientRect(); x((e.clientX - b.left - b.width / 2) * strength); y((e.clientY - b.top - b.height / 2) * strength); };
    const l = () => { x(0); y(0); };
    el.addEventListener("pointermove", m); el.addEventListener("pointerleave", l);
    return () => { el.removeEventListener("pointermove", m); el.removeEventListener("pointerleave", l); };
  }, [strength]);
  return <span ref={ref} className="inline-block">{children}</span>;
}
export function Tilt({ children, max = 8, className = "" }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!finePointer() || reduced()) return;
    const el = ref.current!; const rx = gsap.quickTo(el, "rotateX", { duration: 0.5 }), ry = gsap.quickTo(el, "rotateY", { duration: 0.5 });
    const m = (e: PointerEvent) => { const b = el.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - 0.5) * max * 2); rx(-((e.clientY - b.top) / b.height - 0.5) * max * 2); };
    const l = () => { rx(0); ry(0); };
    el.addEventListener("pointermove", m); el.addEventListener("pointerleave", l);
    return () => { el.removeEventListener("pointermove", m); el.removeEventListener("pointerleave", l); };
  }, [max]);
  return <div style={{ perspective: 900 }} className={className}><div ref={ref} style={{ transformStyle: "preserve-3d" }}>{children}</div></div>;
}
function Layers() {
  const t = useTheme(); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!finePointer() || reduced()) return;
    const host = ref.current!; const ls = [...host.querySelectorAll<HTMLElement>("[data-depth]")];
    const q = ls.map((l) => [gsap.quickTo(l, "x", { duration: 0.8 }), gsap.quickTo(l, "y", { duration: 0.8 })]);
    const m = (e: PointerEvent) => { const b = host.getBoundingClientRect(); const nx = (e.clientX - b.left) / b.width - 0.5, ny = (e.clientY - b.top) / b.height - 0.5; ls.forEach((l, i) => { const d = Number(l.dataset.depth); q[i][0](nx * d); q[i][1](ny * d); }); };
    host.addEventListener("pointermove", m); return () => host.removeEventListener("pointermove", m);
  }, []);
  return (
    <div ref={ref} className="relative h-[400px] overflow-hidden" style={{ background: t.bg }}>
      <img data-depth="-20" src={t.photos[2]} alt="" className="absolute -inset-8 h-[calc(100%+64px)] w-[calc(100%+64px)] object-cover opacity-30" />
      <div data-depth="30" className="absolute bottom-10 right-10 w-[38%] max-md:bottom-5 max-md:right-5 max-md:w-[28%]"><img src={t.photos[4]} alt="" className="aspect-[4/5] w-full object-cover shadow-2xl" /></div>
      <div data-depth="60" className="absolute left-10 top-1/2 -translate-y-1/2 max-md:left-6 max-md:top-[42%]"><H color={t.ink}>Depth that follows<br />the cursor.</H></div>
      <div data-depth="90" className="absolute right-[42%] top-10 max-md:right-6 max-md:top-5"><MarkShape className="h-20 w-20 max-md:h-11 max-md:w-11" /></div>
    </div>
  );
}
function SpotReveal() {
  const t = useTheme(); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!; const top = host.querySelector<HTMLElement>("[data-top]")!;
    const m = (e: PointerEvent) => { const b = host.getBoundingClientRect(); top.style.setProperty("--x", `${e.clientX - b.left}px`); top.style.setProperty("--y", `${e.clientY - b.top}px`); };
    host.addEventListener("pointermove", m); return () => host.removeEventListener("pointermove", m);
  }, []);
  return (
    <div ref={ref} className="relative h-[400px] overflow-hidden" style={{ background: t.bg }}>
      <div className="grid h-full place-items-center"><H color={t.ink} className="text-center">Move to see the finished building.</H></div>
      <img data-top src={t.photos[2]} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ WebkitMaskImage: "radial-gradient(160px circle at var(--x,-200px) var(--y,-200px), #000 60%, transparent 100%)", maskImage: "radial-gradient(160px circle at var(--x,-200px) var(--y,-200px), #000 60%, transparent 100%)" }} />
    </div>
  );
}

/* ---------- SC: scroll animations ---------- */
export function FadeUp({ children, stagger = 0.1 }: { children: ReactNode; stagger?: number }) {
  const ref = useGsap((scroller, el) => { if (reduced()) return; gsap.from(el.children, { y: 40, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger, scrollTrigger: { trigger: el, scroller, start: "top 85%" } }); });
  return <div ref={ref}>{children}</div>;
}
export function MaskLines({ lines, className = "" }: { lines: string[]; className?: string }) {
  const t = useTheme();
  const ref = useGsap((scroller, el) => { if (reduced()) return; gsap.from(el.querySelectorAll("[data-l]"), { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: el, scroller, start: "top 85%" } }); });
  return <div ref={ref} className={className}>{lines.map((l) => <span key={l} className="block overflow-hidden"><span data-l className="block" style={{ fontFamily: t.display, fontSize: "clamp(34px,5vw,72px)", lineHeight: 1.05, color: t.bg }}>{l}</span></span>)}</div>;
}
export function CountUp({ n, suffix = "" }: { n: number; suffix?: string }) {
  const [v, setV] = useState(0);
  const ref = useGsap((scroller, el) => { const o = { v: 0 }; gsap.to(o, { v: n, duration: reduced() ? 0 : 1.6, ease: "power2.out", onUpdate: () => setV(Math.round(o.v)), scrollTrigger: { trigger: el, scroller, start: "top 90%" } }); }, [n]);
  return <span ref={ref as never}>{v.toLocaleString()}{suffix}</span>;
}
function HorizontalPin() {
  const t = useTheme();
  const ref = useGsap((scroller, el) => {
    const track = el.querySelector<HTMLElement>("[data-track]")!;
    gsap.to(track, { x: () => -(track.scrollWidth - el.clientWidth + 48), ease: "none", scrollTrigger: { trigger: el, scroller, start: "top top", end: () => `+=${track.scrollWidth}`, scrub: 0.6, pin: true, invalidateOnRefresh: true } });
  });
  return (
    <>
      <div className="h-[40vh]" style={{ background: t.light }} />
      <div ref={ref} className="h-[100vh] overflow-hidden" style={{ background: t.bg }}>
        <div className="px-6 pt-10"><H color={t.ink}>Scroll sideways through the work</H></div>
        <div data-track className="mt-8 flex w-max gap-6 px-6">{t.photos.map((p, i) => <div key={p} className="w-[420px] max-w-[70vw] shrink-0"><img src={p} alt="" className="aspect-[4/3] w-full object-cover" /><p className="mt-3 text-sm" style={{ color: t.ink, fontFamily: t.body }}>Project {String(i + 1).padStart(2, "0")}</p></div>)}</div>
      </div>
      <div className="h-[60vh]" style={{ background: t.light }} />
    </>
  );
}
function StickySwap() {
  const t = useTheme(); const [cur, setCur] = useState(0); const root = useScrollRoot();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = [...ref.current!.querySelectorAll<HTMLElement>("[data-i]")];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setCur(Number((e.target as HTMLElement).dataset.i))), { root, rootMargin: "-45% 0px -45% 0px" });
    items.forEach((i) => io.observe(i)); return () => io.disconnect();
  }, [root]);
  return (
    <div ref={ref} className="grid gap-10 px-8 py-20 md:grid-cols-2" style={{ background: t.light }}>
      <div>{SERVICES.slice(0, 4).map((s, i) => <div key={s.t} data-i={i} className="flex min-h-[55vh] flex-col justify-center" style={{ opacity: cur === i ? 1 : t.quiet, transition: "opacity .4s" }}><H color={t.bg}>{s.t}</H><p className="mt-3 max-w-md" style={{ color: t.bg, fontFamily: t.body }}>{s.d}</p></div>)}</div>
      <div className="relative hidden md:block"><div className="sticky top-[15vh] aspect-[4/5] overflow-hidden">{t.photos.slice(0, 4).map((p, i) => <img key={p} src={p} alt="" className="absolute inset-0 h-full w-full object-cover transition-all duration-700" style={{ opacity: cur === i ? 1 : 0, transform: `scale(${cur === i ? 1 : 1.1})` }} />)}</div></div>
    </div>
  );
}
function ClipReveal() {
  const t = useTheme();
  const ref = useGsap((scroller, el) => { gsap.fromTo(el.querySelectorAll("img"), { clipPath: "inset(30% 30% 30% 30%)", scale: 1.3 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "none", scrollTrigger: { trigger: el, scroller, start: "top 90%", end: "center center", scrub: true } }); });
  return (<><div className="h-[50vh]" style={{ background: t.light }} /><div ref={ref} className="px-8 py-10" style={{ background: t.light }}><img src={t.photos[0]} alt="" className="aspect-[16/8] w-full object-cover" /></div><div className="h-[60vh]" style={{ background: t.light }} /></>);
}
const Spacer = ({ children }: { children: ReactNode }) => { const t = useTheme(); return <><div className="h-[45vh]" style={{ background: t.light }} /><div className="px-8 py-16" style={{ background: t.light }}>{children}</div><div className="h-[50vh]" style={{ background: t.light }} /></>; };

export const CU: Group = {
  code: "CU", zh: "游標", en: "Custom cursor", note: "只在桌機（滑鼠）出現，手機自動關掉。",
  parts: [
    { id: 1, zh: "圓點 + 跟隨圓圈", en: "Dot + trailing ring", fits: "全部高級感網站", C: () => <CursorDemo variant={1} /> },
    { id: 2, zh: "移到照片上變「View」", en: "View label on media", fits: "作品集、地產、建築", C: () => <CursorDemo variant={2} /> },
    { id: 3, zh: "反色大圓", en: "Difference blend", fits: "創意、時尚", C: () => <CursorDemo variant={3} /> },
    { id: 4, zh: "十字準星", en: "Crosshair", fits: "工程、測量、建築", C: () => <CursorDemo variant={4} /> },
  ],
};
export const MM: Group = {
  code: "MM", zh: "滑鼠互動", en: "Mouse motion", note: "每個網站至少一個。",
  parts: [
    { id: 1, zh: "大 logo 跟著滑鼠飄", en: "Mark follows cursor", fits: "全部行業", C: () => { const t = useTheme(); return <div className="relative h-[380px] overflow-hidden" style={{ background: t.bg }}><FollowMark /><div className="p-12"><H color={t.ink}>Move your mouse.</H></div></div>; } },
    { id: 2, zh: "磁吸按鈕", en: "Magnetic buttons", fits: "全部行業", C: () => { const t = useTheme(); return <div className="flex h-[300px] items-center justify-center gap-6" style={{ background: t.light }}>{["Get a quote", "Call us"].map((x, i) => <Magnetic key={x}><a href="#" onClick={stop} className="inline-block px-8 py-4 font-semibold no-underline" style={{ background: i ? "transparent" : t.accent, color: i ? t.bg : t.onAccent, border: `1.5px solid ${t.bg}` }}>{x}</a></Magnetic>)}</div>; } },
    { id: 3, zh: "3D 傾斜卡片", en: "3D tilt cards", fits: "作品、產品、專案", C: () => { const t = useTheme(); return <div className="grid grid-cols-3 gap-6 p-10" style={{ background: t.light }}>{t.photos.slice(0, 3).map((p) => <Tilt key={p}><img src={p} alt="" className="aspect-[4/5] w-full object-cover shadow-xl" /></Tilt>)}</div>; } },
    { id: 4, zh: "多層景深視差", en: "Layered parallax", fits: "Hero 或作品展示", C: Layers },
    { id: 5, zh: "滑鼠聚光看見照片", en: "Spotlight reveal", fits: "前後對比、裝修、美容", C: SpotReveal },
  ],
};
export const SC: Group = {
  code: "SC", zh: "捲動動畫", en: "Scroll animations", note: "在框裡往下捲。同一頁不要每區都用同一種。",
  parts: [
    { id: 1, zh: "依序淡入上移", en: "Stagger fade-up", fits: "全部（低調款）", frame: "scroll", C: () => { const t = useTheme(); return <Spacer><FadeUp><H color={t.bg}>Our services</H>{SERVICES.slice(0, 3).map((s) => <p key={s.t} className="mt-4 text-lg" style={{ color: t.bg }}>{s.t} — {s.d}</p>)}</FadeUp></Spacer>; } },
    { id: 2, zh: "遮罩逐行升起", en: "Masked lines", fits: "大標題、宣言", frame: "scroll", C: () => <Spacer><MaskLines lines={["Built to last.", "Planned around", "the people inside."]} /></Spacer> },
    { id: 3, zh: "數字跳動", en: "Count up", fits: "有實績數字的公司", frame: "scroll", C: () => { const t = useTheme(); return <Spacer><div className="grid grid-cols-2 gap-8 md:grid-cols-4">{STATS.map((s) => <div key={s.l}><div style={{ fontFamily: t.display, fontSize: 54, color: t.bg }}><CountUp n={s.n} suffix={s.s} /></div><p style={{ color: t.bg }}>{s.l}</p></div>)}</div></Spacer>; } },
    { id: 4, zh: "固定住、橫向捲動", en: "Pinned horizontal", fits: "作品集、專案", frame: "scroll", C: HorizontalPin },
    { id: 5, zh: "文字捲動、照片固定換圖", en: "Sticky image swap", fits: "服務介紹", frame: "scroll", C: StickySwap },
    { id: 6, zh: "照片從中間展開", en: "Clip reveal", fits: "大照片", frame: "scroll", C: ClipReveal },
  ],
};
