import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Loom } from "@/components/loom";
import { Mark } from "@/components/logo";
import { Magnetic } from "@/components/parts/motion";
import { FACTS } from "@/lib/facts";
import { useLang } from "@/lib/i18n";

// Hero 工廠 v2, custom layout "warp panel": words on the left, the right side is the loom.
// Slide 1 (designed, h1): the loom weaves the five companies into one cloth; the cursor plucks
//   the warp, a click sends a wave across.
// Slides 2–3: the client's own photos sit in the same right-hand panel, framed by warp threads.
// Reveals: slide 1 warp rise (custom: the panel opens as vertical threads), slide 2 weft wipe
//   (custom: horizontal rows slide in from alternating sides), slide 3 heddle (custom: the photo
//   opens from a centre slit, like a shed opening).
// Text: slide 1 rows (each line slides in like a weft pass, alternating sides), slide 2 letters
//   rise, slide 3 un-blur words.

const SLIDES = [
  { key: "loom", tab: { en: "The loom", zh: "織機" } },
  { key: "1995", tab: { en: "1995", zh: "1995" }, img: "/images/hsin-framing-trade-show-booth.webp", w: 1200, h: 828 },
  { key: "family", tab: { en: "The family", zh: "家族" }, img: "/images/lin-family-founders-gallery.webp", w: 1084, h: 673 },
] as const;
const MS = 8000;

export function Hero() {
  const { t, lang } = useLang();
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [prev, setPrev] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement[]>([]);
  const first = useRef(true);
  const reduce = useRef(false);

  useEffect(() => { reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = root.current?.querySelector<HTMLElement>(`[data-slide="${cur}"]`);
    if (!el || reduce.current) return;
    const ctx = gsap.context(() => {
      gsap.set(el, { autoAlpha: 1 });
      const art = el.querySelector<HTMLElement>("[data-art]");
      if (cur === 0) {
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 });
        gsap.fromTo(el.querySelectorAll("[data-row]"), { x: (i) => (i % 2 ? 60 : -60), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out", stagger: 0.1, delay: 0.1 });
      }
      if (cur === 1 && art) {
        // weft wipe: rows of the photo slide in from alternating sides
        const strips = art.querySelectorAll("[data-strip]");
        gsap.fromTo(strips, { xPercent: (i) => (i % 2 ? 101 : -101) }, { xPercent: 0, duration: 0.9, ease: "power3.inOut", stagger: 0.06 });
        gsap.fromTo(el.querySelector("[data-copy]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
        gsap.fromTo(el.querySelectorAll("[data-ch]"), { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: "back.out(1.7)", stagger: 0.018, delay: 0.35 });
        gsap.fromTo(el.querySelectorAll("[data-in]"), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.08, delay: 0.8 });
      }
      if (cur === 2 && art) {
        // heddle: the photo opens from a centre slit
        gsap.fromTo(art, { clipPath: "inset(0 50% 0 50%)" }, { clipPath: "inset(0 0% 0 0%)", duration: 1.1, ease: "expo.inOut" });
        gsap.fromTo(el.querySelector("[data-copy]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
        gsap.fromTo(el.querySelectorAll("[data-w]"), { filter: "blur(10px)", autoAlpha: 0 }, { filter: "blur(0px)", autoAlpha: 1, duration: 0.8, stagger: 0.07, delay: 0.4 });
        gsap.fromTo(el.querySelectorAll("[data-in]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.08, delay: 0.9 });
      }
      const img = el.querySelectorAll("img[data-push]");
      if (img.length) gsap.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 9, ease: "none" });
    }, root);
    return () => ctx.revert();
  }, [cur]);

  useEffect(() => {
    bar.current.forEach((b, i) => b && gsap.set(b, { scaleX: i < cur ? 1 : 0 }));
    if (reduce.current || paused) return;
    const b = bar.current[cur];
    const tw = gsap.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: MS / 1000, ease: "none", onComplete: () => setCur((c) => { setPrev(c); return (c + 1) % SLIDES.length; }) });
    return () => { tw.kill(); };
  }, [cur, paused]);

  const go = useCallback((i: number) => setCur((c) => { if (c !== i) setPrev(c); return i; }), []);
  useEffect(() => { if (prev === null) return; const id = setTimeout(() => setPrev(null), 1500); return () => clearTimeout(id); }, [prev, cur]);
  const vis = (i: number) => (cur === i ? "z-10 visible" : prev === i ? "z-[5] visible" : "invisible z-0");

  const chars = (s: string) => s.split(" ").map((w, i, a) => (
    <span key={i} className="inline-block overflow-hidden whitespace-nowrap align-bottom">
      {Array.from(w).map((c, j) => <span key={j} data-ch className="inline-block">{c}</span>)}
      {i < a.length - 1 && lang !== "zh" ? "\u00a0" : ""}
    </span>
  ));
  const words = (s: string) => (lang === "zh" ? [s] : s.split(" ")).map((w, i) => <span key={i} data-w className="inline-block">{w}{lang === "zh" ? "" : "\u00a0"}</span>);

  const H = "h-[max(440px,min(560px,calc(100svh-184px)))] md:h-[min(70svh,640px)] lg:h-[max(480px,min(80svh,750px,calc(100svh-188px)))]";
  const h2 = "mt-3 max-w-[15ch] text-[34px] md:text-[44px] lg:text-[clamp(44px,min(4.4vw,8svh),66px)] [[data-lang=zh]_&]:text-[30px] md:[[data-lang=zh]_&]:text-[40px] lg:[[data-lang=zh]_&]:text-[clamp(38px,min(3.6vw,7svh),54px)]";
  // photo panel: right side on desktop, top part on phones
  const panel = "absolute overflow-hidden right-0 top-0 h-[46%] w-full md:h-full md:w-[50%] lg:w-[54%]";

  return (
    <section
      ref={root}
      data-loom-host
      className={`relative overflow-hidden bg-indigo text-white ${H}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label={t({ en: "Introduction", zh: "簡介" })}
    >
      <div className="weave-tex absolute inset-0" aria-hidden="true" />

      {/* Slide 1 — the loom */}
      <div data-slide="0" className={`absolute inset-0 ${vis(0)}`} aria-hidden={cur !== 0}>
        <Mark className="pointer-events-none absolute right-[4%] top-[6%] h-[70%] text-bronze-l opacity-[0.06] max-md:right-[-10%] max-md:h-[44%]" />
        <Loom className="absolute inset-0 h-full w-full" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[86px] md:w-[52%] md:max-w-none md:mx-0 md:justify-center md:pb-[72px] md:pr-0 lg:w-[46%] lg:pl-[max(48px,calc((100vw-1280px)/2+48px))]">
          <p data-row className="label text-bronze-l"><span className="max-md:hidden">{FACTS.name} {FACTS.zhName} · </span>{t({ en: "Vancouver since 1995", zh: "1995 年創立於溫哥華" })}</p>
          <h1 className="mt-3 text-[36px] md:mt-5 md:text-[46px] lg:text-[clamp(46px,min(4.6vw,8.6svh),74px)] [[data-lang=zh]_&]:text-[32px] md:[[data-lang=zh]_&]:text-[42px] lg:[[data-lang=zh]_&]:text-[clamp(40px,min(3.8vw,7.4svh),60px)]">
            <span data-row className="block">{t({ en: "Five companies,", zh: "五家企業，" })}</span>
            <span data-row className="block italic text-bronze-l [[data-lang=zh]_&]:not-italic">{t({ en: "woven as one family.", zh: "織成一個家族。" })}</span>
          </h1>
          <p data-row className="mt-3 max-w-[42ch] text-[16px] leading-[1.55] text-mist md:mt-5 md:text-[18px] [@media(max-height:700px)]:max-md:hidden">
            {t({ en: "Craftsmanship, art education, events, lifestyle and digital design, held together by the Lin family.", zh: "工藝、藝術教育、活動公關、生活選品與數位設計，由林氏家族一線串起。" })}
          </p>
          <div data-row className="mt-5 flex flex-wrap items-center gap-2 sm:gap-3 md:mt-7">
            <Magnetic><a href="#companies" className="btn btn-bronze max-sm:!px-5">{t({ en: "Our companies", zh: "旗下企業" })}</a></Magnetic>
            <a href="#contact" className="btn btn-line-l max-sm:!px-5">{t({ en: "Contact us", zh: "聯繫我們" })}</a>
          </div>
          <p className="mt-4 hidden text-[15px] text-mist lg:block [@media(max-height:820px)]:hidden">{t({ en: "Run the cursor across the warp to pluck it. Click to send a wave.", zh: "游標劃過經線可以撥動它，點一下送出一道波。" })}</p>
        </div>
      </div>

      {/* Slide 2 — where it began */}
      <div data-slide="1" className={`absolute inset-0 ${vis(1)}`} aria-hidden={cur !== 1}>
        <div data-art className={panel}>
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <div key={s} data-strip className="absolute inset-x-0 overflow-hidden" style={{ top: `${(s * 100) / 6}%`, height: `${100 / 6 + 0.2}%` }}>
              <img data-push src={SLIDES[1].img} alt={s === 0 ? t({ en: "Hsin Framing & Moulding in its early years, with a wall of moulding samples", zh: "欣欣畫框早年的展位，牆上是線條樣品" }) : ""} aria-hidden={s !== 0} width={SLIDES[1].w} height={SLIDES[1].h} className="absolute left-0 w-full object-cover object-[60%_40%]" style={{ top: `${-s * 100}%`, height: "600%" }} />
            </div>
          ))}
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(23,32,56,.9),rgba(23,32,56,0)_45%)] md:bg-[linear-gradient(90deg,rgba(23,32,56,1),rgba(23,32,56,0)_30%)]" />
          <Warps />
        </div>
        <div data-copy className="wrap relative flex h-full flex-col justify-end pb-[86px] md:w-[50%] md:max-w-none md:mx-0 md:justify-center md:pb-[72px] lg:w-[46%] lg:pl-[max(48px,calc((100vw-1280px)/2+48px))]">
          <p data-in className="label text-bronze-l">{t({ en: "Where it began · 1995", zh: "起點 · 1995" })}</p>
          <h2 className={h2}>{chars(t({ en: "It started with a frame.", zh: "一切從一個畫框開始。" }))}</h2>
          <p data-in className="mt-3 max-w-[40ch] text-[16px] text-mist md:text-[18px] [@media(max-height:700px)]:max-md:hidden">{t({ en: "Hsin Framing & Moulding, the group's first business, still serves collectors, designers and galleries.", zh: "集團的第一家公司欣欣畫框，至今仍服務收藏家、設計師與畫廊。" })}</p>
          <div data-in className="mt-5"><a href="#story" className="btn btn-bronze">{t({ en: "Our story", zh: "我們的故事" })}</a></div>
        </div>
      </div>

      {/* Slide 3 — the family */}
      <div data-slide="2" className={`absolute inset-0 ${vis(2)}`} aria-hidden={cur !== 2}>
        <div data-art className={panel}>
          <img data-push src={SLIDES[2].img} alt={t({ en: "The Lin family founders in a gallery", zh: "林氏家族創辦人在畫廊中" })} width={SLIDES[2].w} height={SLIDES[2].h} className="absolute inset-0 h-full w-full object-cover object-[50%_45%]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(23,32,56,.9),rgba(23,32,56,0)_45%)] md:bg-[linear-gradient(90deg,rgba(23,32,56,1),rgba(23,32,56,0)_30%)]" />
          <Warps />
        </div>
        <div data-copy className="wrap relative flex h-full flex-col justify-end pb-[86px] md:w-[50%] md:max-w-none md:mx-0 md:justify-center md:pb-[72px] lg:w-[46%] lg:pl-[max(48px,calc((100vw-1280px)/2+48px))]">
          <p data-in className="label text-bronze-l">{t({ en: "The Lin family", zh: "林氏家族" })}</p>
          <h2 className={h2}>{words(t({ en: "Built to be passed on.", zh: "永續經營，世代傳承。" }))}</h2>
          <p data-in className="mt-3 max-w-[40ch] text-[16px] text-mist md:text-[18px] [@media(max-height:700px)]:max-md:hidden">{t({ en: "A small family workshop that grew into a group of companies across art, culture and lifestyle.", zh: "從一個小小的家族工坊，發展成橫跨藝術、文化與生活的企業集團。" })}</p>
          <div data-in className="mt-5"><a href="#family" className="btn btn-bronze">{t({ en: "Meet the family", zh: "認識家族" })}</a></div>
        </div>
      </div>

      {/* Controls: three shuttles on a thread */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="wrap flex items-center gap-1 pb-4 md:pb-6" role="tablist" aria-label={t({ en: "Slides", zh: "投影片" })}>
          {SLIDES.map((s, i) => (
            <button
              key={s.key}
              role="tab"
              aria-selected={cur === i}
              aria-label={`${i + 1}: ${t(s.tab)}`}
              onClick={() => go(i)}
              className={`group relative flex min-h-[44px] min-w-[64px] flex-col justify-center gap-2 px-1 text-left text-[15px] md:min-w-[150px] ${cur === i ? "text-white" : "text-mist hover:text-white"}`}
            >
              <span className="flex items-center gap-2"><span className="tnum font-semibold">0{i + 1}</span><span className="hidden md:inline">{t(s.tab)}</span></span>
              <span className="relative block h-[3px] w-full bg-white/20">
                <span ref={(e) => { if (e) bar.current[i] = e; }} className="block h-full origin-left scale-x-0 bg-bronze-l" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// Thin warp threads laid over a photo panel, so the photo reads as cloth on the loom.
function Warps() {
  return <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(215,174,128,.16)_0_1px,transparent_1px_15px)]" aria-hidden="true" />;
}
