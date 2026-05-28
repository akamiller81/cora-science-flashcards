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
