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
