import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {sportRoute,sportHash} from '../src/sportNav.js';
assert.deepEqual(sportRoute('#/sport'),{view:'log',group:'training',date:null,id:null});assert.equal(sportRoute('#/sport?setup=test').view,'rpg');assert.deepEqual(sportRoute(sportHash('cardio','2026-01-14','thenx-cardio','training')),{view:'cardio',group:'training',date:'2026-01-14',id:'thenx-cardio'});
const base=process.env.BASE||'http://127.0.0.1:4193/bnb/',browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const width of [390,1440]){
 const ctx=await browser.newContext({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.setDefaultTimeout(12000);
 await ctx.addInitScript(()=>{if(!localStorage.getItem('winter-arc-rpg-v1'))localStorage.setItem('winter-arc-rpg-v1',JSON.stringify([{id:'season-settings',kind:'season-settings',startDate:'2026-01-01',durationDays:60,waterMl:2000,sleepMin:7,sleepMax:8,wakeTime:'07:00'},{id:'profile',kind:'profile',date:'2026-01-01',weightKg:75,heightCm:170,goalWeightKg:72,pullups:2,pushups:12}]))});
 const top=page.getByRole('navigation',{name:'Разделы спорта'}),group=async name=>{assert.equal(await top.getByRole('button',{name,exact:true}).getAttribute('aria-pressed'),'true');assert.equal(await top.getByRole('button').count(),4);assert.ok(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)))};
 await page.goto(base+'#/overview');await page.locator('.season-quest').first().waitFor();
 const cards=await page.locator('.season-quest h3').allTextContents();assert.equal(cards[3],'Движение и тренировка');
 await page.getByRole('link',{name:'Начать тренировку →'}).click();await page.getByRole('button',{name:'Начать тренировку'}).waitFor();await group('Тренировка');
 await page.getByRole('button',{name:'Начать тренировку'}).click();await page.locator('.active-workout select').selectOption('pullup');await page.getByLabel('Повторы',{exact:true}).fill('3');await page.getByRole('button',{name:'Записать подход'}).click();
 // Switch to morning and back. The strength workout draft persists independently of routine records.
 await page.getByRole('button',{name:/Утренняя зарядка Разбудить тело/}).click();await page.getByRole('heading',{name:'Зарядка и восстановление'}).waitFor();await group('Тренировка');
 await page.getByRole('button',{name:'К тренировке',exact:false}).click();await page.locator('.season-exercise').waitFor();assert.ok((await page.locator('.season-exercise').textContent()).includes('3 повт.'));
 await page.getByRole('button',{name:'Завершить',exact:true}).click();await page.getByRole('heading',{name:'История тренировок'}).waitFor();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('winter-arc-workouts-v3')).length),1);
 await page.getByRole('button',{name:'Изм.',exact:true}).click();await page.getByRole('heading',{name:'Изменить тренировку'}).waitFor();await page.getByRole('button',{name:'Сохранить тренировку',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('winter-arc-workouts-v3')).length),1);
 await page.getByRole('button',{name:'Вручную',exact:false}).click();await page.getByRole('heading',{name:'Добавить запись вручную'}).waitFor();
 await page.getByRole('button',{name:'Закрыть',exact:true}).click();
 await page.getByRole('button',{name:'План дня',exact:true}).click();await page.getByRole('heading',{name:'План дня'}).waitFor();await group('Тренировка');
 await top.getByRole('button',{name:'Программы',exact:true}).click();await page.getByRole('heading',{name:'Выберите комплекс'}).waitFor();await group('Программы');
 for(const [action,expected] of [[/Силовые программы/,'plan'],[/Утренняя зарядка/,'morning'],[/Кардио/,'cardio'],[/Разминка/,'warmup'],[/Расписание/,'planner']]){
  await page.locator('.sport-hub-list button').filter({hasText:action}).click();await page.waitForFunction(v=>location.hash.includes('view='+v),expected);await group('Программы');await page.getByRole('button',{name:'К программам',exact:false}).click();await page.getByRole('heading',{name:'Выберите комплекс'}).waitFor();
 }
 await top.getByRole('button',{name:'Упражнения',exact:true}).click();await page.getByRole('heading',{name:'Библиотека упражнений'}).waitFor();await group('Упражнения');
 await top.getByRole('button',{name:'Прогресс',exact:true}).click();await page.locator('.rpg-rank-badge').waitFor();await group('Прогресс');await page.getByRole('button',{name:'Эмблемы',exact:true}).click();assert.equal(await page.locator('.rank-card').count(),100);
 await page.getByRole('button',{name:/Статистика Повторы/}).click();await page.getByRole('heading',{name:'Прогресс упражнений'}).waitFor();await group('Прогресс');
 assert.ok((await page.locator('.season-kpis').first().textContent()).includes('3повт. · 1 подходов'));
 await page.screenshot({path:'/tmp/sport-progress-'+width+'.png'});
 await page.goto(base+'#/sport');await page.getByRole('button',{name:'Начать тренировку'}).waitFor();await group('Тренировка');await page.screenshot({path:'/tmp/sport-training-'+width+'.png'});
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await ctx.setOffline(true);await page.reload();await group('Тренировка');await page.getByRole('heading',{name:'История тренировок'}).waitFor();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('winter-arc-workouts-v3')).length),1);
 assert.deepEqual(errors,[]);await ctx.close();console.log(width+'px: 4 tabs, all nested sections, quick workout/charge, preserved draft, 100 ranks, one canonical log, offline passed');
}
await browser.close();
