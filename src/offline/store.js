// Офлайн-копия фото: Cache Storage 'bnb-photos-v1' (читается service worker'ом: sw/sw.template.js).
import { rawUrl } from '../photos/api.js';

export const PHOTO_CACHE = 'bnb-photos-v1';
export const supported = typeof caches !== 'undefined';
export const urlsOf = (p) => [rawUrl(p.path), rawUrl(p.thumb)];
const PREFIX = [rawUrl('photos/'), rawUrl('thumbs/')];

export const fmtBytes = (b) => {
  if (!b) return '0 Б';
  const u = [['ГБ', 1024 ** 3], ['МБ', 1024 ** 2], ['КБ', 1024]].find(([, v]) => b >= v);
  return u ? `${(b / u[1]).toFixed(1).replace('.', ',')} ${u[0]}` : `${b} Б`;
};

export async function cachedUrls() {
  if (!supported) return new Set();
  try { return new Set((await (await caches.open(PHOTO_CACHE)).keys()).map((r) => r.url)); } catch { return new Set(); }
}

// Какие фото должны быть сохранены по настройке {all, albums:{id:true}}
export const wanted = (photos, cfg, keyOf) => photos.filter((p) => cfg.all || cfg.albums[keyOf(p)]);

export async function storageInfo() {
  const out = { usage: null, quota: null, persisted: null };
  try { const e = await navigator.storage?.estimate?.(); out.usage = e?.usage ?? null; out.quota = e?.quota ?? null; } catch { /* ignore */ }
  try { out.persisted = (await navigator.storage?.persisted?.()) ?? null; } catch { /* ignore */ }
  return out;
}
export async function askPersist() {
  try { return (await navigator.storage?.persist?.()) ?? null; } catch { return null; }
}

// Докачивает недостающие файлы (по 6 параллельно), прогресс — по фото.
export async function downloadPhotos(photos, { onProgress, concurrency = 6, isCancelled = () => false }) {
  const cache = await caches.open(PHOTO_CACHE);
  const have = await cachedUrls();
  const tasks = photos.map((p) => urlsOf(p).filter((u) => !have.has(u))).filter((u) => u.length);
  const st = { done: 0, total: tasks.length, errors: 0, fatal: '' };
  onProgress({ ...st });
  let i = 0, streak = 0;
  const one = async (url) => {
    for (let a = 0; a < 3; a++) {
      try {
        const r = await fetch(url, { mode: 'cors', cache: 'no-store' });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        await cache.put(url, r);
        return;
      } catch (e) {
        if (e?.name === 'QuotaExceededError') throw e;
        if (a === 2) throw e;
        await new Promise((res) => setTimeout(res, 600 * (a + 1)));
      }
    }
  };
  const worker = async () => {
    while (i < tasks.length && !st.fatal && !isCancelled()) {
      const urls = tasks[i++];
      try {
        for (const u of urls) await one(u);
        streak = 0;
      } catch (e) {
        if (e?.name === 'QuotaExceededError') { st.fatal = 'На телефоне закончилось место'; break; }
        st.errors++;
        if (++streak >= 8) { st.fatal = 'Нет связи с GitHub — докачаем позже'; break; }
      }
      st.done++;
      onProgress({ ...st });
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, worker));
  return st;
}

// Удаляет из офлайн-копии всё, что не нужно (удалённые фото, снятые альбомы)
export async function evictExcept(keepPhotos) {
  if (!supported) return 0;
  const keep = new Set(keepPhotos.flatMap(urlsOf));
  const cache = await caches.open(PHOTO_CACHE);
  let n = 0;
  for (const r of await cache.keys()) {
    if (PREFIX.some((x) => r.url.startsWith(x)) && !keep.has(r.url)) { await cache.delete(r); n++; }
  }
  return n;
}
export async function clearPhotos() { if (supported) await caches.delete(PHOTO_CACHE); }
