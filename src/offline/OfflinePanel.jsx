import React, { useEffect, useRef, useState } from 'react';
import { CloudOff, Download, HardDrive } from 'lucide-react';
import { Card } from '../components/ui.jsx';
import { urlsOf, fmtBytes } from './store.js';

const pBytes = (p) => (p.size || 0) + (p.tsize || 0);

function ConfirmWipe({ count, bytes, where, onCancel, onConfirm }) {
  const [step, setStep] = useState(1);
  const [hold, setHold] = useState(0);
  const timer = useRef(null);
  const clear = () => { if (timer.current) { cancelAnimationFrame(timer.current); timer.current = null; } };
  const startHold = (e) => {
    e.preventDefault();
    const t0 = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - t0) / 2000);
      setHold(p);
      if (p >= 1) { clear(); onConfirm(); }
      else timer.current = requestAnimationFrame(tick);
    };
    clear();
    timer.current = requestAnimationFrame(tick);
  };
  const stopHold = () => { clear(); setHold(0); };
  useEffect(() => () => clear(), []);

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-end sm:items-center justify-center p-4" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="wipe-title">
      <div className="w-full max-w-sm rounded-2xl bg-[#151c2c] border border-white/10 p-4 space-y-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {step === 1 ? (
          <>
            <div id="wipe-title" className="text-sm text-white font-medium">Удалить офлайн-копию?</div>
            <p className="text-sm text-slate-300 leading-relaxed">
              С телефона будет удалено <b>{count} фото</b> ({fmtBytes(bytes)}){where ? ` из «${where}»` : ''}.
              {' '}Это только копия для просмотра без интернета — на GitHub фото останутся.
            </p>
            <div className="flex gap-2 justify-end pt-1">
              <button type="button" onClick={onCancel} className="min-h-[44px] px-3 rounded-xl text-sm text-slate-300 hover:bg-white/[.06] touch-manipulation">Отмена</button>
              <button type="button" onClick={() => setStep(2)} className="min-h-[44px] px-3 rounded-xl text-sm text-rose-300 hover:bg-white/[.06] touch-manipulation">Продолжить</button>
            </div>
          </>
        ) : (
          <>
            <div id="wipe-title" className="text-sm text-white font-medium">Подтвердите ещё раз</div>
            <p className="text-xs text-slate-400 leading-relaxed">Удерживайте кнопку 2 секунды. Короткое нажатие ничего не удалит.</p>
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onContextMenu={(e) => e.preventDefault()}
              className="relative w-full min-h-[48px] rounded-xl overflow-hidden border border-rose-400/30 text-rose-200 text-sm font-medium touch-manipulation select-none"
            >
              <span className="absolute inset-y-0 left-0 bg-rose-500/35" style={{ width: `${Math.round(hold * 100)}%` }} />
              <span className="relative">{hold >= 1 ? 'Удаляю…' : 'Удерживайте 2 сек, чтобы удалить'}</span>
            </button>
            <button type="button" onClick={onCancel} className="w-full min-h-[44px] rounded-xl text-sm text-slate-400 hover:bg-white/[.06] touch-manipulation">Отмена</button>
          </>
        )}
      </div>
    </div>
  );
}

// scope: 'all' или ключ альбома. photos — фото этого раздела.
export default function OfflinePanel({ scope, title, photos, albumKeys, off, online }) {
  const { cfg, cached, info, prog } = off;
  const [ask, setAsk] = useState(false);
  if (!off.supported) return <Card className="mb-4 text-xs text-slate-400">Этот браузер не умеет хранить фото офлайн.</Card>;
  if (!cfg) return null;
  const isOn = cfg.all || (scope !== 'all' && cfg.albums[scope]);
  const saved = photos.filter((p) => urlsOf(p).every((u) => cached.has(u)));
  const total = photos.length;
  const savedBytes = saved.reduce((s, p) => s + pBytes(p), 0), allBytes = photos.reduce((s, p) => s + pBytes(p), 0);
  const running = prog?.running;
  const complete = total > 0 && saved.length === total;
  const pct = prog && prog.total ? Math.round((100 * prog.done) / prog.total) : 0;
  const where = scope === 'all' ? null : title.replace(/^Офлайн-доступ:\s*/, '');
  return (
    <Card className="mb-4 space-y-3">
      <div className="flex items-center gap-2 text-sm text-slate-100"><CloudOff size={16} className="text-sky-300" /> {title}</div>
      <div className="text-sm text-slate-300">
        Сохранено офлайн <b>{saved.length}/{total}</b> · {fmtBytes(savedBytes)}{complete ? '' : ` из ~${fmtBytes(allBytes)}`}
      </div>
      {running && <div>
        <div className="flex justify-between text-xs text-slate-400"><span>Скачивание: {prog.done} из {prog.total}</span><span>{pct}%</span></div>
        <div className="h-2 mt-1 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-sky-400 transition-all" style={{ width: `${pct}%` }} /></div>
        <div className="text-[11px] text-slate-500 mt-1">Не закрывайте приложение и не блокируйте экран, пока идёт скачивание.</div>
      </div>}
      {!running && prog && (prog.fatal || prog.errors > 0) && (
        <div className="text-xs text-amber-300">{prog.fatal || `Не скачалось: ${prog.errors}.`} Нажмите «Скачать для офлайна» ещё раз — докачается недостающее.</div>
      )}
      <div className="flex flex-col items-start gap-2">
        <button type="button" disabled={!online || running || total === 0 || (complete && isOn)} onClick={() => off.start(scope)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-medium bg-sky-500/90 text-white disabled:opacity-40 touch-manipulation">
          <Download size={16} /> {complete && isOn ? 'Всё сохранено' : 'Скачать для офлайна'}
        </button>
        {(saved.length > 0 || isOn) && (
          <button type="button" disabled={running} onClick={() => setAsk(true)}
            className="text-[11px] text-rose-300/60 hover:text-rose-300 px-1 py-0.5 touch-manipulation">
            Удалить копию с телефона
          </button>
        )}
      </div>
      {ask && (
        <ConfirmWipe
          count={saved.length}
          bytes={savedBytes}
          where={where}
          onCancel={() => setAsk(false)}
          onConfirm={() => { setAsk(false); off.remove(scope, albumKeys); }}
        />
      )}
      {!online && <div className="text-xs text-slate-500">Скачивать можно только при подключении к интернету.</div>}
      <div className="flex items-start gap-2 text-[11px] text-slate-500 leading-snug">
        <HardDrive size={13} className="mt-0.5 shrink-0" />
        <span>
          {info.usage != null ? `Сайт занимает на устройстве ${fmtBytes(info.usage)}${info.quota ? ` из ~${fmtBytes(info.quota)}` : ''}. ` : ''}
          {info.persisted === true ? 'Хранилище защищено от автоочистки.' : info.persisted === false ? 'Система может очистить хранилище, если не открывать сайт несколько недель.' : ''}
          {isOn ? ' Новые фото докачиваются сами, удалённые убираются.' : ''}
        </span>
      </div>
    </Card>
  );
}
