"use client";
import { useRef, useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { GlPaintRenderer } from "../../lib/gl/renderer-gl";
import { CpuPaintRenderer } from "../../lib/paint/cpu/renderer";
import { watch } from "../../lib/gl/context";
import { clamp } from "../../lib/paint/cpu/grid";
import { Clock, AdaptiveQuality } from "../../lib/paint/clock";
import type { Renderer } from "../../lib/paint/renderer";
import { replay } from "../../lib/game/replay";
import type {
  PigmentId,
  ReplayEvent,
  StyleId,
  CanvasTextureId,
} from "../../lib/types";
import { Knife } from "./Knife";
import { t } from "../../lib/i18n/en";
import { useTune } from "./TuningPanel";
export interface Studio {
  renderer: Renderer;
  events: ReplayEvent[];
  add: (id: PigmentId, x: number, y: number) => void;
  replace: (events: ReplayEvent[]) => void;
}
export function PaintCanvas(props: {
  api: React.MutableRefObject<Studio | null>;
  events: ReplayEvent[];
  tint: string;
  style: StyleId;
  texture: CanvasTextureId;
  skin: number;
  quality: "auto" | "high" | "medium" | "low";
  onMix: (value: number) => void;
  onToast: (s: string) => void;
  onSpeed?: (speed: number) => void;
  onUp?: () => void;
  onEvent?: (e: ReplayEvent) => void;
  backdrop?: number;
  frozen?: boolean;
  tilt?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null),
    knife = useRef<HTMLDivElement>(null),
    debug = useRef<HTMLOutputElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const [fallback, setFallback] = useState(false);
  const active = props.events.some((e) => e.kind === "drop");
  const { api, style, texture, quality, tilt, backdrop } = props;
  useEffect(() => {
    if (!active) return;
    const host = box.current!,
      pointer = knife.current!,
      canvas = document.createElement("canvas");
    host.replaceChildren(canvas);
    canvas.className = "block h-full w-full touch-none";
    const width = host.clientWidth || 360;
    canvas.width = canvas.height = Math.round(
      width * Math.min(2, devicePixelRatio),
    );
    const opts = {
      quality:
        quality === "auto"
          ? innerWidth <= 768
            ? ("medium" as const)
            : ("high" as const)
          : quality,
      style,
      texture,
    };
    let renderer: Renderer,
      raf = 0,
      disposed = false,
      down = false,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      vx = 0,
      vy = 0,
      angle = 0,
      last = 0,
      time = 0,
      frame = 0,
      keyboard = false;
    const clock = new Clock(),
      adaptive = new AdaptiveQuality();
    let stop = () => {};
    const tick = () => {
      time += 1000 / 60;
      if (down && !latest.current.frozen) {
        if (keyboard) {
          const orbit = 0.075 + 0.065 * Math.sin(time * 0.006);
          tx = 0.5 + orbit * Math.cos(time * 0.012);
          ty = 0.5 + orbit * Math.sin(time * 0.012);
        }
        const drag = 2 * Math.sqrt(220) * 0.9;
        vx += (220 * (tx - x) - drag * vx) / 60;
        vy += (220 * (ty - y) - drag * vy) / 60;
        x = clamp(x + vx / 60);
        y = clamp(y + vy / 60);
        const speed = Math.hypot(vx, vy);
        angle += 0.35 * (clamp(vx * 25, -25, 25) - angle);
        show(x, y);
        if (speed > 0.001) {
          renderer.knifeMove(x, y, 1 / 60);
          record({ kind: "knife", x, y, t: time });
          latest.current.onSpeed?.(Math.min(1, speed));
        }
      }
      if (renderer.drops && renderer.age < 60) renderer.tick();
      if (
        ++frame % 24 === 0 &&
        renderer.drops &&
        renderer instanceof GlPaintRenderer
      )
        renderer.measure();
    };
    const animate = (now: number) => {
      raf = 0;
      if (disposed || renderer.lost || document.hidden) return;
      const dt = last ? now - last : 1000 / 60;
      last = now;
      if (renderer instanceof GlPaintRenderer) renderer.poll();
      clock.advance(dt / 1000, tick);
      renderer.draw();
      const mix = renderer.getMixLevel();
      latest.current.onMix(mix);
      const next = adaptive.observe(dt, renderer.size);
      const ema = adaptive.ema;
      if (
        quality === "auto" &&
        renderer instanceof GlPaintRenderer &&
        next !== renderer.size
      )
        renderer.resize(next);
      if (debug.current)
        debug.current.textContent =
          (renderer instanceof GlPaintRenderer ? "GL" : "CPU") +
          " · " +
          renderer.size +
          " · " +
          Math.round(1000 / ema) +
          " " +
          t.fps +
          " · " +
          ema.toFixed(1) +
          "ms · " +
          Math.round(mix * 100) +
          "% · " +
          t.spread +
          " " +
          renderer.spread.toFixed(1);
      if (
        down ||
        (renderer.drops && renderer.age < 60) ||
        (renderer instanceof GlPaintRenderer && renderer.readback.pending)
      )
        wake();
      else last = 0;
    };
    function wake() {
      if (!raf && !disposed && !document.hidden)
        raf = requestAnimationFrame(animate);
    }
    function record(e: ReplayEvent) {
      api.current!.events.push(e);
      latest.current.onEvent?.(e);
    }
    function replace(events: ReplayEvent[]) {
      api.current!.events = events.slice();
      time = events.at(-1)?.t ?? 0;
      frame = 0;
      last = 0;
      replay(renderer, events);
      latest.current.onMix(renderer.getMixLevel());
      wake();
    }
    function start(events: ReplayEvent[]) {
      renderer = fallback ? new CpuPaintRenderer() : new GlPaintRenderer();
      renderer.backdrop = backdrop ?? 0;
      try {
        renderer.init(canvas, opts);
      } catch {
        if (fallback) throw new Error(t.error);
        setFallback(true);
        latest.current.onToast(t.cpu);
        return;
      }
      if (
        process.env.NODE_ENV !== "production" &&
        new URLSearchParams(location.search).get("tune") === "1"
      ) {
        const tune = () => {
          renderer.tuning = { ...useTune.getState().data };
          renderer.strengths = useTune.getState().data as Partial<
            Record<PigmentId, number>
          >;
          wake();
        };
        tune();
        stop = useTune.subscribe(tune);
      }
      api.current = {
        renderer,
        events: [],
        replace,
        add(id, x, y) {
          if (renderer.lost) return;
          renderer.addDrop(id, x, y);
          record({ t: time, kind: "drop", pigment: id, x, y });
          frame = 0;
          latest.current.onMix(0);
          wake();
        },
      };
      replace(events);
    }
    start(latest.current.events);
    const cleanup = watch(
      canvas,
      () => {
        renderer.lost = true;
        cancelAnimationFrame(raf);
        raf = 0;
        end();
        latest.current.onToast(t.lost);
      },
      () => {
        const events = api.current?.events ?? [];
        stop();
        start(events);
      },
    );
    const show = (u: number, v: number) => {
      pointer.style.display = "block";
      pointer.style.left = u * 100 + "%";
      pointer.style.top = v * 100 + "%";
      pointer.style.transform = "rotate(" + (35 + angle) + "deg)";
    };
    function point(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      tx = clamp((e.clientX - rect.left) / rect.width);
      ty = clamp((e.clientY - rect.top) / rect.height);
    }
    function begin(e: PointerEvent) {
      if (!e.isPrimary || latest.current.frozen || renderer.lost) return;
      canvas.setPointerCapture(e.pointerId);
      point(e);
      down = true;
      vx = vy = 0;
      x = tx;
      y = ty;
      show(x, y);
      renderer.knifeMove(x, y, 1 / 60);
      record({ kind: "knife", x, y, t: time });
      wake();
    }
    function move(e: PointerEvent) {
      if (!e.isPrimary) return;
      const points = e.getCoalescedEvents?.();
      if (points?.length) for (const p of points) point(p);
      else point(e);
      if (!down && e.pointerType === "mouse") show(tx, ty);
    }
    function end() {
      if (!down) return;
      down = false;
      keyboard = false;
      renderer.knifeUp();
      record({ kind: "up", x, y, t: time });
      latest.current.onUp?.();
      hide();
    }
    function hide() {
      if (!down) pointer.style.display = "none";
    }
    function visibility() {
      last = 0;
      if (document.hidden) end();
      else wake();
    }
    function orient(e: DeviceOrientationEvent) {
      renderer.setLight(
        -0.45 + clamp(e.gamma ?? 0, -25, 25) / 100,
        0.6 + clamp(e.beta ?? 0, -25, 25) / 100,
      );
    }
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", t.canvas + ". " + t.keyboard);
    canvas.onkeydown = (e) => {
      if (renderer.lost || latest.current.frozen) return;
      const space = e.key === " " || e.key === "Enter";
      if (!space && !e.key.startsWith("Arrow")) return;
      e.preventDefault();
      if (!down) {
        down = true;
        vx = vy = 0;
        x = tx = 0.5;
        y = ty = 0.5;
        renderer.knifeMove(x, y, 1 / 60);
        record({ kind: "knife", x, y, t: time });
      }
      keyboard = space;
      if (!space) {
        tx = clamp(
          tx +
            (e.key === "ArrowRight" ? 0.08 : e.key === "ArrowLeft" ? -0.08 : 0),
        );
        ty = clamp(
          ty + (e.key === "ArrowDown" ? 0.08 : e.key === "ArrowUp" ? -0.08 : 0),
        );
      }
      wake();
    };
    canvas.onkeyup = (e) => {
      if (e.key === " " || e.key === "Enter" || e.key.startsWith("Arrow"))
        end();
    };
    canvas.onblur = end;
    canvas.onpointerdown = begin;
    canvas.onpointermove = move;
    canvas.onpointerup = end;
    canvas.onpointercancel = end;
    canvas.onlostpointercapture = end;
    canvas.onpointerleave = hide;
    document.addEventListener("visibilitychange", visibility);
    if (tilt) window.addEventListener("deviceorientation", orient);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      stop();
      cleanup();
      renderer.dispose();
      canvas.remove();
      api.current = null;
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("deviceorientation", orient);
    };
  }, [api, style, texture, quality, fallback, tilt, backdrop, active]);
  const flat = (on: boolean) => api.current?.renderer.setFlatView(on);
  return (
    <div className="paint-area relative mx-auto aspect-square w-full overflow-hidden rounded-chip shadow-soft">
      <div ref={box} className="absolute inset-0 rounded-chip bg-card" />
      {!active && (
        <div className="absolute inset-0 grid place-items-center rounded-chip bg-[#f7f5ef] text-sm text-[#5c5866]">
          {t.emptyPaint}
        </div>
      )}
      <div ref={knife} className="pointer-events-none absolute hidden">
        <div className="-translate-x-4">
          <Knife skin={props.skin} tint={props.tint} />
        </div>
      </div>
      <button
        disabled={!active}
        className="absolute right-2 top-2 grid place-items-center rounded-full bg-card shadow-soft"
        aria-label={t.flat}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          flat(true);
        }}
        onLostPointerCapture={() => flat(false)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") flat(true);
        }}
        onKeyUp={() => flat(false)}
        onBlur={() => flat(false)}
      >
        <Eye size={20} />
      </button>
      {process.env.NODE_ENV !== "production" && (
        <output
          aria-hidden="true"
          ref={debug}
          className="pointer-events-none absolute bottom-1 left-2 rounded bg-card/80 px-1 text-xs"
        />
      )}
    </div>
  );
}
