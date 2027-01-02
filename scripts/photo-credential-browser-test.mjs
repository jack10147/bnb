import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.env.BASE||'http://127.0.0.1:4192/bnb/';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const api='https://api.github.com/repos/jack10147/bnb-photos';
const manifest={version:1,albums:[{id:'fixture-album',name:'Тестовый альбом'}],photos:[{id:'fixture-photo',album:'fixture-album',path:'photos/fixture-album/test.png',thumb:'thumbs/fixture-album/test.png',size:100,tsize:50}]};
for(const width of [1440,390]){
 const ctx=await browser.newContext({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390,serviceWorkers:'block'});
 const page=await ctx.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let network=true, apiRateLimit=false, writes=0, unauthorizedReads=0;
 await ctx.route('https://api.github.com/**',async route=>{
  const req=route.request(),auth=req.headers().authorization,url=req.url();
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET, PUT, PATCH, POST'}});
  if(!network)return route.abort();
  if(req.method()!=='GET'){writes++;return route.fulfill({status:500,body:'unexpected write'});}
  if(url===api+'/git/ref/heads/main'){
   if(auth){unauthorizedReads++;return route.fulfill({status:401,json:{message:'Bad credentials'}});}
   if(apiRateLimit)return route.fulfill({status:403,json:{message:'Rate limit'}});
   return route.fulfill({json:{object:{sha:'fixture-sha'}}});
  }
  if(url===api){
   if(auth==='Bearer expired-fixture')return route.fulfill({status:401,json:{message:'Bad credentials'}});
   if(auth==='Bearer valid-fixture')return route.fulfill({json:{permissions:{push:true},size:1}});
   return route.fulfill({json:{size:1}});
  }
  return route.fulfill({status:404,json:{}});
 });
 await ctx.route('https://raw.githubusercontent.com/**',async route=>{
  if(!network)return route.abort();
  if(route.request().url().includes('/photos.json'))return route.fulfill({json:manifest});
  return route.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR9sAAAAASUVORK5CYII=','base64')});
 });
 await ctx.route('https://**',route=>route.request().url().includes('github.com')?route.fallback():route.abort());
 await page.addInitScript(()=>{if(!localStorage.getItem('bnb-photos-token'))localStorage.setItem('bnb-photos-token','expired-fixture');});
 await page.goto(base+'#/photos');await page.getByText('1 фото · 1 альб.',{exact:true}).waitFor();
 await page.getByText('Токен загрузки недействителен или не имеет доступа к записи').waitFor();
 assert.equal(await page.getByRole('button',{name:'Новый альбом',exact:true}).first().isDisabled(),true);
 await page.getByRole('button',{name:'Все фото'}).click();await page.locator('[data-pid="fixture-photo"]').waitFor();
 assert.equal(await page.getByRole('button',{name:'Загрузить фото',exact:true}).isDisabled(),true);
 await page.getByRole('button',{name:'Заменить токен'}).click();
 await page.getByPlaceholder('github_pat_…').fill('valid-fixture');await page.getByRole('button',{name:'Сохранить',exact:true}).click();
 await page.getByText('Загрузка подключена на этом устройстве',{exact:true}).waitFor();
 await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Загрузить фото'&&!b.disabled));
 assert.equal(await page.evaluate(()=>localStorage.getItem('bnb-photos-token')),'valid-fixture');
 await page.getByRole('button',{name:'Альбомы'}).click();
 apiRateLimit=true;const fallback=page.waitForResponse(r=>r.url().includes('/main/photos.json?'));await page.getByRole('main').getByRole('button',{name:'Обновить',exact:true}).click();
 await fallback;await page.getByText('1 фото · 1 альб.',{exact:true}).waitFor();
 await page.waitForFunction(async()=>{const c=await caches.open('bnb-photos-meta-v1');const r=await c.match('/__manifest.json');return r&& (await r.json()).photos.length===1;});
 network=false;await page.getByRole('main').getByRole('button',{name:'Обновить',exact:true}).click();
 await page.getByText(/Нет связи со списком фото/).waitFor();await page.getByText('1 фото · 1 альб.',{exact:true}).waitFor();
 assert.equal(writes,0);assert.equal(unauthorizedReads,0);assert.deepEqual(errors,[]);
 console.log(width+'px: expired token, gallery visibility, disabled mutations, replacement, cached gallery offline all passed');
 await ctx.close();
}
await browser.close();
