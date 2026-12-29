"use client";
import { useEffect, useState } from "react";
import { Dollop } from "./Dollop";
import type { Recipe, PigmentId } from "../../lib/types";
import { pigmentIds } from "../../lib/color/pigments";
let art: Promise<string[]> | undefined;
async function renderTray() {
  const { GlPaintRenderer } = await import("../../lib/gl/renderer-gl");
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 160;
  const r = new GlPaintRenderer();
  try {
    r.init(canvas, { quality: "low", style: "glossy", texture: "paper" });
    const images: string[] = [];
    for (let i = 0; i < pigmentIds.length; i++) {
      r.draw(i);
      const url = await new Promise<string>((resolve, reject) =>
        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error("dollop"));
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        }),
      );
      images.push(url);
    }
    return images;
  } catch {
    return [];
  } finally {
    r.dispose();
  }
}
export function PaintTray({
  recipe,
  onTap,
  hints = [],
}: {
  recipe: Recipe;
  onTap: (id: PigmentId) => void;
  hints?: PigmentId[];
}) {
  // Ship the 160px swatches rendered by our shader. Regenerate them in the tuning view.
  const [urls, setUrls] = useState(() =>
    pigmentIds.map((_, i) => "/dollops/" + i + ".webp"),
  );
  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" ||
      new URLSearchParams(location.search).get("tune") !== "1"
    )
      return;
    let live = true;
    art ??= renderTray();
    void art.then((urls) => {
      if (live) setUrls(urls);
    });
    return () => {
      live = false;
    };
  }, []);
  return (
    <div className="grid grid-cols-6 gap-x-1 rounded-chip bg-card p-2 shadow-soft">
      {pigmentIds.map((id, i) => (
        <Dollop
          key={id}
          id={id}
          url={urls[i]}
          n={recipe[id] ?? 0}
          hint={hints.includes(id)}
          onTap={() => onTap(id)}
        />
      ))}
    </div>
  );
}
