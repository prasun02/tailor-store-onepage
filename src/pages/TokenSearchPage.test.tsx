import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { TokenSearchPage } from './TokenSearchPage';

const mocks = vi.hoisted(() => ({
  useProductionItems: vi.fn(),
  confirmDelivery: { mutateAsync: vi.fn(), isPending: false, error: null as Error | null },
}));

vi.mock('../features/shop/shopContext', () => ({ useShop: () => ({ currentRole: 'owner', currentShopId: 'shop-1' }) }));
vi.mock('../hooks/useDebouncedValue', () => ({ useDebouncedValue: (value: string) => value }));
vi.mock('../features/orders/orderHooks', () => ({
  useProductionItems: (...args: unknown[]) => mocks.useProductionItems(...args),
  useConfirmOrderDelivery: () => mocks.confirmDelivery,
}));

describe('TokenSearchPage', () => {
  it('searches ready products by token, mobile, or name and shows due/status details', () => {
    mocks.useProductionItems.mockReturnValue({
      data: [{
        id: 'item-1', order_id: 'order-1', garment_name_snapshot: 'Panjabi', quantity: 1,
        production_status: 'ready', dueDate: '2026-09-12', financial: { dueAmount: 250 },
        order: { order_number: 'FAB-001' }, customer: { name: 'Rahim', phone: '01710000000' },
      }],
      isLoading: false,
      isError: false,
    });

    render(<TokenSearchPage />, { wrapper: MemoryRouter });

    const search = screen.getByPlaceholderText('Search token, customer, mobile, order no');
    fireEvent.change(search, { target: { value: '01710000000' } });
    expect(mocks.useProductionItems).toHaveBeenLastCalledWith('shop-1', expect.objectContaining({ search: '01710000000' }));
    expect(screen.getAllByText('Ready')).toHaveLength(2);
    expect(screen.getByText(/^Due /)).toHaveTextContent(/BDT\s*250/);
    expect(screen.getByText('FAB-001')).toBeInTheDocument();
  });
});
