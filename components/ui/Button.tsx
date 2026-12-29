export function Button({
  tone = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "quiet";
}) {
  const styles = {
    primary: "bg-accent text-[#16141c] shadow-soft hover:brightness-105",
    secondary: "bg-card text-ink shadow-soft hover:bg-strong",
    quiet: "text-ink hover:bg-strong",
  };
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-3 rounded-full font-bold transition duration-micro ease-out active:shadow-pressed disabled:pointer-events-none disabled:opacity-50 ${styles[tone]} ${className}`}
    />
  );
}
