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

  // Two image variants: labeled original for study mode, label-erased for quiz.
  // quizImage path is derived by inserting "-quiz" before the extension.
  // e.g. assets/plant-cell.png → assets/plant-cell-quiz.png
  const labeledSrc = exercise.image;
  const quizSrc = exercise.image.replace(/(\.[^./]+)$/, '-quiz$1');

  const img = document.createElement('img');
  img.alt = exercise.title;
  stage.appendChild(img);

  // Per-hotspot result state
  const results = exercise.hotspots.map(h => ({ id: h.id, state: 'pending', userValue: '' }));
  let mode = 'quiz'; // 'quiz' (default) or 'study'
  let activeCallout = null;

  function setImageForMode() {
    img.src = (mode === 'study') ? labeledSrc : quizSrc;
  }
  setImageForMode();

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
        if (mode === 'study') return;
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
    input.autocomplete = 'off';
    input.autocapitalize = 'words';
    callout.appendChild(input);
    stage.appendChild(callout);
    activeCallout = callout;
    input.focus();
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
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
    results.forEach((r) => {
      if (r.state !== 'correct') r.state = 'revealed';
    });
    mode = 'study';
    setImageForMode();
    placeHotspots();
    updateScore();
  }

  const toolbar = document.createElement('div');
  toolbar.className = 'label-toolbar';

  const studyBtn = document.createElement('button');
  studyBtn.type = 'button';
  studyBtn.textContent = 'Study';
  studyBtn.addEventListener('click', () => { mode = 'study'; setImageForMode(); placeHotspots(); });

  const quizBtn = document.createElement('button');
  quizBtn.type = 'button';
  quizBtn.className = 'primary';
  quizBtn.textContent = 'Quiz';
  quizBtn.addEventListener('click', () => { mode = 'quiz'; setImageForMode(); placeHotspots(); });

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset';
  resetBtn.addEventListener('click', () => {
    results.forEach(r => { r.state = 'pending'; r.userValue = ''; });
    mode = 'quiz';
    setImageForMode();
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

  if (img.complete) placeHotspots();
  else img.addEventListener('load', placeHotspots);

  updateScore();
}
