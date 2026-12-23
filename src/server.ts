import "./lib/error-capture";
import { withWorkerBindings } from "./lib/forms/worker-env.server";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { isPreviewExpired, renderPreviewExpiredPage } from "./lib/preview";
import { PREVIEW_MODE } from "./lib/site";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge — never compress here.
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Preview past its expiry date → every page (and the contact API) is taken down.
    if (isPreviewExpired()) {
      return withSiteHeaders(
        request,
        new Response(renderPreviewExpiredPage(), {
          status: 410,
          headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
        }),
      );
    }
    try {
      const handler = await getServerEntry();
      const response = await withWorkerBindings(request, env, () =>
        handler.fetch(request, env, ctx),
      );
      return withSiteHeaders(request, await normalizeCatastrophicSsrResponse(response));
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

// Preview hosts get noindex (custom domains stay indexable) + basic security headers.
const PREVIEW_HOSTS = ["designpreview.dev", "workers.dev", "pages.dev", "netlify.app", "lovable.app"];
function withSiteHeaders(request: Request, response: Response): Response {
  const res = new Response(response.body, response);
  const host = new URL(request.url).hostname;
  if (PREVIEW_MODE || PREVIEW_HOSTS.some((d) => host === d || host.endsWith(`.${d}`))) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Content-Security-Policy", "frame-ancestors 'self'");
  return res;
}
