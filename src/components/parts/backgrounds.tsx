// SB — Section backgrounds, TR — Section transitions
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DEMO_MARK, H, MarkShape, SERVICES, gsap, markUrl, reduced, useGsap, useScrollRoot, useTheme } from "./kit";
import type { Group } from "./types";

const Copy = ({ dark = false, title = "Every building has a history." }: { dark?: boolean; title?: string }) => {
  const t = useTheme();
  return (
    <div className="relative mx-auto max-w-[1100px] px-6 py-24">
      <H className="max-w-[760px]" color={dark ? t.ink : t.bg}>{title}</H>
      <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed" style={{ color: dark ? t.ink : t.bg, opacity: t.quiet, fontFamily: t.body }}>
        Full-service restoration for occupied buildings, delivered on budget and on schedule by our own crews.
      </p>
    </div>
  );
};

/* ---------- SB ---------- */
export function LogoPattern({ dark = false, size = 90, opacity = 0.06 }: { dark?: boolean; size?: number; opacity?: number }) {
  const t = useTheme();
  const m = markUrl(t.markPath);
  return <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: dark ? t.accent : t.bg, opacity, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: `${size}px`, maskSize: `${size}px`, WebkitMaskRepeat: "repeat", maskRepeat: "repeat" }} />;
}

export function GiantMarkBg({ side = "right", dark = true }: { side?: "left" | "right"; dark?: boolean }) {
  const t = useTheme();
  return <MarkShape color={dark ? t.accent : t.bg} className={`pointer-events-none absolute top-1/2 h-[140%] w-[70%] -translate-y-1/2 ${side === "right" ? "-right-[18%]" : "-left-[18%]"}`} style={{ opacity: 0.08 }} />;
}

export function ParallaxBg({ src, children, strength = 18 }: { src: string; children?: ReactNode; strength?: number }) {
  const ref = useGsap((scroller, el) => {
    if (reduced()) return;
    gsap.fromTo(el.querySelector("img"), { yPercent: -strength }, { yPercent: strength, ease: "none", scrollTrigger: { trigger: el, scroller, start: "top bottom", end: "bottom top", scrub: true } });
  });
  return (
    <div ref={ref} className="relative overflow-hidden">
      <img src={src} alt="" className="absolute inset-x-0 -top-[20%] h-[140%] w-full object-cover" />
      {children}
    </div>
  );
}

/** One continuous line drawn through several stacked sections (pass the sections as children). */
export function ConnectedLine({ children, width = 8 }: { children: ReactNode; width?: number }) {
  const t = useTheme();
  const svg = useRef<SVGSVGElement>(null);
  const root = useScrollRoot();
  const [size, setSize] = useState({ w: 1200, h: 1200 });
  useEffect(() => {
    const host = svg.current!.parentElement!;
    const ro = new ResizeObserver(() => setSize({ w: host.clientWidth, h: host.clientHeight }));
    ro.observe(host);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const s = svg.current!; const host = s.parentElement!;
    const paths = [...s.querySelectorAll<SVGPathElement>("path")];
    const set = () => {
      const r = host.getBoundingClientRect(); const vh = root ? root.getBoundingClientRect().bottom : window.innerHeight;
      const p = reduced() ? 1 : Math.min(1, Math.max(0, (vh * 0.9 - r.top) / r.height));
      paths.forEach((el) => { const l = el.getTotalLength(); el.style.strokeDasharray = `${l}`; el.style.strokeDashoffset = `${l * (1 - p)}`; });
    };
    const tgt: HTMLElement | Window = root ?? window;
    tgt.addEventListener("scroll", set, { passive: true }); set();
    return () => tgt.removeEventListener("scroll", set);
  }, [root, size]);
  const { w, h } = size;
  const pts = (o: number) => `M ${w * 0.96 + o} 0 L ${w * 0.6 + o} ${h * 0.3} L ${w * 0.92 + o} ${h * 0.55} L ${w * 0.08 + o} ${h * 0.8} L ${w * 0.45 + o} ${h}`;
  return (
    <div className="relative">
      {children}
      <svg ref={svg} aria-hidden viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-10 h-full w-full">
        <path d={pts(0)} fill="none" stroke={t.accent} strokeWidth={width} strokeLinejoin="miter" />
        <path d={pts(14)} fill="none" stroke={t.accent} strokeWidth={1.5} opacity={0.6} />
      </svg>
    </div>
  );
}

export function GridBg({ color, cell = 48, opacity = 0.14 }: { color?: string; cell?: number; opacity?: number }) {
  const t = useTheme();
  const c = color ?? t.accent;
  return <div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity, backgroundImage: `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`, backgroundSize: `${cell}px ${cell}px, ${cell}px ${cell}px, ${cell * 4}px ${cell * 4}px` }} />;
}

export function BrandLines({ angle = -32, gap = 28 }: { angle?: number; gap?: number }) {
  const t = useTheme();
  return <div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: 0.1, backgroundImage: `repeating-linear-gradient(${angle}deg, ${t.accent} 0 2px, transparent 2px ${gap}px)`, WebkitMaskImage: "linear-gradient(90deg, transparent 30%, #000)", maskImage: "linear-gradient(90deg, transparent 30%, #000)" }} />;
}

export function Contours() {
  const t = useTheme();
  const rings = Array.from({ length: 14 }, (_, i) => i);
  return (
    <svg aria-hidden viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity: 0.25 }}>
      {rings.map((i) => (
        <path key={i} fill="none" stroke={t.accent} strokeWidth="1" d={`M ${560 - i * 26} 200 C ${560 - i * 26} ${120 - i * 14}, ${680 + i * 18} ${90 - i * 16}, ${700 + i * 22} ${190} S ${600 + i * 10} ${330 + i * 14}, ${560 - i * 26} 200`} />
      ))}
    </svg>
  );
}

export function Spotlight() {
  const t = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!; const host = el.parentElement!;
    const move = (e: PointerEvent) => { const r = host.getBoundingClientRect(); el.style.setProperty("--x", `${e.clientX - r.left}px`); el.style.setProperty("--y", `${e.clientY - r.top}px`); };
    host.addEventListener("pointermove", move);
    return () => host.removeEventListener("pointermove", move);
  }, []);
  return (
    <>
      <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(420px circle at var(--x,70%) var(--y,40%), ${t.accent}26, transparent 70%)` }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")" }} />
    </>
  );
}

const Box = ({ dark, children }: { dark?: boolean; children: ReactNode }) => {
  const t = useTheme();
  return <section className="relative overflow-hidden" style={{ background: dark ? t.bg : t.light }}>{children}</section>;
};

/* ---------- TR: transition shapes placed at the bottom of a section ---------- */
export function EdgeShape({ kind, fill, flip = false }: { kind: "slant" | "wave" | "torn" | "arc" | "step"; fill: string; flip?: boolean }) {
  const d = {
    slant: "M0 100 L100 0 L100 100 Z",
    wave: "M0 60 C 20 20, 35 20, 50 55 S 80 95, 100 45 L100 100 L0 100 Z",
    torn: "M0 70 L6 52 L11 66 L18 40 L24 62 L31 48 L37 70 L44 45 L52 64 L58 38 L66 60 L72 46 L79 68 L86 42 L93 63 L100 50 L100 100 L0 100 Z",
    arc: "M0 100 Q 50 0 100 100 Z",
    step: "M0 100 L0 50 L30 50 L30 20 L70 20 L70 60 L100 60 L100 100 Z",
  }[kind];
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none absolute inset-x-0 bottom-[-1px] h-[60px] w-full md:h-[110px] ${flip ? "-scale-x-100" : ""}`}>
      <path d={d} fill={fill} />
    </svg>
  );
}

function Pair({ kind }: { kind: "slant" | "wave" | "torn" | "arc" | "step" }) {
  const t = useTheme();
  return (
    <>
      <section className="relative pb-24" style={{ background: t.bg }}><Copy dark /><EdgeShape kind={kind} fill={t.light} /></section>
      <section style={{ background: t.light }}><Copy title="Planned around residents." /></section>
    </>
  );
}

function PhotoOverlap() {
  const t = useTheme();
  return (
    <>
      <section className="relative pb-40" style={{ background: t.bg }}><Copy dark /></section>
      <section className="relative pb-16" style={{ background: t.light }}>
        <div className="mx-auto -mt-32 max-w-[1100px] px-6">
          <img src={t.photos[1]} alt="" className="aspect-[21/9] w-full object-cover shadow-2xl" />
        </div>
        <Copy title="The photo bridges both sections." />
      </section>
    </>
  );
}

export const SB: Group = {
  code: "SB", zh: "Section 背景", en: "Section backgrounds",
  note: "每個網站至少用一種，logo 元素至少出現兩個地方。",
  parts: [
    { id: 1, zh: "Logo 圖騰鋪底", en: "Logo pattern", fits: "全部行業", C: () => <Box><LogoPattern /><Copy /></Box> },
    { id: 2, zh: "超大 logo 浮水印", en: "Giant mark", fits: "全部行業，深色區塊", C: () => <Box dark><GiantMarkBg /><Copy dark /></Box> },
    { id: 3, zh: "真實照片 parallax", en: "Photo parallax", fits: "工程、餐廳、地產", frame: "scroll", C: () => { const t = useTheme(); return (<><div className="h-[40vh]" style={{ background: t.light }} /><ParallaxBg src={t.photos[0]}><div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${t.bg}f2, ${t.bg}d9 60%, ${t.bg}55)` }} /><Copy dark title="Occupied buildings stay open while we work." /></ParallaxBg><div className="h-[60vh]" style={{ background: t.light }} /></>); } },
    { id: 4, zh: "跨 section 連續線條", en: "Connected line across sections", fits: "工程、設計、科技（動感網站）", frame: "scroll", C: () => { const t = useTheme(); return (<><div className="h-[30vh]" style={{ background: t.light }} /><ConnectedLine><Box><Copy title="One line runs through the page…" /></Box><Box dark><Copy dark title="…across every section…" /></Box><Box><Copy title="…so it reads as one design." /></Box></ConnectedLine><div className="h-[40vh]" style={{ background: t.bg }} /></>); } },
    { id: 5, zh: "藍圖格線", en: "Blueprint grid", fits: "工程、建築、工業", C: () => <Box dark><GridBg /><Copy dark /></Box> },
    { id: 6, zh: "品牌斜線", en: "Brand lines", fits: "運動、汽車、工程", C: () => <Box dark><BrandLines /><Copy dark /></Box> },
    { id: 7, zh: "等高線", en: "Contour lines", fits: "地產、戶外、顧問", C: () => <Box dark><Contours /><Copy dark /></Box> },
    { id: 8, zh: "游標聚光 + 顆粒", en: "Cursor spotlight + grain", fits: "高級、律師、設計", C: () => <Box dark><Spotlight /><Copy dark /></Box> },
  ],
};

export const TR: Group = {
  code: "TR", zh: "Section 過場", en: "Section transitions",
  note: "兩個 section 交界的形狀，讓頁面不是一塊一塊的方格。",
  parts: [
    { id: 1, zh: "斜切", en: "Slant", fits: "工程、運動、科技", C: () => <Pair kind="slant" /> },
    { id: 2, zh: "波浪", en: "Wave", fits: "水電、泳池、親子、診所", C: () => <Pair kind="wave" /> },
    { id: 3, zh: "撕紙", en: "Torn paper", fits: "餐廳、手作、活動", C: () => <Pair kind="torn" /> },
    { id: 4, zh: "圓弧", en: "Arc", fits: "牙醫、美容、教育", C: () => <Pair kind="arc" /> },
    { id: 5, zh: "階梯", en: "Step", fits: "建築、工程", C: () => <Pair kind="step" /> },
    { id: 6, zh: "照片跨界", en: "Photo overlap", fits: "全部行業", C: PhotoOverlap },
  ],
};

export { DEMO_MARK, SERVICES };
