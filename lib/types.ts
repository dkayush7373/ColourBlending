export type PigmentId =
  | "yellow"
  | "orange"
  | "red"
  | "magenta"
  | "violet"
  | "blue"
  | "cyan"
  | "teal"
  | "green"
  | "brown"
  | "white"
  | "black";
export type Recipe = Partial<Record<PigmentId, number>>;
export type Family =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal"
  | "blue"
  | "purple"
  | "pink"
  | "brown"
  | "neutral";
export type ModeId =
  | "classic"
  | "timed"
  | "limited"
  | "blind"
  | "daily"
  | "endless"
  | "palette"
  | "duel"
  | "zen";
export type StyleId = "glossy" | "matte" | "watercolor" | "glitter";
export type CanvasTextureId = "paper" | "linen" | "wood" | "neon";
export type Target = {
  id: string;
  name: string;
  hex: string;
  family: Family;
  recipe?: Recipe;
  seed?: string;
};
export type RoundResult = {
  targetHex: string;
  mixHex: string;
  deltaE: number;
  accuracy: number;
  stars: 0 | 1 | 2 | 3;
  recipe: Recipe;
  hintsUsed: 0 | 1 | 2 | 3;
  mode: ModeId;
  ts: number;
  xp: number;
  coins: number;
};
export type Swatch = {
  id: string;
  name: string;
  hex: string;
  family: Family;
  recipe: Recipe;
  accuracy: number;
  ts: number;
};
export type ReplayEvent = {
  t: number;
  kind: "drop" | "knife" | "up";
  pigment?: PigmentId;
  x: number;
  y: number;
};
