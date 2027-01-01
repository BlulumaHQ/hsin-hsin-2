import { useState, type FormEvent } from "react";
import { Layout } from "@/components/site-chrome";
import { Hero } from "@/components/hero";
import { Mark } from "@/components/logo";
import { ABOUT, BRANDS3, ENQUIRY_TYPES, FACTS, FAMILY, HERITAGE, LIVE, QUOTE, type Brand } from "@/lib/facts";
import { useLang } from "@/lib/i18n";
import { useContact } from "@/lib/use-contact";

const zhH2 = "[[data-lang=zh]_&]:text-[32px] md:[[data-lang=zh]_&]:text-[46px]";
const ext = (href: string) => (href.startsWith("http") ? { href, target: "_blank", rel: "noopener noreferrer" } : { href });

export function Home() {
  return (
    <Layout>
      <Hero />
      <Intro />
      <div className="bg-indigo text-white">
        <div className="wrap pb-12 pt-20 md:pb-16 md:pt-28">
          <h2 className={`max-w-[14ch] text-[44px] md:text-[80px] ${zhH2}`}>{<Three />}</h2>
        </div>
        {BRANDS3.map((b, i) => <Feature key={b.id} b={b} flip={i % 2 === 1} light={i === 1} />)}
      </div>
      <Family />
      <Heritage />
      <Contact />
    </Layout>
  );
}

function Three() {
  const { t } = useLang();
  return <>{t({ en: "Three brands. One family standard.", zh: "三個品牌，同一個家族標準" })}</>;
}

function Intro() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-cotton">
      <div className="wrap grid gap-10 py-20 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-20 md:py-28">
        <div>
          <h2 className={`max-w-[17ch] text-[40px] md:text-[64px] ${zhH2}`}>{t({ en: "A Vancouver family enterprise, two generations strong.", zh: "溫哥華家族企業，兩代傳承" })}</h2>
          <p className="mt-8 max-w-[58ch] text-[19px] leading-[1.7]">{t(ABOUT)}</p>
        </div>
        <figure className="self-end">
          <img src="/images/emily-lin.webp" alt="Emily Lin 林欣怡" width={750} height={1000} loading="lazy" className="aspect-[5/6] w-full object-cover object-top" />
          <blockquote className="mt-6 font-display text-[26px] leading-[1.25] zh-q">{t(QUOTE)}</blockquote>
          <figcaption className="mt-3 text-[17px] text-slate">Emily Lin, {t({ en: "CEO, HSIN HSIN", zh: "欣欣企業 執行長" })}</figcaption>
        </figure>
      </div>
    </section>
  );
}

// One brand = one full-width band: photo to the edge on one side, its own logo and words on the other.
function Feature({ b, flip, light }: { b: Brand; flip: boolean; light: boolean }) {
  const { t } = useLang();
  return (
    <section id={b.id} className={`scroll-mt-[64px] md:scroll-mt-[88px] lg:grid lg:min-h-[740px] lg:grid-cols-2 ${light ? "bg-cotton2 text-ink" : ""}`}>
      <div className={`relative max-lg:aspect-[16/10] ${flip ? "lg:order-2" : ""}`}>
        <img src={b.img} alt={t(b.alt)} width={1200} height={670} loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${b.id === "shinya" ? "object-[78%_50%]" : ""}`} />
      </div>
      <div className={`flex flex-col justify-center px-5 py-14 md:px-12 lg:py-20 ${flip ? "lg:pl-[max(48px,calc((100vw-1280px)/2+48px))] lg:pr-20" : "lg:pl-20 lg:pr-[max(48px,calc((100vw-1280px)/2+48px))]"}`}>
        <div className={light ? "" : "self-start bg-white px-5 py-4"}>
          <img src={b.logo} alt={t(b.name)} width={b.logoW} height={b.logoH} loading="lazy" className={light ? "h-[84px] w-auto mix-blend-multiply" : "h-[58px] w-auto"} />
        </div>
        <h3 className="mt-9 max-w-[17ch] text-[36px] md:text-[52px] [[data-lang=zh]_&]:text-[30px] md:[[data-lang=zh]_&]:text-[40px]">{t(b.head)}</h3>
        <p className={`mt-6 max-w-[54ch] text-[18px] ${light ? "" : "text-white/85"}`}>{t(b.body)}</p>
        <ul className="mt-7 grid max-w-[560px]">
          {b.points.map((x) => <li key={x.en} className={`border-t py-3 text-[18px] ${light ? "border-ink/25" : "border-white/25"}`}>{t(x)}</li>)}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a {...ext(b.primary.href)} className={`btn ${light ? "btn-indigo" : "btn-bronze"}`}>{t(b.primary.label)}</a>
          <a {...ext(b.secondary.href)} className={`ulink text-[17px] ${light ? "text-ink" : "text-bronze-l"}`}>{t(b.secondary.label)}</a>
        </div>
      </div>
    </section>
  );
}

function Family() {
  const { t } = useLang();
  return (
    <section id="family" className="scroll-mt-20 bg-cotton py-20 md:py-28">
      <div className="wrap">
        <h2 className={`max-w-[20ch] text-[38px] md:text-[56px] ${zhH2}`}>{t({ en: "Culture, lifestyle and design, close to home.", zh: "文化、生活與設計，貼近日常" })}</h2>
        <ul className="mt-12 grid border-t border-ink md:mt-16 md:grid-cols-3">
          {FAMILY.map((c, i) => (
            <li key={c.id} className={`border-ink/25 max-md:border-b ${i ? "md:border-l" : ""}`}>
              <a {...ext(c.href)} className={`group flex h-full flex-col py-9 no-underline md:px-9 ${i ? "" : "md:pl-0"}`}>
                <span className="flex h-[92px] items-center"><img src={c.logo} alt={t(c.name)} width={c.logoW} height={c.logoH} loading="lazy" className={c.logoH > c.logoW * 0.8 ? "h-[92px] w-auto mix-blend-multiply" : "h-auto w-[190px] mix-blend-multiply"} /></span>
                <h3 className="mt-8 text-[28px]">{t(c.name)}</h3>
                <p className="mt-3 flex-1 text-[17px]">{t(c.desc)}</p>
                <span className="ulink mt-6 self-start text-[17px]">{t({ en: "Learn more", zh: "了解更多" })}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Heritage() {
  const { t } = useLang();
  return (
    <section id="story" className="relative scroll-mt-20 overflow-hidden bg-indigo text-white">
      <div className="lg:grid lg:grid-cols-[7fr_6fr]">
        <figure className="relative">
          <img src="/images/hsin-framing-trade-show-booth.webp" alt={t({ en: "Hsin Framing & Moulding in its early years, with a wall of moulding samples", zh: "欣欣畫框早年的展位，牆上是線條樣品" })} width={1200} height={828} loading="lazy" className="h-full w-full object-cover" />
        </figure>
        <div className="relative flex flex-col justify-center px-5 py-16 md:px-12 lg:py-24 lg:pl-20 lg:pr-[max(48px,calc((100vw-1280px)/2+48px))]">
          <Mark className="pointer-events-none absolute -bottom-[10%] right-[-12%] h-[80%] text-bronze opacity-[0.13]" />
          <p className="relative font-display text-[clamp(96px,12vw,188px)] leading-[.8] tracking-[-.04em] text-bronze-l">1995</p>
          <h2 className={`relative mt-10 text-[40px] md:text-[58px] ${zhH2}`}>{t({ en: "Built frame by frame.", zh: "一框一框，做出來的家業" })}</h2>
          <p className="relative mt-6 max-w-[52ch] text-[18px] text-white/85">{t(HERITAGE)}</p>
          <a {...ext(`${LIVE}/founder`)} className="ulink relative mt-8 self-start text-[17px] text-bronze-l">{t({ en: "Read our family story", zh: "閱讀家族故事" })}</a>
        </div>
      </div>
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
      <div className="wrap relative grid gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <div>
                    <h2 className={`text-[40px] md:text-[58px] ${zhH2}`}>
            {t({ en: "Tell us what you need. We'll connect you with the right brand.", zh: "告訴我們你的需要，我們為你找對的品牌" })}
          </h2>
          <p className="mt-5 max-w-[42ch] text-[18px]">{t({ en: "AI automation, an event, an MBA, or a partnership — one message reaches our whole family.", zh: "AI 自動化、活動策劃、MBA 課程或合作提案，一封訊息就能找到我們全家。" })}</p>
          <dl className="mt-8 grid gap-5 border-t border-line pt-6 text-[17px]">
            <div><dt className="text-[16px] text-slate">{t({ en: "Email", zh: "電子郵件" })}</dt><dd className="mt-1"><a href={`mailto:${FACTS.email}`} className="ulink text-ink">{FACTS.email}</a></dd></div>
            <div><dt className="text-[16px] text-slate">{t({ en: "Based in", zh: "地點" })}</dt><dd className="mt-1">{t(FACTS.city)}</dd></div>
          </dl>
        </div>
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
                <button type="submit" disabled={status === "sending"} className="btn btn-indigo disabled:opacity-60">{status === "sending" ? t({ en: "Sending…", zh: "發送中…" }) : t({ en: "Send message", zh: "發送訊息" })}</button>
                <span className="text-[15px] text-slate">{t({ en: "Or write to", zh: "或寄信至" })} <a href={`mailto:${FACTS.email}`} className="ulink">{FACTS.email}</a></span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
