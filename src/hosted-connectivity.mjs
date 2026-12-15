// Opt-in read-only startup probe. Never logs keys, hosts, provider bodies or error details.
import net from 'node:net';
export function tcpReachable(host,port=5432,timeout=4000){
 return new Promise(resolve=>{
  const socket=net.createConnection({host,port,autoSelectFamily:true});
  let done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(timer);socket.destroy();resolve(ok)};
  const timer=setTimeout(()=>finish(false),timeout);
  socket.once('connect',()=>finish(true));socket.once('error',()=>finish(false));
 });
}
export async function probeHostedConnectivity(env,{fetcher=globalThis.fetch,dial=tcpReachable}={}){
 const ref=env.ATELVIAN_SUPABASE_PROJECT_REF??'',url=env.ATELVIAN_SUPABASE_URL??'',key=env.ATELVIAN_SUPABASE_PUBLISHABLE_KEY??'';
 if(!/^[a-z0-9]{20}$/.test(ref)||url!=='https://'+ref+'.supabase.co'||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)||env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('Invalid hosted probe configuration');
 const result={authReachable:false,emailProvider:null,googleProvider:null,directPostgresTcp:false,postgresAuthenticated:false,productionReady:false};
 const auth=async()=>{
  try{
   const r=await fetcher(url+'/auth/v1/settings',{method:'GET',headers:{apikey:key},redirect:'error',signal:AbortSignal.timeout(6000)});
   if(!r.ok)return;
   const data=await r.json();
   if(!data||typeof data.external!=='object'||data.external===null)return;
   result.authReachable=true;
   for(const [provider,field] of [['email','emailProvider'],['google','googleProvider']]){
    if(typeof data.external[provider]==='boolean')result[field]=data.external[provider];
   }
  }catch{/* no provider details in logs */}
 };
 const pg=async()=>{try{result.directPostgresTcp=await dial('db.'+ref+'.supabase.co',5432,4000)===true}catch{/* no network details in logs */}};
 await Promise.all([auth(),pg()]);
 return result;
}
