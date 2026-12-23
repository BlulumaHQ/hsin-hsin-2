import { createFileRoute } from "@tanstack/react-router";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("Origin");
        if (origin && origin !== new URL(request.url).origin) return json({ ok: false }, 403);
        let body: Record<string, unknown>;
        try {
          const text = await request.text();
          if (text.length > 20_000) return json({ ok: false }, 413);
          body = JSON.parse(text);
        } catch {
          return json({ ok: false }, 400);
        }
        if (str(body.company_website, 200)) return json({ ok: true }); // honeypot
        const c = {
          name: str(body.name, 120),
          email: str(body.email, 200),
          phone: str(body.phone, 40),
          message: str(body.message, 5000),
        };
        if (!c.name || !c.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) {
          return json({ ok: false }, 400);
        }
        const { getBinding, getWorkerSecret } = await import("@/lib/forms/worker-env.server");
        const { handleContact } = await import("@/lib/forms/contact.server");
        const result = await handleContact(
          c,
          getBinding(request, "FORM_INBOX"),
          getWorkerSecret(request, "RESEND_API_KEY"),
        );
        return json(result, result.ok ? 200 : 503);
      },
    },
  },
});
