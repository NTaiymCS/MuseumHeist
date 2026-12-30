// FNV-1a hashing + Mulberry32: deterministic, small and suitable for game content.
(function (root) {
  function randomFrom(seed) {
    let state = 2166136261;
    for (const c of String(seed)) {
      state = Math.imul(state ^ c.charCodeAt(0), 16777619);
    }
    return function () {
      state = (state + 0x6D2B79F5) | 0;
      let t = Math.imul(state ^ state >>> 15, 1 | state);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function integer(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)); }
  function pick(rng, items) { return items[integer(rng, 0, items.length - 1)]; }
  function shuffle(rng, items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = integer(rng, 0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function newSeed(previous = '') {
    let seed;
    do {
      if (root.crypto && root.crypto.getRandomValues) {
        seed = Array.from(root.crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join('-');
      } else seed = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    } while (seed === previous);
    return seed;
  }
  const api = { randomFrom, integer, pick, shuffle, newSeed };
  root.MHRandom = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
