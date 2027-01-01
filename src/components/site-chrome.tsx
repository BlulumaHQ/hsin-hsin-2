import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { PREVIEW_MODE } from "@/lib/site";
import { PREVIEW_OWNER } from "@/lib/preview";
import { BRANDS3, FACTS, FAMILY, MENU } from "@/lib/facts";
import { LangProvider, useLang } from "@/lib/i18n";
import { Logo, Mark } from "@/components/logo";
import { MARK } from "@/lib/logo-paths";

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
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {MENU.map((m) => (
            <a key={m.href} href={m.href} className="text-[17px] text-white/90 no-underline transition-colors hover:text-bronze-l">{t(m.label)}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-4">
          <LangSwitch />
          <a href="#contact" className="btn btn-bronze !min-h-[44px] !px-5 !text-[15px] max-md:hidden">{t({ en: "Get in touch", zh: "聯繫我們" })}</a>
          <button
            className="grid h-11 w-11 place-items-center lg:hidden"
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
        <nav className="wrap border-t border-white/10 pb-7 pt-2 lg:hidden" aria-label="Mobile">
          {MENU.map((m) => (
            <a key={m.href} href={m.href} onClick={() => setOpen(false)} className="block border-b border-white/10 py-4 font-display text-[26px] leading-tight text-white no-underline">{t(m.label)}</a>
          ))}
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-bronze mt-5 w-full">{t({ en: "Get in touch", zh: "聯繫我們" })}</a>
        </nav>
      )}
    </header>
  );
}

// Footer: the motto set large beside the client's own mark.
export function SiteFooter() {
  const { t } = useLang();
  const year = new Date().getFullYear();
  const link = "no-underline hover:text-bronze-l";
  return (
    <footer className="relative overflow-hidden bg-night text-white">
      <Mark className="pointer-events-none absolute -bottom-[16%] -right-[4%] h-[96%] text-bronze opacity-[0.16] max-md:-right-[30%] max-md:h-[56%]" />
      <div className="wrap relative grid gap-12 pb-12 pt-16 md:grid-cols-[1.3fr_1fr] md:gap-14 md:pb-20 md:pt-28">
        <div>
          <p className="zh text-[40px] leading-[1.15] tracking-[0.04em] text-white md:text-[76px]">專業・創新・非凡</p>
          <p className="mt-3 text-[18px] text-mist">{t({ en: "Professional · Innovative · Extraordinary — Rooted in Value.", zh: "為價值而生。永續經營，世代傳承。" })}</p>
          <a href={`mailto:${FACTS.email}`} className="mt-8 inline-block font-display text-[30px] text-bronze-l no-underline hover:text-white md:text-[40px]">{FACTS.email}</a>
          <p className="mt-1 text-[17px] text-mist">{t(FACTS.city)}</p>
        </div>
        <ul className="grid content-start gap-3 text-[18px]">
          {BRANDS3.map((b) => <li key={b.id}><a href={`#${b.id}`} className={`${link} font-semibold`}>{t(b.name)}</a></li>)}
          {FAMILY.map((c) => <li key={c.id}><a href={c.href} target="_blank" rel="noopener noreferrer" className={`${link} text-mist`}>{t(c.name)}</a></li>)}
        </ul>
      </div>
      <div className="relative border-t border-white/10">
        <div className="wrap flex flex-col gap-1.5 py-6 text-[15px] text-mist md:flex-row md:flex-wrap md:justify-between">
          <span>© {year} {t(FACTS.group)}. {t({ en: "All rights reserved.", zh: "版權所有。" })}</span>
          <span>{t({ en: "Web design by", zh: "網站設計：" })} <a href={PREVIEW_OWNER.url} className="ulink text-white">{PREVIEW_OWNER.name}</a></span>
          {PREVIEW_MODE && <span className="w-full">{t({ en: "Design preview of the new hsinhsin.ca.", zh: "hsinhsin.ca 新版設計預覽。" })}</span>}
        </div>
      </div>
    </footer>
  );
}

export function Loader() {
  return (
    <div className="ld-sheet" aria-hidden="true">
      <div className="ld-box">
        <svg viewBox="311 180 458 400">
          <g fill="#D7AE80">{MARK.map((d, i) => <path key={i} className="bar" d={d} />)}</g>
        </svg>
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
