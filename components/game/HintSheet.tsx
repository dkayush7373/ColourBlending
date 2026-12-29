import { useProgress, useGame } from "../../store/game";
import { t } from "../../lib/i18n/en";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { RecipeList } from "./RecipeList";
import { pigments, pigmentIds } from "../../lib/color/pigments";
import type { Recipe } from "../../lib/types";
export function HintSheet({
  solution,
  place,
  close,
}: {
  solution: Recipe;
  place: () => void;
  close: () => void;
}) {
  const {
      data: { hints },
      update,
    } = useGame(),
    p = useProgress();
  const cost = hints === 0 ? 0 : hints === 1 ? 5 : 15;
  const enough = p.data.coins >= cost;
  return (
    <Modal
      title={t.hint + " · " + p.data.coins + " " + t.coins}
      onClose={close}
    >
      <div className="grid gap-4">
        {hints === 1 && (
          <p>
            {pigmentIds
              .filter((id) => solution[id])
              .slice(0, 3)
              .map((id) => pigments[id].label)
              .join(", ")}
          </p>
        )}
        {hints >= 2 && <RecipeList recipe={solution} ranges={hints === 2} />}
        {hints < 3 ? (
          <>
            <Button
              className="px-3"
              disabled={!enough}
              onClick={() => {
                p.update({ coins: p.data.coins - cost });
                update({ hints: hints === 0 ? 1 : hints === 1 ? 2 : 3 });
              }}
            >
              {[t.pigments, t.ranges, t.exact][hints]} ·{" "}
              {cost ? cost + " " + t.coins : t.free}
            </Button>
            {!enough && <p>{t.insufficient}</p>}
          </>
        ) : (
          <Button onClick={place}>{t.place}</Button>
        )}
      </div>
    </Modal>
  );
}
