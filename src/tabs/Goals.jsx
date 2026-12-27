import React, { useState } from 'react';
import { Target, Mountain, BookOpen, Monitor, Server, ArrowUpRight, ChevronDown, CheckCircle2, Circle, Clock, Route, Flag, Sparkles, Plus, Pencil, Trash2, RotateCcw } from 'lucide-react';
import { Card, Bar, Ring, SectionHeader, Empty } from '../components/ui.jsx';
import { fmtNum, fmtUsd, goalCurrent, goalProgress, goalTarget, fmtShort, diffDays, pct, isFinanceHidden, isMoneyGoal } from '../lib.js';
import { KEYS, useLocal } from '../personal.js';
import GoalEditor from '../components/GoalEditor.jsx';

const CAT = {
  'Спорт': { c: 'from-sky-400 to-cyan-300', chip: 'bg-sky-500/15 text-sky-300', hex: '#38bdf8' },
  'Работа': { c: 'from-emerald-400 to-teal-300', chip: 'bg-emerald-500/15 text-emerald-300', hex: '#34d399' },
  'Развитие': { c: 'from-violet-400 to-fuchsia-300', chip: 'bg-violet-500/15 text-violet-300', hex: '#a78bfa' },
  'Финансы': { c: 'from-emerald-400 to-teal-300', chip: 'bg-emerald-500/15 text-emerald-300', hex: '#34d399' },
  'Техника': { c: 'from-cyan-400 to-sky-300', chip: 'bg-sky-500/15 text-sky-300', hex: '#67e8f9' },
};
const cat = c => CAT[c] || { c: 'from-slate-400 to-slate-300', chip: 'bg-white/10 text-slate-300', hex:'#94a3b8' };
const THEME={learn:{icon:BookOpen,hex:'#b6f43a',label:'ОБУЧЕНИЕ'},mac:{icon:Monitor,hex:'#8ad9fd',label:'ПОКУПКА'},server:{icon:Server,hex:'#c4b5fd',label:'ИНФРАСТРУКТУРА'}};
const states=[{value:0,label:'Не начато'},{value:25,label:'Начато'},{value:50,label:'В процессе'},{value:75,label:'Проверка'},{value:100,label:'Завершено'}];
const getId=(goal,stage)=>`roadmap:${goal.id}:${stage.id}`;
const safePercent=v=>Math.max(0,Math.min(100,Number(v)||0));
const getPercent=(records,goal,stage)=>safePercent(records.get(getId(goal,stage))?.progress);
const getStatus=p=>states.find(s=>s.value===p)?.label||'В процессе';
const calcProgress=(records,g)=>Math.round(g.stages.reduce((a,s)=>a+getPercent(records,g,s),0)/Math.max(1,g.stages.length));

function GoalList({ goals, data, model, onEdit, onDelete }) {
  if (!goals?.length) return <Empty>Целей пока нет</Empty>;
  const show = (g,n) => (g.auto === 'financeUsd' ? fmtUsd(n) : `${fmtNum(n,1)} ${g.unit || ''}`.trim());
  return <div className="grid gap-3 sm:grid-cols-2">{goals.map(g=>{
    const target=goalTarget(g,data),cur=goalCurrent(g,data,model),p=goalProgress({...g,target},cur),k=cat(g.category);
    return <div key={g.id} className="goal-legacy">
      <div className="flex items-start gap-3"><Ring value={p} size={60} stroke={6} color={k.hex}><span className="text-xs font-semibold text-white">{Math.round(p)}%</span></Ring>
        <div className="min-w-0 flex-1"><div className={`chip ${k.chip}`}>{g.category}</div><p className="text-sm font-semibold text-white mt-1 break-words">{g.title}</p></div></div>
      {g.subtitle&&<p className="text-xs text-slate-400 mt-2 break-words">{g.subtitle}</p>}
      <Bar value={p} color={k.c} className="h-2 mt-3"/>
      <div className="grid grid-cols-3 gap-2 text-[11px] mt-3 text-slate-400">{[['Старт',show(g,g.start??0)],['Сейчас',show(g,cur)],['Цель',show(g,target)]].map(([a,b])=><div key={a}><span>{a}</span><div className="text-slate-100 font-semibold break-words">{b}</div></div>)}</div>
      {g.deadline&&<div className="text-xs text-slate-400 flex items-center gap-2 mt-3"><Clock size={13}/>{fmtShort(g.deadline)} · {Math.max(0,diffDays(model.today,g.deadline))} дн.</div>}
      <GoalActions goal={g} onEdit={onEdit} onDelete={onDelete}/>
    </div>;
  })}</div>;
}

function GoalActions({goal,onEdit,onDelete}){return <div className="goal-card-actions"><button type="button" className="goal-soft-button" onClick={()=>onEdit(goal)} aria-label={`Редактировать: ${goal.title}`}><Pencil size={14}/> Изменить</button><button type="button" className="goal-icon-button goal-danger" onClick={()=>onDelete(goal)} aria-label={`Удалить: ${goal.title}`}><Trash2 size={16}/></button></div>}

function ProjectCard({goal, records, selected, onSelect,onEdit,onDelete}){
  const t=THEME[goal.theme]||THEME.learn,Icon=t.icon,p=calcProgress(records,goal);
  const done=goal.stages.filter(s=>getPercent(records,goal,s)===100).length;
  const next=goal.stages.find(s=>getPercent(records,goal,s)<100);
  return <div className="goal-project-wrap"><button type="button" onClick={onSelect} aria-pressed={selected} className={`goal-project ${selected?'goal-selected':''}`} style={{'--goal-accent':t.hex}}>
    <div className="flex items-center justify-between gap-3 mb-4"><span className="goal-project-icon"><Icon size={23}/></span><span className="goal-eyebrow">{goal.id.startsWith('custom-')?goal.category.toUpperCase():t.label}</span></div>
    <h2 className="text-lg font-semibold text-white leading-snug break-words">{goal.title}</h2>
    <p className="text-xs mt-2 text-slate-400 leading-relaxed">{goal.subtitle}</p>
    <div className="flex flex-wrap gap-1.5 mt-3">{(goal.tags||[]).map(tag=><span key={tag} className="goal-tag">{tag}</span>)}</div>
    <div className="flex items-end justify-between mt-auto pt-5"><strong className="goal-percent">{p}<span>%</span></strong><span className="text-xs text-slate-400">{done}/{goal.stages.length} этапов</span></div>
    <div className="goal-segments" aria-label={`Прогресс ${p}%`}>{goal.stages.map(s=><span key={s.id}><i style={{width:`${getPercent(records,goal,s)}%`}}/></span>)}</div>
    <div className="goal-next"><span>{next?'Следующий этап':'Все этапы завершены'}</span><strong>{next?.title||'Готово!'}</strong><ArrowUpRight size={14}/></div>
  </button><GoalActions goal={goal} onEdit={onEdit} onDelete={onDelete}/></div>;
}

function Roadmap({goal,records,update}){
  const t=THEME[goal.theme]||THEME.learn,Icon=t.icon,p=calcProgress(records,goal);
  const [opened,setOpened]=useState(()=>goal.stages.find(s=>getPercent(records,goal,s)<100)?.id||goal.stages[0]?.id);
  return <section className="goal-roadmap mt-4" style={{'--goal-accent':t.hex}} aria-label={goal.title}>
    <div className="goal-roadmap-head"><div className="flex gap-3 items-start min-w-0"><span className="goal-project-icon shrink-0"><Icon size={22}/></span><div className="min-w-0"><div className="goal-eyebrow">ДОРОЖНАЯ КАРТА</div><h2 className="font-semibold text-lg md:text-xl text-white mt-1 break-words">{goal.title}</h2><p className="text-sm text-slate-400 mt-2">{goal.pace}{goal.deadline?` · до ${fmtShort(goal.deadline)}`:''}</p></div></div><Ring value={p} size={76} stroke={7} color={t.hex}><strong className="text-lg text-white">{p}%</strong><span className="text-[10px] text-slate-400">в целом</span></Ring></div>
    {goal.link&&/^https?:\/\//i.test(goal.link)&&<a href={goal.link} target="_blank" rel="noopener noreferrer" className="goal-reference"><ArrowUpRight size={16}/>{goal.linkLabel||'Открыть проект'}</a>}
    <div className="goal-stage-list">{goal.stages.map((stage,index)=>{
      const id=getId(goal,stage),rec=records.get(id)||{},progress=getPercent(records,goal,stage),open=opened===stage.id;
      return <div key={stage.id} className={`goal-stage ${progress===100?'goal-stage-done':''} ${open?'goal-stage-open':''}`}>
        <button type="button" aria-expanded={open} aria-controls={`stage-${stage.id}`} onClick={()=>setOpened(open?null:stage.id)} className="goal-stage-toggle">
          <span className="goal-stage-number">{progress===100?<CheckCircle2 size={21}/>:String(index+1).padStart(2,'0')}</span>
          <div className="min-w-0 flex-1"><span className="text-sm font-semibold text-white break-words">{stage.title}</span><div className="text-[11px] text-slate-400 mt-1">{stage.pace?`${stage.pace} · `:''}{getStatus(progress)}</div></div>
          <div className="goal-mini-progress"><span>{progress}%</span><div><i style={{width:`${progress}%`}}/></div></div><ChevronDown size={17} className={open?'rotate-180 shrink-0':'shrink-0'}/>
        </button>
        {open&&<div id={`stage-${stage.id}`} className="goal-stage-content">
          <p className="text-sm text-slate-200 leading-relaxed">{stage.description}</p>
          {stage.result&&<div className="goal-deliverable"><Flag size={16}/><div><span>Критерий завершения</span><p>{stage.result}</p></div></div>}
          <div className="goal-fields"><label className="goal-field"><span>Статус / прогресс этапа</span><select aria-label={`Статус: ${stage.title}`} value={progress} onChange={e=>update(id,{progress:Number(e.target.value)})}>{states.map(s=><option key={s.value} value={s.value}>{s.label} · {s.value}%</option>)}</select></label><label className="goal-field"><span>Заметки, ссылки и результат</span><textarea aria-label={`Заметки: ${stage.title}`} placeholder="Что сделано, какой следующий шаг…" maxLength={3000} rows={2} value={rec.note||''} onChange={e=>update(id,{note:e.target.value})}/></label></div>
        </div>}
      </div>;
    })}</div>
    <p className="text-xs text-slate-500 mt-3">Прогресс — среднее по этапам. Записи сохраняются на устройстве; при подключённой приватной синхронизации — и между устройствами.</p>
  </section>;
}

export default function Goals({data,model}){
  const visible=gs=>(isFinanceHidden(data)?(gs||[]).filter(g=>!isMoneyGoal(g)):gs||[]),month=visible(data.goals?.month),six=visible(data.goals?.sixMonth);
  const projects=[...month,...six].filter(g=>g.kind==='roadmap'&&g.stages?.length),legacyMonth=month.filter(g=>g.kind!=='roadmap'),legacySix=six.filter(g=>g.kind!=='roadmap');
  const [edits,setEdits]=useLocal(KEYS.taskEdits,[]), records=new Map(edits.map(r=>[r.id,r]));
  const [selectedId,setSelectedId]=useState(projects[0]?.id||null),selected=projects.find(g=>g.id===selectedId)||projects[0];
  const [editor,setEditor]=useState(null),[deleting,setDeleting]=useState(null);
  const periodOf=g=>month.some(x=>x.id===g.id)?'month':'sixMonth';
  const editGoal=g=>setEditor({goal:{...g,current:goalCurrent(g,data,model)},period:periodOf(g)});
  const deleteGoal=g=>setDeleting({goal:g,period:periodOf(g)});
  const archives=edits.filter(r=>r.id?.startsWith('goaldef:')&&r.deleted===true&&r.goal&&(!isFinanceHidden(data)||!isMoneyGoal(r.goal)));

  const progress=projects.length?Math.round(projects.reduce((a,g)=>a+calcProgress(records,g),0)/projects.length):0;
  const completed=projects.reduce((a,g)=>a+g.stages.filter(s=>getPercent(records,g,s)===100).length,0),total=projects.reduce((a,g)=>a+g.stages.length,0);
  const update=(id,patch)=>setEdits(old=>{const row=old.find(r=>r.id===id)||{id,progress:0,note:''};return [...old.filter(r=>r.id!==id),{...row,...patch,id}]});
  const persistGoal=(goal,period,deleted=false)=>update(`goaldef:${goal.id}`,{goal,period,deleted});
  const saveGoal=(goal,period)=>{persistGoal(goal,period);setSelectedId(goal.id);setEditor(null)};
  const mAvg=legacyMonth.length?Math.round(legacyMonth.reduce((a,g)=>a+goalProgress({...g,target:goalTarget(g,data)},goalCurrent(g,data,model)),0)/legacyMonth.length):0;
  return <div className="goals-shell">
    <SectionHeader title="Цели и проекты" subtitle="Куда двигаться, что уже сделано и какой шаг следующий" right={<button type="button" className="goal-add-button" onClick={()=>setEditor({period:'sixMonth'})}><Plus size={19}/> Новая цель</button>}/>
    {editor&&<GoalEditor key={editor.goal?.id||'new'} entry={editor} onSave={saveGoal} onClose={()=>setEditor(null)}/>}
    {deleting&&<div className="goal-modal-backdrop"><section className="goal-editor goal-delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="goal-delete-title"><div className="goal-editor-head"><h2 id="goal-delete-title">Удалить цель?</h2></div><div className="goal-editor-form"><p className="text-slate-100">«{deleting.goal.title}» исчезнет из активных целей. Её можно будет восстановить ниже, вместе с этапами и заметками.</p><div className="goal-editor-actions"><button type="button" className="goal-soft-button" onClick={()=>setDeleting(null)}>Отмена</button><button type="button" className="goal-delete-button" onClick={()=>{persistGoal(deleting.goal,deleting.period,true);setDeleting(null)}}>Удалить цель</button></div></div></section></div>}
    <section className="goal-hero"><div className="goal-hero-copy"><div className="goal-eyebrow"><Sparkles size={14}/> WINTER ARC / ROADMAP</div><h2>Большие цели.<br/>Конкретные шаги.</h2><p>От развития навыков до собственной инфраструктуры. Каждая цель разбита на измеримые этапы.</p></div><div className="goal-kpis"><div><Route size={18}/><strong>{projects.length}</strong><span>проекты</span></div><div><CheckCircle2 size={18}/><strong>{completed}<small>/{total}</small></strong><span>этапы</span></div><div><Target size={18}/><strong>{progress}%</strong><span>прогресс проектов</span></div></div></section>
    <div className="goal-section-heading"><h2>Стратегические цели</h2><span>Выбери карточку, чтобы раскрыть план</span></div>
    {projects.length?<><div className="goal-project-grid">{projects.map(g=><ProjectCard key={g.id} goal={g} records={records} selected={selected?.id===g.id} onSelect={()=>setSelectedId(g.id)} onEdit={editGoal} onDelete={deleteGoal}/>)}</div>{selected&&<Roadmap key={selected.id} goal={selected} records={records} update={update}/>}</>:<Card><Empty>Стратегических целей пока нет</Empty></Card>}
    <div className="goal-section-heading mt-7"><h2>Измеримые цели</h2><span>Вес, финансы, привычки и другие числовые показатели</span></div>
    <Card className="mb-3"><div className="flex items-center gap-3 mb-4"><Target size={20} className="text-sky-300"/><div className="flex-1"><h3 className="text-white font-semibold">Цели месяца</h3><p className="text-xs text-slate-400">{legacyMonth.length} цели · средний прогресс {mAvg}%</p></div><Ring size={52} stroke={5} value={mAvg}><span className="text-xs text-white">{mAvg}%</span></Ring></div><GoalList goals={legacyMonth} data={data} model={model} onEdit={editGoal} onDelete={deleteGoal}/></Card>
    {legacySix.length>0&&<Card><div className="flex items-center gap-2 mb-3"><Mountain size={20} className="text-violet-300"/><h3 className="text-white font-semibold">На полгода</h3></div><GoalList goals={legacySix} data={data} model={model} onEdit={editGoal} onDelete={deleteGoal}/></Card>}
    {archives.length>0&&<details className="goal-archive mt-5"><summary>Удалённые цели · {archives.length}</summary><div className="mt-2 space-y-2">{archives.map(rec=><div className="goal-archive-row" key={rec.id}><span>{rec.goal.title}</span><button type="button" className="goal-soft-button" onClick={()=>persistGoal(rec.goal,rec.period,false)}><RotateCcw size={15}/> Восстановить</button></div>)}</div></details>}
  </div>;
}
