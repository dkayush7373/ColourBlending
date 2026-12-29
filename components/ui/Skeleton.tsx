import { t } from "../../lib/i18n/en";
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      role="status"
      className={`rounded-xl bg-strong motion-safe:animate-pulse ${className}`}
    >
      <span className="sr-only">{t.loading}</span>
    </div>
  );
}
