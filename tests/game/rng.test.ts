import { expect, it } from "vitest";
import { createRng } from "../../lib/game/rng";
it("replays a seed independently and stays in [0,1)", () => {
  const first = createRng("level-1"),
    second = createRng("level-1");
  for (let i = 0; i < 100; i++) {
    const x = first();
    expect(x).toBe(second());
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThan(1);
  }
  expect(createRng("level-1")()).not.toEqual(createRng("level-2")());
});
