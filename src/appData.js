// Загрузка data.json: сеть, затем кэш. Не использует localStorage.
const DATA_CACHE = 'bnb-data-v1';
const DATA_URL = './data/data.json';

// Свежий data.json из сети, при ошибке — последняя копия из Cache Storage (не localStorage).
export async function readCachedData() {
  if (typeof caches === 'undefined') return null;
  const urls = [DATA_URL, new URL(DATA_URL, window.location.href).href];
  try {
    for (const name of await caches.keys()) {
      const c = await caches.open(name);
      for (const u of urls) {
        const hit = await c.match(u, { ignoreSearch: true });
        if (hit) return hit.json();
      }
    }
  } catch { /* ignore */ }
  return null;
}

export async function fetchFreshData() {
  const r = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  try {
    const c = await caches.open(DATA_CACHE);
    await c.put(DATA_URL, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
  } catch { /* приватный режим / квота */ }
  return j;
}

