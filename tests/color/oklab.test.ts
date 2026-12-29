import { afterEach, expect, it, vi } from "vitest";
import {
  hexToOklab,
  oklabToHex,
  lerpOklab,
  tweenOklab,
} from "../../lib/color/oklab";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it("matches the OKLab reference for red", () => {
  const [l, a, b] = hexToOklab("#FF0000");
  expect(l).toBeCloseTo(0.627955, 5);
  expect(a).toBeCloseTo(0.224863, 5);
  expect(b).toBeCloseTo(0.125846, 5);
});
it.each(["#000000", "#FFFFFF", "#E95420", "#00A08A", "#17171B"])(
  "round trips %s",
  (hex) => expect(oklabToHex(hexToOklab(hex))).toBe(hex),
);
it("clamps interpolation and uses perceptual lightness", () => {
  expect(lerpOklab("#000000", "#FFFFFF", 0.5)).toBe("#636363");
  expect(lerpOklab("#000000", "#FFFFFF", 2)).toBe("#FFFFFF");
  expect(lerpOklab("#000000", "#FFFFFF", -1)).toBe("#000000");
  expect(() => hexToOklab("no")).toThrow(RangeError);
});
it("tweens over 300 ms and cancels pending animation", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.spyOn(performance, "now").mockReturnValue(0);
  let tick: FrameRequestCallback = () => {};
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    tick = cb;
    return 1;
  });
  const cancel = vi.fn();
  vi.stubGlobal("cancelAnimationFrame", cancel);
  const paint = vi.fn();
  const stop = tweenOklab("#000000", "#FFFFFF", paint);
  tick(150);
  expect(paint).toHaveBeenLastCalledWith("#636363");
  tick(300);
  expect(paint).toHaveBeenLastCalledWith("#FFFFFF");
  stop();
  expect(cancel).toHaveBeenCalledWith(1);
});
it("updates immediately with reduced motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const paint = vi.fn();
  tweenOklab("#000000", "#FFFFFF", paint)();
  expect(paint).toHaveBeenCalledWith("#FFFFFF");
});
