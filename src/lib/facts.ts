// Every fact here comes from the live site hsinhsin.ca (repo hsinhsin: src/pages/Index.tsx,
// src/components/HomeHero.tsx, src/data/companies.ts) or the companies' own logos. Nothing invented:
// no phone number, no reviews, no client names, no revenue.
export type T = { en: string; zh: string };
const p = (en: string, zh: string): T => ({ en, zh });

export const FACTS = {
  name: "HSIN HSIN",
  zhName: "欣欣企業",
  group: p("HSIN HSIN Family Enterprise Group", "欣欣家族企業集團"),
  email: "info@hsinhsin.ca",
  city: p("Vancouver, BC, Canada", "加拿大卑詩省溫哥華"),
  founded: "1995",
  motto: p("Professional · Innovative · Extraordinary — Rooted in Value.", "專業・創新・非凡，為價值而生。"),
  mottoLong: p("Professional · Innovative · Extraordinary — Rooted in Value.", "專業・創新・非凡，為價值而生。永續經營，世代傳承。"),
};

export const LIVE = "https://hsinhsin.ca";

export const ABOUT = p(
  "HSIN HSIN began in 1995 as a family framing studio in Vancouver. Today the next generation runs a family of focused brands — each one independent, each one built on the same promise: professional work, real relationships, and value that lasts.",
  "欣欣 1995 年從溫哥華一間家族畫框工作室起步。今天由第二代接手，經營一系列專注的品牌：每個品牌獨立運作，但都守著同一個承諾——專業的服務、真誠的關係、經得起時間的價值。",
);
export const QUOTE = p("“Success only matters when it is transformed into lasting value.”", "「成功，只有轉化為長期價值，才有意義。」");

/** The three brands the site leads with, in this order. */
export type Brand = { id: string; name: T; short: T; kind: T; img: string; alt: T; logo: string; logoW: number; logoH: number; head: T; body: T; points: T[]; primary: { label: T; href: string }; secondary: { label: T; href: string } };
export const BRANDS3: Brand[] = [
  {
    id: "shinya",
    name: p("Shinya AI & Digital Solutions", "欣曜智能科技"),
    short: p("Shinya", "欣曜"),
    kind: p("AI automation", "AI 自動化"),
    img: "/images/shinya-ai-automation-business-owner-vancouver.webp",
    alt: p("Business owner checking an automated order and follow-up dashboard", "企業老闆在看自動化的訂單與跟進畫面"),
    logo: "/images/logo-co-shinya.webp", logoW: 500, logoH: 160,
    head: p("AI that runs the busywork, so owners can run the business.", "讓 AI 處理瑣事，老闆專心經營"),
    body: p("Shinya builds custom AI systems for established companies, taking over the repetitive work that used to need extra staff. Here is what we typically automate:", "欣曜為已在營運的企業量身打造 AI 系統，把過去要多請人才做得完的重複工作交給系統。我們常幫企業自動化的有："),
    points: [
      p("Customer enquiries answered 24/7, leads logged automatically", "客戶詢問 24 小時自動回覆，名單自動建檔"),
      p("Quotes and invoices generated in minutes", "報價單、發票幾分鐘自動產生"),
      p("Bookings, reminders and follow-ups sent on time", "預約、提醒、客戶跟進準時自動發出"),
      p("Orders and inventory synced across systems", "訂單與庫存跨系統自動同步"),
      p("A weekly owner's report, without asking staff", "每週老闆報表自動送到，不用問員工"),
    ],
    primary: { label: p("Visit shinya.ai", "前往 shinya.ai"), href: "https://shinya.ai" },
    secondary: { label: p("Learn more", "了解更多"), href: `${LIVE}/companies/shinya` },
  },
  {
    id: "events",
    name: p("HSIN HSIN Events & PR", "欣欣向榮活動策劃公關"),
    short: p("Events & PR", "活動策劃"),
    kind: p("Launches, festivals, galas", "品牌發表、節慶、晚宴"),
    img: "/images/hsinhsin-events-business-networking-reception-vancouver.webp",
    alt: p("Business networking reception planned by HSIN HSIN Events & PR", "欣欣向榮活動策劃的商務交流酒會"),
    logo: "/images/logo-co-pr.webp", logoW: 1440, logoH: 499,
    head: p("Launches, festivals and galas with a story worth telling.", "每一場活動，都值得被傳頌"),
    body: p("HSIN HSIN Events & PR plans brand launches, cultural festivals, exhibitions and corporate events for Vancouver's business and Chinese-Canadian communities — from concept, venue and sponsors to media coverage on the day.", "欣欣向榮活動策劃公關為溫哥華的企業與華人社群策劃品牌發表、文化節慶、展覽與企業活動，從概念、場地、贊助到當天的媒體曝光，全程負責。"),
    points: [p("Brand launches & exhibitions", "品牌發表與展覽"), p("Cultural festivals & galas", "文化節慶與晚宴"), p("PR & media relations", "公關與媒體關係")],
    primary: { label: p("Plan your event", "策劃你的活動"), href: "#contact" },
    secondary: { label: p("See our events", "看我們辦過的活動"), href: `${LIVE}/companies/hsin-events` },
  },
  {
    id: "cloud-nine",
    name: p("Cloud Nine College", "九霄學院"),
    short: p("Cloud Nine", "九霄學院"),
    kind: p("Online MBA", "線上 MBA"),
    img: "/images/cloud-nine-online-mba-study-at-home.webp",
    alt: p("Working professional attending an online MBA class from home after work", "在職人士下班後在家上線上 MBA 課程"),
    logo: "/images/logo-co-cloud-nine.webp", logoW: 340, logoH: 160,
    head: p("A UK-recognised MBA that fits around your career.", "配合你的工作節奏，完成英國認可的 MBA"),
    body: p("Through Cloud Nine College, HSIN HSIN connects working professionals with online MBA programs and UK university pathways. Book a free consultation and we will match you with the program that fits your goals, schedule and budget.", "欣欣透過九霄學院，為在職人士引薦線上 MBA 與英國大學銜接課程。預約免費諮詢，我們依你的目標、時間與預算，配對最適合的課程。"),
    points: [p("Online MBA for professionals", "在職人士線上 MBA"), p("UK university pathways", "英國大學銜接課程"), p("Free one-on-one consultation", "免費一對一諮詢")],
    primary: { label: p("Book a free consultation", "預約免費諮詢"), href: `${LIVE}/cloud-nine-college` },
    secondary: { label: p("Explore programs", "探索課程"), href: `${LIVE}/cloud-nine-college` },
  },
];

export type Company = { id: string; name: T; category: T; desc: T; logo: string; logoW: number; logoH: number; href: string };
export const FAMILY: Company[] = [
  { id: "cambridge-art", name: p("Cambridge Art Center", "劍橋藝術中心"), category: p("Culture", "文化"), desc: p("An educational platform dedicated to metal arts, craftsmanship training, and creative development.", "一個專注於金屬藝術、工藝培訓及創意發展的教育平台。"), logo: "/images/logo-co-cambridge.webp", logoW: 1147, logoH: 1165, href: `${LIVE}/companies/cambridge-art` },
  { id: "la-petite-elli", name: p("La Petite Elli Coffee & Tea", "La Petite Elli 咖啡與茶"), category: p("Lifestyle", "生活"), desc: p("A boutique lifestyle brand focused on organic herbal teas, specialty coffee, and curated wellness products.", "一個精品生活品牌，專注於有機草本茶、精品咖啡及精選健康產品。"), logo: "/images/logo-co-elli.webp", logoW: 1400, logoH: 400, href: `${LIVE}/companies/la-petite-elli` },
  { id: "sonykun-design", name: p("Sonykun Design", "Sonykun Design 設計工作室"), category: p("Creative", "創意"), desc: p("A Vancouver design studio creating logos, brand identities and websites for small businesses — over 20 years of hands-on work.", "溫哥華設計工作室，為小企業設計 logo、品牌形象與網站，累積超過 20 年實戰經驗。"), logo: "/images/logo-co-sonykun.webp", logoW: 900, logoH: 300, href: `${LIVE}/companies/sonykun-design` },
];

export const HERITAGE = p(
  "Our parents founded Hsin Framing in Vancouver and spent decades framing art for collectors, galleries and designers. That workshop taught our family what still guides every brand today: patience, precision and pride in the finished piece.",
  "爸媽在溫哥華創立欣欣畫框，數十年來為收藏家、畫廊與設計師裝裱作品。那間工作室教會我們的，至今仍是每個品牌的準則：耐心、精準，以及對成品的自豪。",
);

export const MENU: { href: string; label: T }[] = [
  ...BRANDS3.map((b) => ({ href: `#${b.id}`, label: b.short })),
  { href: "#family", label: p("The family", "家族品牌") },
  { href: "#story", label: p("Our story", "我們的故事") },
];

export const ENQUIRY_TYPES: T[] = [
  p("AI automation", "AI 自動化"),
  p("An event", "活動策劃"),
  p("An MBA", "MBA 課程"),
  p("A partnership", "合作提案"),
];
