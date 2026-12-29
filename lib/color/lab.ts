import { hexToLinear, linearToHex } from "./oklab";

// sRGB to CIE XYZ, D65 2° reference white, normalized to Y = 1.
const Xn = 0.95047,
  Zn = 1.08883;
const d = 6 / 29;
function f(t: number) {
  return t > d ** 3 ? Math.cbrt(t) : t / (3 * d * d) + 4 / 29;
}
function inverse(t: number) {
  return t > d ? t ** 3 : 3 * d * d * (t - 4 / 29);
}
export function hexToLab(hex: string): [number, number, number] {
  const [r, g, b] = hexToLinear(hex);
  const output: [number, number, number] = [0, 0, 0];
  writeLab(r, g, b, output, 0);
  return output;
}
export function writeLab(
  r: number,
  g: number,
  b: number,
  output: number[] | Float32Array,
  offset: number,
) {
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / Xn);
  const y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
  const z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / Zn);
  output[offset] = 116 * y - 16;
  output[offset + 1] = 500 * (x - y);
  output[offset + 2] = 200 * (y - z);
}
export function labToHex([L, a, b]: readonly [number, number, number]): string {
  const fy = (L + 16) / 116;
  const x = Xn * inverse(fy + a / 500);
  const y = inverse(fy);
  const z = Zn * inverse(fy - b / 200);
  return linearToHex(
    3.2404542 * x - 1.5371385 * y - 0.4985314 * z,
    -0.969266 * x + 1.8760108 * y + 0.041556 * z,
    0.0556434 * x - 0.2040259 * y + 1.0572252 * z,
  );
}
