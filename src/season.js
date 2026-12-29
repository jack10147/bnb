import {addDays,diffDays,dayNutrition,dayHabits,dayTasks,setValue} from './lib.js';

export const SEASON_ID='season-settings';
export const SEASON_DEFAULTS={id:SEASON_ID,kind:'season-settings',startDate:'',durationDays:60,waterMl:2500,sleepMin:7.5,sleepMax:8,wakeTime:'07:00'};
export const dayId=date=>'season-day:'+date;
export const seasonConfig=(rows,today)=>({...SEASON_DEFAULTS,startDate:rows.find(r=>r.id==='profile')?.date||today,...rows.find(r=>r.id===SEASON_ID&&r.kind==='season-settings')});
export const seasonDay=(rows,date)=>rows.find(r=>r.id===dayId(date)&&r.kind==='season-day')||{id:dayId(date),kind:'season-day',date,waterMl:0,skipped:[]};
export function upsert(rows,record){return [...rows.filter(r=>r.id!==record.id),record]}
export function dateRange(from,to){if(!from||!to||from>to)return [];const days=Math.min(3660,diffDays(from,to)+1);return Array.from({length:Math.max(0,days)},(_,i)=>addDays(from,i));}
export function dailyMetrics({date,data,model,rpg,config,cardio}){
 const day=model.get(date)||{},record=seasonDay(rpg,date),meals=day.nutrition?.meals||[],n=dayNutrition(day),tasks=dayTasks(day),habits=dayHabits(day,data.habits||[]);
 const strength=day.workout?.sessions?.some(w=>w.exercises?.some(e=>e.sets?.length))||(!day.workout?.sessions&&day.workout?.exercises?.some(e=>e.sets?.length));
 const routine=rpg.some(r=>r.kind==='routine-log'&&r.date===date&&r.doneIds?.length);
 const activity=Boolean(strength||routine||cardio.some(r=>r.date===date&&Number(r.durationMin||r.minutes)>0));
 const water=Number(record.waterMl)||0,sleep=record.sleepHours==null?null:Number(record.sleepHours);
 const protein=meals.some(m=>Number.isFinite(m.protein))?n?.protein??null:null;
 // Reward logged constructive activity, never volume, calorie restriction, or loss rate.
 // A single capped reward for each dimension/day. Recovery can exceed the target without penalty.
 const attributes={movement:activity?20:0,nutrition:meals.length?10:0,recovery:sleep!=null&&sleep>=config.sleepMin?10:0,hydration:water>=config.waterMl?10:0,discipline:Math.min(tasks.done,5)*4+Math.min(habits.done,5)*2};
 return {date,weight:day.weight??null,protein,meals:meals.length,tasks:tasks.done,habits:habits.done,water:rpg.some(r=>r.id===dayId(date))?record.waterMl??null:null,sleep,wake:record.wakeTime||null,activity,attributes,xp:Object.values(attributes).reduce((a,b)=>a+b,0)};
}
export function activeStreak(series,today){let count=0;for(let i=series.length-1;i>=0;i--){const d=series[i];if(i===series.length-1&&d.date===today&&!d.xp)continue;if(!d.xp)break;count++;}return count;}
export function exerciseTotals(data,model,ex){
 const series=[]; for(const date of model.allDates.filter(d=>d<=model.today)){
  const e=data.days[date]?.workout?.exercises?.find(e=>e.id===ex.id);if(!e?.sets?.length)continue;
  const sets=e.sets.filter(s=>Object.values(s).some(v=>Number(v)>0)); if(!sets.length)continue;
  const values=sets.map(s=>setValue(s,ex.metric)).filter(v=>v!=null&&Number.isFinite(Number(v))).map(Number);
  series.push({date,sets:sets.length,reps:sets.reduce((s,x)=>s+(Number(x.reps)||0),0),seconds:sets.reduce((s,x)=>s+(Number(x.seconds)||0),0),minutes:sets.reduce((s,x)=>s+(Number(x.timeMin)||0),0),distance:sets.reduce((s,x)=>s+(Number(x.distanceKm)||0),0),best:values.length?Math.max(...values):null});
 }
 const sum=rows=>Object.fromEntries(['sets','reps','seconds','minutes','distance'].map(key=>[key,rows.reduce((s,r)=>s+r[key],0)]));
 return {series,life:sum(series),week:sum(series.filter(r=>r.date>=addDays(model.today,-6))),best:Math.max(0,...series.map(r=>r.best||0))};
}
