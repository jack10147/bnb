/* Winter Arc: офлайн-режим. Файл генерируется при сборке (vite.config.js), версия: __VERSION__ */
const VERSION = '__VERSION__';
const SHELL = `bnb-shell-${VERSION}`;      // оболочка приложения: меняется с каждой сборкой
const PHOTOS = 'bnb-photos-v1';             // фото для офлайна: НЕ чистится при обновлении сайта
const PRECACHE = __PRECACHE__;
const SCOPE = new URL(self.registration.scope);
const abs = (p) => new URL(p, SCOPE).href;
const bare = (u) => String(u).split('#')[0].split('?')[0];
const RAW = 'https://raw.githubusercontent.com/jack10147/bnb-photos/';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await c.addAll(PRECACHE.map((p) => new Request(abs(p), { cache: 'reload' })));
  })());
});

// Страница сама просит активировать новую версию (кнопка «Обновить» / первое открытие).
self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING' || e.data?.type === 'SKIP_WAITING') self.skipWaiting();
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

async function shellMatch(url) {
  const key = bare(url);
  const names = [SHELL, ...((await caches.keys()).filter((n) => n.startsWith('bnb-shell-')))];
  const seen = new Set();
  for (const name of names) {
    if (seen.has(name)) continue; seen.add(name);
    try {
      const cache = await caches.open(name);
      const hit = await cache.match(key, { ignoreSearch: true, ignoreVary: true })
        || await cache.match(url, { ignoreSearch: true, ignoreVary: true });
      if (hit) return hit;
    } catch { /* ignore */ }
  }
  return null;
}

// Отдельные страницы без приложения (секундомер /timer/): отдаются как есть, не как SPA.
const STANDALONE = ['timer', 'timer/', 'timer/index.html'];
const isStandalonePage = (u) => {
  const p = new URL(u).pathname;
  return p.startsWith(SCOPE.pathname) && STANDALONE.includes(p.slice(SCOPE.pathname.length));
};

async function navigate(req) {
  try {
    const r = await withTimeout(req, 4000);
    if (r.ok) {
      // отдельные страницы (например /timer/) не должны перезаписывать оболочку приложения
      if (!isStandalonePage(req.url)) {
        try { await (await caches.open(SHELL)).put(abs('index.html'), r.clone()); } catch { /* ignore */ }
      }
      return r;
    }
  } catch { /* офлайн или медленная сеть */ }
  if (isStandalonePage(req.url)) {
    const hit = await shellMatch(abs('timer/index.html'));
    if (hit) return hit;
  }
  return (await shellMatch(abs('index.html')))
    || (await shellMatch(abs('')))
    || (await shellMatch(SCOPE.href))
    || new Response('Офлайн: откройте сайт один раз с интернетом', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

async function cachedData(key) {
  return (await shellMatch(key))
    || (await caches.open('bnb-data-v1').then((c) => c.match(key, { ignoreSearch: true })).catch(() => null));
}

async function networkFirst(req, key) {
  if (self.navigator && self.navigator.onLine === false) {
    return (await cachedData(key)) || new Response('{"error":"offline"}', { status: 503, headers: { 'Content-Type': 'application/json' } });
  }
  const cache = await caches.open(SHELL);
  try {
    const r = await withTimeout(new Request(key, { cache: 'no-store' }), 5000);
    if (r.ok) {
      try { await cache.put(key, r.clone()); } catch { /* no-store / квота */ }
      return r;
    }
  } catch { /* офлайн */ }
  return (await cachedData(key))
    || new Response('{"error":"offline"}', { status: 503, headers: { 'Content-Type': 'application/json' } });
}

async function assetFirst(req) {
  const hit = await shellMatch(req.url);
  if (hit) return hit;
  try {
    const r = await fetch(req);
    if (r.ok && (r.type === 'basic' || r.type === 'cors')) {
      try { await (await caches.open(SHELL)).put(bare(req.url), r.clone()); } catch { /* ignore */ }
    }
    return r;
  } catch {
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

async function photoFirst(req) {
  const cache = await caches.open(PHOTOS);
  // только точное совпадение URL: ignoreSearch на промахе линейно сканирует весь кэш (тысячи записей) и тормозит открытие фото
  const hit = await cache.match(req.url, { ignoreVary: true });
  if (hit) return hit;
  try { return await fetch(req); } catch {
    return new Response('', { status: 503, statusText: 'Offline' });
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === SCOPE.origin && url.pathname.startsWith(SCOPE.pathname)) {
    if (url.pathname.endsWith('/sw.js')) return;
    if (req.mode === 'navigate' || req.destination === 'document') return e.respondWith(navigate(req));
    if (url.pathname.endsWith('/data/data.json')) return e.respondWith(networkFirst(req, abs('data/data.json')));
    return e.respondWith(assetFirst(req));
  }
  if (req.url.startsWith(RAW) && !/\/photos\.json/.test(url.pathname)) return e.respondWith(photoFirst(req));
});
