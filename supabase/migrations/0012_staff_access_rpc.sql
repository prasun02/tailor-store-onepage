begin;

create or replace function public.list_shop_staff_access(target_shop_id uuid)
returns table (
  shop_id uuid,
  user_id uuid,
  email text,
  role public.shop_role,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication is required.';
  end if;

  if target_shop_id is null then
    raise exception 'Shop is required.';
  end if;

  if not public.has_shop_role(target_shop_id, array['owner']::public.shop_role[]) then
    raise exception 'Only owners can manage staff access.';
  end if;

  return query
  select
    member.shop_id,
    member.user_id,
    auth_user.email::text,
    member.role,
    member.is_active,
    member.created_at,
    member.updated_at
  from public.shop_members member
  left join auth.users auth_user
    on auth_user.id = member.user_id
  where member.shop_id = target_shop_id
  order by member.is_active desc, member.created_at desc;
end;
$$;

create or replace function public.upsert_shop_member_by_email(
  target_shop_id uuid,
  target_email text,
  target_role public.shop_role
)
returns table (
  shop_id uuid,
  user_id uuid,
  email text,
  role public.shop_role,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  normalized_email text := lower(btrim(coalesce(target_email, '')));
  resolved_user_id uuid;
begin
  if current_user_id is null then
    raise exception 'Authentication is required.';
  end if;

  if target_shop_id is null then
    raise exception 'Shop is required.';
  end if;

  if not public.has_shop_role(target_shop_id, array['owner']::public.shop_role[], current_user_id) then
    raise exception 'Only owners can manage staff access.';
  end if;

  if normalized_email = '' or normalized_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then
    raise exception 'A valid Supabase Auth user email is required.';
  end if;

  select auth_user.id into resolved_user_id
  from auth.users auth_user
  where lower(auth_user.email) = normalized_email
  limit 1;

  if resolved_user_id is null then
    raise exception 'Create this user in Supabase Authentication before assigning shop access.';
  end if;

  if resolved_user_id = current_user_id and target_role <> 'owner'::public.shop_role then
    raise exception 'Owners cannot demote their own active membership.';
  end if;

  insert into public.shop_members (shop_id, user_id, role, is_active)
  values (target_shop_id, resolved_user_id, target_role, true)
  on conflict (shop_id, user_id)
  do update set
    role = excluded.role,
    is_active = true;

  insert into public.audit_logs (shop_id, user_id, action, entity_type, entity_id, new_data)
  values (
    target_shop_id,
    current_user_id,
    'upsert_shop_member_by_email',
    'shop_member',
    resolved_user_id,
    jsonb_build_object('email', normalized_email, 'role', target_role, 'is_active', true)
  );

  return query
  select * from public.list_shop_staff_access(target_shop_id) staff
  where staff.user_id = resolved_user_id;
end;
$$;

create or replace function public.update_shop_member_access(
  target_shop_id uuid,
  target_user_id uuid,
  target_role public.shop_role,
  target_is_active boolean
)
returns table (
  shop_id uuid,
  user_id uuid,
  email text,
  role public.shop_role,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  existing_member public.shop_members;
  remaining_active_owner_count integer;
begin
  if current_user_id is null then
    raise exception 'Authentication is required.';
  end if;

  if target_shop_id is null or target_user_id is null then
    raise exception 'Shop and user are required.';
  end if;

  if target_is_active is null then
    raise exception 'Active status is required.';
  end if;

  if not public.has_shop_role(target_shop_id, array['owner']::public.shop_role[], current_user_id) then
    raise exception 'Only owners can manage staff access.';
  end if;

  select * into existing_member
  from public.shop_members member
  where member.shop_id = target_shop_id
    and member.user_id = target_user_id;

  if existing_member.user_id is null then
    raise exception 'Staff membership was not found for this shop.';
  end if;

  if target_user_id = current_user_id and (target_role <> 'owner'::public.shop_role or target_is_active = false) then
    raise exception 'Owners cannot deactivate or demote their own active membership.';
  end if;

  if existing_member.role = 'owner'::public.shop_role and (target_role <> 'owner'::public.shop_role or target_is_active = false) then
    select count(*) into remaining_active_owner_count
    from public.shop_members member
    where member.shop_id = target_shop_id
      and member.user_id <> target_user_id
      and member.role = 'owner'::public.shop_role
      and member.is_active = true;

    if remaining_active_owner_count = 0 then
      raise exception 'At least one active owner is required for the shop.';
    end if;
  end if;

  update public.shop_members member
  set role = target_role,
      is_active = target_is_active
  where member.shop_id = target_shop_id
    and member.user_id = target_user_id;

  insert into public.audit_logs (shop_id, user_id, action, entity_type, entity_id, old_data, new_data)
  values (
    target_shop_id,
    current_user_id,
    'update_shop_member_access',
    'shop_member',
    target_user_id,
    jsonb_build_object('role', existing_member.role, 'is_active', existing_member.is_active),
    jsonb_build_object('role', target_role, 'is_active', target_is_active)
  );

  return query
  select * from public.list_shop_staff_access(target_shop_id) staff
  where staff.user_id = target_user_id;
end;
$$;

revoke all on function public.list_shop_staff_access(uuid) from public;
revoke all on function public.list_shop_staff_access(uuid) from anon;
revoke all on function public.upsert_shop_member_by_email(uuid, text, public.shop_role) from public;
revoke all on function public.upsert_shop_member_by_email(uuid, text, public.shop_role) from anon;
revoke all on function public.update_shop_member_access(uuid, uuid, public.shop_role, boolean) from public;
revoke all on function public.update_shop_member_access(uuid, uuid, public.shop_role, boolean) from anon;

grant execute on function public.list_shop_staff_access(uuid) to authenticated;
grant execute on function public.upsert_shop_member_by_email(uuid, text, public.shop_role) to authenticated;
grant execute on function public.update_shop_member_access(uuid, uuid, public.shop_role, boolean) to authenticated;

comment on function public.list_shop_staff_access(uuid)
  is 'Owner-only staff access list with Auth email for the active shop.';
comment on function public.upsert_shop_member_by_email(uuid, text, public.shop_role)
  is 'Owner-only assignment of an existing Supabase Auth user to a shop role by email.';
comment on function public.update_shop_member_access(uuid, uuid, public.shop_role, boolean)
  is 'Owner-only role and active status update for shop members with owner lockout protection.';

notify pgrst, 'reload schema';

commit;
