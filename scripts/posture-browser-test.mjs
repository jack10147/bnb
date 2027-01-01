import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const routineMedia=[
 [/Утро · шея и осанка/,['chin','nod','extension','book','chest']],
 [/День · рабочий перерыв/,['chin','scapula','walk']],
 [/Вечер · расслабление/,['book','relax','jaw']],
 [/Укрепление · верх спины/,['row','rotation']]
];
async function checkMedia(page){
 for(const [name,ids] of routineMedia){
  await page.getByRole('button',{name}).click();
  const cards=page.locator('.routine-move');
  assert.equal(await cards.count(),ids.length);
  for(let i=0;i<ids.length;i++){
   const card=cards.nth(i),path='posture-'+ids[i]+'.webp';
   const thumb=card.locator('summary img');
   assert.ok((await thumb.getAttribute('src')).endsWith(path));
   await thumb.evaluate(async img=>{img.loading='eager';await img.decode();if(img.naturalWidth!==1152||img.naturalHeight!==864)throw new Error('Wrong art dimensions')});
   await card.locator('summary').click();
   const detail=card.locator('.wa-stack img');
   assert.ok((await detail.getAttribute('src')).endsWith(path));
   await detail.evaluate(async img=>{img.loading='eager';await img.decode()});
   await card.locator('summary').click();
   const timer=page.locator('.routine-timer img');
   assert.ok((await timer.getAttribute('src')).endsWith(path));
   await timer.evaluate(async img=>{img.loading='eager';await img.decode()});
   if(i<ids.length-1)await page.getByRole('button',{name:'Далее →'}).click();
  }
 }
 await page.getByRole('button',{name:/Утро · шея и осанка/}).click();
}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
for(const width of [390,1440]){
 const ctx=await browser.newContext({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
 await page.goto('http://127.0.0.1:4192/bnb/#/sport?view=posture');
 await page.getByRole('heading',{name:'Шея и осанка',exact:true}).waitFor();
 assert.equal(await page.locator('.routine-option').count(),4);
 await checkMedia(page);
 assert.equal(await page.locator('.routine-move').count(),5);
 assert.equal(await page.locator('.routine-timer').getByRole('link',{name:'Oshen · TikTok ↗'}).getAttribute('href'),'https://www.tiktok.com/@oshenmercado/video/7598281791325097271');
 assert.match(await page.locator('.routine-timer').textContent(),/Не поджимайте подбородок силой к груди/);
 const src=await page.locator('.routine-timer img').getAttribute('src');assert.ok(src.includes('posture-chin.webp'));
 await page.locator('.routine-timer img').evaluate(img=>img.decode());
 await page.getByRole('button',{name:'Начать тренировку',exact:true}).click();
 await page.waitForTimeout(1100);
 await page.getByRole('button',{name:'✓ Выполнено',exact:true}).click();
 await page.getByRole('heading',{name:'Маленький кивок лёжа'}).waitFor();
 assert.equal(await page.locator('.routine-timer').getByRole('link',{name:/Pain Zone/}).getAttribute('href'),'https://www.tiktok.com/@kashatjbc7p/video/7578488300676123934');
 assert.match(await page.locator('.routine-timer').textContent(),/пока выполняйте маленькие кивки без веса/);
 await page.getByRole('button',{name:'Далее →'}).click();
 await page.getByRole('button',{name:'✓ Выполнено',exact:true}).click();
 await page.getByRole('button',{name:'Пауза',exact:true}).click();
 await page.getByRole('button',{name:'Продолжить',exact:true}).waitFor();
 await page.getByRole('button',{name:'Закончить и сохранить'}).click();
 assert.match(await page.locator('.routine-timer [role=status]').textContent(),/2 движений/);
 assert.equal(await page.locator('.routine-history').count(),1);
 await page.getByRole('button',{name:'Новая сессия'}).click();
 await page.getByRole('button',{name:'Начать тренировку',exact:true}).click();
 await page.getByRole('button',{name:'✓ Выполнено',exact:true}).click();
 await page.getByRole('button',{name:'Закончить и сохранить'}).click();
 assert.match(await page.locator('.routine-history').textContent(),/Сессия 2/);
 await page.getByRole('button',{name:/Вечер · расслабление/}).click();
 await page.getByRole('button',{name:'Далее →'}).click();
 await page.getByRole('button',{name:'Далее →'}).click();
 assert.equal(await page.locator('.routine-timer').getByRole('link',{name:/Доктор Тигран/}).getAttribute('href'),'https://www.tiktok.com/@dr.tygran/video/7635171657665072400');
 assert.match(await page.locator('.routine-timer').textContent(),/слегка помассируйте жевательные мышцы пальцами/);
 await page.getByRole('button',{name:/Утро · шея и осанка/}).click();
 page.once('dialog',d=>d.accept());
 await page.getByRole('button',{name:'Добавить комплексы в расписание недели'}).click();
 await page.evaluate(()=>location.hash='#/sport?view=planner');
 await page.getByRole('heading',{name:'План дня'}).waitFor();
 const row=page.locator('.routine-quest').filter({hasText:'Утро · шея и осанка'});
 await row.waitFor();assert.match(await row.locator('summary').textContent(),/2\/5/);
 await row.locator('summary').click();
 await row.getByRole('button',{name:'Открыть таймер'}).click();
 await page.getByRole('heading',{name:'Шея и осанка',exact:true}).waitFor();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{timeout:25000});
 await ctx.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});
 await page.getByRole('heading',{name:'Шея и осанка',exact:true}).waitFor();
 assert.match(await page.locator('.routine-history').textContent(),/Сессия 2/);
 await page.locator('.routine-timer img').evaluate(img=>img.decode());
 await checkMedia(page);
 assert.ok(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)));
 assert.deepEqual(errors,[]);
 await page.screenshot({path:'/tmp/posture-'+width+'.png'});
 await ctx.close();console.log(width+'px: source art, timer, explicit marking, two sessions, planner, offline reload passed');
}
await browser.close();
