import {restoreDecision} from './architect-permission.mjs';
import {historySize,historyWindow,siteVersion} from './site-history.mjs';
import {composeWebsite} from './factory-website.mjs';
import {renderWebsite} from './factory-website-view.mjs';
import {renderHistory,renderComparison} from './factory-history-view.mjs';

export function historySelection(params,version){
 const bad={status:400,message:'Check the selected version.'};
 for(const key of params.keys()){
  if(!['version','page','source','preview'].includes(key)||params.getAll(key).length!==1)return bad;
 }
 if(!siteVersion(version)||params.get('version')!==String(version))
  return {status:409,message:'Open the latest website history.'};
 const read=k=>{
  const n=Number(params.get(k));
  return siteVersion(n)&&String(n)===params.get(k)?n:null;
 };
 if(params.has('source')){
  const source=read('source'),preview=params.get('preview');
  if(!source||source>=version||params.has('page')||
    preview!==null&&(preview.length>64||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(preview)))return bad;
  return {status:200,version,source,preview};
 }
 const page=params.has('page')?read('page'):1;
 if(params.has('preview')||!page||page>Math.ceil(version/historySize))return bad;
 historyWindow(version,page);
 return {status:200,version,page};
}

// Reuse the saved G12 composition. A historical page can only use currently
// authorized hotel details. It never inherits the current copy approvals.
function preview(hotel,view,profile,slug){
 const draft={...view.selected,propertyId:hotel.id,version:view.source};
 const active=profile?.state==='active'&&view.current.collection===draft.collection?
  {...profile,reviewedPages:[]}:null;
 const v=composeWebsite(hotel,draft,active,new URLSearchParams({page:slug,version:view.source}));
 if(v.status!==200)return null;
 v.historyBack=v.base+'/history?version='+view.version+'&source='+view.source;
 for(const p of v.pages)p.href=v.historyBack+'&preview='+p.slug;
 return renderWebsite(v,active);
}

export async function historyRequest({id,params,form,csrf,call,profiles,res,send,failure,redirect}){
 let hotel,draft;
 try{
  if(await call('owner.access',id)!==true)throw Error();
  hotel=await call('hotel.get',id);
  draft=await call('site.get',id);
  if(hotel?.id!==id||draft?.propertyId!==id)throw Error();
 }catch{return failure(403,'Website history unavailable.')}
 const s=historySelection(params,draft.version);
 if(s.status!==200)return failure(s.status,s.message);
 const {source,version,preview:slug,page}=s;
 const input=source?{source,version}:{version,page};
 if(form){
  if(!source||slug||form.confirm!=='yes'||!form.stamp||
    Object.keys(form).some(k=>!['stamp','confirm','csrf'].includes(k)))return failure(400,'Review the version and confirm restoration.');
  try{
   const view=await call('site.compare',id,input);
   if(view?.propertyId!==id||view.version!==version||view.source!==source)throw Error();
   const decision=await restoreDecision(profiles,call,hotel,view);
   if(!decision.stamp||form.stamp!==decision.stamp)throw Error();
   const result=await call('site.restore',id,{...input,stamp:view.stamp,confirm:true,transition:decision.transition});
   if(result?.propertyId!==id||result.version!==version+1)throw Error();
   return redirect('/studio/project/'+id+'/history?version='+result.version);
  }catch{return failure(409,'Restore unavailable. Reopen the current website history.')}
 }
 const policy="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action ";
 res.setHeader('Content-Security-Policy',policy+(source&&!slug?"'self'":"'none'"));
 try{
  const v=await call(source?'site.compare':'site.history',id,input);
  if(v?.propertyId!==id||v.version!==version||v.source!==source)throw Error();
  if(source&&!slug){
   let stamp=null;
   try{stamp=(await restoreDecision(profiles,call,hotel,v)).stamp}catch{}
   return send(200,renderComparison(hotel,{...v,stamp},csrf));
  }
  const profile=await profiles?.inspect(hotel,draft);
  if(profile?.state==='active'&&profile.propertyId!==id)throw Error();
  if(!source)return send(200,renderHistory(hotel,draft,v,profile));
  const html=preview(hotel,v,profile,slug);
  return html?send(200,html):failure(404,'This page is missing from the selected version.');
 }catch{return failure(409,'Reopen the current website history.')}
}
