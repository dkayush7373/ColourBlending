// Sharma, Wu & Dalal (2005), unit parametric factors. Angles in degrees.
const rad = Math.PI / 180;
function hue(b: number, a: number) {
  if (b === 0 && a === 0) return 0;
  const angle = Math.atan2(b, a) / rad;
  return angle < 0 ? angle + 360 : angle;
}
function chromaFactor(c: number) {
  const c7 = c ** 7;
  return Math.sqrt(c7 / (c7 + 25 ** 7));
}
export function deltaE00(
  [l1, a1, b1]: readonly [number, number, number],
  [l2, a2, b2]: readonly [number, number, number],
): number {
  const meanC = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = (1 - chromaFactor(meanC)) / 2;
  const A1 = a1 * (1 + G),
    A2 = a2 * (1 + G);
  const C1 = Math.hypot(A1, b1),
    C2 = Math.hypot(A2, b2);
  const h1 = hue(b1, A1),
    h2 = hue(b2, A2);
  const neutral = C1 * C2 === 0;
  const diff = h2 - h1;
  const dh = neutral
    ? 0
    : Math.abs(diff) <= 180
      ? diff
      : diff > 180
        ? diff - 360
        : diff + 360;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh * rad) / 2);
  const sum = h1 + h2;
  const H = neutral
    ? sum
    : Math.abs(diff) <= 180
      ? sum / 2
      : sum < 360
        ? (sum + 360) / 2
        : (sum - 360) / 2;
  const C = (C1 + C2) / 2;
  const T =
    1 -
    0.17 * Math.cos((H - 30) * rad) +
    0.24 * Math.cos(2 * H * rad) +
    0.32 * Math.cos((3 * H + 6) * rad) -
    0.2 * Math.cos((4 * H - 63) * rad);
  const lOffset = ((l1 + l2) / 2 - 50) ** 2;
  const sl = 1 + (0.015 * lOffset) / Math.sqrt(20 + lOffset);
  const sc = 1 + 0.045 * C;
  const sh = 1 + 0.015 * C * T;
  const theta = 30 * Math.exp(-(((H - 275) / 25) ** 2));
  const rt = -2 * chromaFactor(C) * Math.sin(2 * theta * rad);
  const x = (l2 - l1) / sl,
    y = (C2 - C1) / sc,
    z = dH / sh;
  return Math.sqrt(x * x + y * y + z * z + rt * y * z);
}
