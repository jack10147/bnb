import React from 'react';
import {Sunrise,Activity,Dumbbell,CalendarDays,Timer,ChevronRight,Trophy,BarChart3} from 'lucide-react';
import {KEYS,useLocal} from '../personal.js';
import {datedPlan,ROUTINE_BY_ID,logFor} from '../routines.js';
import {fmtShort,parse} from '../lib.js';
import {SPORT_GROUPS} from '../sportNav.js';
import './sport-hub.css';
import RoutineCompletion from './RoutineCompletion.jsx';
const items=[
 ['morning','Утренняя зарядка','Разбудить тело · подвижность',Sunrise],
 ['cardio','Кардио','Интервалы, ходьба, домашний круг',Activity],
 ['warmup','Разминка','Подготовка суставов и мышц',Timer],
 ['plan','Силовые программы','Упражнения и план недели',Dumbbell],
 ['posture','Шея и осанка','Утро · день · вечер · укрепление',Activity],
 ['planner','Расписание','Назначить комплекс и отметить факт',CalendarDays]
];
const tile=(item,go)=>{const [id,label,sub,Icon]=item;return <button type="button" key={id} className="sport-hub-tile" onClick={()=>go(id)}><Icon size={23}/><div><b>{label}</b><small>{sub}</small></div><ChevronRight size={18}/></button>};
export function SportTop({route,navigate}){
 return <nav className="sport-hub-tabs" aria-label="Разделы спорта">{SPORT_GROUPS.map(g=><button type="button" key={g.id} aria-pressed={route.group===g.id} className={route.group===g.id?'sport-hub-active':''} onClick={()=>navigate(g.view,null,null,g.id)}>{g.label}</button>)}</nav>;
}
export function ProgramHub({navigate}){
 return <section className="card sport-hub-section"><small>ВСЕ ПРОГРАММЫ</small><h2>Выберите комплекс</h2><div className="sport-hub-list">{[items[3],items[0],items[4],items[1],items[2],items[5]].map(x=>tile(x,id=>navigate(id)))}</div></section>
}
export function WorkoutQuick({model,navigate}){
 const [rpg,setRpg]=useLocal(KEYS.rpg,[]),[programs]=useLocal(KEYS.programs,[]),[schedule]=useLocal(KEYS.schedule,{});
 const date=model.today, weekday=(parse(date).getUTCDay()+6)%7;
 const plan=datedPlan(rpg,date,weekday).map(id=>ROUTINE_BY_ID[id]).filter(Boolean),strength=programs.find(p=>p.id===schedule[date]);
 return <section className="card sport-hub-section"><div className="sport-hub-heading"><div><small>СЕГОДНЯ · {fmtShort(date)}</small><h2>Быстрый старт</h2></div><button className="wa-button" onClick={()=>navigate('planner',null,null,'training')}>План дня</button></div>
 {strength&&<p className="sport-hub-plan"><Dumbbell size={18}/> <span>Силовая по расписанию: <b>{strength.name}</b></span></p>}
 {plan.length>0&&<div className="sport-hub-plan-list">{plan.map(r=>{const log=logFor(rpg,date,r.id);return <div className="sport-hub-plan-row" key={r.id}><button onClick={()=>navigate(r.category,date,r.id,'training')}><span><small>{log?.status==='completed'?'✓ Выполнено':'По плану'}</small><b>{r.title}</b></span><ChevronRight size={16}/></button><RoutineCompletion routine={r} date={date} today={date} rows={rpg} setRows={setRpg} compact/></div>})}</div>}
 <div className="sport-hub-list">{[items[0],items[4],items[1],items[2]].map(x=>tile(x,id=>navigate(id,date,null,'training')))}</div></section>;
}
export function ProgressMenu({view,navigate}){
 return <section className="sport-hub-progress" aria-label="Прогресс">{[['rpg','Путь калистеники','Уровни, эмблемы, навыки и рекорды',Trophy],['stats','Статистика','Повторы, графики, вес и история',BarChart3]].map(item=>{const Icon=item[3];return <button type="button" key={item[0]} aria-pressed={view===item[0]} onClick={()=>navigate(item[0])} className="sport-hub-tile"><Icon size={20}/><div><b>{item[1]}</b><small>{item[2]}</small></div><ChevronRight size={16}/></button>})}</section>
}
export function SportBack({route,navigate}){
 if(route.view==='programs'||route.view==='log'||route.group==='library'||route.group==='progress')return null;
 return <button type="button" className="wa-button sport-hub-back" onClick={()=>navigate(route.group==='training'?'log':'programs')}>← {route.group==='training'?'К тренировке':'К программам'}</button>
}
