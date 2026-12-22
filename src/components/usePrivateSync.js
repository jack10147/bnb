import {useState,useRef,useEffect} from 'react';
import {read} from '../personal.js';
import {CONFIG,META,captureLocal,applyMerged,exchange,mergeRecords} from '../sync.js';
export default function usePrivateSync(){
 const [config,setConfig]=useState(()=>read(CONFIG,null)),[status,setStatus]=useState('Синхронизация не подключена'),[last,setLast]=useState(null),[busy,setBusy]=useState(false);
 const runRef=useRef(null), cancelRef=useRef(null);
 const connect=(next,remember)=>{if(remember)localStorage.setItem(CONFIG,JSON.stringify(next));else localStorage.removeItem(CONFIG);setConfig(next);};
 const disconnect=()=>{cancelRef.current?.abort();localStorage.removeItem(CONFIG);setConfig(null);setStatus('Отключено. Данные остались на устройстве.');};
 useEffect(()=>{
  if(!config){runRef.current=null;return;}
  let active=true, timer, failures=0, underway=false, queued=false;
  const run=async()=>{if(!active)return;if(underway){queued=true;return;}if(!navigator.onLine){setStatus('Нет сети — изменения сохранены локально');return;}
    underway=true;setBusy(true);setStatus('Синхронизация…');const ctrl=new AbortController();cancelRef.current=ctrl;
    try{const before=captureLocal();const remote=await exchange(config,before.records,fetch,ctrl.signal);if(!active)return;const after=captureLocal();const records=mergeRecords(after.records,remote);applyMerged({device:after.device,records});failures=0;setLast(new Date());setStatus('Синхронизировано');}
    catch(e){if(active){failures++;setStatus('Локально сохранено · '+e.message);}}
    finally{underway=false;if(active){setBusy(false);clearTimeout(timer);timer=setTimeout(run,queued?1500:Math.min(300000,30000*2**Math.min(failures,4)));queued=false;}}
  };
  const trigger=()=>{if(underway){queued=true;return;}clearTimeout(timer);timer=setTimeout(run,800);};
  runRef.current=run;run();window.addEventListener('arc-sync',trigger);window.addEventListener('storage',trigger);window.addEventListener('online',trigger);window.addEventListener('focus',trigger);return()=>{active=false;clearTimeout(timer);cancelRef.current?.abort();window.removeEventListener('arc-sync',trigger);window.removeEventListener('storage',trigger);window.removeEventListener('online',trigger);window.removeEventListener('focus',trigger);};
 },[config]);
 return {config,status,last,busy,connect,disconnect,run:()=>runRef.current?.()};
}
