"use client";
import { useStats } from "../../store/game";
import { achievements } from "../../lib/game/achievements";
import { families, nearestName } from "../../lib/color/names";
import { t } from "../../lib/i18n/en";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { Card } from "../../components/ui/Card";
import { Reset } from "../../components/ui/Reset";
export default function Stats() {
  const { rounds, best, streak, achievements: won } = useStats((s) => s.data);
  const recent = rounds.slice(-30);
  const avgAccuracy = rounds.length
    ? Math.round(rounds.reduce((a, r) => a + r.accuracy, 0) / rounds.length)
    : 0;
  const starCounts = [3, 2, 1].map((star) => ({
    star,
    count: rounds.filter((r) => r.stars === star).length,
  }));
  const groups = new Map<string, number[]>();
  for (const r of rounds) {
    const family = nearestName(r.targetHex).family;
    const list = groups.get(family) ?? [];
    list.push(r.accuracy);
    groups.set(family, list);
  }
  return (
    <main className="grid gap-4">
      <h1>{t.stats}</h1>
      {!rounds.length ? (
        <p>{t.emptyStats}</p>
      ) : (
        <>
          <Card className="grid grid-cols-2 gap-3">
            {[
              [t.roundCount, rounds.length],
              [t.avgAccuracy, `${avgAccuracy}%`],
              [
                t.delta,
                (
                  rounds.reduce((a, r) => a + r.deltaE, 0) / rounds.length
                ).toFixed(2),
              ],
              [t.streak, streak],
              [t.bestStreak, best],
            ].map(([label, v]) => (
              <div key={label}>
                <div className="caption">{label}</div>
                <b className="text-h2 tabular-nums">{v}</b>
              </div>
            ))}
          </Card>
          <Card>
            <h2>{t.starBreakdown}</h2>
            <div className="mt-2 space-y-2">
              {starCounts.map(({ star, count }) => (
                <div key={star} className="grid gap-1 text-sm">
                  <div className="flex justify-between">
                    <span className="font-semibold text-warn">
                      {"★".repeat(star)}
                    </span>
                    <b className="tabular-nums">{count}</b>
                  </div>
                  <ProgressBar
                    label={`${star} ${t.stars}`}
                    value={rounds.length ? count / rounds.length : 0}
                  />
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2>{t.chart}</h2>
            <svg
              className="mt-2 w-full text-accent"
              viewBox="-4 -6 308 112"
              role="img"
              aria-label={recent.map((r) => r.accuracy + "%").join(", ")}
            >
              <defs>
                <linearGradient id="scoreArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 25, 50, 75, 100].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="300"
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.12"
                  strokeDasharray="3 4"
                />
              ))}
              {recent.length > 1 && (
                <polygon
                  fill="url(#scoreArea)"
                  points={[
                    "0,100",
                    ...recent.map((r, i) =>
                      [
                        (i * 300) / Math.max(1, recent.length - 1),
                        100 - r.accuracy,
                      ].join(","),
                    ),
                    "300,100",
                  ].join(" ")}
                />
              )}
              <polyline
                points={recent
                  .map((r, i) =>
                    [
                      (i * 300) / Math.max(1, recent.length - 1),
                      100 - r.accuracy,
                    ].join(","),
                  )
                  .join(" ")}
                stroke="currentColor"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                fill="none"
              />
              {recent.map((r, i) => (
                <circle
                  key={i}
                  cx={(i * 300) / Math.max(1, recent.length - 1)}
                  cy={100 - r.accuracy}
                  r={3.5}
                  fill="currentColor"
                />
              ))}
            </svg>
          </Card>
          <Card>
            <h2>{t.byFamily}</h2>
            {families.map((f) => {
              const list = groups.get(f);
              if (!list) return null;
              const mean = list.reduce((x, y) => x + y, 0) / list.length;
              return (
                <div className="mt-2 capitalize" key={f}>
                  {f} · {Math.round(mean)}%
                  <ProgressBar label={f} value={mean / 100} />
                </div>
              );
            })}
          </Card>
        </>
      )}
      <h2>
        {t.achievements} · {won.length}/40
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {achievements.map((a) => (
          <section
            key={a.id}
            className={
              "rounded-xl p-3 " +
              (won.includes(a.id) ? "bg-accent-soft" : "bg-card")
            }
          >
            {a.hidden && !won.includes(a.id) ? (
              t.secretName
            ) : (
              <>
                <b>
                  {won.includes(a.id) ? "✓ " : ""}
                  {a.name}
                </b>
                <p className="text-sm text-ink-soft">{a.description}</p>
              </>
            )}
          </section>
        ))}
      </div>
      <Reset />
    </main>
  );
}
