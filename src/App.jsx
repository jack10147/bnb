import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Target, ListChecks, Flame, Dumbbell, Apple, Snowflake, Wallet, Images } from 'lucide-react';
import { buildModel, fmtLong, readHabitTaps, applyHabitTaps, nextHabitValue, writeHabitTap, isFinanceHidden } from './lib.js';
import Overview from './tabs/Overview.jsx';
import Goals from './tabs/Goals.jsx';
import Tasks from './tabs/Tasks.jsx';
import Habits from './tabs/Habits.jsx';
import Sport from './tabs/Sport.jsx';
import Nutrition from './tabs/Nutrition.jsx';
import Finance from './tabs/Finance.jsx';
import Photos from './tabs/Photos.jsx';
import Intro from './components/Intro.jsx';
import useOnline from './offline/useOnline.js';
import { WifiOff } from 'lucide-react';

const TABS = [
  { id: 'overview', label: 'Обзор', icon: LayoutDashboard, C: Overview },
  { id: 'finance', label: 'Финансы', icon: Wallet, C: Finance },
  { id: 'nutrition', label: 'Питание', icon: Apple, C: Nutrition },
  { id: 'habits', label: 'Привычки', icon: Flame, C: Habits },
  { id: 'tasks', label: 'Задачи', icon: ListChecks, C: Tasks },
  { id: 'sport', label: 'Спорт', icon: Dumbbell, C: Sport },
  { id: 'goals', label: 'Цели', icon: Target, C: Goals },
  { id: 'photos', label: 'Фотки', icon: Images, C: Photos },
];

const tabFromHash = () => {
  const h = window.location.hash.replace(/^#\/?/, '');
  return TABS.some((t) => t.id === h) ? h : 'overview';
};


const DATA_CACHE = 'bnb-data-v1';
const DATA_URL = './data/data.json';

// Свежий data.json из сети, при ошибке — последняя копия из Cache Storage (не localStorage).
async function readCachedData() {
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

async function fetchFreshData() {
  const r = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  try {
    const c = await caches.open(DATA_CACHE);
    await c.put(DATA_URL, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }));
  } catch { /* приватный режим / квота */ }
  return j;
}

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState(tabFromHash());
  const [habitTaps, setHabitTaps] = useState(readHabitTaps);
  const [showIntro, setShowIntro] = useState(false);
  const online = useOnline();

  useEffect(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (sessionStorage.getItem('winter-arc-intro-2')) return;
      sessionStorage.setItem('winter-arc-intro-2', '1');
      setShowIntro(true);
    } catch { /* приватный режим — без заставки */ }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async ({ allowError = true } = {}) => {
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      if (offline) {
        const cached = await readCachedData();
        if (cached && !cancelled) { setData(cached); setError(null); return; }
      }
      try {
        const j = await fetchFreshData();
        if (!cancelled) { setData(j); setError(null); }
      } catch (e) {
        const cached = await readCachedData();
        if (cached && !cancelled) { setData(cached); setError(null); return; }
        if (allowError && !cancelled) setError(e.message);
      }
    };
    load();
    const onOnline = () => load({ allowError: false });
    const onHash = () => { setTab(tabFromHash()); window.scrollTo({ top: 0 }); };
    window.addEventListener('online', onOnline);
    window.addEventListener('hashchange', onHash);
    return () => {
      cancelled = true;
      window.removeEventListener('online', onOnline);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  // meta.hideFinance: #/finance ведёт на Обзор
  const hideFinance = isFinanceHidden(data);
  useEffect(() => {
    if (!hideFinance || tab !== 'finance') return;
    try { window.history.replaceState(null, '', '#/overview'); } catch { /* ignore */ }
    setTab('overview');
  }, [hideFinance, tab]);

  if (error) return <div className="p-8 text-rose-300">Не удалось загрузить данные сайта (нужен хотя бы один заход с интернетом). {error}</div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center text-slate-400"><Snowflake className="animate-spin mr-2" size={18} /> Загрузка…</div>;

  const view = applyHabitTaps(data, habitTaps);
  const model = buildModel(view);
  const { meta } = view;
  const onToggleHabit = (habit) => {
    const today = model.today;
    const current = model.get(today)?.habits?.[habit.id];
    setHabitTaps(writeHabitTap(today, habit.id, nextHabitValue(habit, current)));
  };
  const tabs = hideFinance ? TABS.filter((t) => t.id !== 'finance') : TABS;
  const Active = (tabs.find((t) => t.id === tab) || tabs[0]).C;
  const dayLabel = model.dayNum < 1 ? `Старт через ${1 - model.dayNum} дн.` : model.dayNum > meta.durationDays ? `Арка завершена` : `День ${model.dayNum} из ${meta.durationDays}`;

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      {showIntro && <Intro dayLabel={dayLabel} onClose={() => setShowIntro(false)} />}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#070b14]/75 border-b border-white/[.06]">
        <div className="max-w-7xl mx-auto px-4 h-14 md:h-16 flex items-center gap-4">
          <a href="#/overview" className="flex items-center gap-2 shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt=""
              width={36}
              height={36}
              className="w-9 h-9 rounded-xl object-cover shadow-lg shadow-black/30"
            />
            <div className="leading-tight">
              <div className="font-semibold text-white tracking-tight">{meta.title}</div>
              <div className="text-[11px] text-slate-400 -mt-0.5">{dayLabel}</div>
            </div>
          </a>
          <nav className="hidden md:flex items-center gap-1 ml-4 overflow-x-auto no-scrollbar">
            {tabs.map((t) => (
              <a key={t.id} href={`#/${t.id}`}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition whitespace-nowrap ${tab === t.id ? 'bg-white/[.08] text-white' : 'text-slate-400 hover:text-slate-100 hover:bg-white/[.04]'}`}>
                <t.icon size={16} className={tab === t.id ? 'text-sky-400' : ''} />{t.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto text-right text-xs text-slate-400 hidden lg:block">
            <div className="text-slate-300">{fmtLong(model.today)}</div>
            <div>Алматы</div>
          </div>
        </div>
        {!online && <div role="status" className="flex items-center justify-center gap-1.5 bg-amber-500/15 border-t border-amber-400/20 text-amber-200 text-xs py-1.5 px-3 text-center"><WifiOff size={13} className="shrink-0" /> Нет сети — можно пользоваться, всё сохраняется на этом телефоне</div>}
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-5 md:pt-8">
        <Active data={view} model={model} onToggleHabit={onToggleHabit} />
        <footer className="mt-10 text-center text-xs text-slate-600">
          Обновлено: {meta.lastUpdated ? new Date(meta.lastUpdated).toLocaleString('ru-RU', { timeZone: 'Asia/Almaty', dateStyle: 'medium', timeStyle: 'short' }) : '—'} · Winter Arc ❄️
        </footer>
      </main>

      {/* Нижняя навигация для телефона */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0a101d]/90 backdrop-blur-xl border-t border-white/[.08] pb-[env(safe-area-inset-bottom)]">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map((t) => (
            <a key={t.id} href={`#/${t.id}`} className={`flex flex-col items-center gap-0.5 py-2 px-0.5 text-[9px] leading-none min-w-0 ${tab === t.id ? 'text-sky-300' : 'text-slate-500'}`}>
              <t.icon size={18} />
              <span className="truncate max-w-full">{t.label}</span>
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
