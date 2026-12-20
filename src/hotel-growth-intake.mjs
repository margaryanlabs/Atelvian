import {acquisitionSeries} from './hotel-acquisition-economics.mjs';
import {auditHotelSite} from './hotel-discovery.mjs';
import {hotelMonitoring,currentHotelEvidence} from './hotel-measurements.mjs';

// Load outside the request path. No raw documents or provider answers retained.
// Scopes come from a separate trusted mapping, never from a form or query string.
export function projectHotelEvidence(scope,packet,now=Date.now()){
 if(!scope?.propertyId||scope.propertyId!==packet?.propertyId||(!packet.site&&!packet.current&&!packet.paid)
   ||((packet.previous!=null||packet.history!==undefined||packet.peers!==undefined)&&!packet.current))throw Error('Invalid hotel evidence scope');
 const {paid,acquisition}=packet.paid?acquisitionSeries(packet.paid,scope,now):{paid:null,acquisition:null};
 const site=packet.site?auditHotelSite(packet.site,scope,now):null;
 const monitoring=packet.current?hotelMonitoring(packet,scope,now):{api:null,previous:null,change:null,timeline:[],peers:[],diagnosis:null};
 return currentHotelEvidence({propertyId:scope.propertyId,site,paid,acquisition,...monitoring},now);
}

export function createHotelEvidenceIndex(records,now=Date.now()){
 const reports=new Map();
 for(const {scope,packet} of records){
  if(reports.has(scope.propertyId))throw Error('Duplicate property');
  reports.set(scope.propertyId,projectHotelEvidence(scope,packet,now));
 }
 return propertyId=>currentHotelEvidence(reports.get(propertyId));
}
