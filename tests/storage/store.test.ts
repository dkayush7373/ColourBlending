import { beforeEach, expect, it } from "vitest";
import { useProgress, useSettings, useGame, stores } from "../../store/game";
import { broken } from "../../lib/storage/persist";
beforeEach(() => {
  broken.clear();
  stores.forEach((s) => s.getState().reset());
});
it("keeps valid settings when only a progress save is corrupt", async () => {
  useSettings.getState().update({ theme: "dark", volume: 0.5 });
  const store = useProgress.persist.getOptions().storage!;
  await store.setItem("hueforge:v1:progress", {
    state: { data: { ...useProgress.getState().data, xp: -2 } },
    version: 1,
  });
  await useProgress.persist.rehydrate();
  await useSettings.persist.rehydrate();
  expect(broken.has("hueforge:v1:progress")).toBe(true);
  expect(useProgress.getState().data.xp).toBe(0);
  expect(useSettings.getState().data.theme).toBe("dark");
});
it("rejects unrecognized replay events", async () => {
  const key = "hueforge:v1:session",
    state = useGame.getState().data;
  await useGame.persist.getOptions().storage!.setItem(key, {
    state: {
      data: { ...state, events: [{ kind: "drop", t: 1, x: 1, y: 1 }] },
    },
    version: 1,
  });
  await useGame.persist.rehydrate();
  expect(broken.has(key)).toBe(true);
  expect(useGame.getState().data.events).toEqual([]);
});
