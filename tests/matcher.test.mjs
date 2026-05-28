import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, normalize, tokenize } from '../engine/matcher.mjs';

test('normalize lowercases and strips punctuation', () => {
  assert.equal(normalize("It's, the! Cell. Membrane?"), "its the cell membrane");
});

test('tokenize drops stopwords', () => {
  assert.deepEqual(tokenize('the cell is made of phospholipids'), ['cell', 'made', 'phospholipids']);
});

test('exact match returns true', () => {
  assert.equal(matches('Nucleus', 'Nucleus'), true);
});

test('case-insensitive match returns true', () => {
  assert.equal(matches('NUCLEUS', 'nucleus'), true);
});

test('match ignores punctuation', () => {
  assert.equal(matches('Cell-membrane.', 'cell membrane'), true);
});

test('70% token overlap matches', () => {
  // Answer tokens after stopword removal: ["variable", "being", "changed", "manipulated", "experimenter"]
  // User said 4 of 5 → 80% → match
  assert.equal(
    matches(
      'variable being changed manipulated',
      'The variable being changed or manipulated by the experimenter.',
    ),
    true,
  );
});

test('below 70% token overlap does not match', () => {
  // User says only 1 of 5 content tokens → fails
  assert.equal(
    matches(
      'experimenter',
      'The variable being changed or manipulated by the experimenter.',
    ),
    false,
  );
});

test('empty user answer never matches', () => {
  assert.equal(matches('', 'any answer'), false);
  assert.equal(matches('   ', 'any answer'), false);
});

test('short answer (1-2 content tokens) requires 100% match', () => {
  // Answer: "nucleus" — one content token. User must include it.
  assert.equal(matches('nucleus', 'nucleus'), true);
  assert.equal(matches('a thing', 'nucleus'), false);
});
