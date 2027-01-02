import React, { useEffect, useState } from 'react';
import {seasonConfig} from './season.js';
import { LayoutDashboard, Target, ListChecks, Flame, Dumbbell, Apple, Snowflake, Wallet, Images } from 'lucide-react';
import { buildModel, fmtLong, diffDays, readHabitTaps, applyHabitTaps, nextHabitValue, writeHabitTap, isFinanceHidden } from './lib.js';
import Overview from './tabs/Overview.jsx';
import Goals from './tabs/Goals.jsx';
import Tasks from './tabs/Tasks.jsx';
import Habits from './tabs/Habits.jsx';
import Sport from './tabs/Sport.jsx';
import {RPG_EXERCISES,profileOverlay} from './rpg.js';
import {STARTERS} from './components/TrainingPlan.jsx';
import Nutrition from './tabs/Nutrition.jsx';
import Finance from './tabs/Finance.jsx';
import Photos from './tabs/Photos.jsx';
import { KEYS, useLocal, applyMeals, applyPersonal } from './personal.js';
import SyncPanel from './components/SyncPanel.jsx';
import usePrivateSync from './components/usePrivateSync.js';
import useOnline from './offline/useOnline.js';
import useOfflineReady from './offline/useOfflineReady.js';
import InstallPanel from './offline/InstallPanel.jsx';
import { WifiOff } from 'lucide-react';
import { useAppUpdate, RefreshButton, UpdateBanner, UpdateToast } from './offline/UpdateBar.jsx';
import { readCachedData, fetchFreshData } from './appData.js';

const TABS = [
  { id: 'overview', label: 'Сегодня', icon: LayoutDashboard, C: Overview },
  { id: 'finance', label: 'Финансы', icon: Wallet, C: Finance },
  { id: 'nutrition', label: 'Питание', icon: Apple, C: Nutrition },
  { id: 'habits', label: 'Привычки', icon: Flame, C: Habits },
  { id: 'tasks', label: 'Задачи', icon: ListChecks, C: Tasks },
  { id: 'sport', label: 'Спорт', icon: Dumbbell, C: Sport },
  { id: 'goals', label: 'Цели', icon: Target, C: Goals },
  { id: 'photos', label: 'Фотки', icon: Images, C: Photos },
];

const tabFromHash = () => {
  const h = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return TABS.some((t) => t.id === h) ? h : 'overview';
};

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState(tabFromHash());
  const [habitTaps, setHabitTaps] = useState(readHabitTaps);
  const [personalMeals] = useLocal(KEYS.meals, []);
  const [habits] = useLocal(KEYS.habits, []);
  const [habitEdits] = useLocal(KEYS.habitEdits, []);
  const [tasks] = useLocal(KEYS.tasks, []);
  const [taskEdits] = useLocal(KEYS.taskEdits, []);
  const [workouts] = useLocal(KEYS.workouts, []);
  const [rpg] = useLocal(KEYS.rpg, []);
  const [personalExercises] = useLocal(KEYS.exercises, []);

  const [syncOpen,setSyncOpen]=useState(false);
  const sync=usePrivateSync();
  useEffect(()=>{const fn=()=>setHabitTaps(readHabitTaps());window.addEventListener('arc-sync',fn);return()=>window.removeEventListener('arc-sync',fn);},[]);
  const online = useOnline();
  const offlineReady = useOfflineReady();
  const update = useAppUpdate((j) => { setData(j); setError(null); });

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

  if (error) return (
    <div className="p-8 text-rose-300 pt-[max(2rem,env(safe-area-inset-top))]">
      Не удалось загрузить данные сайта (нужен хотя бы один заход с интернетом). {error}
      <div className="mt-4"><RefreshButton busy={update.busy} onRefresh={update.onRefresh} /></div>
      <UpdateToast toast={update.toast} />
    </div>
  );
  if (!data) return <div className="min-h-screen flex items-center justify-center text-slate-400"><Snowflake className="animate-spin mr-2" size={18} /> Загрузка…</div>;

  const view = profileOverlay(applyMeals(applyHabitTaps(applyPersonal(data,{habits,habitEdits,tasks,taskEdits,workouts,exercises:[...RPG_EXERCISES,...STARTERS.filter(s=>!RPG_EXERCISES.some(r=>r.id===s.id)).map(e=>({...e,metric:'reps',unit:'повт.'})),...personalExercises]}), habitTaps), personalMeals),rpg);
  const model = buildModel(view);
  const { meta } = view;
  const onToggleHabit = (habit) => {
    const today = model.today;
    const current = model.get(today)?.habits?.[habit.id];
    setHabitTaps(writeHabitTap(today, habit.id, nextHabitValue(habit, current)));
  };
  const tabs = hideFinance ? TABS.filter((t) => t.id !== 'finance') : TABS;
  const Active = (tabs.find((t) => t.id === tab) || tabs[0]).C;
  const season=seasonConfig(rpg,model.today),seasonDayNumber=diffDays(season.startDate,model.today)+1;
  const oldDayLabel = model.dayNum < 1 ? `Старт через ${1 - model.dayNum} дн.` : model.dayNum > meta.durationDays ? `Арка завершена` : `День ${model.dayNum} из ${meta.durationDays}`;

  const dayLabel=rpg.some(r=>r.id==='season-settings')?seasonDayNumber<1?'Сезон ещё не начался':seasonDayNumber>season.durationDays?'Сезон завершён':`День ${seasonDayNumber} из ${season.durationDays}`:oldDayLabel;
  return (
    <div className="min-h-screen pb-32 md:pb-10">
      {syncOpen && <SyncPanel sync={sync} onClose={()=>setSyncOpen(false)} />}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#070b14]/75 border-b border-white/[.06] pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 h-14 md:h-16 flex items-center gap-3">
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
              <a key={t.id} href={`#/${t.id}`} aria-current={tab===t.id?"page":undefined}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition whitespace-nowrap ${tab === t.id ? 'bg-white/[.08] text-white' : 'text-slate-400 hover:text-slate-100 hover:bg-white/[.04]'}`}>
                <t.icon size={16} className={tab === t.id ? 'text-sky-400' : ''} />{t.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 shrink-0">
            <div className="text-right text-xs text-slate-400 hidden lg:block pr-1">
              <div className="text-slate-300">{fmtLong(model.today)}</div>
              <div>Алматы</div>
            </div>
            <button className="wa-button wa-small" onClick={()=>setSyncOpen(true)} aria-label="Синхронизация и резервные копии" title={sync.status}>⇄{sync.config&&<span className="text-[10px]">{sync.busy?'…':'•'}</span>}</button>
            <RefreshButton busy={update.busy} onRefresh={update.onRefresh} />
          </div>
        </div>
        <UpdateBanner waiting={update.waiting} onApply={update.onApply} />
        <div role="status" className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 border-t text-xs py-1.5 px-3 text-center ${online?'bg-emerald-500/5 border-white/5 text-slate-300':'bg-amber-500/15 border-amber-400/20 text-amber-200'}`}>
          <span className="inline-flex items-center gap-1">{offlineReady==='ready'?<>✓ Готово офлайн</>:offlineReady==='unsupported'?'Офлайн-установка не поддерживается':'Подготовка офлайн — оставьте сайт открытым'}</span>
          <InstallPanel ready={offlineReady} online={online}/>
          {!online&&<span className="inline-flex items-center gap-1"><WifiOff size={13}/> Нет сети · записи на устройстве</span>}
          {sync.config?<button onClick={()=>setSyncOpen(true)} className={sync.pending?'text-amber-300 underline':'text-emerald-300'}>{sync.pending?'Ожидает синхронизации':sync.busy?'Синхронизация…':sync.status}</button>:<button onClick={()=>setSyncOpen(true)} className="text-slate-400 underline">Синхронизация не подключена</button>}
        </div>
      </header>
      <UpdateToast toast={update.toast} />

      <main className="max-w-7xl mx-auto px-4 pt-5 md:pt-8">
        <Active data={view} model={model} onToggleHabit={onToggleHabit} />
        <footer className="mt-10 text-center text-xs text-slate-600">
          Обновлено: {meta.lastUpdated ? new Date(meta.lastUpdated).toLocaleString('ru-RU', { timeZone: 'Asia/Almaty', dateStyle: 'medium', timeStyle: 'short' }) : '—'} · Winter Arc ❄️
        </footer>
      </main>

      {/* Нижняя навигация для телефона */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0a101d]/90 backdrop-blur-xl border-t border-white/[.08] pb-[env(safe-area-inset-bottom)]">
        <div className="grid" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
          {tabs.map((t) => (
            <a key={t.id} href={`#/${t.id}`} aria-current={tab===t.id?"page":undefined} className={`flex flex-col items-center gap-0.5 py-2 px-0.5 text-[9px] leading-none min-w-0 ${tab === t.id ? 'text-sky-300' : 'text-slate-500'}`}>
              <t.icon size={18} />
              <span className="truncate max-w-full">{t.label}</span>
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
