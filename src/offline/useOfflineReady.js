import {useEffect,useState} from 'react';
export default function useOfflineReady(){
 const [state,setState]=useState('preparing');
 useEffect(()=>{
  if(!('serviceWorker' in navigator)){setState('unsupported');return;}
  let active=true,sequence=0,timer;
  const check=()=>{
    const id=++sequence;const controller=navigator.serviceWorker.controller;
    if(!controller){setState('preparing');return;}
    const channel=new MessageChannel();let done=false;
    const finish=ready=>{if(done)return;done=true;channel.port1.close();if(active&&id===sequence)setState(ready?'ready':'preparing');};
    channel.port1.onmessage=e=>finish(e.data?.ready===true);
    try{controller.postMessage({type:'OFFLINE_STATUS'},[channel.port2]);}catch{finish(false);}
    setTimeout(()=>finish(false),5000);
  };
  navigator.serviceWorker.ready.then(()=>{if(active)check();}).catch(()=>{});
  check();navigator.serviceWorker.addEventListener('controllerchange',check);
  window.addEventListener('online',check);window.addEventListener('pageshow',check);
  const visible=()=>{if(document.visibilityState==='visible')check();};
  document.addEventListener('visibilitychange',visible);
  timer=setInterval(check,30000);
  return()=>{active=false;clearInterval(timer);navigator.serviceWorker.removeEventListener('controllerchange',check);window.removeEventListener('online',check);window.removeEventListener('pageshow',check);document.removeEventListener('visibilitychange',visible);};
 },[]);
 return state;
}
