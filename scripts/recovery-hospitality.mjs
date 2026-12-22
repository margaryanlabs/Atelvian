// Networkless fixture only. Compare immutable snapshots to their own lines,
// never to today's menu or room rates. No source-side policy changes.
export const hospitalityHold=`
do $$ declare t text; begin
 if current_database()<>'atelvian_qa_recovery' then raise exception 'offline target only'; end if;
 if exists(select from atl_private.reservations r where r.status='confirmed' and (
  (select count(distinct n.room_id) from atl_private.room_nights n where n.reservation_id=r.id)<>1
  or exists(select from atl_private.room_nights n where n.reservation_id=r.id and
   (n.night<r.arrival or n.night>=r.departure))
  or exists(select from atl_private.stays s where s.reservation_id=r.id and s.state='active' and
   not exists(select from atl_private.room_nights n where n.reservation_id=r.id and n.room_id=s.room_id))))
 then raise exception 'room continuity mismatch'; end if;
 if exists(select from atl_private.reservations r where
   r.quote->'currency' is distinct from to_jsonb(r.currency)
   or r.quote->'total' is distinct from to_jsonb(r.total)
   or jsonb_array_length(r.quote->'nightly') is distinct from r.departure-r.arrival
   or exists(select from jsonb_array_elements(r.quote->'nightly') with ordinality as l(item,pos)
     where l.item->'date' is distinct from to_jsonb(r.arrival+(l.pos::int-1))
     or jsonb_typeof(l.item->'amount') is distinct from 'number'
     or (l.item->>'amount') !~ '^[0-9]+$' or (l.item->>'amount')::numeric>100000000)
   or (select sum((line->>'amount')::numeric) from jsonb_array_elements(r.quote->'nightly') as line)
       is distinct from r.total)
 then raise exception 'quote mismatch'; end if;
 if exists(select from atl_private.reservations r where r.paid<>
  (select coalesce(sum(c.amount),0) from atl_private.cash_receipts c where c.reservation_id=r.id))
 then raise exception 'cash mismatch'; end if;
 if exists(select from atl_private.order_reads r join atl_private.service_orders o on r.order_id=o.id
  where r.revision>o.version or o.status='requested')
 then raise exception 'order receipt mismatch'; end if;
 foreach t in array array['reservations','room_nights','nightly_rates','cash_receipts',
   'service_catalog','service_orders','order_reads'] loop
  execute format('drop policy if exists recovery_hold on atl_private.%I',t);
  execute format('create policy recovery_hold on atl_private.%I as restrictive for all to public using(false) with check(false)',t);
 end loop;
end $$;`;

export function hospitalityFixture({a,hotel,category,booking,guest,service,order,repeat}){
 return {
  seed:`
  set local role atl_operations_executor;
  set local atelvian.actor_id='${a}';
  do $$ begin
   perform atl_private.record_cash('${hotel}','${booking}',1,'qa-record',4000);
   if not atl_private.continuum_rate_window('${hotel}','${category}',current_date,current_date+2,
     'GEL',array[10000,10000]::bigint[],11500) then raise exception 'rate fixture'; end if;
   insert into atl_private.service_catalog(id,org_id,property_id,name,category,unit_price)
    select '${service}',org_id,id,'Breakfast','dining',1250 from atl_private.properties where id='${hotel}';
  end $$;
  set local role atl_identity_executor;
  do $$ begin
   perform atl_private.aurora_guest('${guest}','order',jsonb_build_object(
    'serviceId','${service}','requestKey','${order}','version',1,'quantity',2));
  end $$;
  set local role atl_operations_executor;
  do $$ declare item uuid; begin
   select id into strict item from atl_private.service_orders where request_key='${order}';
   perform atl_private.aurora_transition('${hotel}',item,1,'accepted');
   perform atl_private.aurora_transition('${hotel}',item,2,'fulfilled');
   perform atl_private.aurora_price('${hotel}','${service}',1,1375);
  end $$;
  set local role atl_identity_executor;
  do $$ declare item uuid; begin
   select id into strict item from atl_private.service_orders where request_key='${order}';
   perform atl_private.order_pulse('${guest}','order_read',jsonb_build_object('orderId',item,'version',3));
   perform atl_private.aurora_guest('${guest}','order',jsonb_build_object(
    'serviceId','${service}','requestKey','${repeat}','version',2,'quantity',2));
  end $$;
  reset role;`,
  later:`
  set local role atl_operations_executor;
  set local atelvian.actor_id='${a}';
  do $$ declare item uuid; begin
   select id into strict item from atl_private.service_orders where request_key='${repeat}';
   perform atl_private.aurora_transition('${hotel}',item,1,'declined');
   perform atl_private.aurora_active('${hotel}','${service}',2,false);
  end $$;
  reset role;`,
  source:`select exists(select from atl_private.service_orders where request_key='${repeat}' and status='declined')
   and exists(select from atl_private.service_catalog where id='${service}' and not active)`,
  retained:`select exists(select from atl_private.reservations where id='${booking}' and total=20000 and paid=4000)
   and (select sum(amount) from atl_private.nightly_rates where room_type_id='${category}')=23000
   and exists(select from atl_private.service_orders o join atl_private.order_reads r on r.order_id=o.id
    where o.request_key='${order}' and o.status='fulfilled' and r.revision=3 and o.quantity*o.unit_price=2500)
   and exists(select from atl_private.service_orders where request_key='${repeat}' and status='requested' and quantity*unit_price=2750)`,
  probes:`begin;
   set local role atl_operations_executor;
   set local atelvian.actor_id='${a}';
   select not exists(select from atl_private.reservations) and not exists(select from atl_private.cash_receipts)
    and not exists(select from atl_private.service_orders) and not exists(select from atl_private.nightly_rates)
    and not exists(select from atl_private.service_catalog) and not exists(select from atl_private.room_nights);
   do $$ begin
    perform atl_private.continuum_set_rate('${hotel}','${category}',current_date,1);
    raise exception 'restored write permitted';
   exception when insufficient_privilege then null; end $$;
   set local role atl_identity_executor;
   do $$ begin
    perform atl_private.aurora_guest('${guest}','orders','{}');
    raise exception 'restored guest permitted';
   exception when raise_exception then if sqlerrm<>'access denied' then raise; end if; end $$;
   rollback;`
 };
}
