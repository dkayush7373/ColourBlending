import { display } from "./shaders/display.glsl";
import { context } from "./context";
import { pass } from "./pass";
import { target } from "./targets";
import { Readback } from "./readback";
import { splat, knife, relax, sample, copy } from "./shaders/state.glsl";
import { Renderer, type PaintRenderer } from "../paint/renderer";
import { pigKs } from "../color/km";
import { pigmentIds } from "../color/pigments";
import type { PigmentId } from "../types";
import { clamp } from "../paint/cpu/grid";

export class GlPaintRenderer extends Renderer {
  gl!: WebGL2RenderingContext;
  front!: ReturnType<typeof target>;
  back!: typeof this.front;
  small!: typeof this.front;
  programs: Record<string, ReturnType<typeof pass>> = {};
  readback = new Readback();
  clock = 0;
  pure = -1;
  ripples = new Float32Array(12);
  init(canvas: HTMLCanvasElement, opts: Parameters<PaintRenderer["init"]>[1]) {
    super.init(canvas, opts);
    this.size =
      opts.quality === "high" ? 256 : opts.quality === "medium" ? 192 : 160;
    const gl = (this.gl = context(canvas));
    try {
      for (const [name, shader] of Object.entries({
        splat,
        knife,
        relax,
        sample,
        copy,
        display,
      }))
        this.programs[name] = pass(gl, shader);
      this.front = target(gl, this.size);
      this.back = target(gl, this.size);
      this.small = target(gl, 24);
      this.readback.init(gl);
      this.clear();
    } catch (e) {
      this.dispose();
      throw e;
    }
  }
  begin(name: string, dest: typeof this.front | null = this.back) {
    const p = this.programs[name]!;
    p.use(this.front.tex, dest?.fb ?? null, dest?.n ?? this.canvas.width);
    this.gl.uniform1f(p.u("px"), 1 / this.size);
    return p;
  }
  flip() {
    const temp = this.front;
    this.front = this.back;
    this.back = temp;
  }
  resize(n: number) {
    if (this.size === n) return;
    const a = target(this.gl, n);
    try {
      const b = target(this.gl, n);
      this.begin("copy", a).draw();
      this.front.dispose();
      this.back.dispose();
      this.front = a;
      this.back = b;
      this.size = n;
    } catch (e) {
      a.dispose();
      throw e;
    }
  }
  addDrop(id: PigmentId, x: number, y: number) {
    this.readback.cancel(this.gl);
    this.drop();
    const gl = this.gl,
      p = this.begin("splat"),
      i = pigmentIds.indexOf(id),
      [, r, g, b] = pigKs[i]!;
    this.pure = this.drops === 1 || this.pure === i ? i : -1;
    const cx = clamp(x, 0.08, 0.92),
      cy = 1 - clamp(y, 0.08, 0.92);
    gl.uniform2f(p.u("center"), cx, cy);
    const strength = this.strengths[id] ?? 1;
    gl.uniform3f(p.u("ks"), r * strength, g * strength, b * strength);
    p.draw();
    this.flip();
    const k = (this.drops % 4) * 3;
    this.ripples[k] = cx;
    this.ripples[k + 1] = cy;
    this.ripples[k + 2] = this.clock;
  }
  stroke(x: number, y: number, u: number, v: number, dt: number) {
    const d = Math.hypot(u - x, v - y),
      steps = Math.ceil(d / (0.3 * this.tuning.knifeRadius)),
      gl = this.gl;
    if (!steps) return;
    const dx = (u - x) / steps,
      dy = (y - v) / steps;
    for (let i = 0; i < steps; i++) {
      const p = this.begin("knife");
      gl.uniform2f(p.u("prev"), x + dx * i, 1 - y + dy * i);
      gl.uniform2f(p.u("now"), x + dx * (i + 1), 1 - y + dy * (i + 1));
      gl.uniform2f(
        p.u("drag"),
        dx * this.tuning.dragGain,
        dy * this.tuning.dragGain,
      );
      gl.uniform1f(p.u("radius"), this.tuning.knifeRadius);
      gl.uniform1f(p.u("speed"), clamp(d / Math.max(dt, 1 / 60)));
      gl.uniform1f(p.u("mixRate"), this.tuning.mixRate);
      p.draw();
      this.flip();
    }
  }
  tick() {
    this.age++;
    this.clock += 1 / 60;
    const p = this.begin("relax");
    this.gl.uniform1f(p.u("rate"), this.tuning.relax);
    p.draw();
    this.flip();
  }
  measure() {
    this.begin("sample", this.small).draw();
    this.readback.request(this.gl);
  }
  poll() {
    const spread = this.readback.read(this.gl);
    if (spread === undefined) return;
    this.spread = spread;
    if (this.spread < 0) {
      this.level = -1;
      return;
    }
    this.baseline = Math.max(this.baseline, this.spread);
    this.level = this.baseline < 3 ? 1 : clamp(1 - this.spread / this.baseline);
  }
  draw(dollop = -1) {
    if (this.lost) return;
    const gl = this.gl,
      p = this.begin("display", null),
      t = this.tuning,
      style = this.opts.style;
    gl.uniform1i(
      p.u("style"),
      style === "glossy"
        ? 0
        : style === "matte"
          ? 1
          : style === "watercolor"
            ? 2
            : 3,
    );
    gl.uniform1i(
      p.u("paper"),
      this.backdrop > 3
        ? this.backdrop
        : this.opts.texture === "paper"
          ? 0
          : this.opts.texture === "linen"
            ? 1
            : this.opts.texture === "wood"
              ? 2
              : 3,
    );
    gl.uniform1f(p.u("time"), this.clock);
    gl.uniform3fv(p.u("ripples"), this.ripples);
    gl.uniform2f(p.u("lightXY"), this.lx, this.ly);
    gl.uniform1f(p.u("shine"), style === "matte" ? 20 : t.shininess);
    gl.uniform1f(p.u("scale"), style === "matte" ? 4 : t.bumpScale);
    gl.uniform1f(p.u("specular"), style === "matte" ? 0.2 : t.specular);
    gl.uniform1f(p.u("softbox"), style === "matte" ? 0 : t.softbox);
    gl.uniform1i(p.u("flatView"), Number(this.flat));
    gl.uniform1i(p.u("uniformPigment"), Number(this.pure >= 0));
    if (this.pure >= 0) {
      const c = pigKs[this.pure]!,
        w = this.strengths[c[0]] ?? 1;
      gl.uniform3f(p.u("pureKs"), c[1] * w, c[2] * w, c[3] * w);
    }
    gl.uniform1i(p.u("dollop"), Number(dollop >= 0));
    if (dollop >= 0) {
      const color = pigKs[dollop]!;
      gl.uniform3f(p.u("pigment"), color[1], color[2], color[3]);
    }
    p.draw();
  }
  erase() {
    this.readback.cancel(this.gl);
    this.pure = -1;
    this.ripples.fill(-1);
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this.front.fb);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }
  dispose() {
    this.lost = true;
    if (!this.gl || this.gl.isContextLost()) return;
    this.readback.dispose(this.gl);
    this.front?.dispose();
    this.back?.dispose();
    this.small?.dispose();
    Object.values(this.programs).forEach((p) => p.dispose());
  }
}
