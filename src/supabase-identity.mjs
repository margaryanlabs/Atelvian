// Inject the official supabase-js createClient from the deployment composition.
// No admin/service key, shared SDK instance, or user_metadata-based authorization.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function createSupabaseIdentity({createClient,url,publishableKey,origin,restrictedEmail=null,restrictedUserId=null}={}){
 const u=new URL(url),o=new URL(origin);
 if(typeof createClient!=='function'||u.protocol!=='https:'||u.origin!==url||o.protocol!=='https:'||o.origin!==origin||typeof publishableKey!=='string'||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey))throw Error('Verified provider settings required');
 if(restrictedEmail!==null&&(typeof restrictedEmail!=='string'||restrictedEmail!==restrictedEmail.trim().toLowerCase()||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(restrictedEmail)))throw Error('Invalid restricted identity');
 if(restrictedUserId!==null&&(!uuid.test(restrictedUserId)||restrictedEmail===null))throw Error('Invalid restricted identity UUID');
 const callback=origin+'/account/callback';
 function client(state={}){
  const map=new Map(Object.entries(state));const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const auth=createClient(url,publishableKey,{auth:{storage,storageKey:'atl-provider',flowType:'pkce',persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}}).auth;
  // Persist only the SDK's PKCE verifier during redirect, never provider access/refresh tokens.
  const flow=()=>Object.fromEntries([...map].filter(([k,v])=>k==='atl-provider-code-verifier'&&typeof v==='string'&&v.length<=256));
  return {auth,flow};
 }
 async function verify(auth,result,expectedEmail=null){
  if(result?.error||typeof result?.data?.session?.access_token!=='string')throw Error('Sign-in unavailable');
  const {data,error}=await auth.getUser(result.data.session.access_token),user=data?.user;
  if(error||!uuid.test(user?.id??'')||user.is_anonymous===true||!user.email_confirmed_at||typeof user.email!=='string')throw Error('Verified email required');
  if((restrictedUserId!==null&&user.id!==restrictedUserId)||(restrictedEmail!==null&&user.email.trim().toLowerCase()!==restrictedEmail)||(expectedEmail!==null&&user.email.trim().toLowerCase()!==expectedEmail))throw Error('Verified recovery identity required');
  return {userId:user.id};
 }
 async function password(email,password,register=false){
  if(restrictedEmail!==null&&email!==restrictedEmail)throw Error('Sign-in unavailable');
  const {auth,flow}=client();
  const r=register?await auth.signUp({email,password,options:{emailRedirectTo:callback}}):await auth.signInWithPassword({email,password});
  if(register&&!r?.data?.session){
   if(r?.error)throw Error('Registration unavailable');
   return {pending:true,flow:flow()};
  }
  return {actor:await verify(auth,r)};
 }
 async function google(){
  if(restrictedEmail!==null)throw Error('Sign-in unavailable');
  const {auth,flow}=client(),r=await auth.signInWithOAuth({provider:'google',options:{redirectTo:callback,skipBrowserRedirect:true}});
  if(r?.error||typeof r?.data?.url!=='string')throw Error('Sign-in unavailable');
  const target=new URL(r.data.url),state=flow();
  if(target.origin!==u.origin||target.pathname!=='/auth/v1/authorize'||!state['atl-provider-code-verifier'])throw Error('Invalid provider redirect');
  return {url:target.href,flow:state};
 }
 async function exchange(code,state){
  if(typeof code!=='string'||!/^[A-Za-z0-9_-]{8,256}$/.test(code)||typeof state?.['atl-provider-code-verifier']!=='string')throw Error('Sign-in unavailable');
  const {auth}=client({'atl-provider-code-verifier':state['atl-provider-code-verifier']});
  return {actor:await verify(auth,await auth.exchangeCodeForSession(code))};
 }
 // A recovery request has its own PKCE verifier and callback. A regular
 // OAuth or signup callback never becomes a password-reset capability.
 async function requestRecovery(email){
  if(restrictedEmail!==null&&email!==restrictedEmail)throw Error('Recovery unavailable');
  const {auth,flow}=client();
  const r=await auth.resetPasswordForEmail(email,{redirectTo:origin+'/account/reset'});
  if(r?.error)throw Error('Recovery unavailable');
  const state=flow();
  if(!state['atl-provider-code-verifier'])throw Error('Recovery unavailable');
  return state;
 }
 async function completeRecovery(code,state,newPassword){
  const verifier=state?.['atl-provider-code-verifier'];
  if(state?.purpose!=='recovery'||typeof state.email!=='string'||typeof verifier!=='string'||!verifier||verifier.length>256||
   typeof code!=='string'||!/^[A-Za-z0-9_-]{8,256}$/.test(code)||typeof newPassword!=='string'||newPassword.length<12||newPassword.length>128)throw Error('Recovery unavailable');
  const {auth}=client({'atl-provider-code-verifier':verifier});
  const result=await auth.exchangeCodeForSession(code);
  const actor=await verify(auth,result,state.email);
  // Supabase returns redirectType for PKCE password-recovery verifiers.
  // Fail closed if the exchanged code is not explicitly a recovery code.
  if(result.data.redirectType!=='PASSWORD_RECOVERY')throw Error('Recovery unavailable');
  const changed=await auth.updateUser({password:newPassword});
  if(changed?.error||changed?.data?.user?.id!==actor.userId)throw Error('Recovery unavailable');
  // Request revocation of provider sessions. No provider token is persisted in the app.
  try{await auth.signOut({scope:'global'})}catch{}
  return {actor};
 }
 return Object.freeze({password,google,exchange,requestRecovery,completeRecovery});
}
