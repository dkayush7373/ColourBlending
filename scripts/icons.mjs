import { mkdir } from "node:fs/promises";
import sharp from "sharp";
await mkdir("public/icons", { recursive: true });
for (const [name, size, scale] of [
  ["icon-192", 192, 0.9],
  ["icon-512", 512, 0.9],
  ["maskable", 512, 0.76],
  ["apple-touch", 180, 0.9],
]) {
  const swirl = await sharp("public/swirl.avif")
    .resize(Math.round(size * scale))
    .png()
    .toBuffer();
  await sharp({
    create: { width: size, height: size, channels: 3, background: "#f7f5f2" },
  })
    .composite([{ input: swirl, gravity: "centre" }])
    .png({ palette: true, quality: 95 })
    .toFile("public/icons/" + name + ".png");
}
