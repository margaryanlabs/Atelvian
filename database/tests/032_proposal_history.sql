begin;
do $$ declare col text; begin
 foreach col in array array['approved_at','withdrawn_at'] loop
  if not has_column_privilege('atl_commercial_executor','atl_private.presentation_handoffs',col,'SELECT')
   or has_column_privilege('atl_commercial_executor','atl_private.presentation_handoffs',col,'UPDATE')
  then raise exception 'decision timestamps must be read only'; end if;
 end loop;
 foreach col in array array['proposal','property_id','actor_id','scope','org_id'] loop
  if has_column_privilege('atl_commercial_executor','atl_private.presentation_handoffs',col,'SELECT')
  then raise exception 'private handoff disclosure'; end if;
 end loop;
end $$;
rollback;
