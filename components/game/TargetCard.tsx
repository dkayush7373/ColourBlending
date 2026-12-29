import type { Target } from "../../lib/types";
import { t } from "../../lib/i18n/en";
import { PaintChip } from "../ui/Card";
import { Badge } from "../ui/Badge";
export function TargetCard({ target, best }: { target: Target; best: number }) {
  return (
    <section
      aria-label={t.targetTag + ": " + target.name + ", " + target.hex}
      aria-live="polite"
      aria-atomic="true"
      className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-soft"
    >
      <PaintChip layoutId="target" hex={target.hex} />
      <div className="min-w-0 flex-1">
        <div className="caption">{t.target}</div>
        <h2 className="truncate text-lg">{target.name}</h2>
      </div>
      <div className="text-right">
        <Badge>{target.hex}</Badge>
        {best > 0 && (
          <div className="text-xs text-ink-soft">
            {t.best} {best}%
          </div>
        )}
      </div>
    </section>
  );
}
