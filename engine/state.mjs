const KEYS = {
  known:  'sf:known',
  scores: 'sf:scores',
  prefs:  'sf:prefs',
};

const DEFAULT_PREFS = {
  topic: 'all',
  mode:  'study',
  showKnown: false,
};

function readJson(storage, key, fallback) {
  const raw = storage.getItem(key);
  if (!raw) return fallback;
  try { return { ...fallback, ...JSON.parse(raw) }; }
  catch { return fallback; }
}

function writeJson(storage, key, value) {
  storage.setItem(key, JSON.stringify(value));
}

export function createStore(storage = globalThis.localStorage) {
  const store = {
    _storage: storage,
    known:  readJson(storage, KEYS.known,  {}),
    scores: readJson(storage, KEYS.scores, {}),
    prefs:  readJson(storage, KEYS.prefs,  DEFAULT_PREFS),
  };
  return store;
}

export function recordResult(store, cardId, correct) {
  const s = store.scores[cardId] ?? { correct: 0, missed: 0, lastSeen: null };
  if (correct) s.correct += 1;
  else s.missed += 1;
  s.lastSeen = new Date().toISOString();
  store.scores[cardId] = s;
  writeJson(store._storage, KEYS.scores, store.scores);
}

export function markKnown(store, cardId) {
  store.known[cardId] = true;
  writeJson(store._storage, KEYS.known, store.known);
}

export function unmarkKnown(store, cardId) {
  delete store.known[cardId];
  writeJson(store._storage, KEYS.known, store.known);
}

export function setPref(store, key, value) {
  store.prefs[key] = value;
  writeJson(store._storage, KEYS.prefs, store.prefs);
}

export function resetAll(store) {
  store.known = {};
  store.scores = {};
  store.prefs = { ...DEFAULT_PREFS };
  store._storage.removeItem(KEYS.known);
  store._storage.removeItem(KEYS.scores);
  store._storage.removeItem(KEYS.prefs);
}
