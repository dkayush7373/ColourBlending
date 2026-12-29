import type { Recipe } from "../types";
import { pigmentIds } from "../color/pigments";
import { mixRecipe } from "../color/km";
import { hexToLab } from "../color/lab";
import { deltaE00 } from "../color/ciede2000";
const cache = new Map<string, Recipe>();
export function count(recipe: Recipe) {
  return Object.values(recipe).reduce((sum, n) => sum + n, 0);
}
export function solveRecipe(targetHex: string, maxDrops = 14): Recipe {
  const key = targetHex.toUpperCase() + "/" + maxDrops;
  const saved = cache.get(key);
  if (saved) return { ...saved };
  if (!Number.isInteger(maxDrops) || maxDrops < 1 || maxDrops > 16)
    throw new RangeError(String(maxDrops));
  const goal = hexToLab(targetHex);
  let best: Recipe = {},
    error = Infinity;
  function consider(candidate: Recipe) {
    const d = deltaE00(goal, hexToLab(mixRecipe(candidate)));
    if (d < error || (d === error && count(candidate) < count(best))) {
      error = d;
      best = candidate;
    }
  }
  for (const a of pigmentIds) {
    consider({ [a]: 1 });
    if (maxDrops > 1)
      for (const b of pigmentIds) if (a < b) consider({ [a]: 1, [b]: 1 });
  }
  // Polish by one drop, including single-drop exchanges at the limit.
  function polish() {
    while (error > 0) {
      const base = best,
        n = count(base);
      for (const id of pigmentIds) {
        if (n < maxDrops) consider({ ...base, [id]: (base[id] ?? 0) + 1 });
        if (!base[id]) continue;
        const less = { ...base, [id]: base[id]! - 1 };
        if (!less[id]) delete less[id];
        if (n > 1) consider(less);
        for (const other of pigmentIds)
          consider({ ...less, [other]: (less[other] ?? 0) + 1 });
      }
      if (best === base) break;
    }
  }
  polish();
  // Try another starting proportion when the first pair is a local minimum.
  if (error > 0 && maxDrops >= 3) {
    for (const a of pigmentIds)
      for (const b of pigmentIds)
        for (const c of pigmentIds) {
          if (a > b || b > c) continue;
          const trial: Recipe = {};
          for (const id of [a, b, c]) trial[id] = (trial[id] ?? 0) + 1;
          consider(trial);
        }
    polish();
  }
  cache.set(key, best);
  return { ...best };
}
