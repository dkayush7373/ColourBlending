import type { CanvasTextureId, StyleId, PigmentId } from "../types";
export interface PaintRenderer {
  init(
    canvas: HTMLCanvasElement,
    opts: {
      quality: "high" | "medium" | "low";
      style: StyleId;
      texture: CanvasTextureId;
    },
  ): void;
  addDrop(pigment: PigmentId, x: number, y: number): void;
  knifeMove(x: number, y: number, dt: number): void;
  knifeUp(): void;
  setLight(x: number, y: number): void;
  setFlatView(on: boolean): void;
  getMixLevel(): number;
  clear(): void;
  wipe(): Promise<void>;
  snapshotPng(size: number): Promise<Blob>;
  dispose(): void;
}
export const defaults = {
  bumpScale: 6,
  shininess: 90,
  specular: 0.85,
  softbox: 0.35,
  knifeRadius: 0.085,
  mixRate: 0.55,
  dragGain: 1,
  relax: 0.02,
};
export abstract class Renderer implements PaintRenderer {
  canvas!: HTMLCanvasElement;
  opts!: Parameters<PaintRenderer["init"]>[1];
  strengths: Partial<Record<PigmentId, number>> = {};
  tuning = { ...defaults };
  backdrop = 0;
  x = -1;
  y = -1;
  lx = -0.45;
  ly = 0.6;
  flat = false;
  drops = 0;
  travel = 0;
  level = -1;
  spread = 0;
  baseline = 0;
  age = 0;
  size = 128;
  lost = false;
  abstract addDrop(p: PigmentId, x: number, y: number): void;
  abstract stroke(x: number, y: number, u: number, v: number, dt: number): void;
  abstract tick(): void;
  abstract draw(): void;
  abstract erase(): void;
  abstract dispose(): void;
  init(canvas: HTMLCanvasElement, opts: Parameters<PaintRenderer["init"]>[1]) {
    this.canvas = canvas;
    this.opts = opts;
  }
  drop() {
    this.drops++;
    this.level = -1;
    this.travel = this.age = this.baseline = 0;
  }
  knifeMove(x: number, y: number, dt: number) {
    if (this.x >= 0) {
      const d = Math.hypot(this.x - x, this.y - y);
      if (d > 0) {
        this.travel += d;
        this.stroke(this.x, this.y, x, y, dt);
        this.age = 0;
      }
    }
    this.x = x;
    this.y = y;
  }
  knifeUp() {
    this.x = this.y = -1;
  }
  setLight(x: number, y: number) {
    this.lx = x;
    this.ly = y;
    this.draw();
  }
  setFlatView(on: boolean) {
    this.flat = on;
    this.draw();
  }
  getMixLevel() {
    return this.drops === 0
      ? 0
      : this.level >= 0
        ? this.level
        : Math.min(1, this.travel / (this.drops * 0.9));
  }
  clear() {
    this.drops = this.travel = this.age = this.baseline = this.spread = 0;
    this.level = -1;
    this.knifeUp();
    this.erase();
    this.draw();
  }
  async wipe() {
    if (
      document.documentElement.dataset.motion !== "reduce" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const start = performance.now(),
        radius = this.tuning.knifeRadius;
      this.tuning.knifeRadius = 0.5;
      await new Promise<void>((resolve) => {
        let prev = 0;
        const sweep = (now: number) => {
          const x = Math.min(1, (now - start) / 500);
          if (!this.lost) {
            this.stroke(prev, 0.5, x, 0.5, 1 / 60);
            this.draw();
          }
          prev = x;
          if (x < 1) requestAnimationFrame(sweep);
          else resolve();
        };
        requestAnimationFrame(sweep);
      });
      this.tuning.knifeRadius = radius;
    }
    if (!this.lost) this.clear();
  }
  async snapshotPng(size: number) {
    this.draw();
    const copy = document.createElement("canvas");
    copy.width = copy.height = size;
    copy.getContext("2d")!.drawImage(this.canvas, 0, 0, size, size);
    return new Promise<Blob>((resolve, reject) =>
      copy.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("PNG"))),
        "image/png",
      ),
    );
  }
}
