import type { Recipe } from "../../lib/types";
import { pigmentIds, pigments } from "../../lib/color/pigments";
export function RecipeList({
  recipe,
  ranges = false,
}: {
  recipe: Recipe;
  ranges?: boolean;
}) {
  return (
    <ul className="space-y-2">
      {pigmentIds.map((id) => {
        const n = recipe[id];
        if (!n) return null;
        return (
          <li className="flex items-center gap-2 text-left text-sm" key={id}>
            <span
              className="paint-chip h-5 w-5 rounded-full"
              style={{ backgroundColor: pigments[id].hex }}
            />
            {pigments[id].label}
            <b className="ml-auto">
              {ranges ? Math.max(1, n - 1) + "–" + (n + 1) : "×" + n}
            </b>
          </li>
        );
      })}
    </ul>
  );
}
