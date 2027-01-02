import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import chromiumBin from '@sparticuz/chromium';
const browser=await chromium.launch({executablePath:await chromiumBin.executablePath(),args:chromiumBin.args,headless:true});
try {
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const base='http://127.0.0.1:4192/bnb/';
  await page.goto(base+'timer/');
  await page.evaluate(async()=>{await navigator.serviceWorker.register('../sw.js');await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:60000});
  // Simulate a stale cached standalone page in an active worker.
  await page.evaluate(async()=>{const shell=(await caches.keys()).find(k=>k.startsWith('bnb-shell-'));const cache=await caches.open(shell);await cache.put(new URL('index.html',location.href).href,new Response('<!doctype html><title>OLD</title>OLD',{headers:{'Content-Type':'text/html'}}));});
  await page.reload();
  assert.equal(await page.locator('.add-second').textContent(),'Второй');
  await page.locator('.add-second').click();
  assert.equal(await page.locator('.toggle').nth(1).textContent(),'Стоп');
  await ctx.setOffline(true);
  await page.reload();
  assert.equal(await page.locator('.toggle').nth(1).textContent(),'Стоп');
  assert.equal(await page.locator('.stopwatch').nth(1).isVisible(),true);
  console.log('Stale cache replaced online; both stopwatch state and document survive offline reload.');
} finally {await browser.close();}
