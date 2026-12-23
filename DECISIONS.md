# HSIN HSIN 欣欣企業 DECISIONS

新的放最上面。格式：`- YYYY-MM-DD：決定內容（為什麼）`。資料來源：CLAUDE.md、README、commit 訊息。

- 2026-12-22：重做首頁「織機」概念：舊 Lovable 碼移到 legacy，main 改用 template + hero-lab 零件；只做這一版（任務 note：只有一個可寫 repo）。資料一律取自 legacy，不編造。（redesign-run）
- 2026-12-18：新增 Style 圖層 ST01–ST20（`src/components/styles/`）：layout 管位置，style 管畫法，依產業選用，可以不用；範例圖案要依客戶重畫。
- 2026-12-14：移除遺留字型，並把原本的「禁用清單」（襯線標題、奶油底、暖色 accent 等）改成「不重複」規則：每站依客戶產業與品牌決定外觀，禁止重複近期網站的字型組合、配色、hero 版型、區塊順序與 footer；設計前先查 `pcc_meta` 的 `design_recent`，上線後把本站記進去。仍避免真正的 AI 陳腔濫調（紫藍漸層、emoji icon、漸層文字、整頁都是置中圓角卡片）。
- 2026-12-11：robots.txt 依模式分流：預覽全擋；正式站只擋 AI 訓練爬蟲（GPTBot、ClaudeBot、Google-Extended、CCBot 等），保留 AI 搜尋爬蟲（OAI-SearchBot、ChatGPT-User、PerplexityBot、Claude-SearchBot）與 Google、Bing。
- 2026-12-11：新增預覽模式（`PREVIEW_MODE` / `PREVIEW_EXPIRES`）：低解析圖、到期後整站 410、禁止右鍵與拖曳存圖、footer 版權聲明、全站 noindex，不加浮水印；拒絕或上線時的處理步驟寫在 CLAUDE.md。
- 2026-12-11：`site-images` 腳本略過 README 與文字檔。
- 2026-12-07：建立模板：TanStack Start SSR + Cloudflare Workers，表單寫進共用 D1 `bluluma-form-inbox` 並用客戶自己的 Resend 寄信，基本 SEO，品牌署名 footer。

## 早期（日期不明，來自 CLAUDE.md）
- 技術棧、bun、`vite.config.ts` 固定不改；不加 `public/_redirects`；`wrangler.jsonc` 不放 `main` / `assets`。
- 不使用 Sony 自己的 Resend；表單只用客戶的 Resend 帳號。
- 字型在每站的 `src/styles.css`（`@theme inline`）設定並在 `__root.tsx` 載入；基礎 body／連結顏色放進 `@layer base`，不得放在 layer 外，以免蓋掉 Tailwind class。
- 照片原檔放 `images-src/`，不手動放進 `public/images`。
