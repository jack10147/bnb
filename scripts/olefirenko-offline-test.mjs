import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {ROUTINE_BY_ID,sourceDemo,toggleRoutineCompletion,logRecord} from '../src/routines.js';
const r=ROUTINE_BY_ID['olefirenko-morning'],date='2027-01-02',prior=logRecord(date,r,[r.moveIds[0]],undefined,{durationSec:70,sessions:[{durationSec:70,doneIds:[r.moveIds[0]]}]});
let result=toggleRoutineCompletion([prior],date,r);assert.equal(result[0].status,'completed');assert.deepEqual(result[0].doneIds,r.moveIds);assert.equal(result[0].durationSec,70);result=toggleRoutineCompletion(result,date,r);assert.deepEqual(result[0].doneIds,prior.doneIds);assert.equal(result[0].durationSec,70);assert.equal(result[0].status,'in-progress');assert.deepEqual(toggleRoutineCompletion(toggleRoutineCompletion([],date,r),date,r),[]);
const base=process.env.BASE||'http://127.0.0.1:4192/bnb/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const width of [390,1440]){
 const ctx=await browser.newContext({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(25000);
 await page.goto(base+'#/sport?view=morning');await page.getByRole('heading',{name:'Зарядка и восстановление'}).waitFor();
 const check=page.getByRole('checkbox',{name:'Выполнено: '+r.title});await check.check();assert.equal(await check.isChecked(),true);let row=await page.evaluate(()=>JSON.parse(localStorage.getItem('winter-arc-rpg-v1')).find(x=>x.programId==='olefirenko-morning'));assert.equal(row.status,'completed');assert.equal(row.doneIds.length,11);assert.equal(row.durationSec,undefined);assert.equal(row.sessions,undefined);
 await check.uncheck();assert.equal(await check.isChecked(),false);await check.check();await page.getByText('✓ Готово офлайн',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Установить офлайн'}).click();await page.getByRole('dialog',{name:'Установка Winter Arc'}).waitFor();await page.getByText('✓ Тренировки, иллюстрации и встроенные демонстрации сохранены на этом устройстве.').waitFor();await page.getByRole('button',{name:'Закрыть'}).click();
 const manifest=await page.evaluate(async()=>{const url=document.querySelector('link[rel="manifest"]').href;return await (await fetch(url)).json()});assert.equal(manifest.display,'standalone');assert.equal(manifest.icons.length,2);
 await ctx.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await check.waitFor();assert.equal(await check.isChecked(),true);
 const active=page.locator('.routine-action .routine-original');await active.scrollIntoViewIfNeeded();await active.locator('video').waitFor();assert.ok(await active.locator('video').evaluate(v=>v.muted&&v.loop&&v.playsInline));
 const known=await page.evaluate(async(paths)=>{let results=[];for(const path of paths){const r=await fetch(path);results.push([r.ok,r.headers.get('content-type'),(await r.blob()).size]);}return results},r.moveIds.map(id=>base+sourceDemo(r.id,id).path));assert.equal(known.length,11);assert.ok(known.every(([ok,type,size])=>ok&&type.includes('video')&&size>10000));
 await page.locator('.routine-move').nth(5).locator('summary').click();const detail=page.locator('.routine-move').nth(5).locator('.routine-original');await detail.scrollIntoViewIfNeeded();await detail.locator('video').waitFor();await page.screenshot({path:'/tmp/ole-offline-'+width+'.png'});
 // Tool Chromium may not have a proprietary h264 decoder; separately ffmpeg verifies all clips.
 const decode=await active.locator('video').evaluate(v=>({ready:v.readyState,error:v.error?.code,canPlay:v.canPlayType('video/mp4; codecs="avc1.42E01E"')}));console.log(width+'px decode',decode);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));assert.deepEqual(errors,[]);await ctx.close();console.log(width+'px: quick manual completion, undo, offline persistence, manifest, all 11 clips available offline');
}
await browser.close();
