import React,{useEffect,useState} from 'react';
import {Download,X} from 'lucide-react';
import {createPortal} from 'react-dom';
export default function InstallPanel({ready,online}){
 const [prompt,setPrompt]=useState(null),[open,setOpen]=useState(false),[installed,setInstalled]=useState(()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);
 useEffect(()=>{
  const offer=e=>{e.preventDefault();setPrompt(e)};
  const done=()=>{setInstalled(true);setPrompt(null)};
  window.addEventListener('beforeinstallprompt',offer);window.addEventListener('appinstalled',done);
  return()=>{window.removeEventListener('beforeinstallprompt',offer);window.removeEventListener('appinstalled',done)};
 },[]);
 const install=async()=>{if(!prompt)return;try{await prompt.prompt();await prompt.userChoice}finally{setPrompt(null)}};
 return <><button type="button" className="inline-flex items-center gap-1 underline decoration-orange-400/60" onClick={()=>setOpen(v=>!v)} aria-expanded={open}><Download size={13}/>{installed?'Офлайн':'Установить офлайн'}</button>{open&&createPortal(<div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={()=>setOpen(false)}><section className="card wa-stack w-full max-w-md text-left max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Установка Winter Arc" onClick={e=>e.stopPropagation()}><div className="flex justify-between items-center gap-2"><h2 className="text-lg font-bold">Winter Arc офлайн</h2><button className="wa-button" aria-label="Закрыть" onClick={()=>setOpen(false)}><X size={16}/></button></div><p role="status">{ready==='ready'?'✓ Тренировки, иллюстрации и встроенные демонстрации сохранены на этом устройстве.':ready==='unsupported'?'Браузер не поддерживает офлайн-режим.':'Идёт загрузка файлов для офлайна. Оставьте сайт открытым с интернетом до отметки «Готово офлайн».'}</p>{prompt&&!installed&&<button type="button" className="wa-button wa-primary" onClick={install}>Установить приложение</button>}{!installed&&<><p><b>iPhone:</b> Safari → Поделиться → На экран «Домой».</p><p><b>Android:</b> Chrome → меню ⋮ → Установить приложение / Добавить на главный экран.</p><p><b>ПК:</b> Chrome или Edge → значок установки в адресной строке, либо меню браузера → Установить сайт как приложение.</p></>}<p>Откройте установленное приложение с интернетом один раз и дождитесь готовности. Записи сохраняются локально, синхронизация — при появлении сети. Внешние YouTube/TikTok/Instagram ссылки требуют интернет; браузер может удалить кэш при нехватке памяти.</p>{!online&&<small>Сейчас нет интернета.</small>}</section></div>,document.body)}</>;
}
