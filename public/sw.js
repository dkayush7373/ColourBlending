const prefix = "hueforge-v1-";
const current = prefix + new URL(self.location).searchParams.get("build");
const routes = [
  "/",
  "/play",
  "/modes",
  "/result",
  "/swatchbook",
  "/pick",
  "/stats",
  "/shop",
  "/compare",
  "/settings",
];
const flight = (path) => path + "?_rsc=offline";
async function install() {
  const manifest = await fetch("/offline-assets.json", { cache: "no-store" });
  if (!manifest.ok) throw new Error("Missing offline assets");
  const assets = await manifest.json();
  const cache = await caches.open(current);
  await cache.addAll([...assets, ...routes]);
  for (const path of routes) {
    const response = await fetch(path, { headers: { RSC: "1" } });
    if (
      response.ok &&
      response.headers.get("Content-Type")?.includes("text/x-component")
    )
      await cache.put(flight(path), response);
  }
}
self.addEventListener("install", (event) => event.waitUntil(install()));
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      const stale = (await caches.keys()).filter(
        (name) => name.startsWith(prefix) && name !== current,
      );
      await Promise.all(stale.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  const path = url.pathname;
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const read = async (key) =>
    (await caches.open(current)).match(key, { ignoreVary: true });
  if (routes.includes(path)) {
    const rsc = req.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
    if (req.mode === "navigate" || rsc)
      event.respondWith(
        fetch(req).catch(async () => {
          if (rsc) {
            const response = await read(flight(path));
            if (response) return response;
          }
          return (await read(path)) || Response.error();
        }),
      );
  } else if (
    path.startsWith("/_next/static/") ||
    /\.(webp|avif|png|svg|webmanifest)$/.test(path)
  ) {
    event.respondWith(read(path).then((response) => response || fetch(req)));
  }
});
