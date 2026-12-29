import { pigments, pigmentIds } from "../color/pigments";
import type { Swatch } from "../types";
import { t } from "../i18n/en";
export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function swatchCard(s: Swatch) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const c = canvas.getContext("2d")!,
    font = getComputedStyle(document.body).fontFamily;
  c.fillStyle = "#F7F5F2";
  c.fillRect(0, 0, 1080, 1080);
  c.fillStyle = s.hex;
  c.fillRect(48, 48, 984, 500);
  c.fillStyle = "#16141C";
  c.font = "900 58px " + font;
  c.fillText(s.name, 48, 632, 980);
  c.font = "600 32px " + font;
  c.fillText(s.hex + "   ·   " + s.accuracy + "%", 48, 690);
  let j = 0;
  for (const id of pigmentIds)
    if (s.recipe[id]) {
      c.fillText(
        pigments[id].label + " ×" + s.recipe[id],
        48 + (j % 2) * 500,
        750 + Math.floor(j / 2) * 44,
      );
      j++;
    }
  c.fillText(t.appName, 48, 1044);
  canvas.toBlob((blob) => {
    if (blob) download(blob, s.name + ".png");
  });
}
