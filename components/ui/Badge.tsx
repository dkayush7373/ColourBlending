export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-strong px-3 py-1 text-caption font-semibold tabular-nums text-ink">
      {children}
    </span>
  );
}
