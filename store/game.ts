import { maxDrops } from "../lib/game/modes";
import { styles, textures } from "../lib/game/ranks";
import { achievements } from "../lib/game/achievements";
import { saved, matches } from "../lib/storage/persist";
import { generateTarget, difficulty } from "../lib/game/targets";
import { pigmentIds } from "../lib/color/pigments";
import { mixRecipe } from "../lib/color/km";
import { nearestName, families } from "../lib/color/names";
import { scoreMix } from "../lib/game/scoring";
import { t } from "../lib/i18n/en";
import type {
  ModeId,
  Target,
  RoundResult,
  ReplayEvent,
  Swatch,
  Recipe,
  StyleId,
  CanvasTextureId,
} from "../lib/types";
export const hex = (v: unknown): v is string =>
  typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
export function day(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");
}
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown) => Number.isFinite(v) && Number(v) >= 0;
const recipe = (v: unknown) =>
  object(v) &&
  Object.entries(v).every(
    ([id, n]) =>
      pigmentIds.some((p) => p === id) &&
      num(n) &&
      Number.isInteger(n) &&
      Number(n) <= 16,
  );
const target = (v: unknown) =>
  object(v) &&
  typeof v.id === "string" &&
  typeof v.name === "string" &&
  hex(v.hex) &&
  families.some((f) => f === v.family) &&
  (v.seed === undefined || typeof v.seed === "string") &&
  (v.recipe === undefined || recipe(v.recipe));
const mode = (v: unknown) =>
  typeof v === "string" && Object.hasOwn(t.modeNames, v);
const event = (v: unknown) =>
  object(v) &&
  num(v.t) &&
  num(v.x) &&
  num(v.y) &&
  Number(v.x) <= 1 &&
  Number(v.y) <= 1 &&
  (v.kind === "up" ||
    v.kind === "knife" ||
    (v.kind === "drop" && pigmentIds.some((id) => id === v.pigment)));
const result = (v: unknown) =>
  object(v) &&
  hex(v.targetHex) &&
  hex(v.mixHex) &&
  recipe(v.recipe) &&
  mode(v.mode) &&
  [v.stars, v.hintsUsed].every((n) => [0, 1, 2, 3].includes(Number(n))) &&
  Number(v.accuracy) <= 100 &&
  ["deltaE", "accuracy", "stars", "hintsUsed", "ts", "xp", "coins"].every((k) =>
    num(v[k]),
  );
const settings = {
  theme: "system" as "system" | "dark" | "light",
  muted: false,
  volume: 1,
  haptics: true,
  quality: "auto" as "auto" | "high" | "medium" | "low",
  tilt: false,
  preview: "off",
  reduced: false,
};
export const useSettings = saved(
  "settings",
  settings,
  (v) =>
    object(v) &&
    matches(v, settings) &&
    ["system", "light", "dark"].includes(String(v.theme)) &&
    ["auto", "low", "medium", "high"].includes(String(v.quality)) &&
    ["off", "protan", "deutan", "tritan"].includes(String(v.preview)) &&
    num(v.volume) &&
    Number(v.volume) <= 1,
);
const progress = {
  xp: 0,
  coins: 0,
  levelStars: {} as Record<number, number>,
  unlocked: 1,
  owned: ["glossy", "paper", "knife0"],
  equipped: {
    style: "glossy" as StyleId,
    texture: "paper" as CanvasTextureId,
    skin: 0,
  },
  lastDailyBonus: "",
};
export const useProgress = saved(
  "progress",
  progress,
  (v) =>
    object(v) &&
    matches(v, progress) &&
    num(v.xp) &&
    num(v.coins) &&
    object(v.levelStars) &&
    Number.isInteger(v.unlocked) &&
    Number(v.unlocked) >= 1 &&
    Number(v.unlocked) <= 100 &&
    Object.values(v.levelStars).every(
      (n) => Number.isInteger(n) && num(n) && Number(n) <= 3,
    ) &&
    Array.isArray(v.owned) &&
    v.owned.every((x) => typeof x === "string") &&
    object(v.equipped) &&
    matches(v.equipped, progress.equipped) &&
    [0, 1, 2, 3].includes(Number(v.equipped.skin)) &&
    textures.some(
      (id) => id === (v.equipped as Record<string, unknown>).texture,
    ) &&
    styles.some((id) => id === (v.equipped as Record<string, unknown>).style) &&
    v.owned.includes("knife" + v.equipped.skin) &&
    typeof v.equipped.texture === "string" &&
    typeof v.equipped.style === "string" &&
    v.owned.includes(v.equipped.texture) &&
    v.owned.includes(v.equipped.style),
);
export const useCollection = saved(
  "collection",
  { items: [] as Swatch[] },
  (v) =>
    object(v) &&
    Array.isArray(v.items) &&
    v.items.every(
      (s) => target(s) && num(s.accuracy) && num(s.ts) && recipe(s.recipe),
    ),
);
const stats = {
  rounds: [] as RoundResult[],
  streak: 0,
  best: 0,
  endless: 0,
  daily: "",
  achievements: [] as string[],
};
export const useStats = saved(
  "stats",
  stats,
  (v) =>
    object(v) &&
    matches(v, stats) &&
    Array.isArray(v.rounds) &&
    v.rounds.every(result) &&
    Array.isArray(v.achievements) &&
    v.achievements.every((x) => typeof x === "string"),
);
export const useOnboarding = saved("onboarding", { done: false }, (v) =>
  matches(v, { done: false }),
);
const session = {
  started: 0,
  peek: 20,
  mode: "classic" as ModeId,
  target: generateTarget("level-1", 1),
  events: [] as ReplayEvent[],
  level: 1,
  hints: 0 as RoundResult["hintsUsed"],
  last: null as RoundResult | null,
  series: [] as RoundResult[],
  handoff: false,
  serial: 0,
};
export const useGame = saved(
  "session",
  session,
  (v) =>
    object(v) &&
    matches(v, session) &&
    num(v.started) &&
    num(v.peek) &&
    Number(v.peek) <= 20 &&
    num(v.level) &&
    Number(v.level) <= 100 &&
    Number.isInteger(v.level) &&
    num(v.serial) &&
    target(v.target) &&
    mode(v.mode) &&
    Array.isArray(v.events) &&
    v.events.every(event) &&
    Array.isArray(v.series) &&
    v.series.every(result) &&
    (v.last === null || result(v.last)) &&
    [0, 1, 2, 3].includes(Number(v.hints)),
);
export const stores = [
  useGame,
  useSettings,
  useProgress,
  useCollection,
  useStats,
  useOnboarding,
];
export function begin(
  mode: ModeId = "classic",
  level = useProgress.getState().data.unlocked,
  custom?: Target,
  series: RoundResult[] = [],
) {
  const serial = useGame.getState().data.serial + 1;
  const seed =
    mode === "classic"
      ? "level-" + level
      : mode === "daily"
        ? day()
        : mode + "-" + serial;
  useGame.getState().update({
    ...session,
    started: Date.now(),
    mode,
    level,
    serial,
    series,
    target:
      custom ??
      generateTarget(
        seed,
        mode === "daily"
          ? 3
          : mode === "endless"
            ? Math.min(5, 1 + Math.floor(series.length / 3))
            : difficulty(level),
        maxDrops(mode, level),
      ),
  });
}
export function tutorial() {
  const recipe = { yellow: 1, blue: 1 },
    hex = mixRecipe(recipe);
  begin("classic", 0, { ...nearestName(hex), recipe, hex, id: "tutorial" });
}
export function save(recipe: Recipe, accuracy: number, name?: string) {
  const hex = mixRecipe(recipe),
    { items } = useCollection.getState().data;
  if (items.some((s) => s.hex === hex && s.accuracy >= accuracy)) return;
  const nearest = nearestName(hex);
  const item = {
    ...nearest,
    name: name ?? nearest.name,
    hex,
    recipe,
    accuracy,
    ts: Date.now(),
    id: crypto.randomUUID?.() ?? hex,
  };
  useCollection
    .getState()
    .update({ items: [item, ...items.filter((s) => s.hex !== hex)] });
}
export function unlock() {
  const s = useStats.getState().data;
  const input = {
    ...s,
    xp: useProgress.getState().data.xp,
    colors: useCollection.getState().data.items.length,
  };
  const fresh = achievements.filter(
    (a) => !s.achievements.includes(a.id) && a.check(input),
  );
  if (fresh.length)
    useStats
      .getState()
      .update({ achievements: [...s.achievements, ...fresh.map((a) => a.id)] });
  return fresh;
}
export function finish(recipe: Recipe, events: ReplayEvent[]) {
  const { target, mode, hints, level, series, last, handoff } =
    useGame.getState().data;
  if (last) return last;
  if (handoff && series[0]) return series[0];
  const mixHex = mixRecipe(recipe),
    score = scoreMix(target.hex, mixHex);
  const stars = score.stars,
    p = useProgress.getState().data,
    s = useStats.getState().data;
  const xp = stars ? stars * 30 + Math.round(score.accuracy / 2) : 0;
  const coins = stars * 5 + (stars && p.lastDailyBonus !== day() ? 10 : 0);
  const round: RoundResult = {
    ...score,
    hintsUsed: hints,
    recipe,
    ts: Date.now(),
    mode,
    mixHex,
    targetHex: target.hex,
    xp,
    coins,
  };
  if (mode === "duel" && !series.length) {
    useGame
      .getState()
      .update({ handoff: true, events: [], series: [round], hints: 0 });
    return round;
  }
  const streak = stars ? s.streak + 1 : 0;
  useStats.getState().update({
    daily: mode === "daily" ? day() : s.daily,
    endless:
      mode === "endless"
        ? Math.max(s.endless, series.length + Number(score.accuracy >= 80))
        : s.endless,
    rounds: [...s.rounds, ...(mode === "duel" ? series : []), round],
    streak,
    best: Math.max(s.best, streak),
  });
  const campaign =
    mode === "classic" && level > 0 && target.id === "level-" + level;
  const levelStars = campaign
    ? { ...p.levelStars, [level]: Math.max(stars, p.levelStars[level] ?? 0) }
    : p.levelStars;
  const unlocked =
    campaign && stars
      ? Math.min(100, Math.max(level + 1, p.unlocked))
      : p.unlocked;
  useProgress.getState().update({
    levelStars,
    unlocked,
    xp: p.xp + xp,
    coins: p.coins + coins,
    lastDailyBonus: stars ? day() : p.lastDailyBonus,
  });
  if (mode === "duel" && series[0]) save(series[0].recipe, series[0].accuracy);
  save(recipe, score.accuracy);
  useGame
    .getState()
    .update({ events, last: round, series: [...series, round], level });
  return round;
}
