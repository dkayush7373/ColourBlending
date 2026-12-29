import type { Family } from "../types";
import { deltaE00 } from "./ciede2000";
import { hexToLab } from "./lab";
import { pigments } from "./pigments";

const groups: Record<Family, string> = {
  red: "Red:FF0000,Dark Red:8B0000,Firebrick:B22222,Crimson:DC143C,Indian Red:CD5C5C,Light Coral:F08080,Salmon:FA8072,Dark Salmon:E9967A,Tomato:FF6347,Maroon:800000",
  orange:
    "Orange:FFA500,Dark Orange:FF8C00,Orange Red:FF4500,Coral:FF7F50,Light Salmon:FFA07A,Peach Puff:FFDAB9,Bisque:FFE4C4,Sandy Brown:F4A460,Papaya Whip:FFEFD5",
  yellow:
    "Yellow:FFFF00,Gold:FFD700,Khaki:F0E68C,Dark Khaki:BDB76B,Goldenrod:DAA520,Pale Goldenrod:EEE8AA,Lemon Chiffon:FFFACD,Light Yellow:FFFFE0,Cornsilk:FFF8DC,Moccasin:FFE4B5,Wheat:F5DEB3,Dark Goldenrod:B8860B",
  green:
    "Lime:00FF00,Green:008000,Dark Green:006400,Olive:808000,Olive Drab:6B8E23,Yellow Green:9ACD32,Green Yellow:ADFF2F,Chartreuse:7FFF00,Lawn Green:7CFC00,Light Green:90EE90,Pale Green:98FB98,Forest Green:228B22,Lime Green:32CD32,Dark Olive Green:556B2F,Sea Green:2E8B57,Medium Sea Green:3CB371,Spring Green:00FF7F,Dark Sea Green:8FBC8F,Honeydew:F0FFF0",
  teal: "Teal:008080,Dark Cyan:008B8B,Cyan:00FFFF,Light Cyan:E0FFFF,Aquamarine:7FFFD4,Medium Aquamarine:66CDAA,Turquoise:40E0D0,Medium Turquoise:48D1CC,Dark Turquoise:00CED1,Pale Turquoise:AFEEEE,Light Sea Green:20B2AA,Medium Spring Green:00FA9A,Cadet Blue:5F9EA0,Mint Cream:F5FFFA",
  blue: "Blue:0000FF,Navy:000080,Midnight Blue:191970,Dark Blue:00008B,Medium Blue:0000CD,Royal Blue:4169E1,Dodger Blue:1E90FF,Cornflower Blue:6495ED,Steel Blue:4682B4,Light Steel Blue:B0C4DE,Sky Blue:87CEEB,Light Sky Blue:87CEFA,Deep Sky Blue:00BFFF,Light Blue:ADD8E6,Powder Blue:B0E0E6,Alice Blue:F0F8FF,Azure:F0FFFF",
  purple:
    "Purple:800080,Indigo:4B0082,Rebecca Purple:663399,Blue Violet:8A2BE2,Dark Violet:9400D3,Dark Magenta:8B008B,Dark Orchid:9932CC,Orchid:DA70D6,Medium Orchid:BA55D3,Plum:DDA0DD,Thistle:D8BFD8,Lavender:E6E6FA,Violet:EE82EE,Medium Purple:9370DB,Slate Blue:6A5ACD,Dark Slate Blue:483D8B,Medium Slate Blue:7B68EE,Mauve:E0B0FF",
  pink: "Pink:FFC0CB,Deep Pink:FF1493,Hot Pink:FF69B4,Light Pink:FFB6C1,Pale Violet Red:DB7093,Medium Violet Red:C71585,Magenta:FF00FF,Misty Rose:FFE4E1,Lavender Blush:FFF0F5",
  brown:
    "Brown:A52A2A,Saddle Brown:8B4513,Chocolate:D2691E,Peru:CD853F,Dark Tan:918151,Sienna:A0522D,Tan:D2B48C,Burlywood:DEB887,Rosy Brown:BC8F8F,Navajo White:FFDEAD,Blanched Almond:FFEBCD",
  neutral:
    "Black:000000,White:FFFFFF,Gray:808080,Dim Gray:696969,Dark Gray:A9A9A9,Light Gray:D3D3D3,Gainsboro:DCDCDC,Silver:C0C0C0,White Smoke:F5F5F5,Dark Slate Gray:2F4F4F,Slate Gray:708090,Light Slate Gray:778899,Snow:FFFAFA,Seashell:FFF5EE,Linen:FAF0E6,Beige:F5F5DC,Antique White:FAEBD7,Ivory:FFFFF0,Floral White:FFFAF0,Ghost White:F8F8FF",
};
export const families = Object.keys(groups) as Family[];
const names = families.flatMap((family) =>
  groups[family].split(",").map((item) => ({
    family,
    name: item.slice(0, -7),
    lab: hexToLab("#" + item.slice(-6)),
  })),
);
for (const [id, p] of Object.entries(pigments)) {
  const family: Family =
    id === "magenta"
      ? "pink"
      : id === "violet"
        ? "purple"
        : id === "cyan"
          ? "blue"
          : id === "black" || id === "white"
            ? "neutral"
            : (id as Family);
  names.push({ family, name: p.label, lab: hexToLab(p.hex) });
}
export function nearestName(hex: string) {
  const lab = hexToLab(hex);
  let distance = Infinity,
    name = "",
    family: Family = "neutral";
  for (const item of names) {
    const d = deltaE00(lab, item.lab);
    if (d < distance) {
      distance = d;
      name = item.name;
      family = item.family;
    }
  }
  return { name, family };
}
