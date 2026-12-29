// ASSUMPTION: Use FNV-1a on UTF-8 seeds and Mulberry32 for the shared deterministic stream.
export function createRng(seed: string) {
  let state = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(seed))
    state = Math.imul(state ^ byte, 0x01000193);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
