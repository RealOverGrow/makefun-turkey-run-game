// A tiny seeded random source, so a run can be replayed exactly: give the
// game ?seed=N and the same traps and corn appear in the same places.
// The mulberry32 generator is small, fast and good enough for a game.
export function createRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    // A whole number from 0 to max - 1.
    int(max) {
      return Math.floor(next() * max);
    },
    // A value inside [min, max).
    range(min, max) {
      return min + next() * (max - min);
    },
    // One item from a list, picked at random.
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    // True with the given probability (0 to 1).
    chance(p) {
      return next() < p;
    },
  };
}
