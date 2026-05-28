// Mulberry32 — small deterministic PRNG so tests are reproducible.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HOUR_MS = 60 * 60 * 1000;

export function weight(score) {
  const correct = score?.correct ?? 0;
  const missed  = score?.missed  ?? 0;
  const lastSeen = score?.lastSeen ?? null;

  let w = 1 + 2 * missed - 0.5 * correct;
  if (!lastSeen) {
    w += 2;
  } else {
    const age = Date.now() - new Date(lastSeen).getTime();
    if (age > HOUR_MS) w += 1;
  }
  return Math.max(0.1, w);
}

function weightedShuffle(cards, scores, rng) {
  // Repeated weighted-random selection without replacement.
  const pool = cards.map(c => ({ card: c, w: weight(scores[c.id]) }));
  const result = [];
  while (pool.length > 0) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = rng() * total;
    let i = 0;
    while (r > 0 && i < pool.length) {
      r -= pool[i].w;
      if (r <= 0) break;
      i++;
    }
    if (i >= pool.length) i = pool.length - 1;
    result.push(pool[i].card);
    pool.splice(i, 1);
  }
  return result;
}

export function buildQueue(cards, scores, known, topic, rng) {
  const filtered = cards.filter(c => {
    if (known?.[c.id]) return false;
    if (topic && topic !== 'all' && c.topic !== topic) return false;
    return true;
  });
  return weightedShuffle(filtered, scores ?? {}, rng);
}

export function reinsertMissed(queue, card, rng) {
  const offset = 3 + Math.floor(rng() * 3); // 3, 4, or 5
  const newQueue = queue.slice();
  const insertAt = Math.min(offset, newQueue.length);
  newQueue.splice(insertAt, 0, card);
  return newQueue;
}
