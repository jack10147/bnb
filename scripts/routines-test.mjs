import assert from 'node:assert/strict';
import {ROUTINES,ROUTINE_BY_ID,MOVES,ROUTINE_NEW_MEDIA,modesFor,routineDuration,routineSegments,weekdayPlan,datedPlan,logRecord,logFor,timerInitial,timerReducer,sourceDemo} from '../src/routines.js';
import {consistency} from '../src/rpg.js';
assert.equal(ROUTINE_NEW_MEDIA.length,43);assert.equal(new Set(ROUTINE_NEW_MEDIA.map(x=>x.id)).size,43);
for(const r of ROUTINES){for(const id of r.moveIds)assert.ok(MOVES[id]);for(const [mode] of modesFor(r))for(const seg of routineSegments(r,mode))assert.ok(!seg.moveId||MOVES[seg.moveId])}
const r=ROUTINE_BY_ID['thenx-cardio'];for(const [mode] of modesFor(r)){assert.equal(routineDuration(r,mode),1200);assert.equal(routineSegments(r,mode).length,40)}
assert.equal(routineDuration(ROUTINE_BY_ID['shadow-cardio'],'short'),720);assert.equal(routineDuration(ROUTINE_BY_ID['shadow-cardio'],'full'),1365);
assert.equal(ROUTINE_BY_ID['olefirenko-morning'].moveIds.length,11);
assert.equal(ROUTINES.length,13);
const wright=ROUTINE_BY_ID['wright-lateral-mobility'],elliott=ROUTINE_BY_ID['elliott-morning-mobility'];
assert.equal(wright.moveIds.length,2);assert.equal(elliott.moveIds.length,5);
assert.equal(routineDuration(wright,'one'),105);assert.equal(routineDuration(wright,'two'),255);
assert.equal(routineDuration(elliott,'one'),360);assert.equal(routineDuration(elliott,'two'),765);
assert.ok(wright.source[0].url.includes('Da_gyp7R0uI'));assert.ok(elliott.source[0].url.includes('DepVsBPxOns'));
assert.ok(elliott.desc.includes('10 повторений, 2–3 подхода'));
const clip=sourceDemo('olefirenko-morning','morning-standing-spinal-flex');assert.equal(clip.start,239);assert.equal(clip.end,258);assert.ok(clip.path.endsWith('01-spine.mp4'));
assert.ok(sourceDemo('olefirenko-morning','cardio-plank-in-out').path.endsWith('06-leg-switch.mp4'));for(const id of ROUTINE_BY_ID['olefirenko-morning'].moveIds)assert.ok(sourceDemo('olefirenko-morning',id).path);assert.equal(sourceDemo('elliott-morning-mobility','morning-standing-spinal-flex'),null);
const segments=routineSegments(r),reducer=(s,type,now)=>timerReducer(s,{type,now},segments);
let s=timerInitial(segments);s=reducer(s,'start',1000);s=reducer(s,'tick',6000);assert.equal(s.remaining,15000);s=reducer(s,'pause',11000);assert.equal(s.remaining,10000);s=reducer(s,'start',30000);s=reducer(s,'tick',40000);assert.equal(s.index,1);assert.deepEqual(s.doneIds,[r.moveIds[0]]);
s=reducer(s,'next',40100);assert.equal(s.index,2);s=reducer(s,'next',40200);assert.equal(s.index,3);assert.deepEqual(s.doneIds,[r.moveIds[0]]);
s=reducer(s,'tick',1500000);assert.equal(s.finished,true);assert.ok(!s.doneIds.includes(r.moveIds[1]));
const date='2025-01-01',rows=[{id:'routine-weekday:2',kind:'routine-weekday',weekday:2,routineIds:[r.id]},logRecord(date,r,[r.moveIds[0],r.moveIds[0],'fake'])];
assert.deepEqual(weekdayPlan(rows,2),[r.id]);assert.equal(logFor(rows,date,r.id).doneIds.length,1);
rows.push({id:'routine-plan:'+date,kind:'routine-plan',date,routineIds:[]});
assert.deepEqual(datedPlan(rows,date,2),[]);assert.equal(logFor(rows,date,r.id).doneIds.length,1);
assert.equal(consistency(rows,[{date}],[],date).xp,10);
console.log('43 unique media slots, 13 routines, durations/steps, timer elapsed/pause/skip, separate date plan and deduplicated actual history passed');
