import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.env.BASE||'http://127.0.0.1:4188/bnb/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const width of [390,1440]){
const ctx=await browser.newContext({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
await page.goto(base+'#/sport');await page.getByRole('button',{name:'Кардио',exact:true}).click();
await page.getByRole('heading',{name:'Тренируйся по таймеру'}).waitFor();assert.equal(await page.locator('.routine-move').count(),20);
await page.getByRole('button',{name:'Начать',exact:true}).click();await page.getByRole('button',{name:'Пауза',exact:true}).click();await page.getByRole('button',{name:'Продолжить'}).waitFor();
await page.getByRole('button',{name:'Пропустить / далее'}).click();assert.equal(await page.locator('.routine-timer h3').textContent(),'Пауза · дышите и подготовьтесь');
await page.getByRole('button',{name:'Сбросить',exact:true}).click();await page.screenshot({path:'/tmp/routine-cardio-'+width+'.png'});
assert.ok(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)));
await page.getByRole('button',{name:'Утро',exact:true}).click();await page.getByRole('heading',{name:'Зарядка и восстановление'}).waitFor();assert.equal(await page.locator('.routine-move').count(),11);
await page.getByRole('button',{name:'Режим дня',exact:true}).click();await page.getByRole('heading',{name:'План дня'}).waitFor();await page.getByRole('button',{name:'Изменить этот день'}).click();
const editor=page.locator('.routine-planner section').filter({has:page.getByRole('button',{name:'Сохранить план'})});const checks=editor.locator('input[type=checkbox]');for(let i=0;i<await checks.count();i++)await checks.nth(i).uncheck();await checks.first().check();await page.getByRole('button',{name:'Сохранить план'}).click();
assert.equal(await page.locator('.routine-quest').count(),1);await page.locator('.routine-quest summary').click();await page.locator('.routine-quest input[type=checkbox]').first().check();
assert.equal(await page.locator('.routine-history').count(),1);assert.ok((await page.locator('.routine-quest summary').textContent()).includes('1/20'));
await page.getByRole('button',{name:'Пропустить',exact:true}).click();assert.ok((await page.locator('.routine-history').textContent()).includes('Пропущено'));
await page.getByRole('button',{name:'Перенести',exact:true}).click();assert.ok((await page.locator('.routine-history').textContent()).includes('Перенесено'));
await page.getByRole('button',{name:'Следующий →'}).click();await page.locator('.routine-quest').filter({hasText:'20-минутный круг THENX'}).waitFor();await page.screenshot({path:'/tmp/routine-planner-'+width+'.png'});
await page.getByRole('button',{name:'Сегодня',exact:true}).click();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:25000});await ctx.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Режим дня',exact:true}).click();await page.locator('.routine-history').waitFor();assert.ok((await page.locator('.routine-history').textContent()).includes('Перенесено'));assert.equal(await page.locator('.routine-history').count(),1);
assert.ok(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)));assert.deepEqual(errors,[]);await ctx.close();console.log(width+'px: cardio timer, morning 11 moves, date override, completion, postpone + offline history passed');
}
await browser.close();
