create or replace function public.set_order_item_measurement_snapshot()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  source_values jsonb;
  source_unit public.measurement_unit;
begin
  if new.measurement_set_id is null then
    new.measurement_snapshot := '{}'::jsonb;
    return new;
  end if;

  select measurement.values, measurement.unit
  into source_values, source_unit
  from public.measurement_sets measurement
  join public.orders customer_order
    on customer_order.id = new.order_id
    and customer_order.shop_id = new.shop_id
    and customer_order.customer_id = measurement.customer_id
  where measurement.id = new.measurement_set_id
    and measurement.shop_id = new.shop_id
    and measurement.garment_type_id = new.garment_type_id;

  if not found then
    raise exception 'Measurement set does not belong to this order customer and garment.';
  end if;

  select coalesce(
    jsonb_object_agg(
      measurement_value.key,
      jsonb_build_object(
        'fieldKey', measurement_value.key,
        'label', coalesce(
          (
            select field.label
            from public.measurement_fields field
            where field.shop_id = new.shop_id
              and field.garment_type_id = new.garment_type_id
              and field.field_key = measurement_value.key
              and field.deleted_at is null
            order by field.sort_order, field.created_at
            limit 1
          ),
          initcap(replace(measurement_value.key, '_', ' '))
        ),
        'value', measurement_value.value,
        'unit', case source_unit
          when 'cm'::public.measurement_unit then 'centimeters'
          else 'inches'
        end
      )
    ),
    '{}'::jsonb
  )
  into new.measurement_snapshot
  from jsonb_each(coalesce(source_values, '{}'::jsonb)) measurement_value;

  return new;
end;
$$;

revoke all on function public.set_order_item_measurement_snapshot() from public;
revoke all on function public.set_order_item_measurement_snapshot() from anon;
revoke all on function public.set_order_item_measurement_snapshot() from authenticated;

drop trigger if exists set_order_item_measurement_snapshot_before_insert on public.order_items;
create trigger set_order_item_measurement_snapshot_before_insert
before insert on public.order_items
for each row
execute function public.set_order_item_measurement_snapshot();

notify pgrst, 'reload schema';
