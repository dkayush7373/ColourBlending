"use client";
import { isOver } from "../../lib/game/modes";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useGame, begin } from "../../store/game";
import { t } from "../../lib/i18n/en";
import { unlock } from "../../store/game";
import { Toast } from "../../components/ui/Toast";
import { useRef, useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";
import type { Renderer } from "../../lib/paint/renderer";
import { ResultReveal } from "../../components/game/ResultReveal";
import { RecipeList } from "../../components/game/RecipeList";
import { tip } from "../../lib/game/tips";
import { solveRecipe } from "../../lib/game/recipes";
import { ShareCard } from "../../components/share/ShareCard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PaintChip } from "../../components/ui/Card";
export default function Result() {
  const { last, mode, level, target, series } = useGame((s) => s.data);
  const router = useRouter(),
    player = useRef<Renderer | null>(null);
  const [award, setAward] = useState(""),
    [copiedHex, setCopiedHex] = useState(false);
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
      <div
        role="img"
        aria-label={`${t.compareSplit}: ${target.hex} vs ${mixHex}`}
        className="flex h-16 overflow-hidden rounded-chip shadow-soft ring-2 ring-card"
      >
        <div className="flex-1" style={{ backgroundColor: target.hex }} />
        <div className="flex-1" style={{ backgroundColor: mixHex }} />
      </div>
      <div className="flex justify-around gap-3">
        {[target.hex, mixHex].map((hex, i) => (
          <div
            key={i}
            className="grid flex-1 justify-items-center gap-2 rounded-chip bg-card p-4 shadow-soft"
          >
            <span className="caption">{i ? t.yourMix : t.targetTag}</span>
            <PaintChip layoutId={i ? "mix" : "target"} hex={hex} />
            <div className="flex items-center gap-1 text-sm font-bold tabular-nums">
              {hex}
              {i === 1 && (
                <button
                  type="button"
                  className="inline-grid min-h-8 min-w-8 place-items-center rounded-full hover:bg-strong"
                  aria-label={copiedHex ? t.hexCopied : t.copyHex}
                  onClick={() => {
                    void navigator.clipboard
                      ?.writeText(mixHex)
                      .then(() => {
                        setCopiedHex(true);
                        setTimeout(() => setCopiedHex(false), 1600);
                      })
                      .catch(() => setCopiedHex(false));
                  }}
                >
                  {copiedHex ? <Check size={14} /> : <Copy size={14} />}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="grid justify-items-center gap-2">
        <ResultReveal round={last} />
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
          <Badge>ΔE {last.deltaE.toFixed(1)}</Badge>
          {last.hintsUsed > 0 && <Badge>{t.used}</Badge>}
          <span>
            {stars
              ? "+" + xp + " " + t.xp + " · +" + coins + " " + t.coins
              : t.retry}
          </span>
        </div>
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
