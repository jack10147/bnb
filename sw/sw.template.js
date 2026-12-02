/* Winter Arc: офлайн-режим. Файл генерируется при сборке (vite.config.js), версия: __VERSION__ */
const VERSION = '__VERSION__';
const SHELL = `bnb-shell-${VERSION}`;      // оболочка приложения: меняется с каждой сборкой
const PHOTOS = 'bnb-photos-v1';             // фото для офлайна: НЕ чистится при обновлении сайта
const PRECACHE = __PRECACHE__;
const SCOPE = new URL(self.registration.scope);
const abs = (p) => new URL(p, SCOPE).href;
const RAW = 'https://raw.githubusercontent.com/jack10147/bnb-photos/';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await c.addAll(PRECACHE.map((p) => new Request(abs(p), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('bnb-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

const withTimeout = (req, ms) => {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  return fetch(req, { signal: ctl.signal }).finally(() => clearTimeout(t));
};

async function navigate(req) {
  const cache = await caches.open(SHELL);
  try {
    const r = await withTimeout(req, 4000);
    if (r.ok) { cache.put(abs('index.html'), r.clone()); return r; }
  } catch { /* офлайн или медленная сеть */ }
  return (await cache.match(abs('index.html'))) || (await cache.match(abs(''))) || Response.error();
}

async function networkFirst(req, key) {
  const cache = await caches.open(SHELL);
  try {
    const r = await withTimeout(req, 5000);
    if (r.ok) { cache.put(key, r.clone()); return r; }
  } catch { /* офлайн */ }
  return (await cache.match(key)) || Response.error();
}

async function assetFirst(req) {
  const cache = await caches.open(SHELL);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok && r.type === 'basic') cache.put(req, r.clone());
  return r;
}

async function photoFirst(req) {
  const cache = await caches.open(PHOTOS);
  const hit = await cache.match(req.url, { ignoreVary: true });
  return hit || fetch(req);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname)) {
    if (url.pathname.endsWith('/sw.js')) return;
    if (req.mode === 'navigate') return e.respondWith(navigate(req));
    if (url.pathname.endsWith('/data/data.json')) return e.respondWith(networkFirst(req, abs('data/data.json')));
    return e.respondWith(assetFirst(req));
  }
  if (req.url.startsWith(RAW) && !/\/photos\.json/.test(url.pathname)) return e.respondWith(photoFirst(req));
});
