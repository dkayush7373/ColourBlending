import { expect, it } from "vitest";
import { hexToLab, labToHex } from "../../lib/color/lab";
import { pigments } from "../../lib/color/pigments";
it("uses the D65 sRGB reference white and primaries", () => {
  const [L, a, b] = hexToLab("#FF0000");
  expect(L).toBeCloseTo(53.2408, 3);
  expect(a).toBeCloseTo(80.0925, 3);
  expect(b).toBeCloseTo(67.2032, 3);
  expect(hexToLab("#FFFFFF")[0]).toBeCloseTo(100, 4);
  expect(hexToLab("#000000")).toEqual([0, 0, 0]);
});
it.each(["#FFFFFF", "#000000", ...Object.values(pigments).map((x) => x.hex)])(
  "round trips %s through Lab",
  (hex) => expect(labToHex(hexToLab(hex))).toEqual(hex),
);
