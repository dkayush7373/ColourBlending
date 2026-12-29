import { t } from "../i18n/en";
import type { RoundResult } from "../types";
export const achievements: {
  id: string;
  name: string;
  description: string;
  tier: number;
  hidden: boolean;
  check: (stats: {
    rounds: RoundResult[];
    best: number;
    xp: number;
    colors: number;
  }) => boolean;
}[] = [];
function add(
  group: number,
  i: number,
  name: string,
  description: string,
  check: (typeof achievements)[number]["check"],
) {
  achievements.push({
    id: group + "-" + i,
    name,
    description,
    tier: i + 1,
    hidden: group === 5,
    check,
  });
}
// ASSUMPTION: Achievement thresholds scale through the score cutoffs, level bands and ranks.
const a = t.achievementText;
[70, 75, 80, 82, 90, 92, 96, 100].forEach((n, i) =>
  add(0, i, t.groups[0] + " " + n + "%", a[0] + " " + n + "%", (s) =>
    s.rounds.some((r) => r.accuracy >= n),
  ),
);
[2, 3, 5, 8, 10, 14, 20, 30].forEach((n, i) =>
  add(1, i, t.streak + " ×" + n, n + " " + a[1], (s) => s.best >= n),
);
(
  [
    "classic",
    "timed",
    "limited",
    "blind",
    "daily",
    "endless",
    "palette",
    "duel",
  ] as const
).forEach((m, i) =>
  add(2, i, t.modeNames[m], a[2] + " " + t.modeNames[m], (s) =>
    s.rounds.some((r) => r.mode === m),
  ),
);
[1, 3, 6, 12, 20, 40, 60, 100].forEach((n, i) =>
  add(3, i, t.groups[3] + " " + n, a[3] + " · " + n, (s) => s.colors >= n),
);
[1200, 2800, 5200, 9000].forEach((n, i) =>
  add(4, i, t.ranks[i + 2]!, a[4] + " " + t.ranks[i + 2], (s) => s.xp >= n),
);
const fun: ((r: RoundResult) => boolean)[] = [
  (r) => Object.keys(r.recipe).length === 1 && r.stars >= 1,
  (r) => Object.keys(r.recipe).length === 12,
  (r) => !!r.recipe.black && !!r.recipe.white,
  (r) => r.accuracy === 100 && !r.hintsUsed,
];
fun.forEach((check, i) =>
  add(5, i, t.fun[i]!, a[i + 5]!, (s) => s.rounds.some(check)),
);
