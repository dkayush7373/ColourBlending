"use client";
import { isOver } from "../../lib/game/modes";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useGame, begin } from "../../store/game";
import { t } from "../../lib/i18n/en";
import { unlock } from "../../store/game";
import { Toast } from "../../components/ui/Toast";
import { useRef, useEffect, useState } from "react";
import type { Renderer } from "../../lib/paint/renderer";
import { ResultReveal } from "../../components/game/ResultReveal";
import { RecipeList } from "../../components/game/RecipeList";
import { tip } from "../../lib/game/tips";
import { solveRecipe } from "../../lib/game/recipes";
import { ShareCard } from "../../components/share/ShareCard";
import { Button } from "../../components/ui/Button";
import { PaintChip } from "../../components/ui/Card";
export default function Result() {
  const { last, mode, level, target, series } = useGame((s) => s.data);
  const router = useRouter(),
    player = useRef<Renderer | null>(null);
  const [award, setAward] = useState("");
  useEffect(() => {
    const won = unlock();
    if (won.length)
      setAward(
        t.earned +
          " · " +
          (won.length === 1
            ? won[0]!.name
            : won.length + " " + t.achievements.toLowerCase()),
      );
    const id = setTimeout(() => setAward(""), 3000);
    return () => clearTimeout(id);
  }, []);
  if (!last)
    return (
      <Link className="nav-pill bg-card" href="/play">
        {t.play}
      </Link>
    );
  const { accuracy, stars, xp, coins, mixHex } = last;
  const over = isOver(mode, series);
  async function next() {
    await player.current?.wipe();
    if (over) return router.replace("/modes");
    if (mode === "endless" || mode === "palette")
      begin(mode, level, undefined, series);
    else
      begin(
        mode,
        mode === "classic" && stars && target.id === "level-" + level
          ? Math.min(100, level + 1)
          : level,
        stars ? undefined : target,
      );
    router.replace("/play");
  }
  return (
    <main className="grid content-center gap-5 text-center">
      <Toast message={award} />
      <h1>{target.name}</h1>
      {mode === "palette" && (
        <section className="grid gap-3">
          <div className="flex h-20 overflow-hidden rounded-xl">
            {series.map((r, i) => (
              <div
                key={i}
                className="flex-1"
                style={{ backgroundColor: r.mixHex }}
              />
            ))}
          </div>
          <b>
            {t.average}{" "}
            {Math.round(
              series.reduce((sum, r) => sum + r.accuracy, 0) / series.length,
            )}
            %
          </b>
        </section>
      )}
      {mode === "duel" && series[0] && (
        <section>
          <h2>
            {series[0].accuracy === accuracy
              ? t.tie
              : t.player +
                " " +
                (series[0].accuracy > accuracy ? 1 : 2) +
                " " +
                t.wins}
          </h2>
          {series.map((r, i) => (
            <div className="flex items-center justify-center gap-3 p-2" key={i}>
              <PaintChip hex={r.mixHex} />
              {t.player} {i + 1} · {r.accuracy}%
            </div>
          ))}
        </section>
      )}
      <div className="flex justify-around">
        {[target.hex, mixHex].map((hex, i) => (
          <div
            key={i}
            className="grid justify-items-center gap-2 rounded-chip bg-card p-5 shadow-soft"
          >
            <span className="caption">{i ? t.yourMix : t.targetTag}</span>
            <PaintChip layoutId={i ? "mix" : "target"} hex={hex} />
            {hex}
          </div>
        ))}
      </div>
      <div>
        <ResultReveal round={last} />
        {last.hintsUsed ? t.used + " " : null}
        {stars
          ? "+" + xp + " " + t.xp + " · +" + coins + " " + t.coins
          : t.retry}
      </div>
      <details className="rounded-2xl bg-card p-4">
        <summary className="min-h-11 cursor-pointer font-bold">
          {t.recipe}
        </summary>
        <div className="grid gap-3">
          <b>{t.yourRecipe}</b>
          <RecipeList recipe={last.recipe} />
          <b>{t.bestRecipe}</b>
          <RecipeList recipe={solveRecipe(target.hex)} />
        </div>
      </details>
      <p className="text-sm text-ink-soft">{tip(target.id)}</p>
      <ShareCard player={player} />
      <Link href="/swatchbook" className="nav-pill bg-card">
        {t.saved}
      </Link>
      <Button className="py-4" onClick={next}>
        {over ? t.modes : mode === "palette" || stars ? t.next : t.retry}
      </Button>
    </main>
  );
}
