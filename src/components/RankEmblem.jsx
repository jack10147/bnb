import React,{useId} from 'react';
import {rankSpec} from '../rankEmblems.js';

// Decorative layers progressively gain wings, blade tips, gems and radiant
// elements. SVG only: no external fonts, images, tracking or loading.
function Ornament({spec,paint,glow}){
 const {familyIndex:f,step:s,ornament}=spec;
 const side=[
  'M15 35 6 40 9 61 18 66 15 52Z',
  'M15 28 3 37 6 60 20 73 17 52Z',
  'M18 27 3 36 11 46 2 53 14 66 24 71Z',
  'M17 25 2 18 7 34 2 44 12 62 24 72 12 49Z',
  'M16 25 3 11 5 30 0 46 13 68 27 77 13 48Z',
  'M17 28 6 10 7 30 1 42 9 55 5 66 23 76 15 49Z',
  'M18 25 7 10 3 23 9 38 1 47 7 63 24 76 13 48Z',
  'M19 27 1 10 7 28 2 33 12 43 0 48 12 62 25 75 12 46Z',
  'M18 23 3 7 5 28 0 35 10 43 1 52 15 68 29 77 13 47Z',
  'M18 23 4 5 4 22 0 32 10 43 0 55 14 72 29 80 13 47Z',
 ][f];
 return <g>
  {(f>=2||s>=4)&&<g fill={paint} stroke={glow} strokeWidth=".7" strokeLinejoin="round" opacity={f>=4?.94:.68}><path d={side}/><path d={side} transform="translate(100 0) scale(-1 1)"/></g>}
  {f>=3&&<g stroke={spec.bright} fill="none" strokeWidth=".9" opacity=".69"><path d="M7 37 14 44 10 50 20 62"/><path d="M93 37 86 44 90 50 80 62"/></g>}
  {f>=6&&<g stroke={spec.accent} opacity=".48" fill="none"><ellipse cx="50" cy="50" rx="46" ry="43" strokeDasharray={`${2+s*.65} 6`} transform={`rotate(${f*13+s*3} 50 50)`}/><circle cx="50" cy="50" r="46" strokeDasharray="1 9"/></g>}
  {f>=8&&<g fill={spec.bright} stroke={spec.dark} strokeWidth=".6"><path d="M50 0 53 7 50 11 47 7Z"/><path d="M50 88 55 94 50 100 45 94Z"/></g>}
  {ornament==='cosmic'&&<g fill={spec.bright}><path d="M8 17 9 21 13 22 9 23 8 27 7 23 3 22 7 21Z"/><path d="M92 17 93 21 97 22 93 23 92 27 91 23 87 22 91 21Z"/>{s===10&&<><path d="M50 1 51 6 56 7 51 8 50 13 49 8 44 7 49 6Z"/><path d="M12 76 14 81 19 83 14 84 12 89 10 84 5 83 10 81Z"/><path d="M88 76 90 81 95 83 90 84 88 89 86 84 81 83 86 81Z"/></>}</g>}
 </g>;
}

export default function RankEmblem({level,className='',animated=false,decorative=false}){
 const spec=rankSpec(level),rawId=useId(),id='rank-'+rawId.replace(/[^a-z0-9]/gi,'');
 const metal='url(#'+id+'-m)',glass='url(#'+id+'-g)',gem='url(#'+id+'-j)',clip='url(#'+id+'-clip)';
 const seal=spec.step===10,ornaments=spec.familyIndex>=4?2:1;
 return <div className={`rank-emblem ${className} ${animated?'rank-emblem-animate':''}`} style={{'--rank-accent':spec.accent,'--rank-bright':spec.bright,'--rank-dark':spec.dark}} role={decorative?undefined:'img'} aria-label={decorative?undefined:`Уровень ${spec.level} из 100 — ${spec.material}`} aria-hidden={decorative||undefined}>
 <svg viewBox="-3 -3 106 106" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
  <defs>
   <linearGradient id={id+'-m'} x1="0" y1="0" x2=".85" y2="1"><stop offset="0" stopColor={spec.bright}/><stop offset=".19" stopColor={spec.accent}/><stop offset=".44" stopColor={spec.mid}/><stop offset=".60" stopColor={spec.dark}/><stop offset=".79" stopColor={spec.accent}/><stop offset="1" stopColor={spec.bright}/></linearGradient>
   <radialGradient id={id+'-g'} cx=".45" cy=".2" r="1.05"><stop offset="0" stopColor={spec.mid}/><stop offset=".55" stopColor={spec.dark}/><stop offset="1" stopColor="#080d13"/></radialGradient>
   <linearGradient id={id+'-j'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff"/><stop offset=".44" stopColor={spec.bright}/><stop offset=".55" stopColor={spec.accent}/><stop offset="1" stopColor={spec.mid}/></linearGradient>
   <clipPath id={id+'-clip'}><path d={spec.shell}/></clipPath>
  </defs>
  <Ornament spec={spec} paint={metal} glow={spec.accent}/>
  <path d={spec.shell} fill={metal} stroke={spec.bright} strokeWidth="1.05" strokeLinejoin="round"/>
  <g transform="translate(50 50) scale(.87) translate(-50 -50)"><path d={spec.shell} fill="#050b10" stroke={spec.dark} strokeWidth="2" strokeLinejoin="round"/><g transform="translate(50 50) scale(.92) translate(-50 -50)"><path d={spec.shell} fill={glass} stroke={spec.accent} strokeWidth=".85" strokeLinejoin="round"/></g></g>
  <g clipPath={clip}>
   <path d="M11 26 50 6 89 26 50 49Z" fill={spec.bright} opacity=".075"/><path d="M12 69 50 52 88 69 50 94Z" fill="#000" opacity=".17"/>
   <path d="M15 48 36 59 22 73 M85 48 64 59 78 73" stroke={spec.accent} strokeWidth=".9" fill="none" opacity=".24"/>
   {spec.familyIndex>=2&&<path d="M20 21 31 15 M69 15 80 21 M20 74 29 80 M80 74 71 80" stroke={spec.bright} strokeWidth="1.05" opacity=".65" strokeLinecap="round"/>}
   {spec.familyIndex>=5&&<g fill={spec.accent} opacity=".26"><path d="M18 37 27 46 18 55Z"/><path d="M82 37 73 46 82 55Z"/></g>}
  </g>
  <path d={spec.crest} stroke={spec.bright} strokeWidth={1.65+spec.familyIndex*.05} fill={spec.familyIndex>=7?gem:'none'} fillOpacity=".27" strokeLinecap="round" strokeLinejoin="round"/>
  {spec.familyIndex>=4&&<g stroke={spec.accent} strokeWidth=".85" opacity=".7"><path d="M24 39 29 39"/><path d="M71 39 76 39"/></g>}
  {seal&&<path d={spec.shell} transform="translate(50 50) scale(.78) translate(-50 -50)" fill="none" stroke={spec.bright} strokeWidth=".8" strokeDasharray="2.2 2.4" opacity=".56"/>}
  {/* Main numerals are actual text at every size, not rasterized decoration. */}
  <text x="50" y="60" dominantBaseline="middle" textAnchor="middle" fontFamily="system-ui,sans-serif" fontSize={spec.level===100?28:35} fontWeight="900" letterSpacing="-2" fill={gem} stroke="#04090d" strokeWidth="2.0" paintOrder="stroke">{spec.level}</text>
  {/* One illuminated pip per step, including the visibly completed tenth step. */}
  <g>{Array.from({length:10},(_,i)=>{const x=27.5+i*5,y=75+Math.abs(i-4.5)*.46;return <rect key={i} x={x} y={y} width="3.15" height={seal?4.6:3.5} rx=".75" fill={i<spec.step?gem:spec.dark} stroke={i<spec.step?spec.bright:spec.accent} strokeWidth=".4" opacity={i<spec.step?1:.38}/>})}</g>
  {Array.from({length:ornaments},(_,i)=>{const y=84+i*3;return <path key={i} d={`M50 ${y-2} ${52+i} ${y} 50 ${y+2} ${48-i} ${y}Z`} fill={gem} stroke={spec.bright} strokeWidth=".35" opacity={i===0?1:.62}/>})}
  {spec.level===100&&<g fill={gem} stroke={spec.bright} strokeWidth=".7"><path d="M34 85 36 79 38 85 43 86 38 89 36 92 34 89 29 86Z"/><path d="M62 85 64 79 66 85 71 86 66 89 64 92 62 89 57 86Z"/></g>}
 </svg></div>;
}
