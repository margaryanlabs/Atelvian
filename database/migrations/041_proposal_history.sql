-- Existing founder RLS governs visibility. No grant on the saved document.
begin;
grant select(approved_at,withdrawn_at) on atl_private.presentation_handoffs to atl_commercial_executor;
commit;
