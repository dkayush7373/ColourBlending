// @vitest-environment node
import { expect, it } from "vitest";
import { compareQuery, parseCompare } from "../../lib/share/link";
it("validates shared colors, percentages and seeds", () => {
  const params = new URL(
    "https://example.org" + compareQuery("#123ABC", 96, "level-2"),
  ).searchParams;
  expect(parseCompare(params)).toEqual({
    hex: "#123ABC",
    accuracy: 96,
    seed: "level-2",
  });
  for (const [key, value] of [
    ["hex", "red"],
    ["acc", "120"],
    ["seed", "<script>"],
  ] as const) {
    const bad = new URLSearchParams(params);
    bad.set(key, value);
    expect(parseCompare(bad)).toBeNull();
  }
});
