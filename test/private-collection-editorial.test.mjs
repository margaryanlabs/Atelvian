import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {arrival,identity} from '../src/private-collection/renaissance-opening.mjs';
import {finale} from '../src/private-collection/renaissance-commercial.mjs';
import {e} from '../src/private-collection/ui.mjs';

const context=(lang='en',publicDemo=false)=>{
 const h={name:'Hôtel & <Retreat> Пример ОченьДлинноеНазваниеОтеля',city:'Example City',
  location:{en:'Example coast',ru:'Пример побережья'},roomCount:17,
  brand:{headline:{en:'A distinctive stay',ru:'Особенный отдых'},story:{en:'Property-specific story',ru:'История именно этого отеля'}}};
 return {h,lang,publicDemo,t:(en,ru)=>lang==='ru'?ru:en,copy:obj=>e(obj[lang]),
  photo:(key,alt='')=>`<img src="/hotel/media/${key}.webp" alt="${e(alt)}">`,
  logo:'<span class="monogram">HR</span>',url:page=>'/private-collection/example/'+page+'?lang='+lang};
};
const chapterButton='<button class="index-button" data-show="chapters">Chapters</button>';
const count=(s,pattern)=>(s.match(pattern)||[]).length;

for(const lang of ['en','ru']){
 test('W02 '+lang+' arrival retains property identity, disclosure and one primary action',()=>{
  const c=context(lang),html=arrival(c,chapterButton);
  assert.match(html,/<h1 class="long-name">/);
  assert.ok(html.includes('Hôtel &amp; &lt;Retreat&gt;'));
  assert.ok(!html.includes('<Retreat>'));
  assert.ok(html.includes(e(c.h.location[lang])));
  assert.ok(html.includes(e(c.h.brand.headline[lang])));
  assert.equal(count(html,/<a class="cta" /g),1);
  assert.match(html,/<a class="cta" href="#identity"/);
  assert.match(html,/data-show="chapters"/);
  assert.ok(html.includes(lang==='en'?'Private concept · For your review':'Персональная концепция · Для согласования'));
  const demo=arrival(context(lang,true),chapterButton);
  assert.ok(demo.includes(lang==='en'?'Fictional hotel · Illustrative concept':'Вымышленный отель · Дизайн-концепция'));
 });
 test('W02 '+lang+' identity retains the scoped profile, three photos and accessible palette labels',()=>{
  const c=context(lang),html=identity(c);
  assert.ok(html.includes(e(c.h.name)));
  assert.ok(html.includes(e(c.h.brand.story[lang])));
  assert.ok(html.includes(e(c.h.location[lang])));
  assert.match(html,/class="rn-identity-brand" aria-label="[^"]+"/);
  assert.equal(count(html,/<figure class="rn-identity-/g),3);
  assert.equal(count(html,/<figcaption>/g),3);
  for(const key of ['hero','interior','welcome'])assert.ok(html.includes('/hotel/media/'+key+'.webp'));
  assert.equal(count(html,/<span aria-hidden="true"><\/span><small>/g),4);
  assert.ok(html.includes('Cormorant Garamond')&&html.includes('Manrope'));
  assert.ok(html.includes('17 '+(lang==='en'?'rooms':'номеров')));
  assert.ok(html.includes(c.url('website')));
  assert.ok(!html.includes('Villa Aurelia'));
 });
 test('W02 '+lang+' finale retains the private invitation URL, return anchor and disclosure',()=>{
  const c=context(lang),html=finale(c);
  assert.ok(html.includes(e(c.h.name)));
  assert.equal(count(html,/<a class="cta" /g),1);
  assert.ok(html.includes('href="'+c.url('invitation')+'"'));
  assert.match(html,/<a href="#arrival">/);
  assert.ok(html.includes('MARKARIAN TECHNOLOGIES'));
  assert.ok(html.includes(lang==='en'?'Private discussion · No paid commitment':'Персональное обсуждение · Без оплаты'));
  const demo=finale(context(lang,true));
  assert.ok(demo.includes(lang==='en'?'Fictional preview · No commitment':'Демонстрация без обязательств'));
 });
}

test('W02 editorial palette contrast targets on solid surfaces and worst-case white photo',async()=>{
 const css=await readFile(new URL('../public/private-collection/renaissance.css',import.meta.url),'utf8');
 const token=name=>css.match(new RegExp('--'+name+':(#[0-9a-f]{6,8})(?:;|})','i'))?.[1];
 const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255);
 const lum=rgb=>rgb.slice(0,3).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const ivory=rgb(token('rn-ivory')),obsidian=rgb(token('rn-obsidian')),gold=rgb(token('rn-gold')),ink=rgb(token('rn-ink')),paper=rgb(token('rn-paper'));
 const scrim=rgb(token('rn-photo-scrim'));
 const overWhite=scrim.slice(0,3).map(v=>v*scrim[3]+1-scrim[3]);
 assert.ok(contrast(ivory,obsidian)>=4.5,'ivory/obsidian');
 assert.ok(contrast(ink,paper)>=4.5,'ink/paper');
 assert.ok(contrast(ivory,overWhite)>=4.5,'ivory on the full scrim over white');
 assert.ok(contrast(gold,overWhite)>=3,'large gold text on the full scrim over white');
});

import {hotel} from '../src/private-collection/hotels.mjs';
import {offerCard} from '../src/private-collection/chapters.mjs';
import profile from '../src/private-collection/preview.json' with {type:'json'};

test('Private terms are scoped to the validated property and currency',()=>{
 for(const [name,currency,monthly,setup] of [
  [profile.name,'EUR',49,0],
  ['Business Hotel International Conference Centre','USD',81,100],
  ['Курортный комплекс у подножия гор и побережья','GBP',92,120]
 ]){
  const h=hotel({...profile,name,currency,offer:{...profile.offer,currency,monthly,setup}});
  const money=n=>new Intl.NumberFormat('ru',{style:'currency',currency}).format(n);
  const card=offerCard({...context('ru'),h,money});
  for(const text of [name,money(setup),money(monthly),h.offer.terms.ru])assert.ok(card.includes(text));
  if(name!==profile.name)assert.ok(!card.includes(profile.name));
 }
 for(const offer of [undefined,{...profile.offer,monthly:null},{...profile.offer,currency:'US1'}]){
  assert.throws(()=>hotel({...profile,offer}));
 }
});

test('Standard plans default to USD independently of guest rates and preserve negotiated zero',()=>{
 const {terms,scope}=profile.offer;
 for(const [plan,setup,monthly] of [['Starter',99,19],['Essential',249,29],['Professional',499,49],['Signature',999,99]]){
  const h=hotel({...profile,offer:{plan,terms,scope}});
  assert.deepEqual(h.offer,{plan,terms,scope,currency:'USD',setup,monthly});
  assert.equal(h.currency,'EUR');
 }
 const offer={...profile.offer,currency:'GBP',setup:0,monthly:12};
 const h=hotel({...profile,offer});
 assert.deepEqual(h.offer,offer);
 assert.match(offerCard({...context('en'),h}),/£12.00/);
 assert.throws(()=>hotel({...profile,offer:{terms,scope,plan:'Professional',setup:0}}));
});

test('Property links are opt-in, scoped to HTTPS and do not change demo booking semantics',()=>{
 const contacts={email:'hotel@example.org',phone:'+44 123 4567',website:'https://example.org/'};
 assert.equal(hotel({...profile,contacts}).bookingMode,'direct_inquiry');
 for(const invalid of [{bookingMode:'native'},{bookingMode:'external'},{bookingMode:'external',bookingUrl:'javascript:alert(1)'},{contacts:{phone:'12345?bad'}},{contacts:{email:'a@example.org?bcc=x'}},{contacts:{website:'https://user:pass@example.org'}}]){
  assert.throws(()=>hotel({...profile,...invalid}));
 }
});
