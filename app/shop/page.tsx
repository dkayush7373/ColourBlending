"use client";
import { styles, textures, rank } from "../../lib/game/ranks";
import { useProgress } from "../../store/game";
import { t } from "../../lib/i18n/en";
import { Button } from "../../components/ui/Button";
export default function Shop() {
  const {
    data: { owned, equipped, coins, xp },
    update,
  } = useProgress();
  return (
    <main className="grid gap-5">
      <h1>{t.shop}</h1>
      <p>
        {rank(xp)} · {coins} {t.coins}
      </p>
      {(["knife", "texture", "style"] as const).map((group) => (
        <section className="grid gap-2" key={group}>
          <h2>{t[group]}</h2>
          {(group === "knife"
            ? t.knives
            : group === "style"
              ? t.styles
              : t.textures
          ).map((label, i) => {
            const id =
              group === "knife"
                ? "knife" + i
                : group === "style"
                  ? styles[i]!
                  : textures[i]!;
            const active =
              group === "knife" ? equipped.skin === i : equipped[group] === id;
            // ASSUMPTION: Three paid tiers cost 30, 60 and 120 coins.
            const price = owned.includes(id) ? 0 : 30 * 2 ** (i - 1);
            return (
              <div
                className="flex items-center justify-between rounded-xl bg-card p-3"
                key={label}
              >
                <b>{label}</b>
                <Button
                  className="px-4 text-sm"
                  disabled={active || coins < price}
                  onClick={() =>
                    update({
                      coins: coins - price,
                      owned: price ? [...owned, id] : owned,
                      equipped: {
                        ...equipped,
                        ...(group === "knife"
                          ? { skin: i }
                          : group === "style"
                            ? { style: styles[i]! }
                            : { texture: textures[i]! }),
                      },
                    })
                  }
                >
                  {active
                    ? t.equipped
                    : price
                      ? price + " " + t.coins
                      : t.equip}
                </Button>
              </div>
            );
          })}
        </section>
      ))}
    </main>
  );
}
