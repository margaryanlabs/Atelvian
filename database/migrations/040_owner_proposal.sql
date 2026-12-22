-- One commercial decision per verified presentation. Keep the original terms
-- after withdrawal. No reader of CRM metadata can select the document.
begin;
alter table atl_private.presentation_handoffs
 add column proposal jsonb,
 add column approved_at timestamptz,
 add column withdrawn_at timestamptz,
 add constraint proposal_lifecycle check (
  (proposal is null)=(approved_at is null)
  and (approved_at is null or (approved_at>=linked_at and approved_at<expires_at
   and jsonb_typeof(proposal)='object' and octet_length(proposal::text)<=65536))
  and (withdrawn_at is null or (approved_at is not null and withdrawn_at>=approved_at)));
grant update(proposal,approved_at,withdrawn_at) on atl_private.presentation_handoffs to atl_handoff_guard;

create function atl_private.owner_proposal(p uuid,op text,expected integer,mailbox text,
 fingerprint text,deadline timestamptz,edition jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare status jsonb; h atl_private.presentation_handoffs%rowtype; valid boolean;
begin
 if op is null or op not in ('inspect','approve','withdraw') then raise exception 'access denied'; end if;
 if op<>'inspect' then perform pg_advisory_xact_lock(hashtextextended('handoff:'||p::text,0)); end if;
 status:=atl_private.presentation_handoff(p,'inspect',null,null,null,mailbox,fingerprint,deadline);
 if not (status->>'linked')::boolean then
  if op='inspect' then return status; end if;
  raise exception 'version conflict';
 end if;
 select * into strict h from atl_private.presentation_handoffs
  where property_id=p and sequence=(status->>'sequence')::integer and revoked_at is null;
 valid:=coalesce((status->>'current')::boolean and h.actor_id=atl_private.actor_id()
  and edition->>'lang' in ('en','ru') and edition->>'months'='12'
  and jsonb_typeof(edition->'offer')='object' and (h.proposal is null or h.proposal=edition),false);
 if op='inspect' then
  return status||jsonb_build_object('current',valid,'approved',h.approved_at,'withdrawn',h.withdrawn_at,
   'document',case when valid and h.withdrawn_at is null then h.proposal end);
 end if;
 if h.sequence is distinct from expected or h.actor_id<>atl_private.actor_id() or h.withdrawn_at is not null
 then raise exception 'version conflict'; end if;
 if op='approve' then
  if not valid or h.proposal is not null then raise exception 'review unavailable'; end if;
  update atl_private.presentation_handoffs set proposal=edition,approved_at=clock_timestamp()
   where property_id=p and sequence=expected and revoked_at is null and proposal is null;
 else
  update atl_private.presentation_handoffs set withdrawn_at=clock_timestamp()
   where property_id=p and sequence=expected and revoked_at is null and proposal is not null and withdrawn_at is null;
 end if;
 if not found then raise exception 'version conflict'; end if;
 return jsonb_build_object('recorded',true);
end $$;
grant create on schema atl_private to atl_handoff_guard;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_handoff_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
alter function atl_private.owner_proposal(uuid,text,integer,text,text,timestamptz,jsonb) owner to atl_handoff_guard;
revoke create on schema atl_private from atl_handoff_guard;
revoke all on function atl_private.owner_proposal(uuid,text,integer,text,text,timestamptz,jsonb) from public;
grant execute on function atl_private.owner_proposal(uuid,text,integer,text,text,timestamptz,jsonb) to atl_foundation_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_handoff_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;
commit;
