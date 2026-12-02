import React from 'react';
import { CloudOff, Download, Trash2, HardDrive } from 'lucide-react';
import { Card } from '../components/ui.jsx';
import { urlsOf, fmtBytes } from './store.js';

const pBytes = (p) => (p.size || 0) + (p.tsize || 0);

// scope: 'all' или ключ альбома. photos — фото этого раздела.
export default function OfflinePanel({ scope, title, photos, albumKeys, off, online }) {
  const { cfg, cached, info, prog } = off;
  if (!off.supported) return <Card className="mb-4 text-xs text-slate-400">Этот браузер не умеет хранить фото офлайн.</Card>;
  if (!cfg) return null;
  const isOn = cfg.all || (scope !== 'all' && cfg.albums[scope]);
  const saved = photos.filter((p) => urlsOf(p).every((u) => cached.has(u)));
  const total = photos.length;
  const savedBytes = saved.reduce((s, p) => s + pBytes(p), 0), allBytes = photos.reduce((s, p) => s + pBytes(p), 0);
  const running = prog?.running;
  const complete = total > 0 && saved.length === total;
  const pct = prog && prog.total ? Math.round((100 * prog.done) / prog.total) : 0;
  const btn = 'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-medium disabled:opacity-40 touch-manipulation';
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
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!online || running || total === 0 || (complete && isOn)} onClick={() => off.start(scope)}
          className={`${btn} bg-sky-500/90 text-white`}><Download size={16} /> {complete && isOn ? 'Всё сохранено' : 'Скачать для офлайна'}</button>
        {(saved.length > 0 || isOn) && <button type="button" disabled={running} onClick={() => { if (confirm('Удалить офлайн-копию? На GitHub фото останутся.')) off.remove(scope, albumKeys); }}
          className={`${btn} bg-white/[.06] text-rose-300`}><Trash2 size={16} /> Удалить офлайн-копию</button>}
      </div>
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
