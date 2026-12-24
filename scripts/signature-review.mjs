import fs from 'node:fs';
import z from 'node:zlib';
import {renderGuestEntry} from '../src/physical-entry.mjs';
import {renderComposerDemo} from '../src/site-preview.mjs';
import {pageCatalog} from '../src/design-engine.mjs';
import {renderLanding,renderHotel} from '../src/render.mjs';
import {publicPlans} from '../src/public-offers.mjs';
import {renderCommercialPage} from '../src/commercial-experience.mjs';
import {collections} from '../src/collections.mjs';
import {findPublicHotel} from '../src/hotels.mjs';
import {studioThemeCSS} from '../src/studio-theme-css.mjs';
import {renderRequestPrivacy} from '../src/welcome-experience.mjs';
import {guestExperiencePage} from '../src/guest-experience-adapter.mjs';
// Re-render public views from the same application, keeping the approved S13
// synthetic fixture bundle and its local editorial JPEGs outside source control.
// node scripts/signature-review.mjs /path/to/export13.json /new/private/directory [revision]
import {resolve,join} from 'node:path';
const [, , fixture, output, revision='Signature']=process.argv;
if(!fixture||!output||!/^[a-z0-9.-]{1,64}$/i.test(revision))throw Error('Supply the private S13 review export, an empty output directory and an optional revision');
const dir=resolve(output),read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
if(fs.existsSync(dir)&&fs.readdirSync(dir).length)throw Error('Review output must be empty');
fs.mkdirSync(dir+'/images',{recursive:true});
fs.cpSync(new URL('../public/signature',import.meta.url),dir+'/signature',{recursive:true});
import {royalePhoto,editorialMediaCatalog} from '../src/collections-royale.mjs';
const references=Object.fromEntries(editorialMediaCatalog().map(it=>[it.key,it.id]));
const {css,pages,assets,roomPhotos}=JSON.parse(fs.readFileSync(fixture,'utf8'));
for(const [k,v] of Object.entries(css))if(v.type==="Buffer")css[k]=Buffer.from(v.data).toString();
for(const [k,v] of Object.entries(assets)){
 if(!/^[a-z0-9-]+$/i.test(k))throw Error('Unexpected media identifier');
 fs.writeFileSync(join(dir,'images',k+'.jpg'),Buffer.from(v,'base64'));
}
css['/styles.css']=read('public/styles.css')+'\n'+read('public/ux-refinement.css')+'\n'+studioThemeCSS();
pages['/']=renderLanding();
pages['/pricing']=renderCommercialPage('/pricing');
for(const a of publicPlans)for(const b of publicPlans){
 const q='from='+a.id+'&to='+b.id;
 pages['/pricing?'+q]=renderCommercialPage('/pricing',q);
}
pages['/guest-entry']=renderGuestEntry();
pages['/request-privacy']=renderRequestPrivacy();
pages['/experience?studio=website']=renderCommercialPage('/experience','studio=website');
for(const key in pages)if(key.startsWith('/demo/ivory-house'))pages[key]=renderHotel(findPublicHotel('ivory-house'),key.split('?')[1]||'');
for(const c of collections){
 const h=findPublicHotel(c.slug);
 if(c.id==='signature'||!h)continue;
 pages['/demo/'+c.slug]=renderHotel(h);
 pages['/composer-demo?collection='+c.id]=renderComposerDemo('collection='+c.id);
 for(const {slug} of pageCatalog)pages['/demo/'+c.slug+'?page='+slug]=renderHotel(h,'page='+slug);
}
for(let step=0;step<=4;step++){
 const q='service=cleaning&step='+step+'&view=requests';
 pages['/guest-demo?'+q]=(await guestExperiencePage(q)).html;
}
const reserve=read('src/reserve-experience.mjs').replace(/^import .*$/m,'').replaceAll('export function','function');
const photo=read('src/collections-royale.mjs').match(/function reserveRoomPhoto[^\n]+/)[0];
const render='const renderBooking=(()=>{const royalePhoto=key=>roomPhotos[key];\n'+photo+'\n'+reserve+'\nreturn renderReserveExperience})();';
for(const path in pages){
 pages[path]=pages[path].replace(/<img [^>]*src="\/brand-assets[^>]*>/g,'<span>QR unavailable offline</span>').replace(/<img [^>]*src="data:,"[^>]*>/g,'').replaceAll('value="fixture"','value=""')
 .replace(/<figure class="royale-photo" data-media-key="([^"]+)">[\s\S]*?<\/figure>/g,(s,key)=>{
  if(assets[references[key]])return s;
  const alternate=({mountain:'resortSunset',nordicRoom:'creteBedroom',imperialHall:'diningHall',loftBrick:'urbanRoom',wellnessPool:'quietCourt',desertArrival:'stone',sculpturalCurve:'abstract',timberBedroom:'classicRoom',desertCourt:'mediterraneanCourt'})[key]||'lounge';
  return royalePhoto(alternate,{describe:true,credit:false});
 })
 .replace(/<source [^>]*>/g,'').replace(/ srcset="[^"]+"/g,'')
 .replace(/<img [^>]*src="https:\/\/images.unsplash.com\/photo-([^?"]+)[^>]*>/g,(s,id)=>assets[id]?s.replace(/src="[^"]+"/,'src="asset:'+id+'"'):'');
}
// Use the same external stylesheets as the application. Only hash targeting
// needs a review alias, since navigation is confined to a read-only frame.
const sheets={};
for(const [index,[path,source]] of Object.entries(css).entries()){
 const file='styles-'+index+'.css';
 fs.writeFileSync(join(dir,file),source.replaceAll(':target',':is(:target,.s13-target)'));
 sheets[path]=file;
}
const bytes=z.gzipSync(JSON.stringify({css:sheets,pages,assets:Object.keys(assets),roomPhotos}),{level:7});
const html=read('scripts/signature-review.html').replace('__PAYLOAD__',()=>bytes.toString('base64')).replace('__SHA__',revision).replace('__RESERVE__',()=>render).replace('__MOTION__',()=>read('public/signature/runtime.js').replace('export function','function'));
fs.writeFileSync(dir+'/index.html',html);
console.log('screens',Object.keys(pages).length,html.length,'bytes')
