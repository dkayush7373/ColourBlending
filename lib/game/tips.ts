import { t } from "../i18n/en";
import { createRng } from "./rng";
export function tip(seed: string) {
  return t.theory[Math.floor(createRng(seed)() * t.theory.length)]!;
}
