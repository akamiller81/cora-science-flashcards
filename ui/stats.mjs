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

  // Back-to-studying button
  const back = document.createElement('button');
  back.type = 'button';
  back.textContent = 'Back to studying';
  back.style.marginTop = '16px';
  back.style.padding = '8px 16px';
  back.style.borderRadius = '8px';
  back.style.border = '1px solid var(--color-primary)';
  back.style.background = 'var(--color-primary)';
  back.style.color = 'white';
  back.style.cursor = 'pointer';
  back.style.font = 'inherit';
  back.addEventListener('click', () => {
    const evt = new CustomEvent('sf:resume-studying');
    document.dispatchEvent(evt);
  });
  root.appendChild(back);

  mount.appendChild(root);
}
