import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createStore, recordResult, markKnown, unmarkKnown, setPref,
} from '../engine/state.mjs';

function makeFakeStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, v),
    removeItem: k => m.delete(k),
    clear: () => m.clear(),
  };
}

test('createStore initializes with defaults', () => {
  const s = createStore(makeFakeStorage());
  assert.deepEqual(s.known, {});
  assert.deepEqual(s.scores, {});
  assert.equal(s.prefs.topic, 'all');
  assert.equal(s.prefs.mode, 'study');
});

test('recordResult increments correct count and updates lastSeen', () => {
  const store = createStore(makeFakeStorage());
  recordResult(store, 'card-001', true);
  assert.equal(store.scores['card-001'].correct, 1);
  assert.equal(store.scores['card-001'].missed, 0);
  assert.ok(store.scores['card-001'].lastSeen);
});

test('recordResult increments missed count', () => {
  const store = createStore(makeFakeStorage());
  recordResult(store, 'card-001', false);
  assert.equal(store.scores['card-001'].missed, 1);
  assert.equal(store.scores['card-001'].correct, 0);
});

test('markKnown sets known flag', () => {
  const store = createStore(makeFakeStorage());
  markKnown(store, 'card-001');
  assert.equal(store.known['card-001'], true);
});

test('unmarkKnown removes the flag', () => {
  const store = createStore(makeFakeStorage());
  markKnown(store, 'card-001');
  unmarkKnown(store, 'card-001');
  assert.equal(store.known['card-001'], undefined);
});

test('setPref updates and persists', () => {
  const storage = makeFakeStorage();
  const store = createStore(storage);
  setPref(store, 'topic', 'genetics');
  assert.equal(store.prefs.topic, 'genetics');

  const reloaded = createStore(storage);
  assert.equal(reloaded.prefs.topic, 'genetics');
});

test('state survives store reload', () => {
  const storage = makeFakeStorage();
  const store = createStore(storage);
  recordResult(store, 'card-001', true);
  markKnown(store, 'card-002');

  const reloaded = createStore(storage);
  assert.equal(reloaded.scores['card-001'].correct, 1);
  assert.equal(reloaded.known['card-002'], true);
});
