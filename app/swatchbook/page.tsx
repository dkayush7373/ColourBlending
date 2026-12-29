"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Check } from "lucide-react";
import { begin, useCollection } from "../../store/game";
import { families } from "../../lib/color/names";
import { RecipeList } from "../../components/game/RecipeList";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { Chip } from "../../components/ui/Chip";
import { Modal } from "../../components/ui/Modal";
import { swatchCard } from "../../lib/share/image";
import { t } from "../../lib/i18n/en";
import type { Swatch } from "../../lib/types";
type SortMode = "newest" | "best" | "name";
export default function Book() {
  const router = useRouter();
  const { items } = useCollection((s) => s.data);
  const [q, search] = useState(""),
    [family, choose] = useState(""),
    [sort, setSort] = useState<SortMode>("newest"),
    [copied, setCopied] = useState(false),
    [active, open] = useState<Swatch>();
  const visible = items
    .filter(
      (s) =>
        (!family || s.family === family) &&
        [s.name, s.hex, s.family]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "best"
        ? b.accuracy - a.accuracy
        : sort === "name"
          ? a.name.localeCompare(b.name)
          : b.ts - a.ts,
    );
  async function copyHex(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }
  return (
    <main className="grid min-w-0 gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1>{t.collection}</h1>
        <Badge>{items.length}</Badge>
      </div>
      <input
        className="min-h-11 rounded-xl bg-card px-4 shadow-soft"
        type="search"
        aria-label={t.search}
        placeholder={t.search}
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div
        aria-label={t.filter}
        className="flex min-w-0 gap-2 overflow-x-auto py-1"
      >
        {["", ...families].map((f) => (
          <Chip key={f} selected={f === family} onClick={() => choose(f)}>
            {f || t.all}
          </Chip>
        ))}
      </div>
      {items.length > 1 && (
        <div className="flex gap-2">
          {(
            [
              ["newest", t.sortNewest],
              ["best", t.sortBest],
              ["name", t.sortName],
            ] as const
          ).map(([mode, label]) => (
            <Chip
              key={mode}
              selected={sort === mode}
              onClick={() => setSort(mode)}
            >
              {label}
            </Chip>
          ))}
        </div>
      )}
      {visible.length ? (
        <div className="grid grid-cols-2 gap-3">
          {visible.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setCopied(false);
                open(s);
              }}
              className="card-lift rounded-2xl bg-card p-2 text-left shadow-soft"
            >
              <span
                className="paint-chip block aspect-square rounded-xl"
                style={{ backgroundColor: s.hex }}
              />
              <b className="mt-2 block truncate">{s.name}</b>
              <span className="text-xs tabular-nums text-ink-soft">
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
          <div className="mb-4 flex items-center gap-3">
            <span
              className="paint-chip h-14 w-14 shrink-0 rounded-2xl"
              style={{ backgroundColor: active.hex }}
            />
            <div className="min-w-0 grow">
              <div className="font-bold tabular-nums">{active.hex}</div>
              <div className="text-sm text-ink-soft">
                {active.accuracy}% · {active.family}
              </div>
            </div>
            <Button
              tone="secondary"
              aria-label={copied ? t.hexCopied : t.copyHex}
              onClick={() => void copyHex(active.hex)}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </Button>
          </div>
          <RecipeList recipe={active.recipe} />
          <div className="mt-5 grid gap-2">
            <Button
              className="w-full"
              onClick={() => {
                begin("classic", 0, {
                  id: active.hex,
                  name: active.name,
                  hex: active.hex,
                  family: active.family,
                });
                open(undefined);
                router.push("/play");
              }}
            >
              {t.mixAgain}
            </Button>
            <Button
              tone="secondary"
              className="w-full"
              onClick={() => swatchCard(active)}
            >
              {t.export}
            </Button>
          </div>
        </Modal>
      )}
    </main>
  );
}
