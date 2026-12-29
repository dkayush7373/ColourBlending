import { createRng } from "./rng";
import { pigmentIds } from "../color/pigments";
import { mixRecipe } from "../color/km";
import { nearestName } from "../color/names";
import type { Target, Recipe, PigmentId } from "../types";
export function difficulty(level: number) {
  return level <= 10
    ? 1
    : level <= 30
      ? 2
      : level <= 60
        ? 3
        : level <= 90
          ? 4
          : 5;
}
export function generateTarget(
  seed: string,
  difficulty: number,
  limit = 14,
): Target {
  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5)
    throw new RangeError(String(difficulty));
  const rng = createRng(seed),
    choose = (n: number) => Math.floor(rng() * n);
  const pool = pigmentIds.slice(),
    ids: PigmentId[] = [],
    recipe: Recipe = {};
  while (ids.length < difficulty) {
    const id = pool.splice(choose(pool.length), 1)[0]!;
    ids.push(id);
    recipe[id] = 1;
  }
  const total =
    difficulty +
    1 +
    choose(Math.min(limit, 14, 4 + difficulty * 2) - difficulty);
  for (let i = difficulty; i < total; i++) {
    const id = ids[choose(ids.length)]!;
    recipe[id] = (recipe[id] ?? 0) + 1;
  }
  const hex = mixRecipe(recipe);
  return { id: seed, seed, hex, recipe, ...nearestName(hex) };
}
