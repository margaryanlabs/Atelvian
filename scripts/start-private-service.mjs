// Separate service entrypoint. No live driver import or secret reads in locked mode.
import {privateServiceMode,createLockedService} from '../src/private-service.mjs';
async function main(){
 if(privateServiceMode(process.env)==='isolated-staging'){
  await import('./start-staging.mjs');
  return;
 }
 const port=Number(process.env.PORT??3000);
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid port');
 const server=createLockedService();
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'0.0.0.0',resolve)});
 console.log('ATELVIAN locked service; no database or identity connection.');
 if(process.env.ATELVIAN_HOSTED_PROBE==='YES'){
  try{const {probeHostedConnectivity}=await import('../src/hosted-connectivity.mjs');console.log('ATL_HOSTED_PROBE '+JSON.stringify(await probeHostedConnectivity(process.env)));}
  catch{console.log('ATL_HOSTED_PROBE configuration refused');}
 }
 let closing=false;
 function stop(){if(closing)return;closing=true;server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),10000).unref();}
 process.once('SIGTERM',stop);process.once('SIGINT',stop);
}
main().catch(()=>{console.error('ATELVIAN private service refused to start.');process.exitCode=1});
