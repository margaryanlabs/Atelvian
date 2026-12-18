// Trusted local operator only. One JSON document on stdin, one private JSON
// projection on stdout. Never print raw data or parser errors to terminals.
import {prepareHotelAudit,reviewMeasurementQueue} from '../src/hotel-audit-preflight.mjs';
import {projectHotelEvidence} from '../src/hotel-growth-intake.mjs';
import {prioritizeHotelDiscovery} from '../src/hotel-discovery.mjs';

try{
 const parts=[];
 let bytes=0;
 for await(const chunk of process.stdin){
  bytes+=chunk.length;
  if(bytes>16*1024*1024)throw Error('Input limit');
  parts.push(chunk);
 }
 const input=JSON.parse(Buffer.concat(parts).toString('utf8'));
 const output=input.operation==='discovery'?prioritizeHotelDiscovery(input.candidates,input.target)
  :input.operation==='portfolio'?prepareHotelAudit(input.dna,input.options)
  :input.operation==='queue'?reviewMeasurementQueue(input.snapshot)
  :input.operation==='report'?projectHotelEvidence(input.scope,input.packet):null;
 if(!output)throw Error('Unknown operation');
 console.log(JSON.stringify(output,null,2));
}catch{
 console.error('Report unavailable. Check scope, format, source evidence and the 16 MiB input limit.');
 process.exitCode=1;
}
