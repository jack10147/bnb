import { useEffect, useState } from 'react';
export const KEYS={meals:'winter-arc-meals-v2',programs:'winter-arc-programs-v2',schedule:'winter-arc-schedule-v2',exercises:'winter-arc-exercises-v2',recipes:'winter-arc-recipes-v2',habit:'winter-arc-habit-taps',tasks:'winter-arc-my-tasks',expenses:'winter-arc-expenses',wallet:'winter-arc-wallet-topups',habits:'winter-arc-custom-habits-v3',workouts:'winter-arc-workouts-v3',cardio:'winter-arc-cardio-v3',habitEdits:'winter-arc-habit-edits-v3',taskEdits:'winter-arc-task-edits-v3',rpg:'winter-arc-rpg-v1'};
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export function read(key,fallback){try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch {return fallback;}}
export function useLocal(key,fallback){
 const [value,setValue]=useState(()=>read(key,fallback));
 useEffect(()=>{ const on=()=>setValue(read(key,fallback)); window.addEventListener('storage',on);window.addEventListener('arc-sync',on);return()=>{window.removeEventListener('storage',on);window.removeEventListener('arc-sync',on);}; },[key]);
 const update=next=>{const v=typeof next==='function'?next(read(key,fallback)):next;try{localStorage.setItem(key,JSON.stringify(v));setValue(v);window.dispatchEvent(new Event('arc-sync'));}catch{alert('Не удалось сохранить: проверьте память браузера.');}};
 return [value,update];
}
export function applyMeals(data,rows){
 const days={...data.days};for(const row of rows){let day=days[row.date]||{};let base=day.nutrition||{};const meals=[...(base.meals||[])];if(!meals.length && base.calories!=null && base.calories!==''){meals.push({type:'Сводка',name:'Ранее записано (БЖУ неизвестны)',kcal:Number(base.calories)||0});}
 days[row.date]={...day,nutrition:{...base,meals:[...meals,row]}};}
 return {...data,days};
}
export function snapshot(){const values={};for(const key of Object.values(KEYS)){const v=read(key,null);if(v!==null)values[key]=v;}return {version:1,values};}
const merge=(a,b)=>{if(Array.isArray(a)&&Array.isArray(b)){const m=new Map(a.map(v=>[v.id,v]));for(const v of b)if(!m.has(v.id))m.set(v.id,v);return [...m.values()];}
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const out={...b};for(const k of Object.keys(a))out[k]=k in b?merge(a[k],b[k]):a[k];return out;}return a??b;};
export function validateBackup(s){if(s?.version!==1||!s.values||typeof s.values!=='object')throw Error('Неверный формат резервной копии.');for(const [k,v] of Object.entries(s.values))if(Object.values(KEYS).includes(k)){const isMap=[KEYS.schedule,KEYS.habit].includes(k);if(isMap?(!v||typeof v!=='object'||Array.isArray(v)):(!Array.isArray(v)||v.some(r=>!r||typeof r!=='object'||!r.id)))throw Error('Неверный формат данных.');}return s;}
export function mergeBackup(remote){validateBackup(remote);const local=snapshot();const values={};for(const k of Object.values(KEYS)){if(k in local.values||k in remote.values)values[k]=merge(local.values[k],remote.values[k]);}return {version:1,values};}
export function restore(s,{notify=true}={}){
 validateBackup(s);const previous=[];
 try{for(const [k,v] of Object.entries(s.values)){if(!Object.values(KEYS).includes(k))continue;const raw=JSON.stringify(v),before=localStorage.getItem(k);if(raw===before)continue;previous.push([k,before]);localStorage.setItem(k,raw);}}
 catch(err){for(const [k,old] of previous.reverse()){try{if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old);}catch{}}throw err;}
 if(notify)window.dispatchEvent(new Event('arc-sync'));
}
export function download(name,body,type='application/json'){const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}

// Personal additions overlay the shipped dataset; the public source is never written.
export function applyPersonal(data,{habits=[],habitEdits=[],tasks=[],taskEdits=[],workouts=[],exercises=[]}={}){
 const days={...data.days};
 const hEdits=new Map(habitEdits.map(x=>[x.id,x]));
 const allHabits=[...(data.habits||[]).map(h=>({...h,...hEdits.get(h.id)})),...habits];
 const tEdits=new Map(taskEdits.map(x=>[x.id,x]));
 const current=(data.taskList?.items||[]).map(t=>({...t,...tEdits.get(String(t.id||t.title))}));
 for(const t of tasks){const d=days[t.date]||{};days[t.date]={...d,tasks:[...(d.tasks||[]),t]};}
 for(const t of current){if(t.date){const d=days[t.date]||{};days[t.date]={...d,tasks:(d.tasks||[]).map(x=>(x.id||x.title)===(t.id||t.title)?{...x,done:t.done,title:t.title}:x)};}}
 for(const row of workouts){const d=days[row.date]||{},old=d.workout;
   const sessions=old?.sessions|| (old?[{...old,id:'base:'+row.date}]:[]);
   const all=[...sessions,row], byId=new Map();
   for(const w of all)for(const e of w.exercises||[]){const item=byId.get(e.id)||{id:e.id,sets:[]};item.sets.push(...(e.sets||[]));byId.set(e.id,item);}
   days[row.date]={...d,workout:{type:all.map(x=>x.type).join(' · '),durationMin:all.reduce((n,x)=>n+(Number(x.durationMin)||0),0),exercises:[...byId.values()],sessions:all}};
 }
 const ex=new Map((data.exercises||[]).map(e=>[e.id,e])); for(const e of exercises)if(!ex.has(e.id))ex.set(e.id,e);
 const goals=applyGoalEdits(data.goals,taskEdits);
 return {...data,goals,days,habits:allHabits,exercises:[...ex.values()],taskList:{...data.taskList,items:current}};
}

// A goal definition is a namespaced private edit record, independent of stage progress.
// Keep old snapshots/clients compatible; deleted definitions remain restorable.
export function applyGoalEdits(goals, edits=[]){
 if(!goals)return goals;
 const periods=['month','sixMonth'],entries=new Map(),stageEdits=new Map(edits.map(r=>[r.id,r]));
 for(const period of periods)for(const goal of goals[period]||[])entries.set(goal.id,{goal,period});
 for(const rec of edits){
  if(typeof rec?.id!=='string'||!rec.id.startsWith('goaldef:'))continue;
  const id=rec.id.slice(8),g=rec.goal;
  if(rec.deleted===true){entries.delete(id);continue;}
  if(!g||g.id!==id||typeof g.title!=='string'||!g.title.trim()||!periods.includes(rec.period))continue;
  if(g.kind==='roadmap'&&(!Array.isArray(g.stages)||!g.stages.length||g.stages.some(s=>!s||typeof s.id!=='string'||typeof s.title!=='string')))continue;
  entries.set(id,{goal:g,period:rec.period});
 }
 const out={...goals,month:[],sixMonth:[]};
 for(const {goal:g,period} of entries.values()){
  const current=g.kind==='roadmap'&&g.stages?.length?g.stages.reduce((sum,stage)=>sum+Math.max(0,Math.min(100,Number(stageEdits.get(`roadmap:${g.id}:${stage.id}`)?.progress)||0)),0)/g.stages.length:g.current;
  out[period].push({...g,current});
 }
 return out;
}
