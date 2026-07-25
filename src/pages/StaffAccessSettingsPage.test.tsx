import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StaffAccessSettingsPage } from './StaffAccessSettingsPage';

const mocks = vi.hoisted(() => ({
  addStaff: vi.fn(),
  updateStaff: vi.fn(),
}));

vi.mock('../features/shop/shopContext', () => ({
  useShop: () => ({ currentShopId: 'shop-1' }),
}));

vi.mock('../features/staff/staffAccessHooks', () => ({
  useStaffAccess: () => ({
    data: [
      {
        shop_id: 'shop-1',
        user_id: 'user-order-123456',
        email: 'order@example.com',
        role: 'staff',
        is_active: true,
        created_at: '2026-07-01T00:00:00.000Z',
        updated_at: '2026-07-01T00:00:00.000Z',
      },
      {
        shop_id: 'shop-1',
        user_id: 'user-production-123456',
        email: 'tailor@example.com',
        role: 'tailor',
        is_active: false,
        created_at: '2026-07-02T00:00:00.000Z',
        updated_at: '2026-07-02T00:00:00.000Z',
      },
    ],
    isLoading: false,
    error: null,
  }),
  useAddStaffAccess: () => ({ mutateAsync: mocks.addStaff, isPending: false, error: null }),
  useUpdateStaffAccess: () => ({ mutate: mocks.updateStaff, isPending: false, error: null }),
}));

describe('StaffAccessSettingsPage', () => {
  beforeEach(() => {
    mocks.addStaff.mockReset();
    mocks.updateStaff.mockReset();
    mocks.addStaff.mockResolvedValue({});
  });

  it('lists staff with email, role, status, and created date', () => {
    render(<StaffAccessSettingsPage />);

    expect(screen.getByRole('heading', { name: /staff & access/i })).toBeInTheDocument();
    expect(screen.getByText('order@example.com')).toBeInTheDocument();
    expect(screen.getByText('tailor@example.com')).toBeInTheDocument();
    expect(screen.getAllByText('Order User').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Production User - Tailor').length).toBeGreaterThan(0);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    expect(screen.getByText(/1 Jul 2026|Jul 1, 2026/)).toBeInTheDocument();
  });

  it('assigns existing auth users by email and updates member access', async () => {
    const user = userEvent.setup();
    render(<StaffAccessSettingsPage />);

    await user.type(screen.getByLabelText(/user email/i), 'new@example.com');
    await user.selectOptions(screen.getAllByLabelText(/^role$/i)[0], 'cutter');
    await user.click(screen.getByRole('button', { name: /save access/i }));

    expect(mocks.addStaff).toHaveBeenCalledWith({ email: 'new@example.com', role: 'cutter' });

    const orderRow = screen.getByText('order@example.com').closest('tr');
    if (!orderRow) throw new Error('Expected order staff row.');

    await user.selectOptions(within(orderRow).getByLabelText(/^role$/i), 'tailor');
    expect(mocks.updateStaff).toHaveBeenCalledWith({ userId: 'user-order-123456', role: 'tailor', isActive: true });

    await user.click(within(orderRow).getByRole('button', { name: /deactivate/i }));
    expect(mocks.updateStaff).toHaveBeenCalledWith({ userId: 'user-order-123456', role: 'staff', isActive: false });
  });
});

