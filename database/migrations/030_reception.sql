-- One outstanding reception challenge per stay. No pairing value can resolve
-- as a stay capability. All transitions serialize on GUARDIAN's stay lock.
begin;
create table atl_private.stay_pairings (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null, property_id uuid not null, stay_id uuid not null,
 issuer uuid not null, membership_id uuid not null,
 code_hash text unique not null check(code_hash ~ '^[0-9a-f]{64}$'),
 issued_at timestamptz not null default clock_timestamp(), expires_at timestamptz not null,
 redeemed_at timestamptz, cancelled_at timestamptz,
 check(expires_at>issued_at and expires_at<=issued_at+interval '5 minutes'),
 check(redeemed_at is null or cancelled_at is null),
 foreign key(org_id,property_id,stay_id) references atl_private.stays(org_id,property_id,id)
);
create unique index stay_pairings_pending on atl_private.stay_pairings(stay_id)
 where redeemed_at is null and cancelled_at is null;
create index stay_pairings_history on atl_private.stay_pairings(stay_id,issued_at desc);
alter table atl_private.stay_pairings enable row level security;
alter table atl_private.stay_pairings force row level security;
revoke all on atl_private.stay_pairings from public;
grant select,insert,update(redeemed_at,cancelled_at) on atl_private.stay_pairings to atl_identity_executor;
create policy pairing_identity on atl_private.stay_pairings to atl_identity_executor using(true) with check(true);
grant select(access_id) on atl_private.memberships to atl_identity_executor;
grant execute on function atl_private.has_role(uuid,uuid,text[]) to atl_identity_executor;
grant insert on atl_private.audit_events to atl_identity_executor,atl_operations_executor;
create policy reception_log on atl_private.audit_events for insert to atl_identity_executor,atl_operations_executor
 with check(actor_id=atl_private.actor_id() and atl_private.has_role(org_id,property_id,array['owner','manager','reception'])
 and action in ('room.category_added','room.registered','room.inspected','stay.checked_in','stay.checked_out','stay.pairing_issued','stay.pairing_redeemed','stay.access_revoked'));

create function atl_private.vault_pairing_issue(p uuid,s uuid,h text,previous uuid) returns timestamptz
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; exp timestamptz; membership uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended('stay:'||s::text,0));
 select org_id,least(ends_at,clock_timestamp()+interval '5 minutes') into o,exp
 from stays where id=s and property_id=p and state='active' and ends_at>clock_timestamp();
 if not found or not has_role(o,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 select access_id into strict membership from memberships where org_id=o and user_id=actor_id();
 if previous is distinct from (select id from stay_pairings where stay_id=s order by issued_at desc limit 1)
 then raise exception 'stale challenge'; end if;
 update stay_pairings set cancelled_at=clock_timestamp() where stay_id=s and redeemed_at is null and cancelled_at is null;
 insert into stay_pairings(org_id,property_id,stay_id,issuer,membership_id,code_hash,expires_at)
 values(o,p,s,actor_id(),membership,h,exp);
 insert into audit_events(org_id,property_id,actor_id,action) values(o,p,actor_id(),'stay.pairing_issued');
 return exp;
end $$;

create function atl_private.vault_pairing_redeem(p uuid,h text,cap text) returns timestamptz
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare sid uuid; challenge stay_pairings%rowtype; exp timestamptz;
begin
 select stay_id into sid from stay_pairings where code_hash=h and property_id=p;
 if not found then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('stay:'||sid::text,0));
 update stay_pairings set redeemed_at=clock_timestamp()
 where code_hash=h and property_id=p and stay_id=sid and redeemed_at is null and cancelled_at is null
 and expires_at>clock_timestamp() returning * into challenge;
 if not found then raise exception 'access denied'; end if;
 -- Recheck the original grant, including replacement after a revocation.
 perform set_config('atelvian.actor_id',challenge.issuer::text,true);
 if not exists(select 1 from memberships where org_id=challenge.org_id and access_id=challenge.membership_id
   and user_id=challenge.issuer) then raise exception 'access denied'; end if;
 exp:=vault_issue_guest(p,sid,cap);
 insert into audit_events(org_id,property_id,actor_id,action)
 values(challenge.org_id,p,actor_id(),'stay.pairing_redeemed');
 return exp;
end $$;

-- Even a direct, trusted VAULT rotation supersedes outstanding challenges.
create function atl_private.pairing_on_rotation() returns trigger
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
begin
 update stay_pairings set cancelled_at=clock_timestamp()
 where stay_id=new.stay_id and redeemed_at is null and cancelled_at is null;
 return new;
end $$;
create trigger pairing_rotation after insert on atl_private.stay_access
 for each row execute function atl_private.pairing_on_rotation();

create or replace function atl_private.vault_revoke_guest(p uuid,s uuid) returns boolean
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare tenant uuid; cancelled boolean;
begin
 perform pg_advisory_xact_lock(hashtextextended('stay:'||s::text,0));
 select org_id into tenant from stays where id=s and property_id=p;
 if not found or not has_role(tenant,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 update stay_pairings set cancelled_at=clock_timestamp() where stay_id=s and redeemed_at is null and cancelled_at is null;
 cancelled:=found;
 update stay_access set revoked_at=clock_timestamp() where stay_id=s and revoked_at is null;
 cancelled:=cancelled or found;
 if cancelled then
  insert into audit_events(org_id,property_id,actor_id,action) values(tenant,p,actor_id(),'stay.access_revoked');
 end if;
 return cancelled;
end $$;
revoke all on function atl_private.vault_pairing_issue(uuid,uuid,text,uuid),atl_private.vault_pairing_redeem(uuid,text,text),atl_private.pairing_on_rotation() from public;
grant execute on function atl_private.vault_pairing_issue(uuid,uuid,text,uuid),atl_private.vault_pairing_redeem(uuid,text,text) to atl_identity_executor;
commit;
