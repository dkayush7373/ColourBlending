import { toLinear } from "../color/oklab";
import { writeLab } from "../color/lab";
export function half(v: number) {
  const sign = v & 32768 ? -1 : 1,
    e = (v >> 10) & 31,
    m = v & 1023;
  return (
    sign *
    (e === 31
      ? m
        ? NaN
        : Infinity
      : e
        ? (1 + m / 1024) * 2 ** (e - 15)
        : m * 2 ** -24)
  );
}
export class Readback {
  floats = new Float32Array(24 * 24 * 4);
  halves = new Uint16Array(this.floats.length);
  lab = new Float32Array(24 * 24 * 3);
  private buffer: WebGLBuffer | null = null;
  private fence: WebGLSync | null = null;
  private type = 0;
  get pending() {
    return this.fence !== null;
  }
  init(gl: WebGL2RenderingContext) {
    this.type = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);
    if (this.type !== gl.FLOAT && this.type !== gl.HALF_FLOAT) return;
    this.buffer = gl.createBuffer();
    if (!this.buffer) return;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
    gl.bufferData(
      gl.PIXEL_PACK_BUFFER,
      this.floats.byteLength,
      gl.DYNAMIC_COPY,
    );
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  }
  request(gl: WebGL2RenderingContext) {
    if (!this.buffer || this.fence) return;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
    gl.readPixels(0, 0, 24, 24, gl.RGBA, this.type, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    this.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  }
  cancel(gl: WebGL2RenderingContext) {
    if (this.fence) gl.deleteSync(this.fence);
    this.fence = null;
  }
  dispose(gl: WebGL2RenderingContext) {
    this.cancel(gl);
    if (this.buffer) gl.deleteBuffer(this.buffer);
    this.buffer = null;
  }
  read(gl: WebGL2RenderingContext) {
    if (!this.fence) return;
    const status = gl.clientWaitSync(this.fence, 0, 0);
    if (status === gl.TIMEOUT_EXPIRED) return;
    this.cancel(gl);
    if (status === gl.WAIT_FAILED) return -1;
    const buf = this.type === gl.FLOAT ? this.floats : this.halves;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.buffer);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, buf);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    if (gl.getError() !== gl.NO_ERROR) return -1;
    if (this.type === gl.HALF_FLOAT)
      for (let i = 0; i < buf.length; i++) this.floats[i] = half(buf[i]!);
    let l = 0,
      a = 0,
      b = 0,
      n = 0;
    for (let k = 0; k < buf.length; k += 4) {
      if (this.floats[k + 3]! <= 0.1) continue;
      writeLab(
        toLinear(this.floats[k]!),
        toLinear(this.floats[k + 1]!),
        toLinear(this.floats[k + 2]!),
        this.lab,
        3 * n,
      );
      l += this.lab[3 * n]!;
      a += this.lab[3 * n + 1]!;
      b += this.lab[3 * n + 2]!;
      n++;
    }
    if (!n) return -1;
    let spread = 0;
    for (let i = 0; i < n; i++)
      spread += Math.hypot(
        this.lab[3 * i]! - l / n,
        this.lab[3 * i + 1]! - a / n,
        this.lab[3 * i + 2]! - b / n,
      );
    return spread / n;
  }
}
