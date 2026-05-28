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
    chip.setAttribute('role', 'button');
    chip.setAttribute('tabindex', '0');
    chip.setAttribute('aria-label', `${label} — drag to a category`);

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
      document.querySelectorAll('.bucket, .sort-bench').forEach(b => b.classList.remove('drag-over'));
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
      document.querySelectorAll('.bucket, .sort-bench').forEach(b => b.classList.remove('drag-over'));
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
