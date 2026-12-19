import {createHash, randomBytes, timingSafeEqual} from 'node:crypto';
import {readFile, writeFile, rename, link, unlink} from 'node:fs/promises';
import {join} from 'node:path';
import {createHotelDNA} from '../foundation.mjs';
import {supportedLocales} from '../locale.mjs';
import {collections} from '../collections.mjs';
import {designProfile} from '../design-engine.mjs';
import {buildGrowthPassport} from '../growth-passport.mjs';
import {commercialPlans} from './plans.mjs';
import sample from './preview.json' with {type:'json'};

export const designs = ['signature','heritage','metropolitan','coastal','imperial','mediterranean','alpine','nordic','urban-loft','wellness','desert','avant-garde'].map(id => ({
  ...designProfile(id), name: collections.find(c => c.id === id).name
}));
export const validSlug = s => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) &&
  s.length <= 55 && !['preview','assets'].includes(s);
const check = valid => { if (!valid) throw Error('Invalid collection configuration') };
const label = (s,max=160) => check(typeof s === 'string' && s.trim() && s.length <= max);
const amount = (n,max=1000000,min=0) => check(Number.isSafeInteger(n) && n>=min && n<=max);
const photo = s => check(typeof s === 'string' && /^[a-z][a-z0-9-]{0,50}$/.test(s));

export function hotel(config) {
  const h = structuredClone(config);
  const {languages, brand, rooms, services, offer, discovery} = h;
  check(Array.isArray(languages) && languages.length && new Set(languages).size===languages.length);
  for (const lang of languages) check(supportedLocales.includes(lang) && ['en','ru'].includes(lang));
  const localized = (o,max=700) => {
    for (const lang of languages) label(o[lang],max);
  };
  label(h.logo,16);
  const httpsLink=value=>{
    label(value,2048);
    check(/^https:\/\/[^\s\\]+$/i.test(value));
    const link=new URL(value);
    check(!link.username&&!link.password);
    return link.href;
  };
  if(h.contacts!==undefined){
    const info=h.contacts;
    check(info&&typeof info==='object'&&!Array.isArray(info));
    if(info.email!==undefined){
      label(info.email,254);
      check(/^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(info.email));
    }
    if(info.phone!==undefined){
      label(info.phone,36);
      check(/^\+?[0-9 ()-]+$/.test(info.phone)&&/^[0-9]{5,15}$/.test(info.phone.replace(/\D/g,'')));
    }
    if(info.website!==undefined)info.website=httpsLink(info.website);
  }
  if(h.bookingMode===undefined)h.bookingMode='direct_inquiry';
  check(['direct_inquiry','external'].includes(h.bookingMode));
  if(h.bookingMode==='external')h.bookingUrl=httpsLink(h.bookingUrl);
  if(h.qrOrigin) check(typeof h.qrOrigin==='string' && /^https:\/\/[a-z0-9.-]+$/.test(h.qrOrigin) &&
    new URL(h.qrOrigin).origin===h.qrOrigin);
  h.qrEntry=(h.qrOrigin||'')+'/private-collection/preview/guest';
  check(h.qrEntry.length<=53);
  if (h.logoPhoto) photo(h.logoPhoto);
  check(designs.some(d=>d.collection===brand.design) && /^#[0-9a-f]{6}$/i.test(brand.accent));
  check(Array.isArray(rooms) && rooms.length && rooms.length<=40);
  check(Array.isArray(services) && services.length<=20);
  for (const r of rooms) {
    label(r.name,100); photo(r.photo); localized(r.description);
    amount(r.night); amount(r.area,10000,1); amount(r.guests,20,1); amount(r.count,10000,1);
  }
  for (const s of services) {
    localized(s.name,100); localized(s.detail); photo(s.photo); amount(s.price);
  }
  for(const k of ['hero','compact','exterior','journey','welcome','interior','dining']) photo(h.photos[k]);
  for(const file of Object.values(h.photos)) photo(file);
  for(const k of ['breakfast','wifi_help','checkout']) localized(h.facts[k]);
  for(const k of ['title','description','query','answer','source']) localized(discovery[k],k==='title'?160:700);
  for(const s of [brand.headline,brand.story,h.policy,offer.scope,offer.terms,h.location]) localized(s);
  label(offer.plan,60);
  // A supplied price (including zero) is contractual. Never merge partial
  // overrides with the defaults or silently switch a negotiated currency.
  if(!['currency','monthly','setup'].some(key=>Object.hasOwn(offer,key))){
    const plan=commercialPlans.find(item=>item.name===offer.plan);
    check(plan);
    Object.assign(offer,{setup:plan.setup,monthly:plan.monthly,currency:'USD'});
  }
  amount(offer.setup); amount(offer.monthly);
  check(typeof offer.currency==='string' && /^[A-Z]{3}$/.test(offer.currency));
  const dna = createHotelDNA({...h, locale:languages[0],roomCount:rooms.reduce((sum,r)=>sum+r.count,0)});
  return {...h,...dna,media:new Set([...Object.values(h.photos),...rooms.map(r=>r.photo),
    ...services.map(s=>s.photo),h.logoPhoto].filter(Boolean))};
}

export function passport(h,lang,design) {
  return buildGrowthPassport({spec:{collection:design,pages:[
    {slug:'home',title:h.discovery.title[lang],body:h.discovery.description[lang]},
    {slug:'rooms',title:lang==='ru'?'Номера':'Rooms',body:h.rooms.map(r=>r.description[lang]).join(' ')},
    {slug:'contact',title:h.city,body:h.location[lang]}
  ]}});
}

export const preview = hotel(sample);
const digest = value => createHash('sha256').update(value).digest('hex');
export const secret = () => randomBytes(32).toString('base64url');
const week = 7*86400000;
export function authorized(pass,code) {
  return !!pass && typeof code==='string' && /^[a-zA-Z0-9_-]{43}$/.test(code) &&
    timingSafeEqual(Buffer.from(pass.hash),Buffer.from(digest(code)));
}

// Only the team CLI can issue or rotate credentials. Files live outside the web root.
export async function issue(directory,ttl=week,now=Date.now()) {
  check(Number.isSafeInteger(ttl) && ttl>0 && ttl<=week);
  const config=await readFile(join(directory,'profile.json'));
  hotel(JSON.parse(config));
  const code=secret();
  const pass={hash:digest(code),profile:digest(config),expires:now+ttl};
  const tmp=join(directory,'.issue-'+secret());
  await writeFile(tmp,JSON.stringify(pass),{mode:0o600,flag:'wx'});
  await rename(tmp,join(directory,'access.json'));
  return code;
}
export async function access(directory,now,read=readFile) {
  try {
    const pass=JSON.parse(await read(join(directory,'access.json'),'utf8'));
    if (!Number.isSafeInteger(pass.expires) || pass.expires<=now || pass.expires>now+week ||
        !/^[a-f0-9]{64}$/.test(pass.hash) || !/^[a-f0-9]{64}$/.test(pass.profile)) return null;
    const raw=await read(join(directory,'profile.json'));
    if(digest(raw)!==pass.profile) return null;
    return {...pass,raw,directory};
  } catch { return null }
}
function receiptFile(pass) {
  return join(pass.directory,`acceptance-${digest(pass.hash)}.json`);
}
export async function receipt(pass) {
  try { return JSON.parse(await readFile(receiptFile(pass),'utf8')) }
  catch(err) { if(err.code!=='ENOENT') throw err }
}
// Atomic, first acceptance wins across concurrent sessions. No guest or contact data.
export async function acceptOnce(pass,data) {
  const tmp=join(pass.directory,'.response-'+secret());
  await writeFile(tmp,JSON.stringify(data,null,2),{mode:0o600,flag:'wx'});
  try { await link(tmp,receiptFile(pass)) }
  catch(err) { if(err.code!=='EEXIST') throw err }
  finally { await unlink(tmp) }
  return receipt(pass);
}
