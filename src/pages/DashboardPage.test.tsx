import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardPage } from './DashboardPage';

const mocks = vi.hoisted(() => ({
  lastDetailKey: null as string | null,
  metricsQuery: {
    data: null as unknown,
    isLoading: false,
    isError: false,
    error: null as Error | null,
    refetch: vi.fn(),
  },
  detailQuery: {
    data: undefined as unknown,
    isLoading: false,
    isError: false,
    error: null as Error | null,
    refetch: vi.fn(),
  },
}));

vi.mock('../features/shop/shopContext', () => ({
  useShop: () => ({ currentShopId: 'shop-1' }),
}));

vi.mock('../features/orders/orderHooks', () => ({
  useTailorDashboardMetrics: () => mocks.metricsQuery,
  useDashboardDetail: (_shopId: string, detailKey: string | null) => {
    mocks.lastDetailKey = detailKey;
    return mocks.detailQuery;
  },
}));

const metrics = {
  totalOrders: 42,
  newOrdersToday: 3,
  pendingOrders: 14,
  readyNotDelivered: 4,
  duePaymentOrders: 2,
  overdueOrders: 1,
  todayDelivery: 5,
  upcomingDelivery: 7,
  productionActive: 9,
  completedThisMonth: 8,
  totalDueAmount: 800,
  monthlySalesAmount: 12000,
  customerCount: 20,
};

beforeEach(() => {
  mocks.lastDetailKey = null;
  mocks.metricsQuery.data = metrics;
  mocks.metricsQuery.isLoading = false;
  mocks.metricsQuery.isError = false;
  mocks.metricsQuery.error = null;
  mocks.metricsQuery.refetch.mockReset();
  mocks.detailQuery.data = undefined;
  mocks.detailQuery.isLoading = false;
  mocks.detailQuery.isError = false;
  mocks.detailQuery.error = null;
  mocks.detailQuery.refetch.mockReset();
});

describe('DashboardPage', () => {
  it('shows eight count cards and no order list by default', () => {
    mocks.detailQuery.data = {
      kind: 'orders',
      items: [{ id: 'order-1', order_number: 'ORD-001', dueAmount: 500, delivery_date: '2026-08-16', customer: { name: 'Nila', phone: '01710000000' } }],
    };

    render(<DashboardPage />, { wrapper: MemoryRouter });

    const summary = screen.getByRole('region', { name: 'Dashboard summary metrics' });
    expect(within(summary).getAllByRole('button')).toHaveLength(7);
    expect(within(summary).getByRole('link', { name: /Total Customers/i })).toHaveAttribute('href', '/customers');
    expect(within(summary).getByText('New Orders')).toBeInTheDocument();
    expect(within(summary).getByText('Today Delivery')).toBeInTheDocument();
    expect(within(summary).getByText('Ready Product')).toBeInTheDocument();
    expect(within(summary).getByText('Production Due')).toBeInTheDocument();
    expect(within(summary).getByText('Monthly Sales')).toBeInTheDocument();
    expect(within(summary).getByText('Total Orders')).toBeInTheDocument();
    expect(screen.getByTestId('dashboard-welcome-panel')).toBeInTheDocument();
    expect(screen.queryByText('ORD-001')).not.toBeInTheDocument();
    expect(mocks.lastDetailKey).toBeNull();
  });

  it('loads and highlights only the related list after a card click', async () => {
    const user = userEvent.setup();
    mocks.detailQuery.data = {
      kind: 'orders',
      items: [{
        id: 'order-due',
        order_number: 'ORD-DUE-1',
        dueAmount: 500,
        delivery_date: '2026-08-18',
        customer: { name: 'Nila', phone: '01710000000' },
      }],
    };

    render(<DashboardPage />, { wrapper: MemoryRouter });

    const summary = screen.getByRole('region', { name: 'Dashboard summary metrics' });
    const dueCard = within(summary).getByRole('button', { name: /Due Payments/i });
    await user.click(dueCard);

    expect(dueCard).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Due Payments' })).toBeInTheDocument();
    expect(screen.getByText('ORD-DUE-1')).toBeInTheDocument();
    expect(mocks.lastDetailKey).toBe('due-payments');
    expect(screen.queryByTestId('dashboard-welcome-panel')).not.toBeInTheDocument();
  });

  it('shows a friendly metrics error with retry and hides the raw RPC message', async () => {
    const user = userEvent.setup();
    mocks.metricsQuery.data = null;
    mocks.metricsQuery.isError = true;
    mocks.metricsQuery.error = new Error('Could not find public.get_tailor_dashboard_metrics(target_shop_id) in the schema cache');

    render(<DashboardPage />, { wrapper: MemoryRouter });

    expect(screen.getByText('Could not load dashboard metrics')).toBeInTheDocument();
    expect(screen.queryByText(/get_tailor_dashboard_metrics/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry metrics/i }));
    expect(mocks.metricsQuery.refetch).toHaveBeenCalledTimes(1);
  });
});
