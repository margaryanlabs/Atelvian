-- Per-receipt manual checks. Keep private evidence outside the CRM.
begin;
create table atl_private.presentation_reviews(
 request_id uuid not null references atl_private.presentation_requests(request_id),
 revision integer not null check(revision>0),
 actor_id uuid not null, reviewed_at timestamptz not null default clock_timestamp(),
 method text not null check(method in ('owner_confirmation','business_register','retracted')),
 evidence_id uuid unique check(evidence_id <> '00000000-0000-0000-0000-000000000000'),
 country text check(country = any(string_to_array(
 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW',' '))),
 city text check(city=btrim(city) and length(city) between 1 and 100 and city !~ '[[:cntrl:]@<>/:]'),
 primary key(request_id,revision),
 check(case when method='retracted' then country is null and city is null and evidence_id is null
  else country is not null and city is not null and evidence_id is not null end)
);
alter table atl_private.presentation_reviews enable row level security;
alter table atl_private.presentation_reviews force row level security;
revoke all on atl_private.presentation_reviews from public;
grant select,insert on atl_private.presentation_reviews to atl_commercial_executor;
create policy review_read on atl_private.presentation_reviews for select to atl_commercial_executor
 using(atl_private.meridian_is_founder() and exists(select 1 from atl_private.presentation_requests r
  where r.request_id=presentation_reviews.request_id and r.state<>'withdrawn'));
create policy review_append on atl_private.presentation_reviews for insert to atl_commercial_executor
 with check(actor_id=atl_private.actor_id() and atl_private.meridian_is_founder() and
  exists(select 1 from atl_private.presentation_requests r where r.request_id=presentation_reviews.request_id and r.state='qualified'));

create function atl_private.sovereign_review(rid uuid,v integer,expected integer,source text,proof uuid,iso text,place text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r presentation_requests%rowtype; prior presentation_reviews%rowtype;
begin
 if not meridian_is_founder() then raise exception 'access denied'; end if;
 select * into r from presentation_requests where request_id=rid for update;
 if not found then raise exception 'access denied'; end if;
 select * into prior from presentation_reviews where request_id=rid order by revision desc limit 1;
 if r.version is distinct from v or coalesce(prior.revision,0) is distinct from expected then raise exception 'version conflict'; end if;
 if r.state<>'qualified' or (source='retracted' and coalesce(prior.method,'retracted')='retracted') then raise exception 'invalid review'; end if;
 insert into presentation_reviews(request_id,revision,actor_id,method,evidence_id,country,city)
 values(rid,expected+1,actor_id(),source,proof,iso,place);
 return jsonb_build_object('requestId',rid,'revision',expected+1);
end $$;
revoke all on function atl_private.sovereign_review(uuid,integer,integer,text,uuid,text,text) from public;
grant execute on function atl_private.sovereign_review(uuid,integer,integer,text,uuid,text,text) to atl_commercial_executor;
commit;
