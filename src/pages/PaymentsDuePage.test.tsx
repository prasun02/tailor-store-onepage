import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PaymentsDuePage } from './PaymentsDuePage';

vi.mock('../features/shop/shopContext', () => ({ useShop: () => ({ currentRole: 'owner', currentShopId: 'shop-1' }) }));
vi.mock('../features/orders/orderHooks', () => ({
  usePaymentsPageSummary: () => ({ data: { totalDueAmount: 700, paidTodayAmount: 500, unpaidOrderCount: 1 }, isError: false }),
  useDueOrders: () => ({
    data: [{
      id: 'order-1', order_number: 'FAB-001', garmentNames: ['Panjabi'], advancePaid: 300, totalPaid: 300,
      total_amount: 1000, dueAmount: 700, delivery_date: '2026-08-25', paymentState: 'partial',
      customer: { name: 'Rahim', phone: '01710000000' },
    }],
    isLoading: false, isError: false,
  }),
}));

describe('PaymentsDuePage', () => {
  it('shows customer invoice, print, and payment actions', () => {
    render(<PaymentsDuePage />, { wrapper: MemoryRouter });

    expect(screen.getByText('Paid Today')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view invoice/i })).toHaveAttribute('href', '/orders/order-1/invoice');
    expect(screen.getByRole('link', { name: /print invoice/i })).toHaveAttribute('href', '/orders/order-1/invoice?autoprint=1');
    expect(screen.getByRole('link', { name: /record payment/i })).toBeInTheDocument();
  });
});
