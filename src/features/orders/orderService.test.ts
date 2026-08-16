import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getTailorDashboardMetrics } from './orderService';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
}));

vi.mock('../../services/supabaseClient', () => ({
  getSupabaseClient: () => ({
    rpc: mocks.rpc,
  }),
}));

beforeEach(() => {
  mocks.rpc.mockReset();
});

describe('getTailorDashboardMetrics', () => {
  it('calls the shop-scoped RPC and maps frontend keys plus compatibility aliases', async () => {
    mocks.rpc.mockResolvedValue({
      data: {
        total_orders: 42,
        new_orders_today: 2,
        pending_orders: 10,
        ready_not_delivered: 5,
        due_payment_orders: 6,
        overdue_orders: 1,
        today_delivery: 3,
        upcoming_delivery: 4,
        production_active: 12,
        completed_this_month: 9,
        total_due_amount: '900',
        monthly_sales_amount: '12000',
        customer_count: 20,
      },
      error: null,
    });

    await expect(getTailorDashboardMetrics('shop-1')).resolves.toEqual({
      totalOrders: 42,
      newOrdersToday: 2,
      pendingOrders: 10,
      readyNotDelivered: 5,
      duePaymentOrders: 6,
      overdueOrders: 1,
      todayDelivery: 3,
      upcomingDelivery: 4,
      productionActive: 12,
      completedThisMonth: 9,
      totalDueAmount: 900,
      monthlySalesAmount: 12000,
      customerCount: 20,
    });
    expect(mocks.rpc).toHaveBeenCalledWith('get_tailor_dashboard_metrics', { target_shop_id: 'shop-1' });
  });

  it('surfaces dashboard RPC errors instead of hiding them', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'Function missing' } });

    await expect(getTailorDashboardMetrics('shop-1')).rejects.toThrow('Function missing');
  });
});
