// @vitest-environment node
import { Grid } from "../../lib/paint/cpu/grid";
import { pigKs } from "../../lib/color/km";
import { createRng } from "../../lib/game/rng";
import { expect, it } from "vitest";
function totals(g: Grid) {
  const sums = [0, 0, 0, 0];
  g.data.forEach((x, i) => {
    sums[i % 4]! += x;
  });
  return sums.map((x) => x / sums[3]!);
}
function spread(g: Grid) {
  const mean = totals(g)[0]!;
  let total = 0;
  for (let k = 0; k < g.data.length; k += 4) {
    const T = g.data[k + 3]!;
    if (T > 0.0001) total += T * (mean - g.data[k]! / T) ** 2;
  }
  return total;
}
function scene() {
  const g = new Grid();
  g.drop("yellow", 0.45, 0.5);
  g.drop("blue", 0.55, 0.5);
  return g;
}
it("conserves mean absorption across 200 seeded movements", () => {
  const g = scene(),
    rng = createRng("conservation");
  const before = totals(g);
  for (let i = 0; i < 200; i++) {
    const x = 0.4 + 0.2 * rng(),
      y = 0.4 + 0.2 * rng();
    g.move(x, y, x + 0.04 * rng(), y + 0.04 * rng(), 1 / 60);
    g.tick();
  }
  totals(g).forEach((x, i) =>
    expect(Math.abs(x / before[i]! - 1)).toBeLessThan(0.02),
  );
}, 20000);
it("swirling reduces spread deterministically", () => {
  const a = scene(),
    b = scene(),
    before = spread(a);
  for (const g of [a, b])
    for (let i = 0; i < 40; i++) {
      const x = (i: number) => 0.5 + 0.06 * Math.cos(i / 3),
        y = (i: number) => 0.5 + 0.06 * Math.sin(i / 3);
      g.move(x(i), y(i), x(i + 1), y(i + 1), 1 / 60);
      g.tick();
    }
  expect(spread(a)).toBeLessThan(before);
  expect(a.data.every((v, i) => v === b.data[i])).toBe(true);
});
it("keeps two blobs of the same pigment one color", () => {
  const g = new Grid();
  g.drop("yellow", 0.43, 0.5);
  g.drop("yellow", 0.57, 0.5);
  g.move(0.4, 0.5, 0.6, 0.5, 0.2);
  g.tick();
  for (let i = 0; i < g.data.length; i += 4)
    if (g.data[i + 3]! > 0.01)
      expect(g.data[i]! / g.data[i + 3]!).toBeCloseTo(pigKs[0]![1], 4);
});
