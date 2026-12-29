"use client";
import { useState } from "react";
import Link from "next/link";
import { useCollection } from "../../store/game";
import { families } from "../../lib/color/names";
import { RecipeList } from "../../components/game/RecipeList";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { Chip } from "../../components/ui/Chip";
import { Modal } from "../../components/ui/Modal";
import { swatchCard } from "../../lib/share/image";
import { t } from "../../lib/i18n/en";
import type { Swatch } from "../../lib/types";
export default function Book() {
  const { items } = useCollection((s) => s.data);
  const [q, search] = useState(""),
    [family, choose] = useState(""),
    [active, open] = useState<Swatch>();
  const visible = items.filter(
    (s) =>
      (!family || s.family === family) &&
      [s.name, s.hex, s.family]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <main className="grid min-w-0 gap-4">
      <h1>{t.collection}</h1>
      <input
        className="min-h-11 rounded-xl bg-card px-4"
        type="search"
        aria-label={t.search}
        placeholder={t.search}
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div
        aria-label={t.filter}
        className="flex min-w-0 gap-2 overflow-x-auto py-2"
      >
        {["", ...families].map((f) => (
          <Chip key={f} selected={f === family} onClick={() => choose(f)}>
            {f || t.all}
          </Chip>
        ))}
      </div>
      {visible.length ? (
        <div className="grid grid-cols-2 gap-3">
          {visible.map((s) => (
            <button
              key={s.id}
              onClick={() => open(s)}
              className="rounded-2xl bg-card p-2 text-left shadow-soft"
            >
              <span
                className="paint-chip block aspect-square rounded-xl"
                style={{ backgroundColor: s.hex }}
              />
              <b className="mt-2 block truncate">{s.name}</b>
              <span className="text-xs text-ink-soft">
                {s.hex} · {s.accuracy}%
              </span>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState title={items.length ? t.none : t.first}>
          <Link href="/play" className="nav-pill bg-card">
            {t.play}
          </Link>
        </EmptyState>
      )}
      {active && (
        <Modal title={active.name} onClose={() => open(undefined)}>
          <RecipeList recipe={active.recipe} />
          <Button className="mt-5 w-full" onClick={() => swatchCard(active)}>
            {t.export}
          </Button>
        </Modal>
      )}
    </main>
  );
}
