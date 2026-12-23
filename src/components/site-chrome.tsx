import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { PREVIEW_MODE } from "@/lib/site";
import { PREVIEW_OWNER } from "@/lib/preview";
import { COMPANIES, FACTS, MENU } from "@/lib/facts";
import { LangProvider, useLang } from "@/lib/i18n";
import { FakeLink } from "@/components/fake-link";
import { Logo, Mark } from "@/components/logo";
import { Fringe } from "@/components/fringe";
import { MARK, WORD } from "@/lib/logo-paths";

function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <button
      onClick={() => setLang(lang === "en" ? "zh" : "en")}
      className="grid h-11 min-w-11 place-items-center rounded-full border border-white/30 px-3 text-[15px] font-semibold text-white transition-colors hover:border-bronze-l hover:text-bronze-l"
      aria-label={lang === "en" ? "切換至中文" : "Switch to English"}
      lang={lang === "en" ? "zh-Hant" : "en"}
    >
      {lang === "en" ? "中文" : "EN"}
    </button>
  );
}

// Header: indigo bar so the bronze logo reads; logo 60px desktop / 42px phone, shrink-0.
// Language switch sits outside the menu button.
export function SiteHeader() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(scrollY > 12);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`sticky top-0 z-40 bg-indigo text-white transition-shadow duration-300 ${solid || open ? "shadow-[0_12px_30px_-18px_rgba(0,0,0,.7)]" : ""}`}>
      <div className="wrap flex h-[64px] items-center justify-between gap-4 md:h-[88px]">
        <Link to="/" className="flex h-[42px] shrink-0 items-center no-underline md:h-[60px]" aria-label={t({ en: "HSIN HSIN 欣欣企業, home", zh: "欣欣企業 首頁" })}>
          <Logo className="h-full" />
        </Link>
        <nav className="hidden items-center gap-7 xl:flex" aria-label="Main">
          {MENU.map((m) => (
            <FakeLink key={m.href} href={m.href} className="text-[16px] text-white/90 no-underline transition-colors hover:text-bronze-l">{t(m.label)}</FakeLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-4">
          <LangSwitch />
          <a href="#contact" className="btn btn-bronze !min-h-[44px] !px-5 !text-[15px] max-md:hidden">{t({ en: "Get in touch", zh: "聯繫我們" })}</a>
          <button
            className="grid h-11 w-11 place-items-center xl:hidden"
            aria-label={open ? t({ en: "Close menu", zh: "關閉選單" }) : t({ en: "Open menu", zh: "開啟選單" })}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3.5 w-6" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-[2px] w-6 bg-white transition-transform duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-3 h-[2px] w-6 bg-bronze-l transition-transform duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="wrap border-t border-white/10 pb-7 pt-2 xl:hidden" aria-label="Mobile">
          {MENU.map((m, i) => (
            <FakeLink key={m.href} href={m.href} className="flex items-center justify-between border-b border-white/10 py-4 text-[20px] text-white no-underline">
              {t(m.label)}<span className="h-[3px] w-8 rounded-full" style={{ background: COMPANIES[i % COMPANIES.length].thread }} aria-hidden="true" />
            </FakeLink>
          ))}
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-bronze mt-5 w-full">{t({ en: "Get in touch", zh: "聯繫我們" })}</a>
        </nav>
      )}
    </header>
  );
}

// Footer: the finished cloth. A woven selvedge on top, the motto set large, and the loose warp
// ends hanging at the bottom as a fringe the cursor can brush.
export function SiteFooter() {
  const { t } = useLang();
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-night text-white">
      <div className="selvedge !h-[26px]" aria-hidden="true" />
      <div className="wrap relative grid gap-10 pb-8 pt-12 md:grid-cols-[1.3fr_1fr] md:gap-14 md:pb-12 md:pt-20">
        <div>
          <p className="zh text-[40px] leading-[1.15] tracking-[0.06em] text-white md:text-[72px]">專業・創新・非凡</p>
          <p className="mt-2 text-[17px] text-mist">{t({ en: "Professional · Innovative · Extraordinary — Rooted in Value.", zh: "為價值而生。永續經營，世代傳承。" })}</p>
          <a href={`mailto:${FACTS.email}`} className="mt-7 inline-block font-display text-[30px] text-bronze-l no-underline hover:text-white md:text-[40px]">{FACTS.email}</a>
          <p className="mt-1 text-[17px] text-mist">{t(FACTS.city)}</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="max-sm:hidden">
            <p className="label mb-4 !text-[13px] text-mist">{t({ en: "Companies", zh: "旗下企業" })}</p>
            <ul className="grid gap-2 text-[16px]">
              {COMPANIES.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                  <span className="h-[3px] w-5 shrink-0 rounded-full" style={{ background: c.thread }} aria-hidden="true" />
                  {c.external ? <a href={c.href} target="_blank" rel="noopener noreferrer" className="no-underline hover:text-bronze-l">{t(c.name)}</a> : <FakeLink href={c.href} className="no-underline hover:text-bronze-l">{t(c.name)}</FakeLink>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-4 !text-[13px] text-mist">{t({ en: "Pages", zh: "頁面" })}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[16px] sm:grid sm:gap-2">
              {MENU.map((m) => (
                <li key={m.href}><FakeLink href={m.href} className="no-underline hover:text-bronze-l">{t(m.label)}</FakeLink></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="wrap flex flex-col gap-1.5 py-5 text-[15px] text-mist md:flex-row md:flex-wrap md:justify-between">
          <span>© {year} {t(FACTS.group)}. {t({ en: "All rights reserved.", zh: "版權所有。" })}</span>
          <span>{t({ en: "Web design by", zh: "網站設計：" })} <a href={PREVIEW_OWNER.url} className="ulink text-white">{PREVIEW_OWNER.name}</a></span>
          <span className="w-full">{t({ en: "Design concept for portfolio purposes only. Not the official website of Hsin Hsin.", zh: "此為作品集設計概念，並非欣欣企業的官方網站。" })}</span>
          {PREVIEW_MODE && <span className="w-full">{t({ en: `Design preview. All images and design © ${PREVIEW_OWNER.name} until purchase.`, zh: `設計預覽。所有圖片與設計在購買前版權屬 ${PREVIEW_OWNER.name}。` })}</span>}
        </div>
      </div>
      <div className="relative h-[70px] md:h-[96px]">
        <div className="absolute inset-x-0 top-0 h-[6px] bg-indigo2" aria-hidden="true" />
        <Fringe className="absolute inset-x-0 top-[6px] h-[calc(100%-6px)] w-full" />
        <Mark className="pointer-events-none absolute bottom-3 right-5 h-9 text-bronze opacity-60 md:right-12" />
      </div>
    </footer>
  );
}

export function Loader() {
  return (
    <div className="ld-sheet" aria-hidden="true">
      <div className="ld-box">
        <svg viewBox="311 180 458 519">
          <g fill="#A77D52">{MARK.map((d, i) => <path key={i} className="bar" d={d} />)}</g>
          <g className="word" fill="#A77D52">{WORD.map((d, i) => <path key={i} d={d} />)}</g>
        </svg>
        <div className="ld-wefts">
          {COMPANIES.map((c, i) => <i key={c.id} style={{ background: c.thread, animationDelay: `${1.05 + i * 0.12}s` }} />)}
        </div>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <LangProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </LangProvider>
  );
}
