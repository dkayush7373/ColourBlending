// IEC 61966-2-1 transfer functions, shared by the color spaces.
export function toLinear(value: number) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}
export function toSrgb(value: number) {
  return value <= 0.0031308
    ? 12.92 * value
    : 1.055 * value ** (1 / 2.4) - 0.055;
}
export function hexToLinear(hex: string): [number, number, number] {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new RangeError(hex);
  const component = (start: number) =>
    toLinear(parseInt(hex.slice(start, start + 2), 16) / 255);
  return [component(1), component(3), component(5)];
}
export function linearToHex(r: number, g: number, b: number) {
  return (
    "#" +
    [r, g, b]
      .map((x) =>
        Math.round(Math.max(0, Math.min(1, toSrgb(x))) * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase()
  );
}
// Björn Ottosson's D65 OKLab matrices.
export function hexToOklab(hex: string): [number, number, number] {
  const [r, g, b] = hexToLinear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export function oklabToHex([light, a, b]: readonly [number, number, number]) {
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return linearToHex(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  );
}
export function lerpOklab(from: string, to: string, progress: number) {
  const [l, a, b] = hexToOklab(from);
  const [L, A, B] = hexToOklab(to);
  const t = Math.min(1, Math.max(0, progress));
  return oklabToHex([l + t * (L - l), a + t * (A - a), b + t * (B - b)]);
}
export function tweenOklab(
  from: string,
  to: string,
  paint: (hex: string) => void,
) {
  if (
    from === to ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    paint(to);
    return () => {};
  }
  const start = performance.now();
  function tick(now: number) {
    const fraction = (now - start) / 300;
    paint(lerpOklab(from, to, fraction));
    if (fraction < 1) frame = requestAnimationFrame(tick);
  }
  let frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
