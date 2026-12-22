import React,{useState} from 'react';
import {snapshot,restore,mergeBackup,download,validateBackup} from '../personal.js';
export default function SyncPanel({onClose}){
 const [repo,setRepo]=useState(''),[token,setToken]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 async function sync(){
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return setStatus('Введите owner/repo личного приватного репозитория.');
  setBusy(true);setStatus('Проверяем доступ…');try{
   const root='https://api.github.com/repos/'+repo, headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'};
   const check=await fetch(root,{headers});if(!check.ok)throw Error('Нет доступа к репозиторию.');
   const info=await check.json();if(info.private!==true)throw Error('Репозиторий должен быть приватным!');
   const path=root+'/contents/winter-arc-private.json';const response=await fetch(path,{headers});
   let sha,merged=snapshot();if(response.ok){const j=await response.json();sha=j.sha;merged=mergeBackup(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g,'')),c=>c.charCodeAt(0)))));}else if(response.status!==404)throw Error('Не удалось прочитать данные.');
   if(!confirm('Объединить данные в личном приватном репозитории? При совпадении записи используются данные этого устройства. Удаления на другом устройстве сами не переносятся.'))return;
   const bytes=new TextEncoder().encode(JSON.stringify(merged));let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.slice(i,i+8192));
   const write=await fetch(path,{method:'PUT',headers,body:JSON.stringify({message:'Sync personal dashboard data',content:btoa(raw),...(sha?{sha}: {})})});
   if(!write.ok)throw Error(write.status===409?'Данные изменились на другом устройстве. Повторите.':'Не удалось сохранить: проверьте разрешение Contents Read and write.');
   restore(merged);setStatus('Синхронизация завершена. При необходимости обновите страницу.');
  }catch(e){setStatus(e.message);}finally{setBusy(false);}
 }
 return <div className="wa-overlay" role="dialog" aria-modal="true" aria-label="Синхронизация"><section className="card wa-modal"><div className="wa-heading"><h2>Данные и синхронизация</h2><button onClick={onClose} className="wa-button">Закрыть</button></div><p>Записи хранятся на устройстве. Экспортируйте их на другое устройство или вручную синхронизируйте через отдельный приватный репозиторий. Пароль и токены не включаются.</p><button className="wa-button wa-primary" onClick={()=>download('winter-arc-backup.json',JSON.stringify(snapshot(),null,2))}>Скачать резервную копию</button><label className="wa-label">Импорт с объединением<input type="file" accept=".json,application/json" onChange={async e=>{try{const f=e.target.files[0];if(f){const s=mergeBackup(JSON.parse(await f.text()));if(confirm('Объединить записи? При конфликте сохраняются записи этого устройства.')){restore(s);setStatus('Импорт завершён. Обновите страницу.');}}}catch(err){setStatus(err.message);}}}/></label><hr/><h3>Приватная синхронизация GitHub</h3><p>Создайте отдельный приватный репозиторий, добавьте персональный fine-grained токен с доступом только к нему (Contents: Read and write). Токен не сохраняется. Синхронизируйте на каждом устройстве; это не фоновые уведомления.</p><label className="wa-label">Репозиторий<input value={repo} onChange={e=>setRepo(e.target.value)} placeholder="owner/private-repo"/></label><label className="wa-label">Токен (только на время запроса)<input type="password" value={token} onChange={e=>setToken(e.target.value)} autoComplete="off"/></label><button disabled={busy||!token||!repo} onClick={sync} className="wa-button wa-primary">Синхронизировать</button><div role="status">{status}</div></section></div>
}
