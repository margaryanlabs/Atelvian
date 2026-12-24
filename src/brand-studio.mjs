import {signatureArtwork} from './signature-brand.mjs';
import {collections} from './collections.mjs';
import {royaleDirection,royalePhoto} from './collections-royale.mjs';
import {designProfile} from './design-engine.mjs';
const e=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kinds=['welcome','room-sign','reception','dining-card','guest-guide'];
const labels={welcome:'Welcome card','room-sign':'Room plaque',reception:'Reception sign','dining-card':'Dining card','guest-guide':'Guest guide'};
const identities=Object.freeze({
 signature:['circle','Editorial serif','Brushed brass · natural oak','Quiet proportions'],
 heritage:['arch','Classical serif','Aged stone · dark timber','Architectural symmetry'],
 metropolitan:['square','Geometric sans','Dark metal · glass','Precise modern grid'],
 mediterranean:['sun','Warm serif','Terracotta · limestone','Sunlit rhythm'],
 alpine:['peak','Grounded serif','Timber · wool','Mountain silhouettes'],
 nordic:['line','Functional sans','Light oak · linen','Minimal geometry'],
 imperial:['diamond','Formal serif','Marble · gilded metal','Ceremonial balance'],
 coastal:['wave','Airy serif','Limestone · woven fibre','Open horizons'],
 'urban-loft':['frame','Industrial sans','Exposed brick · steel','Structural rhythm'],
 wellness:['leaf','Soft serif','Botanical tones · natural textiles','Organic calm'],
 desert:['portal','Architectural serif','Sandstone · clay','Sculptural space'],
 'avant-garde':['offset','Expressive sans','Sculptural concrete · glass','Asymmetric composition']
});
const specimenGuides=Object.freeze({
 welcome:['Bedside or reception','Paper card','Confirm welcome copy and stock with the hotel.'],
 'room-sign':['Guest room door','Plaque prototype','Replace sample 204; verify mounting, dimensions and local signage requirements.'],
 reception:['Reception counter','Freestanding sign prototype','Confirm legibility, placement and actual sign dimensions.'],
 'dining-card':['Restaurant table','Menu cover prototype','Confirm venue name, menu contents and operating details.'],
 'guest-guide':['Guest room desk','Guide cover prototype','Confirm guest information and any authorized access instructions.']
});
export function brandSpecimenGuide(kind){
 if(!Object.hasOwn(specimenGuides,kind))throw Error('Unknown brand specimen');
 const [placement,medium,approval]=specimenGuides[kind];
 return {kind,placement,medium,approval,format:'148 × 210 mm · SVG',status:'Editable concept; production proof required'};
}
export function renderBrandSpecimenGuide(kind){
 const g=brandSpecimenGuide(kind);
 return '<div class="mj-brand-specimen-guide"><p><strong>'+e(g.placement)+'</strong> · '+e(g.medium)+'</p><p>'+e(g.format)+'</p><p>'+e(g.approval)+'</p><small>'+e(g.status)+'</small></div>';
}
export function brandIdentity(collection){
 const c=collections.find(x=>x.id===collection);if(!c)throw Error('Unknown brand identity');
 const [geometry,typography,materials,character]=identities[collection],p=designProfile(collection);
 return {collection,hotel:c.hotel,mark:c.hotel.split(' ').map(x=>x[0]).join('').slice(0,3),geometry,typography,materials,character,palette:p};
}
const contrast=(a,b)=>{
 const l=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
 return (Math.max(l(a),l(b))+.05)/(Math.min(l(a),l(b))+.05);
};
const onPrimary=p=>contrast(p.paper,p.primary)>=4.5?p.paper:contrast('#ffffff',p.primary)>=4.5?'#ffffff':'#101412';
function markGeometry(kind){
 return {
 circle:'<circle cx="0" cy="0" r="43"/>',
 arch:'<path d="M-43 44V0A43 43 0 0 1 43 0V44Z"/>',
 square:'<rect x="-43" y="-43" width="86" height="86"/>',
 sun:'<path d="M-43 34V4A43 43 0 0 1 43 4V34M-48 44H48M0-57V-47"/>',
 peak:'<path d="M-48 36L0-48 48 36ZM-38 44H38"/>',
 line:'<path d="M-44-40H44M-44 40H44"/>',
 diamond:'<path d="M0-57L57 0 0 57-57 0Z"/>',
 wave:'<path d="M-48-35Q-24-48 0-35T48-35M-48 38Q-24 25 0 38T48 38"/>',
 frame:'<path d="M-45-14V-45H-14M14-45H45V-14M45 14V45H14M-14 45H-45V14"/>',
 leaf:'<path d="M-46 0Q0-78 46 0Q0 78-46 0Z"/>',
 portal:'<path d="M-48 42V-4Q-48-47 0-47Q48-47 48-4V42M-37 42V-4Q-37-35 0-35Q37-35 37-4V42"/>',
 offset:'<path d="M-48-45H22V-30H48V45H-22V30H-48Z"/>'
 }[kind];
}
export function brandMark(collection){
 const b=brandIdentity(collection),p=b.palette,fg=onPrimary(p);
 return '<svg class="im-brand-mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" role="img" aria-label="'+e(b.hotel+' monogram concept')+'"><rect width="180" height="150" fill="'+p.primary+'"/><g transform="translate(90 75)" fill="none" stroke="'+p.accent+'" stroke-width="1.5">'+markGeometry(b.geometry)+'</g><text x="90" y="85" text-anchor="middle" font-family="'+(b.typography.includes('sans')?'Arial,sans-serif':'Georgia,serif')+'" font-size="30" fill="'+fg+'">'+e(b.mark)+'</text></svg>';
}
export function brandPalette(collection){
 const p=brandIdentity(collection).palette;
 return '<div class="im-brand-colors">'+['paper','ink','primary','accent'].map(k=>'<div><svg viewBox="0 0 100 42" role="img" aria-label="'+e(k+' '+p[k])+'"><rect width="100" height="42" fill="'+p[k]+'"/></svg><small>'+e(k)+'</small><strong>'+e(p[k])+'</strong></div>').join('')+'</div>';
}
export function physicalContext(collection,kind){
 const scene={welcome:['Bedside welcome','Paper stock · sample'], 'room-sign':['Guest room door','Plaque finish · sample'], reception:['Reception counter','Freestanding sign · sample'],'dining-card':['Table setting','Menu cover · sample'],'guest-guide':['Guest room desk','Guide cover · sample']}[kind];
 if(!scene)throw Error('Unknown physical context');
 return '<div class="im-object-context im-object-'+kind+'"><div class="im-object-prop" aria-hidden="true"></div><div class="im-object-sheet">'+brandAsset(collection,kind).svg+'</div><span class="im-object-caption">'+e(scene[0])+' · DIGITAL MOCKUP</span></div>';
}
export function brandAsset(collection,kind='welcome'){
 if(collection==='atelvian')return signatureArtwork(kind);
 const c=collections.find(x=>x.id===collection);if(!c||!kinds.includes(kind))throw Error('Unknown brand asset');
 const b=brandIdentity(collection),p=b.palette,mark=b.mark,fg=onPrimary(p);
 const title={welcome:'Welcome','room-sign':'204',reception:'Reception','dining-card':'At the table','guest-guide':'Your stay'}[kind];
 const type=['metropolitan','nordic','urban-loft','avant-garde'].includes(collection)?'Arial,sans-serif':'Georgia,serif';
 const txt=(x,y,size,value,fill=p.ink,font=type)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="'+font+'" font-size="'+size+'" fill="'+fill+'">'+e(value)+'</text>';
 const line=(y,color=p.accent)=>'<path d="M190 '+y+' H370" stroke="'+color+'" stroke-width="2"/>';
 const emblem=(y,color=p.ink)=>'<g transform="translate(280 '+y+')" fill="none" stroke="'+p.accent+'" stroke-width="2">'+markGeometry(b.geometry)+'</g>'+txt(280,y+12,30,mark,color);
 const footer=txt(280,749,11,'FICTIONAL DESIGN SPECIMEN',kind==='room-sign'?fg:p.ink,'Arial,sans-serif');
 const name=txt(280,235,25,c.hotel);
 let art='';
 if(kind==='welcome')art='<rect width="560" height="794" fill="'+p.paper+'"/><rect x="24" y="24" width="512" height="746" fill="none" stroke="'+p.accent+'" stroke-width="2"/>'+emblem(135)+name+txt(280,390,58,title)+line(432)+txt(280,505,19,'Make yourself at home.')+txt(280,550,13,'A CONSIDERED STAY',p.ink,'Arial,sans-serif');
 if(kind==='room-sign')art='<rect width="560" height="794" fill="'+p.primary+'"/><rect x="28" y="28" width="504" height="738" rx="8" fill="none" stroke="'+p.accent+'" stroke-width="3"/>'+emblem(139,fg)+txt(280,236,25,c.hotel,fg)+txt(280,450,180,title,fg)+line(490)+txt(280,545,16,'PRIVATE RETREAT',fg,'Arial,sans-serif');
 if(kind==='reception')art='<rect width="560" height="794" fill="'+p.paper+'"/><rect x="0" y="0" width="560" height="260" fill="'+p.primary+'"/>'+emblem(106,fg)+txt(280,218,26,c.hotel,fg)+txt(280,420,53,title)+line(465)+txt(280,545,20,'At your service.')+txt(280,593,14,'GUEST SERVICES',p.ink,'Arial,sans-serif');
 if(kind==='dining-card')art='<rect width="560" height="794" fill="'+p.paper+'"/><rect x="28" y="28" width="504" height="738" fill="none" stroke="'+p.accent+'" stroke-width="2"/>'+emblem(124)+name+txt(280,365,51,title)+line(408)+txt(280,475,24,'Breakfast & dining')+txt(280,530,15,'ASK RECEPTION FOR DETAILS',p.ink,'Arial,sans-serif');
 if(kind==='guest-guide')art='<rect width="560" height="794" fill="'+p.paper+'"/><rect x="0" y="0" width="560" height="210" fill="'+p.primary+'"/>'+emblem(98,fg)+txt(280,180,22,c.hotel,fg)+txt(280,340,54,title)+line(385)+txt(280,457,22,'Hotel information')+txt(280,507,22,'Room care & privacy')+txt(280,557,22,'Dining & experiences')+txt(280,650,13,'GUIDE SPECIMEN · NO ACCESS CODE',p.ink,'Arial,sans-serif');
 return {filename:collection+'-'+kind+'.svg',svg:'<svg xmlns="http://www.w3.org/2000/svg" width="148mm" height="210mm" viewBox="0 0 560 794" role="img" aria-label="'+e(c.hotel+' '+title)+'">'+art+footer+'</svg>'}
}
const brandURL=(collection,specimen)=>'/brand-demo?'+new URLSearchParams({collection,...(specimen?{specimen}:{})}).toString();
const brandDocument=(body,nav,focused=false)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN Brand Studio</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival sovereign-brand im-brand-studio'+(focused?' ux-brand-focused':'')+'"><a class="ga-skip" href="#brand-main">Skip to content</a><header class="ga-header"><a href="/" class="ga-wordmark">ATELVIAN<span>BRAND STUDIO</span></a><nav aria-label="Brand Studio navigation">'+nav+'</nav></header><main id="brand-main">'+body+'</main></body></html>';
const specimenCard=(c,k,focused=false)=>'<article id="brand-'+e(k)+'" class="sv-brand-object sv-brand-'+e(k)+'"><div class="sv-brand-art">'+physicalContext(c.id,k)+'</div><div><h'+(focused?'2':'3')+'>'+e(labels[k])+'</h'+(focused?'2':'3')+'><p>A5 · Editable SVG · Digital object mockup</p>'+renderBrandSpecimenGuide(k)+'<div class="ux-brand-actions"><a class="ga-button" href="/brand-assets/'+c.id+'/'+k+'.svg" download>Download SVG ↗</a>'+(focused?'':'<a class="ga-link" href="'+e(brandURL(c.id,k))+'#brand-main">View specimen ↗</a>')+'</div></div></article>';
export function renderBrandStudio(query=''){
 const q=new URLSearchParams(query),c=collections.find(x=>x.id===q.get('collection'))??collections[0],b=brandIdentity(c.id),d=royaleDirection(c.id),specimen=kinds.find(k=>k===q.get('specimen'));
 const chapter='<a class="ga-link" href="/?brand='+encodeURIComponent(c.id)+'#l11">Back to brand collection ↑</a>';
 if(specimen){
  const back='<a class="ga-link ux-studio-expand" href="'+e(brandURL(c.id))+'#brand-'+e(specimen)+'">Back to all materials</a>';
  return brandDocument('<section class="brand-lab sv-brand-lab"><div class="sv-brand-intro"><h1>'+e(labels[specimen])+'</h1><p>'+e(c.hotel)+' · Fictional identity specimen</p></div><nav class="ux-brand-specimen-nav" aria-label="Brand specimens">'+kinds.map(k=>'<a href="'+e(brandURL(c.id,k))+'#brand-main"'+(k===specimen?' aria-current="page"':'')+'>'+e(labels[k])+'</a>').join('')+'</nav><div class="brand-assets sv-brand-assets">'+specimenCard(c,specimen,true)+'</div><p class="ga-note">Editable A5 reference artwork; no manufacturing certification or live access.</p></section>',back,true);
 }
 return brandDocument('<section class="brand-lab sv-brand-lab"><div class="sv-brand-intro"><h1>Brand Studio.</h1><p>Choose a fictional collection. Explore and download five editable-vector A5 print specimens. No live guest access or hotel identity.</p></div><nav class="mj-brand-directory" aria-label="All twelve brand identities">'+collections.map(x=>'<a href="'+e(brandURL(x.id))+'"'+(x.id===c.id?' aria-current="page"':'')+'>'+e(x.name)+'</a>').join('')+'</nav><div class="sv-brand-palette-board"><div><h2>'+e(c.hotel)+'</h2><p>'+e(b.character)+'</p></div>'+brandPalette(c.id)+'</div><div class="im-brand-editorial"><div>'+brandMark(c.id)+'<p class="ga-kicker">MONOGRAM / '+e(b.geometry.toUpperCase())+'</p><p>'+e(b.typography)+'</p><p>'+e(b.materials)+'</p></div><div>'+royalePhoto(d.hero,{width:1000})+'<p class="ga-note">Architectural reference only, not a photograph of this fictional hotel.</p></div></div><h2 class="ux-brand-material-heading">Print collection</h2><div class="brand-assets sv-brand-assets">'+kinds.map(k=>specimenCard(c,k)).join('')+'</div><section class="mj-brand-production"><p class="ga-kicker">PRODUCTION REVIEW</p><h2>From artwork to a physical object.</h2><p>All five files are editable A5 reference vectors. Before manufacturing, confirm final dimensions, artwork, material, typography, colour proof and accessibility with the hotel and supplier. No bleed, CMYK profile, outlined fonts or manufacturing certification is supplied.</p></section><div class="sv-brand-entry"><h2>Public entry, not private access.</h2><p>Scan or download the fixed HTTPS preview QR. It opens only the public demonstration. No room credentials, NFC or live pairing.</p><img src="/brand-assets/public-preview-entry-qr.svg" alt="Public ATELVIAN preview entry QR" width="180" height="180"><a class="ga-button" href="/guest-entry">Open public entry ↗</a><a class="ga-link" href="/brand-assets/public-preview-entry-qr.svg" download>Download preview QR SVG</a><p><a href="/brand-assets/local-entry-qr.svg" download>Download local QR specimen</a> — encodes a localhost entry address on port 3000, not a mobile-reachable production address. Physical scan testing remains pending.</p></div></section>',chapter);
}
