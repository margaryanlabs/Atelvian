import {createHash} from 'node:crypto';
import {architectPreview,architectURL} from './architect-preview.mjs';
import {renderArchitect} from './architect-view.mjs';
import {renderWebsite} from './factory-website-view.mjs';
import {renderGuestGuide} from './factory-guest-view.mjs';
import {planStatus} from './factory-activation.mjs';

function scope(v,profile,grant){
 return createHash('sha256').update(JSON.stringify(['architect-v1',v.base,v.selection,v.manifest,
  v.original,v.proposed,profile??null,grant])).digest('hex');
}
export async function architectRequest({id,call,profiles,params,form,csrf,res,send,redirect,failure}){
 const closed=()=>failure(403,'This design is unavailable.');
 const stale=()=>failure(409,'Reopen Architect to review the latest design.');
 if(form&&(params.get('surface')!=='review'||form.confirm!=='yes'||!form.stamp||
  Object.keys(form).some(k=>!['csrf','stamp','confirm'].includes(k))))return failure(400,'Confirm the design review.');
 let v,hotel,draft,profile;
 try{
  if(!(await call('hotel.projects')).some(p=>p.id===id))return closed();
  hotel=await call('hotel.get',id);
  draft=await call('site.get',id);
  if(hotel?.id!==id||draft?.propertyId!==id)return closed();
  profile=await profiles?.inspect(hotel,draft);
  v=architectPreview(hotel,draft,profile,params);
 }catch{return closed()}
 if(v.status!==200)return failure(v.status,v.message);
 let message='',grant;
 if(v.surface==='review'){
  if(!v.changed)message='The selected design already matches the saved draft.';
  else if(profile&&v.changeCollection)message='The approved hotel profile is tied to '+v.saved.name+'. You can try other collections here. Return to the saved collection to change the page layout.';
  else{
   let owner=false;
   try{owner=await call('owner.access',id)===true}catch{}
   if(!owner)message='Only a hotel owner can confirm a design change.';
   else{
    try{
     const plan=planStatus(await call('billing.get',id),hotel.dna.roomCount,Date.now());
     if(plan.eligible&&plan.features.includes('website'))grant=plan.version;
    }catch{}
    if(!grant)message='Saving this design requires a current website plan that covers the hotel’s room count.';
   }
  }
 }
 const stamp=grant?scope(v,profile,grant):null;
 if(form){
  if(!stamp||stamp!==form.stamp)return stale();
  try{
   const recheck=async()=>{
    const latest=await profiles?.inspect(hotel,draft);
    return scope(v,latest,grant)===stamp;
   };
   const result=await call('site.design',id,{version:draft.version,source:v.original,page:v.current.slug,layout:v.chosen,
    collection:v.theme.id,grant,recheck,confirm:true,stamp});
   if(result?.propertyId!==id||result.version!==draft.version+1)return stale();
   return redirect(architectURL(v,{version:result.version,layout:'saved'}));
  }catch{return stale()}
 }
 const policy="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action ";
 res.setHeader('Content-Security-Policy',policy+(v.surface==='pair'||stamp?"'self'":"'none'"));
 if(v.surface==='website')return send(200,renderWebsite(v.site,profile));
 if(v.surface==='guide')return send(200,renderGuestGuide(v.guide,profile,null));
 return send(200,renderArchitect(v,profile,{message,stamp,csrf}));
}
