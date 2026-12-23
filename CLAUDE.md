# Build rules for sites made from this template

- Never change the stack, package manager (bun) or `vite.config.ts`. Never add `public/_redirects`. Never add `main`/`assets` to `wrangler.jsonc` (the build generates them).
- Every page is server-rendered, so opening any subpage URL directly or in a new tab works. Check it on the preview link before reporting.
- Footer credit comes from `BUILT_BY` in `src/lib/site.ts` — set it to the company selling this job (bluluma / sonykun / swiftlift / swiftsite / shinya / none).
- SEO (basic build): homepage uses `homeHead()` (description + Facebook OG + Twitter card + share image). Other pages use `pageHead()` = unique title + canonical only. Per-page descriptions/keywords/schema = SEO Package only.
- Contact form is fully wired: every enquiry is saved to the shared D1 `bluluma-form-inbox` (status `pending`); once the CLIENT's `RESEND_API_KEY` is set as a Worker secret it is emailed to `FORM_TO` (status `sent`). Never use Sony's own Resend.
- Header logo: desktop 48–64px tall, mobile 36–44px, `shrink-0`. Language switcher outside the hamburger.
- Mobile footer compact (about one screen). Custom 404 in the site's style.
- Every site gets its own look, chosen from the client's industry and brand (藝術總監 → A/B/C directions). Nothing is banned for good — serif headings, cream backgrounds, warm accents, eyebrow labels are all fine when they fit the client. What is not fine is repetition: never reuse the font pairing, colour palette, hero layout, section order or footer of a recent site. Before designing, check the recent-designs log (Supabase `pcc_meta` key `design_recent`) and pick something different; after launch, add this site's fonts/palette/layout to that log. Still avoid true AI clichés: purple-blue gradients, emoji icons, gradient text, identical centred rounded cards as the whole page.
- Fonts: set them per site in `src/styles.css` (`@theme inline` → `--font-sans`, `--font-display`) and load them in `__root.tsx`. Base body/link colours go inside `@layer base`, never unlayered, or they override Tailwind classes.
- Secrets only in Worker env, never in the repo.
- Preview mode (`PREVIEW_MODE` / `PREVIEW_EXPIRES` in `src/lib/site.ts`): every preview sent to a lead stays `PREVIEW_MODE = true` with `PREVIEW_EXPIRES` = first deploy + 14 days. It gives low-res photos, takes the whole site down (410 page) after the date, blocks right-click/drag image saving, adds the footer "Design preview … © until purchase" line and noindex everywhere. No watermarks. Lead says no → set the date to yesterday and redeploy. Go-live → `PREVIEW_MODE = false` (full-res photos, footer line + noindex gone) — part of the pre-launch checklist.
- Site photos go in `images-src/` (full-res originals, never served); the build writes `public/images/*.webp`. Don't hand-place photos in `public/images`.
- AI crawlers (robots.txt is generated in `src/routes/robots[.]txt.ts`): preview = block everything; live = block AI training crawlers only (GPTBot, ClaudeBot, Google-Extended, CCBot…) and keep AI search crawlers (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot) + Google/Bing allowed. Never block AI search bots on a live site.

## Before designing ANY site (Dec 17 2026 — Sony's standard, every client, every price tier)
1. Read the skills first: 品味總管 (bluluma-design-taste), Hero工廠 (hero-factory), 網站圖庫 if photos are needed. No design work before they are loaded.
2. Read `design_recent` (Supabase `pcc_meta`). Generate each concept's hero with Hero Factory v2 (`src/components/hero-factory`, code like `L05-B06-R08.12.04-T03.08.04.02-F41-C02-P13`), passing recent combos as `avoid`. Use `generateForSite(seed, allHeroHistory)`. Browse/lock parts at https://lab.bluluma.com (private).
   **Backgrounds — variety, not a ban (Sony, Dec 17 2026):** library backgrounds (hero B01–B12 like blueprint, dots, flow; section SB05–SB08) are fine to reuse when they genuinely fit the client, but never on any of the last ~6 sites, and never as an identical copy — change the scale (`bgScale`, e.g. bigger/smaller grid), speed (`bgSpeed`), colours, density or where it sits in the layout so it reads as a different design. Good defaults that differ per client automatically: B13–B15 (made from the client's logo, pass `markPath`), the client's own photos/video loop, or a background drawn for that client. Use judgement — the goal is that nobody comparing two of Sony's sites sees the same effect.
3. A and B differ on EVERY axis: hero layout, background, reveals, text effects, fonts, palette, section order, footer, loader, logo animation. Never a fixed "A classic / B bold" pattern.
4. Build from the 網站零件工廠 parts in `src/components/parts/` (96 parts, 18 groups, codes like SB03 / FT01; browse live at https://lab.bluluma.com/parts, mix a whole site at /build). Parts read colours, fonts and the logo mark from `<PartsTheme>`; set `markPath` to the client's logo mark. Pick a full recipe (LD LG HD SB TR CS×2 SC SP CT MM CU FT PT CP FS NF MB PX), different from recent sites and between A and B. Brand-specific animated logos can still use `src/components/brand-parts.tsx`. Every site must have:
   - a loading animation (once per session, skipped on reduced motion);
   - a header logo animation (needs the logo split into brand-* assets);
   - at least 1 mouse-motion effect (mark that follows the cursor, magnetic buttons, 3D tilt…);
   - the logo motif used as a background in at least 2 places (pattern, giant mark, bullets, footer);
   - designed section backgrounds: brand pattern/lines, real-photo parallax, or connected geometry (slanted edges / one line running across several sections).
   **Style layer (Sony, Dec 18 2026):** layout says where things sit, Style says how they are drawn. 20 graphic styles ST01–ST20 live in `src/components/styles/` (registry.ts = industries, dose, fonts, palette, matching parts; browse at https://lab.bluluma.com/styles, whole-site test at /build?st=3; reference images in HQ 風格庫 › 圖像 Style).
   - For every new site decide whether a style fits the industry (`fits` / `avoid`). It is optional: many clients look best with none. Never both A and B in the same style, and not a style used on the last ~6 sites.
   - Use it on hero slide 1 (`<HeroV2 designedArt={<StyleArt …/>} look={…}>`), one kind of section divider (`<StyleBand>`), and small details (icons, bullets, badges). Follow the style's `dose`. Photo slides and body text stay clean.
   - The artwork in the library (cat, gelato, pylons…) is a SAMPLE. For a real client redraw the subject for that business in the same technique and pass the client's colours through `pal`. ST05 needs the client's own photo in `photo`.
   - Heavy artwork (ST08, ST16) goes out as a WebP on real sites, not inline SVG.
   - Log the style code in `design_recent` with the recipe.
5. Check every hero slide at 1920×1080, 1440×900, 1280×720 and 390×844: no headline cropped, nothing under the header.
6. After launch, append the full recipe (hero code + every part code, fonts, palette, section order) to `design_recent`.
7. New parts and styles are added to `src/components/parts/` / `src/components/styles/` in BOTH this template and BlulumaHQ/hero-lab (so they show in the gallery), never as one-offs inside a client repo.

## This site (HSIN HSIN 欣欣企業, "the loom")
- Concept preview for a real Vancouver family enterprise. The live site is a different repo (hsinhsin, hsinhsin.ca): never touch it from here. The old Lovable preview of this repo is on the `legacy` branch (reference only, never deploy it).
- English first, 中文 on the same URL through the header switch (src/lib/i18n.tsx). Footer keeps the portfolio-concept disclaimer.
- Every fact lives in src/lib/facts.ts and comes from the legacy branch (or the companies' own logos: ESTD 1995, EST. 2009). No phone number exists in the source, so none is shown. No reviews, no numbers beyond the source.
- Never redraw the logo: src/lib/logo-paths.ts is the client's SVG split into mark bars / HSIN HSIN / 欣欣企業; the header uses the client's own horizontal lockup. Company logos are cropped from the client's PNGs (images-src/logo-co-*).
- Photos: the 1990s booth, the founders and Emily Lin are the client's own. Workshop, ink studio, exhibition hall and tea photos are from the old preview (illustrative), never captioned as real events.
- Idea: the group is a loom (經緯). The logo's four bars are warp threads; each company is a weft colour taken from its own logo, woven into one cloth (src/components/loom.tsx). Cursor plucks the warp, click sends a wave. Companies are bands of cloth, the timeline is a weft thread, footer = selvedge + fringe (src/components/fringe.tsx), 404 = a snapped thread.
- Must stay different from hhnexuscapital / remix-of-h-h-nexus-capital (same family: the balance, the gilt frame).
