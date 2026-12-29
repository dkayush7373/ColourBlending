import { Undo2, Trash2, Scissors, Lightbulb, Check } from "lucide-react";
import { t } from "../../lib/i18n/en";
export function ActionBar({
  zen,
  n,
  undo,
  trash,
  toss,
  hint,
  done,
  ready,
  disabled,
}: {
  zen: boolean;
  n: number;
  undo: () => void;
  trash: () => void;
  toss: () => void;
  hint: () => void;
  done: () => void;
  ready: boolean;
  disabled: boolean;
}) {
  return (
    <footer className="sticky bottom-0 z-10 flex items-center justify-between gap-1 bg-surface pb-[max(8px,env(safe-area-inset-bottom))] pt-1">
      {(
        [
          [Undo2, t.undo, undo, !n],
          [Trash2, t.trash, trash, !n],
          [Scissors, t.toss, toss, n < 2],
          [Lightbulb, t.hint, hint, disabled],
        ] as const
      ).map(([I, label, act, off]) => (
        <button
          key={label}
          disabled={off}
          onClick={act}
          className="grid justify-items-center gap-1 text-xs font-semibold disabled:opacity-50"
        >
          <I size={20} />
          {label}
        </button>
      ))}
      <button
        aria-disabled={!ready}
        onClick={done}
        className="flex items-center justify-center gap-1 rounded-full bg-accent px-4 font-bold text-[#16141c] aria-disabled:bg-strong aria-disabled:text-ink-soft"
      >
        <Check size={18} />
        {zen ? t.save : t.done}
      </button>
    </footer>
  );
}
