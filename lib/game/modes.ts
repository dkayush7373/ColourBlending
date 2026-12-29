import type { ModeId, RoundResult } from "../types";
export function maxDrops(mode: ModeId, level: number) {
  // ASSUMPTION: Limited uses the early, middle and advanced level bands.
  return mode === "limited" ? (level <= 30 ? 6 : level <= 60 ? 8 : 10) : 16;
}
export function canSubmit(mode: ModeId, drops: number, mix: number) {
  return drops >= (mode === "timed" ? 3 : 1) && mix >= 0.6;
}
export function isOver(mode: ModeId, series: RoundResult[]) {
  return (
    (mode === "palette" && series.length >= 3) ||
    (mode === "duel" && series.length >= 2) ||
    mode === "daily" ||
    (mode === "endless" && (series.at(-1)?.accuracy ?? 100) < 80)
  );
}
