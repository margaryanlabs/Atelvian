import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {visitWindow,staffQueue} from '../src/factory-staff.mjs';
import {renderStay,renderTeam,stayAction,teamAction} from '../src/unity-workspace.mjs';

const id=randomUUID(),worker=randomUUID(),propertyId=randomUUID(),zone='America/New_York';
const slot=Date.parse('2027-11-07T05:00:00Z')/1000;
const task={id,room:'204',version:1,kind:'cleaning',status:'requested',visit:slot,read:false};
const room={label:'204',version:1,dnd:false};
test('repeated and skipped hotel hours retain an unambiguous instant',()=>{
 const label=visitWindow(zone);
 assert.match(label(slot),/01:00 GMT-4/);
 assert.match(label(slot+3600),/01:00 GMT-5/);
 assert.match(label(Date.parse('2027-03-14T06:30:00Z')/1000),/01:30 GMT-5.*03:00 GMT-4/);
 assert.throws(()=>label(slot+1));
});
test('Care and PULSE separate requests, decisions and guest cancellation',()=>{
 const data={timezone:zone,room,slots:[slot],requests:[]};
 const show=patch=>renderStay({...data,...patch},'fixture');
 assert.match(show(),/Request this time/);
 assert.doesNotMatch(show({room:{...room,dnd:true}}),/Request this time/);
 assert.match(show({requests:[task]}),/Awaiting hotel confirmation/);
 const confirmed=show({requests:[{...task,status:'assigned'}]});
 assert.match(confirmed,/Visit confirmed/);
 assert.match(confirmed,/Cancel visit/);
 assert.doesNotMatch(confirmed,/Request this time/);
 assert.doesNotMatch(show({requests:[{...task,status:'in_progress'}]}),/Cancel visit/);
 assert.match(show({requests:[{...task,status:'cancelled',guestCancelled:true}]}),/You cancelled/);
 assert.deepEqual(stayAction({action:'schedule',slot:String(slot)}),{action:'guest.schedule',input:{slot}});
 assert.throws(()=>stayAction({action:'schedule',slot:String(slot+1)}));
 assert.throws(()=>stayAction({action:'unschedule',taskId:id,version:'1'}));
 assert.throws(()=>teamAction({action:'cancelVisit',taskId:id,version:'1'}));
});
test('desk can decline and confirm, worker starts only within the window',()=>{
 const data={propertyId,name:'Fixture',scope:'property',workers:[{id:worker,role:'housekeeping'}],
  timezone:zone,now:slot-600,tasks:[task]};
 assert.match(renderTeam(data,'csrf'),/Confirm visit and assign/);
 assert.match(renderTeam(data,'csrf'),/Decline visit/);
 const tasks=[{...task,status:'accepted',assignedToMe:true}];
 const staff=now=>renderTeam({...data,tasks,scope:'assigned_tasks',now},'csrf');
 assert.doesNotMatch(staff(slot-1),/Start service|Cancel visit/);
 assert.match(staff(slot),/Start service/);
 assert.doesNotMatch(staff(slot+1800),/Start service/);
 data.tasks.unshift({...task,id:randomUUID(),visit:slot+3600});
 const v=staffQueue(propertyId,data,new URLSearchParams('queue=visits'));
 assert.deepEqual(v.rows.map(t=>t.visit),[slot,slot+3600]);
});
