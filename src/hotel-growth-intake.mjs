import {hotelAcquisitionEconomics} from './hotel-acquisition-economics.mjs';
import {auditHotelSite} from './hotel-discovery.mjs';
import {analyzeHotelRun,compareHotelRuns} from './hotel-measurements.mjs';

// Load outside the request path. No raw documents or provider answers retained.
// Scopes come from a separate trusted mapping, never from a form or query string.
export function projectHotelEvidence(scope,packet,now=Date.now()){
 if(!scope?.propertyId||scope.propertyId!==packet?.propertyId||(!packet.site&&!packet.current&&!packet.paid)
   ||(packet.previous&&!packet.current))throw Error('Invalid hotel evidence scope');
 const paid=packet.paid?hotelAcquisitionEconomics(packet.paid,scope,now):null;
 const site=packet.site?auditHotelSite(packet.site,scope,now):null;
 const comparison=packet.previous?compareHotelRuns(packet.previous,packet.current,scope,now):null;
 const api=comparison?.current??(packet.current?analyzeHotelRun(packet.current,scope,now):null);
 return {propertyId:scope.propertyId,site,api,paid,previous:comparison?.previous??null,change:comparison?.change??null};
}

export function createHotelEvidenceIndex(records,now=Date.now()){
 const reports=new Map();
 for(const {scope,packet} of records){
  if(reports.has(scope.propertyId))throw Error('Duplicate property');
  reports.set(scope.propertyId,projectHotelEvidence(scope,packet,now));
 }
 return propertyId=>structuredClone(reports.get(propertyId)??null);
}
