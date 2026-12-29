// @vitest-environment node
import { expect, it } from "vitest";
import { generateTarget, difficulty } from "../../lib/game/targets";
import { count, solveRecipe } from "../../lib/game/recipes";
import { nearestName } from "../../lib/color/names";
import { mixRecipe } from "../../lib/color/km";
import { scoreMix } from "../../lib/game/scoring";
it("recognizes known colors", () =>
  expect(nearestName("#663399")).toEqual({
    name: "Rebecca Purple",
    family: "purple",
  }));
it("generates reproducible reachable levels", () => {
  for (let l = 1; l <= 100; l++) {
    const d = difficulty(l),
      seed = "level-" + l,
      target = generateTarget(seed, d);
    expect(generateTarget(seed, d)).toEqual(target);
    expect(Object.keys(target.recipe!)).toHaveLength(d);
    expect(count(target.recipe!)).toBeGreaterThan(d);
    expect(count(target.recipe!)).toBeLessThanOrEqual(4 + d * 2);
    expect(mixRecipe(target.recipe!)).toBe(target.hex);
  }
});
it("solves at least 18 of 20 targets across difficulty bands", () => {
  let passed = 0;
  for (let i = 0; i < 20; i++) {
    const { hex } = generateTarget("solver-" + i, 1 + (i % 5));
    const answer = solveRecipe(hex);
    expect(count(answer)).toBeLessThanOrEqual(14);
    if (scoreMix(hex, mixRecipe(answer)).deltaE <= 4) passed++;
    expect(solveRecipe(hex)).toEqual(answer);
  }
  expect(passed).toBeGreaterThanOrEqual(18);
});
