import {readFile} from "node:fs/promises";
// Synthetic acceptance only. No registration, outside identities or fallback store.
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {mkdtemp,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPersistentApplication} from './persistent-application.mjs';
import {composeBrowser,presentationIntake} from './identity-runtime.mjs';
import {createSessionCookies} from './session-cookies.mjs';
import {createFactoryProfiles} from './factory-profiles.mjs';
import {createFactoryPublishing} from './factory-publishing.mjs';
import {createFactoryIntake} from './factory-intake.mjs';
import {fixtureProfile} from '../scripts/fixtures/genesis/profile.mjs';
import {issue} from './private-collection/hotels.mjs';
import {createCollection} from './private-collection/http.mjs';
import {protectRequest} from './request-boundary.mjs';
import {qrSvg} from './qr.mjs';
import {reviewCenter} from './review-center.mjs';
import {composeWebsite} from './factory-website.mjs';
import {renderWebsite,websiteCSS} from './factory-website-view.mjs';
import {libraryCSS,libraryPath,journalCSS,journalPath,roomCSS,roomPath} from './design-library-view.mjs';
import {renderRequestPrivacy} from './welcome-experience.mjs';

export const roles=['owner','founder','manager','reception','housekeeping','second'];
const digest=x=>createHash('sha256').update(x).digest();
function identities(env){
 const ids=JSON.parse(env.REVIEW_ACTORS);
 const hashes=new Map();
 for(const role of roles){
  const secret=env['REVIEW_'+role.toUpperCase()];
  if(!/^[A-Za-z0-9_-]{43}$/.test(secret??'')||!/^[0-9a-f-]{36}$/.test(ids[role]??''))throw Error('Invalid review configuration');
  hashes.set(role,digest(secret));
 }
 if(new Set(roles.map(r=>ids[r])).size!==roles.length||new Set([...hashes.values()].map(h=>h.toString('hex'))).size!==roles.length)throw Error();
 const refuse=()=>{throw Error('Synthetic password sign-in only')};
 return {ids,provider:{exchange:refuse,google:refuse,async password(email,pass,register){
  const role=roles.find(r=>email===r+'@review.invalid');
  if(register||!role||!timingSafeEqual(hashes.get(role),digest(pass)))refuse();
  return {actor:{userId:ids[role]}};
 }}};
}

async function installExamples(application,ids){
 const root=await mkdtemp(join(tmpdir(),'atelvian-review-'));
 const bindings=[],tokens=[];
 const actor=async role=>{
  const {token}=await application.issueVerifiedActor({userId:ids[role]},180);
  tokens.push(token);
  return (action,propertyId,input)=>application.execute(token,{action,propertyId,input});
 };
 const locations=[['signature','Juniper Court','Tbilisi','GE','GEL','Asia/Tbilisi'],
 ['alpine','Pine Lodge','Dilijan','AM','AMD','Asia/Yerevan'],
 ['coastal','Cais do Sol','Lisbon','PT','EUR','Europe/Lisbon']];
 const intake=join(root,'intake'),release=join(root,'release');
 try{
  const owner=await actor('owner'),second=await actor('second');
  for(const [collection,name,city,country,currency,timezone] of locations){
   const call=collection==='coastal'?second:owner;
   const {property,replayed}=await call('hotel.onboard',null,{requestKey:'review-128-'+collection,collection,confirmDraft:true,
    dna:{name,city,country,currency,timezone,locale:'en',roomCount:18}});
   const id=property.id;
   // Never recreate revoked memberships on a deploy.
   if(collection==='signature'&&!replayed){
    for(const role of ['manager','reception','housekeeping']){
     const staff=await actor(role);
     const {code}=await call('hotel.access.v1',id,{operation:'issue',recipient:ids[role],role,confirm:true});
     await staff('hotel.access.v1',id,{operation:'accept',role,code,confirm:true});
    }
   }
   const demo=await fixtureProfile(root,property,collection,Date.now());
   await issue(demo.dir,6*86400000);
   bindings.push(demo.binding);
   for(const dir of [intake,release])await mkdir(join(dir,id),{recursive:true,mode:0o700});
  }
 }finally{await Promise.all(tokens.map(t=>application.revokeSession(t)))}
 const propertyIds=bindings.map(b=>b.propertyId);
 return {factoryProfiles:createFactoryProfiles({root,bindings}),factoryIntake:createFactoryIntake({root:intake,propertyIds}),
  factoryPublishing:createFactoryPublishing({root:release,propertyIds})};
}

export async function createReview({origin,env,pools,sessionKey,allowAttempt}){
 const {ids,provider}=identities(env);
 const deps={...pools,accessEnabled:true,inboxEnabled:true,timingEnabled:true,commercialMode:false};
 const application=createPersistentApplication(deps),cookies=createSessionCookies({key:sessionKey});
 const examples=await installExamples(application,ids);
 const leadIntake=presentationIntake(deps,origin,{attemptsPerMinute:10,privacyApproved:true,privacyPage:renderRequestPrivacy,
  allowRequest:req=>req.headers.origin===origin});
 const save=leadIntake.save;
 const server=composeBrowser({application,cookies,provider,...examples,origin,allowAttempt,runtimeMode:'isolated-staging',
  leadIntake:{...leadIntake,save:lead=>{
   if(!/^[a-z0-9._+-]+@example\.org$/i.test(lead.email))throw Error('Use fictional data');
   return save(lead);
  }}});
 const original=server.listeners('request')[0],collection=createCollection({root:''});
 const styles=new Map([['/studio/website.css',websiteCSS],[libraryPath,libraryCSS],[journalPath,journalCSS],[roomPath,roomCSS]]);
 const links=new Map();
 server.removeListener('request',original);
 server.on('request',protectRequest(async(req,res)=>{
  const path=req.url.split('?')[0];
  const send=(status,body,type='text/html; charset=utf-8')=>{res.writeHead(status,{'Content-Type':type});res.end(body)};
  const deny=()=>send(403,'Доступ закрыт. <a href="/review">Review Center</a>');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
  res.setHeader('Referrer-Policy','same-origin');
  if(req.headers.host!==new URL(origin).host)return deny();
  if(req.method==='GET'&&styles.has(path))return send(200,styles.get(path),'text/css');
  if(/^\/private-collection(?:\/|$)/.test(path)){
   if(req.method!=='GET'&&req.headers.origin!==origin)return deny();
   const header=res.setHeader.bind(res);
   res.setHeader=(k,v)=>header(k,k.toLowerCase()==='cache-control'?'private, no-store':v);
   return collection(req,res);
  }
  if(path==='/account/register'&&req.method==='GET'){
   res.writeHead(303,{Location:'/review'});return res.end();
  }
  if(/^\/account\/(register|google|callback)/.test(path))return deny();
  if(path==='/review/style.css'&&req.method==='GET')return send(200,await readFile(new URL('../public/review.css',import.meta.url)),'text/css');
  if(path==='/review/guest'&&req.method==='GET'){
   const guest=cookies.resolveGuestSession(req);
   let valid=false;
   if(guest)try{valid=!!(await application.resolveGuest(guest.raw))}catch{}
   res.writeHead(303,{Location:valid?'/stay':'/account/guest'});
   return res.end();
  }
  if(path==='/review/qr.svg'&&req.method==='GET')return send(200,qrSvg(origin+'/review/guest'),'image/svg+xml');
  if(path==='/account/login'&&req.method==='GET'){
   res.writeHead(303,{Location:'/review'});return res.end();
  }
  if((path==='/account/login'||path==='/account/logout')&&req.method==='POST'){
   const write=res.writeHead.bind(res);
   res.writeHead=(status,headers)=>write(status,status===303?{...headers,Location:'/review'}:headers);
  }
  if(!/^\/review(?:\/|$)/.test(path))return original(req,res);
  const session=cookies.resolveStaffSession(req);
  const call=(action,propertyId)=>application.execute(session.raw,{action,propertyId});
  for(const [key,v] of links)if(v.until<Date.now())links.delete(key);
  if(req.method==='GET'&&path.startsWith('/review/site/')){
   const snap=links.get(path);
   if(!snap)return send(410,'Ссылка истекла. <a href="/review">Review Center</a>');
   const page=new URL(req.url,origin).searchParams.get('page')||'home';
   const site=composeWebsite(snap.hotel,snap.draft,null,new URLSearchParams({page,version:snap.draft.version}));
   if(site.status!==200)return send(404,'Page unavailable');
   for(const item of site.pages)item.href=path+'?page='+encodeURIComponent(item.slug);
   return send(200,renderWebsite(site,null,'<aside>ATELVIAN · Private demo · V'+snap.draft.version+' · No bookings</aside>'));
  }
  if(req.method==='POST'&&path==='/review/link'){
   if(!session||req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded'))return deny();
   let data='';for await(const chunk of req){data+=chunk;if(data.length>500)return deny()}
   const q=new URLSearchParams(data),id=q.get('id');
   if(q.get('csrf')!==session.csrf||!id||links.size>=64)return deny();
   try{
    if(await call('owner.access',id)!==true)return deny();
    const hotel=await call('hotel.get',id),draft=await call('site.get',id);
    if(hotel.id!==id||draft.propertyId!==id||String(draft.version)!==q.get('version'))return deny();
    const url='/review/site/'+randomBytes(24).toString('hex');
    links.set(url,{hotel,draft,until:Date.now()+1800000});
    res.writeHead(303,{Location:url});return res.end();
   }catch{return deny()}
  }
  if(req.method!=='GET'||path!=='/review')return send(404,'Not found');
  let role=null,projects=[],team=[];
  if(session){
   try{
    const actor=await application.resolveStaff(session.raw);
    role=roles.find(r=>ids[r]===actor.userId);
    if(role){
     projects=await call('hotel.projects');
     team=await call('hotel.team_properties');
     for(const p of team)p.desk=examples.factoryPublishing.reservationDesk(p.id);
     for(const p of projects.slice(0,10)){
      p.version=(await call('site.get',p.id)).version;
      p.owner=await call('owner.access',p.id)===true;
     }
    }
   }catch{role=null;projects=[];team=[]}
  }
  const challenge=randomBytes(32).toString('base64url');
  if(!role)res.setHeader('Set-Cookie',cookies.set('form',{csrf:challenge,collection:null},Date.now()+600000));
  return send(200,reviewCenter({role,projects,team,csrf:role?session.csrf:challenge,roles}));
 }));
 return server;
}
