import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {TRACKS} from '../src/rpg.js';
const base=process.env.BASE||'http://127.0.0.1:4188/bnb/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const profile={id:'profile',kind:'profile',date:'2025-01-01',weightKg:72,heightCm:172,goalWeightKg:69,pullups:1,pushups:4,equipment:{bar:true,parallel:true,mat:true,bench:true,dumbbells:true,bands:false,barbell:false}};
for(const [width,height] of [[390,844],[1440,900]]){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
 await ctx.addInitScript(p=>{if(!localStorage.getItem('winter-arc-rpg-v1'))localStorage.setItem('winter-arc-rpg-v1',JSON.stringify([p]))},profile);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',err=>errors.push(err.message));page.setDefaultTimeout(10000);
 await page.goto(base+'#/sport?view=rpg');await page.locator('.rpg-rank-badge').getByText('4',{exact:true}).waitFor();
 assert.equal(await page.locator('.rank-next').getAttribute('aria-label'),'Следующая эмблема — уровень 5; открыть коллекцию');
 await page.screenshot({path:`/tmp/rank-hero-${width}.png`});
 await page.getByRole('button',{name:'Эмблемы',exact:true}).click();
 await page.locator('.rank-card').first().waitFor();assert.equal(await page.locator('.rank-card').count(),100);
 assert.equal(await page.locator('[data-rank-status="unlocked"]').count(),3);assert.equal(await page.locator('[data-rank-status="current"]').count(),1);assert.equal(await page.locator('[data-rank-status="locked"]').count(),96);
 assert.equal(new Set(await page.locator('.rank-card').evaluateAll(nodes=>nodes.map(n=>n.style.getPropertyValue('--card-rank')+'|'+n.getAttribute('data-rank')))).size,100);
 assert.ok(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)));
 await page.locator('.rank-collection').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/rank-collection-${width}.png`});
 await page.getByRole('button',{name:'Сингулярность',exact:true}).click();
 assert.equal(await page.locator('.rank-card').count(),10);await page.locator('[data-rank="100"]').click();await page.getByRole('dialog',{name:'Эмблема уровня 100'}).waitFor();
 await page.getByText('До открытия: 96 подтверждённых рубежей.').waitFor();const modalBox=await page.getByRole('dialog',{name:'Эмблема уровня 100'}).boundingBox();assert.ok(modalBox.y>=0&&modalBox.y+modalBox.height<=height+1,'modal fits screen');await page.screenshot({path:`/tmp/rank-preview-${width}.png`});
 await page.getByRole('button',{name:'Закрыть эмблему',exact:true}).click();assert.equal(await page.getByRole('dialog').count(),0);
 // Original confirmed-result workflow must change the displayed emblem and collection.
 await page.getByRole('button',{name:'Рекорды',exact:true}).click();await page.locator('.rpg-panel select').first().selectOption('pushup');
 await page.getByLabel('Лучший чистый подход').fill('8');await page.getByLabel('Это фактический результат').check();
 await page.getByRole('button',{name:'Сохранить результат',exact:true}).click();await page.locator('.rpg-rank-badge').getByText('6',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Эмблемы',exact:true}).click();await page.locator('[data-rank="6"][data-rank-status="current"]').waitFor();
 // All art is inline and remains available offline after shell cache warmup.
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:25000});
 await ctx.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await page.locator('.rpg-rank-badge').getByText('6',{exact:true}).waitFor();await page.getByRole('button',{name:'Эмблемы',exact:true}).click();assert.equal(await page.locator('.rank-card').count(),100);
 assert.deepEqual(errors,[]);
 console.log(width+'px collection: 100 distinct numbered cards, level and lock transitions, preview/filter, offline passed');
 await ctx.close();
}
const ctx=await browser.newContext({viewport:{width:390,height:844}});
const all=TRACKS.flatMap(t=>t.tiers).reduce((a,[id,v])=>({...a,[id]:Math.max(a[id]||0,v)}),{});
const results=Object.entries(all).map(([exId,value],i)=>({id:'test-'+i,kind:'result',exId,value,date:'2025-01-02'}));
await ctx.addInitScript(rows=>localStorage.setItem('winter-arc-rpg-v1',JSON.stringify(rows)),[profile,...results]);
const page=await ctx.newPage();await page.goto(base+'#/sport?view=rpg');
await page.locator('.rpg-rank-badge').getByText('100',{exact:true}).waitFor();await page.getByRole('button',{name:'Эмблемы',exact:true}).click();
assert.equal(await page.locator('[data-rank-status="locked"]').count(),0);assert.equal(await page.locator('[data-rank-status="unlocked"]').count(),99);
await browser.close();console.log('Level 100: all 100 emblems unlocked, no invalid next level');
