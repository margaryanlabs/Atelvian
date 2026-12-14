import {createImperialScenario} from './imperial.mjs';
import {renderOwnerCommand,renderOwnerUnavailable} from './owner-command.mjs';
// Independent reference scenario, inaccessible to any public mutations.
// One lazily built snapshot per server instance. Never uses the injected production app.
export function createOwnerExperience({scenarioFactory=createImperialScenario}={}){
 let pending=null;
 async function snapshot(){
  if(!pending)pending=(async()=>{
   const s=await scenarioFactory();
   // Seed one example service request through the same controlled demo engine.
   await s.act('guest','ask_cleaning',{});
   await s.act('guest','confirm_cleaning',{});
   const data=await s.snapshot('owner'),growth=(await s.snapshot('growth')).report;
   return {...data,growth};
  })().catch(err=>{pending=null;throw err});
  return structuredClone(await pending);
 }
 async function page(query=''){
  try{return {status:200,html:renderOwnerCommand(await snapshot(),query)}}catch{return {status:503,html:renderOwnerUnavailable()}}
 }
 return Object.freeze({page});
}
