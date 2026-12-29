import { ProgressBar } from "../ui/ProgressBar";
import { PaintChip } from "../ui/Card";
import { t } from "../../lib/i18n/en";
export function MixMeter({
  value,
  hex,
  delta,
  shake,
}: {
  value: number;
  hex: string;
  delta: number;
  shake: number;
}) {
  return (
    <div className="flex items-center gap-3 px-1">
      <span className="text-sm font-bold tabular-nums">
        {t.mix} {Math.round(value * 100)}%
      </span>
      <div key={shake} className={shake ? "shake grow" : "grow"}>
        <ProgressBar label={t.mix} value={value} />
      </div>
      {delta < 15 && hex && (
        <span className="text-xs">ΔE {delta.toFixed(1)}</span>
      )}
      <div
        role="img"
        className="grid h-8 w-8 place-content-center overflow-hidden rounded-lg bg-strong"
        aria-label={t.yourMix + " " + hex}
      >
        {hex && <PaintChip layoutId="mix" hex={hex} />}
      </div>
    </div>
  );
}
