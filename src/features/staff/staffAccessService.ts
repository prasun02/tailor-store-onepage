import { getSupabaseClient } from '../../services/supabaseClient';
import type { ShopRole } from '../../types/database';

export type StaffAccessMember = {
  shop_id: string;
  user_id: string;
  email: string | null;
  role: ShopRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type AddStaffAccessValues = {
  email: string;
  role: ShopRole;
};

export type UpdateStaffAccessValues = {
  userId: string;
  role: ShopRole;
  isActive: boolean;
};

export const staffAccessRoles: ShopRole[] = ['manager', 'staff', 'cutter', 'tailor', 'viewer', 'owner'];

export function staffRoleLabel(role: ShopRole): string {
  const labels: Record<ShopRole, string> = {
    owner: 'Owner / Admin',
    manager: 'Manager',
    staff: 'Order User',
    cutter: 'Production User - Cutter',
    tailor: 'Production User - Tailor',
    viewer: 'Delivery / Viewer',
  };

  return labels[role];
}

function firstStaffMember(rows: StaffAccessMember[] | null): StaffAccessMember {
  const member = rows?.[0];

  if (!member) {
    throw new Error('Staff access change did not return a member row.');
  }

  return member;
}

export async function listStaffAccess(shopId: string): Promise<StaffAccessMember[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('list_shop_staff_access', { target_shop_id: shopId });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as StaffAccessMember[];
}

export async function addStaffAccess(shopId: string, values: AddStaffAccessValues): Promise<StaffAccessMember> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('upsert_shop_member_by_email', {
    target_shop_id: shopId,
    target_email: values.email.trim(),
    target_role: values.role,
  });

  if (error) {
    throw new Error(error.message);
  }

  return firstStaffMember((data ?? []) as StaffAccessMember[]);
}

export async function updateStaffAccess(shopId: string, values: UpdateStaffAccessValues): Promise<StaffAccessMember> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc('update_shop_member_access', {
    target_shop_id: shopId,
    target_user_id: values.userId,
    target_role: values.role,
    target_is_active: values.isActive,
  });

  if (error) {
    throw new Error(error.message);
  }

  return firstStaffMember((data ?? []) as StaffAccessMember[]);
}
