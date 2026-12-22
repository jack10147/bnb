// Static baseline only: network, then latest cache and fallback. Personal entries remain separate.
const DATA_CACHE = 'bnb-data-v1';
const DATA_URL = './data/data.json';
const BASELINE_KEY = 'winter-arc-offline-baseline-v1';

// Latest cached baseline, with a small static fallback if Cache Storage is unavailable.
export async function readCachedData() {
  const urls = [DATA_URL, new URL(DATA_URL, window.location.href).href];
  try {
    const names=await caches.keys();
    for (const name of [DATA_CACHE,...names.filter(n=>n.startsWith('bnb-shell-'))]) {
      const c = await caches.open(name);
      for (const u of urls) {
        const hit = await c.match(u, { ignoreSearch: true });
        if (hit) { const j=await hit.json(); try{localStorage.setItem(BASELINE_KEY,JSON.stringify(j));}catch{} return j; }
      }
    }
  } catch { /* ignore */ }
  try { const raw=localStorage.getItem(BASELINE_KEY); return raw?JSON.parse(raw):null; } catch { return null; }
}

export async function fetchFreshData() {
  const r = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  try { localStorage.setItem(BASELINE_KEY,JSON.stringify(j)); } catch { /* storage may be full; cache remains available */ }
  try {
    const c = await caches.open(DATA_CACHE);
    await c.put(DATA_URL, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
  } catch { /* приватный режим / квота */ }
  return j;
}

