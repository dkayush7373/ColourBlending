"use client";
import Image from "next/image";
import type { PigmentId } from "../../lib/types";
import { pigments } from "../../lib/color/pigments";
export function Dollop({
  id,
  url,
  n,
  hint,
  onTap,
}: {
  id: PigmentId;
  url?: string;
  n: number;
  hint: boolean;
  onTap: () => void;
}) {
  const { hex, label } = pigments[id];
  return (
    <button
      aria-label={label}
      title={label}
      className={
        "dollop relative aspect-square rounded-full " +
        (hint ? "shadow-soft ring-2 ring-accent" : "")
      }
      onClick={(e) => {
        if (
          document.documentElement.dataset.motion !== "reduce" &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          e.currentTarget.animate(
            [
              { transform: "scale(1.15,.9)" },
              { transform: "scale(.98,1.03)" },
              { transform: "none" },
            ],
            { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" },
          );
        onTap();
      }}
    >
      {url ? (
        <span className="absolute inset-1">
          <Image
            src={url}
            alt=""
            priority={id === "yellow"}
            unoptimized
            fetchPriority={id === "yellow" ? "high" : "low"}
            fill
            sizes="64px"
            className="rounded-full"
          />
        </span>
      ) : (
        <span
          className="absolute inset-1 rounded-full bg-cover"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 35% 30%,white,transparent 16%),radial-gradient(circle at 35% 30%," +
              hex +
              " 35%, #0008),linear-gradient(" +
              hex +
              "," +
              hex +
              ")",
          }}
        />
      )}
      {n > 0 && (
        <span className="absolute bottom-0 right-0 rounded-full bg-black px-1 text-xs font-bold text-white">
          ×{n}
        </span>
      )}
    </button>
  );
}
