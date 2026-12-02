import { useCallback, useEffect, useRef, useState } from 'react';
import { getConfig, setConfig } from './meta.js';
import { cachedUrls, wanted, downloadPhotos, evictExcept, clearPhotos, storageInfo, askPersist, supported } from './store.js';

const busy = (d) => { window.__bnbBusy = Math.max(0, (window.__bnbBusy || 0) + d); };

// Состояние офлайн-копии фото. keyOf(p) — ключ альбома фото (id альбома или 'none').
export default function useOfflinePhotos(man, keyOf, online) {
  const [cfg, setCfg] = useState(null);
  const [cached, setCached] = useState(() => new Set());
  const [info, setInfo] = useState({});
  const [prog, setProg] = useState(null);
  const cfgRef = useRef(null), manRef = useRef(man), keyRef = useRef(keyOf), running = useRef(false);
  manRef.current = man; keyRef.current = keyOf;

  const refresh = useCallback(async () => { setCached(await cachedUrls()); setInfo(await storageInfo()); }, []);
  useEffect(() => { (async () => { const c = await getConfig(); cfgRef.current = c; setCfg(c); await refresh(); })(); }, [refresh]);

  // Приводит кэш к настройке: докачивает недостающее, выкидывает лишнее.
  const sync = useCallback(async (c, { download = true } = {}) => {
    const m = manRef.current;
    if (!supported || !m || !m.loaded || m.offline || running.current) return;
    running.current = true; busy(1);
    try {
      const list = wanted(m.photos, c, keyRef.current);
      if (download && list.length) {
        const st = await downloadPhotos(list, { onProgress: (s) => setProg({ ...s, running: true }) });
        setProg({ ...st, running: false, finishedAt: Date.now() });
      }
      if (m.photos.length || !(c.all || Object.values(c.albums).some(Boolean))) await evictExcept(list);
    } finally { running.current = false; busy(-1); await refresh(); }
  }, [refresh]);

  // Новые загрузки подхватываются, удалённые фото вычищаются при каждом свежем манифесте.
  useEffect(() => {
    const c = cfgRef.current;
    if (!c || !online || !man?.loaded) return;
    if (c.all || Object.values(c.albums).some(Boolean)) sync(c);
  }, [man, online, cfg, sync]);

  const start = useCallback(async (scope) => {
    const base = cfgRef.current || { all: false, albums: {} };
    const next = scope === 'all' ? { all: true, albums: {} } : { ...base, albums: { ...base.albums, [scope]: true } };
    askPersist();
    cfgRef.current = next; await setConfig(next); setCfg(next);
  }, []);

  const remove = useCallback(async (scope, allKeys) => {
    const base = cfgRef.current || { all: false, albums: {} };
    let next;
    if (scope === 'all') next = { all: false, albums: {} };
    else if (base.all) next = { all: false, albums: Object.fromEntries(allKeys.filter((k) => k !== scope).map((k) => [k, true])) };
    else next = { ...base, albums: { ...base.albums, [scope]: false } };
    cfgRef.current = next; await setConfig(next); setCfg(next);
    if (scope === 'all') { await clearPhotos(); await refresh(); setProg(null); }
    else { await evictExcept(wanted(manRef.current?.photos || [], next, keyRef.current)); await refresh(); }
  }, [refresh]);

  return { cfg, cached, info, prog, start, remove, supported, dismiss: () => setProg(null) };
}
