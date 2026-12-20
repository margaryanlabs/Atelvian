// Maintenance only. Never invoked by build, install or server. Node 24.22.3.
// Read pinned, allowlisted Git blobs only, without evaluating upstream code.
import {execFileSync} from 'node:child_process';
import {stripTypeScriptTypes} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import {basename} from 'node:path';
const revision='b43e2d2af51432fe292b61c6e83da898996b6169';
const repo=process.argv[2];
if(!repo||process.versions.node!=='24.22.3')throw Error('Pass local PROMPTENCE Git directory to Node 24.22.3');
const read=name=>execFileSync('git',['-C',repo,'cat-file','blob',revision+':src/lib/'+name+'.ts'],{encoding:'utf8'});
const suites=['paidAiPerformance','rootCauseIntelligence','demandInterventions','paidDemandIntelligence','server/measurementQueueDiagnostics','zeroIntelligenceHtml','zeroSiteDiscovery','zeroTechnicalCoverage','zeroActionPlan',
 'measurementIntelligence','measurementUncertainty','demandIntelligence','server/measurementQuerySet',
 'server/measurementCompletionEvidence','server/measurementFailurePolicy','server/providerCapacity','providers/openRouterGroundedCitations'];
const sources=['domain','queryUniverse','reportEvidence','crawlerSecurity','discovery','measurementProviders','measurementEvidence',
 'providers/openRouterUnverifiedResponseError',...suites,...suites.map(x=>x+'.test')];
function save(name,code,from){
 const path=name.endsWith('.test')?'test':'src';
 const folder=new URL('../'+path+'/promptence/',import.meta.url);
 mkdirSync(folder,{recursive:true});
 const origin='// Markarian Technologies · PROMPTENCE '+revision+'\n// '+from+' · Regenerate via scripts/import-promptence.mjs\n';
 writeFileSync(new URL(basename(name)+'.mjs',folder),origin+code.trim()+'\n');
}
for(const name of sources){
 let input=read(name);
 if(name==='domain')input=input.slice(input.indexOf('export const QUERY_ARCHETYPES'),input.indexOf('export const PRESENCE_LAYERS'));
 if(name==='reportEvidence')input=input.slice(input.indexOf('export function aggregateObservedCompetitors'),input.indexOf('export function proofPhaseState'));
 if(name==='crawlerSecurity')input=input.slice(input.indexOf('export function robotsAllows'));
 if(name==='server/providerCapacity')input=input.slice(input.indexOf('export type ProviderRuntimeCapacity'),input.indexOf('export async function loadProviderRuntimeCapacity'));
 // Omit only the two source-order checks of a worker that does not ship here.
 if(input.includes('import { readFile }')){
  if(!/^server\/measurement(CompletionEvidence|FailurePolicy)\.test$/.test(name))throw Error(name);
  input=input.replace(/^import \{ readFile \}.*$/m,'').split('  test("worker ')[0]+'});';
 }
 const prefix=name.endsWith('.test')?'../../src/promptence/':'./';
 const code=stripTypeScriptTypes(input,{mode:'transform'}).replace(/from ["']bun:test["']/g,'from "../../scripts/promptence-test-assert.mjs"')
  .replace(/from ["'](?:\.\/|@\/lib\/)([^"']+)["']/g,(_,path)=>'from "'+prefix+basename(path)+'.mjs"');
 if(/\b(?:fetch|require|eval|import)\s*\(|process\.|node:fs|supabaseAdmin/.test(code))throw Error(name);
 save(name,code,'src/lib/'+name+'.ts');
}
// Reconcile the registry with both job builders, discarding credentials and
// default models. A model must come from the actual run, never from defaults.
const registry=read('providers/measurementRegistry').split('export const measurementAdapters = {')[1].split('} as const')[0];
const audit=read('server/auditOrchestrator');
const monitor=read('server/monitoringMeasurementWorker');
const entries=Array.from(registry.matchAll(/^  (\w+):/gm),([,key])=>{
 const a=audit.split('case "'+key+'":')[1]?.split('};')[0];
 const b=monitor.split('\n  '+key+': {')[1]?.split('\n  },')[0];
 const engine=x=>x?.match(/engine: "(\w+)"/)?.[1];
 const recall=x=>x.includes('measurementMode: "recall"');
 if(!engine(a)||engine(a)!==engine(b)||recall(a)!==recall(b))throw Error('Engine policy mismatch '+key);
 return [key,{engine:engine(a),recallOnly:recall(a)}];
});
if(entries.length!==6)throw Error('Registry changed');
save('registry','export const engines = '+JSON.stringify(Object.fromEntries(entries),null,2)+';\nfor(const entry of Object.values(engines))Object.freeze(entry);\nObject.freeze(engines);','src/lib/{providers/measurementRegistry,server/auditOrchestrator,server/monitoringMeasurementWorker}.ts');

// The legacy audit worker prepares an unpaid draft portfolio before dispatch.
// Reuse those operations only, leaving entitlement and write decisions upstream.
const block=(start,end)=>audit.slice(audit.indexOf(start),audit.indexOf(end)).trim().replace(/^        /gm,'');
const prep=block('const geography =','const { data: existingQueries }');
const missing=block('const existingText =','if (missing.length)').replace('(q: any)','(q)');
save('auditPortfolio',`import {generateQueryUniverse,queryUniverseSummary} from './queryUniverse.mjs';
export function preparePortfolio(company,audit,existingQueries){
  ${(prep+'\n'+missing).replaceAll('\n','\n  ')}
  return {desiredQueries,demandModel,missing};
}`,'src/lib/server/auditOrchestrator.ts');
