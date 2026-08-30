-- Run after applying 0015_create_tailor_dashboard_metrics_rpc.sql.
-- Expected identity arguments: target_shop_id uuid

select
  p.proname,
  pg_get_function_identity_arguments(p.oid)
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'get_tailor_dashboard_metrics';
