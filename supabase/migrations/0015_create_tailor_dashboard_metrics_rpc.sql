-- Create the exact dashboard RPC contract used by the frontend.
-- Dropping the UUID signature first repairs functions whose input argument was
-- created with a different name, because PostgREST resolves named RPC arguments.

begin;

drop function if exists public.get_tailor_dashboard_metrics(uuid);

create or replace function public.get_tailor_dashboard_metrics(target_shop_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'Asia/Dhaka')::date;
  month_start date := date_trunc('month', now() at time zone 'Asia/Dhaka')::date;
  result jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication is required.';
  end if;

  if target_shop_id is null then
    raise exception 'Shop id is required.';
  end if;

  if not public.is_active_shop_member(target_shop_id, auth.uid()) then
    raise exception 'You are not an active member of this shop.';
  end if;

  with order_scope as (
    select orders.*
    from public.orders orders
    where orders.shop_id = target_shop_id
      and orders.deleted_at is null
  ),
  item_scope as (
    select item.*,
           coalesce(item.item_delivery_date, orders.delivery_date) as effective_delivery_date
    from public.order_items item
    join order_scope orders
      on orders.id = item.order_id
     and orders.shop_id = item.shop_id
  ),
  order_balance as (
    select orders.id,
           orders.total_amount,
           coalesce(sum(payment.amount) filter (where payment.payment_status = 'completed'), 0) as paid_amount
    from order_scope orders
    left join public.payments payment
      on payment.order_id = orders.id
     and payment.shop_id = orders.shop_id
    group by orders.id, orders.total_amount
  )
  select jsonb_build_object(
    'total_orders', coalesce((select count(*) from order_scope), 0),
    'new_orders_today', coalesce((select count(*) from order_scope where order_date = today), 0),
    'pending_orders', coalesce((
      select count(*)
      from order_scope
      where overall_status not in ('delivered', 'cancelled')
    ), 0),
    'ready_not_delivered', coalesce((
      select count(distinct order_id)
      from item_scope
      where production_status = 'ready'
    ), 0),
    'due_payment_orders', coalesce((
      select count(*)
      from order_balance
      where greatest(total_amount - paid_amount, 0) > 0
    ), 0),
    'overdue_orders', coalesce((
      select count(distinct order_id)
      from item_scope
      where effective_delivery_date < today
        and production_status not in ('delivered', 'cancelled')
    ), 0),
    'today_delivery', coalesce((
      select count(distinct order_id)
      from item_scope
      where effective_delivery_date = today
        and production_status not in ('delivered', 'cancelled')
    ), 0),
    'upcoming_delivery', coalesce((
      select count(distinct order_id)
      from item_scope
      where effective_delivery_date > today
        and effective_delivery_date <= today + 7
        and production_status not in ('delivered', 'cancelled')
    ), 0),
    'production_active', coalesce((
      select count(*)
      from item_scope
      where production_status not in ('ready', 'delivered', 'cancelled')
    ), 0),
    'completed_this_month', coalesce((
      select count(*)
      from order_scope
      where delivered_at is not null
        and (delivered_at at time zone 'Asia/Dhaka')::date >= month_start
    ), 0),
    'total_due_amount', coalesce((
      select sum(greatest(total_amount - paid_amount, 0))
      from order_balance
    ), 0),
    'monthly_sales_amount', coalesce((
      select sum(payment.amount)
      from public.payments payment
      where payment.shop_id = target_shop_id
        and payment.payment_status = 'completed'
        and (payment.paid_at at time zone 'Asia/Dhaka')::date >= month_start
    ), 0),
    'customer_count', coalesce((
      select count(*)
      from public.customers customer
      where customer.shop_id = target_shop_id
        and customer.is_active = true
        and customer.deleted_at is null
    ), 0)
  ) into result;

  return result;
end;
$$;

revoke all on function public.get_tailor_dashboard_metrics(uuid) from public;
revoke all on function public.get_tailor_dashboard_metrics(uuid) from anon;
grant execute on function public.get_tailor_dashboard_metrics(uuid) to authenticated;

comment on function public.get_tailor_dashboard_metrics(uuid)
  is 'Returns shop-scoped dashboard metrics for authenticated active shop members.';

notify pgrst, 'reload schema';

commit;
