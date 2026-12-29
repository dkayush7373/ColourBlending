export function Chip({
  selected,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      {...props}
      aria-pressed={selected}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-3 font-semibold transition duration-micro ease-out ${selected ? "bg-ink text-surface" : "bg-surface text-ink hover:bg-strong"}`}
    />
  );
}
