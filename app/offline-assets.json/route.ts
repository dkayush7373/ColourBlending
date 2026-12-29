import { readdirSync } from "node:fs";

export const dynamic = "force-static";

// Capture the lazy renderer and share chunks during next build, before a first offline game.
export function GET() {
  const files = (directory: string, prefix: string) =>
    readdirSync(directory, { recursive: true, encoding: "utf8" }).map(
      (name) => prefix + name.replaceAll("\\", "/"),
    );
  const assets =
    process.env.NODE_ENV === "production"
      ? [
          ...files(".next/static", "/_next/static/").filter((name) =>
            /\.(js|css|woff2)$/.test(name),
          ),
          ...files("public", "/").filter((name) =>
            /\.(png|avif|webp|webmanifest)$/.test(name),
          ),
          "/icon.svg",
        ]
      : [];
  return Response.json(assets);
}
