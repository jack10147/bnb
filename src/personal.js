import { useEffect, useState } from 'react';
export const KEYS={meals:'winter-arc-meals-v2',programs:'winter-arc-programs-v2',schedule:'winter-arc-schedule-v2',exercises:'winter-arc-exercises-v2',recipes:'winter-arc-recipes-v2',habit:'winter-arc-habit-taps',tasks:'winter-arc-my-tasks',expenses:'winter-arc-expenses',wallet:'winter-arc-wallet-topups'};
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
export function restore(s){validateBackup(s);for(const [k,v] of Object.entries(s.values)){if(Object.values(KEYS).includes(k))localStorage.setItem(k,JSON.stringify(v));}window.dispatchEvent(new Event('arc-sync'));}
export function download(name,body,type='application/json'){const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
