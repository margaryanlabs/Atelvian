import {page,link} from './unity-html.mjs';
import {randomBytes} from 'node:crypto';
import {selectedCollection,collectionFromQuery,collectionPath} from './private-world.mjs';
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
const token=()=>randomBytes(32).toString('base64url');
const cap=/^[A-Za-z0-9_-]{43}$/;
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const form=(action,csrf,label,body='')=>'<form method="post" action="/account/'+action+'"><input type="hidden" name="csrf" value="'+e(csrf)+'">'+body+'<button class="ga-button" type="submit">'+e(label)+'</button></form>';
const shell=(title,body,collection=null)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+' · ATELVIAN</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival identity-workspace"><header class="activation-header"><a class="ga-wordmark" href="/">ATELVIAN<span>YOUR DIGITAL HOTEL</span></a></header><main class="identity-world"><aside class="identity-editorial">'+royalePhoto(royaleDirection(selectedCollection(collection)??'signature').hero,{width:1000,eager:true})+'<div><p class="ga-kicker">YOUR HOTEL. YOUR FUTURE.</p><h2>A world of your own.</h2><p>Design a private hotel concept, refine your website and connect your team.</p></div></aside><section class="identity-shell"><p class="ga-kicker">PRIVATE ACCESS</p><h1>'+e(title)+'</h1>'+body+'</section></main><footer>ATELVIAN · Markarian Technologies</footer></body></html>';
export function identityClosed(collection=null){return shell('Your private workspace.','<p>Account access is not enabled in this environment. You can still explore a design concept without sharing personal details.</p><a class="ga-button" href="'+e(collectionPath('/welcome',collection))+'">Continue exploring ↗</a>',collection)}
function login(csrf,register=false,collection=null,recovery=false,setupOnly=false,founderOnly=false){
 const action=register?'register':'login';
 return shell(register?'Create your account.':'Welcome back.', (setupOnly?'<p>Set up and verify the designated Founder email. Only confirm a verification request you initiated, on this browser. Hotel workspaces remain closed until production activation.</p>':founderOnly?'<p>Access Founder Command and private hotel projects. Guest access and publishing remain closed.</p>':'<p>Access your private hotel projects and team workspaces.</p>')+(collection&&!founderOnly?'<p class="identity-selection">Selected design: '+e(collection)+'</p>':'')+(setupOnly||founderOnly?'':form('google',csrf,'Continue with Google')+'<div class="identity-separator">or continue with email</div>')+form(action,csrf,register?'Create account':'Sign in','<label>Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label>Password<input name="password" type="password" required minlength="'+(setupOnly&&register?'12':'8')+'" maxlength="128" autocomplete="'+(register?'new-password':'current-password')+'"></label>')+(founderOnly?'':'<p><a class="ga-link" href="'+e(collectionPath(register?'/account/login':'/account/register',collection))+'">'+(register?'Already registered? Sign in':'New to ATELVIAN? Create an account')+'</a></p>')+(recovery&&!register?'<p><a class="ga-link" href="/account/recovery">Forgot your password?</a></p>':''),collection);
}
export function createAccountHandler({application,provider,cookies,origin,allowAttempt,factoryPublishing=null,now=Date.now,setupOnly=false,founderOnly=false}={}){
 if(typeof setupOnly!=='boolean'||typeof founderOnly!=='boolean'||setupOnly&&founderOnly||(setupOnly?application!==null:(application?.mode!=='persistent_candidate'||typeof application.issueVerifiedActor!=='function'||typeof application.revokeSession!=='function'||typeof application.resolveGuest!=='function'))||!['password','google','exchange'].every(k=>typeof provider?.[k]==='function')||typeof cookies?.set!=='function'||typeof allowAttempt!=='function')throw Error('Identity dependencies required');
 const recoveryEnabled=!setupOnly&&typeof application?.revokeVerifiedActor==='function'&&['requestRecovery','completeRecovery'].every(k=>typeof provider[k]==='function');
 const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin)throw Error('HTTPS origin required');
 return async function handle(req,res){
  const send=(status,body,extra=[])=>{if(extra.length)res.setHeader('Set-Cookie',extra);res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(body)};
  const redirect=(path,extra=[])=>{if(extra.length)res.setHeader('Set-Cookie',extra);res.writeHead(303,{Location:path,'Cache-Control':'no-store'});res.end()};
  const fail=(status=403,clear=[])=>req.url?.split('?')[0]==='/account/guest'
   ?send(status,page('Guest access',`<div class="stay-layout"><h1>Check your code.</h1>
    <p>${status===429?'Please wait before trying again.':'Ask reception for a fresh code if yours has expired or has already been used.'}</p>
    ${link('/account/guest','Return to guest access')}</div>`,true),clear)
   :send(status,shell('Access unavailable.','<p>Return to sign in and try again. If you are a hotel guest, contact reception.</p><a class="ga-link" href="/account/login">Sign in ↗</a>'),clear);
  if(req.headers.host!==u.host||req.headers['sec-fetch-site']==='cross-site'&&req.method!=='GET')return fail();
  const parsed=new URL(req.url,origin),path=parsed.pathname;
  if(setupOnly&&!['/account/login','/account/register','/account/callback'].includes(path))return fail(404);
  if(founderOnly&&!['/account/login','/account/logout','/account/recovery','/account/reset'].includes(path))return fail(404);
  async function establish(actor,collection=null){
   if(setupOnly){
    if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(actor?.userId??''))return fail();
    return send(200,shell('Founder email verified.','<p>Your permanent identity is ready. Workspace access is pending production activation; no Founder privilege or staff session has been issued.</p><a class="ga-link" href="/account/login">Return to sign in</a>'),[cookies.clear('staff'),cookies.clear('guest'),cookies.clear('flow'),cookies.clear('form')]);
   }
   const old=cookies.resolveStaffSession(req);if(old)await application.revokeSession(old.raw);
   const result=await application.issueVerifiedActor(actor,900);
   if(!cap.test(result?.token??'')||!Number.isSafeInteger(result.expiresAt)||result.expiresAt<=now())throw Error('Session unavailable');
   return redirect(founderOnly?'/studio/command':collectionPath('/studio',collection),[cookies.set('staff',{raw:result.token,csrf:token()},Math.min(result.expiresAt,now()+900000)),cookies.clear('flow'),cookies.clear('form')]);
  }
  if(req.method==='GET'){
   try{
    if(path==='/account/reset'&&recoveryEnabled){
     const state=cookies.read(req,'flow'),codes=parsed.searchParams.getAll('code');
     if(!state||state.purpose!=='recovery'||parsed.searchParams.has('error'))return fail(403,[cookies.clear('flow')]);
     if(parsed.search){
      if(codes.length!==1||! /^[A-Za-z0-9_-]{8,256}$/.test(codes[0])||[...parsed.searchParams.keys()].length!==1)return fail(403,[cookies.clear('flow')]);
      if(await allowAttempt(req,'callback')!==true)return fail(429,[cookies.clear('flow')]);
      return redirect('/account/reset',[cookies.set('flow',{...state,code:codes[0]},now()+300000),cookies.clear('form')]);
     }
     if(!state.code)return fail(403,[cookies.clear('flow')]);
     res.setHeader('Referrer-Policy','same-origin');
     const csrf=token();
     return send(200,shell('Set a new password.','<p>Choose at least 12 characters. You will sign in again after resetting.</p>'+form('reset',csrf,'Set password','<label>New password<input name="password" type="password" minlength="12" maxlength="128" required autocomplete="new-password"></label><label>Confirm password<input name="confirm" type="password" minlength="12" maxlength="128" required autocomplete="new-password"></label>')),[cookies.set('form',{csrf,purpose:'recovery'},now()+300000)]);
    }
    if(path==='/account/recovery'&&recoveryEnabled){
     if(parsed.search)return fail(400);
     res.setHeader('Referrer-Policy','same-origin');
     const csrf=token();
     return send(200,shell('Recover your account.','<p>Enter your account email. Open the recovery message in this browser.</p>'+form('recovery',csrf,'Send recovery link','<label>Email<input name="email" type="email" required maxlength="254" autocomplete="email"></label>')+'<p><a class="ga-link" href="/account/login">Return to sign in</a></p>'),[cookies.set('form',{csrf,purpose:'request-recovery'},now()+600000),cookies.clear('flow')]);
    }
    if(path==='/account/callback'){
     const state=cookies.read(req,'flow'),codes=parsed.searchParams.getAll('code');
     if(!state||state.purpose==='recovery'||codes.length!==1||parsed.searchParams.has('error'))return fail(403,[cookies.clear('flow')]);
     if(await allowAttempt(req,'callback')!==true)return fail(429,[cookies.clear('flow')]);
     return await establish((await provider.exchange(codes[0],state)).actor,selectedCollection(state.collection));
    }
    if(['/account/login','/account/register','/account/guest','/account/logout'].includes(path)){
     // Chromium serializes Origin as null on a native POST from a no-referrer page.
     // Keep callback URLs private and never relax the exact POST origin check.
     res.setHeader('Referrer-Policy','same-origin');
     const collection=collectionFromQuery(parsed.searchParams),csrf=token(),cookie=cookies.set('form',{csrf,collection},now()+600000);
     if(path==='/account/guest'){
      if(parsed.search)return fail(400);
      const entry=form('guest',csrf,'Open my stay','<label>Private access code<input name="code" required autocapitalize="none" maxlength="43" autocomplete="off" spellcheck="false"></label>');
      return send(200,page('Welcome to your stay',`<div class="stay-layout"><section class="stay-card">
       <p class="ga-kicker">Guest access</p><h1>Welcome to your stay.</h1>
       <p>Enter the private code from reception on this device. Each pairing code works once for up to five minutes.</p></section>
       <section class="unity-panel">${entry}<p>Already paired on this device?</p>${link('/stay','Return to my stay')}</section></div>`,true),[cookie]);
     }
     if(path==='/account/logout')return send(200,shell('Sign out.','<p>Close access to this account on this device.</p>'+form('logout',csrf,'Sign out')),[cookie]);
     return send(200,login(csrf,path.endsWith('register'),collection,recoveryEnabled,setupOnly,founderOnly),[cookie]);
    }
    return fail(404);
   }catch{return fail(403,[cookies.clear('flow')])}
  }
  const recoveryPost=recoveryEnabled&&['/account/recovery','/account/reset'].includes(path);
  if(req.method!=='POST'||(!recoveryPost&&!['/account/login','/account/register','/account/google','/account/guest','/account/logout'].includes(path)))return fail(405);
  if(req.headers.origin!==origin)return fail();
  if((req.headers['content-type']??'').split(';')[0]!=='application/x-www-form-urlencoded')return fail(415);
  try{
   let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>8192)return fail(413);chunks.push(chunk)}
   const q=new URLSearchParams(Buffer.concat(chunks).toString('utf8')),keys=[...q.keys()];
   if(keys.length!==new Set(keys).size)return fail(400);
   const f=Object.fromEntries(q),challenge=cookies.read(req,'form');
   if(!challenge||!cap.test(f.csrf??'')||f.csrf!==challenge.csrf)return fail();
   // Reuse durable, bounded existing login/callback rate buckets.
   const attempt=path==='/account/recovery'?'login':path==='/account/reset'?'callback':path.slice(9);
   if(await allowAttempt(req,attempt)!==true)return fail(429);
   if(path==='/account/recovery'){
    if(parsed.search||challenge.purpose!=='request-recovery'||keys.length!==2)return fail(400);
    const email=typeof f.email==='string'?f.email.trim().toLowerCase():'';
    if(email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return fail(400);
    const next=[cookies.clear('form'),cookies.clear('flow')];
    try{
     const state=await provider.requestRecovery(email);
     next[1]=cookies.set('flow',{...state,purpose:'recovery',email},now()+600000);
    }catch{/* Keep the same response for an unknown account or provider error. */}
    return send(200,shell('Check your email.','<p>If recovery is available for this address, open the emailed link in this browser within ten minutes.</p><a class="ga-link" href="/account/login">Return to sign in</a>'),next);
   }
   if(path==='/account/reset'){
    const state=cookies.read(req,'flow');
    if(parsed.search||challenge.purpose!=='recovery'||state?.purpose!=='recovery'||!state.code||keys.length!==3||
      typeof f.password!=='string'||f.password.length<12||f.password.length>128||f.password!==f.confirm)return fail(400);
    const recovered=await provider.completeRecovery(state.code,state,f.password);
    if(!recovered?.actor?.userId)return fail(403,[cookies.clear('staff'),cookies.clear('form'),cookies.clear('flow')]);
    await application.revokeVerifiedActor(recovered.actor);
    const old=cookies.resolveStaffSession(req);if(old)await application.revokeSession(old.raw);
    return send(200,shell('Password updated.','<p>Sign in with your new password.</p><a class="ga-button" href="/account/login">Sign in</a>'),[cookies.clear('staff'),cookies.clear('form'),cookies.clear('flow')]);
   }
   const collection=selectedCollection(challenge.collection);
   if(path==='/account/logout'){
    const s=cookies.resolveStaffSession(req);if(s)await application.revokeSession(s.raw);
    // Guest sign-out clears this browser cookie only; reception can revoke the stay capability.
    return redirect('/',[cookies.clear('staff'),cookies.clear('guest'),cookies.clear('flow'),cookies.clear('form')]);
   }
   if(path==='/account/guest'){
    if(parsed.search||keys.length!==2||!f.code)return fail();
    let g;
    if(/^[A-Za-z0-9_-]{22}$/.test(f.code)){
     g=await application.redeemPairing(f.code,p=>factoryPublishing?.reservationDesk?.(p)===true);
    }else if(cap.test(f.code)){
     // Keep the existing trusted VAULT entry path. Reception never prints this token.
     g={...await application.resolveGuest(f.code),token:f.code};
    }
    if(!cap.test(g?.token??''))return fail();
    if(!Number.isSafeInteger(g?.expiresAt)||g.expiresAt<=now())return fail();
    return redirect('/stay',[cookies.set('guest',{raw:g.token,csrf:token()},Math.min(g.expiresAt,now()+3600000)),cookies.clear('form')]);
   }
   if(path==='/account/google'){
    const g=await provider.google();
    return redirect(g.url,[cookies.set('flow',{...g.flow,collection},now()+600000),cookies.clear('form')]);
   }
   const email=typeof f.email==='string'?f.email.trim().toLowerCase():'';
   if(email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof f.password!=='string'||f.password.length<(setupOnly&&path==='/account/register'?12:8)||f.password.length>128)return fail(400);
   const r=await provider.password(email,f.password,path==='/account/register');
   if(r.pending)return send(200,shell('Check your email.','<p>If registration is available, follow the verification link on this device, then sign in. No hotel has been created yet.</p><a class="ga-link" href="'+e(collectionPath('/account/login',collection))+'">Return to sign in ↗</a>',collection),[cookies.set('flow',{...r.flow,collection},now()+600000),cookies.clear('form')]);
   return await establish(r.actor,collection);
  }catch{return fail(403,path==='/account/reset'?[cookies.clear('staff'),cookies.clear('form'),cookies.clear('flow')]:[cookies.clear('flow')])}
 };
}
