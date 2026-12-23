Put full-res site photos here (any jpg/png/webp). `bun run build` writes them to public/images as WebP:
PREVIEW_MODE=true → 1200px low-res; false → 2560px full quality. Logos (logo*/icon*/svg) are copied as-is.
Reference them in code as /images/<name>.webp. This folder is never served.
