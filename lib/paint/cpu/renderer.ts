import { Grid, clamp } from "./grid";
import { Renderer, type PaintRenderer } from "../renderer";
import type { PigmentId } from "../../types";
import { toSrgb } from "../../color/oklab";
export class CpuPaintRenderer extends Renderer {
  grid = new Grid();
  small!: CanvasRenderingContext2D;
  output!: CanvasRenderingContext2D;
  image!: ImageData;
  init(c: HTMLCanvasElement, opts: Parameters<PaintRenderer["init"]>[1]) {
    super.init(c, opts);
    this.output = c.getContext("2d")!;
    this.small = document.createElement("canvas").getContext("2d")!;
    this.small.canvas.width = this.small.canvas.height = this.size;
    this.image = this.small.createImageData(this.size, this.size);
    this.draw();
  }
  addDrop(id: PigmentId, x: number, y: number) {
    this.drop();
    this.grid.drop(id, x, y, this.strengths[id] ?? 1);
  }
  stroke(x: number, y: number, u: number, v: number, dt: number) {
    const g = this.grid;
    g.mix = this.tuning.mixRate;
    g.radius = this.tuning.knifeRadius;
    g.drag = this.tuning.dragGain;
    g.move(x, y, u, v, dt);
  }
  tick() {
    this.grid.relax = this.tuning.relax;
    this.grid.tick();
    this.age++;
  }
  erase() {
    this.grid.data.fill(0);
  }
  draw() {
    const a = this.grid.data,
      p = this.image.data,
      s = this.size * 4;
    const dark = this.opts.texture === "neon";
    for (let k = 0; k < a.length; k += 4) {
      const T = a[k + 3]!,
        cover = clamp(T / 0.35);
      const dx = (a[k - 1] ?? T) - (a[k + 7] ?? T),
        dy = (a[k + 3 - s] ?? T) - (a[k + 3 + s] ?? T);
      const length = Math.hypot(dx, dy, 0.3);
      const dot = (dx * this.lx - dy * this.ly + 0.195) / length;
      const d = this.flat ? 1 : 1 + 0.9 * (dot - 0.65);
      const spec =
        this.flat || this.opts.style === "watercolor"
          ? 0
          : Math.pow(
              clamp((dot + 0.3 / length) / 1.82),
              this.tuning.shininess,
            ) * this.tuning.specular;
      for (let c = 0; c < 3; c++) {
        const paper =
          this.backdrop === 4
            ? c === 0
              ? 0.98
              : 0.8
            : this.backdrop === 5
              ? c === 2
                ? 1
                : 0.8
              : dark
                ? 0.04
                : c === 0
                  ? 0.93
                  : c === 1
                    ? 0.91
                    : 0.87;
        const paint = cover ? this.grid.sample(k, c) * d + spec : 0;
        p[k + c] = 255 * toSrgb(clamp(paper * (1 - cover) + paint * cover));
      }
      p[k + 3] = 255;
    }
    this.small.putImageData(this.image, 0, 0);
    this.output.imageSmoothingEnabled = true;
    this.output.drawImage(
      this.small.canvas,
      0,
      0,
      this.canvas.width,
      this.canvas.height,
    );
  }
  dispose() {
    this.lost = true;
    this.small.canvas.width = 0;
  }
}
