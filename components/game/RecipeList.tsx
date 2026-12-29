import type { Recipe } from "../../lib/types";
import { pigmentIds, pigments } from "../../lib/color/pigments";
export function RecipeList({
  recipe,
  ranges = false,
}: {
  recipe: Recipe;
  ranges?: boolean;
}) {
  const total = pigmentIds.reduce((sum, id) => sum + (recipe[id] ?? 0), 0) || 1;
  return (
    <ul className="space-y-2.5">
      {pigmentIds.map((id) => {
        const n = recipe[id];
        if (!n) return null;
        const pct = Math.round((n / total) * 100);
        return (
          <li className="grid gap-1 text-left text-sm" key={id}>
            <div className="flex items-center gap-2">
              <span
                className="paint-chip h-5 w-5 shrink-0 rounded-full"
                style={{ backgroundColor: pigments[id].hex }}
              />
              <span className="truncate font-medium">{pigments[id].label}</span>
              <b className="ml-auto tabular-nums">
                {ranges ? Math.max(1, n - 1) + "–" + (n + 1) : `×${n}`}
                {!ranges && (
                  <span className="ml-1.5 text-xs font-semibold text-ink-soft">
                    {pct}%
                  </span>
                )}
              </b>
            </div>
            {!ranges && (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-strong">
                <div
                  className="h-full rounded-full transition-all duration-standard ease-standard"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: pigments[id].hex,
                  }}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
