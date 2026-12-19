// Read-only property guide. A staff preview is never a stay capability.
import {nativeIntent} from './ai-router.mjs';
import {supportedLocales} from './locale.mjs';
import {selectedCollection} from './private-world.mjs';
import {stayEntries} from './factory-profile-view.mjs';

export const guestViews=Object.freeze(['home','concierge','dining','services','hotel']);
const topics=['breakfast','checkout','policy','location','services','reception','wifi_help','parking','checkin','stay','unknown'];
// Exact additional phrases, scoped to this guide only. Ambiguous queries cannot
// execute a command, select a room, call a provider or search across properties.
const phrases=new Map(Object.entries({
 breakfast:['when is breakfast','what time is breakfast','когда завтрак','во сколько завтрак','завтраки','საუზმე','նախաճաշ'],
 checkout:['check-out','checkout','what time is checkout','when is checkout','выезд','время выезда','когда выезд','во сколько выезд','გასვლა','մեկնում'],
 location:['location','address','where is the hotel','адрес','где отель','მისამართი','հասցե'],
 policy:['policy','policies','hotel policy','правила','правила отеля','წესები','կանոններ'],
 services:['services','amenities','услуги','сервисы','მომსახურება','ծառայություններ'],
 reception:['contact','phone','контакты','телефон','ресепшен','контакт','კონტაქტი','կապ'],
 stay:['my room','my stay','мой номер','мой заказ','моя комната','ჩემი ოთახი','իմ սենյակը']
}).flatMap(([key,values])=>values.map(v=>[v,key])));
export function guestTopic(input){
 const intent=nativeIntent(input);
 if(intent.intent==='service'||intent.intent==='status')return 'stay';
 if(intent.intent==='fact')return intent.topic;
 return phrases.get(input.toLowerCase().trim().replace(/[?!.։؟]+$/u,'').trim())??'unknown';
}

export function guestURL(base,version,lang,view='home',topic=null){
 const q=new URLSearchParams({version:String(version),lang,view});
 if(topic)q.set('topic',topic);
 return base+'/guest?'+q;
}
export function guestGuide(hotel,draft,profile,params,form=null){
 const {id,dna}=hotel;
 if(!id||draft?.propertyId!==id||!Number.isSafeInteger(draft.version)||draft.version<1||
   !selectedCollection(draft.collection)||profile?.state==='active'&&profile.propertyId!==id)
  throw Error('Invalid guest guide context');
 const bad={status:400,message:'Check the guest guide selection.'};
 if(form){
  if(params.size||Object.keys(form).some(k=>!['csrf','lang','version','question'].includes(k))||
     typeof form.question!=='string'||!form.question.trim()||form.question.length>500)return bad;
 }else if([...params.keys()].some(k=>!['version','lang','view','topic'].includes(k)||params.getAll(k).length!==1))return bad;
 const version=form?form.version:params.get('version');
 if(version!==String(draft.version))return {status:409,message:'Reopen the current guest guide.'};
 const lang=form?form.lang:params.get('lang')??dna.locale;
 const view=form?'concierge':params.get('view')??'home';
 const topic=form?guestTopic(form.question):params.get('topic');
 if(!supportedLocales.includes(lang)||!guestViews.includes(view)||
    topic!==null&&(view!=='concierge'||!topics.includes(topic)))return bad;
 const base='/studio/project/'+id;
 if(form)return {status:303,location:guestURL(base,version,lang,view,topic)+'#answer'};
 const active=profile?.state==='active'?profile:null;
 const facts={};
 for(const row of active?.stay??[]){
  if(row.lang!==lang||!['breakfast','checkout','policy','location'].includes(row.key))continue;
  facts[row.key]={value:row.value,approvedAt:row.approvedAt};
 }
 const services=stayEntries(active,'services',lang).map(({title,value,price})=>({title,value,price}));
 const contacts=(active?.contacts??[]).filter(r=>['phone','email','website'].includes(r.key)).map(({key,value})=>({key,value}));
 const story=active?.content?.['story.'+lang]?.value;
 const answer=topic&&Object.hasOwn(facts,topic)?facts[topic]:null;
 return {status:200,base,version,lang,view,topic,answer,facts,services,contacts,story,
  name:dna.name,city:dna.city,currency:dna.currency,collection:draft.collection};
}
