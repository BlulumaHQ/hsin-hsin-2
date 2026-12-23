import { useState } from "react";
export type SendState = "idle" | "sending" | "done" | "error";
/** Posts to /api/contact (saved in the shared D1 inbox; emailed once RESEND_API_KEY is set). */
export function useContact() {
  const [state, setState] = useState<SendState>("idle");
  const send = async (data: Record<string, unknown>) => {
    setState("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      setState(r.ok ? "done" : "error");
    } catch { setState("error"); }
  };
  return { state, send };
}
