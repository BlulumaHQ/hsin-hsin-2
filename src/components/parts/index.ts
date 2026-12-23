// 網站零件工廠 registry — every part has a code like SB03 / FT01.
import { SB, TR } from "./backgrounds";
import { HD, LD, LG, MB, PX } from "./chrome";
import { CU, MM, SC } from "./motion";
import { CS, CT, SP } from "./sections";
import { CP, FS, FT, NF, PT } from "./pages";
import type { Group } from "./types";

export const GROUPS: Group[] = [LD, LG, HD, SB, TR, CS, SC, SP, CT, MM, CU, FT, PT, CP, FS, NF, MB, PX];
export const findPart = (code: string) => {
  const g = GROUPS.find((x) => x.code === code.slice(0, 2));
  return g ? { g, p: g.parts.find((x) => x.id === Number(code.slice(2))) } : undefined;
};
export * from "./kit";
export * from "./types";
