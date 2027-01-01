import { Link } from "@tanstack/react-router";
import { Mark } from "@/components/logo";
import { FACTS } from "@/lib/facts";
import { useLang } from "@/lib/i18n";

export function NotFound() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-indigo text-white">
      <Mark className="pointer-events-none absolute -right-[4%] top-[8%] h-[120%] text-bronze opacity-25" />
      <div className="wrap relative flex min-h-[620px] flex-col justify-center py-16">
        <h1 className="max-w-[12ch] text-[48px] md:text-[84px]">{t({ en: "This page isn't here.", zh: "找不到這個頁面。" })}</h1>
        <p className="mt-5 max-w-[44ch] text-[18px] text-mist">{t({ en: "Head back to the homepage, or write to us.", zh: "請回到首頁，或寫信給我們。" })}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-bronze">{t({ en: "Back to the homepage", zh: "回到首頁" })}</Link>
          <a href={`mailto:${FACTS.email}`} className="btn btn-line-l">{FACTS.email}</a>
        </div>
      </div>
    </section>
  );
}
