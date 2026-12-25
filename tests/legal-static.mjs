import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const cancel='https://support.discord.com/hc/en-us/articles/26729692307351-How-to-Cancel-your-Premium-App-Subscription';
const refund='https://support.discord.com/hc/en-us/articles/360012668071-Refund-Policy';
const monet='https://support.discord.com/hc/en-us/articles/5330075836311-Monetization-Terms';
const pages=['privacy','terms','support','contact','imprint'];
test('all five legal routes have language-correct static equivalents, reciprocal links, common CSS and a business contact',()=>{for(const p of pages){for(const lang of ['en','de']){const file=p+(lang==='de'?'-de':'')+'.html';assert.ok(existsSync(new URL('../'+file,import.meta.url)),file);const html=read(file);assert.match(html,new RegExp(`<html lang="${lang}"`));assert.match(html,/href="style\.css"/);assert.ok(html.includes('href="'+p+(lang==='de'?'':'-de')+'.html"'));assert.match(html,/contact@kamilunavo\.com/);assert.doesNotMatch(html,/acciento89@gmail\.com|href="tel:|151 14082801/);}}});
test('Discord-only premium routes accurately identify reseller and provide direct cancellation and refund resources',()=>{for(const p of ['terms.html','terms-de.html','support.html','support-de.html','index.html']){const h=read(p);for(const link of [cancel,refund])assert.ok(h.includes(link),`${p}: ${link}`);if(p.startsWith('terms')){assert.ok(h.includes(monet));assert.match(h,/reseller|Wiederverkäufer/i);}assert.doesNotMatch(h,/stripe\.com|paypal\.com/);}});
test('the existing POST form documents actual processor and uses acknowledgement rather than forced consent',()=>{for(const p of ['contact.html','contact-de.html']){const h=read(p);assert.match(h,/action="https:\/\/formspree\.io\/f\/mgogroyd" method="POST"/);assert.match(h,/name="_subject" value="OneClick Translator contact request"/);for(const field of ['name','email','topic','discord_user_id','discord_server_id','message','privacy_acknowledged'])assert.ok(h.includes(`name="${field}"`),field);assert.match(h,/Formspree/);assert.match(h,/privacy_acknowledged" value="yes" required/);assert.doesNotMatch(h,/agree that my information|willige ein|stimme.*Verarbeitung/i);}});
test('privacy explains website hosting/IP, purpose and legal bases, Formspree transfer, rights, storage and no unverified named bot host',()=>{for(const p of ['privacy.html','privacy-de.html']){const h=read(p);for(const word of ['GitHub Pages','IP','Formspree','DeepL','Discord','Art. 6','§ 25','https://formspree.io/legal/privacy-policy/'])assert.ok(h.includes(word),`${p} ${word}`);assert.doesNotMatch(h,/Railway|acciento89@gmail\.com/);assert.match(h,/complain|Beschwerde/i);assert.match(h,/withdraw.*consent|Einwilligung.*widerruf/i);}});
test('homepage language selection is URL-based without cookie or Web Storage; legal fallback works without JS',()=>{const js=read('marketing.js'),html=read('index.html');assert.doesNotMatch(js,/localStorage|sessionStorage|document\.cookie/);assert.match(js,/searchParams/);assert.match(js,/data-de-href/);for(const p of pages)assert.ok(html.includes(`href="${p}-de.html"`),p);});

test('executing homepage language script changes German legal hrefs and persists explicitly in URL only',()=>{
 let currentUrl='http://127.0.0.1:3122/';const location={get href(){return currentUrl}};
 const button=lang=>({dataset:{language:lang},handlers:{},classList:{toggle(){}},setAttribute(){},addEventListener(key,cb){this.handlers[key]=cb;}});
 const de=button('de'),en=button('en');const anchor={href:'privacy.html',dataset:{en:'Privacy',de:'Datenschutz'},getAttribute(key){return key==='data-de-href'?'privacy-de.html':'privacy.html'}};
 const document={documentElement:{classList:{add(){}}},querySelectorAll(sel){if(sel==='[data-en][data-de]')return [anchor];if(sel==='[data-language]')return [de,en];if(sel==='[data-en-href][data-de-href]')return [anchor];return [];},querySelector(){return null;},getElementById(){return null;},addEventListener(){}};
 const window={location,history:{replaceState(_a,_b,url){currentUrl=url.href;}},ONECLICK_CONFIG:{}};
 runInNewContext(read('marketing.js'),{window,document,navigator:{language:'de-DE'},URL});assert.equal(document.documentElement.lang,'de');assert.equal(anchor.href,'privacy-de.html');assert.equal(new URL(currentUrl).searchParams.get('lang'),'de');en.handlers.click();assert.equal(document.documentElement.lang,'en');assert.equal(anchor.href,'privacy.html');assert.equal(new URL(currentUrl).searchParams.get('lang'),'en');
});

test('both policies distinguish verified German Hetzner bot/database infrastructure from static GitHub Pages and Formspree',()=>{
  const en=read('privacy.html'),de=read('privacy-de.html');
  assert.match(en,/Hetzner infrastructure in Germany/);
  assert.match(de,/Hetzner-Infrastruktur in Deutschland/);
  for(const policy of [en,de]){
    assert.match(policy,/https:\/\/www\.hetzner\.com\/legal\/privacy-policy/);
    assert.match(policy,/GitHub Pages/);assert.match(policy,/Formspree, Inc\./);
    assert.doesNotMatch(policy,/Railway/);
  }
  assert.match(read('README.md'),/kamilunavo\.com\/oneclick-translator\/privacy/);
});
