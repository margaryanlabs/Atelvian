// Explicit persistent composition. No memory fallback, no public login.
// Only migrated operations are exposed. Separate trusted pools required.
import {createIdentityVault} from './identity-vault.mjs';
import {createFoundationBridge} from './foundation-bridge.mjs';
import {createCommercialBridge} from './commercial-bridge.mjs';
import {createPostgresAdapter} from './postgres-adapter.mjs';
export function createPersistentApplication({identityPool,foundationPool,operationsPool,commercialPool=null,commercialMode=false,settingsEnabled=false,inboxEnabled=false,portfolioEnabled=false,accessEnabled=false,timingEnabled=false}={}){
 if(!identityPool||!foundationPool||!operationsPool||new Set([identityPool,foundationPool,operationsPool]).size!==3)throw Error('Separate trusted pools required');
 if(commercialPool&&[identityPool,foundationPool,operationsPool].includes(commercialPool))throw Error('Separate commercial pool required');
 if(typeof inboxEnabled!=='boolean'||inboxEnabled&&!commercialPool)throw Error('Private inbox requires a commercial pool');
 if(typeof portfolioEnabled!=='boolean'||portfolioEnabled&&!inboxEnabled)throw Error('Founder portfolio requires private inbox');
 if(typeof settingsEnabled!=='boolean'||settingsEnabled&&commercialMode!==true)throw Error('Settings require commercial mode');
 if(commercialMode&&!commercialPool)throw Error('Commercial pool required');
 const commercial=commercialPool?createCommercialBridge(commercialPool):null;
 const vault=createIdentityVault(identityPool),foundation=createFoundationBridge(foundationPool),ops=createPostgresAdapter(operationsPool,{selectRole:true,commercialMode});
 if(typeof accessEnabled!=='boolean'||accessEnabled&&commercialMode)throw Error('Private access pilot only');
 if(typeof timingEnabled!=='boolean')throw Error('Invalid measurement option');
 const actions={
  ...(inboxEnabled?{
   'founder.reply.v1':(a,p,i)=>commercial.reply(a,p,i),
   ...(settingsEnabled?{
    'founder.deadlines.v1':(a,p,i)=>commercial.deadlines(a,p,i),
    'founder.inactive.v1':(a,p,i)=>commercial.inactive(a,p,i)
   }:{}),
   ...(portfolioEnabled?{'founder.portfolio.v1':(a,p,i)=>commercial.portfolio(a,p,i)}:{}),
   'founder.command.v2':(a,p,i)=>commercial.commandEvidence(a,p,i),
   'founder.command.v1':(a,p,i)=>commercial.command(a,p,i),
   'founder.hold.v1':(a,p,i)=>commercial.hold(a,p,i),
   'founder.withdraw.v1':(a,p,i)=>commercial.withdraw(a,p,i),'founder.review.v1':(a,p,i)=>commercial.review(a,p,i),'founder.inbox.v1':(a,p,i)=>commercial.inbox(a,i)}:{}),
  ...(commercialMode===true?{
   ...(settingsEnabled?{'founder.settings_access':a=>commercial.inbox(a,{probe:true})}:{}),
   'hotel.modules.v1':(a,p,i)=>foundation.modules(a,p,i),
   'founder.modules.v1':(a,p,i)=>commercial.modules(a,p,i)
  }:{}),
  ...(timingEnabled?{
   'factory.begin':(a,p,i)=>foundation.begin(a,i),
   'factory.timing':(a,p)=>foundation.timing(a,p),
   'factory.finish':(a,p,i)=>foundation.finish(a,p,i)
  }:{}),
  ...(accessEnabled?{'hotel.access.v1':(a,p,i)=>foundation.access(a,p,i)}:{}),
  'hotel.onboard':(a,p,i)=>foundation.onboard(a,i),
  'billing.enroll':(a,p,i)=>foundation.enroll(a,p,i),
  'billing.get':(a,p)=>foundation.billing(a,p),
  'founder.entitlement':(a,p,i)=>{if(!commercial)throw Error('Commercial pool required');return commercial.assign(a,p,i)},
  'founder.entitlement_audit':(a,p)=>{if(!commercial)throw Error('Commercial pool required');return commercial.audit(a,p)},
  'founder.presentations':a=>{if(!commercial)throw Error('Commercial pool required');return commercial.presentations(a)},
  'founder.presentation_transition':(a,p,i)=>{if(!commercial)throw Error('Commercial pool required');return commercial.transitionPresentation(a,p,i)},
  'hotel.team_properties':a=>foundation.teamProperties(a),
  'owner.access':(a,p)=>ops.ownerAccess(a,p),
  'owner.revenue':(a,p,i)=>ops.ownerRevenue(a,p,i),
  'owner.snapshot':(a,p,i)=>ops.ownerSnapshot(a,p,accessEnabled&&i.services===true),
  'hotel.projects':(a,p,i)=>timingEnabled&&i.preparation===true?foundation.timedProjects(a):foundation.projects(a),
  'hotel.get':(a,p)=>foundation.hotel(a,p),
  'site.get':(a,p)=>foundation.draft(a,p),
  'site.history':(a,p,i)=>foundation.history(a,p,i),
  'site.compare':(a,p,i)=>foundation.compare(a,p,i),
  'site.design':(a,p,i)=>foundation.design(a,p,i),
  'site.restore':(a,p,i)=>foundation.restore(a,p,i),
  'growth.history':(a,p)=>foundation.growthHistory(a,p),
  'site.save':(a,p,i)=>foundation.save(a,p,i.version,i.spec),
  'booking.type':(a,p,i)=>ops.addType(a,p,i),
  'room.board':async(a,p)=>{
   const board=await ops.roomBoard(a,p,accessEnabled===true);
   const states=board.rooms.some(r=>r.stay?.valid)?await vault.accessStates(a,p):{};
   for(const room of board.rooms)if(room.stay?.valid){
    const state=states?.[room.stay.id];
    if(!state)throw Error('Refresh stay');
    room.stay.access=state;
   }
   return board;
  },
  'room.register':(a,p,i)=>ops.addRoom(a,p,i),
  'room.inspect':(a,p,i)=>ops.inspect(a,p,i),
  'booking.rate':(a,p,i)=>ops.setRate(a,p,i),
  ...(accessEnabled?{
   'booking.rate_preview':(a,p,i)=>ops.rateWindow(a,p,i),
   'booking.rate_apply':(a,p,i)=>ops.rateWindow(a,p,i,true),
   'booking.estimate':(a,p,i)=>ops.estimate(a,p,i),
   'booking.reviewed_request':(a,p,i)=>ops.reviewedRequest(a,p,i)
  }:{}),
  'booking.request':(a,p,i)=>ops.request(a,p,i),
  'booking.list':(a,p)=>ops.list(a,p),
  'booking.confirm':(a,p,i)=>ops.confirm(a,p,i.bookingId,i.version),
  'booking.cancel':(a,p,i)=>ops.cancel(a,p,i.bookingId,i.version),
  'booking.cash':(a,p,i)=>ops.cash(a,p,i.bookingId,i.version,i),
  'stay.arrive':(a,p,i)=>ops.arrive(a,p,i),
  'stay.pairing_issue':(a,p,i)=>vault.pairingIssue(a,p,i),
  'stay.checkin':(a,p,i)=>ops.checkIn(a,p,i.bookingId,i.roomId,i.version,i.endsAt),
  'stay.checkout':(a,p,i)=>ops.checkOut(a,p,i.bookingId,i.version),
  'task.cancel_visit':(a,p,i)=>ops.cancelVisit(a,p,i),
  'task.handoff':(a,p,i)=>ops.handoffTask(a,p,i),
  'task.assign':(a,p,i)=>ops.assignTask(a,p,i),
  'task.advance':(a,p,i)=>ops.advanceTask(a,p,i),
  'task.workspace':(a,p)=>ops.teamWorkspace(a,p),
  'task.list':(a,p)=>ops.listTasks(a,p),
  'knowledge.draft':(a,p,i)=>ops.factDraft(a,p,i),
  'knowledge.decide':(a,p,i)=>ops.factDecide(a,p,i),
  'knowledge.list':(a,p)=>ops.facts(a,p),
  'pulse.snapshot':(a,p)=>ops.pulse(a,p),
  ...(accessEnabled?{'commerce.desk':(a,p,i)=>ops.serviceDesk(a,p,i),'commerce.price':(a,p,i)=>ops.servicePrice(a,p,i)}:{}),
  'commerce.service':(a,p,i)=>ops.addService(a,p,i),
  'commerce.active':(a,p,i)=>ops.serviceActive(a,p,i),
  'commerce.transition':(a,p,i)=>ops.orderTransition(a,p,i),
  'commerce.report':(a,p)=>ops.commerceReport(a,p),
  'stay.access':(a,p,i)=>vault.issueGuest(a,p,i.stayId),
  'stay.access_revoke':(a,p,i)=>vault.revokeGuest(a,p,i.stayId)
 };
 const guestActions={'guest.schedule':'schedule','guest.unschedule':'unschedule','guest.recover':'recover','guest.read':'read','guest.view':'view','guest.request':'request','guest.dnd':'dnd','guest.rate':'rate'};
 const commerceActions={...(accessEnabled?{'guest.withdraw_order':'withdraw_order','guest.service_menu':'service_menu','guest.order_history':'order_history','guest.order_summary':'order_summary','guest.order_inbox':'order_inbox','guest.order_read':'order_read'}:{}),'guest.catalog':'catalog','guest.order':'order','guest.orders':'orders','guest.memory_grant':'memory_grant','guest.memory_write':'memory_write','guest.memory_read':'memory_read','guest.memory_revoke':'memory_revoke'};
 async function execute(raw,{action,propertyId,input={}}={}){
  if(typeof action!=='string'||(!Object.hasOwn(actions,action)&&!Object.hasOwn(guestActions,action)&&action!=='guest.fact'&&!Object.hasOwn(commerceActions,action))||!input||typeof input!=='object'||Array.isArray(input))throw Error('Access denied');
  if(Object.hasOwn(commerceActions,action))return await vault.guestCommerce(raw,commerceActions[action],input);
  if(action==='guest.fact')return await vault.guestFact(raw,input);
  if(Object.hasOwn(guestActions,action))return await vault.guestAction(raw,guestActions[action],input);
  const actor=await vault.resolveStaff(raw);
  return await actions[action](actor,propertyId,input)
 }
 const ownerHandoff=async(raw,p,decision,state,recheck)=>foundation.handoff(await vault.resolveStaff(raw),p,decision,state,recheck);
 // Disabling the inbox must not make historical withdrawals disappear.
 const inspectProposal=(raw,p,state)=>ownerHandoff(raw,p,{},inboxEnabled?state:null);
 return Object.freeze({inspectProposal,settingsEnabled,portfolioEnabled,...(inboxEnabled?{ownerHandoff}:{}),inboxEnabled,timingEnabled,accessEnabled,execute,resolveStaff:vault.resolveStaff,issueVerifiedActor:vault.issueVerifiedActor,revokeSession:vault.revokeStaff,revokeVerifiedActor:vault.revokeVerifiedActor,redeemPairing:vault.redeemPairing,resolveGuest:vault.resolveGuest,mode:'persistent_candidate'})
}

