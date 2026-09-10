import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ReportsPage } from './ReportsPage';

vi.mock('../features/shop/shopContext', () => ({ useShop: () => ({ currentShopId: 'shop-1' }) }));
vi.mock('../features/orders/orderHooks', () => ({
  useOrders: () => ({ data: { orders: [] }, isLoading: false, isError: false }),
  useProductionItems: () => ({ data: [], isLoading: false, isError: false }),
}));

describe('ReportsPage', () => {
  it('shows report selection, all date filters, and export controls', () => {
    render(<ReportsPage />);

    expect(screen.getByRole('combobox', { name: /report/i })).toHaveValue('due');
    for (const period of ['daily', 'weekly', 'monthly', 'yearly', 'custom']) {
      expect(screen.getByRole('button', { name: period })).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: /export csv/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print report/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Total Due Customer Wise' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Total Financial Report' })).toBeInTheDocument();
  });
});
