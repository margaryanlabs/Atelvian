-- SOV-05 · same synthetic properties as the private studio browser exercise.
-- Exercise the real role and the exact read contracts consumed by the profile binding.
begin;
set local role atl_foundation_executor;
do $$
declare
  owner_a constant text := '30000000-0000-0000-0000-000000000031';
  owner_b constant text := '30000000-0000-0000-0000-000000000032';
  hotels constant jsonb[] := array[
    '{"name":"Juniper Court","city":"Tbilisi","country":"GE","currency":"GEL","timezone":"Asia/Tbilisi","locale":"en","roomCount":18}'::jsonb,
    '{"name":"Cedar Pass","city":"Dilijan","country":"AM","currency":"AMD","timezone":"Asia/Yerevan","locale":"en","roomCount":12}'::jsonb,
    '{"name":"Marea House","city":"Lisbon","country":"PT","currency":"EUR","timezone":"Europe/Lisbon","locale":"en","roomCount":27}'::jsonb
  ];
  designs constant text[] := array['signature','alpine','coastal'];
  ids uuid[] := array[]::uuid[];
  site jsonb;
  created jsonb;
  listed jsonb;
  proof jsonb;
  blocked boolean := false;
begin
  for i in 1..3 loop
    perform set_config('atelvian.actor_id',case when i=3 then owner_b else owner_a end,true);
    site := jsonb_build_object('schemaVersion',2,'collection',designs[i],
      'pages',jsonb_build_array(jsonb_build_object('slug','home','title',hotels[i]->>'name',
      'layout','editorial','body','Private draft')));
    -- The same request key under another owner must create an independent property.
    created := atl_private.bridge_onboard(case when i=2 then 'second' else 'first' end,
      repeat(i::text,64),hotels[i],site);
    ids[i] := (created#>>'{property,id}')::uuid;
    if ids[i] is null or created->>'state' is distinct from 'private_draft'
      or created->>'replayed' is distinct from 'false'
      or atl_private.bridge_hotel(ids[i])->'dna' is distinct from hotels[i] then
      raise exception 'hotel DNA did not round trip for project %',i;
    end if;
    proof := atl_private.bridge_draft(ids[i]);
    if proof is distinct from (site || jsonb_build_object('propertyId',ids[i],'state','draft','version',1))
      then raise exception 'initial saved proof did not match project %',i; end if;
  end loop;

  listed := atl_private.bridge_projects();
  if jsonb_array_length(listed) is distinct from 1 or listed#>>'{0,id}' is distinct from ids[3]::text
    then raise exception 'coastal workspace mismatch'; end if;
  for i in 1..2 loop
    if atl_private.bridge_hotel(ids[i]) is not null or atl_private.bridge_draft(ids[i]) is not null
      or atl_private.bridge_draft(ids[i],1) is not null then raise exception 'foreign hotel visible'; end if;
  end loop;
  begin
    perform atl_private.bridge_save_draft(ids[1],1,site);
  exception when raise_exception then
    if sqlerrm <> 'access denied' then raise; end if;
    blocked := true;
  end;
  if not blocked then raise exception 'foreign draft write accepted'; end if;

  perform set_config('atelvian.actor_id',owner_a,true);
  listed := atl_private.bridge_projects();
  if jsonb_array_length(listed) is distinct from 2 or listed#>>'{0,id}' is distinct from ids[2]::text
    or listed#>>'{1,id}' is distinct from ids[1]::text or atl_private.bridge_hotel(ids[3]) is not null
    or atl_private.bridge_draft(ids[3]) is not null then raise exception 'paired workspace mismatch'; end if;
  site := atl_private.bridge_draft(ids[1]) - 'propertyId' - 'state' - 'version';
  proof := atl_private.bridge_save_draft(ids[1],1,jsonb_set(site,'{pages,0,body}','"Courtyard edition"'));
  if proof->>'version' is distinct from '2' or proof->>'collection' is distinct from 'signature'
    or atl_private.bridge_draft(ids[1])#>>'{pages,0,body}' is distinct from 'Courtyard edition'
    or atl_private.bridge_draft(ids[1],1)#>>'{pages,0,body}' is distinct from 'Private draft'
    or atl_private.bridge_draft(ids[2])->>'version' is distinct from '1'
    or atl_private.bridge_draft(ids[2])->>'collection' is distinct from 'alpine'
    then raise exception 'independent version history mismatch'; end if;
end $$;
reset role;
rollback;
