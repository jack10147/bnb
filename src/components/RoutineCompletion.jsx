import React from 'react';
import {logFor,toggleRoutineCompletion} from '../routines.js';

// A manual completion is a real user assertion, not a guessed duration or repetitions.
export default function RoutineCompletion({routine,date,today,rows,setRows,disabled=false,compact=false}){
 const old=logFor(rows,date,routine.id),complete=old?.status==='completed';
 return <label className={'routine-completion'+(compact?' compact':'')}>
  <input type="checkbox" checked={complete} disabled={disabled||!date||date>today||(complete&&!old.manualCompletion)} aria-label={'Выполнено: '+routine.title} onChange={()=>setRows(s=>toggleRoutineCompletion(s,date,routine))}/>
  <span>{complete?'Выполнено':'Выполнено без таймера'}{!compact&&<small>{complete?'Сохранено в истории дня.':'Уже сделали комплекс? Отметьте здесь.'}</small>}</span>
 </label>;
}
