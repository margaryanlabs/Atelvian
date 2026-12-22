import {createHash} from 'node:crypto';
import {stayNights} from './reservations.mjs';
// Accepts a trusted pg-compatible Pool. No driver installation or live connection here.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const requireId=x=>{if(typeof x!=='string'||!uuid.test(x))throw Error('Invalid UUID');return x};
const version=x=>{if(!Number.isSafeInteger(x)||x<1||x>2147483647)throw Error('Invalid version');return x};
export function createPostgresAdapter(pool,{selectRole=false,commercialMode=false}={}){
 if(!pool||typeof pool.connect!=='function')throw Error('Pool required');
 async function transaction(actor,fn){
  const userId=requireId(actor?.userId);
  const client=await pool.connect();let begun=false,discard=false,committing=false;
  try{
   await client.query('BEGIN');begun=true;
   if(selectRole)await client.query('SET LOCAL ROLE atl_operations_executor');
   await client.query("SELECT set_config('atelvian.actor_id', $1, true)",[userId]);
   const result=await fn(client);
   committing=true;await client.query('COMMIT');begun=false;return result;
  }catch(e){
   if(committing)discard=true;
   if(begun){try{await client.query('ROLLBACK')}catch{discard=true}}else discard=true;
   throw e;
  }finally{client.release(discard)}
 }
 async function scalar(actor,sql,params,feature=null,audit=null,checkResult=null){
  return transaction(actor,async c=>{
   if(commercialMode&&feature){
    const gate=await c.query('SELECT atl_private.meridian_require($1::uuid,$2::text) AS result',[params[0],feature]);
    if(gate.rows[0]?.result!==true)throw Error('Entitlement required');
   }
   const r=await c.query(sql,params);
   if(checkResult)checkResult(r.rows[0]?.result);
   if(audit&&selectRole){
    const log=await c.query(`INSERT INTO atl_private.audit_events(org_id,property_id,actor_id,action)
     SELECT org_id,id,atl_private.actor_id(),$2 FROM atl_private.properties WHERE id=$1`,[params[0],audit]);
    if(log.rowCount!==1)throw Error('Missing audit');
   }
   return r.rows[0]?.result??null;
  });
 }
 function confirm(actor,p,b,v){return scalar(actor,'SELECT atl_private.confirm_reservation($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(b),version(v)])}
 function cancel(actor,p,b,v){return scalar(actor,'SELECT atl_private.cancel_unpaid_reservation($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(b),version(v)])}
 function cash(actor,p,b,v,{receiptId,amount}){
  if(typeof receiptId!=='string'||!receiptId.trim()||receiptId.trim().length>120||!Number.isSafeInteger(amount)||amount<=0)throw Error('Invalid receipt');
  return scalar(actor,'SELECT atl_private.record_cash($1::uuid,$2::uuid,$3::integer,$4::text,$5::bigint) AS result',[requireId(p),requireId(b),version(v),receiptId.trim(),amount])
 }
 // Use the allocation for the hotel's current night, independently of the
 // latest-500 reservation ledger. No guest identity or capability enters this read.
 async function roomBoard(actor,p,services=false){
  const board=await scalar(actor,`SELECT jsonb_build_object(
   'propertyId',p.id,'name',p.name,'limit',p.room_count,'currency',p.currency,'timezone',p.timezone,
   'today',local.day,'manage',atl_private.has_role(p.org_id,p.id,array['owner','manager']),
   'types',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'capacity',t.capacity,
     'rate',t.base_rate) order by t.name,t.id) from atl_private.room_types t where t.property_id=p.id),'[]'),
   'rooms',coalesce((select jsonb_agg(jsonb_build_object(
     'id',r.id,'label',r.label,'typeId',r.room_type_id,'version',r.version,'status',r.readiness,
     'busy',exists(select 1 from atl_private.service_tasks t where t.room_id=r.id and t.status in ('requested','assigned','accepted','in_progress')),
     'arrival',case when b.id is not null and b.arrival=local.day and b.id is distinct from s.reservation_id
      then jsonb_build_object('id',b.id,'version',b.version,'departure',b.departure,'guests',b.guests) end,
     'stay',case when s.id is not null then jsonb_build_object('id',s.id,'bookingId',s.reservation_id,
      ${services?`'orders',${orderCounts('AND o.stay_id=s.id')},`:''}
      'departure',existing.departure,'valid',s.ends_at>now(),'until',to_char(s.ends_at at time zone p.timezone,'YYYY-MM-DD HH24:MI')) end
    ) order by r.label,r.id) from atl_private.rooms r
    left join atl_private.room_nights n on n.room_id=r.id and n.night=local.day
    left join atl_private.reservations b on b.id=n.reservation_id and b.status='confirmed'
    left join atl_private.stays s on s.room_id=r.id and s.state='active'
    left join atl_private.reservations existing on existing.id=s.reservation_id
    where r.property_id=p.id),'[]')
   ) AS result from atl_private.properties p
   cross join lateral (select (now() at time zone p.timezone)::date as day) local
   where p.id=$1::uuid and atl_private.has_role(p.org_id,p.id,array['owner','manager','reception'])`,[requireId(p)]);
  if(!board||board.propertyId!==p)throw Error('Access denied');
  return board;
 }
 function arrive(actor,p,{bookingId,roomId,version:roomVersion,bookingVersion,time}){
  if(typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Invalid departure time');
  // Lock the reviewed reservation before deriving checkout. Reject skipped local times.
  return scalar(actor,`WITH reviewed AS MATERIALIZED (
    SELECT b.departure+$6::time AS wall,p.timezone AS zone
    FROM atl_private.reservations b join atl_private.properties p on p.id=b.property_id
    WHERE p.id=$1::uuid AND b.id=$2::uuid AND b.version=$5::integer FOR UPDATE OF b
   ) SELECT atl_private.check_in_reserved_room($1::uuid,$2::uuid,$3::uuid,$4::integer,
     (select wall at time zone zone from reviewed where (wall at time zone zone) at time zone zone=wall)) AS result`,
   [requireId(p),requireId(bookingId),requireId(roomId),version(roomVersion),version(bookingVersion),time],null,'stay.checked_in');
 }
 function checkIn(actor,p,b,room,v,endsAt){
  if(!Number.isSafeInteger(endsAt)||!Number.isFinite(new Date(endsAt).getTime()))throw Error('Invalid checkout');
  return scalar(actor,'SELECT atl_private.check_in_reserved_room($1::uuid,$2::uuid,$3::uuid,$4::integer,$5::timestamptz) AS result',[requireId(p),requireId(b),requireId(room),version(v),new Date(endsAt).toISOString()])
 }
 function checkOut(actor,p,b,v){return scalar(actor,'SELECT atl_private.check_out_reserved_room($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(b),version(v)],null,'stay.checked_out')}
 const label=(x,max)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max)throw Error('Invalid text');return x.trim()};
 const bounded=(x,min,max)=>{if(!Number.isSafeInteger(x)||x<min||x>max)throw Error('Invalid number');return x};
 const date=x=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||!Number.isFinite(Date.parse(x))||new Date(x).toISOString().slice(0,10)!==x)throw Error('Invalid date');return x};
 function addType(a,p,i){return scalar(a,'SELECT atl_private.continuum_add_type($1::uuid,$2::text,$3::integer,$4::bigint) AS result',[requireId(p),label(i.name,100),bounded(i.capacity,1,20),bounded(i.baseRate,0,100000000)],'reservations','room.category_added')}
 function addRoom(a,p,i){return scalar(a,'SELECT atl_private.continuum_add_room($1::uuid,$2::uuid,$3::text) AS result',[requireId(p),requireId(i.typeId),label(i.label,80)],'operations','room.registered')}
 function inspect(a,p,i){return scalar(a,'SELECT atl_private.continuum_inspect($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(i.roomId),version(i.version)],null,'room.inspected')}
 function setRate(a,p,i){return scalar(a,'SELECT atl_private.continuum_set_rate($1::uuid,$2::uuid,$3::date,$4::bigint) AS result',[requireId(p),requireId(i.typeId),date(i.date),bounded(i.amount,0,100000000)],'reservations')}
 // A comparison token only. The database always prices the request and controls allocation.
 function reviewKey(p,i,q){
  const lines=q.nightly.map(l=>[l.date,l.amount]);
  return createHash('sha256').update(JSON.stringify([p,i.typeId,i.arrival,i.departure,i.guests,
   i.channel,i.requestKey,i.amount,q.currency,q.total,lines])).digest('hex');
 }
 async function pricing(a,p,i,management){
  stayNights(i.arrival,i.departure);
  const quote=await scalar(a,`SELECT jsonb_build_object('currency',p.currency,'total',prices.total,'nightly',prices.lines,
   'available',(select count(*) from atl_private.rooms r where r.property_id=p.id and r.room_type_id=t.id
    and not exists(select 1 from atl_private.room_nights b where b.room_id=r.id and b.night>=$3::date and b.night<$4::date))
   ) AS result from atl_private.properties p join atl_private.room_types t on t.property_id=p.id
   cross join lateral (select jsonb_agg(jsonb_build_object('date',$3::date+d,'amount',coalesce(n.amount,t.base_rate))
    order by d) as lines,sum(coalesce(n.amount,t.base_rate)) as total
    from generate_series(0,$4::date-$3::date-1) as days(d)
    left join atl_private.nightly_rates n on n.room_type_id=t.id and n.night=$3::date+d) prices
   where p.id=$1::uuid and t.id=$2::uuid and t.capacity>=$5::integer and $3::date>=(now() at time zone p.timezone)::date
   and atl_private.has_role(p.org_id,p.id,${management?"array['owner','manager']":"array['owner','manager','reception']"})`,
   [requireId(p),requireId(i.typeId),i.arrival,i.departure,management?1:bounded(i.guests,1,20)],'reservations');
  if(!quote)throw Error('Cannot quote this stay');
  return {...quote,review:reviewKey(p,i,quote)};
 }
 async function estimate(a,p,i){
  if(!['direct_phone','walk_in'].includes(i.channel)||label(i.requestKey,120)!==i.requestKey)throw Error('Invalid intake');
  return pricing(a,p,i,false);
 }
 async function rateWindow(a,p,i,apply=false){
  bounded(i.amount,0,100000000);
  if(Object.keys(i).some(k=>!['typeId','arrival','departure','amount',...(apply?['review']:[])].includes(k))
   ||(apply&&(typeof i.review!=='string'||!/^[a-f0-9]{64}$/.test(i.review))))throw Error('Invalid rate window');
  const current=await pricing(a,p,i,true);
  if(!apply)return current;
  if(current.review!==i.review)return {changed:false,current};
  // The SQL compare under the category lock covers a concurrent edit after this read.
  const changed=await scalar(a,'SELECT atl_private.continuum_rate_window($1::uuid,$2::uuid,$3::date,$4::date,$5::text,$6::bigint[],$7::bigint) AS result',
   [p,i.typeId,i.arrival,i.departure,current.currency,current.nightly.map(n=>n.amount),i.amount],'reservations');
  return changed===true?{changed:true}:{changed:false,current:await pricing(a,p,i,true)};
 }
 function reviewedRequest(a,p,{review,...i}){
  if(typeof review!=='string'||!/^[a-f0-9]{64}$/.test(review)||!['direct_phone','walk_in'].includes(i.channel))throw Error('Invalid review');
  return request(a,p,i,result=>{
   // Check the actual locked quote before COMMIT, including retries of a captured request.
   if(reviewKey(p,i,result.quote)!==review)throw Object.assign(Error('Review rates again'),{code:'STALE_QUOTE'});
  });
 }
 function request(a,p,i,checkQuote=null){
  const arrival=date(i.arrival),departure=date(i.departure),n=(Date.parse(departure)-Date.parse(arrival))/86400000,channel=i.channel??'unknown';
  if(n<1||n>90||!['direct_website','direct_phone','walk_in','ota','other','unknown'].includes(channel)||Object.keys(i).some(k=>!['typeId','arrival','departure','guests','requestKey','channel'].includes(k)))throw Error('Invalid request');
  return scalar(a,'SELECT atl_private.continuum_request($1::uuid,$2::uuid,$3::date,$4::date,$5::integer,$6::text,$7::text) AS result',[requireId(p),requireId(i.typeId),arrival,departure,bounded(i.guests,1,20),label(i.requestKey,120),channel],'reservations',null,checkQuote)
 }
 // Navigation is a hint only. The actual read enforces the same owner
 // membership in the statement that takes the operational snapshot.
 const ownerScope="FROM atl_private.properties p WHERE p.id=$1::uuid AND atl_private.has_role(p.org_id,p.id,array['owner'])";
 function ownerAccess(a,p){
  return scalar(a,'SELECT EXISTS (SELECT 1 '+ownerScope+') AS result',[requireId(p)]);
 }
 const orderCounts=(period='')=>`(SELECT jsonb_build_object(
   'requested',count(*) filter(where status='requested'),
   'accepted',count(*) filter(where status='accepted'),
   'resolved',count(*) filter(where status in ('fulfilled','cancelled','declined')))
   FROM atl_private.service_orders o WHERE property_id=p.id AND org_id=p.org_id ${period})`;
 async function ownerSnapshot(a,p,services=false){
  const result=await scalar(a,`SELECT jsonb_build_object(
   'propertyId',p.id,'currency',p.currency,'pulse',atl_private.synapse_pulse(p.id),
   ${services===true?`'orderCounts',${orderCounts()},'catalogue',coalesce((SELECT jsonb_agg(jsonb_build_object(
    'name',c.name,'price',c.unit_price,'active',c.active) ORDER BY c.name,c.id)
    FROM (SELECT id,name,unit_price,active FROM atl_private.service_catalog
     WHERE property_id=p.id AND org_id=p.org_id ORDER BY name,id LIMIT 501) c),'[]'::jsonb),`:''}
   'staffing',(SELECT jsonb_build_object(
    'housekeeping',count(*) filter(where worker->>'role'='housekeeping'),
    'maintenance',count(*) filter(where worker->>'role'='maintenance'))
    FROM jsonb_array_elements(atl_private.unity_workers(p.org_id,p.id)) worker),
   'inventory',coalesce((SELECT jsonb_agg(jsonb_build_object(
    'name',t.name,'capacity',t.capacity,'rate',t.base_rate,
    'count',(SELECT count(*) FROM atl_private.rooms r WHERE r.property_id=p.id AND r.org_id=p.org_id AND r.room_type_id=t.id)
   ) ORDER BY t.name,t.id) FROM atl_private.room_types t WHERE t.property_id=p.id AND t.org_id=p.org_id),'[]'::jsonb),
   'rooms',(SELECT jsonb_build_object('total',count(*),
    'ready',count(*) filter(where readiness='ready'),
    'inspection',count(*) filter(where readiness='inspection_required'),
    'dirty',count(*) filter(where readiness='dirty'),
    'occupied',count(*) filter(where readiness='occupied'))
    FROM atl_private.rooms WHERE property_id=p.id AND org_id=p.org_id),
   'reservations',(SELECT coalesce(jsonb_agg(jsonb_build_object(
    'arrival',b->'arrival','departure',b->'departure','currency',b->'currency',
    'total',b->'total','paid',b->'paid','status',b->'status') ORDER BY pos),'[]'::jsonb)
    FROM jsonb_array_elements(atl_private.continuum_list(p.id)) WITH ORDINALITY AS ledger(b,pos))
   ) AS result ${ownerScope}`,[requireId(p)]);
  if(!result||result.propertyId!==p)throw Error('Access denied');
  return result;
 }
 // Same owner predicate and snapshot transaction as G14. Group before
 // leaving PostgreSQL so a busy property is not truncated to 500 bookings.
 async function ownerRevenue(a,p,{from=null,to=null}={}){
  if(from!==null||to!==null){
   if(date(from)>date(to))throw Error('Invalid arrival window');
  }
  const result=await scalar(a,`SELECT jsonb_build_object(
   'propertyId',p.id,'currency',p.currency,'asOf',statement_timestamp(),
   'from',$2::date,'to',$3::date,
   'services',atl_private.aurora_report(p.id)->'byCurrency',
   'groups',coalesce((SELECT jsonb_agg(to_jsonb(g)) FROM (
    SELECT status,channel,currency,count(*) AS bookings,sum(total) AS total,sum(paid) AS paid,
     sum(departure-arrival) AS nights
    FROM atl_private.reservations
    WHERE property_id=p.id AND org_id=p.org_id
     AND ($2::date IS NULL OR arrival BETWEEN $2::date AND $3::date)
    GROUP BY status,channel,currency
   ) g),'[]'::jsonb)) AS result ${ownerScope}`,[requireId(p),from,to]);
  if(!result||result.propertyId!==p)throw Error('Access denied');
  return result;
 }
 function list(a,p){return scalar(a,'SELECT atl_private.continuum_list($1::uuid) AS result',[requireId(p)])}
 function assignTask(a,p,i){return scalar(a,'SELECT atl_private.flow_assign($1::uuid,$2::uuid,$3::uuid,$4::integer) AS result',[requireId(p),requireId(i.taskId),requireId(i.workerId),version(i.version)])}
 function cancelVisit(a,p,i){return scalar(a,'SELECT atl_private.flow_cancel_visit($1::uuid,$2::uuid,$3::integer) AS result',[requireId(p),requireId(i.taskId),version(i.version)])}
 function handoffTask(a,p,i){return scalar(a,'SELECT atl_private.flow_handoff($1::uuid,$2::uuid,$3::uuid,$4::integer) AS result',[requireId(p),requireId(i.taskId),requireId(i.workerId),version(i.version)])}
 function advanceTask(a,p,i){if(!['accepted','in_progress','completed'].includes(i.status))throw Error('Invalid status');return scalar(a,'SELECT atl_private.flow_advance($1::uuid,$2::uuid,$3::integer,$4::text) AS result',[requireId(p),requireId(i.taskId),version(i.version),i.status])}
 function teamWorkspace(a,p){return scalar(a,'SELECT atl_private.unity_team($1::uuid) AS result',[requireId(p)])}
 function listTasks(a,p){return scalar(a,'SELECT atl_private.flow_staff_list($1::uuid) AS result',[requireId(p)])}
 function factDraft(a,p,i){if(!['checkin','checkout','breakfast','wifi_help','parking','reception','amenities','policies'].includes(i.topic)||!['en','ru','ka','hy'].includes(i.locale))throw Error('Invalid fact');return scalar(a,'SELECT atl_private.synapse_fact_draft($1::uuid,$2::text,$3::text,$4::text,$5::text) AS result',[requireId(p),i.topic,i.locale,label(i.text,2000),label(i.sourceRef,500)])}
 function factDecide(a,p,i){if(!['approved','revoked'].includes(i.decision))throw Error('Invalid decision');return scalar(a,'SELECT atl_private.synapse_fact_decide($1::uuid,$2::uuid,$3::integer,$4::text) AS result',[requireId(p),requireId(i.factId),version(i.version),i.decision])}
 function facts(a,p){return scalar(a,'SELECT atl_private.synapse_facts($1::uuid) AS result',[requireId(p)])}
 function pulse(a,p){return scalar(a,'SELECT atl_private.synapse_pulse($1::uuid) AS result',[requireId(p)])}
 function addService(a,p,i){if(!['dining','transfer','wellness','late_checkout','other'].includes(i.category))throw Error('Invalid category');return scalar(a,'SELECT atl_private.aurora_service($1::uuid,$2::text,$3::text,$4::bigint) AS result',[requireId(p),label(i.name,100),i.category,bounded(i.unitPrice,0,100000000)],'commerce')}
 function servicePrice(a,p,i){
  if(i.confirm!==true||Object.keys(i).some(k=>!['confirm','serviceId','version','unitPrice'].includes(k)))throw Error('Price confirmation required');
  return scalar(a,'SELECT atl_private.aurora_price($1::uuid,$2::uuid,$3::integer,$4::bigint) AS result',
   [requireId(p),requireId(i.serviceId),version(i.version),bounded(i.unitPrice,0,100000000)],'commerce');
 }
 function serviceActive(a,p,i){if(typeof i.active!=='boolean')throw Error('Invalid active flag');return scalar(a,'SELECT atl_private.aurora_active($1::uuid,$2::uuid,$3::integer,$4::boolean) AS result',[requireId(p),requireId(i.serviceId),version(i.version),i.active])}
 function orderTransition(a,p,i){
  if(!['accepted','declined','fulfilled','cancelled'].includes(i.status))throw Error('Invalid status');
  const args=[requireId(p),requireId(i.orderId),version(i.version),i.status];
  const scoped=i.reservation!==undefined;
  if(scoped)args.push(requireId(i.reservation));
  // Scope the write as well as the view. The existing transition locks and
  // rechecks the stay and order, including expiry before acceptance.
  return scalar(a,`SELECT atl_private.aurora_transition($1::uuid,$2::uuid,$3::integer,$4::text) AS result
   ${scoped?`WHERE EXISTS(SELECT FROM atl_private.stays s JOIN atl_private.service_orders o
    ON o.stay_id=s.id AND o.org_id=s.org_id AND o.property_id=s.property_id
    WHERE s.property_id=$1 AND s.reservation_id=$5::uuid AND o.id=$2)`:''}`,args,null,null,
   result=>{if(!result)throw Error('Order conflict')});
 }
 // Page after filtering. Resolved orders never displace pending work.
 async function serviceDesk(a,p,input){
  const {queue,page,day,reservation}=input;
  const daily=day!==undefined,scoped=reservation!==undefined;
  if((daily&&scoped)||Object.keys(input).some(k=>!['queue','page','day','reservation'].includes(k))||
     typeof queue!=='string')throw Error('Invalid order filter');
  // Use consecutive local midnights. A calendar day need not last 24 hours.
  const period=scoped?'AND o.stay_id=p.review_id':daily?`AND o.created_at >= (p.day::timestamp AT TIME ZONE p.timezone)
   AND o.created_at < ((p.day+1)::timestamp AT TIME ZONE p.timezone)`:'';
  const args=[requireId(p)];
  const states={open:['requested','accepted'],requested:['requested'],accepted:['accepted'],resolved:['fulfilled','cancelled','declined']};
  if(!Object.hasOwn(states,queue))throw Error('Invalid order queue');
  const direction=queue==='resolved'?'DESC':'ASC';
  const size=12,offset=(bounded(page,1,99999999)-1)*size;
  args.push(states[queue],size,offset);
  if(daily)args.push(day==='today'?null:date(day));
  if(scoped)args.push(requireId(reservation));
  const result=await scalar(a,`SELECT jsonb_build_object(
   'name',p.name,'currency',p.currency,'timezone',p.timezone,
   ${daily?`'day',p.day,'summary',coalesce((SELECT jsonb_agg(to_jsonb(g) ORDER BY g.currency,g.status)
    FROM (SELECT o.currency,o.status,count(*) AS orders,sum(o.quantity) AS units,
      sum(o.quantity*o.unit_price)::text AS amount
     FROM atl_private.service_orders o WHERE o.property_id=p.id AND o.org_id=p.org_id ${period}
     GROUP BY o.currency,o.status) g),'[]'::jsonb),`:''}
   'manage',atl_private.has_role(p.org_id,p.id,array['owner','manager']),
   'counts',${orderCounts(period)},
   ${scoped?`'reservation',p.reservation_id,'closed',p.closed,'catalog','[]'::jsonb,`:`
   'catalog',coalesce((SELECT jsonb_agg(to_jsonb(c) ORDER BY c.name,c.id)
    FROM (SELECT id,name,category,active,unit_price,version FROM atl_private.service_catalog
     WHERE property_id=p.id AND org_id=p.org_id ORDER BY name,id LIMIT 500) c),'[]'::jsonb),`}
   'orders',coalesce((SELECT jsonb_agg(to_jsonb(item) ORDER BY item.created_at ${direction},item.id)
    FROM (SELECT o.id,o.status,o.version,o.guest_cancelled,o.service_name,o.quantity,o.unit_price,o.currency,o.created_at,
      CASE WHEN s.state='active' AND s.ends_at>statement_timestamp() THEN r.label END AS room
     FROM atl_private.service_orders o
     LEFT JOIN atl_private.stays s ON s.id=o.stay_id AND s.property_id=o.property_id AND s.org_id=o.org_id
     LEFT JOIN atl_private.rooms r ON r.id=s.room_id AND r.property_id=s.property_id AND r.org_id=s.org_id
     WHERE o.property_id=p.id AND o.org_id=p.org_id AND o.status=ANY($2::text[]) ${period}
     ORDER BY o.created_at ${direction},o.id LIMIT $3 OFFSET $4) item),'[]'::jsonb)
   ) AS result FROM (SELECT h.id,h.org_id,h.name,h.currency,h.timezone
    ${daily?',coalesce($5::date,(statement_timestamp() AT TIME ZONE h.timezone)::date) AS day':''}
    ${scoped?`,v.id AS review_id,v.reservation_id,v.state='checked_out' AS closed`:''}
    FROM atl_private.properties h
    ${scoped?`JOIN atl_private.stays v ON v.property_id=h.id AND v.org_id=h.org_id
     AND v.reservation_id=$5::uuid`:''}
    WHERE h.id=$1::uuid
    AND atl_private.has_role(h.org_id,h.id,${daily?"array['owner','manager']":"array['owner','manager','reception']"})) p`,args);
  if(!result)throw Error('Access denied');
  return {...result,queue,page,size};
 }
 function commerceReport(a,p){return scalar(a,'SELECT atl_private.aurora_report($1::uuid) AS result',[requireId(p)])}
 return Object.freeze({roomBoard,arrive,ownerAccess,ownerSnapshot,ownerRevenue,confirm,cancel,cash,checkIn,checkOut,addType,addRoom,inspect,setRate,rateWindow,estimate,reviewedRequest,request,list,assignTask,cancelVisit,handoffTask,advanceTask,listTasks,teamWorkspace,factDraft,factDecide,facts,pulse,addService,servicePrice,serviceActive,orderTransition,serviceDesk,commerceReport})
}
