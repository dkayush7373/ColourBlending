import { Star } from "lucide-react";
import { t } from "../../lib/i18n/en";
export function StarRating({ value }: { value: 0 | 1 | 2 | 3 }) {
  return (
    <span
      role="img"
      aria-label={`${t.stars} ${value}/3`}
      className="inline-flex gap-1"
    >
      {[1, 2, 3].map((n) => (
        <Star
          aria-hidden
          key={n}
          className={n <= value ? "fill-warn text-warn" : "text-strong"}
        />
      ))}
    </span>
  );
}
