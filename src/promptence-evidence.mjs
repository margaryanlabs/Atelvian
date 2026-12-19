// Proposed local boundary only. Never promotes incoming material to verified.
const apiIds=new Set(['openai_responses','gemini_api','anthropic_messages','perplexity_sonar','openrouter','yandex_gpt']);
const keys=['schemaVersion','source','propertyId','api','model','locale','cohortRef','runRef','evidenceRef',
 'completedAt','status','answers','mentions','citations','recommendations'];
const ref=value=>typeof value==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/.test(value);
export function parseEvidenceCandidate(row,{propertyId,now=Date.now()}={}){
 if(!ref(propertyId)||row?.propertyId!==propertyId||row?.schemaVersion!==2||row.source!=='promptence'
    ||Object.keys(row).length!==keys.length||!keys.every(k=>Object.hasOwn(row,k)))throw Error('Invalid evidence scope or fields');
 if(!apiIds.has(row.api)||![row.model,row.cohortRef,row.runRef,row.evidenceRef].every(ref)
    ||typeof row.locale!=='string'||!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/.test(row.locale)
    ||row.status!=='completed'||!Number.isSafeInteger(now)||!Number.isSafeInteger(row.completedAt)
    ||row.completedAt<=0||row.completedAt>now)throw Error('Incomplete evidence provenance');
 // Counts refer to distinct comparable answers, never individual links.
 const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!Number.isSafeInteger(row.answers)||row.answers<1||!count(row.mentions,row.answers)
    ||![row.citations,row.recommendations].every(n=>n===null||count(n,row.mentions))
    ||(row.api==='gemini_api'&&row.citations!==null))throw Error('Invalid answer counts');
 return {...Object.fromEntries(keys.map(k=>[k,row[k]])),source:'promptence_candidate',verification:'unverified_import'};
}
