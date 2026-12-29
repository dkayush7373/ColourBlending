"use client";
import { t } from "../lib/i18n/en";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <EmptyState title={t.error}>
        <Button className="px-5" onClick={reset}>
          {t.retry}
        </Button>
      </EmptyState>
    </main>
  );
}
