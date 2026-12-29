import { expect, it } from "vitest";
import { deltaE00 } from "../../lib/color/ciede2000";
// Supplementary test data, Sharma, Wu and Dalal, Color Research & Application (2005).
const pairs = [
  [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
  [[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
  [[50, 2.8361, -74.02], [50, 0, -82.7485], 3.4412],
  [[50, -1.3802, -84.2814], [50, 0, -82.7485], 1],
  [[50, -1.1848, -84.8006], [50, 0, -82.7485], 1],
  [[50, -0.9009, -85.5211], [50, 0, -82.7485], 1],
  [[50, 0, 0], [50, -1, 2], 2.3669],
  [[50, 2.49, -0.001], [50, -2.49, 0.0011], 7.2195],
  [[50, -0.001, 2.49], [50, 0.0011, -2.49], 4.7461],
  [[50, 2.5, 0], [73, 25, -18], 27.1492],
  [[50, 2.5, 0], [61, -5, 29], 22.8977],
  [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
] as const;
for (const [a, b, result] of pairs) {
  it(`matches Sharma for ${a} and ${b} in both directions`, () => {
    expect(deltaE00(a, b)).toBeCloseTo(result, 4);
    expect(deltaE00(b, a)).toBeCloseTo(result, 4);
    expect(deltaE00(a, a)).toEqual(0);
  });
}
