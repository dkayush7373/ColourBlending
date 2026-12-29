import { beforeEach, expect, it } from "vitest";
import {
  begin,
  day,
  finish,
  save,
  stores,
  unlock,
  useGame,
  useCollection,
  useProgress,
  useStats,
} from "../../store/game";
import { achievements } from "../../lib/game/achievements";
import { rank } from "../../lib/game/ranks";
import { canSubmit, maxDrops, isOver } from "../../lib/game/modes";
import { recipeOf, removeDrops } from "../../lib/game/replay";
import { tip } from "../../lib/game/tips";
import { t } from "../../lib/i18n/en";
import type { ReplayEvent } from "../../lib/types";
beforeEach(() => {
  for (const store of stores) store.getState().reset();
});
it("saves the highest accuracy and grants daily coins once", () => {
  begin();
  const r = useGame.getState().data.target.recipe!;
  expect(finish(r, [])).toMatchObject({
    stars: 3,
    accuracy: 100,
    coins: 25,
    xp: 140,
  });
  expect(useProgress.getState().data.unlocked).toBe(2);
  begin("classic", 1);
  expect(finish(r, []).coins).toBe(15);
  save(r, 80);
  expect(useCollection.getState().data.items).toHaveLength(1);
  expect(useCollection.getState().data.items[0]!.accuracy).toBe(100);
  expect(unlock().length).toBeGreaterThan(0);
  expect(unlock()).toHaveLength(0);
});
it("keeps daily targets independent of level and records a played day", () => {
  begin("daily", 1);
  const target = useGame.getState().data.target;
  begin("daily", 100);
  expect(useGame.getState().data.target).toEqual(target);
  finish(target.recipe!, []);
  expect(useStats.getState().data.daily).toEqual(day());
  expect(isOver("daily", [])).toBe(true);
});
it("keeps the first player’s mix hidden until both have played", () => {
  begin("duel");
  const t = useGame.getState().data.target;
  finish({ blue: 1 }, []);
  expect(useStats.getState().data.rounds).toHaveLength(0);
  expect(useCollection.getState().data.items).toHaveLength(0);
  expect(useGame.getState().data.handoff).toBe(true);
  expect(useGame.getState().data.target).toEqual(t);
  useGame.getState().update({ handoff: false });
  finish({ red: 1 }, []);
  expect(isOver("duel", useGame.getState().data.series)).toBe(true);
  expect(useStats.getState().data.rounds).toHaveLength(2);
});
it("applies the drop bounds, streak rule and timer requirements", () => {
  expect([1, 40, 80].map((l) => maxDrops("limited", l))).toEqual([6, 8, 10]);
  expect(canSubmit("timed", 2, 1)).toBe(false);
  expect(canSubmit("timed", 3, 0.6)).toBe(true);
  expect(canSubmit("classic", 1, 0.59)).toBe(false);
  expect(canSubmit("classic", 0, 1)).toBe(false);
  const r = finish({ red: 1 }, []);
  expect(isOver("endless", [{ ...r, accuracy: 79 }])).toBe(true);
  expect(isOver("endless", [{ ...r, accuracy: 80 }])).toBe(false);
  expect(isOver("palette", [r, r, r])).toBe(true);
});
it("undoes the last drop and removes the oldest half", () => {
  const events: ReplayEvent[] = [
    { kind: "drop", pigment: "blue", t: 0, x: 0.5, y: 0.5 },
    { kind: "knife", t: 12, x: 0.5, y: 0.5 },
    { kind: "drop", pigment: "red", t: 20, x: 0.5, y: 0.5 },
    { kind: "drop", pigment: "yellow", t: 24, x: 0.5, y: 0.5 },
  ];
  expect(recipeOf(removeDrops(events, false))).toEqual({ blue: 1, red: 1 });
  expect(recipeOf(removeDrops(events, true))).toEqual({ yellow: 1, red: 1 });
});
it("includes 40 distinct achievements, 30 tips and six ranks", () => {
  expect(new Set(achievements.map((a) => a.id)).size).toBe(40);
  expect(t.theory).toHaveLength(30);
  expect(t.theory).toContain(tip("level-1"));
  expect([0, 400, 1200, 2800, 5200, 9000].map(rank)).toEqual(t.ranks);
});
it("generates a recipe within the Limited cap at every level", () => {
  for (let level = 1; level <= 100; level++) {
    begin("limited", level);
    const target = useGame.getState().data.target;
    expect(
      Object.values(target.recipe!).reduce((a, b) => a + b, 0),
    ).toBeLessThanOrEqual(maxDrops("limited", level));
  }
});
it("only awards a submitted round once", () => {
  begin();
  const recipe = useGame.getState().data.target.recipe!;
  const round = finish(recipe, []);
  expect(finish(recipe, [])).toEqual(round);
  expect(useProgress.getState().data.coins).toBe(25);
  expect(useStats.getState().data.rounds.length).toBe(1);
});
