import {architectURL} from './architect-preview.mjs';
import {slotPhoto} from './factory-profile-view.mjs';
import {guideWords} from './factory-guest-view.mjs';
import {themeFor} from './theme-manifest.mjs';

// Scene order follows the selected website page, a distinct room page if
// present, then the guest guide. Never turn a missing slot into a stock photo.
export function composeTour(v,profile){
 const {site,guide,selection,proposed}=v;
 const theme=themeFor(selection.collection);
 const id=v.propertyId;
 if(!id||site.base!=='/studio/project/'+id||v.surface!=='cinema'||site.status!==200||guide.status!==200||site.base!==guide.base||
  site.collection!==theme.id||guide.collection!==theme.id||proposed.collection!==theme.id||
  Number(guide.version)!==selection.version||site.version!==selection.version||
  profile!=null&&(profile.state!=='active'||profile.propertyId!==id))throw Error('Tour unavailable');
 const frames=[];
 function chapter(key,label,page){
  const {locale,city,country,current,body,photos}=page;
  const slots=photos.filter(k=>slotPhoto(profile,k));
  // Use the existing motion director. The static website composition
  // stays attached to the selected page when opening a destination.
  const cinema={terrace:'editorial',arch:'reverse',dusk:'editorial',folio:'panorama',
   diptych:'gallery',horizon:'panorama',salon:'immersive'};
  const arrangement=key==='rooms'?'reverse':cinema[page.layout]??page.layout;
  const layout=slots.length?arrangement:'type-only';
  const roomNames=page.blocks.find(b=>b.kind==='rooms')?.values.map(room=>room.name);
  frames.push({key,label,lang:locale,layout,slots,kicker:city+' · '+country,
   title:current.title,copy:body||roomNames?.join(' · ')||'',
   href:architectURL(v,{surface:'website',read:current.slug}),action:key==='rooms'?'Explore rooms':'Open website'});
 }
 chapter('website','Website',site);
 if(v.rooms){
  if(v.rooms.status!==200||v.rooms.current.slug!=='rooms'||v.rooms.base!==site.base||
   v.rooms.version!==site.version||v.rooms.collection!==theme.id)throw Error('Room preview unavailable');
  chapter('rooms','Rooms',v.rooms);
 }
 const words=guideWords(guide.lang);
 const slot=v.guestSlot&&slotPhoto(profile,v.guestSlot)?v.guestSlot:null;
 frames.push({key:'guide',label:'Guest guide',lang:guide.lang,layout:slot?'guide':'type-only',
  slots:slot?[slot]:[],kicker:words.welcome,title:guide.name,copy:guide.story??'',
  href:architectURL(v,{surface:'guide'}),action:'Open guide'});
 return {frames,theme,version:site.version,back:architectURL(v),name:site.name};
}
