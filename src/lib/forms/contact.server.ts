// Contact form backend.
// 1. Every submission is saved to the shared D1 inbox (binding FORM_INBOX, db "bluluma-form-inbox").
// 2. If the client's RESEND_API_KEY is set (Worker secret), it is emailed to FORM_TO and marked sent.
//    Until then it stays status "pending" — HQ shows the count so Sony can chase the client.
// Never uses Sony's own Resend account (client services SOP).
import { FORM_FROM, FORM_TO, SITE_NAME, SITE_SLUG } from "@/lib/site";

type D1 = {
  prepare(sql: string): { bind(...v: unknown[]): { run(): Promise<unknown> } };
};

export type Contact = { name: string; email: string; phone: string; message: string };

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function handleContact(c: Contact, db: D1 | undefined, resendKey: string | undefined) {
  const id = crypto.randomUUID();
  let status: "pending" | "sent" | "failed" = "pending";
  let providerId: string | null = null;

  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FORM_FROM,
        to: [FORM_TO],
        reply_to: c.email,
        subject: `New enquiry from ${c.name} — ${SITE_NAME} website`,
        html: `<p><b>Name:</b> ${esc(c.name)}<br><b>Email:</b> ${esc(c.email)}<br><b>Phone:</b> ${esc(c.phone || "-")}</p><p>${esc(c.message).replace(/\n/g, "<br>")}</p>`,
      }),
    }).catch(() => null);
    if (res?.ok) {
      status = "sent";
      providerId = ((await res.json().catch(() => ({}))) as { id?: string }).id ?? null;
    } else {
      status = "failed";
    }
  }

  let stored = false;
  if (db) {
    try {
      await db
        .prepare(
          "INSERT INTO submissions (id, site, name, email, phone, message, status, provider_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(id, SITE_SLUG, c.name, c.email, c.phone, c.message, status, providerId)
        .run();
      stored = true;
    } catch (e) {
      console.error("form inbox insert failed", e);
    }
  }
  // Success only if the enquiry is safe somewhere (emailed or stored).
  return { ok: status === "sent" || stored };
}
