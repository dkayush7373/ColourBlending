"use client";
import { useEffect } from "react";
import { defaults } from "../../lib/paint/renderer";
import { saved, matches } from "../../lib/storage/persist";
import { pigments, pigmentIds } from "../../lib/color/pigments";
import { t } from "../../lib/i18n/en";
const ranges: Record<keyof typeof defaults, [number, number]> = {
  bumpScale: [2, 12],
  shininess: [10, 150],
  specular: [0, 1.5],
  softbox: [0, 0.8],
  knifeRadius: [0.04, 0.14],
  mixRate: [0.1, 1],
  dragGain: [0.5, 1.5],
  relax: [0, 0.06],
};
const initial = {
  ...defaults,
  ...Object.fromEntries(pigmentIds.map((id) => [id, pigments[id].strength])),
};
export const useTune = saved("tune", initial, (v) => matches(v, initial));
export function TuningPanel() {
  const { data, update } = useTune();
  useEffect(() => {
    void useTune.persist.rehydrate();
  }, []);
  return (
    <details>
      <summary>{t.tune}</summary>
      {Object.entries(data).map(([key, value]) => {
        const [min, max] = ranges[key as keyof typeof defaults] ?? [0.1, 2];
        return (
          <label key={key} className="flex items-center gap-2">
            {key}
            <input
              type="range"
              min={min}
              max={max}
              step={0.001}
              value={value}
              onChange={(e) => update({ [key]: +e.target.value })}
            />
            {String(value)}
          </label>
        );
      })}
      <button
        onClick={() => navigator.clipboard.writeText(JSON.stringify(data))}
      >
        {t.copy}
      </button>
    </details>
  );
}
