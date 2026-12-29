"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { begin } from "../../store/game";
import { parseCompare } from "../../lib/share/link";
import { nearestName } from "../../lib/color/names";
import { Button } from "../../components/ui/Button";
import { PaintChip } from "../../components/ui/Card";
import { t } from "../../lib/i18n/en";
export default function Compare() {
  const router = useRouter();
  const [data, set] = useState<ReturnType<typeof parseCompare>>();
  useEffect(() => set(parseCompare(new URLSearchParams(location.search))), []);
  if (!data) return <p>{data === null ? t.invalidLink : t.loading}</p>;
  const name = nearestName(data.hex);
  return (
    <main className="grid justify-items-center gap-4">
      <h1>{t.compare}</h1>
      <PaintChip hex={data.hex} />
      <h2>{name.name}</h2>
      {data.hex}
      <p>
        {t.friend} · {data.accuracy}%
      </p>
      <Button
        className="px-5"
        onClick={() => {
          begin("classic", 0, {
            ...name,
            id: data.seed,
            hex: data.hex,
            seed: data.seed,
          });
          router.push("/play");
        }}
      >
        {t.challenge}
      </Button>
    </main>
  );
}
