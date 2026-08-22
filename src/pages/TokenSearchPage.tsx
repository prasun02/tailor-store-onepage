import { AlertTriangle, Banknote, CheckCircle2, PackageCheck, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';
import { Loading } from '../components/ui/Loading';
import { useConfirmOrderDelivery, useProductionItems } from '../features/orders/orderHooks';
import type { ProductionItem } from '../features/orders/orderService';
import { productionStatuses } from '../features/orders/orderSchemas';
import { useShop } from '../features/shop/shopContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { ProductionStatus } from '../types/database';
import { canRecordPayments } from '../utils/authorization';
import { formatCurrency, formatDate } from '../utils/format';

const readyProductStatuses = productionStatuses.filter((status) => status !== 'cancelled');

export function TokenSearchPage() {
  const [searchParams] = useSearchParams();
  const { currentRole, currentShopId } = useShop();
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<ProductionStatus | 'all'>('ready');
  const debouncedSearch = useDebouncedValue(search, 300);
  const statuses = statusFilter === 'all' ? readyProductStatuses : [statusFilter];
  const itemsQuery = useProductionItems(currentShopId, { statuses, search: debouncedSearch, limit: 200 });
  const confirmDelivery = useConfirmOrderDelivery(currentShopId ?? '');
  const canTakePayment = canRecordPayments(currentRole);
  const items = itemsQuery.data ?? [];

  async function deliver(item: ProductionItem) {
    const confirmed = window.confirm(`Deliver ${item.garment_name_snapshot} for ${item.customer?.name ?? 'this customer'}?`);
    if (!confirmed) return;
    await confirmDelivery.mutateAsync({ orderItemId: item.id, note: 'Delivered from Ready Product desk' });
  }

  return (
    <div className="space-y-3">
      <header className="software-page-header">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-200 bg-brand-50 text-brand-700">
          <PackageCheck aria-hidden="true" className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-[var(--section-heading)]">Ready Product</h1>
          <p className="mt-0.5 text-xs text-slate-600">Find a token, customer, or mobile number, confirm payment, and deliver ready garments.</p>
        </div>
      </header>

      <section className="software-panel p-3">
        <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_14rem]">
          <label className="relative block">
            <span className="sr-only">Search ready products</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search token, customer, mobile, order no"
              className="w-full border border-slate-300 pl-8 pr-3 text-sm"
            />
          </label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as ProductionStatus | 'all')} aria-label="Ready product status filter" className="border border-slate-300 px-2 text-sm capitalize">
            <option value="all">All delivery statuses</option>
            {readyProductStatuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
          </select>
        </div>
      </section>

      {itemsQuery.isLoading ? <Loading label="Loading ready products" /> : null}
      {itemsQuery.isError ? <EmptyState icon={AlertTriangle} title="Could not load ready products" message="Refresh and try the search again." /> : null}
      {confirmDelivery.error ? <p className="border border-red-200 bg-red-50 p-2 text-sm font-medium text-red-800" role="alert">{confirmDelivery.error.message}</p> : null}
      {!itemsQuery.isLoading && !itemsQuery.isError && items.length === 0 ? (
        <EmptyState icon={PackageCheck} title="No matching products" message="Try another token, customer, mobile, or delivery status." />
      ) : null}

      {items.length > 0 ? (
        <section className="software-panel" aria-label="Ready product list">
          <h2 className="software-panel-title">Product delivery list · {items.length} item(s)</h2>
          <div className="overflow-x-auto">
            <table className="min-w-[1050px] w-full border-collapse text-xs">
              <thead>
                <tr className="text-left uppercase tracking-wide text-slate-600">
                  <th className="border-b border-r border-slate-300 px-2 py-2">Token / Order</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Customer</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Mobile</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Garment</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Delivery Date</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Production Status</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2 text-right">Payment Due</th>
                  <th className="border-b border-slate-300 px-2 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <ReadyProductRow key={item.id} item={item} canTakePayment={canTakePayment} isUpdating={confirmDelivery.isPending} onDeliver={deliver} />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ReadyProductRow({ item, canTakePayment, isUpdating, onDeliver }: { item: ProductionItem; canTakePayment: boolean; isUpdating: boolean; onDeliver: (item: ProductionItem) => Promise<void> }) {
  const hasDue = item.financial.dueAmount > 0;
  const isReady = item.production_status === 'ready';
  const isDelivered = item.production_status === 'delivered';

  return (
    <tr className="border-b border-slate-200 align-top hover:bg-slate-50">
      <td className="border-r border-slate-200 px-2 py-2 font-bold text-brand-800">{item.order?.order_number ?? 'Order'}</td>
      <td className="border-r border-slate-200 px-2 py-2 font-semibold text-slate-900">{item.customer?.name ?? 'Unknown customer'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-700">{item.customer?.phone ?? 'Not set'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-800">{item.garment_name_snapshot} × {item.quantity}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-700">{formatDate(item.dueDate)}</td>
      <td className="border-r border-slate-200 px-2 py-2">
        <span className={isReady ? 'inline-flex bg-emerald-100 px-2 py-1 font-bold text-emerald-800' : isDelivered ? 'inline-flex bg-slate-200 px-2 py-1 font-bold text-slate-700' : 'inline-flex bg-amber-100 px-2 py-1 font-bold text-amber-800'}>{statusLabel(item.production_status)}</span>
      </td>
      <td className="border-r border-slate-200 px-2 py-2 text-right">
        {hasDue ? <span className="font-bold text-amber-800">Due {formatCurrency(item.financial.dueAmount)}</span> : <span className="font-bold text-emerald-700">Paid</span>}
      </td>
      <td className="px-2 py-2">
        <div className="flex min-w-max justify-end gap-1.5">
          <Link to={`/orders/${item.order_id}`} className="inline-flex min-h-8 items-center border border-slate-300 px-2 font-semibold text-slate-700 hover:bg-slate-100">View</Link>
          {hasDue && canTakePayment ? <Link to={`/orders/${item.order_id}/payment`} className="inline-flex min-h-8 items-center gap-1 bg-amber-700 px-2 font-semibold text-white hover:bg-amber-800"><Banknote aria-hidden="true" className="h-3.5 w-3.5" />Pay</Link> : null}
          {isReady && !hasDue ? <button type="button" disabled={isUpdating} onClick={() => void onDeliver(item)} className="inline-flex min-h-8 items-center gap-1 bg-brand-700 px-2 font-semibold text-white hover:bg-brand-800 disabled:opacity-50"><CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />Deliver</button> : null}
          {isReady && hasDue && !canTakePayment ? <span className="inline-flex min-h-8 items-center px-2 font-semibold text-amber-800">Payment required</span> : null}
          {isDelivered ? <span className="inline-flex min-h-8 items-center gap-1 px-2 font-semibold text-emerald-700"><CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />Delivered</span> : null}
        </div>
      </td>
    </tr>
  );
}

function statusLabel(status: ProductionStatus): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}