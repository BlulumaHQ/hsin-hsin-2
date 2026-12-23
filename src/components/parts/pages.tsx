// PT inner page titles · CP contact pages · FT footers · NF 404 pages · FS form success
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eyebrow, H, MarkShape, MarkStroke, Wordmark, gsap, reduced, stop, useTheme } from "./kit";
import { GiantMarkBg, GridBg, LogoPattern, ParallaxBg } from "./backgrounds";
import { FollowMark, Magnetic } from "./motion";
import type { Group } from "./types";

const Crumb = ({ light = false, color }: { light?: boolean; color?: string }) => { const t = useTheme(); return <p className="m-0 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: color ?? (light ? t.ink : t.bg), opacity: color ? 1 : t.quiet, fontFamily: t.body }}>Home / Services</p>; };

/* ---------- PT ---------- */
function PtType() { const t = useTheme(); return <section className="px-6 pb-14 pt-24" style={{ background: t.light }}><div className="mx-auto max-w-[1200px]"><Crumb /><h1 className="m-0 mt-4" style={{ fontFamily: t.display, color: t.bg, fontSize: "clamp(56px,10vw,150px)", lineHeight: 0.9 }}>Services</h1><div className="mt-8 flex items-end justify-between border-t pt-5" style={{ borderColor: `${t.bg}30` }}><p className="m-0 max-w-md" style={{ color: t.bg }}>Restoration for every part of an occupied building.</p><span style={{ color: t.onLight, fontFamily: t.display }}>06 services</span></div></div></section>; }
function PtPhoto() { const t = useTheme(); return <ParallaxBg src={t.photos[1]}><div className="absolute inset-0" style={{ background: `linear-gradient(0deg, ${t.bg}f2, ${t.bg}d9 60%, ${t.bg}55)` }} /><div className="relative mx-auto flex min-h-[360px] max-w-[1200px] flex-col justify-end px-6 pb-12"><Crumb light /><h1 className="m-0 mt-3" style={{ fontFamily: t.display, color: t.ink, fontSize: "clamp(44px,7vw,96px)", lineHeight: 0.95 }}>Projects</h1></div></ParallaxBg>; }
function PtSplit() { const t = useTheme(); return <section className="grid md:grid-cols-2" style={{ background: t.bg }}><div className="flex flex-col justify-center px-8 py-16 md:px-14"><Crumb light /><h1 className="m-0 mt-4" style={{ fontFamily: t.display, color: t.ink, fontSize: "clamp(40px,5.5vw,80px)", lineHeight: 1 }}>About Northgate</h1><p className="mt-4 max-w-md" style={{ color: t.ink, opacity: t.quiet }}>Family-run since 1994.</p></div><img src={t.photos[4]} alt="" className="h-full min-h-[300px] w-full object-cover" /></section>; }
function PtOutline() { const t = useTheme(); return <section className="relative overflow-hidden px-6 py-24" style={{ background: t.bg }}><span aria-hidden className="pointer-events-none absolute -bottom-6 left-0 whitespace-nowrap" style={{ fontFamily: t.display, fontSize: "clamp(120px,22vw,320px)", lineHeight: 0.8, color: "transparent", WebkitTextStroke: `1px ${t.accent}55` }}>CONTACT</span><div className="relative mx-auto max-w-[1200px]"><Crumb light /><h1 className="m-0 mt-4" style={{ fontFamily: t.display, color: t.ink, fontSize: "clamp(40px,6vw,84px)" }}>Contact us</h1></div></section>; }
function PtMarquee() { const t = useTheme(); return <section className="overflow-hidden py-12" style={{ background: t.accent }}><div className="mx-auto max-w-[1200px] px-6"><Crumb color={t.onAccent} /></div><div className="hf-marquee mt-4 flex w-max whitespace-nowrap" style={{ fontFamily: t.display, fontSize: "clamp(60px,10vw,150px)", lineHeight: 1, color: t.onAccent }}>{[0, 1, 2, 3].map((i) => <span key={i} className="flex items-center gap-8 pr-8">Projects <MarkShape color={t.onAccent} className="h-[0.5em] w-[0.5em]" /></span>)}</div></section>; }
function PtPattern() { const t = useTheme(); return <section className="relative overflow-hidden px-6 py-20" style={{ background: t.light }}><LogoPattern size={70} opacity={0.07} /><div className="relative mx-auto max-w-[1200px] text-center"><MarkShape className="mx-auto h-12 w-12" /><h1 className="m-0 mt-5" style={{ fontFamily: t.display, color: t.bg, fontSize: "clamp(40px,6vw,84px)" }}>Safety</h1><span className="mx-auto mt-5 block h-px w-24" style={{ background: t.accent }} /></div></section>; }

/* ---------- CP ---------- */
function Field({ label, area = false, dark = false }: { label: string; area?: boolean; dark?: boolean }) {
  const t = useTheme();
  const st = { borderColor: dark ? `${t.ink}40` : `${t.bg}40`, color: dark ? t.ink : t.bg, background: "transparent" };
  return <label className="block text-sm" style={{ color: dark ? t.ink : t.bg }}><span className="opacity-(--quiet)">{label}</span>{area ? <textarea rows={4} className="mt-1 w-full border-b px-0 py-2 outline-none" style={st} /> : <input className="mt-1 w-full border-b px-0 py-2 outline-none" style={st} />}</label>;
}
const Send = () => { const t = useTheme(); return <Magnetic><button type="button" className="mt-4 px-8 py-4 font-semibold" style={{ background: t.accent, color: t.onAccent }}>Send enquiry</button></Magnetic>; };
const Info = ({ dark = false }: { dark?: boolean }) => { const t = useTheme(); return <div className="space-y-5" style={{ color: dark ? t.ink : t.bg }}>{[["Call", "416 555 0199"], ["Email", "info@northgate.ca"], ["Office", "40 Belvia Rd, Etobicoke"], ["Hours", "Mon–Fri 7–5 · 24/7 emergency"]].map(([a, b]) => <div key={a}><p className="m-0 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: dark ? t.onDark : t.onLight }}>{a}</p><p className="m-0 mt-1 text-lg">{b}</p></div>)}</div>; };
function CpSplit() { const t = useTheme(); return <section className="grid gap-12 px-8 py-16 md:grid-cols-[1fr_1.3fr] md:px-14" style={{ background: t.light, fontFamily: t.body }}><div><H color={t.bg}>Let's talk about your building.</H><div className="mt-8"><Info /></div></div><form onSubmit={(e) => e.preventDefault()} className="space-y-5"><div className="grid gap-5 md:grid-cols-2"><Field label="Name" /><Field label="Phone" /></div><Field label="Email" /><Field label="Tell us about the project" area /><Send /></form></section>; }
function CpMapFloat() { const t = useTheme(); return <section className="relative min-h-[520px] p-8" style={{ background: t.bg, fontFamily: t.body }}><GridBg opacity={0.12} cell={40} /><svg aria-hidden className="absolute inset-0 h-full w-full opacity-30" viewBox="0 0 800 500" preserveAspectRatio="none"><path d="M0 320 C200 280 300 380 520 300 S760 260 800 280" stroke={t.accent} strokeWidth="10" fill="none" /><path d="M300 0 L340 500" stroke={t.ink} strokeWidth="4" opacity=".4" /></svg><span className="absolute left-[58%] top-[52%] grid h-10 w-10 place-items-center rounded-full" style={{ background: t.accent }}><MarkShape color={t.bg} className="h-5 w-5" /></span><form onSubmit={(e) => e.preventDefault()} className="relative max-w-[420px] space-y-4 p-8 shadow-2xl" style={{ background: t.light }}><H color={t.bg} style={{ fontSize: 32 }}>Visit or write.</H><Field label="Name" /><Field label="Email" /><Field label="Message" area /><Send /></form><p className="absolute bottom-3 right-4 text-xs" style={{ color: t.ink, opacity: t.quiet }}>Live Google map goes here</p></section>; }
function CpSteps() {
  const t = useTheme(); const [s, setS] = useState(0);
  const qs = [["What kind of building?", ["Condo / apartment", "Commercial", "Heritage", "Other"]], ["What needs work?", ["Parking garage", "Balconies", "Facade / windows", "Roof"]], ["When?", ["ASAP", "This year", "Next year", "Just budgeting"]]] as const;
  return (
    <section className="px-8 py-16" style={{ background: t.light, fontFamily: t.body }}>
      <div className="mx-auto max-w-[680px]">
        <div className="flex gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className="h-1 flex-1" style={{ background: i <= s ? t.accent : `${t.bg}20` }} />)}</div>
        {s < 3 ? (<><p className="mt-8 text-sm" style={{ color: t.bg, opacity: t.quiet }}>Step {s + 1} of 4</p><H color={t.bg} className="mt-2">{qs[s][0]}</H><div className="mt-8 grid grid-cols-2 gap-3">{qs[s][1].map((o) => <button key={o} type="button" onClick={() => setS(s + 1)} className="border p-5 text-left text-lg transition hover:-translate-y-0.5" style={{ borderColor: `${t.bg}30`, color: t.bg }}>{o}</button>)}</div></>)
          : (<><H color={t.bg} className="mt-8">Where can we reach you?</H><div className="mt-6 space-y-4"><Field label="Name" /><Field label="Phone or email" /><Send /></div><button type="button" onClick={() => setS(0)} className="mt-4 text-sm underline" style={{ color: t.bg }}>Start again</button></>)}
      </div>
    </section>
  );
}
function CpCards() { const t = useTheme(); return <section className="px-8 py-16" style={{ background: t.bg, fontFamily: t.body }}><div className="grid gap-4 md:grid-cols-3">{[["Call", "416 555 0199", "Fastest for urgent repairs"], ["Email", "info@northgate.ca", "We reply within one business day"], ["Visit", "40 Belvia Rd", "Mon–Fri 7am–5pm"]].map(([a, b, c]) => <a key={a} href="#" onClick={stop} className="group block p-8 no-underline transition hover:-translate-y-1" style={{ background: `${t.ink}0d`, color: t.ink }}><MarkShape className="h-7 w-7" /><p className="m-0 mt-6 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: t.onDark }}>{a}</p><p className="m-0 mt-2 text-2xl" style={{ fontFamily: t.display }}>{b}</p><p className="m-0 mt-2 text-base opacity-(--quiet)">{c}</p></a>)}</div><form onSubmit={(e) => e.preventDefault()} className="mt-10 grid gap-5 md:grid-cols-3"><Field dark label="Name" /><Field dark label="Email" /><Field dark label="Message" /><div className="md:col-span-3"><Send /></div></form></section>; }
function CpBigEmail() { const t = useTheme(); return <section className="relative overflow-hidden px-8 py-24" style={{ background: t.bg, fontFamily: t.body }}><FollowMark /><Eyebrow>Say hello</Eyebrow><a href="#" onClick={stop} className="mt-4 block break-all no-underline" style={{ fontFamily: t.display, color: t.ink, fontSize: "clamp(32px,6vw,92px)", lineHeight: 1 }}>info@northgate.ca</a><div className="mt-12 max-w-[520px]"><Info dark /></div></section>; }

/* ---------- FT ---------- */
const Cols = ({ dark = true }: { dark?: boolean }) => { const t = useTheme(); const c = dark ? t.ink : t.bg; return <div className="grid grid-cols-2 gap-8 text-sm md:grid-cols-3" style={{ color: c, fontFamily: t.body }}>{[["Company", ["About", "Projects", "Safety", "Careers"]], ["Services", ["Garages", "Envelope", "Balconies", "Roofs"]], ["Contact", ["416 555 0199", "info@northgate.ca", "Etobicoke, ON"]]].map(([h, ls]) => <div key={h as string}><p className="m-0 mb-3 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: dark ? t.onDark : t.onLight }}>{h}</p>{(ls as string[]).map((l) => <a key={l} href="#" onClick={stop} className="block py-1 no-underline opacity-(--quiet) hover:opacity-100" style={{ color: c }}>{l}</a>)}</div>)}</div>; };
const Legal = ({ dark = true }: { dark?: boolean }) => { const t = useTheme(); return <div className="mt-10 flex flex-wrap justify-between gap-3 border-t pt-5 text-xs opacity-(--quiet)" style={{ borderColor: `${dark ? t.ink : t.bg}25`, color: dark ? t.ink : t.bg }}><span>© 2026 {t.brand}</span><span>Website by Bluluma Design</span></div>; };
function FtWordmark() { const t = useTheme(); return <footer className="overflow-hidden px-8 pt-16" style={{ background: t.bg }}><Cols /><p className="m-0 mt-12 whitespace-nowrap leading-[0.8]" style={{ fontFamily: t.display, color: t.onDark, fontSize: "clamp(60px,15vw,230px)" }}>{t.short}</p><div className="pb-6"><Legal /></div></footer>; }
function FtPattern() { const t = useTheme(); return <footer className="relative overflow-hidden px-8 py-16" style={{ background: t.bg }}><LogoPattern dark size={60} opacity={0.06} /><div className="relative grid gap-10 md:grid-cols-[1fr_2fr]"><div><Wordmark /><p className="mt-5 max-w-[260px] text-base" style={{ color: t.ink, opacity: t.quiet }}>Integrity in every repair, from the parkade to the roofline.</p></div><Cols /></div><div className="relative"><Legal /></div></footer>; }
function FtCta() { const t = useTheme(); return <footer className="px-8 pt-20" style={{ background: t.bg }}><div className="flex flex-wrap items-end justify-between gap-8 border-b pb-14" style={{ borderColor: `${t.ink}25` }}><H color={t.ink} className="max-w-[640px]">Have a building that needs work?</H><Magnetic><a href="#" onClick={stop} className="grid h-36 w-36 place-items-center rounded-full text-center text-sm font-bold no-underline" style={{ background: t.accent, color: t.onAccent }}>Start a<br />project →</a></Magnetic></div><div className="pt-10"><Cols /></div><div className="pb-6"><Legal /></div></footer>; }
function FtMarquee() { const t = useTheme(); return <footer style={{ background: t.light }}><div className="overflow-hidden border-y py-6" style={{ borderColor: `${t.bg}25` }}><div className="hf-marquee flex w-max whitespace-nowrap" style={{ fontFamily: t.display, fontSize: 56, color: t.bg }}>{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="flex items-center gap-6 pr-6">Restore · Rebuild · Protect <MarkShape className="h-8 w-8" /></span>)}</div></div><div className="px-8 py-12"><Cols dark={false} /><Legal dark={false} /></div></footer>; }
function FtMinimal() { const t = useTheme(); return <footer className="flex flex-wrap items-center justify-between gap-6 px-8 py-8" style={{ background: t.light, color: t.bg, fontFamily: t.body }}><Wordmark light={false} /><nav className="flex gap-6 text-sm">{["Services", "Projects", "Contact"].map((x) => <a key={x} href="#" onClick={stop} className="no-underline" style={{ color: t.bg }}>{x}</a>)}</nav><span className="text-xs opacity-(--quiet)">© 2026 · Website by Bluluma Design</span></footer>; }
function FtPhoto() { const t = useTheme(); return <footer className="relative overflow-hidden px-8 py-16"><img src={t.photos[2]} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0" style={{ background: `${t.bg}e6` }} /><div className="relative grid gap-10 md:grid-cols-[1fr_2fr]"><div><Wordmark /><p className="mt-5 text-3xl" style={{ fontFamily: t.display, color: t.ink }}>Built to last.</p></div><Cols /></div><div className="relative"><Legal /></div></footer>; }
function FtReveal() { const t = useTheme(); return <div className="relative" style={{ clipPath: "inset(0)" }}><div className="relative z-10 h-[60vh]" style={{ background: t.light }}><div className="grid h-full place-items-center"><span style={{ color: t.bg }}>↓ Scroll — the footer is revealed underneath</span></div></div><footer className="sticky bottom-0 px-8 py-14" style={{ background: t.bg }}><GiantMarkBg /><div className="relative"><Cols /><Legal /></div></footer></div>; }

/* ---------- NF: 404 ---------- */
function Nf1() { const t = useTheme(); return <section className="relative grid min-h-[440px] place-items-center overflow-hidden text-center" style={{ background: t.bg }}><GiantMarkBg /><div className="relative"><p className="m-0" style={{ fontFamily: t.display, color: t.onDark, fontSize: "clamp(100px,18vw,240px)", lineHeight: 0.85 }}>404</p><p className="mt-4 text-xl" style={{ color: t.ink }}>This page has been demolished.</p><div className="mt-6 flex justify-center gap-3"><a href="#" onClick={stop} className="px-6 py-3 font-semibold no-underline" style={{ background: t.accent, color: t.onAccent }}>Back home</a><a href="#" onClick={stop} className="border px-6 py-3 no-underline" style={{ color: t.ink, borderColor: t.ink }}>Contact</a></div></div></section>; }
function Nf2() { const t = useTheme(); return <section className="relative grid min-h-[440px] place-items-center overflow-hidden text-center" style={{ background: t.bg }}><GridBg /><div className="relative"><svg viewBox="0 0 200 120" className="mx-auto w-56"><path d="M20 110 H180 M40 110 V40 H90 V110 M110 110 V60 H160 V110" stroke={t.accent} strokeWidth="2" fill="none" strokeDasharray="6 4" /><path d="M150 20 L150 60 M130 20 H170" stroke={t.ink} strokeWidth="2" /></svg><H color={t.ink} className="mt-6">Still under construction.</H><p className="mt-3" style={{ color: t.ink, opacity: t.quiet }}>We couldn't find that page.</p><a href="#" onClick={stop} className="mt-6 inline-block px-6 py-3 font-semibold no-underline" style={{ background: t.accent, color: t.onAccent }}>Back home</a></div></section>; }
function Nf3() { const t = useTheme(); return <section className="relative grid min-h-[440px] place-items-end overflow-hidden p-10"><img src={t.photos[3]} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0" style={{ background: `linear-gradient(0deg, ${t.bg}, ${t.bg}d9 40%, transparent)` }} /><div className="relative w-full"><p className="m-0" style={{ fontFamily: t.display, color: t.ink, fontSize: 56 }}>Wrong floor.</p><a href="#" onClick={stop} className="mt-4 inline-block no-underline" style={{ color: t.onDark }}>Take the elevator home →</a></div></section>; }
function Nf4() { const t = useTheme(); return <section className="min-h-[440px] px-10 py-16" style={{ background: t.light, color: t.bg }}><p className="m-0 text-sm opacity-(--quiet)">Error 404</p><H color={t.bg} className="mt-2">Looking for one of these?</H><div className="mt-6 flex max-w-[520px] border" style={{ borderColor: `${t.bg}40` }}><input placeholder="Search the site" className="flex-1 bg-transparent px-4 py-3 outline-none" /><button type="button" className="px-5" style={{ background: t.bg, color: t.ink }}>Search</button></div><div className="mt-8 grid max-w-[640px] grid-cols-2 gap-3">{["Services", "Projects", "About", "Contact"].map((x) => <a key={x} href="#" onClick={stop} className="flex items-center justify-between border-b py-3 no-underline" style={{ color: t.bg, borderColor: `${t.bg}25` }}>{x}<span style={{ color: t.onLight }}>→</span></a>)}</div></section>; }

/* ---------- FS: form success ---------- */
function Success({ variant, replay = 0 }: { variant: number; replay?: number }) {
  const t = useTheme(); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      const p = ref.current!.querySelector<SVGPathElement>("[data-check],[data-draw]");
      if (p) { const l = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }); }
      if (variant === 2) gsap.fromTo("[data-ray]", { scale: 0, autoAlpha: 1 }, { scale: 1.6, autoAlpha: 0, duration: 1, stagger: 0.04, ease: "expo.out" });
      if (variant === 3) gsap.from("[data-step]", { x: -20, autoAlpha: 0, stagger: 0.15, duration: 0.6, delay: 0.3 });
      if (variant === 4) gsap.fromTo("[data-card]", { rotateY: 180 }, { rotateY: 0, duration: 0.9, ease: "back.out(1.4)" });
      gsap.from("[data-t]", { y: 16, autoAlpha: 0, duration: 0.6, delay: 0.4, stagger: 0.08 });
    }, ref);
    return () => ctx.revert();
  }, [variant, replay]);
  return (
    <div ref={ref} className="grid min-h-[360px] place-items-center p-10 text-center" style={{ background: variant === 4 ? t.bg : t.light, color: t.bg, perspective: 900 }}>
      {variant === 1 && <div><svg viewBox="0 0 60 60" className="mx-auto h-20 w-20"><circle cx="30" cy="30" r="27" fill="none" stroke={t.accent} strokeWidth="3" /><path data-check d="M17 31 L26 40 L44 21" fill="none" stroke={t.bg} strokeWidth="4" strokeLinecap="round" /></svg><div data-t><H color={t.bg} className="mt-5">Thanks — we got it.</H></div><p data-t className="mt-2 opacity-(--quiet)">A project manager will call you within one business day.</p></div>}
      {variant === 2 && <div className="relative"><div className="relative mx-auto h-24 w-24">{Array.from({ length: 10 }, (_, i) => <span key={i} data-ray className="absolute left-1/2 top-1/2 h-24 w-[2px] origin-top" style={{ background: t.accent, transform: `rotate(${i * 36}deg)` }} />)}<MarkShape className="relative h-24 w-24" /></div><p data-t className="mt-6 text-2xl" style={{ fontFamily: t.display }}>Request received.</p></div>}
      {variant === 3 && <div className="text-left"><p data-t className="m-0 text-2xl" style={{ fontFamily: t.display }}>You're booked in. Here's what happens next:</p><ol className="mt-6 list-none space-y-3 p-0">{["Today — we review your details", "Within 24h — we call to confirm a time", "Site visit — free assessment and photos", "3 days later — written quote"].map((s, i) => <li key={s} data-step className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold" style={{ background: i ? `${t.bg}15` : t.accent, color: i ? t.bg : t.onAccent }}>{i + 1}</span>{s}</li>)}</ol></div>}
      {variant === 4 && <div data-card className="max-w-[380px] p-10" style={{ background: t.light, backfaceVisibility: "hidden" }}><MarkStroke className="mx-auto h-16 w-16" /><p data-t className="mt-5 text-2xl" style={{ fontFamily: t.display }}>Thank you.</p><p data-t className="mt-2 text-base opacity-(--quiet)">Confirmation sent to your inbox.</p></div>}
    </div>
  );
}

const ScrollPad = ({ children }: { children: ReactNode }) => { const t = useTheme(); return <><div className="h-[40vh]" style={{ background: t.light }} />{children}<div className="h-[40vh]" style={{ background: t.light }} /></>; };

export const PT: Group = {
  code: "PT", zh: "內頁標題區", en: "Inner page title", note: "About、Services、Contact 這些內頁最上面那一段。",
  parts: [
    { id: 1, zh: "超大字 + 麵包屑", en: "Big type", fits: "全部行業", C: PtType },
    { id: 2, zh: "照片背景 parallax", en: "Photo parallax", fits: "工程、地產、餐廳", frame: "scroll", C: () => <ScrollPad><PtPhoto /></ScrollPad> },
    { id: 3, zh: "左字右圖", en: "Split", fits: "專業服務", C: PtSplit },
    { id: 4, zh: "背後超大空心字", en: "Outline word behind", fits: "創意、科技", C: PtOutline },
    { id: 5, zh: "跑馬燈標題", en: "Marquee title", fits: "活動、運動", C: PtMarquee },
    { id: 6, zh: "Logo 圖騰帶", en: "Mark pattern band", fits: "全部行業", C: PtPattern },
  ],
};
export const CP: Group = {
  code: "CP", zh: "Contact 頁", en: "Contact page", note: "表單都接到 bluluma-form-inbox。",
  parts: [
    { id: 1, zh: "左資訊右表單", en: "Split info + form", fits: "全部行業", C: CpSplit },
    { id: 2, zh: "地圖上浮動表單", en: "Form over map", fits: "有店面的生意", C: CpMapFloat },
    { id: 3, zh: "一題一題的問卷表單", en: "Step-by-step form", fits: "要先篩選的服務（工程、裝修）", C: CpSteps },
    { id: 4, zh: "三張聯絡卡 + 表單", en: "Contact cards", fits: "診所、事務所", C: CpCards },
    { id: 5, zh: "超大 email", en: "Big email", fits: "設計、創意、顧問", C: CpBigEmail },
  ],
};
export const FT: Group = {
  code: "FT", zh: "Footer", en: "Footers", note: "每個 footer 都要有一個設計重點，不能是預設四欄。",
  parts: [
    { id: 1, zh: "超大品牌字", en: "Giant wordmark", fits: "全部行業", C: FtWordmark },
    { id: 2, zh: "Logo 圖騰 + 欄位", en: "Pattern + columns", fits: "全部行業", C: FtPattern },
    { id: 3, zh: "大 CTA + 圓形磁吸按鈕", en: "CTA footer", fits: "要轉換的網站", C: FtCta },
    { id: 4, zh: "跑馬燈", en: "Marquee", fits: "創意、餐廳、活動", C: FtMarquee },
    { id: 5, zh: "極簡一行", en: "Minimal line", fits: "Landing page、作品集", C: FtMinimal },
    { id: 6, zh: "照片背景", en: "Photo footer", fits: "地產、旅遊、工程", C: FtPhoto },
    { id: 7, zh: "往下捲時從底下露出", en: "Reveal underneath", fits: "高級感網站", frame: "scroll", C: () => <ScrollPad><FtReveal /></ScrollPad> },
  ],
};
export const NF: Group = {
  code: "NF", zh: "404 頁", en: "404 pages", note: "用網站自己的風格，帶一點幽默。",
  parts: [
    { id: 1, zh: "超大 404 + logo", en: "Giant 404", fits: "全部行業", C: Nf1 },
    { id: 2, zh: "施工中藍圖", en: "Under construction", fits: "工程、建築", C: Nf2 },
    { id: 3, zh: "照片 + 一句幽默", en: "Photo + joke", fits: "地產、餐廳", C: Nf3 },
    { id: 4, zh: "搜尋 + 常用連結", en: "Search + links", fits: "內容多的網站", C: Nf4 },
  ],
};
export const FS: Group = {
  code: "FS", zh: "表單送出成功", en: "Form success", note: "客人送出表單後看到的畫面。",
  parts: [
    { id: 1, zh: "打勾描線", en: "Check draw", fits: "全部行業", frame: "replay", C: ({ replay }) => <Success variant={1} replay={replay} /> },
    { id: 2, zh: "Logo 放射", en: "Mark burst", fits: "品牌感強", frame: "replay", C: ({ replay }) => <Success variant={2} replay={replay} /> },
    { id: 3, zh: "接下來的流程", en: "What happens next", fits: "工程、診所（降低焦慮）", frame: "replay", C: ({ replay }) => <Success variant={3} replay={replay} /> },
    { id: 4, zh: "卡片翻轉", en: "Card flip", fits: "高級感網站", frame: "replay", C: ({ replay }) => <Success variant={4} replay={replay} /> },
  ],
};
