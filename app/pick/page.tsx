"use client";
import { useState, useRef, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { PaintChip } from "../../components/ui/Card";
import { t } from "../../lib/i18n/en";
import { nearestName } from "../../lib/color/names";
import { mixRecipe } from "../../lib/color/km";
import { solveRecipe } from "../../lib/game/recipes";
import { scoreMix } from "../../lib/game/scoring";
import { begin } from "../../store/game";
function hsl(h: number, s: number, l: number) {
  const x = l / 100,
    a = (s / 100) * Math.min(x, 1 - x);
  function channel(n: number) {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (x - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16)
      .padStart(2, "0");
  }
  return ("#" + channel(0) + channel(8) + channel(4)).toUpperCase();
}
export default function Pick() {
  const router = useRouter(),
    canvas = useRef<HTMLCanvasElement>(null);
  const [h, setH] = useState(0),
    [s, setS] = useState(100),
    [l, setL] = useState(50),
    [pixel, set] = useState(""),
    [loaded, load] = useState(false),
    [error, fail] = useState(false),
    [copied, setCopied] = useState(false),
    wheelDown = useRef(false);
  function sampleWheel(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    set("");
    setH(Math.round(((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360));
    setS(Math.min(100, Math.round((200 * Math.hypot(x, y)) / r.width)));
  }
  async function copyHex() {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  const hex = pixel || hsl(h, s, l);
  const [stable, settle] = useState(hex);
  useEffect(() => {
    const id = setTimeout(() => settle(hex), 120);
    return () => clearTimeout(id);
  }, [hex]);
  const match = useMemo(
    () => scoreMix(stable, mixRecipe(solveRecipe(stable))).accuracy,
    [stable],
  );
  const info = nearestName(hex);
  async function upload(file: File) {
    try {
      const image = await createImageBitmap(file),
        c = canvas.current!;
      c.width = image.width;
      c.height = image.height;
      c.getContext("2d")!.drawImage(image, 0, 0);
      image.close();
      load(true);
      fail(false);
    } catch {
      fail(true);
    }
  }
  return (
    <main className="grid gap-3">
      <h1>{t.pick}</h1>
      <div
        role="presentation"
        className="relative mx-auto aspect-square w-48 cursor-crosshair touch-none rounded-full shadow-soft ring-4 ring-card"
        style={{
          background:
            "radial-gradient(circle,#808080,transparent 70%),conic-gradient(red,yellow,lime,cyan,blue,magenta,red)",
        }}
        onPointerDown={(e) => {
          wheelDown.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          sampleWheel(e);
        }}
        onPointerMove={(e) => {
          if (wheelDown.current) sampleWheel(e);
        }}
        onPointerUp={() => {
          wheelDown.current = false;
        }}
        onPointerCancel={() => {
          wheelDown.current = false;
        }}
      >
        <span
          className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-soft"
          style={{
            backgroundColor: hex,
            left: 50 + 0.46 * s * Math.sin((h * Math.PI) / 180) + "%",
            top: 50 - 0.46 * s * Math.cos((h * Math.PI) / 180) + "%",
          }}
        />
      </div>
      {(
        [
          [t.hueLabel, h, setH, 360],
          [t.saturation, s, setS, 100],
          [t.lightness, l, setL, 100],
        ] as const
      ).map(([label, value, change, max]) => (
        <label className="flex items-center justify-between gap-2" key={label}>
          {label}
          <input
            className="h-11 w-1/2 accent-accent"
            type="range"
            max={max}
            value={value}
            onChange={(e) => {
              set("");
              change(Number(e.target.value));
            }}
          />
          {value}
        </label>
      ))}
      <label className="nav-pill relative overflow-hidden bg-card">
        {t.upload}
        <input
          aria-label={t.upload}
          type="file"
          className="absolute inset-0 opacity-0"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
          }}
        />
      </label>
      {error && <p role="alert">{t.invalidImage}</p>}
      {loaded && <p>{t.sample}</p>}
      <canvas
        ref={canvas}
        hidden={!loaded}
        className="w-full rounded-xl"
        onPointerDown={(e) => {
          const c = e.currentTarget,
            r = c.getBoundingClientRect(),
            data = c
              .getContext("2d")!
              .getImageData(
                ((e.clientX - r.left) * c.width) / r.width,
                ((e.clientY - r.top) * c.height) / r.height,
                1,
                1,
              ).data;
          set(
            "#" +
              Array.from(data.slice(0, 3))
                .map((x) => x.toString(16).padStart(2, "0"))
                .join("")
                .toUpperCase(),
          );
        }}
      />
      <div className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft">
        <PaintChip hex={hex} />
        <div className="min-w-0 grow">
          <b className="block truncate">
            {info.name} · {hex}
          </b>
          <p className="text-sm text-ink-soft">
            {t.possible} {stable === hex ? match + "%" : "…"}
          </p>
        </div>
        <Button
          tone="secondary"
          aria-label={copied ? t.hexCopied : t.copyHex}
          onClick={() => void copyHex()}
        >
          {copied ? <Check size={18} /> : <Copy size={18} />}
        </Button>
      </div>
      <Button
        onClick={() => {
          begin("classic", 0, { ...info, id: hex, hex });
          router.push("/play");
        }}
      >
        {t.pickTarget}
      </Button>
    </main>
  );
}
