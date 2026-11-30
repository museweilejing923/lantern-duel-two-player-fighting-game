// Lantern Duel: a tiny seeded generator, so ?seed=N replays the same fight
// and the same screenshots every time.
export function createRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function random() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
