import {collections,collectionIds} from './collections.mjs';
const palettes={
 signature:['#f5f1e8','#101917','#234338','#c9ad7f'],metropolitan:['#e8ebeb','#17202a','#364b5a','#c3a47e'],heritage:['#e7ded0','#392e27','#57443b','#8c7661'],mediterranean:['#f5e9d9','#42342a','#a34e36','#d5aa7b'],alpine:['#e6e9e3','#23332c','#35594a','#b7a182'],nordic:['#f4f3ef','#263238','#60716b','#a8aca3'],imperial:['#f0e8dc','#261a23','#542d3a','#bd9a62'],coastal:['#edf4f1','#173c49','#2d6372','#c5b392'],'urban-loft':['#e1ddd6','#242323','#514b46','#b7794d'],wellness:['#edf0e2','#263a2a','#526d4c','#c3b888'],desert:['#f3dfc8','#503321','#985d3c','#c9915d'],'avant-garde':['#f1f0ed','#17171c','#35295b','#b8cb3e']
};
const variants=['editorial','immersive','gallery'];
export const pageCatalog=Object.freeze([
 ['home','Welcome'],['rooms','Rooms & suites'],['reservations','Reservations'],['gallery','Gallery'],['restaurant','Dining'],['experiences','Experiences'],['offers','Offers'],['services','Guest services'],['reviews','Reviews'],['location','Location'],['about','About'],['contact','Contact'],['faq','FAQ'],['policies','Policies']
].map(([slug,title])=>Object.freeze({slug,title})));
export function designProfile(collection,variant='editorial'){
 if(!collectionIds.includes(collection)||!variants.includes(variant))throw Error('Unknown design');
 const [paper,ink,primary,accent]=palettes[collection];
 return {collection,variant,paper,ink,primary,accent}
}
export function conceptPages(hotel){
 if(!hotel||!collectionIds.includes(hotel.style))throw Error('Unknown hotel design');
 return pageCatalog.map(p=>({slug:p.slug,title:p.slug==='home'?hotel.name:p.title,body:p.slug==='home'?hotel.tagline:p.slug==='rooms'?hotel.rooms.map(r=>r.name+' — '+r.description).join(' | '):'Fictional concept. '+p.title+' content requires owner approval. No real services, availability or claims.',layout:p.slug==='gallery'?'gallery':p.slug==='home'?'immersive':'editorial'}))
}
export function collectionOptions(){return collections.flatMap(c=>variants.map(v=>designProfile(c.id,v)))}
