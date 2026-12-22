import {useState,useRef,useEffect} from 'react';
import {KEYS,read} from '../personal.js';
import {CONFIG,captureLocal,applyMerged,exchange,mergeRecords,canonical,localState} from '../sync.js';
const localKeys=new Set(Object.values(KEYS));
const waitingText='Ожидает синхронизации · сохранено на устройстве';
export default function usePrivateSync(){
 const [config,setConfig]=useState(()=>read(CONFIG,null)),[status,setStatus]=useState('Синхронизация не подключена'),[last,setLast]=useState(()=>{const t=localState().last;return t?new Date(t):null}),[busy,setBusy]=useState(false),[pending,setPending]=useState(()=>Boolean(localState().pending));
 const runRef=useRef(null),cancelRef=useRef(null);
 const connect=(next,remember)=>{if(remember)localStorage.setItem(CONFIG,JSON.stringify(next));else localStorage.removeItem(CONFIG);setConfig(next);};
 const disconnect=()=>{cancelRef.current?.abort();localStorage.removeItem(CONFIG);setConfig(null);setStatus('Отключено. Данные остались на устройстве.');setBusy(false);};
 useEffect(()=>{
  if(!config){runRef.current=null;return;}
  let active=true,timer,failures=0,underway=false,queued=false;
  const capture=()=>{try{const data=captureLocal();setPending(Boolean(data.pending));return data;}catch(e){setStatus('Записи сохранены локально, очередь недоступна');throw e;}};
  const run=async()=>{
    if(!active)return;if(underway){queued=true;return;}
    let before;try{before=capture();}catch{return;}
    if(!navigator.onLine){setBusy(false);setStatus(before.pending?waitingText:'Нет сети · данные доступны офлайн');return;}
    underway=true;setBusy(true);setStatus('Синхронизация…');const ctrl=new AbortController();cancelRef.current=ctrl;
    try{
      const remote=await exchange(config,before.records,fetch,ctrl.signal);if(!active)return;
      const after=capture();const records=mergeRecords(after.records,remote);
      const again=canonical(records)!==canonical(remote),time=Date.now();
      applyMerged({...after,records,pending:again,last:time});failures=0;setLast(new Date(time));setPending(again);setStatus(again?waitingText:'Синхронизировано');if(again)queued=true;
    }catch(e){if(active){failures++;const now=localState();setPending(Boolean(now.pending));setStatus(!navigator.onLine?(now.pending?waitingText:'Нет сети · данные доступны офлайн'):'Локально сохранено · '+e.message);}}
    finally{underway=false;if(active){setBusy(false);clearTimeout(timer);if(navigator.onLine)timer=setTimeout(run,queued?1200:Math.min(300000,30000*2**Math.min(failures,4)));queued=false;}}
  };
  const trigger=()=>{if(!active)return;let now;try{now=capture();}catch{return;}if(!navigator.onLine){clearTimeout(timer);setStatus(now.pending?waitingText:'Нет сети · данные доступны офлайн');return;}if(now.pending)setStatus(waitingText);if(underway){queued=true;return;}clearTimeout(timer);timer=setTimeout(run,800);};
  const storage=e=>{if(!e.key||localKeys.has(e.key))trigger();};
  const offline=()=>{cancelRef.current?.abort();trigger();};
  const visibility=()=>{if(document.visibilityState==='visible')trigger();else {try{capture();}catch{}}};
  runRef.current=run;run();
  window.addEventListener('arc-sync',trigger);window.addEventListener('storage',storage);window.addEventListener('online',trigger);window.addEventListener('offline',offline);window.addEventListener('focus',trigger);window.addEventListener('pageshow',trigger);document.addEventListener('visibilitychange',visibility);
  return()=>{active=false;clearTimeout(timer);cancelRef.current?.abort();window.removeEventListener('arc-sync',trigger);window.removeEventListener('storage',storage);window.removeEventListener('online',trigger);window.removeEventListener('offline',offline);window.removeEventListener('focus',trigger);window.removeEventListener('pageshow',trigger);document.removeEventListener('visibilitychange',visibility);};
 },[config]);
 return {config,status,last,busy,pending,connect,disconnect,run:()=>runRef.current?.()};
}
