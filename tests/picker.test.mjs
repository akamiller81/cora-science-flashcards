import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildQueue, reinsertMissed, weight, makeRng } from '../engine/picker.mjs';

const sampleCards = [
  { id: 'a', topic: 'method' },
  { id: 'b', topic: 'method' },
  { id: 'c', topic: 'cells'  },
  { id: 'd', topic: 'cells'  },
];

test('weight: never seen card gets recency boost', () => {
  assert.equal(weight({ correct: 0, missed: 0, lastSeen: null }), 1 + 2);  // base 1 + neverseen 2
});

test('weight: missed cards weighted higher', () => {
  const w = weight({ correct: 0, missed: 3, lastSeen: '2026-05-28T10:00:00Z' });
  assert.equal(w > 5, true);
});

test('weight: correct cards weighted lower', () => {
  const w = weight({ correct: 4, missed: 0, lastSeen: '2026-05-28T10:00:00Z' });
  assert.equal(w < 1, true);
});

test('buildQueue filters by topic', () => {
  const scores = {};
  const known = {};
  const queue = buildQueue(sampleCards, scores, known, 'method', makeRng(1));
  assert.deepEqual(queue.map(c => c.id).sort(), ['a', 'b']);
});

test('buildQueue excludes known cards', () => {
  const scores = {};
  const known = { c: true };
  const queue = buildQueue(sampleCards, scores, known, 'all', makeRng(1));
  assert.deepEqual(queue.map(c => c.id).sort(), ['a', 'b', 'd']);
});

test('buildQueue is deterministic given a seeded rng', () => {
  const scores = {};
  const known = {};
  const q1 = buildQueue(sampleCards, scores, known, 'all', makeRng(42));
  const q2 = buildQueue(sampleCards, scores, known, 'all', makeRng(42));
  assert.deepEqual(q1.map(c => c.id), q2.map(c => c.id));
});

test('reinsertMissed places card 3-5 positions ahead', () => {
  const queue = [
    { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' }, { id: 'f' }, { id: 'g' },
  ];
  const card = { id: 'a' };
  const updated = reinsertMissed(queue, card, makeRng(1));
  const pos = updated.findIndex(c => c.id === 'a');
  assert.ok(pos >= 3 && pos <= 5, `expected position 3-5, got ${pos}`);
});

test('reinsertMissed when queue is short appends at end', () => {
  const queue = [{ id: 'b' }];
  const card = { id: 'a' };
  const updated = reinsertMissed(queue, card, makeRng(1));
  assert.equal(updated[updated.length - 1].id, 'a');
});
