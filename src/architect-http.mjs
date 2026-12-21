import {libraryBar,libraryPath,journalPath} from './design-library-view.mjs';
import {cinemaPolicy,renderCinema} from './cinematic-view.mjs';
import {createHash} from 'node:crypto';
import {architectPreview,architectURL} from './architect-preview.mjs';
import {renderArchitect} from './architect-view.mjs';
import {renderWebsite} from './factory-website-view.mjs';
import {renderGuestGuide} from './factory-guest-view.mjs';
import {targetFor,websiteGrant} from './architect-permission.mjs';

function scope(v,profile,grant,target){
 return createHash('sha256').update(JSON.stringify(['architect-v3',v.base,v.selection,v.manifest,libraryPath,journalPath,
  v.original,v.proposed,profile??null,grant,target])).digest('hex');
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
 let message='',grant,target=null;
 const readTarget=async current=>{
  if(!v.changeCollection||!current)return null;
  const result=await targetFor(profiles,hotel,draft.version,v.proposed);
  if(!result)throw Error('Missing design approval');
  return result;
 };
 if(v.surface==='review'){
  if(!v.changed)message='The selected design already matches the saved draft.';
  else{
   try{target=await readTarget(profile)}catch{
    message='The approved hotel profile does not include this collection. You can still preview it or return to '+v.saved.name+' to edit the layout.';
   }
   if(!message){
    let owner=false;
    try{owner=await call('owner.access',id)===true}catch{}
    if(!owner)message='Only a hotel owner can confirm a design change.';
    else{
     try{grant=await websiteGrant(call,hotel)}catch{}
     if(!grant)message='Saving this design requires a current website plan that covers the hotel’s room count.';
    }
   }
  }
 }
 const stamp=grant?scope(v,profile,grant,target):null;
 if(form){
  if(!stamp||stamp!==form.stamp)return stale();
  try{
   const recheck=async()=>{
    const latest=await profiles?.inspect(hotel,draft);
    return scope(v,latest,grant,await readTarget(latest))===stamp;
   };
   const result=await call('site.design',id,{version:draft.version,source:v.original,page:v.current.slug,layout:v.chosen,
    collection:v.theme.id,navigation:v.proposed.navigation??'auto',edition:v.proposed.edition??'classic',...grant,expires:profile?Math.min(profile.expires,target?.expires??profile.expires):null,recheck,confirm:true,stamp});
   if(result?.propertyId!==id||result.version!==draft.version+1)return stale();
   return redirect(architectURL(v,{version:result.version,layout:'saved',navigation:'saved',edition:'saved'}));
  }catch{return stale()}
 }
 if(v.surface==='cinema'){
  res.setHeader('Content-Security-Policy',cinemaPolicy);
  return send(200,renderCinema(v,profile));
 }
 const policy="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action ";
 res.setHeader('Content-Security-Policy',policy+(v.surface==='pair'||v.surface==='library'||stamp?"'self'":"'none'"));
 if(v.surface==='library')return send(200,renderWebsite(v.site,profile,libraryBar(v,extra=>architectURL(v,{surface:'library',...extra}))));
 if(v.surface==='website')return send(200,renderWebsite(v.site,profile));
 if(v.surface==='guide')return send(200,renderGuestGuide(v.guide,profile,null));
 return send(200,renderArchitect(v,profile,{message,stamp,csrf,target}));
}
