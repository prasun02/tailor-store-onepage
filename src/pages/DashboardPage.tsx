import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CircleDollarSign,
  ClipboardList,
  PackageCheck,
  RefreshCw,
  Sparkles,
  TrendingUp,
  UserRound,
  WalletCards,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { appBrand } from '../app/brand';
import { Loading } from '../components/ui/Loading';
import { useDashboardDetail, useTailorDashboardMetrics } from '../features/orders/orderHooks';
import type { DashboardDetailKey, DashboardDetailResult, DashboardMetrics, OrderListItem, ProductionItem } from '../features/orders/orderService';
import { useShop } from '../features/shop/shopContext';
import { cn } from '../utils/cn';
import { formatCurrency, formatDate } from '../utils/format';

type DashboardCardKey = DashboardDetailKey | 'customers' | 'monthly-sales';
type CardTone = 'brand' | 'blue' | 'green' | 'red' | 'amber' | 'slate';
type DashboardCard = {
  key: DashboardCardKey;
  title: string;
  value: string | number;
  caption: string;
  icon: LucideIcon;
  tone: CardTone;
  to?: string;
};

const detailKeyByCard: Partial<Record<DashboardCardKey, DashboardDetailKey>> = {
  'total-orders': 'total-orders',
  'new-orders': 'new-orders',
  'today-delivery': 'today-delivery',
  'ready-not-delivered': 'ready-not-delivered',
  'due-payments': 'due-payments',
  'production-active': 'production-active',
};


export function DashboardPage() {
  const { currentShopId } = useShop();
  const [selectedCard, setSelectedCard] = useState<DashboardCardKey | null>(null);
  const selectedDetailKey = selectedCard ? detailKeyByCard[selectedCard] ?? null : null;
  const metricsQuery = useTailorDashboardMetrics(currentShopId);
  const detailQuery = useDashboardDetail(currentShopId, selectedDetailKey);
  const metrics = metricsQuery.data;
  const cards: DashboardCard[] = metrics ? [
    { key: 'new-orders', title: 'New Orders', value: metrics.newOrdersToday, caption: 'Created today', icon: Sparkles, tone: 'brand' },
    { key: 'today-delivery', title: 'Today Delivery', value: metrics.todayDelivery, caption: metrics.upcomingDelivery + ' upcoming in 7 days', icon: CalendarClock, tone: 'blue' },
    { key: 'ready-not-delivered', title: 'Ready Product', value: metrics.readyNotDelivered, caption: 'Awaiting handover', icon: PackageCheck, tone: 'green' },
    { key: 'production-active', title: 'Production Due', value: metrics.productionActive, caption: metrics.overdueOrders + ' overdue', icon: Activity, tone: metrics.overdueOrders > 0 ? 'red' : 'slate' },
    { key: 'due-payments', title: 'Due Payments', value: metrics.duePaymentOrders, caption: formatCurrency(metrics.totalDueAmount), icon: WalletCards, tone: 'amber' },
    { key: 'monthly-sales', title: 'Monthly Sales', value: formatCurrency(metrics.monthlySalesAmount), caption: metrics.completedThisMonth + ' completed orders', icon: TrendingUp, tone: 'green' },
    { key: 'customers', title: 'Total Customers', value: metrics.customerCount, caption: 'Active customer records', icon: UserRound, tone: 'blue', to: '/customers' },
    { key: 'total-orders', title: 'Total Orders', value: metrics.totalOrders, caption: metrics.pendingOrders + ' pending orders', icon: ClipboardList, tone: 'slate' },
  ] : [];

  return (
    <div className="space-y-4">
      <header className="software-page-header flex-col sm:flex-row sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-200 bg-brand-50 text-brand-700">
            <CalendarClock aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-[var(--section-heading)]">{appBrand.name} Dashboard</h1>
            <p className="mt-0.5 text-xs text-slate-600">A quick view of orders, deliveries, production, customers, and balances.</p>
          </div>
        </div>
        <Link to="/orders/new" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">
          <Sparkles aria-hidden="true" className="h-4 w-4" />
          New Design Order
        </Link>
      </header>

      {metricsQuery.isLoading ? <Loading label="Loading shop metrics" /> : null}
      {metricsQuery.isError ? (
        <section className="border border-red-200 bg-[var(--error-bg)] p-3" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-red-950">Could not load dashboard metrics</h2>
              <p className="mt-1 text-sm text-red-800">The summary is temporarily unavailable. Apply migration 0015_create_tailor_dashboard_metrics_rpc.sql, then retry.</p>
              <button type="button" onClick={() => void metricsQuery.refetch()} className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-md border border-red-300 bg-white px-3 text-sm font-semibold text-red-800 hover:bg-red-100">
                <RefreshCw aria-hidden="true" className="h-4 w-4" />
                Retry metrics
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {metrics ? (
        <section aria-label="Dashboard summary metrics" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <MetricCard
              key={card.key}
              card={card}
              selected={selectedCard === card.key}
              onSelect={() => setSelectedCard((current) => current === card.key ? null : card.key)}
            />
          ))}
        </section>
      ) : null}

      {metrics ? (
        <DashboardDetailPanel
          selectedCard={selectedCard}
          selectedTitle={cards.find((card) => card.key === selectedCard)?.title ?? ''}
          metrics={metrics}
          detail={detailQuery.data}
          isLoading={detailQuery.isLoading}
          isError={detailQuery.isError}
          onRetry={() => void detailQuery.refetch()}
        />
      ) : null}
    </div>
  );
}

function MetricCard({ card, selected, onSelect }: { card: DashboardCard; selected: boolean; onSelect: () => void }) {
  const Icon = card.icon;
  const tones: Record<CardTone, string> = {
    brand: 'bg-brand-50 text-brand-800',
    blue: 'bg-slate-100 text-brand-800',
    green: 'bg-slate-100 text-brand-800',
    red: 'bg-[var(--error-bg)] text-red-800',
    amber: 'bg-[var(--warning-bg)] text-amber-900',
    slate: 'bg-slate-100 text-brand-800',
  };

  const content = (
    <>
      <span className={cn('flex h-7 w-7 items-center justify-center border border-current/10', tones[card.tone])}>
        <Icon aria-hidden="true" className="h-5 w-5" />
      </span>
      <span className="mt-2 block text-[0.68rem] font-semibold uppercase tracking-wide text-slate-500">{card.title}</span>
      <span className="mt-0.5 block text-xl font-bold text-slate-950">{card.value}</span>
      <span className="mt-0.5 block text-xs font-medium text-slate-600">{card.caption}</span>
    </>
  );
  const className = cn(
    'block min-h-24 border bg-white p-3 text-left transition hover:border-brand-500 hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-brand-500',
    selected ? 'border-brand-700 border-l-4 bg-brand-50' : 'border-[var(--panel-border)]',
  );

  if (card.to) {
    return <Link to={card.to} className={className}>{content}</Link>;
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={className}
    >
      {content}
    </button>
  );
}

function DashboardDetailPanel({
  selectedCard,
  selectedTitle,
  metrics,
  detail,
  isLoading,
  isError,
  onRetry,
}: {
  selectedCard: DashboardCardKey | null;
  selectedTitle: string;
  metrics: DashboardMetrics;
  detail?: DashboardDetailResult;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  if (!selectedCard) {
    return (
      <section className="software-panel border-l-4 border-l-brand-700 bg-brand-50 p-3" data-testid="dashboard-welcome-panel">
        <h2 className="font-semibold text-brand-950">Select a summary card to inspect its details</h2>
        <p className="mt-1 text-sm text-brand-900">{metrics.totalOrders} total orders, {metrics.pendingOrders} pending, and {metrics.upcomingDelivery} deliveries coming up in the next seven days.</p>
      </section>
    );
  }

  if (selectedCard === 'customers') {
    return (
      <SummaryDetail title={selectedTitle} icon={UserRound}>
        <p className="text-sm text-slate-700">{metrics.customerCount} active customer records are available for this shop.</p>
        <Link to="/customers" className="mt-3 inline-flex min-h-9 items-center rounded-md bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">Open customers</Link>
      </SummaryDetail>
    );
  }

  if (selectedCard === 'monthly-sales') {
    return (
      <SummaryDetail title={selectedTitle} icon={CircleDollarSign}>
        <p className="text-2xl font-bold text-slate-950">{formatCurrency(metrics.monthlySalesAmount)}</p>
        <p className="mt-1 text-sm text-slate-700">{metrics.completedThisMonth} orders completed this month.</p>
        <Link to="/reports" className="mt-3 inline-flex min-h-9 items-center rounded-md bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800">Open reports</Link>
      </SummaryDetail>
    );
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Selected dashboard detail</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">{selectedTitle}</h2>
        </div>
        <span className="text-xs font-medium text-slate-500">Up to 12 results</span>
      </div>
      {isLoading ? <div className="mt-4"><Loading label={'Loading ' + selectedTitle.toLowerCase()} /></div> : null}
      {isError ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3">
          <p className="text-sm font-medium text-red-800">Could not load this dashboard list.</p>
          <button type="button" onClick={onRetry} className="mt-2 inline-flex min-h-9 items-center gap-2 rounded-md border border-red-300 bg-white px-3 text-sm font-semibold text-red-800">
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            Retry list
          </button>
        </div>
      ) : null}
      {!isLoading && !isError && detail?.kind === 'orders' ? <OrderList orders={detail.items} empty={'No ' + selectedTitle.toLowerCase() + ' found.'} /> : null}
      {!isLoading && !isError && detail?.kind === 'production' ? <ProductionList items={detail.items} empty={'No ' + selectedTitle.toLowerCase() + ' found.'} /> : null}
    </section>
  );
}

function SummaryDetail({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Icon aria-hidden="true" className="h-5 w-5 text-brand-700" />
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function OrderList({ orders, empty }: { orders: OrderListItem[]; empty: string }) {
  return (
    <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
      {orders.length === 0 ? <p className="py-6 text-sm text-slate-500">{empty}</p> : null}
      {orders.map((order) => (
        <Link key={order.id} to={'/orders/' + order.id} className="grid gap-2 py-3 text-sm hover:bg-slate-50 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="font-semibold text-slate-950">{order.order_number}</p>
            <p className="mt-0.5 text-slate-600">{order.customer?.name ?? 'Unknown'}{order.customer?.phone ? ' - ' + order.customer.phone : ''}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-semibold text-slate-950">{formatDate(order.delivery_date)}</p>
            {order.dueAmount > 0 ? <p className="mt-0.5 text-xs font-semibold text-amber-700">Due {formatCurrency(order.dueAmount)}</p> : null}
          </div>
        </Link>
      ))}
    </div>
  );
}

function ProductionList({ items, empty }: { items: ProductionItem[]; empty: string }) {
  return (
    <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
      {items.length === 0 ? <p className="py-6 text-sm text-slate-500">{empty}</p> : null}
      {items.map((item) => (
        <Link key={item.id} to={'/orders/' + item.order_id} className="grid gap-2 py-3 text-sm hover:bg-slate-50 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="font-semibold text-slate-950">{item.order?.order_number ?? 'Order'} - {item.garment_name_snapshot}</p>
            <p className="mt-0.5 text-slate-600">{item.customer?.name ?? 'Unknown'}{item.customer?.phone ? ' - ' + item.customer.phone : ''}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-semibold capitalize text-slate-950">{item.production_status.replace(/_/g, ' ')}</p>
            <p className="mt-0.5 text-xs text-slate-600">{formatDate(item.dueDate)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
