import { copyColor } from "./StyleArt";
import type { GraphicStyle } from "./registry";

const lum = (hex: string) => [1, 3, 5].reduce((n, i, k) => n + parseInt(hex.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][k], 0);
/** Parts expect a dark "bg" with light "ink", so light styles swap the two. */
export function styleTheme(st: GraphicStyle) {
  const dark = lum(st.pal.bg) < 128;
  return { bg: dark ? st.pal.bg : st.pal.ink, ink: dark ? copyColor(st) : st.pal.bg, accent: dark ? st.accent : st.id === 16 ? st.pal.c : st.pal.a, accentText: st.accent, light: dark ? "#F6F1E7" : st.pal.bg, display: `'${st.display}'`, body: `'${st.body}'` };
}
