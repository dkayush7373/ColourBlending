import type { PigmentId } from "../types";

export const pigments = {
  yellow: { label: "Cadmium Yellow", hex: "#FFD60A", strength: 1 },
  orange: { label: "Cadmium Orange", hex: "#FF8A00", strength: 1 },
  red: { label: "Vermilion Red", hex: "#E02424", strength: 1 },
  magenta: { label: "Magenta", hex: "#E6199B", strength: 1 },
  violet: { label: "Violet", hex: "#7B2FBE", strength: 1 },
  blue: { label: "Ultramarine", hex: "#2447C2", strength: 1 },
  cyan: { label: "Cerulean", hex: "#00A9E0", strength: 1 },
  teal: { label: "Viridian", hex: "#00A08A", strength: 1 },
  green: { label: "Sap Green", hex: "#3FA535", strength: 1 },
  brown: { label: "Burnt Umber", hex: "#7A4425", strength: 1 },
  white: { label: "Titanium White", hex: "#FAF7F0", strength: 1 },
  black: { label: "Ivory Black", hex: "#17171B", strength: 1 },
} as const satisfies Record<
  PigmentId,
  { label: string; hex: string; strength: number }
>;
export const pigmentIds = Object.keys(pigments) as PigmentId[];
