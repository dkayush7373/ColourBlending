"use client";
import { useState } from "react";
import Link from "next/link";
import { rank } from "../../lib/game/ranks";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useRouter } from "next/navigation";
import { ChevronRight, Lock } from "lucide-react";
import { begin, day, useStats, useProgress } from "../../store/game";
import { t } from "../../lib/i18n/en";
import type { ModeId } from "../../lib/types";
export default function Modes() {
  const [open, show] = useState(false);
  const router = useRouter(),
    progress = useProgress((s) => s.data),
    today = useStats((s) => s.data.daily) === day();
  return (
    <main className="grid gap-3">
      <h1>{t.modes}</h1>
      <div className="flex items-center justify-between">
        <b>
          {rank(progress.xp)} · {progress.xp} {t.xp}
        </b>
        <Link href="/shop" className="nav-pill bg-card">
          {progress.coins} {t.coins}
        </Link>
      </div>
      <Button onClick={() => show(true)}>
        {t.levels} · {progress.unlocked}/100
      </Button>
      {open && (
        <Modal title={t.chooseLevel} onClose={() => show(false)}>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => (
              <button
                className="rounded-xl bg-surface text-sm font-bold disabled:opacity-50"
                disabled={n > progress.unlocked}
                key={n}
                onClick={() => {
                  begin("classic", n);
                  router.push("/play");
                }}
              >
                {n}
                <span className="block text-xs">
                  {n > progress.unlocked
                    ? "🔒"
                    : "★".repeat(progress.levelStars[n] ?? 0)}
                </span>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {(Object.keys(t.modeNames) as ModeId[]).map((mode, i) => {
        const locked =
          (mode === "daily" && today) || (mode === "zen" && progress.xp < 1200);
        return (
          <button
            className="flex items-center gap-3 rounded-2xl bg-card p-4 text-left shadow-soft disabled:opacity-60"
            key={mode}
            disabled={locked}
            onClick={() => {
              begin(mode);
              router.push("/play");
            }}
          >
            <span
              className="paint-chip h-8 w-8 shrink-0 rounded-full"
              style={{
                backgroundColor: [
                  "#e95420",
                  "#ffb000",
                  "#00a08a",
                  "#7b2fbe",
                  "#e6199b",
                  "#2447c2",
                  "#00a9e0",
                  "#e02424",
                  "#3fa535",
                ][i],
              }}
            />
            <span className="grow">
              <b>{t.modeNames[mode]}</b>
              <span className="block text-sm text-ink-soft">
                {locked
                  ? mode === "zen"
                    ? t.artisan
                    : t.tomorrow
                  : t.descriptions[mode]}
              </span>
            </span>
            {locked ? <Lock /> : <ChevronRight />}
          </button>
        );
      })}
    </main>
  );
}
