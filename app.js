import { loadCards } from './engine/data.mjs';
import { createStore, recordResult, markKnown, setPref, resetAll } from './engine/state.mjs';
import { buildQueue, reinsertMissed, makeRng } from './engine/picker.mjs';
import { renderFlashcard, renderTestCard } from './ui/flashcard.mjs';
import { renderLabelExercise } from './ui/label.mjs';
import { renderSortExercise } from './ui/sort.mjs';
import { renderStats } from './ui/stats.mjs';

const mount = document.getElementById('exercise-mount');
const counter = document.getElementById('session-counter');
const topicNav = document.getElementById('topic-nav');
const modeToggle = document.getElementById('mode-toggle');
const statsBtn = document.getElementById('stats-btn');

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
  const eligible = state.data.exercises.filter(e => e.type === 'flashcard' || e.type === 'label' || e.type === 'sort');
  const knownFilter = state.store.prefs.showKnown ? {} : state.store.known;
  state.queue = buildQueue(eligible, state.store.scores, knownFilter, state.store.prefs.topic, state.rng);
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

  if (card.type === 'sort') {
    renderSortExercise(mount, card, {
      onHit:  (exId, label) => recordResult(state.store, `${exId}:${label}`, true),
      onMiss: (exId, label) => recordResult(state.store, `${exId}:${label}`, false),
      onAdvance: advance,
    });
    updateCounter();
    return;
  }

  if (card.type === 'label') {
    renderLabelExercise(mount, card, {
      onHit:  (exId, hId) => recordResult(state.store, `${exId}:${hId}`, true),
      onMiss: (exId, hId) => recordResult(state.store, `${exId}:${hId}`, false),
      onAdvance: advance,
    });
    updateCounter();
    return;
  }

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

// Mode toggle
modeToggle.addEventListener('click', () => {
  const newMode = state.store.prefs.mode === 'study' ? 'test' : 'study';
  setPref(state.store, 'mode', newMode);
  modeToggle.textContent = newMode === 'study' ? 'Study' : 'Test';
  showCurrent();
});

// Stats button
statsBtn.addEventListener('click', () => {
  renderStats(mount, state.data, state.store);
});

// When stats panel asks to resume:
document.addEventListener('sf:resume-studying', () => {
  showCurrent();
});

// Initialize the toggle label from persisted state (placed here so it runs after main() has set state.data).
// If the app hasn't booted yet, this runs but the label is just for the empty page; main() will re-show.
modeToggle.textContent = state.store.prefs.mode === 'study' ? 'Study' : 'Test';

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

// Settings dialog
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
