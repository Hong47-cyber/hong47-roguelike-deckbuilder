// Seeded randomness: every run is reproducible from its seed word,
// so a good (or terrible) climb can be replayed and shared.

export function hashSeedWord(word) {
  let h = 2166136261 >>> 0;
  const text = String(word || 'wick');
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedWord) {
  let state = hashSeedWord(seedWord) || 1;
  function nextFloat() {
    // mulberry32: small, fast, good enough for shuffles and drafts.
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    float: nextFloat,
    int(min, max) {
      return min + Math.floor(nextFloat() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(nextFloat() * list.length)];
    },
    chance(p) {
      return nextFloat() < p;
    },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    weighted(entries) {
      // entries: [[value, weight], ...]
      let total = 0;
      for (const [, w] of entries) total += w;
      let roll = nextFloat() * total;
      for (const [value, w] of entries) {
        roll -= w;
        if (roll <= 0) return value;
      }
      return entries[entries.length - 1][0];
    },
  };
}

const SEED_WORDS = [
  'ember', 'harbor', 'gull', 'tallow', 'brine', 'lantern', 'shoal', 'cobble',
  'marlin', 'squall', 'ledger', 'wick', 'tidepool', 'anchor', 'foghorn',
  'kelp', 'beacon', 'saltbox', 'dory', 'headland', 'cinder', 'lowtide',
];

export function randomSeedWord() {
  const a = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)];
  const b = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)];
  return `${a}-${b}-${Math.floor(Math.random() * 900 + 100)}`;
}
