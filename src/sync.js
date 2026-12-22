import {KEYS,snapshot,restore,read,uid,validateBackup} from './personal.js';
export const META='winter-arc-sync-revisions-v3', CONFIG='winter-arc-sync-config-v3';
const valid=new Set(Object.values(KEYS));
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const safe=k=>typeof k==='string'&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function flatten(values){const records={};for(const [key,v] of Object.entries(values||{})){
 if(!valid.has(key))continue;
 if(key===KEYS.habit){for(const [day,items] of Object.entries(v||{}))if(safe(day)&&plain(items))for(const [id,x] of Object.entries(items))if(safe(id))records[JSON.stringify([key,day,id])]=x;}
 else if(key===KEYS.schedule){for(const [id,x] of Object.entries(v||{}))if(safe(id))records[JSON.stringify([key,id])]=x;}
 else if(Array.isArray(v)){for(const row of v)if(plain(row)&&safe(String(row.id)))records[JSON.stringify([key,String(row.id)])]=row;}
 }return records;}
function getPath(k){try{const p=JSON.parse(k);if(!Array.isArray(p)||!valid.has(p[0])||!p.slice(1).every(safe)||p.length!==(p[0]===KEYS.habit?3:2))return null;return p;}catch{return null;}}
export function fromV1(snapshot){validateBackup(snapshot);return Object.fromEntries(Object.entries(flatten(snapshot.values)).map(([k,value])=>[k,{value,t:0,device:'legacy'}]));}
export function capture(previous,values,device,now=Date.now()){const records={...previous},next=flatten(values),max=Math.max(now,...Object.values(previous).map(r=>r.t||0))+1;
 for(const [key,value] of Object.entries(next))if(!records[key]||records[key].deleted||!same(records[key].value,value))records[key]={value,t:records[key]?max:now,device};
 for(const key of Object.keys(previous))if(!(key in next)&&!previous[key].deleted)records[key]={deleted:true,t:max,device};
 return records;
}
export function parseRemote(s){if(s.version===1)return fromV1(s);if(s.version!==2||!plain(s.records))throw Error('Неверный формат синхронизации.');const out={};for(const [k,r] of Object.entries(s.records)){
 if(!getPath(k)||!plain(r)||!Number.isFinite(r.t)||r.t<0||typeof r.device!=='string')throw Error('Неверная запись синхронизации.');
 const path=getPath(k);if(r.deleted!==true&&path[0]!==KEYS.habit&&path[0]!==KEYS.schedule&&(!plain(r.value)||String(r.value.id)!==path[1]))throw Error('Неверная запись синхронизации.');
 out[k]=r;
 }return out;}
export function mergeRecords(a,b){const out={...a};for(const [key,r] of Object.entries(b)){const old=out[key];if(!old||r.t>old.t||(r.t===old.t&&r.device>old.device)||(r.t===old.t&&r.device===old.device&&r.deleted&&!old.deleted))out[key]=r;}return out;}
export function asBackup(records){const values={};for(const key of valid)values[key]=[KEYS.habit,KEYS.schedule].includes(key)?{}:[];
 for(const [k,r] of Object.entries(records)){const p=getPath(k);if(!p||r.deleted)continue;const [key,a,b]=p;if(key===KEYS.habit){values[key][a]??={};values[key][a][b]=r.value;}else if(key===KEYS.schedule)values[key][a]=r.value;else values[key].push(r.value);}return {version:1,values};}
function encode(v){const bytes=new TextEncoder().encode(JSON.stringify(v));let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.slice(i,i+8192));return btoa(raw);}
function decode(v){return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(v.replace(/\s/g,'')),c=>c.charCodeAt(0))));}
export function canonical(records){return JSON.stringify(Object.fromEntries(Object.entries(records).sort(([a],[b])=>a.localeCompare(b))));}
export async function exchange({repo,token},local,fetcher=fetch,signal){
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw Error('Неверное имя репозитория.');
 const root='https://api.github.com/repos/'+repo,headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'};
 const req=(url,args={})=>fetcher(url,{headers,signal,...args});
 const info=await req(root);if(!info.ok)throw Error('Нет доступа к репозиторию.');
 if((await info.json()).private!==true)throw Error('Синхронизация разрешена только с приватным репозиторием.');
 const path=root+'/contents/winter-arc-private.json', response=await req(path);let sha,remote={};
 if(response.ok){const j=await response.json();sha=j.sha;remote=parseRemote(decode(j.content));}
 else if(response.status!==404)throw Error('Не удалось прочитать данные.');
 const merged=mergeRecords(local,remote);
 if(!response.ok||canonical(remote)!==canonical(merged)){
  const write=await req(path,{method:'PUT',body:JSON.stringify({message:'Sync private dashboard',content:encode({version:2,records:merged}),...(sha?{sha}:{})})});
  if(!write.ok)throw Error(write.status===409||write.status===422?'Конфликт версии — повторим позже.':'Не удалось сохранить приватные данные.');
 }
 return merged;
}
export function localState(){const meta=read(META,{device:uid(),records:{}});return meta;}
export function captureLocal(meta=localState()){
 const existed=read(META,null),records=capture(meta.records,snapshot().values,meta.device,existed?Date.now():0);
 const changed=canonical(records)!==canonical(meta.records);
 const next={...meta,records,pending:Boolean(meta.pending||changed)};
 if(!existed||!same(meta,next))localStorage.setItem(META,JSON.stringify(next));
 return next;
}
export function applyMerged(meta){
 const old=snapshot(),backup=asBackup(meta.records),previous=localStorage.getItem(META),changed=!same(old.values,backup.values);
 // Keep the revision metadata and local entry writes consistent. If browser
 // storage is full, leave prior records in place and retry rather than
 // converting a failed restore into deletion tombstones.
 localStorage.setItem(META,JSON.stringify(meta));
 try{if(changed)restore(backup,{notify:false});}
 catch(err){try{if(previous===null)localStorage.removeItem(META);else localStorage.setItem(META,previous);}catch{}throw err;}
 if(changed)window.dispatchEvent(new Event('arc-sync'));
}
