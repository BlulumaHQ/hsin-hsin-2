// Every fact on this site comes from the old preview (legacy branch: src/data/companies.ts,
// pages/Index, About, Founder, Contact, components/Footer) or from the companies' own logos
// (ESTD 1995 on the Events & PR logo, EST. 2009 on the La Petite Elli logo). Nothing invented:
// no phone number (the old preview has none), no reviews, no client names, no revenue.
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

export const ABOUT: T[] = [
  p(
    "Founded in Vancouver, Canada in 1995, HSIN HSIN is a diversified family enterprise group spanning art craftsmanship, cultural education, event planning, lifestyle retail, and digital brand strategy.",
    "欣欣企業成立於 1995 年加拿大溫哥華，是一個橫跨藝術工藝、文化教育、活動策劃、生活選品與品牌數位整合的家族企業集團。",
  ),
  p(
    "Guided by the values of professionalism, innovation, and long-term stewardship, the group continues to evolve across generations while remaining rooted in community, culture, and quality.",
    "集團以「專業、創新、非凡」為核心精神，結合文化、美學、創意與永續價值，持續推動品牌升級、社區連結與世代傳承。",
  ),
];

export const ECOSYSTEM = p(
  "Each company operates independently while contributing to a shared ecosystem rooted in quality, creativity, and long-term value.",
  "每家公司獨立運營，同時為一個植根於品質、創意和長期價值的共享生態系統做出貢獻。",
);

export type Company = {
  id: string;
  name: T;
  category: T;
  tagline: T;
  desc: T;
  services: T[];
  since?: string; // only where a source says so
  logo: string;
  logoW: number;
  logoH: number;
  thread: string; // weft colour, taken from the company's own logo
  href: string; // future page, or the company's own site
  external?: boolean;
};

export const COMPANIES: Company[] = [
  {
    id: "hsin-framing",
    name: p("Hsin Framing & Moulding", "欣欣畫框"),
    category: p("Craftsmanship", "工藝"),
    tagline: p("Taste in Life, Mastery in Craft", "品味生活，精湛工藝"),
    desc: p(
      "The group's foundational craftsmanship business. Premium mouldings, custom framing, mirrors and art presentation for collectors, designers, galleries and private clients.",
      "集團的基礎工藝事業。為收藏家、設計師、畫廊及私人客戶提供優質線條、定制裱框、鏡框及藝術展示服務。",
    ),
    services: [
      p("Custom framing", "定制裱框"),
      p("Museum-quality acid-free framing", "博物館級無酸裱框"),
      p("Mirror framing", "鏡框製作"),
      p("Premium moulding supply", "優質線條供應"),
    ],
    since: "1995",
    logo: "/images/logo-co-framing.webp", logoW: 1310, logoH: 481,
    thread: "#8A5A2E",
    href: "/companies/hsin-framing",
  },
  {
    id: "cambridge-art",
    name: p("Cambridge Art Center", "劍橋藝術中心"),
    category: p("Culture", "文化"),
    tagline: p("Preserving Heritage, Inspiring Creativity", "傳承文化，啟發創意"),
    desc: p(
      "The group's cultural education platform: metal arts, craftsmanship training, portfolio building and artist mentorship for students and emerging artists.",
      "集團的文化教育平台：金屬藝術、工藝培訓、作品集建構及藝術家指導，支持學生與新興藝術家。",
    ),
    services: [
      p("Metal arts workshops", "金屬藝術工作坊"),
      p("Portfolio development", "作品集發展"),
      p("Overseas exhibition guidance", "海外展覽指導"),
      p("Artist mentorship", "藝術家指導"),
    ],
    since: "2005",
    logo: "/images/logo-co-cambridge.webp", logoW: 1147, logoH: 1165,
    thread: "#D9734E",
    href: "/companies/cambridge-art",
  },
  {
    id: "hsin-events",
    name: p("Hsin Hsin Events & PR", "欣欣向榮活動策劃公關公司"),
    category: p("Creative", "創意"),
    tagline: p("Integrated Creativity, Amplified Branding", "整合創意，擴大品牌影響力"),
    desc: p(
      "Brand communications and event planning: integrated campaigns, event production, media coordination and cultural programming.",
      "品牌傳播與活動策劃：整合行銷、活動製作、媒體協調及文化項目。",
    ),
    services: [
      p("Event planning and execution", "活動策劃與執行"),
      p("Media relations and press materials", "媒體關係與新聞稿"),
      p("Brand strategy and marketing planning", "品牌策略與行銷規劃"),
      p("Cultural programming and exhibition support", "文化項目與展覽支援"),
    ],
    since: "1995",
    logo: "/images/logo-co-pr.webp", logoW: 1440, logoH: 499,
    thread: "#C9A27A",
    href: "/companies/hsin-events",
  },
  {
    id: "la-petite-elli",
    name: p("La Petite Elli Coffee & Tea", "La Petite Elli 咖啡與茶"),
    category: p("Lifestyle", "生活"),
    tagline: p("Where Nature Meets Everyday Wellness", "自然與日常健康的交匯"),
    desc: p(
      "A boutique lifestyle brand: specialty coffee, handcrafted herbal teas, premium dried mushrooms and curated wellness products.",
      "精品生活品牌：精品咖啡、手工草本茶、優質乾燥菇類及精選健康產品。",
    ),
    services: [
      p("Specialty coffee", "精品咖啡"),
      p("Herbal wellness tea blends", "草本養生茶"),
      p("Premium dried mushrooms", "優質乾燥菇類"),
      p("Lifestyle gift items", "生活方式禮品"),
    ],
    since: "2009",
    logo: "/images/logo-co-elli.webp", logoW: 1400, logoH: 400,
    thread: "#E2D7C5",
    href: "/companies/la-petite-elli",
  },
  {
    id: "bluluma",
    name: p("Bluluma Design", "Bluluma Design"),
    category: p("Digital", "數位"),
    tagline: p("Design with Strategy", "策略性設計"),
    desc: p(
      "The group's digital and brand development studio: brand identity, website design and visual storytelling for modern businesses.",
      "集團的數位與品牌發展工作室：品牌識別、網站設計及視覺故事敘述。",
    ),
    services: [],
    since: "2020",
    logo: "/images/logo-co-bluluma.webp", logoW: 420, logoH: 171,
    thread: "#4F8DE3",
    href: "https://bluluma.com",
    external: true,
  },
];

// legacy pages/About.tsx timeline (exactly these five entries)
export const TIMELINE: { year: string; t: T }[] = [
  { year: "1995", t: p("Family enterprise established in Vancouver, Canada", "家族企業在加拿大溫哥華成立") },
  { year: "2005", t: p("Cambridge Art Center founded to support artistic education", "劍橋藝術中心成立，支持藝術教育") },
  { year: "2015", t: p("Cultural programs and community events expanded", "文化項目與社區活動擴展") },
  { year: "2020", t: p("Bluluma Design launched for digital brand strategy", "Bluluma Design 成立，專注數位品牌策略") },
  { year: "2024", t: p("HH Nexus Capital platform established", "衡寰國際資本平台成立") },
];

// legacy pages/Founder.tsx
export const STORY: T[] = [
  p(
    "The story of HSIN HSIN begins with the founding generation of the Lin family, who established the business in Vancouver in 1995 with a commitment to craftsmanship, integrity, and long-term relationships.",
    "欣欣的故事始於林氏家族的創始一代，他們於 1995 年在溫哥華創立了這家企業，秉持工藝精神、誠信經營與長期關係的承諾。",
  ),
  p(
    "What began as a small family operation rooted in traditional craftsmanship gradually evolved into a diversified enterprise connecting art, culture, education, and lifestyle businesses.",
    "最初只是一個植根於傳統工藝的小型家族事業，逐步發展成為一個連結藝術、文化、教育與生活方式的多元化企業。",
  ),
];

export const EMILY = {
  name: "Emily Lin",
  zh: "林欣怡",
  role: p("CEO · HH Nexus Capital", "衡寰國際資本 總裁"),
  bio: p(
    "A cross-disciplinary entrepreneur and brand strategist, Emily leads HH Nexus Capital and drives the long-term development of the family enterprise. After returning to the family business she expanded Hsin Hsin Events & PR and La Petite Elli Coffee & Tea.",
    "跨界企業領導者與品牌策略顧問，現任衡寰國際資本總裁，推動家族企業的長期發展。回歸家族企業後，拓展了欣欣向榮活動策劃公關公司與 La Petite Elli 咖啡與茶。",
  ),
  honours: [
    { year: "2023", t: p("Outstanding Woman of Vancouver Award", "獲頒「溫哥華傑出女士」榮譽獎項") },
    { year: "", t: p("Fundraising Chair, Canadian Liver Foundation: raised over CAD $2 million", "加拿大肝臟基金會募款主席，募得超過兩百萬加元") },
    { year: "", t: p("Vice President, Canadian Women's Association", "加拿大婦女聯合會副會長") },
  ],
};

export const CULTURE = p(
  "Through artistic practice, cultural teaching, and hands-on exploration, HSIN HSIN carries creative knowledge forward into the next generation.",
  "透過藝術實踐、文化教學與動手探索，欣欣將創意知識傳遞給下一代。",
);

export const MENU: { href: string; label: T }[] = [
  { href: "/about", label: p("About", "關於") },
  { href: "/companies", label: p("Companies", "企業") },
  { href: "/founder", label: p("Our Story", "故事") },
  { href: "/community", label: p("Community", "社區") },
  { href: "/insights", label: p("Insights", "觀點") },
  { href: "/contact", label: p("Contact", "聯繫") },
];

export const ENQUIRY_TYPES: T[] = [
  p("General inquiry", "一般諮詢"),
  p("Partnership inquiry", "合作諮詢"),
  p("Brand collaboration", "品牌合作諮詢"),
];
