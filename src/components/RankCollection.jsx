import {createPortal} from 'react-dom';
import React,{useEffect,useRef,useState} from 'react';
import {Check,Lock,Trophy,X,ChevronRight} from 'lucide-react';
import {PHASES} from '../rpg.js';
import {RANK_FAMILIES,RANK_LEVELS,rankSpec,rankStatus} from '../rankEmblems.js';
import RankEmblem from './RankEmblem.jsx';

const statusText={current:'Текущий',unlocked:'Открыт',locked:'Закрыт'};
function Status({state}){return <span className={'rank-state rank-state-'+state}>{state==='locked'?<Lock size={11}/>:state==='current'?<Trophy size={12}/>:<Check size={12}/>}<span>{statusText[state]}</span></span>}
export function RankHero({level,onCollection}){
 const rank=rankSpec(level);
 return <div className="rank-hero-emblem" style={{'--rank-accent':rank.accent}}>
  <RankEmblem key={level} level={level} animated className="rpg-rank-badge"/>
  <span className="rank-material">{rank.material}</span>
 </div>;
}
export function NextRank({level,onCollection}){
 const next=level+1;return <button type="button" className="rank-next" onClick={onCollection} aria-label={level===100?'Открыть коллекцию эмблем':'Следующая эмблема — уровень '+next+'; открыть коллекцию'}>
  <RankEmblem level={level===100?100:next} decorative/>
  <span><small>{level===100?'КОЛЛЕКЦИЯ ЗАВЕРШЕНА':'СЛЕДУЮЩАЯ ЭМБЛЕМА'}</small><b>{level===100?'Все 100 эмблем':`Уровень ${next} · ${rankSpec(next).material}`}</b></span>
  {level<100?<Lock size={15}/>:<Check size={15}/>}<ChevronRight size={15}/>
 </button>
}

export default function RankCollection({level}){
 const [filter,setFilter]=useState('all'),[picked,setPicked]=useState(null);
 const lastPick=useRef(null),close=()=>{setPicked(null);requestAnimationFrame(()=>lastPick.current?.focus())};
 const selected=picked!=null?rankSpec(picked):null,cur=rankSpec(level);
 useEffect(()=>{if(picked==null)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';const f=e=>{if(e.key==='Escape')close()};window.addEventListener('keydown',f);return()=>{window.removeEventListener('keydown',f);document.body.style.overflow=old}},[picked]);
 const groups=PHASES.map((p,i)=>({...p,family:RANK_FAMILIES[i],levels:RANK_LEVELS.slice(i*10,i*10+10)})).filter(g=>filter==='all'||String(g.tier)===filter);
 return <section className="card rpg-panel rank-collection">
  <div className="rpg-heading"><div><small>КОЛЛЕКЦИЯ · 100 ОРИГИНАЛЬНЫХ ЭМБЛЕМ</small><h2>Эмблемы уровней</h2></div><Trophy size={23}/></div>
  <div className="rank-collection-summary"><RankEmblem level={level} decorative/><div><b>Открыто {level} из 100</b><small>{cur.material} · {PHASES[cur.familyIndex].name}</small><div className="rpg-bar"><span style={{width:level+'%',background:cur.accent}}/></div><span className="rank-summary-caption">Каждый подтверждённый рубеж открывает следующую эмблему.</span></div></div>
  <div className="rank-filters" role="group" aria-label="Фильтр эмблем"><button type="button" className={filter==='all'?'is-active':''} aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>Все 100</button>{PHASES.map((p,i)=><button type="button" key={p.tier} className={filter===String(p.tier)?'is-active':''} aria-pressed={filter===String(p.tier)} onClick={()=>setFilter(String(p.tier))}><i style={{background:rankSpec(p.level).accent}}/>{RANK_FAMILIES[i].material}</button>)}</div>
  {groups.map(g=><div className="rank-family" key={g.tier}><div className="rank-family-heading"><div><strong>{g.family.material}</strong><small>{g.name} · {g.level}–{Math.min(100,g.level+9)}</small></div><span>{Math.max(0,Math.min(10,level-g.level+1))} / 10</span></div><div className="rank-collection-grid">{g.levels.map(rank=>{const state=rankStatus(rank.level,level);return <button type="button" className={'rank-card rank-card-'+state} key={rank.level} data-rank={rank.level} data-rank-status={state} aria-label={`Эмблема уровня ${rank.level}, ${rank.material}, ${statusText[state]}`} aria-current={state==='current'?true:undefined} onClick={e=>{lastPick.current=e.currentTarget;setPicked(rank.level)}} style={{'--card-rank':rank.accent}}>
    <RankEmblem level={rank.level} decorative/><Status state={state}/>
   </button>})}</div></div>)}
  <p className="rpg-info">Эмблемы отражают фактический уровень в текущем журнале. Исправление или удаление результата может пересчитать уровень; данные тренировок не меняются при просмотре коллекции.</p>
  {selected&&createPortal(<div className="wa-overlay rank-preview-overlay" onClick={e=>{if(e.target===e.currentTarget)close()}}><section className="card wa-modal rank-preview" role="dialog" aria-modal="true" aria-label={'Эмблема уровня '+selected.level} style={{'--rank-accent':selected.accent}}>
   <div className="rpg-heading"><div><small>ЭМБЛЕМА · {selected.material}</small><h2>Уровень {selected.level}</h2></div><button className="wa-button" autoFocus onClick={close} aria-label="Закрыть эмблему"><X size={16}/></button></div>
   <RankEmblem level={selected.level} decorative animated/>
   <div className="rank-preview-meta"><Status state={rankStatus(selected.level,level)}/><strong>{PHASES[selected.familyIndex].name}</strong><span>Ступень {selected.tier}/10 · Эмблема {selected.step}/10</span></div>
   {selected.level>level&&<p>До открытия: {selected.level-level} подтверждённых рубежей.</p>}
   <button className="wa-button wa-primary" onClick={close}>Вернуться к коллекции</button>
  </section></div>,document.body)}
 </section>
}
