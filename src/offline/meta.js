// Служебные данные офлайн-режима лежат в Cache Storage (не в localStorage, чтобы не трогать данные приложения).
const META = 'bnb-photos-meta-v1';
const K_MANIFEST = '/__manifest.json';
const K_CONFIG = '/__config.json';
const has = () => typeof caches !== 'undefined';

async function put(key, obj) {
  if (!has()) return;
  try { await (await caches.open(META)).put(key, new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } })); } catch { /* ignore */ }
}
async function get(key) {
  if (!has()) return null;
  try { const r = await (await caches.open(META)).match(key); return r ? await r.json() : null; } catch { return null; }
}

export const saveManifest = (m) => put(K_MANIFEST, { albums: m.albums, photos: m.photos, savedAt: Date.now() });
export const loadSavedManifest = () => get(K_MANIFEST);
export const getConfig = async () => ({ all: false, albums: {}, ...((await get(K_CONFIG)) || {}) });
export const setConfig = (c) => put(K_CONFIG, c);
export const dropMeta = async () => { if (has()) await caches.delete(META); };
