import React,{useState} from 'react';
import {Image,Play} from 'lucide-react';
// Vite enumerates shipped files; missing art never generates broken network requests.
const bundled=__RPG_ASSETS__;
export function exerciseMedia(ex){
 const explicit=ex?.image||ex?.media;
 if(explicit&&(/^(https:\/\/|sport\/)/i.test(explicit)))return {url:/^https:\/\//i.test(explicit)?explicit:import.meta.env.BASE_URL+explicit,external:/^https:\/\//i.test(explicit)};
 const id=ex?.mediaId||ex?.id;
 const file=bundled.find(p=>p.match(new RegExp('/'+String(id||'').replace(/[^a-z0-9-]/gi,'')+'\\.(webp|png|jpg|jpeg)$','i')))||bundled.find(p=>p.endsWith('/'+id+'.gif'))||bundled.find(p=>p.endsWith('/'+id+'.mp4'));
 return file?{url:import.meta.env.BASE_URL+file,external:false}:null;
}
export function movementMedia(ex){
 const id=ex?.mediaId||ex?.id;
 const file=bundled.find(p=>p.endsWith('/'+id+'.mp4'))||bundled.find(p=>p.endsWith('/'+id+'.webm'))||bundled.find(p=>p.endsWith('/'+id+'.gif'));
 return file?import.meta.env.BASE_URL+file:null;
}
export default function ExerciseVisual({ex,detail=false}){
 const m=exerciseMedia(ex),motion=detail?movementMedia(ex):null,[failed,setFailed]=useState(false),[external,setExternal]=useState(false);
 const media=motion||m?.url,video=/\.(mp4|webm)(?:[?#]|$)/i.test(media||'');
 if(!media||failed)return <div className="rpg-media-placeholder" role="img" aria-label={`Иллюстрация: ${ex?.name||'упражнение'} — готовится`}><Image size={22}/><span>Иллюстрация готовится</span>{ex?.advanced&&<small><Play size={10}/> GIF / видео тоже</small>}</div>;
 if(m?.external&&!external&&!detail)return <div className="rpg-media-placeholder"><Image size={18}/><span>Внешнее фото</span></div>;
 if(m?.external&&!external)return <button type="button" className="rpg-media-placeholder" onClick={e=>{e.stopPropagation();setExternal(true)}}><Image size={20}/><span>Внешнее фото · загрузить</span></button>;
 if(video&&detail)return <video className="rpg-exercise-media" src={media} controls playsInline preload="metadata" onError={()=>setFailed(true)}/>;
 if(video)return <div className="rpg-media-placeholder"><Play size={22}/><span>Открыть видео</span></div>;
 return <img className="rpg-exercise-media" src={media} alt={ex?.name||'Упражнение'} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>;
}
