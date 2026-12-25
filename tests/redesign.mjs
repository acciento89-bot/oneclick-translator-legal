import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg'};
const server = createServer(async (req,res)=>{
  try {
    let url = new URL(req.url, 'http://localhost');
    let path=resolve(root,'.'+ (url.pathname==='/'?'/index.html':url.pathname));
    if(!path.startsWith(root+'/')) throw new Error('Bad path');
    let body=await readFile(path);
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'});res.end(body);
  } catch {res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true, ...(process.env.PLAYWRIGHT_CHROME ? {executablePath:process.env.PLAYWRIGHT_CHROME}: {})});
try {
  const page=await browser.newPage({locale:'de-DE', viewport:{width:1440,height:900},reducedMotion:'reduce'});
  await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  const errors=[];
  page.on('pageerror', e=>errors.push(String(e)));
  const load=async path=>{const response=await page.goto(base+path);assert.equal(response.status(),200,path);};
  const text=async sel=>(await page.locator(sel).innerText()).replace(/\s+/g,' ').trim();
  const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Horizontal overflow');
  await load('/');
  assert.equal(await text('h1'),'Eine Community. Viele Sprachen.','Approved German headline');
  assert.equal(await page.locator('.site-header').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(36, 32, 122)','Solid indigo header');
  assert.equal(await page.locator('.button-primary').first().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 136, 69)','Orange CTA');
  assert.equal(await page.locator('.install-link').first().getAttribute('href'),'https://discord.com/oauth2/authorize?client_id=1530905759053905990');
  assert.equal(await page.locator('.directory-link').first().getAttribute('href'),'https://discord.com/application-directory/1530905759053905990');
  assert.equal(await page.locator('.support-server-link').first().getAttribute('href'),'https://discord.gg/WvSRe6awQM');
  assert.equal(await text('.private-result strong'),'Hallo zusammen!');
  assert.equal(await text('.private-result small'),'Nur für dich sichtbar');
  assert.equal(await page.locator('.fake-translate-button').getAttribute('aria-expanded'),'true');
  await page.locator('.fake-translate-button').click();
  assert.equal(await page.locator('.private-result').isVisible(),false);
  await page.locator('.fake-translate-button').click();
  assert.equal(await page.locator('.private-result').isVisible(),true);
  assert.match(await text('#how-it-works'), /\/setup add/);
  assert.match(await text('#how-it-works'), /\/language/);
  assert.match(await text('#plans'), /\$5\.99/);
  assert.match(await text('#plans'),/25\.000/);
  await page.locator('[data-language="en"]').click();
  assert.equal(await text('h1'),'One community. Many languages.');
  assert.equal(await text('.private-result strong'),'Hello everyone!');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('lang'),'en','language persistence');
  await page.locator('[data-language="de"]').click();
  for(const size of [1440,1024,768,390,360,320]){
    await page.setViewportSize({width:size,height:900});await noOverflow();
    if(size<900){
      const toggle=page.locator('.menu-toggle');
      assert.equal(await toggle.isVisible(),true);
      await toggle.click();
      assert.equal(await page.locator('.nav-links').isVisible(),true);
      await toggle.click();
      assert.equal(await page.locator('.nav-links').isVisible(),false);
    }
    assert.equal(await page.locator('.hero .button-primary').isVisible(),true);
    if(process.env.SCREENSHOT_DIR && [1440,390].includes(size)) await page.screenshot({path:join(process.env.SCREENSHOT_DIR,'oneclick-'+size+'.png'),fullPage:false});
  }
  for(const path of ['/privacy.html','/terms.html','/contact.html','/imprint.html','/support.html']){
    await load(path);
    assert.equal(await page.locator('header').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(36, 32, 122)',path+' header');
    assert.equal(await page.locator('.doc').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 253, 248)',path+' article surface');
    assert.equal(await page.locator('h1').isVisible(),true);
    assert.ok(await page.locator('header a[href="index.html"]').count());
    assert.ok(await page.locator('footer a[href="privacy.html"]').count());
    for(const size of [320,390,768,1440]) { await page.setViewportSize({width:size,height:900}); await noOverflow(); }
    assert.equal(await page.locator('a[href^="tel:"]').count(),path==='/imprint.html'?1:0,'Phone only in imprint');
    if(path==='/contact.html'){
      assert.equal(await page.locator('form').getAttribute('action'),'https://formspree.io/f/mgogroyd');
      assert.equal(await page.locator('form').getAttribute('method'),'POST');
      assert.equal(await page.locator('form').evaluate(f=>f.checkValidity()),false);
      assert.equal(await page.locator('input[name="privacy_acknowledged"]').getAttribute('required'),'');
    }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: DE/EN, Discord links, demo, setup, pricing, all legal pages, contact contract, 6 viewport widths, no JS errors.');
} finally {await browser.close(); await new Promise(r=>server.close(r));}
