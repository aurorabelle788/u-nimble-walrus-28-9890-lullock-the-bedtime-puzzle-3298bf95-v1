// A tiny seeded random generator (mulberry32) so the star field is the same
// for a given seed, while a fresh visit still gets its own quiet sky.
/** Build a generator from an integer seed. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A value in [min, max) from the generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}
