import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { onWaitingChange, refreshApp, applyWaitingWorker, peekToast } from './update.js';
import { fetchFreshData } from '../appData.js';

export function useAppUpdate(onData) {
  const [waiting, setWaiting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => onWaitingChange(setWaiting), []);
  useEffect(() => {
    const t = peekToast();
    if (t) setToast(t);
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  const run = async (fn) => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await fn();
      if (r?.toast) setToast(r.toast);
    } finally { setBusy(false); }
  };

  const reloadData = async () => { const j = await fetchFreshData(); onData?.(j); };

  const onRefresh = () => run(() => refreshApp({ reloadData }));
  const onApply = () => run(async () => {
    if (await applyWaitingWorker()) return { toast: null };
    return refreshApp({ reloadData });
  });

  return { waiting, busy, toast, onRefresh, onApply };
}

export function RefreshButton({ busy, onRefresh }) {
  return (
    <button
      type="button"
      aria-label="Обновить"
      title="Обновить"
      disabled={busy}
      onClick={onRefresh}
      className="shrink-0 min-h-[44px] min-w-[44px] rounded-xl text-slate-300 hover:text-white hover:bg-white/[.08] flex items-center justify-center touch-manipulation disabled:opacity-60"
    >
      <RefreshCw size={18} className={busy ? 'animate-spin' : ''} strokeWidth={2} />
    </button>
  );
}

export function UpdateBanner({ waiting, onApply }) {
  if (!waiting) return null;
  return (
    <div className="bg-sky-500/15 border-t border-sky-400/25 text-sky-100 text-xs">
      <button type="button" onClick={onApply} className="w-full min-h-[44px] px-3 py-2 flex items-center justify-center gap-2 touch-manipulation">
        <RefreshCw size={14} /> Доступна новая версия — Обновить
      </button>
    </div>
  );
}

export function UpdateToast({ toast }) {
  if (!toast) return null;
  return (
    <div role="status" className="fixed inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
      style={{ bottom: 'calc(4.25rem + env(safe-area-inset-bottom))' }}>
      <div className="max-w-sm rounded-2xl bg-[#1a2438] border border-white/10 shadow-xl px-4 py-2.5 text-sm text-white text-center">
        {toast}
      </div>
    </div>
  );
}
