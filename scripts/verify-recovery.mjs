// Two separately initialized, networkless disposable clusters. No database URL,
// host volume, provider connection, credential or user-supplied restore target.
import {execFileSync} from 'node:child_process';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {hospitalityFixture,hospitalityHold} from './recovery-hospitality.mjs';
import {commercialFixture,commercialHold} from './recovery-commercial.mjs';
import {verifyIsolatedDB} from './verify-isolated-db.mjs';

const target='atelvian_qa_recovery';
const digest=()=>createHash('sha256').update(randomBytes(32)).digest('hex');
const [a,b,staff,org,otherOrg,hotel,peer,category,room,booking,stay]=Array.from({length:11},()=>randomUUID());
const crm=commercialFixture({blocked:randomUUID(),repeat:randomUUID(),hotel,a,b,request:randomUUID(),proof:randomUUID(),scope:digest(),
 deadline:new Date(Date.now()+3600000).toISOString()});
const pairing=digest(),session=digest(),guest=digest(),pending=digest();
const hospitality=hospitalityFixture({a,hotel,category,booking,guest,service:randomUUID(),order:randomUUID(),repeat:randomUUID()});
function execute(id,args,input){
 assert.match(id,/^[0-9a-f]{64}$/);
 return execFileSync('docker',['--context','default','exec','-i',id,...args],
  {input,timeout:60000,stdio:['pipe','pipe','pipe'],maxBuffer:16*1024*1024});
}
function query(id,db,statement){
 assert.ok(['atelvian_test_isolated',target].includes(db));
 return execute(id,['psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d',db,'-f','-'],statement).toString().trim();
}
const seed=`
begin;
set local search_path=atl_private,pg_catalog;
insert into organizations(id,name) values('${org}','Juniper'),('${otherOrg}','Cedar');
insert into properties(id,org_id,name,city,country,currency,timezone,locale,room_count) values
 ('${hotel}','${org}','Juniper Court','Tbilisi','GE','GEL','UTC','en',1),
 ('${peer}','${otherOrg}','Cedar Pass','Dilijan','AM','AMD','UTC','en',1);
insert into memberships(org_id,user_id,role) values('${org}','${a}','owner'),('${otherOrg}','${b}','owner');
insert into memberships(org_id,property_id,user_id,role) values('${org}','${hotel}','${staff}','manager');
insert into site_versions(org_id,property_id,version,spec,created_by) values
 ('${org}','${hotel}',1,'{"collection":"signature"}','${a}'),
 ('${otherOrg}','${peer}',1,'{"collection":"alpine"}','${b}');
insert into room_types(id,org_id,property_id,name,capacity,base_rate) values('${category}','${org}','${hotel}','Double',2,10000);
insert into rooms(id,org_id,property_id,room_type_id,label,readiness)
 values('${room}','${org}','${hotel}','${category}','Suite','occupied');
insert into reservations(id,org_id,property_id,room_type_id,arrival,departure,guests,status,currency,total,quote)
 values('${booking}','${org}','${hotel}','${category}',current_date,current_date+2,2,'confirmed','GEL',20000,
 jsonb_build_object('currency','GEL','total',20000,'nightly',jsonb_build_array(
  jsonb_build_object('date',current_date,'amount',10000),jsonb_build_object('date',current_date+1,'amount',10000))));
insert into room_nights(org_id,property_id,room_type_id,room_id,reservation_id,night)
 select '${org}','${hotel}','${category}','${room}','${booking}',current_date+i from generate_series(0,1) i;
insert into stays(id,org_id,property_id,room_id,reservation_id,ends_at)
 values('${stay}','${org}','${hotel}','${room}','${booking}',now()+interval '2 days');
insert into stay_access(token_hash,org_id,property_id,stay_id,expires_at)
 values('${guest}','${org}','${hotel}','${stay}',now()+interval '1 hour');
${hospitality.seed}
set local role atl_identity_executor;
set local atelvian.actor_id='${a}';
do $$ begin perform atl_private.vault_pairing_issue('${hotel}','${stay}','${pairing}',null); end $$;
reset role;
insert into staff_sessions(token_hash,user_id,expires_at) values('${session}','${staff}',now()+interval '15 minutes');
insert into commercial_founders(user_id) values('${b}');
set local role atl_foundation_executor;
set local atelvian.actor_id='${a}';
do $$ begin perform atl_private.meridian_enroll('${hotel}'); end $$;
set local role atl_commercial_executor;
set local atelvian.actor_id='${b}';
do $$ begin
 perform atl_private.meridian_assign('${hotel}',0,'professional','trial',now()+interval '1 day','QA only');
 perform atl_private.meridian_configure('${hotel}',0,1,array['operations'],null);
end $$;
set local role atl_foundation_executor;
set local atelvian.actor_id='${a}';
${crm.seed}
select atl_private.hotel_access_v1('issue','${hotel}','${b}','reception','${pending}') is not null;
commit;`;

// Compare all table contents without sending table rows to logs.
const inventory=`
create temporary table counts(name text, n bigint, fingerprint text);
do $$ declare r record; begin
 for r in select tablename from pg_tables where schemaname='atl_private' loop
  execute format('insert into counts select %L,count(*),sha256(convert_to(string_agg(to_jsonb(t)::text,chr(10) order by to_jsonb(t)::text),''UTF8'')) from atl_private.%I t',r.tablename,r.tablename);
 end loop;
end $$;
select name,n,fingerprint from counts order by name;
select tablename,policyname,permissive,roles,cmd,qual,with_check from pg_policies where schemaname='atl_private' order by tablename,policyname;
select relname,relrowsecurity,relforcerowsecurity from pg_class where relnamespace='atl_private'::regnamespace and relkind='r' order by relname;`;

const quarantine=`
begin;
do $$ begin
 if current_database()<>'${target}' or has_database_privilege('atl_foundation_executor',current_database(),'CONNECT')
 then raise exception 'restore must remain isolated'; end if;
 if exists(select 1 from pg_class where relnamespace='atl_private'::regnamespace and relkind='r'
  and not (relrowsecurity and relforcerowsecurity)) then raise exception 'missing RLS'; end if;
 if exists(select 1 from atl_private.reservations r where status='confirmed' and
   (select count(*) from atl_private.room_nights n where n.reservation_id=r.id and n.property_id=r.property_id
     and n.night>=r.arrival and n.night<r.departure)<>r.departure-r.arrival)
 then raise exception 'allocation mismatch'; end if;
end $$;
${commercialHold}
${hospitalityHold}
update atl_private.staff_sessions set revoked_at=clock_timestamp() where revoked_at is null;
update atl_private.stay_access set revoked_at=clock_timestamp() where revoked_at is null;
update atl_private.stay_pairings set cancelled_at=clock_timestamp() where redeemed_at is null and cancelled_at is null;
update atl_private.hotel_invitations set cancelled_at=clock_timestamp() where accepted_at is null and cancelled_at is null;
update atl_private.memberships set revoked_at=clock_timestamp() where role<>'owner' and revoked_at is null;
update atl_private.commercial_founders set enabled=false where enabled;
commit;`;

const smoke=`
begin read only;
set local role atl_identity_executor;
select atl_private.vault_resolve_staff('${session}') is null and not exists(
 select 1 from atl_private.stay_access where revoked_at is null) and not exists(
 select 1 from atl_private.stay_pairings where redeemed_at is null and cancelled_at is null);
set local role atl_foundation_executor;
set local atelvian.actor_id='${staff}';
select atl_private.bridge_projects()='[]'::jsonb and atl_private.bridge_draft('${hotel}') is null;
set local atelvian.actor_id='${a}';
select atl_private.bridge_draft('${hotel}')->>'collection'='signature' and atl_private.bridge_draft('${peer}') is null
 and atl_private.meridian_settings('${hotel}') is null
 and atl_private.hotel_access_v1('list','${hotel}',null,null,null)->'invitations'='[]'::jsonb;
set local atelvian.actor_id='${b}';
select atl_private.bridge_draft('${peer}')->>'collection'='alpine' and atl_private.bridge_draft('${hotel}') is null;
set local role atl_commercial_executor;
select not atl_private.meridian_is_founder();
rollback;`;

async function snapshot({id,db}){
 assert.equal(db,'atelvian_test_isolated');
 assert.equal(query(id,db,seed),'t');
 const expected=query(id,db,inventory);
 const archive=execute(id,['pg_dump','-U','postgres','--format=custom','-d',db]);
 assert.equal(archive.subarray(0,5).toString(),'PGDMP');
 // Model revocations after the backup. They cannot be in the older archive.
 query(id,db,`begin;
 update atl_private.memberships set revoked_at=now() where user_id='${staff}';
 update atl_private.hotel_invitations set cancelled_at=now() where token_hash='${pending}';
 update atl_private.staff_sessions set revoked_at=now() where token_hash='${session}';
 update atl_private.stay_access set revoked_at=now() where token_hash='${guest}';
 ${hospitality.later}
 ${crm.later}
 commit;`);
 assert.equal(query(id,db,crm.original),'t');
 assert.equal(query(id,db,hospitality.source),'t');
 const sourceAfter=query(id,db,inventory);
 assert.notEqual(expected,sourceAfter);
 const second=await verifyIsolatedDB({log:()=>{},afterFixtures:async({id:other,db:bootstrap})=>{
  assert.notEqual(other,id);
  // Migrations provide the NOLOGIN roles. Restore the full schema to a new database.
  query(other,bootstrap,`create database ${target} template template0;
   revoke connect on database ${target} from public;`);
  const started=performance.now();
  execute(other,['pg_restore','-U','postgres','--exit-on-error','--single-transaction','-d',target],archive);
  assert.ok(query(other,target,inventory)===expected,'archive content, scope or policy mismatch');
  assert.equal(query(other,target,crm.beforeHold),'t');
  // A missing night must stop recovery, and the failed transaction must leave
  // the restored database untouched so the valid drill can continue.
  assert.throws(()=>query(other,target,quarantine.replace('begin;',`begin;
    delete from atl_private.room_nights where reservation_id='${booking}' and night=(
     select min(night) from atl_private.room_nights where reservation_id='${booking}');`)),
    err=>err.stderr?.toString().includes('allocation mismatch'));
  assert.ok(query(other,target,inventory)===expected,'failed check changed recovered rows');
  for(const [fault,message] of [
   ["update atl_private.reservations set quote=jsonb_set(quote,'{nightly,0,amount}','10001')",'quote mismatch'],
   ["update atl_private.reservations set quote=jsonb_set(quote,'{nightly,1,date}',quote#>'{nightly,0,date}')",'quote mismatch'],
   ["delete from atl_private.cash_receipts",'cash mismatch'],
   ["update atl_private.order_reads set revision=revision+1",'order receipt mismatch'],
   ["update atl_private.reservations set departure=departure-1",'room continuity mismatch'],
   ["delete from atl_private.presentation_events where state='qualified'",'receipt audit mismatch'],
   ['delete from atl_private.presentation_reviews where revision=1','property review gap'],
   ["delete from atl_private.reply_outcomes where kind='sent'",'outcome audit mismatch'],
   ...[
    `jsonb_set(proposal,'{base}',to_jsonb('/studio/project/${peer}'::text))`,
    "jsonb_set(proposal,'{version}','99')",
    "jsonb_set(proposal,'{lang}','\"ru\"')",
    "jsonb_set(proposal,'{offer,total}','499')",
    "jsonb_set(proposal,'{offer,monthly}','0')",
    "proposal#-'{offer,terms}'",
    "jsonb_set(proposal,'{offer,expiresAt}','1')"
   ].map(value=>['update atl_private.presentation_handoffs set proposal='+value,'proposal audit mismatch']),
   ['delete from atl_private.contact_holds','contact hold mismatch'],
   ['delete from atl_private.contact_key','contact hold mismatch'],
   ['delete from atl_private.entitlement_events','term audit mismatch'],
   ['grant connect on database '+target+' to atl_intake_executor','restore must remain isolated']
  ]){
   assert.throws(()=>query(other,target,quarantine.replace('begin;','begin; '+fault+';')),
    err=>err.stderr?.toString().includes(message),'Expected offline rejection for '+message);
   assert.ok(query(other,target,inventory)===expected,'failed commercial check changed recovered rows');
  }
  query(other,target,quarantine);
  assert.equal(query(other,target,crm.retained),'t');
  assert.equal(query(other,target,crm.probes),'t\nt');
  assert.equal(query(other,target,hospitality.retained),'t');
  assert.equal(query(other,target,hospitality.probes),'t');
  console.log('PASS · offline hospitality hold · allocation, nightly quote, cash, historical service prices, pending repeat, read receipt, guest and operator denial');
  const held=query(other,target,inventory);
  query(other,target,quarantine);
  assert.ok(query(other,target,inventory)===held,'repeat hold changed restored evidence');
  console.log('PASS · commercial hold · seven proposal faults rejected, historical approval, receipt, review, link, trial and restrictions retained offline, later withdrawal and suspension on source, failed audits rolled back');
  assert.equal(query(other,target,smoke),'t\nt\nt\nt\nt');
  assert.equal(query(other,target,`select count(*) from atl_private.audit_events where action like 'access.v1.issue:%'`),'1');
  assert.ok(query(id,db,inventory)===sourceAfter,'source changed during restore');
  console.log('PASS · two clusters · custom archive, identical rows and policies, nights, audit, two owners, revoked staff, guest, pairing, invitation and founder quarantine · restore and checks (ms)',Math.round(performance.now()-started));
 }});
 console.log('Target bootstrap',second);
}

verifyIsolatedDB({afterFixtures:snapshot}).then(r=>console.log('Source',r)).catch(e=>{
 // No SQL text, data, archive or credentials in failure output.
 console.error('Recovery rehearsal failed:',e.stderr?.toString().split('\n').find(x=>/ERROR|error:/.test(x))??e.message.split('\n')[0]);
 process.exitCode=1;
});
