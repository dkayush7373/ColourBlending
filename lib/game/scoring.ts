import { deltaE00 } from "../color/ciede2000";
import { hexToLab } from "../color/lab";
import type { RoundResult } from "../types";
export function scoreMix(
  targetHex: string,
  mixHex: string,
): Pick<RoundResult, "deltaE" | "accuracy" | "stars"> {
  const deltaE = deltaE00(hexToLab(targetHex), hexToLab(mixHex));
  const accuracy = Math.min(100, Math.max(0, Math.round(100 - 2.5 * deltaE)));
  const stars =
    accuracy >= 92 ? 3 : accuracy >= 82 ? 2 : accuracy >= 70 ? 1 : 0;
  return { deltaE, accuracy, stars };
}
