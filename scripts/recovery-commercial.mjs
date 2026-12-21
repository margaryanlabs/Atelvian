// Synthetic data only. Keep the historical facts intact while the restored
// database is offline. No synthetic consent, owner revocation or billing event
// is written to the recovered audit trail.
export const commercialHold=`
do $$ declare t text; begin
 if current_database()<>'atelvian_qa_recovery' or exists(
  select from pg_roles where rolname ~ '^atl_' and
   (rolcanlogin or rolsuper or rolbypassrls or has_database_privilege(rolname,current_database(),'CONNECT')))
 then raise exception 'restore must remain isolated'; end if;
 if exists(select from atl_private.presentation_requests r where
   (select count(*) from atl_private.presentation_events e where e.request_id=r.request_id)<>r.version-1
   or exists(select from atl_private.presentation_events e where e.request_id=r.request_id and e.version not between 2 and r.version)
   or (r.version>1 and not exists(select from atl_private.presentation_events e
    where e.request_id=r.request_id and e.version=r.version and e.state=r.state)))
 then raise exception 'receipt audit mismatch'; end if;
 if exists(select from atl_private.entitlements e where
   (select count(*) from atl_private.entitlement_events x where x.property_id=e.property_id)<>e.version
   or exists(select from atl_private.entitlement_events x where x.property_id=e.property_id and x.version not between 1 and e.version)
   or e.version>0 and not exists(
   select from atl_private.entitlement_events x where x.property_id=e.property_id and x.version=e.version
   and (x.plan,x.state,x.expires_at)=(e.plan,e.state,e.expires_at)))
 then raise exception 'term audit mismatch'; end if;
 if exists(select from atl_private.presentation_reviews group by request_id having count(*)<>max(revision))
 then raise exception 'property review gap'; end if;
 if (select count(*) from atl_private.contact_key)<>1 or exists(
  select from atl_private.presentation_withdrawals w left join atl_private.contact_holds h using(request_id)
  join atl_private.presentation_requests r on r.request_id=w.request_id
  where (w.scope='mailbox')<>(h.tag is not null)
   or (h.tag is not null and r.email is not null and h.tag is distinct from atl_private.contact_tag(w.request_id)))
 then raise exception 'contact hold mismatch'; end if;
 if exists(select from atl_private.reply_outcomes o
  join atl_private.presentation_replies r using(request_id,revision,channel,sequence)
  where r.decision<>'approve' or r.decided_at>o.occurred_at or o.evidence_id=r.evidence_id
   or (o.kind<>'sent' and not exists(select from atl_private.reply_outcomes s
    where (s.request_id,s.revision,s.channel,s.sequence)=(o.request_id,o.revision,o.channel,o.sequence)
     and s.kind='sent' and s.occurred_at<=o.occurred_at)))
 then raise exception 'outcome audit mismatch'; end if;
 foreach t in array array['reply_outcomes','commercial_founders','presentation_requests','presentation_events',
   'contact_key','contact_holds','presentation_reviews','presentation_replies','presentation_withdrawals','presentation_handoffs','entitlements','entitlement_events','module_events'] loop
  execute format('drop policy if exists recovery_hold on atl_private.%I',t);
  execute format('create policy recovery_hold on atl_private.%I as restrictive for all to public using(false) with check(false)',t);
 end loop;
end $$;`;

export function commercialFixture({hotel,a,b,request,proof,scope,deadline,blocked,repeat}){
 return {
  seed:`
  set local role atl_intake_executor;
  do $$ begin
   perform atl_private.sovereign_receive('${blocked}','Test','First','stop@example.invalid','small','design','presentation_contact','request-v1');
   perform atl_private.sovereign_receive('${repeat}','Test','Second','STOP@example.invalid','small','design','presentation_contact','request-v1');
   perform atl_private.sovereign_receive('${request}','Test','Juniper Court','guest@example.invalid','small','design','presentation_contact','request-v1');
  end $$;
  set local role atl_commercial_executor;
  set local atelvian.actor_id='${b}';
  do $$ begin
   perform atl_private.sovereign_hold('${blocked}',1,gen_random_uuid());
   perform atl_private.sovereign_transition('${request}',1,'qualified');
   perform atl_private.sovereign_review('${request}',2,0,'business_register',gen_random_uuid(),'GE','Test');
   perform atl_private.sovereign_review('${request}',2,1,'owner_confirmation','${proof}','GE','Tbilisi');
   insert into atl_private.presentation_replies values('${request}',2,'email',1,2,repeat('b',64),'approve',gen_random_uuid(),default,'${b}');
  end $$;
  set local role atl_outcome_executor;
  do $$ begin
   perform atl_private.attest_reply('${request}',2,'email',1,repeat('b',64),'sent',clock_timestamp(),gen_random_uuid());
   perform atl_private.attest_reply('${request}',2,'email',1,repeat('b',64),'response',clock_timestamp(),gen_random_uuid());
  end $$;
  set local role atl_foundation_executor;
  set local atelvian.actor_id='${a}';
  do $$ begin
   perform atl_private.presentation_handoff('${hotel}','link',0,'${request}',2,'guest@example.invalid','${scope}','${deadline}');
  end $$;`,
  // The authoritative source moves on after the snapshot.
  later:`
  set local role atl_foundation_executor;
  set local atelvian.actor_id='${a}';
  do $$ begin
   perform atl_private.presentation_handoff('${hotel}','unlink',1,null,null,null,null,null);
  end $$;
  set local role atl_commercial_executor;
  set local atelvian.actor_id='${b}';
  do $$ begin
   insert into atl_private.presentation_replies values('${request}',2,'email',2,2,repeat('b',64),'revoke',null,default,'${b}');
   perform atl_private.sovereign_withdraw('${request}',2,gen_random_uuid());
   perform atl_private.meridian_assign('${hotel}',1,'professional','suspended',now()+interval '1 day','Synthetic suspension');
  end $$;`,
  original:`select
   exists(select from atl_private.presentation_requests where request_id='${request}' and state='withdrawn')
   and exists(select from atl_private.presentation_replies where request_id='${request}' and decision='revoke')
   and exists(select from atl_private.presentation_withdrawals where request_id='${request}')
   and exists(select from atl_private.presentation_handoffs where request_id='${request}' and revoked_by='${a}')
   and exists(select from atl_private.entitlements where property_id='${hotel}' and state='suspended');`,
  beforeHold:`begin read only;
   set local role atl_commercial_executor;
   set local atelvian.actor_id='${b}';
   do $$ begin
    if not atl_private.contact_held('${repeat}') or atl_private.contact_held('${request}') then raise exception 'restored hold failed'; end if;
   end $$;
   set local role atl_foundation_executor;
   set local atelvian.actor_id='${a}';
   select atl_private.meridian_settings('${hotel}')->'features'='["website","reservations"]'::jsonb
    and atl_private.presentation_handoff('${hotel}','inspect',null,null,null,'guest@example.invalid','${scope}','${deadline}')->>'current'='true';
   rollback;`,
  retained:`select
   exists(select from atl_private.presentation_requests where request_id='${request}' and state='qualified')
   and exists(select from atl_private.presentation_replies where request_id='${request}' and decision='approve')
   and (select count(*) from atl_private.reply_outcomes where request_id='${request}')=2
   and exists(select from atl_private.presentation_reviews where request_id='${request}' and evidence_id='${proof}')
   and exists(select from atl_private.presentation_handoffs where request_id='${request}' and revoked_at is null)
   and exists(select from atl_private.entitlements where property_id='${hotel}' and state='trial')
   and exists(select from atl_private.module_events where property_id='${hotel}' and disabled=array['operations']);`,
  probes:`
  begin;
  -- Even re-enabling the actor in this rolled-back probe must not reopen access.
  update atl_private.commercial_founders set enabled=true where user_id='${b}';
  set local role atl_commercial_executor;
  set local atelvian.actor_id='${b}';
  select not atl_private.meridian_is_founder() and not exists(select from atl_private.presentation_requests)
    and not exists(select request_id from atl_private.reply_outcomes)
    and not exists(select request_id from atl_private.presentation_replies)
    and not exists(select from atl_private.presentation_reviews) and not exists(select request_id from atl_private.presentation_handoffs)
    and atl_private.meridian_settings('${hotel}') is null;
  set local role atl_foundation_executor;
  set local atelvian.actor_id='${a}';
  select atl_private.presentation_handoff('${hotel}','inspect',null,null,null,'guest@example.invalid','${scope}','${deadline}')->>'current'='false'
    and atl_private.meridian_settings('${hotel}') is null;
  set local role atl_operations_executor;
  do $$ begin
   perform atl_private.meridian_require('${hotel}','website');
   raise exception 'historical trial accepted';
  exception when raise_exception then if sqlerrm<>'entitlement required' then raise; end if; end $$;
  set local role atl_intake_executor;
  do $$ begin
   perform atl_private.sovereign_receive(gen_random_uuid(),'Test','Juniper Court','guest@example.invalid','small','design','presentation_contact','request-v1');
   raise exception 'intake accepted';
  exception when insufficient_privilege then null; end $$;
  rollback;`
 };
}
