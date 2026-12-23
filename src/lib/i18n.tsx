import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { T } from "@/lib/facts";

// English first (same as the old preview); 中文 on the same URL through the header switch.
export type Lang = "en" | "zh";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (x: T) => string }>({
  lang: "en",
  setLang: () => {},
  t: (x) => x.en,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("en");
  useEffect(() => {
    try { if (localStorage.getItem("hh-lang") === "zh") set("zh"); } catch { /* private mode */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.documentElement.dataset.lang = lang;
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    set(l);
    try { localStorage.setItem("hh-lang", l); } catch { /* ignore */ }
  }, []);
  const t = useCallback((x: T) => (lang === "zh" ? x.zh : x.en), [lang]);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
/** Inline pair: tr("Hello", "你好") */
export const pair = (en: string, zh: string): T => ({ en, zh });
