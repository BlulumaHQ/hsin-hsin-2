// HD header behaviour · LG logo animation · LD loaders · PX page transitions · MB mobile bars
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MarkShape, MarkStroke, Wordmark, gsap, reduced, stop, useScrollY, useTheme } from "./kit";
import type { Group } from "./types";

const NAV = ["Services", "Projects", "About", "Contact"];

const Filler = ({ hero = true }: { hero?: boolean }) => {
  const t = useTheme();
  return (
    <>
      {hero && <div className="relative h-[70vh] min-h-[420px]"><img src={t.photos[0]} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0" style={{ background: `${t.bg}88` }} /></div>}
      {[0, 1, 2].map((i) => <div key={i} className="h-[50vh]" style={{ background: i % 2 ? t.bg : t.light }} />)}
    </>
  );
};

const Cta = ({ small = false }: { small?: boolean }) => {
  const t = useTheme();
  return <a href="#" onClick={stop} className={`shrink-0 font-semibold no-underline ${small ? "px-4 py-2 text-xs" : "px-5 py-3 text-sm"}`} style={{ background: t.accent, color: t.onAccent, fontFamily: t.body }}>Get a quote</a>;
};

const Links = ({ color }: { color: string }) => {
  const t = useTheme();
  return <nav className="hidden gap-7 md:flex">{NAV.map((n) => <a key={n} href="#" onClick={stop} className="text-sm font-medium no-underline" style={{ color, fontFamily: t.body }}>{n}</a>)}</nav>;
};

/* ---------- HD ---------- */
function HdShrink() {
  const t = useTheme(); const { y } = useScrollY(); const s = y > 40;
  return (<><header className="fixed inset-x-0 top-0 z-50 transition-all duration-300" style={{ background: t.bg, padding: s ? "8px 0" : "22px 0", boxShadow: s ? "0 6px 24px #0003" : "none" }}><div className="mx-auto flex max-w-[1200px] items-center justify-between px-6"><div className="origin-left transition-transform duration-300" style={{ transform: `scale(${s ? 0.82 : 1})` }}><Wordmark /></div><Links color={t.ink} /><Cta small={s} /></div></header><div className="h-[96px]" style={{ background: t.bg }} /><Filler /></>);
}
function HdHide() {
  const t = useTheme(); const { y, dir } = useScrollY(); const hide = y > 120 && dir === 1;
  return (<><header className="fixed inset-x-0 top-0 z-50 transition-transform duration-300" style={{ background: t.light, transform: `translateY(${hide ? -100 : 0}%)` }}><div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4"><Wordmark light={false} /><Links color={t.bg} /><Cta /></div></header><div className="h-[76px]" /><Filler /></>);
}
function HdTransparent() {
  const t = useTheme(); const { y } = useScrollY(); const solid = y > 200;
  return (<><header className="fixed inset-x-0 top-0 z-50 transition-colors duration-300" style={{ background: solid ? t.light : `linear-gradient(180deg, ${t.bg}d9, ${t.bg}00)`, borderBottom: `1px solid ${solid ? t.bg + "18" : "#ffffff30"}` }}><div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-5"><Wordmark light={!solid} /><Links color={solid ? t.bg : "#fff"} /><Cta /></div></header><Filler /></>);
}
function HdTwoTier() {
  const t = useTheme(); const { y } = useScrollY(); const s = y > 40;
  return (<><header className="fixed inset-x-0 top-0 z-50"><div className="overflow-hidden transition-all duration-300" style={{ maxHeight: s ? 0 : 40, background: t.accent, color: t.onAccent }}><div className="mx-auto flex max-w-[1200px] justify-between px-6 py-2 text-xs font-semibold" style={{ fontFamily: t.body }}><span>Mon–Fri 7am–5pm · Emergency 24/7</span><span>416 555 0199</span></div></div><div style={{ background: t.bg }}><div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4"><Wordmark /><Links color={t.ink} /><Cta /></div></div></header><div className="h-[110px]" style={{ background: t.bg }} /><Filler /></>);
}
function HdCentred() {
  const t = useTheme(); const { y } = useScrollY(); const s = y > 40;
  return (<><header className="fixed inset-x-0 top-0 z-50 transition-all duration-300" style={{ background: t.light, padding: s ? "6px 0" : "18px 0" }}><div className="mx-auto grid max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center px-6"><nav className="hidden gap-6 md:flex">{NAV.slice(0, 2).map((n) => <a key={n} href="#" onClick={stop} className="text-sm no-underline" style={{ color: t.bg }}>{n}</a>)}</nav><Wordmark light={false} /><nav className="hidden justify-end gap-6 md:flex">{NAV.slice(2).map((n) => <a key={n} href="#" onClick={stop} className="text-sm no-underline" style={{ color: t.bg }}>{n}</a>)}</nav></div></header><div className="h-[80px]" /><Filler /></>);
}

/* ---------- LG: header logo animations ---------- */
export function LogoAnim({ variant, replay = 0, light = true }: { variant: number; replay?: number; light?: boolean }) {
  const t = useTheme();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!; if (reduced()) return;
    const mark = el.querySelector("[data-mark]"); const word = el.querySelectorAll("[data-w]"); const draw = el.querySelector<SVGPathElement>("[data-draw]");
    const ctx = gsap.context(() => {
      if (variant === 1 && draw) { const l = draw.getTotalLength(); gsap.timeline().fromTo(draw, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }).fromTo(mark, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, "-=0.3").fromTo(word, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, stagger: 0.03, duration: 0.4 }, "-=0.2"); }
      if (variant === 2) gsap.timeline().fromTo(mark, { rotate: -180, scale: 0, autoAlpha: 0 }, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(1.6)" }).fromTo(el.querySelector("[data-word]"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: "power3.out" }, "-=0.3");
      if (variant === 3) gsap.fromTo(el.querySelector("[data-sweep]"), { xPercent: -120 }, { xPercent: 220, duration: 1.4, ease: "power2.inOut", repeat: -1, repeatDelay: 4 });
      if (variant === 4) gsap.fromTo(word, { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.04, duration: 0.6, ease: "expo.out" });
      if (variant === 5) gsap.to(mark, { rotateY: 360, duration: 1.2, ease: "power2.inOut", repeat: -1, repeatDelay: 3.5 });
    }, el);
    return () => ctx.revert();
  }, [variant, replay]);
  const name = t.short.split("");
  return (
    <span ref={ref} className="relative inline-flex items-center gap-3 overflow-hidden" style={{ perspective: 400 }}>
      <span className="relative h-11 w-11 shrink-0">
        {variant === 1 && <MarkStroke className="absolute inset-0 h-full w-full" />}
        <span data-mark className="absolute inset-0"><MarkShape className="h-full w-full" /></span>
      </span>
      <span data-word className="overflow-hidden text-[22px] leading-none" style={{ fontFamily: t.display, color: light ? t.ink : t.bg }}>
        {name.map((c, i) => <span key={i} data-w className="inline-block">{c}</span>)}
      </span>
      {variant === 3 && <span data-sweep aria-hidden className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12" style={{ background: "linear-gradient(90deg, transparent, #ffffff80, transparent)" }} />}
    </span>
  );
}
const LogoDemo = (v: number) => ({ replay = 0 }: { replay?: number }) => { const t = useTheme(); return <div className="grid h-full min-h-[220px] place-items-center" style={{ background: t.bg }}><LogoAnim variant={v} replay={replay} /></div>; };

/* ---------- LD: loaders (shown once per session on real sites) ---------- */
export function Loader({ variant, replay = 0, contained = false }: { variant: number; replay?: number; contained?: boolean }) {
  const t = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current!; el.style.display = "";
    if (reduced()) { el.style.display = "none"; return; }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => { el.style.display = "none"; } });
      const inner = el.querySelector("[data-inner]");
      if (variant === 1) tl.fromTo("[data-m]", { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: "expo.out" }).fromTo("[data-bar]", { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, "-=0.2").to(inner, { autoAlpha: 0, duration: 0.25 }).to(el, { yPercent: -100, duration: 0.8, ease: "expo.inOut" });
      if (variant === 2) tl.fromTo("[data-line]", { scaleX: 0 }, { scaleX: 1, stagger: 0.07, duration: 0.5 }).fromTo("[data-m]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, "-=0.3").to(inner, { autoAlpha: 0, duration: 0.2 }, "+=0.2").to("[data-half]", { yPercent: (i: number) => (i ? 100 : -100), duration: 0.75, ease: "expo.inOut" });
      if (variant === 3) { const o = { v: 0 }; tl.to(o, { v: 100, duration: 1.6, ease: "power2.inOut", onUpdate: () => setN(Math.round(o.v)) }).to(el, { clipPath: "circle(0% at 50% 50%)", duration: 0.8, ease: "expo.inOut" }); }
      if (variant === 4) { const p = el.querySelector<SVGPathElement>("[data-draw]")!; const l = p.getTotalLength(); tl.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }).fromTo("[data-m]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }).to(el, { autoAlpha: 0, duration: 0.6 }, "+=0.2"); }
      if (variant === 5) tl.fromTo("[data-ch]", { yPercent: 120 }, { yPercent: 0, stagger: 0.05, duration: 0.6, ease: "expo.out" }).to("[data-ch]", { yPercent: -120, stagger: 0.03, duration: 0.45, ease: "expo.in" }, "+=0.4").to("[data-col]", { scaleY: 0, transformOrigin: "top", stagger: 0.06, duration: 0.6, ease: "expo.inOut" }, "-=0.1");
    }, el);
    return () => ctx.revert();
  }, [variant, replay]);
  const pos = contained ? "absolute" : "fixed";
  const twoHalves = variant === 2;
  return (
    <div ref={ref} aria-hidden className={`${pos} inset-0 z-[100] grid place-items-center`} style={{ background: variant === 2 || variant === 5 ? "transparent" : t.bg }}>
      {twoHalves && [0, 1].map((i) => <div key={i} data-half className={`absolute inset-x-0 ${i ? "bottom-0" : "top-0"} h-1/2`} style={{ background: t.bg }} />)}
      {variant === 5 && <div className="absolute inset-0 flex">{[0, 1, 2, 3, 4].map((i) => <div key={i} data-col className="h-full flex-1" style={{ background: t.bg }} />)}</div>}
      <div data-inner className="relative flex flex-col items-center gap-5">
        {variant === 1 && <><MarkShape className="h-20 w-20" /><span data-bar className="h-[2px] w-40 origin-left" style={{ background: t.accent }} /></>}
        {variant === 2 && <><div className="absolute -inset-x-40 inset-y-0 flex flex-col justify-between">{[0, 1, 2, 3].map((i) => <span key={i} data-line className="h-px w-full origin-left" style={{ background: t.accent, opacity: 0.4 }} />)}</div><MarkShape className="h-20 w-20" /></>}
        {variant === 3 && <span className="text-[min(22vw,180px)] leading-none" style={{ fontFamily: t.display, color: t.onDark }}>{n}</span>}
        {variant === 4 && <span className="relative h-24 w-24"><MarkStroke className="absolute inset-0 h-full w-full" /><span data-m className="absolute inset-0"><MarkShape className="h-full w-full" /></span></span>}
        {variant === 5 && <span className="flex overflow-hidden text-[clamp(34px,7vw,80px)] leading-none" style={{ fontFamily: t.display, color: t.onDark }}>{t.short.split("").map((c, i) => <span key={i} data-ch className="inline-block">{c}</span>)}</span>}
      </div>
    </div>
  );
}
const LoaderDemo = (v: number) => ({ replay = 0 }: { replay?: number }) => { const t = useTheme(); return <div className="relative h-full min-h-[340px]" style={{ background: t.light }}><div className="grid h-full place-items-center"><span style={{ fontFamily: t.display, color: t.bg, fontSize: 28 }}>Page content</span></div><Loader variant={v} replay={replay} contained /></div>; };

/* ---------- PX: page transitions (wrap router navigation on real sites) ---------- */
export function PageTransition({ variant, replay = 0 }: { variant: number; replay?: number }) {
  const t = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!replay || reduced()) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      if (variant === 1) tl.fromTo("[data-c]", { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: "expo.in" }).to("[data-c]", { yPercent: -100, duration: 0.6, ease: "expo.out" }, "+=0.15");
      if (variant === 2) tl.fromTo("[data-page]", { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -20, duration: 0.3 }).fromTo("[data-page]", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out" });
      if (variant === 3) tl.fromTo("[data-c]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }).fromTo("[data-lm]", { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(2)" }).to("[data-c]", { autoAlpha: 0, duration: 0.4 }, "+=0.2");
      if (variant === 4) tl.fromTo("[data-col]", { scaleY: 0, transformOrigin: "bottom" }, { scaleY: 1, stagger: 0.05, duration: 0.45, ease: "expo.in" }).to("[data-col]", { scaleY: 0, transformOrigin: "top", stagger: 0.05, duration: 0.5, ease: "expo.out" });
    }, el);
    return () => ctx.revert();
  }, [variant, replay]);
  return (
    <div ref={ref} className="relative h-full min-h-[320px] overflow-hidden" style={{ background: t.light }}>
      <div data-page className="grid h-full min-h-[320px] place-items-center"><span style={{ fontFamily: t.display, color: t.bg, fontSize: 30 }}>{replay % 2 ? "Projects" : "Services"}</span></div>
      {(variant === 1 || variant === 3) && <div data-c className="absolute inset-0 grid place-items-center" style={{ background: t.bg, transform: variant === 1 ? "translateY(100%)" : undefined, opacity: variant === 3 ? 0 : 1 }}>{variant === 3 && <span data-lm><MarkShape className="h-16 w-16" /></span>}</div>}
      {variant === 4 && <div className="pointer-events-none absolute inset-0 flex">{[0, 1, 2, 3, 4].map((i) => <div key={i} data-col className="h-full flex-1" style={{ background: i % 2 ? t.accent : t.bg, transform: "scaleY(0)" }} />)}</div>}
    </div>
  );
}

/* ---------- MB: mobile sticky bars ---------- */
const Phone = ({ children }: { children: ReactNode }) => {
  const t = useTheme();
  return <div className="relative mx-auto h-[560px] w-[300px] overflow-hidden rounded-[34px] border-[6px] border-black" style={{ transform: "translateZ(0)", background: t.light }}><div className="h-full overflow-y-auto"><img src={t.photos[2]} alt="" className="h-[260px] w-full object-cover" /><div className="space-y-3 p-5">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-16 rounded" style={{ background: `${t.bg}12` }} />)}</div></div>{children}</div>;
};
function MbBar() { const t = useTheme(); return <Phone><div className="absolute inset-x-0 bottom-0 grid grid-cols-2" style={{ fontFamily: t.body }}><a href="#" onClick={stop} className="py-4 text-center text-sm font-bold no-underline" style={{ background: t.bg, color: t.ink }}>Call now</a><a href="#" onClick={stop} className="py-4 text-center text-sm font-bold no-underline" style={{ background: t.accent, color: t.onAccent }}>Book a visit</a></div></Phone>; }
function MbFab() {
  const t = useTheme(); const [open, setOpen] = useState(false);
  return <Phone><div className="absolute bottom-5 right-5 flex flex-col items-end gap-2">{open && ["Call", "Text", "Email"].map((x) => <a key={x} href="#" onClick={stop} className="rounded-full px-4 py-2 text-sm font-semibold no-underline shadow-lg" style={{ background: t.light, color: t.bg }}>{x}</a>)}<button type="button" onClick={() => setOpen(!open)} className="grid h-14 w-14 place-items-center rounded-full text-2xl shadow-xl transition-transform" style={{ background: t.accent, color: t.onAccent, transform: `rotate(${open ? 45 : 0}deg)` }} aria-label="Contact options">+</button></div></Phone>;
}
function MbTabs() { const t = useTheme(); return <Phone><nav className="absolute inset-x-0 bottom-0 grid grid-cols-4 border-t py-2" style={{ background: t.bg, borderColor: `${t.ink}20` }}>{["Home", "Services", "Work", "Contact"].map((x, i) => <a key={x} href="#" onClick={stop} className="flex flex-col items-center gap-1 text-xs no-underline" style={{ color: i === 0 ? t.onDark : t.ink }}><span className="h-5 w-5 rounded-sm" style={{ border: `1.5px solid currentColor` }} />{x}</a>)}</nav></Phone>; }
function MbTopCall() {
  const t = useTheme(); const ref = useRef<HTMLDivElement>(null); const [show, setShow] = useState(false);
  useEffect(() => { const sc = ref.current!.parentElement!.querySelector(".overflow-y-auto")!; const f = () => setShow(sc.scrollTop > 200); sc.addEventListener("scroll", f); return () => sc.removeEventListener("scroll", f); }, []);
  return <Phone><div ref={ref} className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full py-2 pl-5 pr-2 shadow-xl transition-transform duration-300" style={{ background: t.bg, color: t.ink, transform: `translateY(${show ? 0 : 140}%)` }}><span className="text-xs">Free site assessment</span><a href="#" onClick={stop} className="rounded-full px-4 py-2 text-xs font-bold no-underline" style={{ background: t.accent, color: t.onAccent }}>Call</a></div></Phone>;
}

export const HD: Group = {
  code: "HD", zh: "Header 行為", en: "Header behaviour", note: "在框裡往下捲動看效果。",
  parts: [
    { id: 1, zh: "往下捲縮小", en: "Shrink on scroll", fits: "全部行業", frame: "scroll", C: HdShrink },
    { id: 2, zh: "往下藏、往上出現", en: "Hide down / show up", fits: "內容多的網站", frame: "scroll", C: HdHide },
    { id: 3, zh: "透明疊在 hero 上，捲動變實色", en: "Transparent to solid", fits: "照片 hero 的網站", frame: "scroll", C: HdTransparent },
    { id: 4, zh: "兩層：資訊列 + 主選單", en: "Two-tier", fits: "工程、診所（要放電話/時間）", frame: "scroll", C: HdTwoTier },
    { id: 5, zh: "Logo 置中、選單分兩邊", en: "Centred logo", fits: "餐廳、美容、精品", frame: "scroll", C: HdCentred },
  ],
};
export const LG: Group = {
  code: "LG", zh: "Logo 動畫", en: "Header logo animation", note: "客戶要像 GIF 一樣一直動的選 LG03 或 LG05（循環）。",
  parts: [
    { id: 1, zh: "線條描繪出 logo", en: "Stroke draw", fits: "設計、建築、精品", frame: "replay", C: LogoDemo(1) },
    { id: 2, zh: "圖形旋轉進場 + 字擦出", en: "Spin in + wipe", fits: "科技、運動", frame: "replay", C: LogoDemo(2) },
    { id: 3, zh: "光掃過（循環）", en: "Light sweep loop", fits: "工程、汽車、金屬感品牌", frame: "replay", C: LogoDemo(3) },
    { id: 4, zh: "字母逐一彈出", en: "Letter stagger", fits: "餐廳、活動、親子", frame: "replay", C: LogoDemo(4) },
    { id: 5, zh: "圖形 3D 翻轉（循環）", en: "3D flip loop", fits: "硬幣/徽章型 logo", frame: "replay", C: LogoDemo(5) },
  ],
};
export const LD: Group = {
  code: "LD", zh: "Loading 動畫", en: "Loaders", note: "每次瀏覽只出現一次，2 秒內結束。",
  parts: [
    { id: 1, zh: "布幕往上拉", en: "Curtain up", fits: "全部行業", frame: "replay", C: LoaderDemo(1) },
    { id: 2, zh: "藍圖線 + 上下拆開", en: "Blueprint split", fits: "工程、建築", frame: "replay", C: LoaderDemo(2) },
    { id: 3, zh: "數字 0–100 + 圓形收合", en: "Counter + iris", fits: "科技、創意", frame: "replay", C: LoaderDemo(3) },
    { id: 4, zh: "Logo 描線", en: "Mark draw", fits: "精品、設計", frame: "replay", C: LoaderDemo(4) },
    { id: 5, zh: "品牌名逐字 + 直條掀開", en: "Letters + columns", fits: "時尚、餐廳、活動", frame: "replay", C: LoaderDemo(5) },
  ],
};
export const PX: Group = {
  code: "PX", zh: "換頁動畫", en: "Page transitions", note: "點換頁時的過場；按 Replay 模擬換頁。",
  parts: [
    { id: 1, zh: "布幕掃過", en: "Curtain wipe", fits: "全部行業", frame: "replay", C: ({ replay }) => <PageTransition variant={1} replay={replay} /> },
    { id: 2, zh: "淡出淡入上移", en: "Fade slide", fits: "診所、專業服務（低調）", frame: "replay", C: ({ replay }) => <PageTransition variant={2} replay={replay} /> },
    { id: 3, zh: "Logo 閃現", en: "Logo flash", fits: "品牌感強的網站", frame: "replay", C: ({ replay }) => <PageTransition variant={3} replay={replay} /> },
    { id: 4, zh: "直條掀開", en: "Columns", fits: "創意、時尚、活動", frame: "replay", C: ({ replay }) => <PageTransition variant={4} replay={replay} /> },
  ],
};
export const MB: Group = {
  code: "MB", zh: "手機固定列", en: "Mobile sticky bars", note: "只在手機出現；手機轉換率最有感的零件。",
  parts: [
    { id: 1, zh: "底部 打電話 + 預約", en: "Call + book bar", fits: "工程、診所、美容", frame: "mobile", C: MbBar },
    { id: 2, zh: "浮動按鈕展開", en: "Floating action button", fits: "餐廳、零售", frame: "mobile", C: MbFab },
    { id: 3, zh: "底部分頁列", en: "Bottom tabs", fits: "內容多、像 app 的網站", frame: "mobile", C: MbTabs },
    { id: 4, zh: "捲動後浮出的膠囊列", en: "Pill on scroll", fits: "高級感網站（不搶畫面）", frame: "mobile", C: MbTopCall },
  ],
};
