-- Faabrico customer demo reset.
-- Run manually in the Supabase SQL editor as a database administrator.
--
-- This intentionally preserves shops, shop_members, auth.users, profiles,
-- shop_counters, settings/configuration, garment types/fields, design library,
-- design assets, and storage objects.

begin;

do $$
declare
  transaction_tables constant text[] := array[
    -- Optional/newer transaction table names.
    'sms_logs',
    'delivery_events',
    'order_status_events',
    'production_events',
    'production_updates',
    'payment_transactions',
    'invoice_items',
    'invoices',
    'customer_measurements',
    'measurements',
    -- Current Faabrico schema transaction tables.
    'order_status_history',
    'payments',
    'order_items',
    'orders',
    'measurement_sets',
    'customers'
  ];
  table_name text;
  existing_tables text[] := array[]::text[];
  truncate_targets text;
begin
  foreach table_name in array transaction_tables loop
    if to_regclass(format('public.%I', table_name)) is not null then
      existing_tables := array_append(existing_tables, table_name);
    end if;
  end loop;

  if cardinality(existing_tables) = 0 then
    raise notice 'No known customer demo transaction tables exist. Nothing was cleared.';
    return;
  end if;

  select string_agg(format('public.%I', existing_name), ', ')
  into truncate_targets
  from unnest(existing_tables) as existing_name;

  -- TRUNCATE is deliberate: immutable measurements and append-only payments
  -- reject row-by-row DELETE. The fixed allowlist and absence of CASCADE keep
  -- configuration and access-control tables outside the reset boundary.
  execute 'truncate table ' || truncate_targets || ' restart identity';

  raise notice 'Cleared customer demo transaction tables: %', array_to_string(existing_tables, ', ');
end;
$$;

commit;

NOTIFY pgrst, 'reload schema';
