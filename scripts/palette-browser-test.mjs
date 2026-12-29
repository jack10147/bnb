import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.env.BASE||'http://127.0.0.1:4192/bnb/',orange='rgb(255, 105, 0)';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const width of [390,1440]){
 const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390});
 await ctx.route('**/api.github.com/**',route=>route.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
 await ctx.addInitScript(()=>{if(!localStorage.getItem('winter-arc-rpg-v1'))localStorage.setItem('winter-arc-rpg-v1',JSON.stringify([{id:'season-settings',kind:'season-settings',startDate:'2026-01-01',durationDays:60,waterMl:2000,sleepMin:7,sleepMax:8,wakeTime:'07:00'},{id:'profile',kind:'profile',date:'2026-01-01',weightKg:75,heightCm:170,goalWeightKg:72,pullups:2,pushups:12}]))});
 const paints=async label=>{
 const findings=await page.locator('button:visible,[role=radio]:visible,a[aria-current]:visible').evaluateAll(els=>els.flatMap(e=>{
   const style=getComputedStyle(e),isGreen=c=>{const m=c.match(/rgba?\((\d+), (\d+), (\d+)/);if(!m)return false;const [r,g,b]=m.slice(1).map(Number);return g>r+20&&g>b+20&&g>90;};
   if(!(isGreen(style.color)||isGreen(style.backgroundColor)||isGreen(style.borderColor)))return [];
   return [{text:e.innerText.slice(0,80),cls:e.className,color:style.color,bg:style.backgroundColor,border:style.borderColor}];
 }));
 const unexpected=findings.filter(x=>!String(x.cls).match(/rank-card|rpg-mini|bg-emerald-500\/10|text-emerald-300/));
 assert.deepEqual(unexpected,[],label+' unexpected green interactive element');
 assert.ok(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)),label+' overflow');
 };
 const orangeButton=async locator=>assert.equal(await locator.evaluate(e=>getComputedStyle(e).backgroundColor),orange);
 await page.goto(base+'#/overview');await page.getByRole('heading',{name:'ДЕНЬ 14 / 60'}).waitFor();
 for(const tab of ['overview','nutrition','habits','tasks','goals','finance','photos','sport']){
  await page.goto(base+'#/'+tab);await page.waitForTimeout(250);await page.locator('main').waitFor();
  assert.ok(await page.locator('main').innerText(),tab+' content');
  const nav=page.locator('nav a[aria-current=page]:visible');assert.equal(await nav.count(),1);assert.equal(await nav.getAttribute('href'),'#/'+tab);
  await paints(tab);
  if(tab==='overview') {await orangeButton(page.getByRole('link',{name:'Начать тренировку →'}));await page.getByRole('button',{name:'Аналитика',exact:true}).click();await orangeButton(page.getByRole('button',{name:'Аналитика',exact:true}));await paints('analytics');}
  if(tab==='goals'){await orangeButton(page.getByRole('button',{name:'Новая цель'}));await page.getByRole('button',{name:'Новая цель'}).click();await paints('goal editor');await page.getByRole('button',{name:'Отмена',exact:true}).click();}
  if(tab==='sport'){
   await orangeButton(page.locator('.sport-hub-active'));await page.evaluate(()=>location.hash='#/sport?view=rpg');await orangeButton(page.locator('.rpg-nav-active'));
   for(const sub of ['Пути','Эмблемы','Неделя','Рекорды','Движения','Видео','Награды']){
    await page.getByRole('button',{name:sub,exact:true}).click();await orangeButton(page.locator('.rpg-nav-active'));await paints('RPG '+sub);
   }
   for(const sub of ['cardio','morning','planner','plan','library','log','stats','warmup','programs']){
    await page.evaluate(v=>location.hash='#/sport?view='+v,sub);await page.waitForTimeout(150);await orangeButton(page.locator('.sport-hub-active'));await paints('sport '+sub);
   }
  }
  await page.screenshot({path:'/tmp/palette-'+tab+'-'+width+'.png'});
  console.log(width,tab,'passed');
 }
 assert.deepEqual(errors,[]);await ctx.close();console.log(width+'px all tabs passed');
}
await browser.close();

