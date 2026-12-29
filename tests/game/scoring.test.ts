import { expect, it } from "vitest";
import { scoreMix } from "../../lib/game/scoring";
it("awards a perfect match", () =>
  expect(scoreMix("#FFD60A", "#FFD60A")).toEqual({
    deltaE: 0,
    accuracy: 100,
    stars: 3,
  }));
it("clamps the worst match", () =>
  expect(scoreMix("#000000", "#FFFFFF")).toMatchObject({
    accuracy: 0,
    stars: 0,
  }));
it("uses rounded accuracy for all six sides of the star cutoffs", () => {
  const seen = new Set<number>();
  for (let c = 0; c < 256; c++) {
    const gray = "#" + c.toString(16).padStart(2, "0").repeat(3);
    const { deltaE, accuracy, stars } = scoreMix("#808080", gray);
    expect(accuracy).toBe(Math.max(0, Math.round(100 - 2.5 * deltaE)));
    expect(stars).toBe(
      [70, 82, 92].filter((cutoff) => accuracy >= cutoff).length,
    );
    seen.add(accuracy);
  }
  for (const boundary of [69, 70, 81, 82, 91, 92])
    expect(seen.has(boundary)).toBe(true);
});
