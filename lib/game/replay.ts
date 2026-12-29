import type { Recipe, ReplayEvent } from "../types";
import type { Renderer } from "../paint/renderer";
export function recipeOf(events: ReplayEvent[]) {
  const recipe: Recipe = {};
  for (const e of events)
    if (e.kind === "drop" && e.pigment)
      recipe[e.pigment] = (recipe[e.pigment] ?? 0) + 1;
  return recipe;
}
export function removeDrops(events: ReplayEvent[], half: boolean) {
  const drops = events.filter((e) => e.kind === "drop");
  const removed = new Set(
    half ? drops.slice(0, Math.floor(drops.length / 2)) : drops.slice(-1),
  );
  return events.filter((e) => !removed.has(e));
}
export function replay(
  r: Renderer,
  events: ReplayEvent[],
  until = Infinity,
  from = 0,
) {
  if (!from) r.clear();
  let i = from,
    previous = events[i - 1]?.t ?? 0;
  for (; i < events.length; i++) {
    const e = events[i]!;
    if (e.t > until) break;
    for (let j = 0; j < Math.min(60, Math.round((e.t - previous) * 0.06)); j++)
      r.tick();
    if (e.kind === "drop" && e.pigment) r.addDrop(e.pigment, e.x, e.y);
    if (e.kind === "knife") r.knifeMove(e.x, e.y, 1 / 60);
    if (e.kind === "up") r.knifeUp();
    previous = e.t;
  }
  r.draw();
  return i;
}
