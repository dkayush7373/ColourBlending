import type { Recipe } from "../types";
import { hexToLinear, linearToHex } from "./oklab";
import { pigmentIds, pigments } from "./pigments";

// ASSUMPTION: A reversible reflectance interval preserves pure colors. A 6%
// margin is the first whole percent that also gives red + yellow at least 15°.
export const margin = 0.06;
function ks(value: number) {
  const R = margin + (1 - 2 * margin) * value;
  return (1 - R) ** 2 / (2 * R);
}
export function ksOfHex(hex: string): [number, number, number] {
  const [r, g, b] = hexToLinear(hex);
  return [ks(r), ks(g), ks(b)];
}
export function reflectance(k: number) {
  return (1 + k - Math.sqrt(k * k + 2 * k) - margin) / (1 - 2 * margin);
}
export function hexFromKs([r, g, b]: readonly [number, number, number]) {
  return linearToHex(reflectance(r), reflectance(g), reflectance(b));
}

export const pigKs = pigmentIds.map((id) => {
  const { hex, strength } = pigments[id];
  const [r, g, b] = ksOfHex(hex);
  return [id, r * strength, g * strength, b * strength] as const;
});

export function mixRecipe(recipe: Recipe): string {
  let total = 0,
    r = 0,
    g = 0,
    b = 0;
  for (const [id, red, green, blue] of pigKs) {
    const count = recipe[id] ?? 0;
    if (!Number.isSafeInteger(count) || count < 0) throw new RangeError(id);
    total += count;
    r += count * red;
    g += count * green;
    b += count * blue;
  }
  // ASSUMPTION: Empty recipes have no paint color and cannot be scored.
  if (!total) throw new RangeError("Empty recipe");
  return hexFromKs([r / total, g / total, b / total]);
}
