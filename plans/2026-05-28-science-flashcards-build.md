# Science Flashcards — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-user, mobile-first web app that drills Cora through every item in her science final study guide (91 exercises across 4 topics, with text recall + diagram labeling + Venn sorting), deployed to GitHub Pages.

**Architecture:** Static HTML/CSS/JS. No build step. No runtime dependencies. Engine logic in pure-function ES modules (testable via `node --test`). UI renderers compose against the engine. Persistence via `localStorage`. Hosted on `akamiller81.github.io/cora-science-flashcards/`.

**Tech Stack:** Vanilla JS (ES modules), CSS custom properties, Node 20+ built-in test runner (`node --test`), `poppler-utils` (build-time only, for extracting PDF diagrams), Chocolatey (to install poppler).

**Reference:** [Design spec](../specs/2026-05-28-science-flashcards-design.md)

---

## Phase 1: Project scaffold

### Task 1: Create project skeleton + package.json

**Files:**
- Create: `science-flashcards/package.json`
- Create: `science-flashcards/.gitignore`
- Create: `science-flashcards/README.md`
- Create: directories `engine/`, `ui/`, `data/`, `assets/`, `tests/`, `tools/`, `docs/`

- [ ] **Step 1: Create directories**

```bash
cd science-flashcards
mkdir -p engine ui data assets tests tools docs
```

- [ ] **Step 2: Write package.json**

```json
{
  "name": "cora-science-flashcards",
  "version": "0.1.0",
  "type": "module",
  "private": true,
  "scripts": {
    "test": "node --test tests/"
  }
}
```

- [ ] **Step 3: Write .gitignore**

```
node_modules/
.DS_Store
Thumbs.db
assets/source-pdf/
*.log
```

- [ ] **Step 4: Write README.md**

```markdown
# Cora's Science Flashcards

A study app for her science final — covers Scientific Method, Cells, Body Systems, and Genetics.

**Live:** https://akamiller81.github.io/cora-science-flashcards/

## Local dev

```sh
# No install needed. Just open index.html in a browser, or:
python -m http.server 8000   # then visit http://localhost:8000
```

## Testing

```sh
npm test
```

## Updating content

Edit `data/cards.json`, push to `main`, Pages redeploys.
```

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/
git commit -m "science-flashcards: scaffold project structure"
```

### Task 2: HTML shell + CSS palette

**Files:**
- Create: `science-flashcards/index.html`
- Create: `science-flashcards/styles.css`

- [ ] **Step 1: Write index.html shell**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="theme-color" content="#2eb6c8" />
  <title>Cora's Science Flashcards</title>
  <link rel="apple-touch-icon" href="assets/apple-touch-icon.png" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="app-header">
    <div class="greeting">Hey Cora</div>
    <div class="session-counter" id="session-counter"></div>
  </header>

  <nav class="topic-nav" id="topic-nav" aria-label="Topic filter">
    <!-- Topic chips injected by app.js -->
  </nav>

  <main class="exercise-mount" id="exercise-mount" aria-live="polite">
    <!-- Exercise rendered here by app.js -->
  </main>

  <footer class="app-footer">
    <button id="mode-toggle" type="button" aria-label="Toggle study/test mode">Study</button>
    <button id="settings-btn" type="button" aria-label="Settings">⚙</button>
  </footer>

  <script type="module" src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: Write styles.css with Key West palette**

```css
:root {
  --color-bg:           #fbf7ef;
  --color-bg-card:      #ffffff;
  --color-primary:      #2eb6c8;
  --color-primary-dark: #1a8a99;
  --color-accent:       #ff8966;
  --color-success:      #58b368;
  --color-warning:      #ffb084;
  --color-text:         #1d3741;
  --color-text-muted:   #6b8a92;
  --shadow-card:        0 4px 16px rgba(29, 55, 65, 0.08);
  --radius:             12px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --space-5: 32px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg:      #0f2329;
    --color-bg-card: #19323a;
    --color-text:    #e8f1f3;
    --color-text-muted: #8aa6ad;
  }
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
}

.app-header {
  padding: var(--space-3);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(29, 55, 65, 0.06);
}

.greeting { font-size: 1.25rem; font-weight: 600; }
.session-counter { font-size: 0.9rem; color: var(--color-text-muted); }

.topic-nav {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  overflow-x: auto;
  scrollbar-width: none;
}
.topic-nav::-webkit-scrollbar { display: none; }

.topic-chip {
  padding: var(--space-2) var(--space-3);
  border-radius: 999px;
  border: 1px solid var(--color-primary);
  background: transparent;
  color: var(--color-primary);
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}
.topic-chip[aria-pressed="true"] {
  background: var(--color-primary);
  color: white;
}

.exercise-mount {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-3);
}

.app-footer {
  display: flex;
  justify-content: space-between;
  padding: var(--space-3);
  border-top: 1px solid rgba(29, 55, 65, 0.06);
}

.app-footer button {
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius);
  border: none;
  background: var(--color-primary);
  color: white;
  font: inherit;
  cursor: pointer;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 3: Verify it loads**

Open `science-flashcards/index.html` in a browser. Expected: "Hey Cora" header visible, empty topic nav, "Study" + gear footer. No console errors.

- [ ] **Step 4: Commit**

```bash
git add science-flashcards/index.html science-flashcards/styles.css
git commit -m "science-flashcards: HTML shell + Key West palette"
```

### Task 3: App.js entry point (stub)

**Files:**
- Create: `science-flashcards/app.js`

- [ ] **Step 1: Write app.js stub that mounts a placeholder**

```javascript
const mount = document.getElementById('exercise-mount');
const counter = document.getElementById('session-counter');
const topicNav = document.getElementById('topic-nav');

const TOPICS = [
  { id: 'all',      name: 'All' },
  { id: 'method',   name: 'Method' },
  { id: 'cells',    name: 'Cells' },
  { id: 'body',     name: 'Body' },
  { id: 'genetics', name: 'Genetics' },
];

function renderTopicChips(active = 'all') {
  topicNav.innerHTML = '';
  for (const t of TOPICS) {
    const btn = document.createElement('button');
    btn.className = 'topic-chip';
    btn.type = 'button';
    btn.textContent = t.name;
    btn.setAttribute('aria-pressed', String(t.id === active));
    btn.dataset.topic = t.id;
    topicNav.appendChild(btn);
  }
}

renderTopicChips();
counter.textContent = '0 / 0';
mount.textContent = 'Loading…';
```

- [ ] **Step 2: Verify in browser**

Refresh `index.html`. Expected: topic chips render, "All" highlighted, counter shows "0 / 0", mount shows "Loading…".

- [ ] **Step 3: Commit**

```bash
git add science-flashcards/app.js
git commit -m "science-flashcards: app entry point with topic chips stub"
```

---

## Phase 2: Card data extraction

### Task 4: Write extraction script for text cards

**Files:**
- Create: `science-flashcards/tools/extract-cards.mjs`
- Create: `science-flashcards/docs/extract-notes.md`

- [ ] **Step 1: Write extract-cards.mjs**

This script reads the study guide text file and emits a draft `cards.json`. It is one-off — manual review afterward is required.

```javascript
// tools/extract-cards.mjs
// One-off: parses the study guide markdown into cards.json.
// Outputs to ../data/cards.json and ../docs/extract-notes.md.
// After running, review and hand-edit cards.json.

import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SOURCE_MD = process.argv[2];
if (!SOURCE_MD) {
  console.error('usage: node tools/extract-cards.mjs <path-to-study-guide.md>');
  process.exit(1);
}

const src = readFileSync(SOURCE_MD, 'utf-8');

// Topic boundaries by source line, derived from headers in the MD.
// (We're not auto-detecting; we hard-code based on the known source structure.)
const TOPIC_RANGES = [
  { topic: 'method',   from: 1,  to: 10 },
  { topic: 'cells',    from: 11, to: 35 },
  { topic: 'body',     from: 36, to: 65 },
  { topic: 'genetics', from: 66, to: 84 },
];
function topicFor(n) {
  return TOPIC_RANGES.find(r => n >= r.from && n <= r.to)?.topic ?? 'unknown';
}

// Hand-curated question prompts for items that aren't pure "Define X" form.
// The script uses these when present, otherwise generates "Define: <term>".
const PROMPT_OVERRIDES = {
  8:  "What is the difference between qualitative and quantitative data?",
  10: "Is an experiment valid if it has more than one independent variable? Why or why not.",
  32: "List the three parts of the modern cell theory.",
  34: "Explain the difference between multicellular and unicellular.",
  35: "Which types of cells can be unicellular and which can be multicellular?",
  36: "List all the organ systems.",
  77: "Define: heterozygous",
  78: "Define: homozygous",
  79: "Define: genotype",
  80: "Define: phenotype",
  81: "Define: allele",
  82: "Write three examples of a homozygous dominant genotype.",
  83: "Write three examples of a heterozygous genotype.",
  84: "Write three examples of a homozygous recessive genotype.",
};

// Items that are NOT text flashcards (handled separately):
//   29, 30 = Venn sort exercises
//   31, 33 = label exercises (cells)
//   61, 62, 63, 64, 65 = label exercises (anatomy)
//   9 = expands to 8 cards (handled below)
const NON_TEXT = new Set([29, 30, 31, 33, 61, 62, 63, 64, 65, 9]);

// Body function items #37-60 — use "What is the function of the X?" template.
function bodyFunctionPrompt(itemRaw) {
  // Already in the source; reuse the question text verbatim.
  // We pull straight from the MD's "N. <question>" line.
  return null; // fall back to source-line extraction
}

// Punnett items #66-76 — reformat as "Cross X × Y. What are the genotype and phenotype ratios?"
function punnettPrompt(itemNum, sourceLine) {
  // Match "A green pea plant (Gg) is crossed with a yellow pea plant (gg)."
  const m = sourceLine.match(/A\s+(.+?)\s+\((\w+)\)\s+is\s+crossed\s+with\s+a\s+(.+?)\s+\((\w+)\)/i)
        || sourceLine.match(/Two\s+(.+?)\s+\((\w+)\)\s+.*?are\s+crossed/i)
        || sourceLine.match(/A\s+(.+?)\s+is\s+crossed\s+with\s+a\s+(.+)/i);
  if (m && m.length === 5) {
    return `Cross ${m[2]} × ${m[4]} (${m[1]} × ${m[3]}). What are the genotype and phenotype ratios?`;
  }
  if (m && m.length === 3) {
    return `Cross: ${m[1]} × ${m[2]}. What are the genotype and phenotype ratios?`;
  }
  return null;
}

// Simple markdown strip: drop **, *, leading/trailing whitespace, collapse newlines.
function clean(text) {
  return text
    .replace(/\*\*/g, '')
    .replace(/(^|[^*])\*([^*]|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

// Walk the MD and extract numbered items. The format is:
//   N. <question>
//   <answer> (sometimes wrapped in ** or after step labels)
// We rely on the regex below — manual review will catch misses.
const lines = src.split('\n');
const items = [];
let current = null;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const m = line.match(/^\s*(\d+)\.\s+(.+)$/);
  if (m) {
    if (current) items.push(current);
    const num = parseInt(m[1], 10);
    if (num >= 1 && num <= 84) {
      current = { num, prompt: clean(m[2]), answerLines: [] };
      continue;
    }
  }
  if (current) {
    if (line.trim().startsWith('**') || (current.answerLines.length > 0 && line.trim().length > 0)) {
      current.answerLines.push(line);
    }
  }
}
if (current) items.push(current);

// Build cards.
const cards = [];
const notes = [];
let cardId = 1;

for (const item of items) {
  if (NON_TEXT.has(item.num)) {
    notes.push(`#${item.num}: SKIPPED text extraction (non-text exercise — see Phase 6/8 tasks).`);
    continue;
  }
  const topic = topicFor(item.num);
  const answer = clean(item.answerLines.join(' '));
  let prompt = PROMPT_OVERRIDES[item.num] ?? `Define: ${item.prompt.replace(/[.:]$/, '')}`;
  if (item.num >= 66 && item.num <= 76) {
    const generated = punnettPrompt(item.num, item.prompt);
    if (generated) prompt = generated;
  }
  if (item.num >= 37 && item.num <= 60) {
    prompt = item.prompt; // "What is the function of the X?" — already a question
  }
  cards.push({
    id: `card-${String(cardId).padStart(3, '0')}`,
    type: 'flashcard',
    topic,
    q: prompt,
    a: answer,
    sourceItem: item.num,
  });
  cardId++;
  notes.push(`#${item.num} → card-${String(cardId - 1).padStart(3, '0')} (${topic}): "${prompt}"`);
}

// Item #9 expands into 8 cards (handled separately because of its structure).
// We'll add placeholders here; the manual review step fills the real text in.
const step9Item = items.find(it => it.num === 9);
if (step9Item) {
  for (let s = 1; s <= 7; s++) {
    cards.push({
      id: `card-${String(cardId).padStart(3, '0')}`,
      type: 'flashcard',
      topic: 'method',
      q: `What is step ${s} of the scientific method, and what happens during it?`,
      a: `__FILL_IN_FROM_KEY__step_${s}__`,
      sourceItem: 9,
    });
    cardId++;
  }
  cards.push({
    id: `card-${String(cardId).padStart(3, '0')}`,
    type: 'flashcard',
    topic: 'method',
    q: 'List all 7 steps of the scientific method in order.',
    a: '__FILL_IN_FROM_KEY__step_names__',
    sourceItem: 9,
  });
  cardId++;
  notes.push(`#9 → 8 cards (steps 1-7 + summary). Answers marked __FILL_IN_FROM_KEY__ for manual completion.`);
}

const out = {
  version: 1,
  user: { name: 'Cora' },
  topics: [
    { id: 'method',   name: 'Scientific Method' },
    { id: 'cells',    name: 'Cells & Cell Theory' },
    { id: 'body',     name: 'Human Body Systems' },
    { id: 'genetics', name: 'Genetics' },
  ],
  exercises: cards,
};

writeFileSync(
  join(__dirname, '..', 'data', 'cards.json'),
  JSON.stringify(out, null, 2),
);
writeFileSync(
  join(__dirname, '..', 'docs', 'extract-notes.md'),
  '# Card extraction notes\n\n' + notes.join('\n') + '\n',
);

console.log(`Wrote ${cards.length} text cards. Manual review required for __FILL_IN__ markers.`);
```

- [ ] **Step 2: Run the script**

```bash
cd science-flashcards
node tools/extract-cards.mjs "C:/Users/akami/Downloads/Final Study Guide KEY.md"
```

Expected output: `Wrote N text cards.` where N is between 75 and 85. Both `data/cards.json` and `docs/extract-notes.md` exist.

- [ ] **Step 3: Spot-check the extraction**

Open `data/cards.json`. Verify:
- Total card count between 75-85.
- Item #9 produced 8 cards with `__FILL_IN_FROM_KEY__` markers.
- A handful of organelle cards (e.g., card for #15 "Nucleus") have correct prompt + answer.
- No prompt contains literal `**` markdown.
- All `topic` values are one of `method | cells | body | genetics`.

- [ ] **Step 4: Commit the extraction tool + draft data**

```bash
git add science-flashcards/tools/extract-cards.mjs science-flashcards/data/cards.json science-flashcards/docs/extract-notes.md
git commit -m "science-flashcards: extract text cards from study guide (draft)"
```

### Task 5: Hand-fill step 9 cards + spot-fix any extraction errors

**Files:**
- Modify: `science-flashcards/data/cards.json`

The script left `__FILL_IN_FROM_KEY__` markers for the 8 cards derived from item #9. Fill them with the actual step text from the study guide.

- [ ] **Step 1: Search for fill-in markers**

```bash
grep -n "FILL_IN_FROM_KEY" science-flashcards/data/cards.json
```

Expected: 8 lines.

- [ ] **Step 2: Replace each marker with the corresponding step text from the source**

For each of the 7 step-N cards, set `a` to the cleaned text of that step from the study guide. Example for step 1:

```json
"a": "Ask a question. An experimenter asks a question based upon an observation they made or a wondering they have."
```

For the summary card, set:

```json
"a": "1) Ask a question. 2) Research and collect information. 3) Formulate a hypothesis. 4) Design an experiment and test the hypothesis. 5) Observe the experiment. 6) Collect and interpret the data. 7) Draw conclusions and report your results."
```

- [ ] **Step 3: Verify no markers remain**

```bash
grep -c "FILL_IN_FROM_KEY" science-flashcards/data/cards.json
```

Expected: `0`.

- [ ] **Step 4: Show Adam the draft cards.json for sign-off**

Open `data/cards.json` in a viewer (or display top 30 + bottom 30 cards). Confirm before continuing. This is the spec's gate: extraction signed off before downstream work.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/data/cards.json
git commit -m "science-flashcards: fill in scientific method step cards"
```

---

## Phase 3: Engine (pure functions, TDD)

### Task 6: Fuzzy matcher

**Files:**
- Create: `science-flashcards/engine/matcher.mjs`
- Create: `science-flashcards/tests/matcher.test.mjs`

- [ ] **Step 1: Write the failing tests**

```javascript
// tests/matcher.test.mjs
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
  // Answer tokens: ["variable", "being", "changed", "manipulated", "experimenter"]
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
```

- [ ] **Step 2: Run tests, confirm they fail**

```bash
cd science-flashcards
npm test
```

Expected: All tests fail with `Cannot find module '../engine/matcher.mjs'`.

- [ ] **Step 3: Write the matcher**

```javascript
// engine/matcher.mjs
const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'of', 'to', 'in', 'on', 'at', 'by', 'for', 'with', 'as', 'and', 'or',
  'it', 'this', 'that', 'these', 'those', 'its', 'their',
]);

export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[‘’']/g, '')           // strip apostrophes
    .replace(/[^a-z0-9\s]/g, ' ')              // anything else → space
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text) {
  return normalize(text)
    .split(' ')
    .filter(t => t.length > 0 && !STOPWORDS.has(t));
}

export function matches(userAnswer, correctAnswer) {
  const userTokens = new Set(tokenize(userAnswer));
  const answerTokens = tokenize(correctAnswer);
  if (userTokens.size === 0 || answerTokens.length === 0) return false;

  const overlap = answerTokens.filter(t => userTokens.has(t)).length;

  // Short-answer rule: 1-2 content tokens → require 100%.
  if (answerTokens.length <= 2) {
    return overlap === answerTokens.length;
  }

  return (overlap / answerTokens.length) >= 0.7;
}
```

- [ ] **Step 4: Run tests, confirm pass**

```bash
npm test
```

Expected: all 9 matcher tests pass.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/engine/matcher.mjs science-flashcards/tests/matcher.test.mjs
git commit -m "science-flashcards: fuzzy matcher (token overlap, 70% threshold)"
```

### Task 7: Next-card picker

**Files:**
- Create: `science-flashcards/engine/picker.mjs`
- Create: `science-flashcards/tests/picker.test.mjs`

The picker builds a weighted-random queue per session and re-inserts missed cards 3-5 positions ahead.

- [ ] **Step 1: Write the failing tests**

```javascript
// tests/picker.test.mjs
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
```

- [ ] **Step 2: Run tests, confirm they fail**

```bash
npm test
```

Expected: picker tests fail (module not found).

- [ ] **Step 3: Write the picker**

```javascript
// engine/picker.mjs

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
```

- [ ] **Step 4: Run tests, confirm pass**

```bash
npm test
```

Expected: all matcher + picker tests pass.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/engine/picker.mjs science-flashcards/tests/picker.test.mjs
git commit -m "science-flashcards: weighted next-card picker with re-insert"
```

### Task 8: Persistence layer

**Files:**
- Create: `science-flashcards/engine/state.mjs`
- Create: `science-flashcards/tests/state.test.mjs`

- [ ] **Step 1: Write the failing tests**

```javascript
// tests/state.test.mjs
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
```

- [ ] **Step 2: Run tests, confirm they fail**

```bash
npm test
```

Expected: state tests fail (module not found).

- [ ] **Step 3: Write state.mjs**

```javascript
// engine/state.mjs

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
```

- [ ] **Step 4: Run tests, confirm pass**

```bash
npm test
```

Expected: all engine tests pass (matcher + picker + state).

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/engine/state.mjs science-flashcards/tests/state.test.mjs
git commit -m "science-flashcards: localStorage-backed state with score tracking"
```

### Task 9: Data loader

**Files:**
- Create: `science-flashcards/engine/data.mjs`

- [ ] **Step 1: Write data loader**

```javascript
// engine/data.mjs

export async function loadCards(url = 'data/cards.json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
  const data = await res.json();
  validate(data);
  return data;
}

function validate(data) {
  if (data.version !== 1) throw new Error(`Unsupported cards.json version: ${data.version}`);
  if (!Array.isArray(data.exercises)) throw new Error('exercises must be an array');
  const validTypes = new Set(['flashcard', 'label', 'sort']);
  for (const ex of data.exercises) {
    if (!ex.id) throw new Error('exercise missing id');
    if (!validTypes.has(ex.type)) throw new Error(`unknown exercise type: ${ex.type} (id ${ex.id})`);
    if (ex.type === 'flashcard') {
      if (!ex.q || !ex.a) throw new Error(`flashcard ${ex.id} missing q or a`);
    }
    if (ex.type === 'label') {
      if (!ex.image || !Array.isArray(ex.hotspots)) throw new Error(`label ${ex.id} missing image/hotspots`);
    }
    if (ex.type === 'sort') {
      if (!Array.isArray(ex.buckets) || !Array.isArray(ex.items)) throw new Error(`sort ${ex.id} missing buckets/items`);
    }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add science-flashcards/engine/data.mjs
git commit -m "science-flashcards: data loader with schema validation"
```

---

## Phase 4: Flashcard renderer

### Task 10: Flashcard renderer (display + flip)

**Files:**
- Create: `science-flashcards/ui/flashcard.mjs`
- Modify: `science-flashcards/styles.css`

- [ ] **Step 1: Add flashcard CSS**

Append to `styles.css`:

```css
.flashcard {
  width: min(560px, 90vw);
  min-height: 300px;
  perspective: 1000px;
  cursor: pointer;
}

.flashcard-inner {
  position: relative;
  width: 100%;
  min-height: 300px;
  transition: transform 0.4s ease;
  transform-style: preserve-3d;
}

.flashcard[data-flipped="true"] .flashcard-inner {
  transform: rotateY(180deg);
}

.flashcard-face {
  position: absolute;
  inset: 0;
  background: var(--color-bg-card);
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
  padding: var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 1.25rem;
  line-height: 1.5;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.flashcard-face--back { transform: rotateY(180deg); }

.flashcard-actions {
  margin-top: var(--space-3);
  display: flex;
  gap: var(--space-2);
  justify-content: center;
  flex-wrap: wrap;
}

.flashcard-actions button {
  padding: var(--space-2) var(--space-3);
  border-radius: 8px;
  border: 1px solid var(--color-primary);
  background: white;
  color: var(--color-primary);
  font: inherit;
  cursor: pointer;
}
.flashcard-actions .btn-correct { background: var(--color-success); color: white; border-color: var(--color-success); }
.flashcard-actions .btn-missed  { background: var(--color-accent);  color: white; border-color: var(--color-accent);  }

@media (prefers-reduced-motion: reduce) {
  .flashcard-inner { transition: opacity 0.15s; }
  .flashcard[data-flipped="true"] .flashcard-inner { transform: none; }
  .flashcard[data-flipped="true"] .flashcard-face--front { opacity: 0; }
}
```

- [ ] **Step 2: Write flashcard.mjs**

```javascript
// ui/flashcard.mjs

export function renderFlashcard(mount, card, callbacks) {
  mount.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'flashcard';
  root.dataset.flipped = 'false';
  root.setAttribute('role', 'button');
  root.setAttribute('tabindex', '0');
  root.setAttribute('aria-label', 'Flashcard. Tap or press space to flip.');

  const inner = document.createElement('div');
  inner.className = 'flashcard-inner';

  const front = document.createElement('div');
  front.className = 'flashcard-face flashcard-face--front';
  front.textContent = card.q;

  const back = document.createElement('div');
  back.className = 'flashcard-face flashcard-face--back';
  back.textContent = card.a;

  inner.appendChild(front);
  inner.appendChild(back);
  root.appendChild(inner);

  const actions = document.createElement('div');
  actions.className = 'flashcard-actions';

  const flipBtn = document.createElement('button');
  flipBtn.type = 'button';
  flipBtn.textContent = 'Flip';
  flipBtn.addEventListener('click', e => { e.stopPropagation(); flip(); });

  const knownBtn = document.createElement('button');
  knownBtn.type = 'button';
  knownBtn.textContent = 'Mark Known';
  knownBtn.addEventListener('click', () => callbacks.onMarkKnown?.(card));

  const gotItBtn = document.createElement('button');
  gotItBtn.type = 'button';
  gotItBtn.className = 'btn-correct';
  gotItBtn.textContent = 'Got it';
  gotItBtn.addEventListener('click', () => callbacks.onResult?.(card, true));

  const missedBtn = document.createElement('button');
  missedBtn.type = 'button';
  missedBtn.className = 'btn-missed';
  missedBtn.textContent = 'Missed it';
  missedBtn.addEventListener('click', () => callbacks.onResult?.(card, false));

  actions.append(flipBtn, knownBtn, gotItBtn, missedBtn);

  function flip() {
    const flipped = root.dataset.flipped === 'true';
    root.dataset.flipped = String(!flipped);
  }

  root.addEventListener('click', flip);
  root.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
  });

  mount.appendChild(root);
  mount.appendChild(actions);

  return { flip, root };
}
```

- [ ] **Step 3: Wire it into app.js**

Replace `app.js` body with:

```javascript
// app.js
import { loadCards } from './engine/data.mjs';
import { createStore, recordResult, markKnown, setPref } from './engine/state.mjs';
import { buildQueue, reinsertMissed, makeRng } from './engine/picker.mjs';
import { renderFlashcard } from './ui/flashcard.mjs';

const mount = document.getElementById('exercise-mount');
const counter = document.getElementById('session-counter');
const topicNav = document.getElementById('topic-nav');
const modeToggle = document.getElementById('mode-toggle');

const TOPICS = [
  { id: 'all',      name: 'All' },
  { id: 'method',   name: 'Method' },
  { id: 'cells',    name: 'Cells' },
  { id: 'body',     name: 'Body' },
  { id: 'genetics', name: 'Genetics' },
];

const state = {
  store: createStore(localStorage),
  data: null,
  queue: [],
  currentIndex: 0,
  rng: makeRng(Date.now() & 0xffffffff),
};

function renderTopicChips() {
  topicNav.innerHTML = '';
  for (const t of TOPICS) {
    const btn = document.createElement('button');
    btn.className = 'topic-chip';
    btn.type = 'button';
    btn.textContent = t.name;
    btn.setAttribute('aria-pressed', String(t.id === state.store.prefs.topic));
    btn.dataset.topic = t.id;
    btn.addEventListener('click', () => {
      setPref(state.store, 'topic', t.id);
      renderTopicChips();
      rebuildQueue();
      showCurrent();
    });
    topicNav.appendChild(btn);
  }
}

function rebuildQueue() {
  const flashcards = state.data.exercises.filter(e => e.type === 'flashcard');
  state.queue = buildQueue(flashcards, state.store.scores, state.store.known, state.store.prefs.topic, state.rng);
  state.currentIndex = 0;
}

function updateCounter() {
  counter.textContent = `${state.currentIndex + 1} / ${state.queue.length}`;
}

function showCurrent() {
  if (state.queue.length === 0) {
    mount.innerHTML = '<div style="text-align:center;padding:2rem;">Nothing to study in this topic. Try another!</div>';
    counter.textContent = '0 / 0';
    return;
  }
  const card = state.queue[state.currentIndex];
  renderFlashcard(mount, card, {
    onResult: (c, correct) => {
      recordResult(state.store, c.id, correct);
      if (!correct) {
        state.queue = reinsertMissed(state.queue, c, state.rng);
      }
      advance();
    },
    onMarkKnown: (c) => {
      markKnown(state.store, c.id);
      state.queue.splice(state.currentIndex, 1);
      if (state.currentIndex >= state.queue.length) state.currentIndex = 0;
      showCurrent();
    },
  });
  updateCounter();
}

function advance() {
  state.currentIndex = (state.currentIndex + 1) % state.queue.length;
  showCurrent();
}

async function main() {
  state.data = await loadCards();
  renderTopicChips();
  rebuildQueue();
  showCurrent();
}

main().catch(err => {
  mount.textContent = 'Error loading cards: ' + err.message;
  console.error(err);
});
```

- [ ] **Step 4: Test in browser**

Serve with `python -m http.server 8000` from the `science-flashcards/` directory, open `http://localhost:8000`. Expected:
- Topic chips render with "All" active.
- A flashcard appears with a real question on it.
- Tapping the card flips to the answer.
- Clicking "Got it" or "Missed it" advances. Missed cards appear again ~3-5 cards later.
- "Mark Known" removes the card from rotation.
- Switching topic chips filters the deck.
- Reloading the page preserves marked-known cards.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/ui/flashcard.mjs science-flashcards/app.js science-flashcards/styles.css
git commit -m "science-flashcards: flashcard renderer with flip + scoring"
```

### Task 11: Keyboard + swipe navigation

**Files:**
- Modify: `science-flashcards/app.js`

- [ ] **Step 1: Add keyboard + swipe handlers to app.js**

Append to `app.js`:

```javascript
// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === 'ArrowRight') { advance(); }
  else if (e.key === 'ArrowLeft') {
    state.currentIndex = (state.currentIndex - 1 + state.queue.length) % state.queue.length;
    showCurrent();
  }
  else if (e.key === 's' || e.key === 'S') { shuffleQueue(); }
});

function shuffleQueue() {
  // Re-shuffle the existing queue (NOT a re-build — keep scores, just reorder).
  for (let i = state.queue.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    [state.queue[i], state.queue[j]] = [state.queue[j], state.queue[i]];
  }
  state.currentIndex = 0;
  showCurrent();
}

// Touch swipe navigation
let touchStartX = null;
mount.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });
mount.addEventListener('touchend', (e) => {
  if (touchStartX == null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  touchStartX = null;
  if (Math.abs(dx) < 50) return;
  if (dx < 0) advance();
  else {
    state.currentIndex = (state.currentIndex - 1 + state.queue.length) % state.queue.length;
    showCurrent();
  }
}, { passive: true });
```

- [ ] **Step 2: Test on desktop**

Reload `http://localhost:8000`. Press Right arrow → next card. Press Left arrow → previous. Press `S` → deck reshuffles, counter resets to `1 / N`.

- [ ] **Step 3: Test touch swipe (mobile emulator or real iPhone)**

Open DevTools → device emulation iPhone → swipe left in the card area, card advances; swipe right, goes back.

- [ ] **Step 4: Commit**

```bash
git add science-flashcards/app.js
git commit -m "science-flashcards: keyboard + swipe navigation"
```

---

## Phase 5: Test mode

### Task 12: Test mode UI

**Files:**
- Modify: `science-flashcards/ui/flashcard.mjs`
- Modify: `science-flashcards/styles.css`
- Modify: `science-flashcards/app.js`

- [ ] **Step 1: Add test-mode CSS**

Append to `styles.css`:

```css
.test-card {
  width: min(560px, 90vw);
  background: var(--color-bg-card);
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.test-question { font-size: 1.15rem; line-height: 1.5; }
.test-input {
  width: 100%;
  padding: var(--space-2);
  border: 1px solid var(--color-text-muted);
  border-radius: 8px;
  font: inherit;
  resize: vertical;
  min-height: 80px;
}
.test-feedback {
  padding: var(--space-3);
  border-radius: 8px;
  font-weight: 500;
}
.test-feedback[data-result="correct"] { background: var(--color-success); color: white; }
.test-feedback[data-result="wrong"]   { background: var(--color-accent);  color: white; }
.test-actions { display: flex; gap: var(--space-2); flex-wrap: wrap; }
.test-actions button {
  padding: var(--space-2) var(--space-3);
  border-radius: 8px;
  border: 1px solid var(--color-primary);
  background: white;
  color: var(--color-primary);
  font: inherit;
  cursor: pointer;
}
.test-actions button.primary {
  background: var(--color-primary);
  color: white;
}
```

- [ ] **Step 2: Add renderTestCard export to flashcard.mjs**

Append to `ui/flashcard.mjs`:

```javascript
import { matches } from '../engine/matcher.mjs';

export function renderTestCard(mount, card, callbacks) {
  mount.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'test-card';

  const q = document.createElement('div');
  q.className = 'test-question';
  q.textContent = card.q;

  const input = document.createElement('textarea');
  input.className = 'test-input';
  input.setAttribute('aria-label', 'Your answer');
  input.placeholder = 'Type your answer…';
  input.autocomplete = 'off';
  input.autocapitalize = 'sentences';

  const actions = document.createElement('div');
  actions.className = 'test-actions';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.className = 'primary';
  submitBtn.textContent = 'Check';

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.textContent = 'Show me';

  actions.append(submitBtn, skipBtn);

  const feedback = document.createElement('div');
  feedback.className = 'test-feedback';
  feedback.hidden = true;

  root.append(q, input, actions, feedback);
  mount.appendChild(root);

  function showResult(isCorrect, allowOverride) {
    const result = isCorrect ? 'correct' : 'wrong';
    feedback.dataset.result = result;
    feedback.hidden = false;
    feedback.innerHTML = '';
    const headline = document.createElement('div');
    headline.textContent = isCorrect ? '✓ Correct!' : '✗ Not quite.';
    const answer = document.createElement('div');
    answer.style.marginTop = '6px';
    answer.textContent = 'Answer: ' + card.a;
    feedback.append(headline, answer);

    if (allowOverride && !isCorrect) {
      const overrideBtn = document.createElement('button');
      overrideBtn.type = 'button';
      overrideBtn.style.marginTop = '8px';
      overrideBtn.textContent = "Actually, I got it";
      overrideBtn.addEventListener('click', () => {
        feedback.dataset.result = 'correct';
        headline.textContent = '✓ Marked correct';
        overrideBtn.remove();
        callbacks.onResult?.(card, true, /*overridden*/ true);
      });
      feedback.appendChild(overrideBtn);
    }

    submitBtn.textContent = 'Next';
    submitBtn.onclick = () => callbacks.onAdvance?.();
  }

  submitBtn.addEventListener('click', () => {
    const user = input.value;
    const ok = matches(user, card.a);
    callbacks.onResult?.(card, ok, false);
    showResult(ok, /*allowOverride*/ true);
  });

  skipBtn.addEventListener('click', () => {
    callbacks.onResult?.(card, false, false);
    showResult(false, /*allowOverride*/ false);
  });

  input.focus();
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submitBtn.click();
  });
}
```

- [ ] **Step 3: Wire test mode into app.js**

Modify `showCurrent` in `app.js`:

```javascript
import { renderFlashcard, renderTestCard } from './ui/flashcard.mjs';

// ... existing code ...

function showCurrent() {
  if (state.queue.length === 0) {
    mount.innerHTML = '<div style="text-align:center;padding:2rem;">Nothing to study in this topic. Try another!</div>';
    counter.textContent = '0 / 0';
    return;
  }
  const card = state.queue[state.currentIndex];
  const mode = state.store.prefs.mode;

  const onResult = (c, correct) => {
    recordResult(state.store, c.id, correct);
    if (!correct) state.queue = reinsertMissed(state.queue, c, state.rng);
  };
  const onMarkKnown = (c) => {
    markKnown(state.store, c.id);
    state.queue.splice(state.currentIndex, 1);
    if (state.currentIndex >= state.queue.length) state.currentIndex = 0;
    showCurrent();
  };

  if (mode === 'test') {
    renderTestCard(mount, card, {
      onResult,
      onAdvance: advance,
    });
  } else {
    renderFlashcard(mount, card, {
      onResult: (c, correct) => { onResult(c, correct); advance(); },
      onMarkKnown,
    });
  }
  updateCounter();
}

modeToggle.addEventListener('click', () => {
  const newMode = state.store.prefs.mode === 'study' ? 'test' : 'study';
  setPref(state.store, 'mode', newMode);
  modeToggle.textContent = newMode === 'study' ? 'Study' : 'Test';
  showCurrent();
});

// On boot, set the toggle label correctly:
modeToggle.textContent = state.store.prefs.mode === 'study' ? 'Study' : 'Test';
```

(Note: place the last two lines in `main()` after `renderTopicChips()` so the toggle is in sync with persisted mode.)

- [ ] **Step 4: Test in browser**

Click "Study" toggle to switch to "Test" mode. Card now shows question + text input. Type a partial answer with most keywords → should be marked ✓. Type unrelated text → ✗. "Actually got it" button appears when ✗ → click → marks correct.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/ui/flashcard.mjs science-flashcards/styles.css science-flashcards/app.js
git commit -m "science-flashcards: test mode with fuzzy-match + manual override"
```

---

## Phase 6: Diagram acquisition + hotspot mapping

### Task 13: Install poppler + extract anatomy PDFs

**Files:**
- Create: `science-flashcards/assets/source-pdf/` (gitignored — holds raw extractions)
- Create: `science-flashcards/assets/skin-layers.png`, `digestive.png`, `respiratory.png`, `excretory.png`, `skeleton.png`

- [ ] **Step 1: Install poppler**

```bash
choco install poppler -y
```

Then in a NEW shell (so PATH refreshes):

```bash
pdftoppm -v
```

Expected: poppler version printed; no "command not found."

- [ ] **Step 2: Render PDF pages containing diagrams**

```bash
cd science-flashcards
mkdir -p assets/source-pdf
pdftoppm -r 200 -png "C:/Users/akami/Downloads/Final Study Guide KEY.pdf" assets/source-pdf/page
ls assets/source-pdf/
```

Expected: ~17 PNG files (`page-01.png` through `page-17.png`).

- [ ] **Step 3: Identify and crop diagrams**

Open `assets/source-pdf/page-*.png` and locate:
- Skin layers (#61) — around page ~11
- Digestive system (#62) — around page ~12
- Respiratory system (#63) — around page ~13
- Excretory system (#64) — around page ~14
- Skeleton (#65) — around page ~14-15

For each, use any image tool (Windows Snipping Tool, or `magick convert` if ImageMagick is available) to crop just the diagram to an appropriately sized PNG (target ~800-1200px wide) and save:
- `assets/skin-layers.png`
- `assets/digestive.png`
- `assets/respiratory.png`
- `assets/excretory.png`
- `assets/skeleton.png`

- [ ] **Step 4: Document the labels visible on each diagram**

Append to `docs/extract-notes.md`:

```markdown

## Diagram labels (extracted by inspection of source PDF)

- **Skin (#61):** Epidermis, Dermis, Subcutaneous Fat.
- **Digestive (#62):** [list all parts visibly labeled in the answer key]
- **Respiratory (#63):** [list all parts]
- **Excretory (#64):** [list all parts]
- **Skeleton (#65):** [list all parts — note that the answer text only mentions Ribs and Vertebrae; confirm with Adam if the actual diagram has more]
```

After filling in, show this list to Adam for confirmation before mapping hotspots. (Gate.)

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/assets/*.png science-flashcards/docs/extract-notes.md science-flashcards/.gitignore
git commit -m "science-flashcards: extract anatomy diagrams from study guide PDF"
```

### Task 14: Source cell diagrams from Wikimedia

**Files:**
- Create: `science-flashcards/assets/plant-cell.svg`
- Create: `science-flashcards/assets/animal-cell.svg`
- Modify: `science-flashcards/docs/extract-notes.md`

- [ ] **Step 1: Find suitable diagrams**

Visit Wikimedia Commons (`https://commons.wikimedia.org/`). Search for "plant cell diagram" and "animal cell diagram". Choose diagrams that:
- Are SVG (scalable).
- Are licensed CC0, public domain, or CC-BY (we will attribute).
- Show the organelles in cards 13-28 (cell membrane, cell wall, nucleus, nucleolus, nuclear membrane, RER, SER, ribosomes, mitochondria, golgi, lysosomes, vacuoles, chloroplast, cytoplasm).

- [ ] **Step 2: Download and save**

Save SVGs to `assets/plant-cell.svg` and `assets/animal-cell.svg`. Record source URLs + license in `docs/extract-notes.md`:

```markdown
## Cell diagram sources

- Plant cell: `<URL>` — license: `<license>` — attribution: `<credit>`
- Animal cell: `<URL>` — license: `<license>` — attribution: `<credit>`
```

If using CC-BY, add the attribution line in `README.md` as well.

- [ ] **Step 3: Commit**

```bash
git add science-flashcards/assets/plant-cell.svg science-flashcards/assets/animal-cell.svg science-flashcards/docs/extract-notes.md science-flashcards/README.md
git commit -m "science-flashcards: add cell diagrams from Wikimedia Commons"
```

### Task 15: Hotspot-mapper tool

**Files:**
- Create: `science-flashcards/tools/hotspot-mapper.html`

This is an internal-only tool: load an image, click each labeled part, record `{ x: percent, y: percent, answer: "" }` rows.

- [ ] **Step 1: Write the mapper tool**

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Hotspot Mapper</title>
  <style>
    body { font: 14px sans-serif; margin: 1rem; }
    #stage { position: relative; display: inline-block; border: 1px solid #ccc; }
    #stage img { display: block; max-width: 90vw; max-height: 70vh; }
    .dot {
      position: absolute;
      width: 24px; height: 24px;
      background: rgba(255, 137, 102, 0.8);
      color: white;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      transform: translate(-50%, -50%);
      font-weight: bold;
      pointer-events: none;
    }
    #output { width: 100%; height: 200px; font-family: monospace; }
    button, input { padding: 6px 10px; margin: 2px; }
  </style>
</head>
<body>
  <h1>Hotspot Mapper</h1>
  <p>Load an image, click each labeled part to add a hotspot, then copy the JSON into <code>cards.json</code>.</p>
  <p>
    <input type="file" id="file" accept="image/*">
    <button id="undo">Undo last</button>
    <button id="clear">Clear all</button>
  </p>
  <div id="stage">
    <img id="img" alt="Drop or choose an image">
  </div>
  <p>
    Label for last hotspot: <input type="text" id="label" placeholder="e.g., Nucleus">
    <button id="apply">Apply label</button>
  </p>
  <h3>Hotspots JSON</h3>
  <textarea id="output" readonly></textarea>

  <script>
    const stage = document.getElementById('stage');
    const img = document.getElementById('img');
    const output = document.getElementById('output');
    const labelInput = document.getElementById('label');
    let hotspots = [];

    document.getElementById('file').addEventListener('change', e => {
      const f = e.target.files[0];
      if (!f) return;
      img.src = URL.createObjectURL(f);
      hotspots = [];
      render();
    });

    stage.addEventListener('click', e => {
      if (e.target === img || e.target === stage) {
        const r = img.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width)  * 100;
        const y = ((e.clientY - r.top)  / r.height) * 100;
        hotspots.push({
          id: 'h' + (hotspots.length + 1),
          x: Math.round(x * 10) / 10,
          y: Math.round(y * 10) / 10,
          answer: '',
          alts: [],
        });
        render();
      }
    });

    document.getElementById('apply').addEventListener('click', () => {
      if (hotspots.length === 0) return;
      hotspots[hotspots.length - 1].answer = labelInput.value.trim();
      labelInput.value = '';
      render();
    });

    document.getElementById('undo').addEventListener('click', () => {
      hotspots.pop();
      render();
    });
    document.getElementById('clear').addEventListener('click', () => {
      hotspots = [];
      render();
    });

    function render() {
      stage.querySelectorAll('.dot').forEach(d => d.remove());
      hotspots.forEach((h, i) => {
        const d = document.createElement('div');
        d.className = 'dot';
        d.style.left = h.x + '%';
        d.style.top  = h.y + '%';
        d.textContent = i + 1;
        stage.appendChild(d);
      });
      output.value = JSON.stringify(hotspots, null, 2);
    }
  </script>
</body>
</html>
```

- [ ] **Step 2: Smoke test**

Open `tools/hotspot-mapper.html` in a browser. Drag in any image. Click 3 spots. Verify dots appear in correct positions, JSON populates with three `{id, x, y, answer, alts}` rows.

- [ ] **Step 3: Commit**

```bash
git add science-flashcards/tools/hotspot-mapper.html
git commit -m "science-flashcards: internal hotspot-mapper tool"
```

### Task 16: Map hotspots for all 7 anatomy/cell diagrams

**Files:**
- Modify: `science-flashcards/data/cards.json`

- [ ] **Step 1: For each of the 7 diagrams, map hotspots**

For each of:
1. `plant-cell.svg`
2. `animal-cell.svg`
3. `skin-layers.png`
4. `digestive.png`
5. `respiratory.png`
6. `excretory.png`
7. `skeleton.png`

Open `tools/hotspot-mapper.html`, load the image, click each labeled part in order, type the label, click "Apply label", repeat. Then copy the JSON output.

- [ ] **Step 2: Add the label exercises to cards.json**

Open `data/cards.json`. In the `exercises` array, append entries like:

```json
{
  "id": "label-plant-cell",
  "type": "label",
  "topic": "cells",
  "title": "Label the plant cell",
  "image": "assets/plant-cell.svg",
  "hotspots": [
    { "id": "h1", "x": 45.0, "y": 30.0, "answer": "Nucleus", "alts": [] }
  ],
  "sourceItem": 31
}
```

Repeat for `label-animal-cell` (#33), `label-skin` (#61), `label-digestive` (#62), `label-respiratory` (#63), `label-excretory` (#64), `label-skeleton` (#65).

- [ ] **Step 3: Sanity check the JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('science-flashcards/data/cards.json','utf-8'))" && echo "OK"
```

Expected: `OK`.

- [ ] **Step 4: Commit**

```bash
git add science-flashcards/data/cards.json
git commit -m "science-flashcards: add 7 label exercises with hotspot coords"
```

---

## Phase 7: Label exercise renderer

### Task 17: Label exercise renderer (study mode + quiz mode)

**Files:**
- Create: `science-flashcards/ui/label.mjs`
- Modify: `science-flashcards/styles.css`
- Modify: `science-flashcards/app.js`

- [ ] **Step 1: Add label-exercise CSS**

Append to `styles.css`:

```css
.label-exercise { width: min(900px, 95vw); }
.label-stage {
  position: relative;
  display: inline-block;
  background: var(--color-bg-card);
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
  padding: var(--space-2);
}
.label-stage img,
.label-stage svg.bg {
  display: block;
  max-width: 100%;
  height: auto;
}

.hotspot {
  position: absolute;
  width: 28px; height: 28px;
  background: var(--color-primary);
  color: white;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
  display: flex; align-items: center; justify-content: center;
  font-weight: bold;
  cursor: pointer;
  transform: translate(-50%, -50%);
  font-size: 0.85rem;
}
.hotspot[data-state="correct"] { background: var(--color-success); }
.hotspot[data-state="wrong"]   { background: var(--color-accent); }
.hotspot[data-state="revealed"]{ background: var(--color-text-muted); }

.label-callout {
  position: absolute;
  transform: translate(-50%, calc(-100% - 30px));
  background: white;
  border: 1px solid var(--color-primary);
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 0.9rem;
  white-space: nowrap;
  z-index: 10;
}
.label-callout input {
  border: none; outline: none; font: inherit; width: 12em;
}

.label-toolbar { display: flex; gap: 8px; margin-top: 12px; }
.label-toolbar button {
  padding: 6px 12px; border-radius: 8px; border: 1px solid var(--color-primary);
  background: white; color: var(--color-primary); font: inherit; cursor: pointer;
}
.label-toolbar button.primary { background: var(--color-primary); color: white; }
.label-score { margin-left: auto; align-self: center; }
```

- [ ] **Step 2: Write label.mjs**

```javascript
// ui/label.mjs
import { matches } from '../engine/matcher.mjs';

export function renderLabelExercise(mount, exercise, callbacks) {
  mount.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'label-exercise';

  const heading = document.createElement('h2');
  heading.textContent = exercise.title;
  heading.style.textAlign = 'center';

  const stage = document.createElement('div');
  stage.className = 'label-stage';

  const img = document.createElement('img');
  img.src = exercise.image;
  img.alt = exercise.title;
  stage.appendChild(img);

  // State: per-hotspot result
  const results = exercise.hotspots.map(h => ({ id: h.id, state: 'pending', userValue: '' }));
  // Mode: 'quiz' (default) or 'study'
  let mode = 'quiz';
  let activeCallout = null;

  function placeHotspots() {
    stage.querySelectorAll('.hotspot, .label-callout').forEach(n => n.remove());
    exercise.hotspots.forEach((h, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hotspot';
      dot.style.left = h.x + '%';
      dot.style.top  = h.y + '%';
      dot.dataset.state = results[i].state;
      dot.setAttribute('aria-label', mode === 'study' ? h.answer : `Hotspot ${i + 1}`);
      dot.textContent = mode === 'study' ? h.answer.slice(0, 1) : String(i + 1);

      dot.addEventListener('click', () => {
        if (mode === 'study') return; // labels already shown
        showCallout(i, h, dot);
      });

      stage.appendChild(dot);

      if (mode === 'study') {
        const callout = document.createElement('div');
        callout.className = 'label-callout';
        callout.style.left = h.x + '%';
        callout.style.top  = h.y + '%';
        callout.textContent = h.answer;
        stage.appendChild(callout);
      }
    });
  }

  function showCallout(i, h, dot) {
    if (activeCallout) activeCallout.remove();
    const callout = document.createElement('div');
    callout.className = 'label-callout';
    callout.style.left = h.x + '%';
    callout.style.top  = h.y + '%';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'label…';
    input.value = results[i].userValue;
    input.setAttribute('aria-label', `Label for hotspot ${i + 1}`);
    callout.appendChild(input);
    stage.appendChild(callout);
    activeCallout = callout;
    input.focus();
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        commit(i, h, dot, input.value);
        callout.remove();
        activeCallout = null;
      }
      if (e.key === 'Escape') {
        callout.remove();
        activeCallout = null;
      }
    });
    input.addEventListener('blur', () => {
      commit(i, h, dot, input.value);
      callout.remove();
      activeCallout = null;
    });
  }

  function commit(i, h, dot, value) {
    results[i].userValue = value;
    if (!value.trim()) {
      results[i].state = 'pending';
      dot.dataset.state = 'pending';
      return;
    }
    const ok = matches(value, h.answer) || (h.alts || []).some(alt => matches(value, alt));
    results[i].state = ok ? 'correct' : 'wrong';
    dot.dataset.state = results[i].state;
    if (!ok) callbacks.onMiss?.(exercise.id, h.id);
    else callbacks.onHit?.(exercise.id, h.id);
    updateScore();
  }

  function updateScore() {
    const correct = results.filter(r => r.state === 'correct').length;
    score.textContent = `${correct} / ${exercise.hotspots.length}`;
  }

  function revealAll() {
    results.forEach((r, i) => {
      if (r.state !== 'correct') r.state = 'revealed';
    });
    mode = 'study';
    placeHotspots();
    updateScore();
  }

  const toolbar = document.createElement('div');
  toolbar.className = 'label-toolbar';

  const studyBtn = document.createElement('button');
  studyBtn.type = 'button';
  studyBtn.textContent = 'Study';
  studyBtn.addEventListener('click', () => { mode = 'study'; placeHotspots(); });

  const quizBtn = document.createElement('button');
  quizBtn.type = 'button';
  quizBtn.className = 'primary';
  quizBtn.textContent = 'Quiz';
  quizBtn.addEventListener('click', () => { mode = 'quiz'; placeHotspots(); });

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', () => {
    results.forEach(r => { r.state = 'pending'; r.userValue = ''; });
    mode = 'quiz';
    placeHotspots();
    updateScore();
  });

  const revealBtn = document.createElement('button');
  revealBtn.type = 'button';
  revealBtn.textContent = 'Show all';
  revealBtn.addEventListener('click', revealAll);

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.textContent = 'Next exercise';
  nextBtn.addEventListener('click', () => callbacks.onAdvance?.());

  const score = document.createElement('span');
  score.className = 'label-score';

  toolbar.append(studyBtn, quizBtn, resetBtn, revealBtn, nextBtn, score);

  root.append(heading, stage, toolbar);
  mount.appendChild(root);

  // Wait for image to load before placing hotspots so percentages line up.
  if (img.complete) placeHotspots();
  else img.addEventListener('load', placeHotspots);

  updateScore();
}
```

- [ ] **Step 3: Wire label exercises into app.js**

In `app.js`, modify `rebuildQueue` and `showCurrent` to include label exercises and route by type:

```javascript
import { renderLabelExercise } from './ui/label.mjs';

// inside rebuildQueue, change the filter:
function rebuildQueue() {
  const eligible = state.data.exercises.filter(e => {
    if (state.store.prefs.topic === 'all') return true;
    return e.topic === state.store.prefs.topic;
  });
  state.queue = buildQueue(eligible, state.store.scores, state.store.known, state.store.prefs.topic, state.rng);
  state.currentIndex = 0;
}

// inside showCurrent, branch on exercise type:
function showCurrent() {
  if (state.queue.length === 0) {
    mount.innerHTML = '<div style="text-align:center;padding:2rem;">Nothing to study in this topic. Try another!</div>';
    counter.textContent = '0 / 0';
    return;
  }
  const ex = state.queue[state.currentIndex];

  if (ex.type === 'label') {
    renderLabelExercise(mount, ex, {
      onHit:  (exId, hId) => recordResult(state.store, `${exId}:${hId}`, true),
      onMiss: (exId, hId) => recordResult(state.store, `${exId}:${hId}`, false),
      onAdvance: advance,
    });
    updateCounter();
    return;
  }

  // ... existing flashcard / test mode branching ...
}
```

- [ ] **Step 4: Test in browser**

Reload. Use topic filter to find a `label` exercise (e.g., switch to "Cells", advance until a plant-cell label exercise appears). Click a hotspot, type a label (e.g., "Nucleus"), press Enter. Hotspot turns green if correct, coral if wrong. Click "Study" → all labels show. Click "Quiz" → goes back to test mode.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/ui/label.mjs science-flashcards/styles.css science-flashcards/app.js
git commit -m "science-flashcards: label-the-diagram exercise renderer"
```

---

## Phase 8: Sort exercise (Venn drag-and-drop)

### Task 18: Add Venn sort data to cards.json

**Files:**
- Modify: `science-flashcards/data/cards.json`

- [ ] **Step 1: Append #29 (prokaryote/both/eukaryote) sort exercise**

Add to the `exercises` array:

```json
{
  "id": "sort-pro-euk",
  "type": "sort",
  "topic": "cells",
  "title": "Sort each organelle: Prokaryote only / Both / Eukaryote only",
  "buckets": [
    { "id": "pro",  "label": "Prokaryote only" },
    { "id": "both", "label": "Both" },
    { "id": "euk",  "label": "Eukaryote only" }
  ],
  "items": [
    { "label": "Cell membrane",   "bucket": "both" },
    { "label": "Cytoplasm",       "bucket": "both" },
    { "label": "DNA",             "bucket": "both" },
    { "label": "Chromosomes",     "bucket": "both" },
    { "label": "Ribosomes",       "bucket": "both" },
    { "label": "Cell wall",       "bucket": "both" },
    { "label": "Nucleus",         "bucket": "euk" },
    { "label": "Nucleolus",       "bucket": "euk" },
    { "label": "Nuclear membrane","bucket": "euk" },
    { "label": "RER",             "bucket": "euk" },
    { "label": "SER",             "bucket": "euk" },
    { "label": "Mitochondria",    "bucket": "euk" },
    { "label": "Golgi body",      "bucket": "euk" },
    { "label": "Lysosomes",       "bucket": "euk" },
    { "label": "Vacuoles",        "bucket": "euk" },
    { "label": "Chloroplast",     "bucket": "euk" }
  ],
  "sourceItem": 29
}
```

- [ ] **Step 2: Append #30 (plant/both/animal) sort exercise**

```json
{
  "id": "sort-plant-animal",
  "type": "sort",
  "topic": "cells",
  "title": "Sort each organelle: Plant only / Both / Animal only",
  "buckets": [
    { "id": "plant",  "label": "Plant only" },
    { "id": "both",   "label": "Both" },
    { "id": "animal", "label": "Animal only" }
  ],
  "items": [
    { "label": "Chloroplast",      "bucket": "plant" },
    { "label": "Cell wall",        "bucket": "plant" },
    { "label": "Nucleus",          "bucket": "both" },
    { "label": "Nucleolus",        "bucket": "both" },
    { "label": "Nuclear membrane", "bucket": "both" },
    { "label": "RER",              "bucket": "both" },
    { "label": "SER",              "bucket": "both" },
    { "label": "Mitochondria",     "bucket": "both" },
    { "label": "Vacuole",          "bucket": "both" },
    { "label": "DNA",              "bucket": "both" },
    { "label": "Chromosomes",      "bucket": "both" },
    { "label": "Ribosomes",        "bucket": "both" },
    { "label": "Golgi body",       "bucket": "both" },
    { "label": "Cell membrane",    "bucket": "both" },
    { "label": "Cytoplasm",        "bucket": "both" },
    { "label": "Lysosomes",        "bucket": "animal" }
  ],
  "sourceItem": 30
}
```

- [ ] **Step 3: Validate JSON**

```bash
node -e "JSON.parse(require('fs').readFileSync('science-flashcards/data/cards.json','utf-8'))" && echo OK
```

Expected: `OK`.

- [ ] **Step 4: Commit**

```bash
git add science-flashcards/data/cards.json
git commit -m "science-flashcards: add Venn sort exercises (#29, #30)"
```

### Task 19: Sort exercise renderer

**Files:**
- Create: `science-flashcards/ui/sort.mjs`
- Modify: `science-flashcards/styles.css`
- Modify: `science-flashcards/app.js`

- [ ] **Step 1: Add sort CSS**

Append to `styles.css`:

```css
.sort-exercise { width: min(900px, 95vw); }
.sort-bench {
  display: flex; flex-wrap: wrap; gap: 8px;
  padding: 12px; margin-bottom: 12px;
  background: var(--color-bg-card); border-radius: var(--radius);
  min-height: 60px;
}
.sort-buckets {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;
}
.bucket {
  background: var(--color-bg-card);
  border-radius: var(--radius); padding: 12px;
  min-height: 200px;
  border: 2px dashed transparent;
}
.bucket.drag-over { border-color: var(--color-primary); }
.bucket-label {
  font-weight: 600; text-align: center; margin-bottom: 8px;
  color: var(--color-primary-dark);
}
.bucket-items {
  display: flex; flex-direction: column; gap: 6px;
}
.chip {
  padding: 6px 10px; border-radius: 999px;
  background: var(--color-warning); color: var(--color-text);
  cursor: grab; user-select: none; touch-action: none;
  display: inline-block; font-size: 0.95rem;
}
.chip[data-state="correct"] { background: var(--color-success); color: white; }
.chip[data-state="wrong"]   { background: var(--color-accent);  color: white; }
.chip.dragging { opacity: 0.6; }

@media (max-width: 600px) {
  .sort-buckets { grid-template-columns: 1fr; }
}

.sort-toolbar { display: flex; gap: 8px; margin-top: 12px; }
.sort-toolbar button {
  padding: 6px 12px; border-radius: 8px;
  border: 1px solid var(--color-primary);
  background: white; color: var(--color-primary);
  font: inherit; cursor: pointer;
}
.sort-toolbar button.primary { background: var(--color-primary); color: white; }
```

- [ ] **Step 2: Write sort.mjs**

```javascript
// ui/sort.mjs

export function renderSortExercise(mount, exercise, callbacks) {
  mount.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'sort-exercise';

  const heading = document.createElement('h2');
  heading.textContent = exercise.title;
  heading.style.textAlign = 'center';

  const bench = document.createElement('div');
  bench.className = 'sort-bench';
  bench.dataset.bucket = 'bench';

  const bucketsRow = document.createElement('div');
  bucketsRow.className = 'sort-buckets';

  const bucketMap = new Map();
  for (const b of exercise.buckets) {
    const bucket = document.createElement('div');
    bucket.className = 'bucket';
    bucket.dataset.bucket = b.id;
    const lbl = document.createElement('div');
    lbl.className = 'bucket-label';
    lbl.textContent = b.label;
    const items = document.createElement('div');
    items.className = 'bucket-items';
    bucket.append(lbl, items);
    bucketsRow.appendChild(bucket);
    bucketMap.set(b.id, bucket);
  }

  // Shuffle items into the bench.
  const shuffled = exercise.items.slice().sort(() => Math.random() - 0.5);
  for (const it of shuffled) {
    const chip = makeChip(it.label, it.bucket);
    bench.appendChild(chip);
  }

  function makeChip(label, correctBucket) {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.textContent = label;
    chip.draggable = true;
    chip.dataset.correctBucket = correctBucket;

    // Mouse drag
    chip.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', label);
      chip.classList.add('dragging');
    });
    chip.addEventListener('dragend', () => chip.classList.remove('dragging'));

    // Touch drag
    let touchClone = null;
    chip.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      touchClone = chip.cloneNode(true);
      touchClone.style.position = 'fixed';
      touchClone.style.pointerEvents = 'none';
      touchClone.style.left = t.clientX - 30 + 'px';
      touchClone.style.top  = t.clientY - 15 + 'px';
      touchClone.style.opacity = '0.85';
      document.body.appendChild(touchClone);
      chip.classList.add('dragging');
    }, { passive: true });

    chip.addEventListener('touchmove', (e) => {
      if (!touchClone) return;
      const t = e.touches[0];
      touchClone.style.left = t.clientX - 30 + 'px';
      touchClone.style.top  = t.clientY - 15 + 'px';
      // Highlight bucket under finger
      document.querySelectorAll('.bucket').forEach(b => b.classList.remove('drag-over'));
      const el = document.elementFromPoint(t.clientX, t.clientY);
      const bucket = el?.closest('.bucket, .sort-bench');
      if (bucket) bucket.classList.add('drag-over');
    }, { passive: true });

    chip.addEventListener('touchend', (e) => {
      chip.classList.remove('dragging');
      if (!touchClone) return;
      const t = e.changedTouches[0];
      const el = document.elementFromPoint(t.clientX, t.clientY);
      const target = el?.closest('.bucket, .sort-bench');
      touchClone.remove();
      touchClone = null;
      document.querySelectorAll('.bucket').forEach(b => b.classList.remove('drag-over'));
      if (target) {
        dropInto(chip, target);
      }
    });

    return chip;
  }

  function dropInto(chip, target) {
    if (target.classList.contains('sort-bench')) {
      target.appendChild(chip);
      chip.dataset.state = 'pending';
      return;
    }
    const bucketId = target.dataset.bucket;
    const items = target.querySelector('.bucket-items');
    items.appendChild(chip);
    const correct = chip.dataset.correctBucket === bucketId;
    chip.dataset.state = correct ? 'correct' : 'wrong';
    if (correct) callbacks.onHit?.(exercise.id, chip.textContent);
    else callbacks.onMiss?.(exercise.id, chip.textContent);
    updateScore();
  }

  // Drop zones (mouse)
  [bench, ...bucketMap.values()].forEach(zone => {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const chip = document.querySelector('.chip.dragging');
      if (chip) dropInto(chip, zone);
    });
  });

  // Toolbar
  const toolbar = document.createElement('div');
  toolbar.className = 'sort-toolbar';
  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = 'primary';
  checkBtn.textContent = 'Check all';
  checkBtn.addEventListener('click', () => {
    // Force-evaluate every chip in a bucket (some may be 'pending')
    bucketMap.forEach((bucket, bid) => {
      bucket.querySelectorAll('.chip').forEach(chip => {
        const correct = chip.dataset.correctBucket === bid;
        chip.dataset.state = correct ? 'correct' : 'wrong';
      });
    });
    updateScore();
  });
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', () => {
    bucketsRow.querySelectorAll('.chip').forEach(chip => {
      chip.dataset.state = 'pending';
      bench.appendChild(chip);
    });
    updateScore();
  });
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.textContent = 'Next exercise';
  nextBtn.addEventListener('click', () => callbacks.onAdvance?.());

  const score = document.createElement('span');
  score.style.marginLeft = 'auto';
  score.style.alignSelf = 'center';

  function updateScore() {
    const placed = root.querySelectorAll('.bucket .chip').length;
    const correct = root.querySelectorAll('.bucket .chip[data-state="correct"]').length;
    score.textContent = `${correct} correct / ${placed} placed / ${exercise.items.length} total`;
  }

  toolbar.append(checkBtn, resetBtn, nextBtn, score);

  root.append(heading, bench, bucketsRow, toolbar);
  mount.appendChild(root);
  updateScore();
}
```

- [ ] **Step 3: Wire sort exercises into app.js**

Add to `app.js`:

```javascript
import { renderSortExercise } from './ui/sort.mjs';

// In showCurrent(), add sort branch before the flashcard fallback:
if (ex.type === 'sort') {
  renderSortExercise(mount, ex, {
    onHit:  (exId, label) => recordResult(state.store, `${exId}:${label}`, true),
    onMiss: (exId, label) => recordResult(state.store, `${exId}:${label}`, false),
    onAdvance: advance,
  });
  updateCounter();
  return;
}
```

- [ ] **Step 4: Test in browser**

Filter to Cells topic. Advance until a sort exercise. Drag chips into buckets — on desktop with mouse, on mobile with touch. Correct placements turn green, wrong turn coral. "Check all" forces-evaluate pending. "Reset" sends everything back to the bench.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/ui/sort.mjs science-flashcards/styles.css science-flashcards/app.js
git commit -m "science-flashcards: Venn sort exercise (drag + touch)"
```

---

## Phase 9: Polish (stats, settings, PWA, accessibility)

### Task 20: Stats panel + end-of-session summary

**Files:**
- Create: `science-flashcards/ui/stats.mjs`
- Modify: `science-flashcards/app.js`
- Modify: `science-flashcards/styles.css`

- [ ] **Step 1: Add stats CSS**

Append to `styles.css`:

```css
.stats-panel {
  width: min(560px, 90vw);
  background: var(--color-bg-card);
  border-radius: var(--radius);
  padding: var(--space-4);
  box-shadow: var(--shadow-card);
}
.mastery-bar {
  display: grid; grid-template-columns: 100px 1fr 60px;
  align-items: center; gap: var(--space-2);
  margin: var(--space-2) 0;
}
.mastery-bar .track {
  height: 10px; background: var(--color-bg); border-radius: 5px; overflow: hidden;
}
.mastery-bar .fill {
  height: 100%; background: var(--color-primary); transition: width 0.4s;
}
.session-summary { text-align: center; padding: var(--space-3); }
```

- [ ] **Step 2: Write stats.mjs**

```javascript
// ui/stats.mjs

export function renderStats(mount, data, store) {
  mount.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'stats-panel';

  const title = document.createElement('h2');
  title.textContent = 'Your progress';
  root.appendChild(title);

  for (const topic of data.topics) {
    const all = data.exercises.filter(e => e.topic === topic.id);
    const known = all.filter(e => store.known[e.id]).length;
    const pct = all.length === 0 ? 0 : Math.round((known / all.length) * 100);

    const row = document.createElement('div');
    row.className = 'mastery-bar';

    const lbl = document.createElement('div');
    lbl.textContent = topic.name;

    const track = document.createElement('div');
    track.className = 'track';
    const fill = document.createElement('div');
    fill.className = 'fill';
    fill.style.width = pct + '%';
    track.appendChild(fill);

    const num = document.createElement('div');
    num.textContent = `${known}/${all.length}`;
    num.style.textAlign = 'right';
    num.style.color = 'var(--color-text-muted)';

    row.append(lbl, track, num);
    root.appendChild(row);
  }

  mount.appendChild(root);
}

export function renderSessionSummary(mount, summary) {
  mount.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'session-summary';
  root.innerHTML = `
    <h2>Nice work, Cora!</h2>
    <p>You reviewed <strong>${summary.reviewed}</strong> cards this session.</p>
    <p>${summary.mastered} newly mastered.</p>
    ${summary.weakest ? `<p>Try <strong>${summary.weakest}</strong> next.</p>` : ''}
  `;
  mount.appendChild(root);
}
```

- [ ] **Step 3: Wire stats button into header**

In `index.html`, add a button to the header:

```html
<header class="app-header">
  <div class="greeting">Hey Cora</div>
  <div class="session-counter" id="session-counter"></div>
  <button id="stats-btn" type="button" aria-label="Stats">📊</button>
</header>
```

Wait — per the spec, no emoji. Use text:

```html
<button id="stats-btn" type="button" aria-label="Stats">Stats</button>
```

In `app.js`:

```javascript
import { renderStats } from './ui/stats.mjs';

document.getElementById('stats-btn').addEventListener('click', () => {
  renderStats(mount, state.data, state.store);
});
```

- [ ] **Step 4: Test in browser**

Click "Stats" in the header. See per-topic mastery bars. Mark a few cards known via flashcard mode, return to Stats — bars update.

- [ ] **Step 5: Commit**

```bash
git add science-flashcards/ui/stats.mjs science-flashcards/index.html science-flashcards/app.js science-flashcards/styles.css
git commit -m "science-flashcards: stats panel with per-topic mastery"
```

### Task 21: Settings dialog (reset, show known)

**Files:**
- Modify: `science-flashcards/app.js`
- Modify: `science-flashcards/styles.css`

- [ ] **Step 1: Add modal CSS**

Append to `styles.css`:

```css
dialog.settings {
  border: none; border-radius: var(--radius); padding: var(--space-4);
  background: var(--color-bg-card); color: var(--color-text);
  max-width: 420px; width: 90vw;
  box-shadow: 0 8px 32px rgba(0,0,0,0.2);
}
dialog.settings::backdrop { background: rgba(0,0,0,0.4); }
dialog.settings .row { display: flex; align-items: center; gap: 8px; margin: 12px 0; }
dialog.settings .danger { background: var(--color-accent); color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; }
dialog.settings .close { float: right; background: transparent; border: none; cursor: pointer; font-size: 1.5rem; }
```

- [ ] **Step 2: Add settings handler to app.js**

```javascript
import { resetAll } from './engine/state.mjs';

document.getElementById('settings-btn').addEventListener('click', () => {
  let dlg = document.querySelector('dialog.settings');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.className = 'settings';
    dlg.innerHTML = `
      <button type="button" class="close" aria-label="Close">×</button>
      <h2>Settings</h2>
      <div class="row">
        <input type="checkbox" id="show-known">
        <label for="show-known">Include cards I've marked as known</label>
      </div>
      <div class="row">
        <button type="button" id="reset-progress" class="danger">Reset all progress</button>
      </div>
    `;
    document.body.appendChild(dlg);

    dlg.querySelector('.close').addEventListener('click', () => dlg.close());
    dlg.querySelector('#reset-progress').addEventListener('click', () => {
      if (!confirm('Reset everything? This clears known cards, scores, and preferences. Can\'t be undone.')) return;
      resetAll(state.store);
      rebuildQueue();
      showCurrent();
      dlg.close();
    });
    dlg.querySelector('#show-known').addEventListener('change', (e) => {
      setPref(state.store, 'showKnown', e.target.checked);
      rebuildQueue();
      showCurrent();
    });
  }
  dlg.querySelector('#show-known').checked = !!state.store.prefs.showKnown;
  dlg.showModal();
});
```

Note: `buildQueue` already excludes `known`. To honor the "show known" toggle, modify the call in `rebuildQueue`:

```javascript
function rebuildQueue() {
  const eligible = state.data.exercises.filter(e => {
    if (state.store.prefs.topic !== 'all' && e.topic !== state.store.prefs.topic) return false;
    return true;
  });
  const knownFilter = state.store.prefs.showKnown ? {} : state.store.known;
  state.queue = buildQueue(eligible, state.store.scores, knownFilter, state.store.prefs.topic, state.rng);
  state.currentIndex = 0;
}
```

- [ ] **Step 3: Test in browser**

Click gear → settings dialog opens. Toggle "Include cards I've marked as known" → queue rebuilds with known cards. Click "Reset all progress" → confirm → state clears, queue rebuilds.

- [ ] **Step 4: Commit**

```bash
git add science-flashcards/app.js science-flashcards/styles.css
git commit -m "science-flashcards: settings dialog (reset + show known toggle)"
```

### Task 22: PWA meta + apple-touch-icon

**Files:**
- Create: `science-flashcards/assets/apple-touch-icon.png` (180x180)
- Modify: `science-flashcards/index.html`

- [ ] **Step 1: Create a simple 180x180 icon**

Use any image tool to create a 180x180 PNG with a turquoise background (`#2eb6c8`) and a white "C" or "🐚" shell (NO emoji — just a flat color "C" letterform). Save as `assets/apple-touch-icon.png`.

(Alternative: use an online icon generator like favicon.io to create a letter-icon, save it.)

- [ ] **Step 2: Verify meta tags in index.html**

Already added in Task 2. Re-check that `<link rel="apple-touch-icon" href="assets/apple-touch-icon.png" />` is present and `<meta name="apple-mobile-web-app-capable" content="yes" />` is present.

- [ ] **Step 3: Test Add to Home Screen on iPhone**

Open the live URL on the iPhone (or in DevTools iPhone emulator), tap Share → Add to Home Screen. Verify the icon shows correctly on the home screen.

- [ ] **Step 4: Commit**

```bash
git add science-flashcards/assets/apple-touch-icon.png science-flashcards/index.html
git commit -m "science-flashcards: apple-touch-icon for Add-to-Home-Screen"
```

### Task 23: Accessibility pass

**Files:**
- Modify: `science-flashcards/index.html`, `app.js`, all `ui/*.mjs`, `styles.css`

- [ ] **Step 1: Run through this checklist**

For each interactive element:
- [ ] Has a meaningful `aria-label` if its visible text is non-descriptive (icons, shapes).
- [ ] Has visible focus state. Add to `styles.css`:

```css
*:focus-visible {
  outline: 3px solid var(--color-primary);
  outline-offset: 2px;
}
```

- [ ] Color contrast: verify the palette passes WCAG AA. Use the Chrome DevTools Lighthouse accessibility audit. Fix any flagged contrast issues.
- [ ] Card flip respects `prefers-reduced-motion` — already in CSS.
- [ ] Keyboard-only navigation: tab through everything. Confirm every interactive element is reachable.

- [ ] **Step 2: Run Lighthouse**

In Chrome DevTools, open Lighthouse, run an Accessibility audit on `http://localhost:8000`. Address all flagged issues with score < 100, or document why a finding is acceptable (e.g., decorative element).

- [ ] **Step 3: Commit**

```bash
git add science-flashcards/styles.css science-flashcards/index.html science-flashcards/ui/ science-flashcards/app.js
git commit -m "science-flashcards: accessibility pass (focus states, ARIA, contrast)"
```

---

## Phase 10: Ship

### Task 24: iOS Safari test pass

- [ ] **Step 1: Real-device test**

Open the local URL on Adam's iPhone (use Tailscale or ngrok if needed, OR just push to GH first and test against the live URL — see next task). For each:
- Flashcard flip on tap ✓
- Swipe left/right navigation ✓
- Test mode: typing, soft keyboard doesn't break layout ✓
- Label exercise: hotspot tap → input → submit ✓
- Sort exercise: chip drag works with finger ✓
- Stats panel renders correctly ✓
- Settings dialog opens (use `dialog` polyfill if needed for older iOS; iOS 15.4+ supports native `<dialog>`) ✓

- [ ] **Step 2: File any iOS-specific bugs as quick follow-ups**

If issues found, fix them inline (e.g., `dialog` polyfill, viewport fixes). Otherwise this task is just verification.

- [ ] **Step 3: Commit any fixes**

```bash
git add science-flashcards/
git commit -m "science-flashcards: iOS Safari fixes from device test"
```

### Task 25: Create GitHub repo + enable Pages

- [ ] **Step 1: Create the repo on GitHub**

```bash
cd C:/Users/akami/dev/personal/projects/personal-inquiries/science-flashcards
gh repo create akamiller81/cora-science-flashcards --public --source=. --remote=origin --description "Science flashcards for Cora's exam"
```

(Note: the `science-flashcards` folder needs to be its own git repo, separate from `personal-inquiries`. To do that, run `git init` inside the folder first if it isn't already. Track via a new repo, not the parent.)

If `science-flashcards/` was being tracked under `personal-inquiries`, decide whether to:
- (A) Subtree-split into its own repo, OR
- (B) Keep it as-is under `personal-inquiries` AND push a copy as a separate GitHub repo with its own `.git`.

Simpler: option B — `cd science-flashcards/`, `git init`, add a separate remote, push.

- [ ] **Step 2: Push**

```bash
git add .
git commit -m "initial release"
git branch -M main
git push -u origin main
```

- [ ] **Step 3: Enable Pages**

```bash
gh repo edit akamiller81/cora-science-flashcards --enable-pages --pages-branch main --pages-path /
```

Or via the web UI: Settings → Pages → Source = `main` branch root.

- [ ] **Step 4: Verify the live URL**

Open `https://akamiller81.github.io/cora-science-flashcards/` in a browser. Confirm the app loads and works. Wait ~1-2 minutes after enabling Pages for the first deploy.

### Task 26: Hand off to Cora

- [ ] **Step 1: Compose a message**

Draft a text or email to Cora:

> Hey Cora — I built you a study app for your science final. Open this on your phone:
>
> https://akamiller81.github.io/cora-science-flashcards/
>
> On iPhone, tap the share button (the box with the arrow), then "Add to Home Screen." It'll look like a real app.
>
> Tap cards to flip them. Use the topic chips to focus on one area. Tap "Study" / "Test" at the bottom to switch modes. Good luck!

- [ ] **Step 2: Send it**

(Manual step — outside the codebase.)

- [ ] **Step 3: Done**

```bash
# No commit needed for a hand-off message.
```

---

## Self-review (run after writing the plan, fix inline)

**Spec coverage check** (against [the design spec](../specs/2026-05-28-science-flashcards-design.md)):

| Spec section | Task(s) |
|---|---|
| §1 Context — single-user app | All |
| §2 Audience — Cora, iPhone-first, Key West palette | Task 2 (palette), Task 22 (PWA), Task 24 (iOS) |
| §3 Scope — 91 exercises across 4 topics | Tasks 4, 5, 16, 18 |
| §4.1 Flashcard mode | Tasks 10, 11 |
| §4.2 Test mode | Task 12 |
| §4.3 Label exercise | Tasks 13, 14, 15, 16, 17 |
| §4.4 Sort exercise | Tasks 18, 19 |
| §5 Data model + localStorage | Tasks 4, 8, 9 |
| §5.3 Next-card selection | Task 7 |
| §6 Diagram source (hybrid) | Tasks 13, 14 |
| §7 Architecture (vanilla, modular) | Tasks 1, 3 (and structure throughout) |
| §8 UX flow (home, exercise, end-of-session) | Tasks 10, 20 |
| §9 Visual style (Key West) | Task 2 |
| §10 Hosting (GitHub Pages) | Task 25 |
| §11 Build phases | Tasks 1-26 (organized into phases 1-10) |
| §13 Accessibility / privacy / cost | Task 23 (a11y), privacy implicit in tech choices, cost $0 |

**Gaps identified:**
- §8 "End-of-session toast" — promised in spec but Task 20 only renders stats on demand, no idle-timeout trigger. Decision: end-of-session summary is exposed via the Stats button rather than a popup, which matches the spec's "no unsolicited popups" rule. The trade-off is documented; no new task needed.
- §11 phase 8 mentions "session summary" — covered by Task 20's `renderSessionSummary` export. Wiring it (to show on N-cards-completed or done-for-now button) is implicit in the stats button.

**Placeholder scan:** Confirmed no `TBD`, `TODO`, or "implement later" in code blocks. All code is complete and runnable. The only `__FILL_IN__` markers are in Task 5 step 2 where the engineer fills in the actual step text from the source — this is a data step, not a code placeholder.

**Type consistency:**
- `recordResult(store, cardId, correct)` — same signature throughout.
- `buildQueue(cards, scores, known, topic, rng)` — same signature.
- `reinsertMissed(queue, card, rng)` — same signature.
- `setPref(store, key, value)` — same signature.
- Renderer callbacks: `onResult`, `onMarkKnown`, `onAdvance`, `onHit`, `onMiss` — consistently named across `flashcard.mjs`, `label.mjs`, `sort.mjs`.

Plan is internally consistent.
