import { pigKs, reflectance } from "../../color/km";
import { pigmentIds } from "../../color/pigments";
import type { PigmentId } from "../../types";

export const clamp = (v: number, lo = 0, hi = 1) =>
  Math.max(lo, Math.min(hi, v));
export class Grid {
  readonly n = 128;
  data = new Float32Array(this.n * this.n * 4);
  spare = new Float32Array(this.data.length);
  radius = 0.085;
  mix = 0.55;
  drag = 1;
  relax = 0.02;
  drop(id: PigmentId, x: number, y: number, strength = 1) {
    const [, r, g, b] = pigKs[pigmentIds.indexOf(id)]!,
      n = this.n,
      R = 0.077 * n;
    const cx = Math.round(clamp(x, 0.08, 0.92) * n),
      cy = Math.round(clamp(y, 0.08, 0.92) * n);
    for (let j = cy - Math.floor(R); j <= cy + R; j++)
      for (let i = cx - Math.floor(R); i <= cx + R; i++) {
        const d = ((i - cx) ** 2 + (j - cy) ** 2) / (R * R);
        if (d >= 1) continue;
        const p = 2 * (1 - d) ** 1.5,
          k = (j * n + i) * 4;
        this.data[k]! += r * p * strength;
        this.data[k + 1]! += g * p * strength;
        this.data[k + 2]! += b * p * strength;
        this.data[k + 3]! += p;
      }
    this.spread();
  }
  // Redistribute excess to neighbors without dropping absorption at the thickness cap.
  spread() {
    const a = this.data,
      n = this.n;
    for (let pass = 0; pass < n; pass++) {
      let done = true;
      for (let i = 3; i < a.length; i += 4) {
        const T = a[i]!;
        if (T <= 4) continue;
        done = false;
        const f = (T - 4) / T / 4;
        for (let c = i - 3; c <= i; c++) {
          const q = a[c]! * f;
          if (i >= n * 4) {
            a[c - n * 4]! += q;
            a[c]! -= q;
          }
          if (i < a.length - n * 4) {
            a[c + n * 4]! += q;
            a[c]! -= q;
          }
          if (i % (4 * n) > 3) {
            a[c - 4]! += q;
            a[c]! -= q;
          }
          if (i % (4 * n) < 4 * n - 1) {
            a[c + 4]! += q;
            a[c]! -= q;
          }
        }
      }
      if (done) break;
    }
  }
  // Forward bilinear transport is the conservative counterpart of backtracing.
  move(x: number, y: number, u: number, v: number, dt: number) {
    const n = this.n,
      dist = Math.hypot(u - x, v - y);
    if (!dist) return;
    const steps = Math.ceil(dist / (0.3 * this.radius)),
      dx = ((u - x) * n) / steps,
      dy = ((v - y) * n) / steps,
      R = this.radius * n;
    const speed = clamp(dist / Math.max(dt, 1 / 60));
    for (let s = 1; s <= steps; s++) {
      const cx = x * n + s * dx,
        cy = y * n + s * dy,
        a = this.data,
        z = this.spare;
      z.set(a);
      const left = Math.max(0, Math.floor(cx - R)),
        right = Math.min(n - 1, cx + R);
      const top = Math.max(0, Math.floor(cy - R)),
        bottom = Math.min(n - 1, cy + R);
      for (let j = top; j <= bottom; j++)
        for (let i = left; i <= right; i++) {
          const k = (j * n + i) * 4;
          if (!a[k + 3]) continue;
          const d = Math.hypot(i - cx, j - cy) / R;
          if (d >= 1) continue;
          const f = clamp((1 - d) / 0.65),
            w = f * f * (3 - 2 * f);
          const ridge = d < 0.6 ? 0.22 * (1 - d / 0.6) : (0.1 * (1 - d)) / 0.4;
          const X = clamp(
              i + (dx * this.drag + (i - cx) * ridge) * w,
              0,
              n - 1,
            ),
            Y = clamp(j + (dy * this.drag + (j - cy) * ridge) * w, 0, n - 1);
          const l = Math.floor(X),
            t = Math.floor(Y),
            rx = X - l,
            ry = Y - t;
          for (let c = 0; c < 4; c++) {
            const val = a[k + c]!,
              amount = val * w * this.mix * speed,
              p = val - amount;
            z[k + c]! -= val;
            const base = 4 * (t * n + l) + c;
            z[base]! += p * (1 - rx) * (1 - ry);
            if (rx) z[base + 4]! += p * rx * (1 - ry);
            if (ry) z[base + 4 * n]! += p * (1 - rx) * ry;
            if (rx && ry) z[base + 4 * n + 4]! += p * rx * ry;
            const stride = Math.round(1.5 * (1 + 2 * speed));
            for (let b = -1; b <= 1; b++)
              for (let h = -1; h <= 1; h++)
                z[
                  4 *
                    (clamp(j + b * stride, 0, n - 1) * n +
                      clamp(i + h * stride, 0, n - 1)) +
                    c
                ]! += amount / 9;
          }
        }
      this.data = z;
      this.spare = a;
    }
    this.spread();
  }
  tick() {
    const n = this.n,
      a = this.data,
      z = this.spare,
      row = 4 * n;
    for (let k = 0; k < a.length; k += 4) {
      const up = k >= row ? -row : 0,
        down = k < a.length - row ? row : 0,
        left = k % row ? -4 : 0,
        right = k % row === row - 4 ? 0 : 4;
      for (let c = k; c < k + 4; c++) {
        const sum =
          a[c + left]! +
          a[c + right]! +
          a[c + up]! +
          a[c + down]! +
          a[c + left + up]! +
          a[c + right + up]! +
          a[c + left + down]! +
          a[c + right + down]!;
        // Move height together with its absorption to preserve color at thin edges.
        z[c] = a[c]! + ((sum - 8 * a[c]!) * (this.relax + 0.03)) / 9;
      }
    }
    this.data = z;
    this.spare = a;
  }
  sample(k: number, c: number) {
    return reflectance(this.data[k + c]! / Math.max(0.0001, this.data[k + 3]!));
  }
}
