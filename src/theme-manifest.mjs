import {openings,navigation,roomEditions,known,layoutNames,pairedOpening,resolveNavigation} from './design-library.mjs';
// Only authored sources are compiled. Requests select an immutable recipe by ID.
import {createHash} from 'node:crypto';
import {collections} from './collections.mjs';
import {designProfile} from './design-engine.mjs';
import {worldComposition} from './renaissance-worlds.mjs';
import {royaleDirection} from './collections-royale.mjs';

const luminance=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
export const paletteContrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
export const primaryForeground=p=>paletteContrast(p.paper,p.primary)>=4.5?p.paper:paletteContrast('#ffffff',p.primary)>=4.5?'#ffffff':'#101412';

const freeze=value=>{
 if(value&&typeof value==='object'){
  for(const item of Object.values(value))freeze(item);
  Object.freeze(value);
 }
 return value;
};
const check=x=>{if(!x)throw Error('Invalid theme recipe')};
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
const choices={
 hero:Object.keys(openings).map(k=>k==='split'?'editorial':k).concat('type-only'),
 navigation:[...Object.keys(navigation),'guide'],
 rooms:['inventory','register',...Object.keys(roomEditions)],gallery:['single','pair','journal',...Object.keys(roomEditions)],story:['essay','passage','column'],
 services:['facts','disclosure','directory'],booking:['page-link'],motion:['arrow','arrival','still'],
 type:['serif','sans']
};
export const themeComponents=freeze(choices);
const families={editorial:['split'],reverse:['offset'],panorama:['wide'],gallery:['center','offset']};
function compile({id,name,description}){
 const {paper,ink,primary,accent}=designProfile(id);
 const palette={paper,ink,primary,accent,onPrimary:primaryForeground({paper,primary})};
 const composition=worldComposition(id),direction=royaleDirection(id);
 check(/^[a-z]+(?:-[a-z]+)*$/.test(id)&&Object.values(palette).every(c=>/^#[0-9a-f]{6}$/.test(c)));
 check(paletteContrast(paper,ink)>=4.5&&paletteContrast(primary,palette.onPrimary)>=4.5);
 check(Object.hasOwn(families,composition.family)&&families[composition.family].includes(direction.composition));
 for(const ratio of [composition.cover,composition.interior])check(/^[1-9]\d*\/[1-9]\d*$/.test(ratio));
 check(/^\d{1,2}% \d{1,2}%$/.test(composition.focal)&&/^[\d.]+fr [\d.]+fr$/.test(composition.columns));
 const type=['metropolitan','nordic','urban-loft','avant-garde'].includes(id)?'sans':'serif';
 const recipe={id,name,description,palette,composition,reference:direction.composition,materials:direction.materials,type};
 return {...recipe,revision:digest(recipe)};
}
const rows=collections.map(compile);
check(new Set(rows.map(r=>r.id)).size===rows.length);
const manifest={schemaVersion:1,components:themeComponents,collections:rows};
export const themeManifest=freeze({...manifest,revision:digest(manifest)});
const index=new Map(rows.map(r=>[r.id,r]));
export function themeFor(id){
 const recipe=index.get(id);
 check(recipe);
 return recipe;
}
export function heroLayout(collection,layout){
 const theme=themeFor(collection);
 check(known(layoutNames,layout));
 if(layout==='split')return 'editorial';
 return layout==='editorial'?theme.composition.family:layout;
}
export function websiteNavigation(pages,label){
 return resolveNavigation('auto',pages,label);
}

// Resolve only from the normalized G11 / G12 / G13 projections. A theme
// can never manufacture a missing photo, booking action or hotel fact.
export function componentsFor(site,guide,{guestPhoto=false,reducedMotion=false,nav}={}){
 check(site.status===200&&guide.status===200&&site.collection===guide.collection&&
  String(site.version)===String(guide.version)&&site.base===guide.base);
 const theme=themeFor(site.collection);
 const blocks=site.blocks.map(b=>b.kind);
 check(known(navigation,nav)&&site.photos.length<=2&&
  (site.photos.length<2||pairedOpening(site.layout)));
 const web={hero:site.photos.length?site.layout:'type-only',navigation:nav,type:theme.type,
  motion:reducedMotion?'still':'arrow'};
 if(site.photos.length)web.gallery=site.photos.length===2?'pair':'single';
 const illustrated=known(roomEditions,site.edition);
 const journal=site.edition==='journal'||illustrated;
 if(journal&&blocks.includes('feature'))web.gallery=site.edition;
 if(blocks.includes('rooms'))web.rooms=illustrated?site.edition:journal?'register':'inventory';
 if(blocks.includes('text')||blocks.includes('story'))web.story=journal?'column':'essay';
 if(blocks.includes('services'))web.services=journal?'directory':'facts';
 if(site.pages.some(p=>p.slug==='reservations'))web.booking='page-link';
 const guest={navigation:'guide',type:theme.type,motion:guestPhoto&&guide.view==='home'&&!reducedMotion?'arrival':'still'};
 if(guestPhoto)guest.gallery='single';
 if(guide.story&&guide.view==='home')guest.story='passage';
 if(guide.services.length&&guide.view==='services')guest.services='disclosure';
 for(const surface of [web,guest])for(const [slot,value] of Object.entries(surface))
  check(themeComponents[slot].includes(value));
 return {web,guest};
}
