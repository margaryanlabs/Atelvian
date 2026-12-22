import {launchReview} from './factory-launch.mjs';
import {informationPhotos} from './factory-information.mjs';
import {checkInquiry,inquiryContext,renderInquiry} from './factory-inquiry.mjs';
import {renderProposal} from './factory-proposal-view.mjs';
import {handoffDecision,handoffState,proposalDecision} from './presentation-handoff.mjs';
import {publishingURL,releasePage} from './factory-release.mjs';
import {renderPublishing} from './factory-publishing-view.mjs';

export async function publishingRequest({id,call,actor,inspectDecision,teamEnabled=false,accessEnabled=false,handoff,inquiry,profiles,store,params,form,csrf,res,send,failure,redirect}){
 if(!store?.enabled(id))return failure(403,'Publishing unavailable.');
 const authorize=async propertyId=>{
  if(propertyId!==id||await call('owner.access',id)!==true)throw Error('Owner access required');
  const hotel=await call('hotel.get',id),draft=await call('site.get',id);
  if(hotel?.id!==id||draft?.propertyId!==id)throw Error('Property unavailable');
  const profile=await profiles.inspect(hotel,draft);
  const proof=profile?.state==='active'?await profiles.releaseEvidence(hotel,draft,profile.revision):{};
  return {owner:true,actor:await actor(),hotel,draft,profile,...proof};
 };
 const invalid=()=>failure(400,'Check the requested publishing view.');
 const closed=()=>failure(410,'This private release is no longer available.');
 const rehearsal=inquiry&&params.get('view')==='inquiry';
 const names=[...params.keys()];
 if(names.some(k=>params.getAll(k).length!==1||!['version','view','release','page','asset',...(rehearsal?['lang']:[])].includes(k)))return invalid();
 const view=params.get('view')??'overview',candidate=params.has('release');
 if((!rehearsal&&!['overview','checks','history','launch','proposal'].includes(view))||!params.has('version'))return invalid();
 if(candidate){
  if(params.has('view')||params.has('page')===params.has('asset')||form)return invalid();
 }else if(params.has('page')||params.has('asset'))return invalid();
 let v;
 try{v=await store.inspect(id,authorize)}catch{return failure(403,'Publishing unavailable.')}
 if(params.get('version')!==String(v.version))return failure(409,'Reopen the latest version in Studio.');
 if(v.ctx.informationOnly){
  if(rehearsal)return invalid();
  inquiry=false;
 }
 if(inquiry&&!candidate&&(rehearsal||!form&&view==='overview')&&v.release){
  let context;
  try{context=inquiryContext(v,await call('billing.get',id),Date.now())}catch{}
  if(rehearsal){
   const lang=params.get('lang')??(v.ctx.hotel.dna.locale==='ru'?'ru':'en');
   if(!['en','ru'].includes(lang))return invalid();
   if(!context)return closed();
   if(form&&form.scope!==context.scope)return failure(409,'Reopen the current inquiry rehearsal.');
   const result=form?checkInquiry(context,form):null;
   res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
   return send(result?.error?422:200,renderInquiry(v,context,csrf,result,lang));
  }
  v.inquiryAvailable=!!context;
 }
 if(rehearsal)return closed();
 if(view==='launch'){
  if(form)return invalid();
  const stamp=v.stamp;
  try{
   const servicePilot=accessEnabled&&teamEnabled&&store.reservationDesk?.(id)===true;
   const review=await launchReview(v,profiles,call,servicePilot,inspectDecision);
   // A second check catches changes while commercial evidence was loading.
   v=await store.inspect(id,authorize);
   if(v.stamp!==stamp||v.version!==Number(params.get('version'))||review.preview&&!v.release)return closed();
   v.launch={...review,accessEnabled,teamEnabled,deskEnabled:teamEnabled&&store.reservationDesk?.(id)===true};
  }catch{return closed()}
 }
 const context=async current=>handoffState(current,profiles,call).catch(()=>null);
 if(view==='proposal'){
  if(!handoff||v.ctx.informationOnly)return closed();
  const path=publishingURL(id,v.version),action=path+'&view=proposal';
  try{
   const state=form?.action==='withdraw'?null:await context(v);
   const recheck=async()=>!!state&&state.scope===(await context(await store.inspect(id,authorize)))?.scope;
   if(form){
    const decision=proposalDecision(form,state);
    if(!decision)return invalid();
    const receipt=await handoff(id,decision,state,recheck);
    if(!receipt.recorded)throw Error();
    return redirect(decision.action==='withdraw'?path:action+'#approval');
   }
   if(!state)return closed();
   const receipt=await handoff(id,{},state);
   if(!receipt.current||receipt.withdrawn||!await recheck()||state.deadline<=Date.now())return closed();
   const document=receipt.approved?receipt.document:state.edition;
   if(!document)return closed();
   res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
   return send(200,renderProposal(document,v.ctx.profile,{path,action,csrf,stamp:state.scope,
    deadline:state.deadline,sequence:receipt.sequence,approved:receipt.approved}));
  }catch{return form?failure(409,'Reopen Publishing and check the latest owner decision.'):closed()}
 }
 // A failed handoff must never prevent the owner from revoking G21.
 if(handoff&&!candidate&&view==='overview'){
  if(form&&['link','unlink'].includes(form.action)){
   if(params.has('view'))return invalid();
   const state=form.action==='link'?await context(v):null;
   const decision=handoffDecision(form,state);
   if(!decision)return invalid();
   try{
    const recheck=async()=>state?.scope===(await context(await store.inspect(id,authorize)))?.scope;
    const result=await handoff(id,decision,state,recheck);
    if(result.linked!==(form.action==='link'))throw Error();
    return redirect(publishingURL(id,v.version));
   }catch{return failure(409,'Reopen publishing and check the receipt and permissions.')}
  }
  if(!form){
   try{
    const state=await context(v);
    v.handoff={...await handoff(id,{},state),state};
   }catch{v.handoff=null}
  }
 }
 if(form){
  if(params.has('view')||Object.keys(form).some(k=>!['action','stamp','confirm','csrf'].includes(k))||
   !['stage','revoke'].includes(form.action)||form.confirm!=='yes')return invalid();
  if(form.stamp!==v.stamp)return failure(409,'Publishing has changed. Review the current version.');
  try{await store.decide(id,authorize,form)}catch{return failure(409,'Decision unavailable. Reopen publishing.')}
  return redirect(publishingURL(id,v.version));
 }
 const policy="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action ";
 res.setHeader('Content-Security-Policy',policy+(candidate||view==='launch'?"'none'":"'self'"));
 if(!candidate)return send(200,renderPublishing(v,view,csrf));
 if(!v.release||params.get('release')!==v.release)return closed();
 if(params.has('page')){
  const slug=params.get('page');
  if((v.ctx.informationOnly&&slug!=='home')||!v.ctx.draft.pages.some(p=>p.slug===slug))return failure(404,'Page unavailable.');
  return send(200,releasePage(v.ctx,v.release,slug));
 }
 const {hotel,draft,profile}=v.ctx;
 const asset=params.get('asset');
 const match=/^([a-z][a-z0-9-]{0,50})(?:\.(640|1280))?\.webp$/.exec(asset);
 const photos=v.ctx.informationOnly?informationPhotos(profile):profile.photos;
 if(!match||!photos.some(p=>[p,...p.variants].some(item=>item.url.endsWith('/'+asset))))return closed();
 const bytes=await profiles.media(hotel,draft,profile.revision,match[1],match[2]?Number(match[2]):null);
 if(!bytes)return closed();
 res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin'});
 return res.end(bytes);
}
