export function compareQuery(hex: string, accuracy: number, seed: string) {
  return (
    "/compare?" +
    new URLSearchParams({
      hex,
      acc: String(accuracy),
      seed: seed.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64),
    })
  );
}
export function parseCompare(params: URLSearchParams) {
  const hex = params.get("hex"),
    acc = params.get("acc"),
    seed = params.get("seed");
  if (
    !hex ||
    !/^#[\da-f]{6}$/i.test(hex) ||
    !acc ||
    !/^([0-9]{1,2}|100)$/.test(acc) ||
    !seed ||
    !/^[A-Za-z0-9_-]{1,64}$/.test(seed)
  )
    return null;
  return { hex: hex.toUpperCase(), accuracy: Number(acc), seed };
}
