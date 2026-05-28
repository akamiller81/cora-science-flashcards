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

// Punnett items #66-76 — reformat as "Cross X × Y. What are the genotype and phenotype ratios?"
function punnettPrompt(itemNum, sourceLine) {
  // Helper: strip trailing sentence-ending punctuation so we don't end up with ".." when
  // concatenating with the prompt template's own period.
  const stripEndPunct = (s) => s.replace(/[.:;,!?]+$/, '').trim();

  // Change D: "Two <description> <animal> [(...)] are crossed" — must come before the more permissive fallbacks.
  // Capture the optional parenthetical (e.g., "(white flowers are recessive)") so the hint isn't lost on items
  // like #74 where the parenthetical sits after the noun.
  const m2 = sourceLine.match(/Two\s+(.+?)\s+(rabbits|flowers|plants|chickens|mice)\s*(?:\(([^)]*)\)\s*)?are\s+crossed/i);
  if (m2) {
    const hint = m2[3] ? ` (${m2[3]})` : '';
    return `Cross two ${m2[1]} ${m2[2]}${hint}. What are the genotype and phenotype ratios?`;
  }

  const m = sourceLine.match(/A\s+(.+?)\s+\((\w+)\)\s+is\s+crossed\s+with\s+a\s+(.+?)\s+\((\w+)\)/i)
        || sourceLine.match(/Two\s+(.+?)\s+\((\w+)\)\s+.*?are\s+crossed/i)
        || sourceLine.match(/A\s+(.+?)\s+is\s+crossed\s+with\s+a\s+(.+)/i);
  if (m && m.length === 5) {
    return `Cross ${m[2]} × ${m[4]} (${m[1]} × ${m[3]}). What are the genotype and phenotype ratios?`;
  }
  if (m && m.length === 3) {
    return `Cross ${stripEndPunct(m[1])} × ${stripEndPunct(m[2])}. What are the genotype and phenotype ratios?`;
  }
  return null;
}

// Change C: extract Genotype/Phenotype lines from the source for Punnett items.
function extractPunnettAnswer(srcLines, startIdx) {
  let genotype = null;
  let phenotype = null;
  for (let j = startIdx + 1; j < Math.min(startIdx + 30, srcLines.length); j++) {
    const l = srcLines[j];
    // Stop if we hit the next top-level numbered item.
    if (/^\s*\d+\.\s+/.test(l)) break;
    const g = l.match(/Genotype:\s*(.+)/i);
    if (g) genotype = g[1].trim();
    const p = l.match(/Phenotype:\s*(.+)/i);
    if (p) phenotype = p[1].trim();
  }
  if (!genotype && !phenotype) return null;
  return [
    genotype  ? `Genotype: ${genotype}` : null,
    phenotype ? `Phenotype: ${phenotype}` : null,
  ].filter(Boolean).join('. ') + '.';
}

// Simple markdown strip: drop **, *, leading/trailing whitespace, collapse newlines.
function clean(text) {
  return text
    .replace(/\*\*/g, '')
    .replace(/(^|[^*])\*([^*]|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}

// Change B: stop answer collection when a known section header is encountered.
const SECTION_HEADERS = new Set([
  'Cells and Cell Theory',
  'Human Body Systems',
  'Genetics',
  'Scientific Method',
  'Final Study Guide',
]);

// Walk the MD and extract numbered items. The format is:
//   N. <question>
//   <answer> (sometimes wrapped in ** or after step labels)
// We rely on the regex below — manual review will catch misses.
const lines = src.split('\n');
const items = [];
let current = null;
// Change A: track seen item numbers to skip sub-numbered steps.
const seenNumbers = new Set();

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const m = line.match(/^\s*(\d+)\.\s+(.+)$/);
  if (m) {
    const num = parseInt(m[1], 10);
    if (num >= 1 && num <= 84) {
      // Change A: if we've already seen this number, it's a sub-step — skip it.
      if (seenNumbers.has(num)) {
        continue;
      }
      seenNumbers.add(num);
      if (current) items.push(current);
      // Change E: store the source line index for Punnett answer extraction.
      current = { num, prompt: clean(m[2]), answerLines: [], sourceLineIdx: i };
      continue;
    }
  }
  if (current) {
    const t = line.trim();
    // Change B: stop collecting answer lines at section headers.
    if (SECTION_HEADERS.has(t)) {
      items.push(current);
      current = null;
      continue;
    }
    if (t.startsWith('**') || (current.answerLines.length > 0 && t.length > 0)) {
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
  let answer = clean(item.answerLines.join(' '));
  let prompt = PROMPT_OVERRIDES[item.num] ?? `Define: ${item.prompt.replace(/[.:]$/, '')}`;
  if (item.num >= 66 && item.num <= 76) {
    const generated = punnettPrompt(item.num, item.prompt);
    if (generated) prompt = generated;
    // Change C: for Punnett items, extract Genotype/Phenotype lines from the source.
    const punnettAnswer = extractPunnettAnswer(lines, item.sourceLineIdx);
    if (punnettAnswer) answer = punnettAnswer;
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

// Item #9 expands into 8 cards (7 steps + 1 summary). Source structure has each step
// as a sub-numbered list inside item #9's body, which the parser intentionally skips
// (Change A). We hand-author the answers here from the source so re-running the
// extractor produces final output without needing a separate manual fix pass.
const STEP_9_ANSWERS = [
  'Ask a question. An experimenter asks a question based upon an observation they made or a wondering they have.',
  'Research and collect information. After asking a question, the experimenter would do background research surrounding their question so they can better understand the subject pertaining to their question so they can effectively formulate a hypothesis and design an experiment.',
  'Formulate a hypothesis. The experimenter would propose an answer to their research question in an "if, then, because" statement. They should refer back to the research they completed in step two and propose a realistic answer.',
  'Design an experiment and test the hypothesis. Decide how to test the hypothesis, write up the procedure and set-up of the experiment, including the materials needed to complete the experiment.',
  'Observe the experiment. As the experiment progresses, make observations and measurements of the test subjects in both the experimental and control groups. Document the observations in a data table.',
  "Collect and interpret the data from the experiment. Review the data recorded from the experiment and calculate any necessary averages. Compare the different groups' results and determine the results of the experiment.",
  "Draw conclusions and report your results. Based on the interpretations of the experimental data, decide if the hypothesis was proven correct or incorrect. Compile all the information that had been written and collected (procedure, materials lists, recorded data and observations) into a document detailing the process and results of the experiment. This document would then be shared with the experimenter's peers — a class, or the scientific community as a whole.",
];
const STEP_9_SUMMARY = '1) Ask a question. 2) Research and collect information. 3) Formulate a hypothesis. 4) Design an experiment and test the hypothesis. 5) Observe the experiment. 6) Collect and interpret the data. 7) Draw conclusions and report your results.';

const step9Item = items.find(it => it.num === 9);
if (step9Item) {
  for (let s = 1; s <= 7; s++) {
    cards.push({
      id: `card-${String(cardId).padStart(3, '0')}`,
      type: 'flashcard',
      topic: 'method',
      q: `What is step ${s} of the scientific method, and what happens during it?`,
      a: STEP_9_ANSWERS[s - 1],
      sourceItem: 9,
    });
    cardId++;
  }
  cards.push({
    id: `card-${String(cardId).padStart(3, '0')}`,
    type: 'flashcard',
    topic: 'method',
    q: 'List all 7 steps of the scientific method in order.',
    a: STEP_9_SUMMARY,
    sourceItem: 9,
  });
  cardId++;
  notes.push(`#9 → 8 cards (steps 1-7 + summary). Answers hand-authored in extract-cards.mjs from the source.`);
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

console.log(`Wrote ${cards.length} text cards to data/cards.json.`);
