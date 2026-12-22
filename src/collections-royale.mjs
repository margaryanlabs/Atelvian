// Editorial references, not photos of the fictional hotel or its sellable rooms.
import {editionURL} from './private-collection/editions.mjs';
const sources=Object.freeze({
 stone:['1767617577939-690ed39cd160','Timiciuc Andrei','open-doors-reveal-a-sunny-courtyard-with-stone-buildings-2Q3vHA5tcew'],
 lounge:['1621293954908-907159247fc8','Frames For Your Heart','modern-hotel-lobby-with-designer-furniture-and-wood-walls-zSG-kd-L6vw'],
 sea:['1776876648949-63ccabf63b10','Natacha Missakian','elegant-hotel-room-with-a-view-of-the-sea-3gdMevwmb1U'],
 mountain:['1766852287368-01975b8ad3d9','Shalev Cohen','modern-hotel-building-nestled-in-a-mountain-landscape-J92PMp8R124'],
 suite:['1776763018821-8feeaeeee0a5','Antonio Araujo','a-well-lit-hotel-room-with-seating-and-a-desk-xQbmc2FnK3Y'],
 abstract:['1772010005112-95fb9c49231f','Ricardo Gomez Angel','modern-architecture-with-dramatic-lighting-and-sharp-angles-5Zh-yLUu98Y'],
 imperialHall:['1677129667171-92abd8740fa3','Quang Nguyen Vinh','a-hotel-lobby-with-a-chandelier-hanging-from-the-ceiling-WR1bkBstInw'],
 mediterraneanCourt:['1756249199103-6d1844b6b88a','MiguelPhoto','courtyard-with-terracotta-tiles-and-lush-green-plants-R51gXFq6vfs'],
 nordicRoom:['1610307522657-8c0304960189','Erika Osberg','white-wooden-bed-frame-with-white-bed-linen-ipwPdhT1S6k'],
 loftBrick:['1773069459487-3d2d7bb4532e','Kai Damm-Jonas','loft-interior-with-exposed-brick-walls-and-modern-furniture-8o6Z2j1XX6U'],
 wellnessPool:['1776761731034-248be1b3184d','Antonio Araujo','tropical-resort-with-pool-beside-a-calm-ocean-bVNB68XJwqk'],
 desertArrival:['1749649815248-c021405f13ba','Salman Sidheek','entrance-of-al-wathba-desert-resort-spa-8kHPU9261Rs'],
 sculpturalCurve:['1774802035606-590915c872ff','Adrien Olichon','curving-concrete-architecture-with-dramatic-shadows-HOrhjQISKY4'],
 diningHall:['1711906449524-833a8a0bfd88','Stefan Lehner','a-dining-room-filled-with-lots-of-tables-and-chairs-Afiwcf1QXsk'],
 morningTable:['1687783451933-ce93aa1687c9','Olga Pukhalskaya','a-wooden-table-topped-with-a-cup-of-coffee-and-a-croissant-t3fml85WJv4'],
 urbanRoom:['1743410976738-180b1f15f339','niraj golhar','a-modern-hotel-room-with-a-bed-and-bathroom-thb9M2F4QTs'],
 classicRoom:['1702675303021-896a006e5e97','Mohamed Jamil Latrach','a-view-of-a-hotel-room-through-a-doorway-7pyGzYhVSGc'],
 minimalRoom:['1772476361154-e894ba10d757','Meklay YOTKHAMSAY','a-neatly-made-bed-in-a-modern-hotel-room-mNdhu5gl_P4']
,
 resortSunset:['1561501900-3701fa6a0864','Roberto Nickson','building-with-infinity-pool-MA82mPIZeGI'],
 quietCourt:['1760262645776-633204d88ded','Agnieszka Stankiewicz','courtyard-with-a-pool-and-modern-architecture-tQSOaloFQmo'],
 transferArrival:['1762599107234-6373d3467d25','Josh Marty','elegant-hotel-entrance-at-night-with-a-car-8iDVTjCL94c'],
 coastalBedroom:["1718942899965-4fc10607d805","Michael Lock","a-bedroom-with-a-view-of-the-ocean-AMDFVRlTlAU"],
 creteBedroom:["1790419683322-b08a7050c424","Marie Dehayes","hotel-bedroom-with-stone-wall-JQPdhYRLR24"],
 chandelierBedroom:["1722605923725-1497c247cc20","Lisa Anna","a-bed-room-with-a-neatly-made-bed-and-a-chandelier-D_xllQoSXD4"],
 timberBedroom:["1727270921836-3d51d25d9e33","Clay Banks","a-bedroom-with-a-bed-and-a-fireplace-in-it-W3bI-XFSu5A"],
 brickBedroom:["1643068479014-2606af0e84d6","Nahima Aparicio","a-bedroom-with-a-brick-wall-and-a-white-bed-Z6PWdg9RsCg"],
 tropicalBedroom:["1793891703633-0623d02dde98","Alef Morais","bedroom-with-view-of-tropical-beach-fypjVxy73i4"],
 agafayBedroom:["1674160797233-4807abd77a32","Chloé Lefleur","a-bedroom-with-two-beds-and-a-rug-on-the-floor-2zJlQUp_-ZQ"],
 concreteBedroom:["1790213680302-0a7f81115a45","nad Assa","modern-bedroom-with-concrete-wall-avjbwwV72M0"],
 desertCourt:["1760261799672-2469a6c4c6f3","Agnieszka Stankiewicz","courtyard-with-pool-and-palm-trees-in-desert-architecture-VBi7cdnaMBk"],
 sculpturalDining:["1790501128977-4fcbbd46ddbd","Adrien Olichon","restaurant-interior-with-large-chandelier-EME4j2rVQK8"],
 grandDining:["1724855946374-a028e00e4a16","Max Titov","a-dining-room-with-a-large-chandelier-and-white-table-cloths-mmfh29fWFXw"],
 alpineSetting:["1768834582248-c9a7e0c1139d","Alan Jiang","rustic-wooden-lodge-nestled-in-a-mountain-landscape-pQynaUcdg3I"],
 timberDining:["1685270066116-e8a877927d3e","Madeline Liu","a-restaurant-with-wooden-walls-and-tables-and-chairs-y38-s0fKb0k"],
 warmDining:["1777502286448-35389817f504","Martin Baron","restaurant-tables-and-chairs-with-warm-wood-accents-uUoVKLLDsGI"]
});
const directions=Object.freeze({
 signature:['lounge','suite','The art of quiet arrivals.','Natural textures · Warm light','split'],
 metropolitan:['abstract','urbanRoom','A city in a different rhythm.','Precise lines · Urban character','offset'],
 heritage:['stone','classicRoom','A story worth staying in.','Stone · Craft · Memory','center'],
 mediterranean:['mediterraneanCourt','creteBedroom','Days filled with light.','Sunlit courtyards · Natural stone','split'],
 alpine:['mountain','timberBedroom','Closer to the quiet.','Mountain setting · Timber tones','wide'],
 nordic:['nordicRoom','minimalRoom','Less, but considered.','Clean lines · Functional calm','offset'],
 imperial:['imperialHall','chandelierBedroom','An arrival to remember.','Formal elegance · Rich textures','center'],
 coastal:['sea','coastalBedroom','Where the sea slows time.','Blue horizons · Airy details','wide'],
 'urban-loft':['loftBrick','brickBedroom','Stay outside the ordinary.','Industrial form · Warm contrast','offset'],
 wellness:['wellnessPool','tropicalBedroom','Return to yourself.','Restful space · Natural materials','split'],
 desert:['desertArrival','agafayBedroom','Silence has a landscape.','Earth tones · Sculptural form','wide'],
 'avant-garde':['sculpturalCurve','concreteBedroom','A stay like no other.','Sculptural forms · Bold contrasts','offset']
});
const e=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function royaleDirection(id){if(!Object.hasOwn(directions,id))throw Error('Unknown collection');const [hero,interior,headline,materials,composition]=directions[id];return {hero,interior,headline,materials,composition}}
// Metadata is provenance, not certification of third-party property or trademark rights.
const reviewedKeys=new Set(['diningHall','morningTable','urbanRoom','classicRoom','minimalRoom','resortSunset','quietCourt','transferArrival']);
const majestySourceMetadata=Object.freeze({
  "desertCourt": {"world":"desert","subject":"Desert courtyard, pool and palms","role":"setting","sourceChecked":"2026-12-16","license":"Unsplash License (source page statement)","imageCheck":"pending","propertyRights":"not confirmed"},
  "sculpturalDining": {"world":"avant-garde","subject":"Restaurant doorway, chandelier and bar","role":"dining","sourceChecked":"2026-12-16","license":"Unsplash License (source page statement)","imageCheck":"pending","propertyRights":"not confirmed"},
  "grandDining": {"world":"imperial","subject":"Formal dining room with chandelier and white linens","role":"dining","sourceChecked":"2026-12-16","license":"Unsplash License (source page statement)","imageCheck":"pending","propertyRights":"not confirmed"},
  "alpineSetting": {"world":"alpine","subject":"Mountain lodge, Seceda, Italy","role":"setting","sourceChecked":"2026-12-16","license":"Unsplash License (source page statement)","imageCheck":"pending","propertyRights":"not confirmed"},
  "timberDining": {"world":"nordic","subject":"Wood-paneled dining interior","role":"dining","sourceChecked":"2026-12-16","license":"Unsplash License (source page statement)","imageCheck":"pending","propertyRights":"not confirmed"},
  "warmDining": {"world":"signature","subject":"Modern restaurant with warm timber","role":"dining","sourceChecked":"2026-12-16","license":"Unsplash License (source page statement)","imageCheck":"pending","propertyRights":"not confirmed"},
  "coastalBedroom": {
    "world": "coastal",
    "subject": "Ocean-facing hotel bedroom, Vietnam",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  },
  "creteBedroom": {
    "world": "mediterranean",
    "subject": "Natural stone hotel bedroom, Crete",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  },
  "chandelierBedroom": {
    "world": "imperial",
    "subject": "Bedroom with chandelier",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  },
  "timberBedroom": {
    "world": "alpine",
    "subject": "Residential loft bedroom with timber and fireplace, not an Alpine hotel",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  },
  "brickBedroom": {
    "world": "urban-loft",
    "subject": "Brick bedroom, Tulum",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  },
  "tropicalBedroom": {
    "world": "wellness",
    "subject": "Bedroom overlooking tropical beach",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  },
  "agafayBedroom": {
    "world": "desert",
    "subject": "Twin beds and rug in Agafay, Morocco",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  },
  "concreteBedroom": {
    "world": "avant-garde",
    "subject": "Contemporary residential bedroom with concrete wall",
    "sourceChecked": "2026-12-16",
    "license": "Unsplash License (source page statement)",
    "imageCheck": "pending",
    "propertyRights": "not confirmed"
  }
});
// Descriptions refer to editorial photographs, never to a hotel's real inventory.
const subjects={
 stone:'Stone courtyard seen through open doors',lounge:'Wood-panelled hotel lounge',
 sea:'Guest room overlooking the sea',mountain:'Hotel among mountain peaks',
 suite:'Light-filled room with a desk and seating',abstract:'Angular architecture in strong light',
 imperialHall:'Chandelier above a hotel lobby',mediterraneanCourt:'Terracotta courtyard with green planting',
 nordicRoom:'White linen on a pale timber bed',loftBrick:'Exposed brick loft interior',
 wellnessPool:'Pool beside a calm ocean',desertArrival:'Arched resort entrance',
 sculpturalCurve:'Curved concrete facade in shadow',diningHall:'Dining room with rows of tables',
 morningTable:'Coffee and a croissant on a wooden table',urbanRoom:'Contemporary bedroom and bathroom',
 classicRoom:'Guest room framed by a doorway',minimalRoom:'Neatly made bed in a modern room',
 resortSunset:'Infinity pool alongside a building',quietCourt:'Pool in a contemporary courtyard',
 transferArrival:'Car outside an illuminated hotel entrance'
};
const subject=key=>majestySourceMetadata[key]?.subject??subjects[key];
export function editorialMediaCatalog(){return Object.entries(sources).map(([key,[id,author,slug]])=>({key,id,author,subject:subject(key),propertyRights:'not confirmed',source:'https://unsplash.com/photos/'+slug,review:Object.hasOwn(majestySourceMetadata,key)?'source-page-reviewed-image-pending':reviewedKeys.has(key)?'source-and-image-reviewed':'legacy-reference',usage:'illustrative editorial reference',...majestySourceMetadata[key]}))}
export function editorialCollectionCoverage(){return Object.entries(directions).map(([world,[hero,interior]])=>({world,hero,interior,interiorReview:editorialMediaCatalog().find(x=>x.key===interior).review}))}
// MAJESTY M04.2: role-specific reference boards. Shared assets are intentional
// editorial references, not documentation of a real property or destination.
const collectionSettings=Object.freeze({
 signature:'quietCourt',metropolitan:'transferArrival',heritage:'mediterraneanCourt',
 mediterranean:'quietCourt',alpine:'alpineSetting',nordic:'lounge',imperial:'transferArrival',
 coastal:'resortSunset','urban-loft':'abstract',wellness:'quietCourt',desert:'desertCourt','avant-garde':'abstract'
});
const collectionDining=Object.freeze({signature:'warmDining',nordic:'timberDining',imperial:'grandDining','avant-garde':'sculpturalDining',alpine:'morningTable',wellness:'morningTable'});
export function editorialCollectionBoard(id){
 const d=royaleDirection(id),setting=collectionSettings[id];
 const dining=Object.hasOwn(collectionDining,id)?collectionDining[id]:'diningHall';
 return [{role:'Identity',key:d.hero},{role:'Interior',key:d.interior},{role:'Dining inspiration',key:dining},{role:'Architectural setting',key:setting}];
}
// Audit uses catalogue metadata, not a claim about actual network availability.
export function editorialMediaAudit(){
 const catalog=editorialMediaCatalog(),byKey=new Map(catalog.map(x=>[x.key,x])),usage=new Map();
 const worlds=Object.keys(directions).map(world=>{
  const slots=editorialCollectionBoard(world).map(({role,key})=>{
   const media=byKey.get(key);
   usage.set(key,(usage.get(key)||0)+1);
   return {role,key,review:media?.review??'missing',imageCheck:media?.imageCheck??'not recorded',propertyRights:media?.propertyRights??'not confirmed'};
  });
  return {world,slots,distinct:new Set(slots.map(x=>x.key)).size};
 });
 const roles=worlds[0].slots.map(({role})=>{
  const slots=worlds.flatMap(w=>w.slots.filter(x=>x.role===role));
  return {role,assignments:slots.length,distinct:new Set(slots.map(x=>x.key)).size};
 });
 return {catalogCount:catalog.length,assignedDistinct:usage.size,assignments:worlds.reduce((n,w)=>n+w.slots.length,0),roles,worlds,missingKeys:worlds.flatMap(w=>w.slots.filter(x=>x.review==='missing').map(x=>x.key)),shared:[...usage].filter(([,count])=>count>1).map(([key,count])=>({key,count})),sourcePagePendingImage:catalog.filter(x=>x.review==='source-page-reviewed-image-pending').length,productionApproval:'not established'};
}
export function editorialPagePhoto(id,page){
 const board=editorialCollectionBoard(id);
 return board[page==='rooms'||page==='reservations'?1:page==='restaurant'?2:page==='experiences'||page==='gallery'?3:0].key;
}
export function reserveRoomPhoto(key){return key==='terrace'?'sea':key==='residence'?'urbanRoom':'suite'}
export function royalePhoto(key,{width=1000,eager=false,preload=false,credit=true,describe=false,study=null}={}){
 if(!Object.hasOwn(sources,key))throw Error('Unknown editorial asset');
 const artwork=study&&editionURL(study+'.webp');
 const [id,author,slug]=sources[key],url=w=>'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w='+w+'&q=80';
 return '<figure class="royale-photo" data-media-key="'+e(key)+'"><span class="ux-media-placeholder" aria-hidden="true"><span>Editorial reference</span><span>Image preview</span></span>'+(artwork?'<picture><source type="image/webp" srcset="'+artwork+'">':'')+'<img src="'+e(url(width))+'" srcset="'+e(url(480))+' 480w, '+e(url(1000))+' 1000w, '+e(url(1600))+' 1600w" sizes="'+(eager?'(max-width: 760px) 100vw, 65vw':'(max-width: 760px) 100vw, 40vw')+'" width="1000" height="750" alt="'+(describe?e('Editorial reference — '+subject(key)):'')+'" '+(eager?'fetchpriority="high"':preload?'loading="eager" fetchpriority="low"':'loading="lazy"')+' decoding="async" referrerpolicy="no-referrer">'+(artwork?'</picture><figcaption>ATELVIAN · Concept study &nbsp; / &nbsp; <a href="https://unsplash.com/photos/'+e(slug)+'" rel="noopener noreferrer">Reference · '+e(author)+' / Unsplash</a></figcaption>':credit?'<figcaption>Editorial inspiration · <a href="https://unsplash.com/photos/'+e(slug)+'" rel="noopener noreferrer">'+e(author)+' / Unsplash</a></figcaption>':'<figcaption>Editorial inspiration · '+e(author)+' / Unsplash</figcaption>')+'</figure>';
}
export function royaleCollectionCard(c,i){
 const d=royaleDirection(c.id);
 return '<a href="/demo/'+e(c.slug)+'" class="ga-collection"><div class="royale-cover">'+royalePhoto(d.hero,{width:800,credit:false})+'</div><div><span class="ga-index">'+String(i+1).padStart(2,'0')+' / '+e(c.name)+'</span><h3>'+e(c.hotel)+'</h3><p>'+e(c.description)+'</p><span class="ga-link">Explore concept ↗</span></div></a>';
}
export function renderRoyaleHotel(h,{pages,current,variant}){
 const d=royaleDirection(h.style),url=slug=>'/demo/'+e(h.slug)+'?page='+e(slug)+'&amp;variant='+variant;
 const nav='<nav class="royale-nav" aria-label="Hotel pages">'+pages.filter(p=>['home','rooms','gallery','restaurant','experiences','contact'].includes(p.slug)).map(p=>'<a href="'+url(p.slug)+'"'+(p.slug===current.slug?' aria-current="page"':'')+'>'+e(p.slug==='home'?'Home':p.title)+'</a>').join('')+'</nav>';
 const all='<details class="royale-all"><summary>All 14 pages</summary><nav aria-label="All concept pages">'+pages.map(p=>'<a href="'+url(p.slug)+'"'+(p.slug===current.slug?' aria-current="page"':'')+'>'+e(p.title)+'</a>').join('')+'</nav></details>';
 const variants='<nav class="royale-variants" aria-label="Composition">'+['editorial','immersive','gallery'].map(v=>'<a href="/demo/'+e(h.slug)+'?page='+e(current.slug)+'&amp;variant='+v+'"'+(v===variant?' aria-current="page"':'')+'>'+v+'</a>').join('')+'</nav>';
 const home=current.slug==='home', roomPage=current.slug==='rooms', gallery=current.slug==='gallery';
 const copy='<div class="royale-copy"><p class="eyebrow">'+e(h.city)+' · FICTIONAL CONCEPT</p><h1>'+e(home?d.headline:current.title)+'</h1><p class="royale-lead">'+e(home?h.tagline:roomPage?'Discover the accommodation concept. Images are editorial references, not actual rooms.':gallery?'Explore the visual direction of this fictional property.':current.body)+'</p><div class="royale-actions"><a class="royale-button" href="'+url(home?'rooms':'home')+'">'+(home?'Explore rooms':'Return to hotel')+' ↗</a><a href="/booking-demo" class="royale-text-link">Try sample booking ↗</a></div></div>';
 const position=pages.findIndex(p=>p.slug===current.slug);
 const leaf=(p,dir)=>'<a rel="'+dir+'" href="'+url(p.slug)+'"><span>'+(dir==='prev'?'Previous':'Next')+'</span>'+e(p.title)+'</a>';
 const reader='<nav class="royale-reader" aria-label="Browse concept">'+leaf(pages.at(position-1),'prev')+'<span>'+String(position+1).padStart(2,'0')+' / '+pages.length+'</span>'+leaf(pages[(position+1)%pages.length],'next')+'</nav>';
 const plate=royalePhoto(editorialPagePhoto(h.style,current.slug),{width:1600,eager:true,study:home?h.style:null});
 const hero='<section class="royale-hero royale-'+d.composition+' magnum-hotel-'+e(h.style)+'">' +copy+plate+'</section>';
 const rooms='<section class="royale-rooms"><p class="eyebrow">THE ACCOMMODATION CONCEPT</p><h2>Find your space.</h2><div class="royale-room-grid">'+h.rooms.map((r,i)=>'<article>'+(roomPage&&i===0?'<p class="mj-room-reference-note">Interior inspiration shown above; this room description is illustrative.</p>':royalePhoto(i===0?d.interior:'minimalRoom',{width:1000}))+'<div><h3>'+e(r.name)+'</h3><p>'+e(r.description)+'</p><a class="royale-text-link" href="/booking-demo">Explore sample booking ↗</a></div></article>').join('')+'</div></section>';
 return '<header class="royale-header"><a href="'+url('home')+'" class="royale-brand">'+e(h.name)+'</a>'+nav+'<a class="royale-text-link" href="/#l05">All collections ↗</a></header><main class="royale-hotel variant-'+variant+'"><div class="royale-controls"><span>DESIGN CONCEPT · '+e(d.materials)+'</span>'+variants+all+'</div>'+hero+(home||roomPage?rooms:gallery?'<section class="royale-rooms mj-editorial-board"><p class="eyebrow">EDITORIAL MOODBOARD</p><h2>The visual language.</h2><p>Independent references for the concept’s identity, interior and dining. Shared photographs are not views of this fictional hotel.</p><div class="royale-room-grid">'+editorialCollectionBoard(h.style).filter(x=>x.role!=='Architectural setting').map(x=>'<article><h3>'+e(x.role)+'</h3>'+royalePhoto(x.key)+'</article>').join('')+'</div></section>':'')+reader+'<section class="royale-end"><p class="eyebrow">A CONCEPT BY ATELVIAN</p><h2>Make it yours.</h2><p>Fictional hotel, editorial inspiration only. No real reservations or payments. The sample booking opens the Ivory House demonstration, not this property’s live availability.</p><a href="/welcome?collection='+e(h.style)+'" class="royale-button">Create your own hotel concept ↗</a></section></main><footer class="royale-footer"><a href="/">ATELVIAN</a><span>Synthetic reference property · No live transactions</span></footer>';
}
