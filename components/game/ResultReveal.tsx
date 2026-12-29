import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { createRng } from "../../lib/game/rng";
import { t } from "../../lib/i18n/en";
import type { RoundResult } from "../../lib/types";
import { useSettings } from "../../store/game";
export function ResultReveal({ round }: { round: RoundResult }) {
  const ref = useRef<HTMLCanvasElement>(null),
    [score, set] = useState(0);
  const reduced = useSettings((s) => s.data.reduced);
  useEffect(() => {
    if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(round.accuracy);
      return;
    }
    const start = performance.now(),
      c = ref.current?.getContext("2d");
    const rand = createRng(round.mixHex);
    const particles = Array.from({ length: 60 }, () => ({
      x: rand() * 400 - 200,
      y: rand() * 350 + 100,
      r: rand() * 6 + 2,
    }));
    let frame = 0;
    const animate = (now: number) => {
      const time = (now - start) / 1000;
      set(Math.round(round.accuracy * Math.min(1, time / 0.42)));
      if (c && round.stars === 3) {
        c.clearRect(0, 0, 420, 420);
        c.fillStyle = round.mixHex;
        c.globalAlpha = Math.max(0, 1 - time / 1.2);
        for (const p of particles) {
          c.beginPath();
          c.arc(
            210 + p.x * time,
            210 - p.y * time + 400 * time * time,
            p.r,
            0,
            2 * Math.PI,
          );
          c.fill();
        }
      }
      if (time < 1.2) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [round, reduced]);
  return (
    <div className="relative" role="status">
      <span className="sr-only">
        {round.accuracy +
          " " +
          t.percent +
          ", " +
          round.stars +
          " " +
          (round.stars === 1 ? t.star : t.stars.toLowerCase())}
      </span>
      <canvas
        className="pointer-events-none absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-1/2"
        ref={ref}
        width={420}
        height={420}
      />
      <div className="flex justify-center gap-2">
        {[1, 2, 3].map((i) => (
          <Star
            key={i}
            size={32}
            style={{ animationDelay: i * 90 + "ms" }}
            className={
              i <= round.stars ? "pop fill-warn text-warn" : "text-strong"
            }
          />
        ))}
      </div>
      <div aria-hidden="true" className="display">
        {score}%
      </div>
    </div>
  );
}
