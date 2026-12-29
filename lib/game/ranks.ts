import { t } from "../i18n/en";
export function rank(xp: number) {
  return t.ranks[[400, 1200, 2800, 5200, 9000].filter((n) => n <= xp).length]!;
}
export const textures = ["paper", "linen", "wood", "neon"] as const;
export const styles = ["glossy", "matte", "watercolor", "glitter"] as const;
