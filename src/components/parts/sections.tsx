// CS content sections · SP social proof · CT calls to action
import { useEffect, useState } from "react";
import { CLIENTS, Eyebrow, H, MarkShape, QUOTES, SERVICES, STATS, STEPS, gsap, reduced, stop, useTheme } from "./kit";
import { CountUp, Magnetic, Tilt } from "./motion";
import { GiantMarkBg, LogoPattern, ParallaxBg } from "./backgrounds";
import type { Group } from "./types";

const Wrap = ({ dark = false, children, pad = "py-20" }: { dark?: boolean; children: React.ReactNode; pad?: string }) => {
  const t = useTheme();
  return <section className={`relative overflow-hidden ${pad}`} style={{ background: dark ? t.bg : t.light, color: dark ? t.ink : t.bg, fontFamily: t.body }}><div className="relative mx-auto max-w-[1200px] px-6">{children}</div></section>;
};
const Head = ({ h, dark = false }: { h: string; dark?: boolean }) => { const t = useTheme(); return <H className="max-w-[720px]" color={dark ? t.ink : t.bg}>{h}</H>; };

/* ---------- CS ---------- */
function Bento() {
  const t = useTheme();
  return (
    <Wrap>
      <Head h="Every part of the building." />
      <div className="mt-10 grid auto-rows-[minmax(180px,auto)] grid-cols-2 gap-3 md:grid-cols-4">
        {SERVICES.map((s, i) => {
          const big = i === 0, wide = i === 3;
          return (
            <a key={s.t} href="#" onClick={stop} className={`group relative overflow-hidden p-5 no-underline ${big ? "col-span-2 row-span-2" : wide ? "col-span-2" : ""}`} style={{ background: i % 3 === 1 ? t.bg : `${t.bg}0d`, color: i % 3 === 1 ? t.ink : t.bg }}>
              {(big || wide) && <img src={t.photos[i % t.photos.length]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105" />}
              {(big || wide) && <div className="absolute inset-0" style={{ background: `linear-gradient(0deg, ${t.bg}f2, ${t.bg}d9 130px, ${t.bg}1a 250px)` }} />}
              <div className="relative flex h-full flex-col justify-end" style={{ color: big || wide ? t.ink : undefined }}>
                <h3 className="m-0 text-xl" style={{ fontFamily: t.display }}>{s.t}</h3>
                <p className="mb-0 mt-1 text-base">{s.d}</p>
              </div>
            </a>
          );
        })}
      </div>
    </Wrap>
  );
}
function Zigzag() {
  const t = useTheme();
  return (
    <Wrap>
      <Head h="Restoration, start to finish." />
      <div className="mt-12 space-y-16">
        {SERVICES.slice(0, 3).map((s, i) => (
          <div key={s.t} className={`grid items-center gap-10 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <img src={t.photos[i]} alt="" className="aspect-[4/3] w-full object-cover" />
            <div><span style={{ fontFamily: t.display, color: t.onLight, fontSize: 64, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</span><h3 className="mt-3 text-3xl" style={{ fontFamily: t.display }}>{s.t}</h3><p className="mt-3 max-w-md opacity-(--quiet)">{s.d}</p></div>
          </div>
        ))}
      </div>
    </Wrap>
  );
}
function StickyList() {
  const t = useTheme();
  return (
    <Wrap dark>
      <GiantMarkBg side="left" />
      <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
        <div className="md:sticky md:top-10 md:self-start"><Head dark h="From the parkade up." /></div>
        <div>{SERVICES.map((s) => <div key={s.t} className="flex gap-4 border-t py-6" style={{ borderColor: `${t.ink}22` }}><MarkShape className="mt-1 h-5 w-5 shrink-0" /><div><h3 className="m-0 text-2xl" style={{ fontFamily: t.display }}>{s.t}</h3><p className="mt-2 opacity-(--quiet)">{s.d}</p></div></div>)}</div>
      </div>
    </Wrap>
  );
}
function BigNumbers() {
  const t = useTheme();
  return (
    <Wrap>
      <Head h="Four steps, no surprises." />
      <ol className="mt-10 list-none p-0">
        {STEPS.map(([a, b], i) => (
          <li key={a} className="grid grid-cols-[90px_1fr] items-baseline gap-6 border-b py-6 md:grid-cols-[160px_1fr_1fr]" style={{ borderColor: `${t.bg}25` }}>
            <span style={{ fontFamily: t.display, fontSize: "clamp(48px,7vw,110px)", lineHeight: 0.9, color: "transparent", WebkitTextStroke: `1.5px ${t.bg}` }}>{i + 1}</span>
            <h3 className="m-0 text-3xl" style={{ fontFamily: t.display }}>{a}</h3>
            <p className="m-0 opacity-(--quiet) max-md:col-start-2">{b}</p>
          </li>
        ))}
      </ol>
    </Wrap>
  );
}
function HoverIndex() {
  const t = useTheme(); const [cur, setCur] = useState(0);
  return (
    <Wrap>
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
        <ol className="m-0 list-none border-t-2 p-0" style={{ borderColor: t.bg }}>
          {SERVICES.map((s, i) => <li key={s.t}><a href="#" onClick={stop} onMouseEnter={() => setCur(i)} onFocus={() => setCur(i)} className="flex items-center justify-between border-b py-4 text-xl no-underline transition-all" style={{ borderColor: `${t.bg}22`, background: cur === i ? t.bg : "transparent", color: cur === i ? t.ink : t.bg, paddingInline: cur === i ? 16 : 0, fontFamily: t.display }}>{s.t}<span style={{ color: cur === i ? t.onDark : t.onLight }}>{String(i + 1).padStart(2, "0")}</span></a></li>)}
        </ol>
        <div className="relative hidden aspect-[4/5] overflow-hidden md:block">{SERVICES.map((s, i) => <img key={s.t} src={t.photos[i % t.photos.length]} alt="" className="absolute inset-0 h-full w-full object-cover transition-all duration-700" style={{ opacity: cur === i ? 1 : 0, transform: `scale(${cur === i ? 1 : 1.1})` }} />)}</div>
      </div>
    </Wrap>
  );
}
function AccordionImg() {
  const t = useTheme(); const [open, setOpen] = useState(0);
  return (
    <Wrap dark>
      <div className="grid gap-10 md:grid-cols-2">
        <img src={t.photos[open % t.photos.length]} alt="" className="aspect-square w-full object-cover" />
        <div><Head dark h="What can we fix?" />
          <div className="mt-8">{SERVICES.slice(0, 5).map((s, i) => <div key={s.t} className="border-b" style={{ borderColor: `${t.ink}22` }}><button type="button" onClick={() => setOpen(i)} className="flex w-full items-center justify-between py-4 text-left text-xl" style={{ fontFamily: t.display, color: t.ink }}>{s.t}<span style={{ color: t.onDark }}>{open === i ? "–" : "+"}</span></button><div className="grid transition-all duration-500" style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}><p className="m-0 overflow-hidden pb-0 opacity-(--quiet)" style={{ paddingBottom: open === i ? 16 : 0 }}>{s.d}</p></div></div>)}</div>
        </div>
      </div>
    </Wrap>
  );
}
function Tabs() {
  const t = useTheme(); const [cur, setCur] = useState(0);
  const groups = [["Residential", SERVICES.slice(0, 3)], ["Commercial", SERVICES.slice(2, 5)], ["Heritage", SERVICES.slice(3, 6)]] as const;
  return (
    <Wrap>
      <Head h="Pick your building type." />
      <div className="mt-8 flex gap-2">{groups.map(([g], i) => <button key={g} type="button" onClick={() => setCur(i)} className="px-5 py-2.5 text-sm font-semibold" style={{ background: cur === i ? t.bg : "transparent", color: cur === i ? t.ink : t.bg, border: `1.5px solid ${t.bg}` }}>{g}</button>)}</div>
      <div className="mt-8 grid gap-5 md:grid-cols-3">{groups[cur][1].map((s, i) => <div key={s.t + cur}><img src={t.photos[(i + cur * 2) % t.photos.length]} alt="" className="aspect-[4/3] w-full object-cover" /><h3 className="mt-4 text-xl" style={{ fontFamily: t.display }}>{s.t}</h3><p className="mt-1 opacity-(--quiet)">{s.d}</p></div>)}</div>
    </Wrap>
  );
}
function CardStack() {
  const t = useTheme();
  return (
    <Wrap dark pad="py-24">
      <Head dark h="Work stacked in layers." />
      <div className="relative mt-12 h-[420px]">
        {t.photos.slice(0, 4).map((p, i) => <div key={p} className="absolute top-0 w-[46%] transition-transform duration-500 hover:z-10 hover:-translate-y-4" style={{ left: `${i * 18}%`, transform: `rotate(${(i - 1.5) * 4}deg)`, zIndex: i }}><Tilt><img src={p} alt="" className="aspect-[4/5] w-full object-cover shadow-2xl" style={{ border: `6px solid ${t.light}` }} /></Tilt></div>)}
      </div>
    </Wrap>
  );
}

/* ---------- SP ---------- */
export function LogoMarquee({ dark = false }: { dark?: boolean }) {
  const t = useTheme();
  const row = [...CLIENTS, ...CLIENTS];
  return (
    <section className="overflow-hidden border-y py-8" style={{ background: dark ? t.bg : t.light, borderColor: `${dark ? t.ink : t.bg}20` }}>
      <div className="hf-marquee flex w-max gap-14">{row.map((c, i) => <span key={i} className="flex items-center gap-3 whitespace-nowrap text-2xl opacity-(--quiet)" style={{ fontFamily: t.display, color: dark ? t.ink : t.bg }}><MarkShape className="h-4 w-4" />{c}</span>)}</div>
    </section>
  );
}
function QuoteSlider() {
  const t = useTheme(); const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((v) => (v + 1) % QUOTES.length), 5000); return () => clearInterval(id); }, []);
  const q = QUOTES[i];
  return (
    <Wrap dark pad="py-24">
      <LogoPattern dark opacity={0.05} />
      <span aria-hidden style={{ fontFamily: t.display, fontSize: 160, lineHeight: 0.6, color: t.accent }}>“</span>
      <blockquote key={i} className="m-0 mt-2 max-w-[900px] animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ fontFamily: t.display, fontSize: "clamp(26px,3.4vw,46px)", lineHeight: 1.2 }}>{q.q}</blockquote>
      <p className="mt-6 opacity-(--quiet)">{q.n} · {q.c}</p>
      <div className="mt-8 flex gap-2">{QUOTES.map((_, k) => <button key={k} type="button" aria-label={`Quote ${k + 1}`} onClick={() => setI(k)} className="h-1 w-10" style={{ background: k === i ? t.accent : `${t.ink}40` }} />)}</div>
    </Wrap>
  );
}
function StatsBand() {
  const t = useTheme();
  return <section style={{ background: t.accent, color: t.onAccent, fontFamily: t.body }}><div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-px md:grid-cols-4">{STATS.map((s) => <div key={s.l} className="px-6 py-10"><div style={{ fontFamily: t.display, fontSize: "clamp(40px,5vw,68px)", lineHeight: 1 }}><CountUp n={s.n} suffix={s.s} /></div><p className="mt-2 text-sm font-semibold uppercase tracking-wider">{s.l}</p></div>)}</div></section>;
}
function ReviewWall() {
  const t = useTheme();
  const items = [...QUOTES, ...QUOTES].map((q, i) => ({ ...q, k: i }));
  return (
    <Wrap>
      <Head h="What property managers say." />
      <div className="mt-10 columns-1 gap-4 md:columns-3">{items.map((q) => <figure key={q.k} className="mb-4 break-inside-avoid p-6" style={{ background: q.k % 3 === 1 ? t.bg : "#fff", color: q.k % 3 === 1 ? t.ink : t.bg }}><div style={{ color: q.k % 3 === 1 ? t.onDark : t.onLight }} role="img" aria-label="5 stars">★★★★★</div><blockquote className="m-0 mt-3 text-base leading-relaxed">{q.q}{q.k % 2 ? " Highly recommended for any condo board." : ""}</blockquote><figcaption className="mt-4 text-sm opacity-(--quiet)">{q.n}, {q.c}</figcaption></figure>)}</div>
    </Wrap>
  );
}
function Awards() {
  const t = useTheme();
  return (
    <Wrap pad="py-14">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <p className="m-0 max-w-[260px] text-lg" style={{ fontFamily: t.display }}>Certified, insured and trusted by Ontario's building owners.</p>
        <div className="flex flex-wrap gap-4">{["COR certified", "WSIB clear", "BOMA member", "TCAA member", "$5M liability"].map((a) => <span key={a} className="flex items-center gap-2 border px-4 py-3 text-sm font-semibold" style={{ borderColor: `${t.bg}30` }}><MarkShape className="h-4 w-4" />{a}</span>)}</div>
      </div>
    </Wrap>
  );
}

/* ---------- CT ---------- */
const Btns = ({ dark = true }: { dark?: boolean }) => { const t = useTheme(); return <div className="mt-8 flex flex-wrap gap-3"><Magnetic><a href="#" onClick={stop} className="inline-block px-7 py-4 font-semibold no-underline" style={{ background: t.accent, color: t.onAccent }}>Request a site visit</a></Magnetic><Magnetic><a href="#" onClick={stop} className="inline-block border px-7 py-4 font-semibold no-underline" style={{ borderColor: dark ? t.ink : t.bg, color: dark ? t.ink : t.bg }}>416 555 0199</a></Magnetic></div>; };
function CtaPhoto() { const t = useTheme(); return <ParallaxBg src={t.photos[2]}><div className="absolute inset-0" style={{ background: `${t.bg}cc` }} /><div className="relative mx-auto max-w-[1200px] px-6 py-28" style={{ color: t.ink }}><H color={t.ink} className="max-w-[760px]">Planning repairs or a capital project?</H><Btns /></div></ParallaxBg>; }
function CtaSplit() { const t = useTheme(); return <section className="grid md:grid-cols-2" style={{ background: t.bg, color: t.ink }}><div className="px-8 py-20 md:px-14"><Eyebrow>Free assessment</Eyebrow><H className="mt-3" color={t.ink}>Tell us about your building.</H><Btns /></div><img src={t.photos[3]} alt="" className="h-full min-h-[300px] w-full object-cover" /></section>; }
function CtaFloat() { const t = useTheme(); return <section className="relative py-20"><img src={t.photos[0]} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="relative mx-auto max-w-[560px] p-10 shadow-2xl md:ml-[10%]" style={{ background: t.light, color: t.bg }}><MarkShape className="h-10 w-10" /><H className="mt-4" color={t.bg}>Ready when your building is.</H><Btns dark={false} /></div></section>; }
function CtaMarquee() { const t = useTheme(); const w = "Let's restore your building · "; return <section className="overflow-hidden py-16" style={{ background: t.accent, color: t.onAccent }}><a href="#" onClick={stop} className="block no-underline" style={{ color: t.onAccent }}><div className="hf-marquee flex w-max whitespace-nowrap" style={{ fontFamily: t.display, fontSize: "clamp(56px,9vw,140px)", lineHeight: 1 }}>{[0, 1, 2, 3].map((i) => <span key={i} className="pr-8">{w}</span>)}</div></a><div className="mt-6 text-center text-sm font-bold uppercase tracking-[0.25em]">Click anywhere to start →</div></section>; }
function CtaMinimal() { const t = useTheme(); return <Wrap pad="py-28"><div className="flex flex-col items-center text-center"><MarkShape className="h-12 w-12" /><H className="mt-6" color={t.bg}>Got a building that needs work?</H><span className="mt-6 h-px w-24" style={{ background: t.accent }} /><Btns dark={false} /></div></Wrap>; }

export const CS: Group = {
  code: "CS", zh: "內容區", en: "Content sections", note: "服務、流程、作品這些中間的內容。一頁裡不要重複同一款。",
  parts: [
    { id: 1, zh: "Bento 大小格", en: "Bento grid", fits: "服務多的公司", C: Bento },
    { id: 2, zh: "左右交錯", en: "Zigzag", fits: "全部行業", C: Zigzag },
    { id: 3, zh: "標題固定 + 清單", en: "Sticky title + list", fits: "工程、律師、會計", C: StickyList },
    { id: 4, zh: "超大數字步驟", en: "Big numbered steps", fits: "流程說明", C: BigNumbers },
    { id: 5, zh: "滑鼠移過換照片", en: "Hover index", fits: "服務、作品", C: HoverIndex },
    { id: 6, zh: "手風琴 + 照片", en: "Accordion + image", fits: "FAQ、服務", C: AccordionImg },
    { id: 7, zh: "分頁切換", en: "Tabs", fits: "多種客群", C: Tabs },
    { id: 8, zh: "照片疊卡", en: "Card stack", fits: "作品集、活動", C: CardStack },
  ],
};
export const SP: Group = {
  code: "SP", zh: "社會證明", en: "Social proof", note: "客戶 logo、評價、數字、認證。",
  parts: [
    { id: 1, zh: "客戶 logo 跑馬燈", en: "Logo marquee", fits: "B2B", C: () => <LogoMarquee /> },
    { id: 2, zh: "大字評價輪播", en: "Quote slider", fits: "全部行業", C: QuoteSlider },
    { id: 3, zh: "數字條", en: "Stats band", fits: "有實績的公司", C: StatsBand },
    { id: 4, zh: "評價牆", en: "Review wall", fits: "診所、美容、餐廳", C: ReviewWall },
    { id: 5, zh: "認證 / 獎項列", en: "Certifications strip", fits: "工程、醫療、金融", C: Awards },
  ],
};
export const CT: Group = {
  code: "CT", zh: "CTA 區", en: "Call to action", note: "頁面最後叫客人行動的區塊。",
  parts: [
    { id: 1, zh: "滿版照片 parallax", en: "Full-bleed photo", fits: "全部行業", frame: "scroll", C: () => { const t = useTheme(); return <><div className="h-[30vh]" style={{ background: t.light }} /><CtaPhoto /><div className="h-[40vh]" style={{ background: t.light }} /></>; } },
    { id: 2, zh: "左右分割", en: "Split", fits: "專業服務", C: CtaSplit },
    { id: 3, zh: "照片上浮動卡片", en: "Floating card", fits: "地產、旅遊、餐廳", C: CtaFloat },
    { id: 4, zh: "跑馬燈超大字", en: "Marquee type", fits: "創意、運動、活動", C: CtaMarquee },
    { id: 5, zh: "極簡置中 + 磁吸按鈕", en: "Minimal centred", fits: "高級、律師、診所", C: CtaMinimal },
  ],
};
export { gsap, reduced };
