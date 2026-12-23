import { BRANDS, BUILT_BY, PREVIEW_EXPIRES, PREVIEW_MODE, SITE_LANG } from "./site";

/** Brand that owns the design while it's a preview (footer notice + expired page). */
export const PREVIEW_OWNER = BUILT_BY === "none" ? BRANDS.bluluma : BRANDS[BUILT_BY];

/** True once the preview's expiry day (Vancouver time) has ended. */
export function isPreviewExpired(now = new Date()): boolean {
  if (!PREVIEW_MODE) return false;
  const today = now.toLocaleDateString("en-CA", { timeZone: "America/Vancouver" }); // YYYY-MM-DD
  return today > PREVIEW_EXPIRES;
}

export function renderPreviewExpiredPage(): string {
  const zh = SITE_LANG.toLowerCase().startsWith("zh");
  const title = zh ? "此設計預覽已過期" : "This design preview has expired";
  const body = zh
    ? `如需再次查看，請聯絡 <a href="${PREVIEW_OWNER.url}">${PREVIEW_OWNER.name}</a>。`
    : `To view it again, please contact <a href="${PREVIEW_OWNER.url}">${PREVIEW_OWNER.name}</a>.`;
  return `<!doctype html><html lang="${SITE_LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title}</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#fff;color:#111;text-align:center;padding:24px}h1{font-size:28px;margin:0 0 12px}p{font-size:17px;color:#444;margin:0}a{color:inherit}</style></head><body><div><h1>${title}</h1><p>${body}</p></div></body></html>`;
}
