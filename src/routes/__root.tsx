import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { Layout, Loader } from "@/components/site-chrome";
import { NotFound } from "@/components/not-found";
import { PREVIEW_MODE, SITE_LANG, SITE_NAME } from "@/lib/site";
import { PreviewGuard } from "@/components/preview-guard";

function NotFoundComponent() {
  return (
    <Layout>
      <NotFound />
    </Layout>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center px-4 text-center">
      <div>
        <h1 className="text-xl font-semibold">This page didn't load</h1>
        <button
          className="mt-4 underline"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Never put og:image here — only the homepage carries the share image.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      ...(PREVIEW_MODE ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

// Loader runs once per session and never for reduced motion. Set before first paint, so no flash.
const LOADER_JS = `try{if(!sessionStorage.hhld&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.hhld=1;document.documentElement.classList.add("ld")}}catch(e){}`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang={SITE_LANG} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOADER_JS }} />
        <HeadContent />
      </head>
      <body>
        <Loader />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      {PREVIEW_MODE && <PreviewGuard />}
    </QueryClientProvider>
  );
}
