import { afterEach, it, expect, vi } from "vitest";
import { CpuPaintRenderer } from "../../lib/paint/cpu/renderer";
import { GlPaintRenderer } from "../../lib/gl/renderer-gl";
import { watch } from "../../lib/gl/context";
import { replay } from "../../lib/game/replay";
import { swatchCard } from "../../lib/share/image";
import type { ReplayEvent } from "../../lib/types";
import { t } from "../../lib/i18n/en";
const opts = { style: "glossy", texture: "paper", quality: "low" } as const;
afterEach(() => {
  vi.restoreAllMocks();
  delete document.documentElement.dataset.motion;
});
function drawing() {
  const canvas = document.createElement("canvas");
  const ctx = {
    canvas,
    createImageData: (w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    }),
    drawImage: vi.fn(),
    putImageData: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    (kind) =>
      kind === "2d" ? (ctx as unknown as CanvasRenderingContext2D) : null,
  );
  return ctx;
}
it("replays CPU paint incrementally or in one pass and wipes in reduced motion", async () => {
  const ctx = drawing();
  const r = new CpuPaintRenderer();
  r.init(ctx.canvas, opts);
  expect(r.getMixLevel()).toBe(0);
  const events: ReplayEvent[] = [
    { kind: "drop", pigment: "red", t: 0, x: 0.5, y: 0.5 },
    { kind: "knife", t: 17, x: 0.5, y: 0.5 },
    { kind: "knife", t: 34, x: 0.53, y: 0.51 },
    { kind: "up", t: 51, x: 0.53, y: 0.51 },
  ];
  const cursor = replay(r, events, 17);
  expect(cursor).toEqual(2);
  r.setFlatView(true);
  const k = (64 * 128 + 64) * 4;
  expect([...r.image.data.slice(k, k + 4)]).toEqual([224, 36, 36, 255]);
  replay(r, events, Infinity, cursor);
  const incremental = r.grid.data.slice();
  expect(r.travel).toBeGreaterThan(0);
  expect(r.x).toBe(-1);
  replay(r, events);
  expect(r.grid.data.every((v, i) => incremental[i] === v)).toBe(true);
  r.setFlatView(false);
  r.setLight(0.25, 0.25);
  document.documentElement.dataset.motion = "reduce";
  await r.wipe();
  expect(r.drops).toBe(0);
  expect(r.grid.data.every((v) => v === 0)).toBe(true);
  r.dispose();
  expect(r.lost).toBe(true);
});
it("rejects a missing WebGL2 context and removes recovery listeners", () => {
  const ctx = drawing();
  expect(() => new GlPaintRenderer().init(ctx.canvas, opts)).toThrow("WebGL2");
  const lost = vi.fn(),
    restore = vi.fn();
  const stop = watch(ctx.canvas, lost, restore);
  expect(
    ctx.canvas.dispatchEvent(
      new Event("webglcontextlost", { cancelable: true }),
    ),
  ).toBe(false);
  ctx.canvas.dispatchEvent(new Event("webglcontextrestored"));
  stop();
  ctx.canvas.dispatchEvent(new Event("webglcontextrestored"));
  expect(lost).toHaveBeenCalledOnce();
  expect(restore).toHaveBeenCalledOnce();
});
it("draws the recipe and brand on the square export", () => {
  const ctx = drawing();
  const blob = vi
    .spyOn(HTMLCanvasElement.prototype, "toBlob")
    .mockImplementation((cb) => cb(null));
  swatchCard({
    id: "1",
    name: "Red",
    hex: "#E02424",
    recipe: { red: 2 },
    family: "red",
    accuracy: 100,
    ts: 1,
  });
  expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 1080, 1080);
  expect(ctx.fillText).toHaveBeenCalledWith("Vermilion Red ×2", 48, 750);
  expect(ctx.fillText).toHaveBeenCalledWith(t.appName, 48, 1044);
  expect(blob).toHaveBeenCalledOnce();
});
