import {layoutNames,navigationNames,editions,known} from './design-library.mjs';
import {proposeDesign} from './architect.mjs';
import {themeManifest,themeFor,componentsFor} from './theme-manifest.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';
import {selectedCollection} from './private-world.mjs';
import {composeWebsite} from './factory-website.mjs';
import {navigationFor} from './factory-website-view.mjs';
import {guestGuide} from './factory-guest.mjs';
import {guideSlot} from './factory-guest-view.mjs';
import {slotPhoto} from './factory-profile-view.mjs';
import {supportedLocales} from './locale.mjs';

const allowed=['version','collection','page','layout','lang','surface','navigation','edition'];
export const layoutLabels=Object.freeze({saved:'Saved layout',...layoutNames});
export function architectURL(v,extra={}){
 const {version,collection,page,layout,lang}=v.selection;
 const q=new URLSearchParams({version,collection,page,layout,lang,
  ...(v.selection.navigation?{navigation:v.selection.navigation}:{}),...(v.selection.edition?{edition:v.selection.edition}:{}),...extra});
 if(q.get('edition')==='saved')q.delete('edition');
 if(q.get('navigation')==='saved')q.delete('navigation');
 return v.base+'/architect?'+q;
}

// The edited page and the page being inspected are independent. Keep the
// proposed change when navigating the full website or another guide language.
export function architectPreview(hotel,draft,profile,params){
 const bad={status:400,message:'Choose a valid design preview.'};
 if(!hotel.id||hotel.id!==draft.propertyId||!Number.isSafeInteger(draft.version)||draft.version<1||
  profile!=null&&(profile.state!=='active'||profile.propertyId!==hotel.id))throw Error('Design unavailable');
 const surface=params.get('surface')??'pair';
 if(!['pair','website','guide','review','cinema','library'].includes(surface))return bad;
 const keys=allowed.concat(surface==='website'?['read']:surface==='guide'?['view','topic']:[]);
 if([...params.keys()].some(k=>!keys.includes(k)||params.getAll(k).length!==1))return bad;
 const version=draft.version;
 if(params.get('version')!==String(version))return {status:409,message:'Reopen the current design in Studio.'};
 const original=normalizeSiteSpec(draft);
 const page=params.get('page')??(original.pages.find(p=>p.slug==='home')??original.pages[0]).slug;
 const current=original.pages.find(p=>p.slug===page);
 const collection=params.get('collection')??original.collection;
 const lang=params.get('lang')??hotel.dna.locale;
 const layout=params.get('layout')??'saved';
 if(!current||!selectedCollection(collection)||!supportedLocales.includes(lang)||!Object.hasOwn(layoutLabels,layout))return bad;
 const chosen=layout==='saved'?current.layout:layout;
 const navigation=params.get('navigation')??'saved';
 if(navigation!=='saved'&&!known(navigationNames,navigation))return bad;
 const edition=params.get('edition')??'saved';
 if(edition!=='saved'&&!known(editions,edition))return bad;
 const proposed=proposeDesign(original,{collection,page,layout:chosen,
  edition:edition==='saved'?original.edition:edition,
  navigation:navigation==='saved'?original.navigation:navigation});
 const changeNavigation=original.navigation!==proposed.navigation;
 const changeCollection=collection!==original.collection;
 const changeLayout=current.layout!==chosen;
 const next={...proposed,propertyId:hotel.id,version};
 // Project the existing authenticated inputs in memory. A trial is never
 // treated as a reviewed page or used to look up another hotel's media.
 const source=profile?{...profile,reviewedPages:[]}:null;
 const site=composeWebsite(hotel,next,source,new URLSearchParams({page:params.get('read')??page,version}));
 if(site.status!==200)return {status:site.status,message:site.message};
 const guideParams=new URLSearchParams({version,lang,view:params.get('view')??'home'});
 if(params.has('topic'))guideParams.set('topic',params.get('topic'));
 const guide=guestGuide(hotel,next,source,guideParams);
 if(guide.status!==200)return bad;
 const selection={version,collection,page,layout,lang};
 if(navigation!=='saved')selection.navigation=navigation;
 if(edition!=='saved')selection.edition=edition;
 const guestSlot=guideSlot(guide.view);
 const guestPhoto=!!guestSlot&&!!slotPhoto(source,guestSlot);
 const v={status:200,propertyId:hotel.id,base:site.base,surface,selection,theme:themeFor(collection),saved:themeFor(original.collection),
  manifest:themeManifest.revision,original,proposed,site,guide,guestSlot:guestPhoto?guestSlot:null,
  components:componentsFor(site,guide,{guestPhoto,nav:navigationFor(site)}),
  changeCollection,changeLayout,changeNavigation,changed:original.edition!==proposed.edition||changeCollection||changeLayout||changeNavigation,current,chosen};
 if(surface==='cinema'&&page!=='rooms'&&site.pages.some(p=>p.slug==='rooms')){
  v.rooms=composeWebsite(hotel,next,source,new URLSearchParams({page:'rooms',version}));
  if(v.rooms.status!==200)return bad;
 }
 for(const item of site.pages)item.href=architectURL(v,{surface:'website',read:item.slug});
 const back=architectURL(v);
 site.architectBack=back;
 guide.architectBack=back;
 guide.architectURL=(view,topic,lang)=>architectURL(v,{surface:'guide',view,lang,...(topic?{topic}:{})});
 return v;
}
