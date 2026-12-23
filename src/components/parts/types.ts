import type { ComponentType } from "react";

/** How the gallery frames a part:
 *  scroll  = tall scrollable frame (header, scroll effects, connected backgrounds)
 *  static  = plain section preview
 *  replay  = one-shot animation with a Replay button (loader, logo, page transition, form success)
 *  mobile  = shown inside a phone-width frame */
export type Frame = "scroll" | "static" | "replay" | "mobile";

export type Part = {
  id: number;
  zh: string;
  en: string;
  fits: string; // which clients/industries it suits
  frame?: Frame;
  h?: number; // preview height px
  C: ComponentType<{ replay?: number }>;
};

export type Group = { code: string; zh: string; en: string; note: string; parts: Part[] };

export const codeOf = (g: string, id: number) => `${g}${String(id).padStart(2, "0")}`;
