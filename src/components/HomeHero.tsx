// Hero 工廠 — H01 Flow Field for HSIN HSIN (editorial version, bilingual via LanguageContext)
import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { HeroStage, type HeroSlide } from "@/components/hero-stage";

import heroSlide1 from "@/assets/hero-slide-1.jpg";
import heroSlide2 from "@/assets/hero-slide-2.jpg";
import heroSlide3 from "@/assets/hero-slide-3.jpg";

// The home header is fixed and transparent (h-20 / md:h-24) and sits over the hero,
// so the hero height = Hero工廠 target + header (80 / md:96) and the copy is padded below it.
const HERO_H =
  "h-[max(520px,min(640px,calc(100svh-120px)))] md:h-[min(calc(70svh+96px),736px)] lg:h-[max(556px,min(calc(80svh+96px),846px,calc(100svh-64px)))]";

const WARM = "hsl(24 30% 72%)"; // brand warm-light, lifted for contrast on dark

type Cta = { to: string; label: string };

function Copy({
  eyebrow, title, body, primary, secondary, main = false, zh,
}: {
  eyebrow: string; title: ReactNode; body: string; primary: Cta; secondary?: Cta; main?: boolean; zh: boolean;
}) {
  const H = main ? "h1" : "h2";
  return (
    <div className="flex h-full flex-col justify-center px-6 pb-16 pt-24 sm:px-12 md:pt-28 lg:px-20">
      <p data-hero-in className="mb-5 flex items-center gap-3 font-sans text-[11px] font-medium uppercase tracking-[0.3em]" style={{ color: WARM }}>
        <span className="h-px w-10" style={{ background: WARM }} />
        {eyebrow}
      </p>
      <H
        data-hero-title
        className={`max-w-[760px] text-primary-foreground ${
          zh
            ? "font-chinese text-[clamp(2.1rem,5vw,4.2rem)] font-semibold leading-[1.2] tracking-[0.04em]"
            : "font-display text-[clamp(2.5rem,6.4vw,6rem)] font-semibold leading-[0.95] tracking-[-0.03em]"
        }`}
      >
        {title}
      </H>
      <p data-hero-in className="mt-6 max-w-md text-sm font-light leading-relaxed tracking-wide text-primary-foreground/75 md:text-base">
        {body}
      </p>
      <div data-hero-in className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          to={primary.to}
          className="inline-flex items-center gap-2 bg-primary-foreground px-7 py-3.5 font-sans text-[13px] font-medium tracking-wide text-primary transition-opacity hover:opacity-90"
        >
          {primary.label} <ArrowRight className="h-4 w-4" />
        </Link>
        {secondary && (
          <Link
            to={secondary.to}
            className="inline-flex items-center border border-primary-foreground/40 px-7 py-3.5 font-sans text-[13px] font-medium tracking-wide text-primary-foreground/85 transition-colors hover:border-primary-foreground hover:text-primary-foreground"
          >
            {secondary.label}
          </Link>
        )}
      </div>
    </div>
  );
}

export default function HomeHero() {
  const { lang, t } = useLanguage();
  const zh = lang === "zh";

  const slides = useMemo<HeroSlide[]>(
    () => [
      {
        kind: "designed",
        canvas: "flow",
        reveal: "fade",
        textFx: "chars",
        content: (
          <Copy
            main
            zh={zh}
            eyebrow={t("HSIN HSIN · Vancouver family enterprise", "欣欣企業 · 溫哥華家族企業")}
            title={zh ? <>設計、文化<br />與品牌動態</> : <>Design, Culture<br />&amp; Brand in Motion</>}
            body={t(
              "Connecting creativity with business through thoughtful design — across framing, art, events and lifestyle brands.",
              "透過精心設計，將創意與商業連結——橫跨畫框、藝術、活動與生活品牌。",
            )}
            primary={{ to: "/companies", label: t("Our Companies", "旗下企業") }}
            secondary={{ to: "/about", label: t("About HSIN HSIN", "關於欣欣") }}
          />
        ),
      },
      {
        kind: "photo",
        src: heroSlide2,
        alt: t("Custom picture frame being made in a traditional framing workshop", "傳統畫框工坊中正在製作的訂製畫框"),
        reveal: "shutters",
        textFx: "blur",
        content: (
          <Copy
            zh={zh}
            eyebrow={t("01 · HSIN Framing", "01 · 欣欣畫框")}
            title={zh ? <>植根於傳承的<br />工藝精神</> : <>Craftsmanship<br />Rooted in Heritage</>}
            body={t(
              "Decades of material knowledge, frame by frame, shaping value that lasts.",
              "數十年的材料知識，一框一框，塑造長久的價值。",
            )}
            primary={{ to: "/companies/hsin-framing", label: t("HSIN Framing", "認識欣欣畫框") }}
            secondary={{ to: "/founder", label: t("Our Founders", "創辦人的故事") }}
          />
        ),
      },
      {
        kind: "photo",
        src: heroSlide3,
        alt: t("Abstract fluid painting in progress in an art studio", "藝術工作室中創作中的流體抽象畫"),
        reveal: "circle",
        textFx: "lines",
        content: (
          <Copy
            zh={zh}
            eyebrow={t("02 · Cambridge Art Center", "02 · 劍橋藝術中心")}
            title={zh ? <>透過藝術，<br />延續創意傳承</> : <>Creative Legacy<br />Through Art</>}
            body={t(
              "Carrying creative knowledge into the next generation, one class at a time.",
              "一堂一堂課，把創意知識傳遞給下一代。",
            )}
            primary={{ to: "/companies/cambridge-art", label: t("Explore Classes", "探索課程") }}
            secondary={{ to: "/community", label: t("Community", "社區活動") }}
          />
        ),
      },
      {
        kind: "photo",
        src: heroSlide1,
        alt: t("Branding and event design installation at a gallery exhibition", "藝廊展覽中的品牌與活動設計布置"),
        reveal: "diagonal",
        textFx: "words",
        content: (
          <Copy
            zh={zh}
            eyebrow={t("03 · HSIN HSIN Events & PR", "03 · 欣欣向榮活動策劃")}
            title={zh ? <>讓品牌，<br />被看見、被記得</> : <>Brands Seen,<br />Stories Remembered</>}
            body={t(
              "Exhibitions, launches and cultural events, designed end to end. Tell us what you are planning.",
              "展覽、品牌發表與文化活動，從設計到執行一手包辦。告訴我們你的計畫。",
            )}
            primary={{ to: "/contact", label: t("Start a Conversation", "與我們聯繫") }}
            secondary={{ to: "/companies/hsin-events", label: t("Events & PR", "活動策劃") }}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang],
  );

  return (
    <HeroStage
      key={lang}
      slides={slides}
      className={`bg-primary ${HERO_H}`}
      overlay="linear-gradient(90deg, rgba(28,24,21,.82) 0%, rgba(28,24,21,.55) 45%, rgba(28,24,21,.25) 100%), linear-gradient(180deg, rgba(28,24,21,.45) 0%, rgba(28,24,21,0) 22%)"
      designedBg="radial-gradient(110% 90% at 85% 30%, hsl(24 22% 30%) 0%, hsl(26 8% 19%) 55%, hsl(26 8% 13%) 100%)"
      canvasColor="hsl(24 35% 70%)"
      accent="hsl(24 30% 72%)"
    />
  );
}
