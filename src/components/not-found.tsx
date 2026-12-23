import { Link } from "@tanstack/react-router";
import { Loom } from "@/components/loom";
import { FACTS } from "@/lib/facts";
import { useLang } from "@/lib/i18n";

// 404: a dropped thread. One warp thread has snapped, and the cloth stops there.
export function NotFound() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-indigo text-white">
      <div className="weave-tex absolute inset-0" aria-hidden="true" />
      <Loom mode="broken" labels={false} from={0.5} className="absolute inset-0 h-full w-full max-md:opacity-40" />
      <div className="wrap relative flex min-h-[560px] flex-col justify-center py-16 md:w-[50%] md:max-w-none md:mx-0 lg:pl-[max(48px,calc((100vw-1280px)/2+48px))]">
        <p className="label text-bronze-l">{t({ en: "Error 404", zh: "錯誤 404" })}</p>
        <h1 className="mt-4 max-w-[14ch] text-[44px] md:text-[64px] [[data-lang=zh]_&]:text-[34px] md:[[data-lang=zh]_&]:text-[50px]">{t({ en: "A thread has dropped here.", zh: "這裡斷了一根線。" })}</h1>
        <p className="mt-5 max-w-[44ch] text-[18px] text-mist">{t({ en: "The page you were looking for isn't here. Head back to the homepage, or write to us.", zh: "您要找的頁面不存在。請回到首頁，或寫信給我們。" })}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-bronze">{t({ en: "Back to the homepage", zh: "回到首頁" })}</Link>
          <a href={`mailto:${FACTS.email}`} className="btn btn-line-l">{FACTS.email}</a>
        </div>
      </div>
    </section>
  );
}
