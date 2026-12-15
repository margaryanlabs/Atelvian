-- Portable PostgreSQL 15+. Apply only to a disposable database first.
begin;
alter table atl_private.rooms add constraint rooms_scoped_id unique(org_id,property_id,id);
alter table atl_private.rooms add constraint rooms_scoped_type_id unique(org_id,property_id,room_type_id,id);
alter table atl_private.rooms add column readiness text not null default 'inspection_required' check(readiness in ('inspection_required','ready','occupied','dirty'));
alter table atl_private.rooms add column version integer not null default 1 check(version>0);
alter table atl_private.room_types add column base_rate bigint not null default 0 check(base_rate between 0 and 100000000);
create table atl_private.nightly_rates (
 org_id uuid not null, property_id uuid not null, room_type_id uuid not null, night date not null, amount bigint not null check(amount between 0 and 100000000),
 primary key(room_type_id,night), foreign key(org_id,property_id,room_type_id) references atl_private.room_types(org_id,property_id,id)
);
create table atl_private.reservations (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, room_type_id uuid not null,
 arrival date not null, departure date not null, guests int not null check(guests>0),
 status text not null default 'requested' check(status in ('requested','confirmed','cancelled','completed')),
 currency char(3) not null check(currency ~ '^[A-Z]{3}$'), total bigint not null check(total>=0), paid bigint not null default 0 check(paid>=0 and paid<=total),
 quote jsonb not null check(jsonb_typeof(quote)='object'), version int not null default 1 check(version>0),
 created_at timestamptz not null default now(), check(departure-arrival between 1 and 90),
 foreign key(org_id,property_id,room_type_id) references atl_private.room_types(org_id,property_id,id),
 unique(org_id,property_id,id), unique(org_id,property_id,room_type_id,id)
);
-- Physical room allocation per night. Unique constraint is the final concurrency barrier.
-- This deliberately reserves one room for the entire stay, not just category capacity.
create table atl_private.room_nights (
 org_id uuid not null, property_id uuid not null, room_type_id uuid not null, room_id uuid not null, reservation_id uuid not null, night date not null,
 primary key(room_id,night), unique(reservation_id,night),
 foreign key(org_id,property_id,room_type_id,room_id) references atl_private.rooms(org_id,property_id,room_type_id,id),
 foreign key(org_id,property_id,room_type_id,reservation_id) references atl_private.reservations(org_id,property_id,room_type_id,id)
);
create table atl_private.cash_receipts (
 org_id uuid not null, property_id uuid not null, reservation_id uuid not null, receipt_key text not null check(length(receipt_key) between 1 and 120),
 amount bigint not null check(amount>0), recorded_by uuid not null, created_at timestamptz not null default now(),
 primary key(property_id,receipt_key), foreign key(org_id,property_id,reservation_id) references atl_private.reservations(org_id,property_id,id)
);
create table atl_private.stays (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, room_id uuid not null, reservation_id uuid not null unique,
 state text not null default 'active' check(state in ('active','checked_out')), ends_at timestamptz not null, checked_in_at timestamptz not null default now(),
 dnd boolean not null default false, version int not null default 1 check(version>0), check(ends_at>checked_in_at),
 foreign key(org_id,property_id,room_id) references atl_private.rooms(org_id,property_id,id),
 foreign key(org_id,property_id,reservation_id) references atl_private.reservations(org_id,property_id,id),
 unique(org_id,property_id,id), unique(org_id,property_id,room_id,id)
);
create unique index one_active_stay_per_room on atl_private.stays(room_id) where state='active';
create table atl_private.stay_access (
 token_hash text primary key check(token_hash ~ '^[0-9a-f]{64}$'), org_id uuid not null, property_id uuid not null, stay_id uuid not null,
 expires_at timestamptz not null, revoked_at timestamptz,
 foreign key(org_id,property_id,stay_id) references atl_private.stays(org_id,property_id,id)
);
create table atl_private.service_tasks (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, room_id uuid not null, stay_id uuid,
 kind text not null check(kind in ('cleaning','towels','maintenance')), status text not null default 'requested' check(status in ('requested','assigned','accepted','in_progress','completed','cancelled')),
 assigned_to uuid, version int not null default 1 check(version>0), rating int check(rating between 1 and 5),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(status not in ('assigned','accepted','in_progress','completed') or assigned_to is not null), check(rating is null or status='completed'),
 foreign key(org_id,property_id,room_id) references atl_private.rooms(org_id,property_id,id),
 foreign key(org_id,property_id,room_id,stay_id) references atl_private.stays(org_id,property_id,room_id,id),
 foreign key(org_id,assigned_to) references atl_private.memberships(org_id,user_id)
);
create unique index one_active_task_per_kind on atl_private.service_tasks(room_id,kind) where status in ('requested','assigned','accepted','in_progress');
create table atl_private.hotel_facts (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, topic text not null, locale text not null check(locale in ('en','ru','ka','hy')),
 body text not null check(length(body) between 1 and 2000), source_ref text not null, state text not null default 'draft' check(state in ('draft','approved','revoked')), version int not null default 1 check(version>0),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
create unique index one_approved_fact on atl_private.hotel_facts(property_id,topic,locale) where state='approved';
create table atl_private.service_catalog (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, name text not null, category text not null,
 unit_price bigint not null check(unit_price between 0 and 100000000), active boolean not null default true,
 foreign key(org_id,property_id) references atl_private.properties(org_id,id), unique(org_id,property_id,id)
);
create table atl_private.service_orders (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, stay_id uuid not null, service_id uuid not null,
 request_key text not null, quantity int not null check(quantity between 1 and 10), unit_price bigint not null check(unit_price between 0 and 100000000),
 currency char(3) not null check(currency ~ '^[A-Z]{3}$'), status text not null default 'requested' check(status in ('requested','accepted','fulfilled','declined','cancelled')), version int not null default 1 check(version>0),
 unique(stay_id,request_key), foreign key(org_id,property_id,stay_id) references atl_private.stays(org_id,property_id,id),
 foreign key(org_id,property_id,service_id) references atl_private.service_catalog(org_id,property_id,id)
);
create table atl_private.stay_preferences (
 org_id uuid not null, property_id uuid not null, stay_id uuid primary key, consented_at timestamptz not null,
 pillow text check(pillow in ('soft','firm','no_preference')), housekeeping_window text check(housekeeping_window in ('morning','afternoon','no_preference')),
 language text check(language in ('en','ru','ka','hy')),
 foreign key(org_id,property_id,stay_id) references atl_private.stays(org_id,property_id,id)
);
create table atl_private.geo_observations (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, provider text not null, query text not null,
 mentioned boolean not null, cited boolean not null, evidence_ref text not null, observed_at timestamptz not null default now(),
 check(not cited or mentioned), foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
create index reservations_property_dates on atl_private.reservations(property_id,arrival,departure);
create index tasks_property_status on atl_private.service_tasks(property_id,status);
create index room_nights_reservation on atl_private.room_nights(reservation_id);
do $$ declare t text; begin
 foreach t in array array['nightly_rates','reservations','room_nights','cash_receipts','stays','stay_access','service_tasks','hotel_facts','service_catalog','service_orders','stay_preferences','geo_observations'] loop
  execute format('alter table atl_private.%I enable row level security',t);
  execute format('alter table atl_private.%I force row level security',t);
  execute format('revoke all on table atl_private.%I from public',t);
 end loop;
end $$;
commit;
