export function ProgressBar({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const fraction = Math.max(0, Math.min(1, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemax={1}
      aria-valuemin={0}
      aria-valuenow={fraction}
      className="h-2 w-full overflow-hidden rounded-full bg-strong"
    >
      <div
        className="h-full origin-left rounded-full bg-accent transition-transform duration-standard ease-standard"
        style={{ transform: `scaleX(${fraction})` }}
      />
    </div>
  );
}
