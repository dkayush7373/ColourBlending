import Link from "next/link";
import { t } from "../lib/i18n/en";
import { EmptyState } from "../components/ui/EmptyState";
export default function Missing() {
  return (
    <main>
      <EmptyState title={t.missing}>
        <Link className="nav-pill bg-card" href="/">
          {t.home}
        </Link>
      </EmptyState>
    </main>
  );
}
