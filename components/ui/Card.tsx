"use client";
import { useSettings } from "../../store/game";
import { useState } from "react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { tweenOklab } from "../../lib/color/oklab";
export const reveal = { type: "spring", stiffness: 180, damping: 22 } as const;
export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-chip bg-card p-5 shadow-soft ${className}`}>
      {children}
    </section>
  );
}
const media = "(prefers-reduced-motion: reduce)";
function observeMotion(update: () => void) {
  const query = window.matchMedia(media);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
export function PaintChip({
  hex,
  layoutId,
}: {
  hex: string;
  layoutId?: string;
}) {
  const preference = useSettings((s) => s.data.reduced);
  const reduced =
    useSyncExternalStore(
      observeMotion,
      () => window.matchMedia(media).matches,
      () => true,
    ) || preference;
  const ref = useRef<HTMLSpanElement>(null);
  const [motion, load] = useState<typeof import("framer-motion").motion>();
  useEffect(() => {
    if (reduced || motion) return;
    let live = true;
    function activate() {
      void import("framer-motion").then((m) => {
        if (live) load(() => m.motion);
      });
    }
    if (layoutId === "target") {
      document.addEventListener("pointerdown", activate, { once: true });
      document.addEventListener("keydown", activate, { once: true });
    } else activate();
    return () => {
      live = false;
      document.removeEventListener("pointerdown", activate);
      document.removeEventListener("keydown", activate);
    };
  }, [layoutId, motion, reduced]);

  const current = useRef(hex);
  useEffect(() => {
    if (reduced) {
      current.current = hex;
      return;
    }
    return tweenOklab(current.current, hex, (color) => {
      current.current = color;
      if (ref.current) ref.current.style.backgroundColor = color;
    });
  }, [hex, reduced]);
  const chipClass = "paint-chip block h-12 w-12 rounded-xl";
  if (reduced || !motion)
    return (
      <span
        ref={ref}
        aria-hidden
        className={chipClass}
        style={{ backgroundColor: hex }}
      />
    );
  return (
    <motion.span
      layoutId={layoutId}
      ref={ref}
      aria-hidden
      className={chipClass}
      initial={{ rotate: 1, opacity: 1 }}
      animate={{ rotate: 0, opacity: 1 }}
      transition={{ ...reveal, layout: { type: "spring", duration: 0.42 } }}
      style={{ backgroundColor: current.current }}
    />
  );
}
