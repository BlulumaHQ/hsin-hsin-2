import { useEffect, useState, type FormEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layout } from "@/components/site-chrome";
import { Hero } from "@/components/hero";
import { Mark } from "@/components/logo";
import { FakeLink } from "@/components/fake-link";
import { FadeUp, Magnetic, Tilt } from "@/components/parts/motion";
import { ABOUT, COMPANIES, CULTURE, ECOSYSTEM, EMILY, ENQUIRY_TYPES, FACTS, STORY, TIMELINE, type Company } from "@/lib/facts";
import { useLang } from "@/lib/i18n";
import { useContact } from "@/lib/use-contact";

// Scroll details: the timeline thread draws itself; the culture photo drifts (parallax).
function useScrollFx() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const th = document.querySelector<HTMLElement>(".tl-thread");
      if (th) {
        const wide = matchMedia("(min-width: 768px)").matches;
        gsap.fromTo(th, wide ? { scaleX: 0, transformOrigin: "0 50%" } : { scaleY: 0, transformOrigin: "50% 0" }, { scaleX: 1, scaleY: 1, ease: "none", scrollTrigger: { trigger: th, start: "top 85%", end: "bottom 55%", scrub: 0.6 } });
      }
      if (matchMedia("(min-width: 768px)").matches) {
        document.querySelectorAll<HTMLElement>(".parallax").forEach((el) => {
          gsap.fromTo(el, { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.18, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
      }
    });
    return () => ctx.revert();
  }, []);
}

export function Home() {
  useScrollFx();
  return (
    <Layout>
      <Hero />
      <Intro />
      <Companies />
      <Story />
      <Leadership />
      <Culture />
      <Contact />
    </Layout>
  );
}

const zhH2 = "[[data-lang=zh]_&]:text-[30px] md:[[data-lang=zh]_&]:text-[42px]";

// Intro: who they are. The giant mark bleeds off the right edge; the five weft colours sit
// under the motto as a woven strip.
function Intro() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-cotton py-20 md:py-28">
      <Mark className="pointer-events-none absolute -right-[6%] top-1/2 h-[120%] -translate-y-1/2 text-bronze opacity-[0.07] max-md:top-[70%] max-md:h-[70%]" />
      <div className="wrap relative grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <FadeUp>
          <p className="label text-bronze-d">{t({ en: "About · 關於", zh: "關於 · About" })}</p>
          <h2 className={`mt-4 text-[40px] md:text-[60px] ${zhH2}`}>
            {t({ en: "A Vancouver family enterprise, ", zh: "溫哥華的家族企業，" })}
            <em className="text-bronze-d [[data-lang=zh]_&]:not-italic">{t({ en: "since 1995.", zh: "始於 1995。" })}</em>
          </h2>
        </FadeUp>
        <FadeUp>
          <div className="max-w-[60ch] space-y-5 text-[18px] text-ink md:pt-14">
            {ABOUT.map((a) => <p key={a.en}>{t(a)}</p>)}
          </div>
          <figure className="mt-10 max-w-[560px]">
            <div className="selvedge" aria-hidden="true" />
            <blockquote className="mt-5 text-[22px] leading-[1.4] text-ink zh md:text-[26px]">{FACTS.motto.zh}</blockquote>
            <p className="mt-1 text-[16px] text-slate">{FACTS.motto.en}</p>
          </figure>
          <FakeLink href="/about" className="ulink mt-8 inline-block text-[17px] text-ink">{t({ en: "More about HSIN HSIN", zh: "了解更多關於欣欣" })}</FakeLink>
        </FadeUp>
      </div>
    </section>
  );
}

// Companies: five bands of cloth. Each company is a row with its own weft colour (from its own
// logo); open a row to see what it does. One open at a time.
function Companies() {
  const { t } = useLang();
  const [open, setOpen] = useState(0);
  return (
    <section id="companies" className="relative scroll-mt-20 bg-indigo text-white">
      <div className="selvedge" aria-hidden="true" />
      <div className="weave-tex absolute inset-0 top-[18px]" aria-hidden="true" />
      <div className="wrap relative pb-20 pt-16 md:pb-28 md:pt-24">
        <div className="grid gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:items-end">
          <FadeUp>
            <p className="label text-bronze-l">{t({ en: "Our companies · 企業版圖", zh: "企業版圖 · Our companies" })}</p>
            <h2 className={`mt-4 text-[40px] md:text-[60px] ${zhH2}`}>
              {t({ en: "Five threads, ", zh: "五條緯線，" })}
              <em className="text-bronze-l [[data-lang=zh]_&]:not-italic">{t({ en: "one cloth.", zh: "織成一匹布。" })}</em>
            </h2>
          </FadeUp>
          <FadeUp><p className="max-w-[48ch] text-[18px] text-mist">{t(ECOSYSTEM)}</p></FadeUp>
        </div>
        <ol className="mt-12 border-t border-white/15 md:mt-16">
          {COMPANIES.map((c, i) => <Band key={c.id} c={c} i={i} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />)}
        </ol>
      </div>
    </section>
  );
}

const PHOTOS: Record<string, { src: string; alt: { en: string; zh: string }; w: number; h: number } | undefined> = {
  "hsin-framing": { src: "/images/framing-workshop-mouldings.webp", alt: { en: "Wood mouldings and a frame on a workshop bench", zh: "工作台上的木線條與畫框" }, w: 1200, h: 675 },
  "cambridge-art": { src: "/images/ink-painting-studio.webp", alt: { en: "Ink paintings and brushes in a studio", zh: "畫室裡的水墨畫與毛筆" }, w: 1024, h: 1024 },
  "hsin-events": { src: "/images/gallery-exhibition-hall.webp", alt: { en: "An exhibition hall set up for an event", zh: "佈置好的展覽空間" }, w: 1200, h: 675 },
  "la-petite-elli": { src: "/images/herbal-tea-table.webp", alt: { en: "A cup of herbal tea with dried flowers", zh: "一杯草本茶與乾燥花" }, w: 1200, h: 720 },
};

function Band({ c, i, open, onToggle }: { c: Company; i: number; open: boolean; onToggle: () => void }) {
  const { t } = useLang();
  const photo = PHOTOS[c.id];
  const id = `band-${c.id}`;
  return (
    <li className="border-b border-white/15">
      <h3 className="m-0 font-sans text-[17px] [[data-lang=zh]_&]:font-sans [[data-lang=zh]_&]:tracking-normal">
        <button
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={id}
          className="group grid w-full grid-cols-[28px_minmax(0,1fr)_44px] items-center gap-3 py-5 text-left md:grid-cols-[56px_minmax(0,1fr)_minmax(0,220px)_44px] md:gap-6 md:py-6"
        >
          {/* the weft thread of this company */}
          <span className="relative block h-full min-h-[48px] w-[10px] justify-self-start overflow-hidden rounded-[2px] md:w-[14px]" style={{ background: c.thread }} aria-hidden="true">
            <span className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(15,21,38,.3)_0_1px,transparent_1px_6px)]" />
          </span>
          <span>
            <span className="block font-display text-[26px] leading-[1.15] text-white transition-colors group-hover:text-bronze-l md:text-[34px] [[data-lang=zh]_&]:font-[LXGW_WenKai_TC] [[data-lang=zh]_&]:font-bold">{t(c.name)}</span>
            <span className="mt-1 block text-[15px] text-mist">
              <span className="tnum">0{i + 1}</span> · {t(c.category)}{c.since ? <> · {t({ en: "since", zh: "創立於" })} <span className="tnum">{c.since}</span></> : null}
            </span>
          </span>
          <span className="hidden text-[16px] italic text-mist md:block [[data-lang=zh]_&]:not-italic">{t(c.tagline)}</span>
          <span className={`grid h-11 w-11 place-items-center rounded-full border border-white/30 transition-transform duration-300 ${open ? "rotate-45 border-bronze-l text-bronze-l" : ""}`} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.6" /></svg>
          </span>
        </button>
      </h3>
      <div id={id} role="region" className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="grid gap-8 pb-10 pl-[40px] md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-12 md:pl-[80px]">
            <div>
              <div className="inline-flex rounded-[4px] bg-cotton p-4">
                <img src={c.logo} alt={`${c.name.en} logo`} width={c.logoW} height={c.logoH} className={c.logoH > c.logoW * 0.8 ? "h-[96px] w-auto" : "h-[56px] w-auto md:h-[64px]"} loading="lazy" />
              </div>
              <p className="mt-6 max-w-[56ch] text-[17px] text-white/90">{t(c.desc)}</p>
              {c.services.length > 0 && (
                <ul className="mt-5 grid gap-2 text-[16px] text-mist sm:grid-cols-2">
                  {c.services.map((s) => <li key={s.en} className="mark-li [&::before]:!text-bronze-l">{t(s)}</li>)}
                </ul>
              )}
              {c.external ? (
                <a href={c.href} target="_blank" rel="noopener noreferrer" className="ulink mt-7 inline-block text-[17px] text-bronze-l">{t({ en: "Visit bluluma.com", zh: "前往 bluluma.com" })}</a>
              ) : (
                <FakeLink href={c.href} className="ulink mt-7 inline-block text-[17px] text-bronze-l">{t({ en: `More about ${c.name.en}`, zh: `了解${c.name.zh}` })}</FakeLink>
              )}
            </div>
            {photo && (
              <figure className="relative overflow-hidden rounded-[4px]">
                <img src={photo.src} alt={t(photo.alt)} width={photo.w} height={photo.h} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 h-[8px]" style={{ background: c.thread }} aria-hidden="true" />
              </figure>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

// Story: the five dates of the group as knots on one weft thread that draws itself across.
function Story() {
  const { t } = useLang();
  return (
    <section id="story" className="relative scroll-mt-20 overflow-hidden bg-cotton2 py-20 md:py-28">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-16">
          <FadeUp>
            <p className="label text-bronze-d">{t({ en: "Our story · 我們的故事", zh: "我們的故事 · Our story" })}</p>
            <h2 className={`mt-4 text-[40px] md:text-[60px] ${zhH2}`}>
              {t({ en: "Woven one year ", zh: "一年一年，" })}
              <em className="text-bronze-d [[data-lang=zh]_&]:not-italic">{t({ en: "at a time.", zh: "慢慢織成。" })}</em>
            </h2>
            <div className="mt-6 max-w-[58ch] space-y-4 text-[18px]">
              {STORY.map((s) => <p key={s.en}>{t(s)}</p>)}
            </div>
          </FadeUp>
          <FadeUp>
            <figure>
              <img src="/images/hsin-framing-trade-show-booth.webp" alt={t({ en: "Hsin Framing & Moulding in its early years, with a wall of moulding samples", zh: "欣欣畫框早年的展位，牆上是線條樣品" })} width={1200} height={828} loading="lazy" className="w-full rounded-[4px] object-cover" />
              <figcaption className="mt-3 text-[15px] text-slate">{t({ en: "Hsin Framing & Moulding, early years.", zh: "欣欣畫框，早年。" })}</figcaption>
            </figure>
          </FadeUp>
        </div>

        <ol className="relative mt-16 grid gap-8 md:mt-20 md:grid-cols-5 md:gap-6" aria-label={t({ en: "Timeline", zh: "大事記" })}>
          <span className="tl-thread absolute left-[11px] top-0 h-full w-[3px] bg-bronze md:left-0 md:top-[11px] md:h-[3px] md:w-full" aria-hidden="true" />
          {TIMELINE.map((x, i) => (
            <li key={x.year} className="relative pl-12 md:pl-0 md:pt-12">
              <span className="absolute left-0 top-0 grid h-[25px] w-[25px] place-items-center rounded-full border-[3px] border-bronze-d" style={{ background: COMPANIES[i]?.thread ?? "#A77D52" }} aria-hidden="true" />
              <p className="tnum font-display text-[34px] leading-none text-ink">{x.year}</p>
              <p className="mt-2 max-w-[26ch] text-[16px] text-slate">{t(x.t)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Leadership: the family, then Emily Lin. Her portrait tilts toward the cursor.
function Leadership() {
  const { t } = useLang();
  return (
    <section id="family" className="relative scroll-mt-20 overflow-hidden bg-cotton py-20 md:py-28">
      <div className="wrap grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <div className="relative">
          <img src="/images/lin-family-founders-gallery.webp" alt={t({ en: "The Lin family founders in a gallery", zh: "林氏家族創辦人在畫廊中" })} width={1084} height={673} loading="lazy" className="w-full rounded-[4px] object-cover" />
          <Tilt max={7} className="relative z-10 -mt-14 ml-auto mr-4 w-[46%] max-w-[230px] md:-mt-16">
            <figure className="rounded-[4px] bg-white p-2 shadow-[0_30px_60px_-30px_rgba(15,21,38,.5)]">
              <img src="/images/emily-lin-portrait.webp" alt="Emily Lin 林欣怡" width={726} height={988} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
              <figcaption className="px-1 pt-2 text-[15px] text-slate">Emily Lin · <span className="zh">{EMILY.zh}</span></figcaption>
            </figure>
          </Tilt>
        </div>
        <FadeUp>
          <p className="label text-bronze-d">{t({ en: "Leadership · 領導", zh: "領導 · Leadership" })}</p>
          <h2 className={`mt-4 text-[40px] md:text-[56px] ${zhH2}`}>{EMILY.name} <span className="zh text-bronze-d">{EMILY.zh}</span></h2>
          <p className="mt-2 text-[18px] text-slate">{t(EMILY.role)}</p>
          <p className="mt-6 max-w-[58ch] text-[18px]">{t(EMILY.bio)}</p>
          <ul className="mt-8 grid max-w-[620px] gap-4 border-t border-line pt-6">
            {EMILY.honours.map((h) => (
              <li key={h.t.en} className="mark-li text-[17px]">
                {h.year && <span className="tnum mr-2 font-semibold text-bronze-d">{h.year}</span>}{t(h.t)}
              </li>
            ))}
          </ul>
          <FakeLink href="/founder" className="ulink mt-8 inline-block text-[17px] text-ink">{t({ en: "The Lin family legacy", zh: "林氏家族傳承" })}</FakeLink>
        </FadeUp>
      </div>
    </section>
  );
}

// Culture: short band, the ink studio photo with a slow parallax and the woven edge.
function Culture() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-night text-white">
      <img src="/images/ink-painting-studio.webp" alt="" aria-hidden="true" width={1024} height={1024} loading="lazy" className="parallax absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,21,38,.95)_30%,rgba(15,21,38,.55))]" />
      <div className="wrap relative grid gap-8 py-20 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:py-28">
        <FadeUp>
          <p className="label text-bronze-l">{t({ en: "Community & culture · 文化社區", zh: "文化社區 · Community & culture" })}</p>
          <h2 className={`mt-4 max-w-[16ch] text-[40px] md:text-[58px] ${zhH2}`}>
            {t({ en: "Creative legacy ", zh: "透過藝術，" })}
            <em className="text-bronze-l [[data-lang=zh]_&]:not-italic">{t({ en: "through art.", zh: "延續創意傳承。" })}</em>
          </h2>
        </FadeUp>
        <FadeUp>
          <p className="max-w-[46ch] text-[18px] text-white/90">{t(CULTURE)}</p>
          <FakeLink href="/community" className="ulink mt-6 inline-block text-[17px] text-bronze-l">{t({ en: "Explore community & culture", zh: "探索文化社區" })}</FakeLink>
        </FadeUp>
      </div>
      <div className="selvedge thin relative" aria-hidden="true" />
    </section>
  );
}

function Contact() {
  const { t } = useLang();
  const { send, state: status } = useContact();
  const [type, setType] = useState(0);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    send({
      name: String(f.get("name") || ""),
      email: String(f.get("email") || ""),
      phone: String(f.get("phone") || ""),
      message: `[${ENQUIRY_TYPES[type].en}]${f.get("company") ? ` (${f.get("company")})` : ""}\n${String(f.get("message") || "")}`,
      company_website: String(f.get("company_website") || ""),
    });
  };
  const field = "mt-2 block w-full rounded-[4px] border border-line bg-white px-4 py-3 text-[17px] text-ink outline-none transition-colors focus:border-bronze";
  return (
    <section id="contact" className="relative scroll-mt-20 overflow-hidden bg-cotton py-20 md:py-28">
      <div className="mark-pattern pointer-events-none absolute inset-y-0 right-0 w-[40%] text-bronze opacity-[0.07] max-md:hidden" aria-hidden="true" />
      <div className="wrap relative grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <FadeUp>
          <p className="label text-bronze-d">{t({ en: "Contact · 聯繫", zh: "聯繫 · Contact" })}</p>
          <h2 className={`mt-4 text-[40px] md:text-[56px] ${zhH2}`}>
            {t({ en: "Let's start ", zh: "一起織出" })}
            <em className="text-bronze-d [[data-lang=zh]_&]:not-italic">{t({ en: "a new thread.", zh: "新的一線。" })}</em>
          </h2>
          <p className="mt-5 max-w-[42ch] text-[18px]">{t({ en: "General inquiries, partnerships and brand collaborations.", zh: "一般諮詢、合作諮詢與品牌合作諮詢。" })}</p>
          <dl className="mt-8 grid gap-5 border-t border-line pt-6 text-[17px]">
            <div><dt className="label !text-[13px] text-slate">{t({ en: "Email", zh: "電子郵件" })}</dt><dd className="mt-1"><a href={`mailto:${FACTS.email}`} className="ulink text-ink">{FACTS.email}</a></dd></div>
            <div><dt className="label !text-[13px] text-slate">{t({ en: "Based in", zh: "地點" })}</dt><dd className="mt-1">{t(FACTS.city)}</dd></div>
          </dl>
        </FadeUp>
        <div className="rounded-[6px] bg-white p-6 shadow-[0_30px_60px_-40px_rgba(15,21,38,.35)] md:p-10">
          {status === "done" ? (
            <div className="py-10 text-center" role="status">
              <Mark className="mx-auto h-14 text-bronze" />
              <p className="mt-5 font-display text-[30px] [[data-lang=zh]_&]:font-[LXGW_WenKai_TC]">{t({ en: "Thank you for your message.", zh: "感謝您的來信。" })}</p>
              <p className="mt-2 text-[17px] text-slate">{t({ en: "We will get back to you soon.", zh: "我們將盡快與您聯絡。" })}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate={false}>
              <fieldset>
                <legend className="text-[16px] font-semibold">{t({ en: "What is it about?", zh: "諮詢類別" })}</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ENQUIRY_TYPES.map((x, i) => (
                    <label key={x.en} className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 text-[16px] transition-colors ${type === i ? "border-indigo bg-indigo text-white" : "border-line text-ink hover:border-ink"}`}>
                      <input type="radio" name="type" value={i} checked={type === i} onChange={() => setType(i)} className="sr-only" />
                      {t(x)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-[16px] font-semibold">{t({ en: "Name", zh: "姓名" })} *<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
                <label className="text-[16px] font-semibold">{t({ en: "Email", zh: "電子郵件" })} *<input name="email" type="email" required maxLength={255} autoComplete="email" className={field} /></label>
                <label className="text-[16px] font-semibold">{t({ en: "Phone", zh: "電話" })}<input name="phone" type="tel" maxLength={30} autoComplete="tel" className={field} /></label>
                <label className="text-[16px] font-semibold">{t({ en: "Company / organization", zh: "公司／組織" })}<input name="company" maxLength={150} autoComplete="organization" className={field} /></label>
              </div>
              <label className="mt-5 block text-[16px] font-semibold">{t({ en: "Message", zh: "訊息" })} *<textarea name="message" required rows={5} maxLength={2000} className={`${field} resize-y`} /></label>
              <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              {status === "error" && <p className="mt-4 text-[16px] text-madder" role="alert">{t({ en: "Something went wrong. Please try again, or email us.", zh: "發生錯誤，請再試一次，或直接寄電子郵件給我們。" })}</p>}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Magnetic><button type="submit" disabled={status === "sending"} className="btn btn-indigo disabled:opacity-60">{status === "sending" ? t({ en: "Sending…", zh: "發送中…" }) : t({ en: "Send message", zh: "發送訊息" })}</button></Magnetic>
                <span className="text-[15px] text-slate">{t({ en: "Or write to", zh: "或寄信至" })} <a href={`mailto:${FACTS.email}`} className="ulink">{FACTS.email}</a></span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
