# User Access Guide

Faabrico uses Supabase Auth for login and `shop_members` for shop-level access. The browser app must only use `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; never put service-role keys in frontend code.

## Admin Setup

1. Go to Supabase Authentication -> Users.
2. Invite or create the staff user email.
3. Set a temporary password or send the invite link.
4. Open Faabrico Settings -> Staff & Access.
5. Enter the Supabase Auth user email.
6. Assign the role: `staff`, `cutter`, `tailor`, `viewer`, `manager`, or `owner`.
7. Keep the member active.
8. The user logs in with email/password.
9. The app shows only the menus allowed by the active `shop_members.role`, and direct URLs are protected too.

## Role Mapping

| Business user type | Stored role value | Access |
| --- | --- | --- |
| Admin / Owner | `owner` | New Order, Search / Delivery, Orders, Production, Payments, Reports, Settings, Dashboard |
| Manager | `manager` | New Order, Search / Delivery, Orders, Production, Payments, Reports |
| Order User | `staff` | New Order, Search / Delivery |
| Production User | `cutter` or `tailor` | Production, Search / Delivery |
| Delivery User | `viewer` | Search / Delivery |

The app displays friendly labels such as Order User and Production User, but it saves the existing Supabase enum values above.

## Staff Creation Limits

The app does not create Supabase Auth users directly because that requires Auth admin privileges. Create or invite the login in Supabase first, then assign shop access in Settings -> Staff & Access.

If the email is not found, confirm the user exists in Supabase Authentication -> Users and that the email spelling matches.

## SQL Verification Examples

Check shop members:

```sql
select shop_id, user_id, role, is_active, created_at, updated_at
from public.shop_members
where shop_id = '<shop_id>'
order by created_at desc;
```

Verify the owner-only staff access RPC:

```sql
select *
from public.list_shop_staff_access('<shop_id>');
```

Assign an existing Auth user by email through the safe RPC:

```sql
select *
from public.upsert_shop_member_by_email(
  '<shop_id>',
  'staff@example.com',
  'staff'
);
```

Update a member role or active status through the safe RPC:

```sql
select *
from public.update_shop_member_access(
  '<shop_id>',
  '<user_id>',
  'tailor',
  true
);
```

Verify the app-visible membership RPC for the signed-in user:

```sql
select *
from public.get_current_user_shop_memberships();
```

Do not expose secrets in SQL examples, Vite variables, or frontend code.
