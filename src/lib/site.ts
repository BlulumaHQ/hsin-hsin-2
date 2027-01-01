// ── 每個新站只改這個檔 ───────────────────────────────────────────
// SITE_URL drives canonical, OG URLs and the sitemap. Preview stage uses
// https://<slug>.designpreview.dev; switch to the client domain at Pre-launch.
export const SITE_URL = "https://hsin-hsin-2.designpreview.dev";
export const SITE_SLUG = "hsin-hsin-2"; // = repo name = Worker name
export const SITE_NAME = "HSIN HSIN 欣欣企業";
export const SITE_LANG = "en";
export const HOME_DESCRIPTION =
  "HSIN HSIN is a Vancouver family enterprise since 1995. Our brands: Shinya AI automation for businesses, HSIN HSIN Events & PR, and Cloud Nine College online MBA.";
export const OG_IMAGE = "/images/og-image.jpg"; // 1200×630, homepage only

// ── Preview mode（寄給潛在客戶看的 preview）───────────────────────────
// true  = 低解析圖（images-src → 1200px）、到期自動下架、右鍵/拖曳存圖關閉、
//         footer 版權聲明、全站 noindex。
// false = 正式上線：以上全部拿掉，圖片改出高解析。上線時一定要改成 false。
export const PREVIEW_MODE = true;
// 到期日（溫哥華時間，這天結束後下架）。第一次部署時設成「今天 + 14 天」。
// 被拒絕、要提早下架：改成今天以前的日期再部署。
export const PREVIEW_EXPIRES = "2027-01-31";

// Which of Sony's companies built this site → footer credit.
export type BrandKey = "bluluma" | "sonykun" | "swiftlift" | "swiftsite" | "shinya" | "none";
export const BUILT_BY: BrandKey = "bluluma";

export const BRANDS: Record<Exclude<BrandKey, "none">, { name: string; url: string }> = {
  bluluma: { name: "Bluluma Design", url: "https://bluluma.com" },
  sonykun: { name: "Sonykun Design", url: "https://sonykundesign.com" },
  swiftlift: { name: "SwiftLift", url: "https://swiftlift.app" },
  swiftsite: { name: "SwiftSite", url: "https://swiftsite.ca" },
  shinya: { name: "Shinya AI & Digital Solutions", url: "https://shinya.ai" },
};

// Contact form: where enquiries go once the client's Resend is connected.
export const FORM_TO = "info@hsinhsin.ca"; // from the old preview; mail goes out only once the client's own Resend key is set
export const FORM_FROM = "HSIN HSIN Website <hello@send.example.com>"; // client's verified Resend domain

// Only the homepage exists today (sitemap). Menu links to future pages are placeholders.
export const NAV = [{ href: "/", label: "Home" }] as const;
