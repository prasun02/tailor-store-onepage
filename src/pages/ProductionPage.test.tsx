import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProductionPage } from './ProductionPage';

const mocks = vi.hoisted(() => ({
  changeStatus: { mutateAsync: vi.fn(), isPending: false, error: null as Error | null },
}));

vi.mock('../features/auth/authContext', () => ({ useAuth: () => ({ user: { id: 'owner-1' } }) }));
vi.mock('../features/shop/shopContext', () => ({ useShop: () => ({ currentRole: 'owner', currentShopId: 'shop-1' }) }));
vi.mock('../features/orders/orderHooks', () => ({
  useProductionItems: () => ({
    data: [{
      id: 'item-1', order_id: 'order-1', garment_name_snapshot: 'Panjabi', quantity: 1,
      assigned_to: null, production_status: 'cutting', dueDate: '2026-08-25', isOverdue: false,
      order: { order_number: 'FAB-001', priority: 'high' }, customer: { name: 'Rahim', phone: '01710000000' },
    }],
    isLoading: false, isError: false,
  }),
  useChangeOrderItemStatus: () => mocks.changeStatus,
}));

describe('ProductionPage', () => {
  it('uses the row/table view by default', () => {
    render(<ProductionPage />, { wrapper: MemoryRouter });

    expect(screen.getByText('Table View')).toBeInTheDocument();
    const table = screen.getByRole('region', { name: 'Production table view' });
    expect(within(table).getByText('Order No / Token')).toBeInTheDocument();
    expect(within(table).getByText('Current Status')).toBeInTheDocument();
    expect(within(table).getByText('FAB-001')).toBeInTheDocument();
    expect(screen.queryByText('Production Board')).not.toBeInTheDocument();
  });
});
