// @vitest-environment node
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { t } from "../../lib/i18n/en";
it("ships the declared normal, maskable and touch icon sizes", () => {
  const manifest: {
    name: string;
    start_url: string;
    display: string;
    icons: { src: string; sizes: string; purpose?: string }[];
  } = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
  expect(manifest.name).toBe(t.appName);
  expect(manifest.start_url).toBe("/");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.some((icon) => icon.purpose === "maskable")).toBe(true);
  for (const icon of [
    ...manifest.icons,
    { src: "/icons/apple-touch.png", sizes: "180x180" },
  ]) {
    const file = readFileSync("public" + icon.src);
    expect(file.readUInt32BE(16) + "x" + file.readUInt32BE(20)).toBe(
      icon.sizes,
    );
  }
});
