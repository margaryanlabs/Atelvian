import {createFoundation} from './foundation.mjs';
import {createHorizon} from './horizon.mjs';
import {distributionSummary} from './distribution.mjs';
import {createNexus} from './nexus.mjs';
import {createPulse} from './pulse.mjs';
import {createOperations} from './operations.mjs';
import {createReservations} from './reservations.mjs';
import {createCommerce} from './commerce.mjs';
import {createKnowledge} from './knowledge.mjs';
import {createAIRouter} from './ai-router.mjs';
import {createArchitect} from './architect.mjs';
import {createConcierge} from './concierge.mjs';
import {createGrowth} from './growth.mjs';
import {createHotelMemory} from './hotel-memory.mjs';
import {createAcquisition} from './acquisition.mjs';
import {createSessions} from './sessions.mjs';
import {completeOnboarding} from './onboarding.mjs';
import {createGuestPairing} from './guest-pairing.mjs';
import {createEntitlements} from './entitlements.mjs';
import {revenueSummary} from './revenue.mjs';
const deny=()=>{throw Error('Access denied')};
const dayInZone=(ms,timezone)=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms).map(p=>[p.type,p.value]));return parts.year+'-'+parts.month+'-'+parts.day};
// Single-process composition root. Trusted session issuance only; no production identity.
export function createApplication({now=Date.now,founderIds=[],commercialMode=false,pmsAdapters=[],verifyDNS=null}={}){
 const foundation=createFoundation(),operations=createOperations({foundation,now}),reservations=createReservations({foundation,now}),commerce=createCommerce({foundation,operations,now}),knowledge=createKnowledge({foundation,operations,now}),router=createAIRouter(),architect=createArchitect({foundation,now}),concierge=createConcierge({operations,knowledge,router,now}),growth=createGrowth({foundation,now}),memory=createHotelMemory({operations,now}),acquisition=createAcquisition({foundation,founderIds,now}),sessions=createSessions({now});
 const horizon=createHorizon({foundation,now,verifyDNS});
 const nexus=createNexus({foundation,reservations,adapters:pmsAdapters,now});
 const pulse=createPulse({foundation,operations,now});
 const pairing=createGuestPairing({operations,now});
 const entitlements=createEntitlements({foundation,founderIds,now});
 const roomTypes=new Map(),bookingStays=new Map();
 // Gate new commercial activity only. Existing stays, cash, and task completion
 // must remain accessible to authorized staff even after expiration.
 const gated={'site.release_simulation':'website','booking.configure':'reservations','booking.type':'reservations','booking.request':'reservations','room.register':'operations','commerce.service':'commerce','growth.observe':'growth'};
 function registerRoom(a,p,input){
  const t=reservations.calendar(a,p,input.typeId,input.date,input.nextDate)[0];
  const existing=[...roomTypes.values()].filter(x=>x.propertyId===p&&x.typeId===input.typeId).length;
  if(existing>=t.inventory)throw Error('Room inventory exceeded');
  const r=operations.registerRoom(a,p,input.label);roomTypes.set(r.id,{propertyId:p,typeId:input.typeId});return r
 }
 function checkIn(a,p,input){
  const b=reservations.ledger(a,p).find(x=>x.id===input.bookingId);
  const mapping=roomTypes.get(input.roomId);
  if(!b||b.status!=='confirmed'||bookingStays.has(b.id)||!mapping||mapping.propertyId!==p||mapping.typeId!==b.typeId)deny();
  const timezone=foundation.getHotel(a,p).dna.timezone;
  if(dayInZone(now(),timezone)!==b.arrival)throw Error('Arrival date mismatch');
  // Reference convention: guest capability expires at local checkout date boundary.
  // Caller provides a verified checkout timestamp; constrain it to booked departure day.
  if(!Number.isSafeInteger(input.endsAt)||dayInZone(input.endsAt,timezone)!==b.departure||input.endsAt<=now())throw Error('Checkout date mismatch');
  const s=operations.checkIn(a,p,input.roomId,input.version,{durationMs:input.endsAt-now()});
  bookingStays.set(b.id,{propertyId:p,stayId:s.id,state:'active'});return s
 }
 function checkOut(a,p,input){
  const link=bookingStays.get(input.bookingId);if(!link||link.propertyId!==p||link.state!=='active')deny();
  const r=operations.checkOut(a,p,link.stayId,input.version);pairing.invalidateStay(link.stayId);link.state='checked_out';return r
 }
 function mutableBooking(p,id){const link=bookingStays.get(id);if(link&&link.propertyId===p)throw Error('Stay already started; use reception workflow')}
 const staffActions={
  'hotel.onboard':(a,p,i)=>{const result=completeOnboarding(foundation,a,i);entitlements.registerProperty(a,result.property.id);return result},
  'billing.enroll':(a,p)=>entitlements.registerProperty(a,p),
  'billing.get':(a,p)=>entitlements.get(a,p),
  'founder.entitlement':(a,p,i)=>entitlements.assign(a,p,i),
  'founder.entitlement_audit':(a,p)=>entitlements.audit(a,p),
  'hotel.get':(a,p)=>foundation.getHotel(a,p),
  'staff.grant':(a,p,i)=>foundation.grant(a,p,i.userId,i.role),
  'staff.revoke':(a,p,i)=>foundation.revokeStaff(a,p,i.userId),
  'site.get':(a,p)=>foundation.getDraft(a,p),
  'site.save':(a,p,i)=>foundation.saveDraft(a,p,i.spec,i.version),
  'site.propose':(a,p,i)=>architect.propose(a,p,i),
  'site.decide':(a,p,i)=>architect.decide(a,p,i.proposalId,i.approve),
  'site.release_simulation':(a,p,i)=>foundation.simulatePublish(a,p,i.version,{confirm:i.confirm}),
  'booking.configure':(a,p,i)=>reservations.configure(a,p,i.mode),
  'booking.type':(a,p,i)=>reservations.addType(a,p,i),
  'booking.rate':(a,p,i)=>reservations.setRate(a,p,i.typeId,i.date,i.amount),
  'booking.quote':(a,p,i)=>reservations.staffQuote(a,p,i),
  'booking.request':(a,p,i)=>reservations.createInquiry(a,p,i),
  'booking.confirm':(a,p,i)=>reservations.confirm(a,p,i.bookingId,i.version),
  'booking.cancel':(a,p,i)=>{mutableBooking(p,i.bookingId);return reservations.cancel(a,p,i.bookingId,i.version)},
  'booking.amend':(a,p,i)=>{mutableBooking(p,i.bookingId);return reservations.amend(a,p,i.bookingId,i.version,i.changes)},
  'booking.cash':(a,p,i)=>reservations.recordCash(a,p,i.bookingId,i.version,i),
  'booking.list':(a,p)=>reservations.ledger(a,p),
  'room.register':registerRoom,
  'room.inspect':(a,p,i)=>operations.inspectRoom(a,p,i.roomId,i.version),
  'stay.checkin':checkIn,
  'stay.checkout':checkOut,
  'stay.access':(a,p,i)=>{const result=operations.issueAccess(a,p,i.stayId);pairing.invalidateStay(i.stayId);return result},
  'stay.access_revoke':(a,p,i)=>{const result=operations.revokeAccess(a,p,i.stayId);pairing.invalidateStay(i.stayId);return result},
  'stay.pairing_issue':(a,p,i)=>pairing.issue(a,p,i.stayId),
  'task.assign':(a,p,i)=>operations.assign(a,p,i.taskId,i.workerId,i.version),
  'task.reassign':(a,p,i)=>operations.reassign(a,p,i.taskId,i.workerId,i.version,i.confirm),
  'task.advance':(a,p,i)=>operations.advance(a,p,i.taskId,i.status,i.version),
  'task.list':(a,p)=>operations.staffView(a,p),
  'nexus.configure':(a,p,i)=>nexus.configure(a,p,i),
  'nexus.enable_reference':(a,p,i)=>nexus.enableReference(a,p,i.connectionId,i.version),
  'nexus.disable':(a,p,i)=>nexus.disable(a,p,i.connectionId,i.version),
  'nexus.map':(a,p,i)=>nexus.mapRoom(a,p,i.connectionId,i),
  'nexus.list':(a,p)=>nexus.list(a,p),
  'nexus.report':(a,p,i)=>nexus.report(a,p,i.connectionId),
  'nexus.availability':(a,p,i)=>nexus.availability(a,p,i.connectionId,i),
  'pulse.snapshot':(a,p)=>pulse.snapshot(a,p),
  'pulse.configure':(a,p,i)=>pulse.configure(a,p,i),
  'pulse.read':(a,p,i)=>pulse.markRead(a,p,i.noticeId),
  'knowledge.draft':(a,p,i)=>knowledge.draft(a,p,i),
  'knowledge.decide':(a,p,i)=>knowledge.decide(a,p,i.factId,i.version,i.decision),
  'commerce.service':(a,p,i)=>commerce.addService(a,p,i),
  'commerce.transition':(a,p,i)=>commerce.transition(a,p,i.orderId,i.status,i.version),
  'commerce.orders':(a,p)=>commerce.staffOrders(a,p),
  'growth.observe':(a,p,i)=>growth.recordObservation(a,p,i),
  'growth.report':(a,p)=>growth.report(a,p),
  'horizon.report':(a,p)=>horizon.report(a,p),
  'horizon.domain_request':(a,p,i)=>horizon.requestDomain(a,p,i.domain),
  'horizon.domain_verify':(a,p,i)=>horizon.verifyDomain(a,p,i.domainId,i.version),
  'horizon.domain_revoke':(a,p,i)=>horizon.revokeDomain(a,p,i.domainId,i.version),
  'horizon.profile':(a,p,i)=>horizon.saveProfile(a,p,i),
  'horizon.approve':(a,p,i)=>horizon.approve(a,p,i),
  'distribution.summary':(a,p,i)=>distributionSummary({foundation,reservations},a,p,i),
  'revenue.summary':(a,p)=>revenueSummary({reservations,foundation},a,p),
  'founder.lead':(a,p,i)=>acquisition.addLead(a,i),
  'founder.list':a=>acquisition.list(a),
  'founder.preview':(a,p,i)=>acquisition.issuePreview(a,i.leadId,i.ttlMs),
  'founder.claim_decision':(a,p,i)=>acquisition.decideClaim(a,i.claimId,i),
  'hotel.claim':(a,p,i)=>acquisition.requestClaim(a,i.previewToken)
 };
 const guestActions={
  'guest.view':r=>operations.guestView(r),
  'guest.dnd':(r,i)=>operations.setDND(r,i.enabled,i.version),
  'guest.ask':(r,i)=>concierge.ask(r,i.message,i.locale),
  'guest.confirm':(r,i)=>concierge.confirm(r,i.proposalId,i.approve),
  'guest.rate':(r,i)=>operations.rate(r,i.taskId,i.rating,i.version),
  'guest.catalog':r=>commerce.guestCatalog(r),
  'guest.order':(r,i)=>commerce.request(r,i),
  'guest.orders':r=>commerce.guestOrders(r),
  'guest.memory_grant':r=>memory.grant(r),
  'guest.memory_write':(r,i)=>memory.write(r,i.key,i.value),
  'guest.memory_read':r=>memory.read(r),
  'guest.memory_revoke':r=>memory.revoke(r)
 };
 async function execute(raw,{action,propertyId,input={}}={}){
  if(typeof action!=='string'||!input||typeof input!=='object'||Array.isArray(input))deny();
  if(Object.hasOwn(guestActions,action)){operations.resolveStay(raw);return (await guestActions[action](raw,input))??null}
  if(!Object.hasOwn(staffActions,action))deny();
  const a=sessions.resolve(raw);if(commercialMode&&Object.hasOwn(gated,action))entitlements.requireFeature(a,propertyId,gated[action]);return (await staffActions[action](a,propertyId,input))??null
 }
 // Issuance is an in-process trust boundary, never exposed through execute().
 return Object.freeze({execute,issueVerifiedActor:sessions.issueVerifiedActor,revokeSession:sessions.revoke,redeemGuestPairing:pairing.redeem,ingestPmsReference:nexus.ingest})
}
