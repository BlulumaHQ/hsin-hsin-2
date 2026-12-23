import { HOME_DESCRIPTION, OG_IMAGE, SITE_NAME, SITE_URL } from "./site";

const abs = (path: string) => new URL(path, SITE_URL).toString();

/** Homepage: full SEO base — description, Facebook OG, Twitter card, share image. */
export function homeHead(title = SITE_NAME) {
  const url = abs("/");
  const image = abs(OG_IMAGE);
  return {
    meta: [
      { title },
      { name: "description", content: HOME_DESCRIPTION },
      { property: "og:title", content: title },
      { property: "og:description", content: HOME_DESCRIPTION },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: HOME_DESCRIPTION },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

/**
 * Other pages: unique <title> + canonical only. Per-page descriptions, keywords,
 * schema etc. are the SEO Package (加購 A) — don't add them on a basic build.
 */
export function pageHead(path: string, pageTitle: string) {
  return {
    meta: [{ title: `${pageTitle} | ${SITE_NAME}` }],
    links: [{ rel: "canonical", href: abs(path) }],
  };
}
