// Run one disposable cluster at a time. Preserve the first failing trace.
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';

const harness=fileURLToPath(new URL('./verify-factory-postgres.cjs',import.meta.url));
export const scenarios=Object.freeze(['onboarding','flagship-pilot','inbox-pilot','command-pilot','handoff-pilot',
 'settings-pilot','information-pilot','inquiry-pilot','journal-pilot','library-pilot','cinema-pilot','activation-pilot','owner-pilot','hospitality-pilot']);

export function verifyBrowser({engine=process.env.FACTORY_BROWSER??'chromium',run=spawnSync,
 confirm=process.env.ATELVIAN_CONFIRM_DISPOSABLE,selected=[]}={}){
 if(confirm!=='YES_DISPOSABLE')throw Error('Disposable confirmation required');
 if(!['webkit','chromium'].includes(engine))throw Error('Unsupported browser');
 if(!Array.isArray(selected)||selected.some(name=>!scenarios.includes(name))||
  new Set(selected).size!==selected.length)throw Error('Unknown or duplicate scenario');
 const passed=[];
 for(const name of selected.length?selected:scenarios){
  const result=run(process.execPath,[harness,'--'+name],{
   stdio:'inherit',env:{...process.env,FACTORY_BROWSER:engine,ATELVIAN_CONFIRM_DISPOSABLE:confirm}
  });
  if(result.status!==0||result.signal||result.error)throw Error(engine+' failed at '+name);
  passed.push(name);
 }
 return {engine,passed};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(verifyBrowser({selected:process.argv.slice(2)})))}
 catch(error){console.error(error.message);process.exitCode=1}
}
