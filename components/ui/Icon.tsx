import type { LucideIcon } from "lucide-react";
export function Icon({
  icon: Symbol,
  size = 20,
}: {
  icon: LucideIcon;
  size?: number;
}) {
  return <Symbol aria-hidden="true" size={size} />;
}
