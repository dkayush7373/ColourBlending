import { expect, it } from "vitest";
import { ksOfHex, hexFromKs, mixRecipe } from "../../lib/color/km";
import { pigments, pigmentIds } from "../../lib/color/pigments";

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function hsl(hex: string) {
  const [r, g, b] = channels(hex);
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b);
  const range = hi - lo;
  const sector =
    hi === r
      ? (g - b) / range
      : hi === g
        ? 2 + (b - r) / range
        : 4 + (r - g) / range;
  return { hue: (sector * 60 + 360) % 360, lightness: (hi + lo) / 510 };
}
it("keeps all twelve pigments in tray order", () => {
  expect(pigmentIds).toEqual([
    "yellow",
    "orange",
    "red",
    "magenta",
    "violet",
    "blue",
    "cyan",
    "teal",
    "green",
    "brown",
    "white",
    "black",
  ]);
});
it("round trips unclipped reflectances", () => {
  expect(hexFromKs(ksOfHex("#7A4425"))).toBe("#7A4425");
});
it.each(pigmentIds)(
  "%s alone stays within 3 codes of its pigment in every channel",
  (id) => {
    const expected = pigments[id].hex;
    const actual = mixRecipe({ [id]: 1 });
    const [r, g, b] = channels(actual),
      [R, G, B] = channels(expected);
    expect(
      Math.max(Math.abs(r - R), Math.abs(g - G), Math.abs(b - B)),
      `${id}: ${actual}, expected ${expected} ±3 per channel`,
    ).toBeLessThanOrEqual(3);
  },
);
it("is commutative and scale invariant", () => {
  const color = mixRecipe({ blue: 1, yellow: 1 });
  expect(mixRecipe({ yellow: 1, blue: 1 })).toBe(color);
  expect(mixRecipe({ yellow: 2, blue: 2 })).toBe(color);
});
it("rejects negative, fractional and empty recipes", () => {
  for (const count of [-1, 0.5, 0])
    expect(() => mixRecipe({ red: count })).toThrow(RangeError);
});
for (const [a, b, low, high] of [
  ["yellow", "cyan", 95, 160],
  ["yellow", "blue", 70, 170],
  ["red", "blue", 255, 335],
  ["red", "yellow", 15, 45],
] as const) {
  it(`${a} + ${b} has hue ${low}–${high}°`, () => {
    const hex = mixRecipe({ [a]: 1, [b]: 1 });
    const { hue } = hsl(hex);
    expect(hue, `${hex}: ${hue}°`).toBeGreaterThanOrEqual(low);
    expect(hue, `${hex}: ${hue}°`).toBeLessThanOrEqual(high);
  });
}
it("lightens blue with white and keeps hue within 15°", () => {
  const blue = hsl(pigments.blue.hex);
  const light = hsl(mixRecipe({ blue: 1, white: 1 }));
  const angle = Math.abs(blue.hue - light.hue);
  expect(light.lightness).toBeGreaterThan(blue.lightness);
  expect(Math.min(angle, 360 - angle)).toBeLessThanOrEqual(15);
});
it("keeps black and white neutral", () => {
  const rgb = channels(mixRecipe({ black: 1, white: 1 }));
  expect(Math.max(...rgb) - Math.min(...rgb)).toBeLessThanOrEqual(6);
});
