import { Mail, Save, ShieldCheck, UserPlus, UsersRound } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { PageScaffold } from '../components/PageScaffold';
import { EmptyState } from '../components/ui/EmptyState';
import { TextField } from '../components/ui/FormField';
import { Loading } from '../components/ui/Loading';
import { useShop } from '../features/shop/shopContext';
import { useAddStaffAccess, useStaffAccess, useUpdateStaffAccess } from '../features/staff/staffAccessHooks';
import { staffAccessRoles, staffRoleLabel, type StaffAccessMember } from '../features/staff/staffAccessService';
import type { ShopRole } from '../types/database';
import { cn } from '../utils/cn';
import { formatDate } from '../utils/format';

export function StaffAccessSettingsPage() {
  const { currentShopId } = useShop();
  const staffQuery = useStaffAccess(currentShopId);
  const addStaff = useAddStaffAccess(currentShopId ?? '');
  const updateStaff = useUpdateStaffAccess(currentShopId ?? '');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<ShopRole>('staff');
  const [formError, setFormError] = useState('');

  if (!currentShopId) {
    return <EmptyState icon={ShieldCheck} title="No active shop" message="Select a shop before managing staff access." />;
  }

  async function handleAddStaff() {
    if (!email.trim()) {
      setFormError('Enter the Supabase Auth user email first.');
      return;
    }

    setFormError('');
    await addStaff.mutateAsync({ email, role });
    setEmail('');
    setRole('staff');
  }

  return (
    <PageScaffold icon={UsersRound} title="Staff & Access" description="Shop roles for order entry, production, delivery, management, and settings access.">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-panel">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-900 text-white">
              <UserPlus aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-950">Assign Existing User</h2>
              <p className="mt-1 text-sm text-slate-600">Existing Supabase Auth users can be assigned to this shop.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3">
            <TextField
              label="User email"
              type="email"
              inputMode="email"
              placeholder="staff@example.com"
              value={email}
              error={formError}
              onChange={(event) => setEmail(event.target.value)}
            />
            <RoleSelect label="Role" value={role} onChange={setRole} />
            {addStaff.error ? <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{addStaff.error.message}</p> : null}
            <button
              type="button"
              disabled={addStaff.isPending}
              onClick={() => void handleAddStaff()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              {addStaff.isPending ? 'Saving Access' : 'Save Access'}
            </button>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-panel">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-950">Staff List</h2>
              <p className="mt-1 text-sm text-slate-600">Current members for this shop.</p>
            </div>
            <span className="inline-flex w-fit rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
              {(staffQuery.data ?? []).length} members
            </span>
          </div>

          {staffQuery.isLoading ? <Loading label="Loading staff access" className="mt-4" /> : null}
          {staffQuery.error ? <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{staffQuery.error.message}</p> : null}
          {!staffQuery.isLoading && !staffQuery.error && (staffQuery.data ?? []).length === 0 ? (
            <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">No staff members found for this shop.</div>
          ) : null}

          {(staffQuery.data ?? []).length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase text-slate-500">
                    <th className="border-b border-slate-200 px-3 py-2 font-semibold">User</th>
                    <th className="border-b border-slate-200 px-3 py-2 font-semibold">Role</th>
                    <th className="border-b border-slate-200 px-3 py-2 font-semibold">Status</th>
                    <th className="border-b border-slate-200 px-3 py-2 font-semibold">Created</th>
                    <th className="border-b border-slate-200 px-3 py-2 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(staffQuery.data ?? []).map((member) => (
                    <StaffAccessRow key={member.user_id} member={member} disabled={updateStaff.isPending} onUpdate={(values) => updateStaff.mutate(values)} />
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {updateStaff.error ? <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{updateStaff.error.message}</p> : null}
        </section>
      </div>
    </PageScaffold>
  );
}

function StaffAccessRow({
  member,
  disabled,
  onUpdate,
}: {
  member: StaffAccessMember;
  disabled: boolean;
  onUpdate: (values: { userId: string; role: ShopRole; isActive: boolean }) => void;
}) {
  function handleRoleChange(nextRole: ShopRole) {
    onUpdate({ userId: member.user_id, role: nextRole, isActive: member.is_active });
  }

  function handleToggleActive() {
    onUpdate({ userId: member.user_id, role: member.role, isActive: !member.is_active });
  }

  return (
    <tr className="align-top">
      <td className="border-b border-slate-100 px-3 py-3">
        <div className="flex min-w-52 items-start gap-2">
          <Mail aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <div className="min-w-0">
            <p className="font-semibold text-slate-950">{member.email ?? 'Email unavailable'}</p>
            <p className="mt-1 text-xs text-slate-500" title={member.user_id}>User {member.user_id.slice(0, 8)}</p>
          </div>
        </div>
      </td>
      <td className="border-b border-slate-100 px-3 py-3">
        <RoleSelect label="Role" hideLabel value={member.role} disabled={disabled} onChange={handleRoleChange} />
      </td>
      <td className="border-b border-slate-100 px-3 py-3">
        <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', member.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600')}>
          {member.is_active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="border-b border-slate-100 px-3 py-3 text-slate-700">{formatDate(member.created_at)}</td>
      <td className="border-b border-slate-100 px-3 py-3">
        <button
          type="button"
          disabled={disabled}
          onClick={handleToggleActive}
          className="inline-flex min-h-9 items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {member.is_active ? 'Deactivate' : 'Activate'}
        </button>
      </td>
    </tr>
  );
}

function RoleSelect({
  label,
  hideLabel = false,
  value,
  disabled = false,
  onChange,
}: {
  label: string;
  hideLabel?: boolean;
  value: ShopRole;
  disabled?: boolean;
  onChange: (value: ShopRole) => void;
}) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    onChange(event.target.value as ShopRole);
  }

  return (
    <label className="block space-y-2">
      <span className={hideLabel ? 'sr-only' : 'text-sm font-medium text-slate-700'}>{label}</span>
      <select
        value={value}
        disabled={disabled}
        onChange={handleChange}
        className="min-h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-100 disabled:text-slate-500"
      >
        {staffAccessRoles.map((roleValue) => (
          <option key={roleValue} value={roleValue}>{staffRoleLabel(roleValue)}</option>
        ))}
      </select>
    </label>
  );
}
