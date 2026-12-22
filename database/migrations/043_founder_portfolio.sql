-- Founder portfolio metadata only. No guest/stay/room/contact data or mutations.
begin;
grant select(id,name,city,country,room_count) on atl_private.properties to atl_commercial_executor;
-- The existing PUBLIC property_member_read policy invokes has_role. Keep its
-- function callable by this trusted server-only executor, not client roles.
grant execute on function atl_private.has_role(uuid,uuid,text[]) to atl_commercial_executor;
create policy commercial_founder_portfolio on atl_private.properties as permissive
 for select to atl_commercial_executor using(atl_private.meridian_is_founder());
-- A non-founder who is a hotel member must not use the commercial projection.
create policy commercial_founder_portfolio_guard on atl_private.properties as restrictive
 for select to atl_commercial_executor using(atl_private.meridian_is_founder());
commit;
