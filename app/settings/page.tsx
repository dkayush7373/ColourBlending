"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { tutorial, useSettings } from "../../store/game";
import { Reset } from "../../components/ui/Reset";
import { Button } from "../../components/ui/Button";
import { t } from "../../lib/i18n/en";
export default function Settings() {
  const { data, update } = useSettings(),
    router = useRouter(),
    [error, fail] = useState(false);
  async function toggle(key: "muted" | "tilt" | "haptics" | "reduced") {
    if (key === "tilt" && !data.tilt) {
      try {
        if (!window.DeviceOrientationEvent) throw new Error();
        const orientation =
          window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
            requestPermission?: () => Promise<string>;
          };
        if (
          orientation.requestPermission &&
          (await orientation.requestPermission()) !== "granted"
        )
          throw new Error();
        fail(false);
      } catch {
        fail(true);
        return;
      }
    }
    update({ [key]: !data[key] });
  }
  return (
    <main className="grid gap-3">
      <h1>{t.settings}</h1>
      {(["theme", "quality", "preview"] as const).map((key) => {
        const options =
          key === "theme"
            ? Object.keys(t.themes)
            : key === "quality"
              ? ["auto", "high", "medium", "low"]
              : ["off", "protan", "deutan", "tritan"];
        const labels =
          key === "theme"
            ? Object.values(t.themes)
            : key === "quality"
              ? t.qualityNames
              : t.previewNames;
        return (
          <label
            key={key}
            className="flex items-center justify-between rounded-xl bg-card px-4"
          >
            {t[key]}
            <select
              className="min-h-11 bg-card"
              value={data[key]}
              onChange={(e) => update({ [key]: e.target.value })}
            >
              {options.map((v, i) => (
                <option key={v} value={v}>
                  {labels[i]}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      {(["muted", "haptics", "tilt", "reduced"] as const).map((key) => {
        const on = key === "muted" ? !data.muted : data[key];
        return (
          <button
            role="switch"
            aria-checked={on}
            key={key}
            className="flex items-center justify-between rounded-xl bg-card px-4"
            onClick={() => void toggle(key)}
          >
            {key === "muted" ? t.sound : t[key]}
            <span
              className={
                "rounded-full px-3 py-1 text-sm " +
                (on ? "bg-accent-soft" : "bg-strong")
              }
            >
              {on ? t.on : t.off}
            </span>
          </button>
        );
      })}
      {error && <p role="alert">{t.noTilt}</p>}
      <label className="flex items-center justify-between">
        {t.volume}
        <input
          className="h-11 accent-accent"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={data.volume}
          onChange={(e) => update({ volume: Number(e.target.value) })}
        />
      </label>
      <Button
        onClick={() => {
          tutorial();
          router.push("/play");
        }}
      >
        {t.replayTutorial}
      </Button>
      <Reset />
      <h2>{t.about}</h2>
      <p className="text-sm text-ink-soft">{t.aboutBody}</p>
    </main>
  );
}
