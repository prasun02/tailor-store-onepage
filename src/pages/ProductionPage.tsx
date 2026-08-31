import { AlertTriangle, CheckCircle2, Search, Shirt } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';
import { Loading } from '../components/ui/Loading';
import { useAuth } from '../features/auth/authContext';
import { useChangeOrderItemStatus, useProductionItems } from '../features/orders/orderHooks';
import { productionStatuses } from '../features/orders/orderSchemas';
import type { ProductionItem } from '../features/orders/orderService';
import { useShop } from '../features/shop/shopContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { ProductionStatus } from '../types/database';
import { hasAnyRole } from '../utils/authorization';
import { formatDate } from '../utils/format';

const visibleStatuses = productionStatuses.filter((status) => status !== 'cancelled');
const moveStatuses = productionStatuses.filter((status) => status !== 'delivered' && status !== 'cancelled' && status !== 'order_received');
const workflowStatuses: ProductionStatus[] = productionStatuses.filter((status) => status !== 'delivered' && status !== 'cancelled');

export function ProductionPage() {
  const { user } = useAuth();
  const { currentRole, currentShopId } = useShop();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProductionStatus | 'all'>('all');
  const debouncedSearch = useDebouncedValue(search, 300);
  const workerOnly = hasAnyRole(currentRole, ['cutter', 'tailor']) && !hasAnyRole(currentRole, ['owner', 'manager', 'staff']);
  const statuses = statusFilter === 'all' ? visibleStatuses : [statusFilter];
  const productionQuery = useProductionItems(currentShopId, {
    statuses,
    assignedTo: workerOnly ? user?.id ?? null : null,
    search: debouncedSearch,
    limit: 200,
  });
  const changeStatus = useChangeOrderItemStatus(currentShopId ?? '');
  const items = productionQuery.data ?? [];

  async function moveItem(item: ProductionItem, status: ProductionStatus) {
    await changeStatus.mutateAsync({ orderItemId: item.id, status, note: `Moved to ${statusLabel(status)} from Production table` });
  }

  return (
    <div className="space-y-3">
      <header className="software-page-header flex-col sm:flex-row sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-200 bg-brand-50 text-brand-700">
            <Shirt aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-[var(--section-heading)]">Production</h1>
            <p className="mt-0.5 text-xs text-slate-600">Row-based production desk for assignments, deadlines, and item status updates.</p>
          </div>
        </div>
        <span className="border border-brand-200 bg-brand-50 px-2 py-1 text-xs font-bold text-brand-800">Table View</span>
      </header>

      <section className="software-panel p-3">
        <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_15rem]">
          <label className="relative block">
            <span className="sr-only">Search production</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search token, customer ID/mobile, name, garment" className="w-full border border-slate-300 pl-8 pr-3 text-sm" />
          </label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as ProductionStatus | 'all')} className="border border-slate-300 px-2 text-sm" aria-label="Production status filter">
            <option value="all">All production statuses</option>
            {visibleStatuses.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
          </select>
        </div>
        {workerOnly ? <p className="mt-2 text-xs text-slate-600">Showing only items assigned to your cutter/tailor account.</p> : null}
      </section>

      {productionQuery.isLoading ? <Loading label="Loading production table" /> : null}
      {productionQuery.isError ? <EmptyState icon={AlertTriangle} title="Could not load production" message="Refresh and try again." /> : null}
      {changeStatus.error ? <p className="border border-red-200 bg-red-50 p-2 text-sm font-medium text-red-800" role="alert">{changeStatus.error.message}</p> : null}
      {!productionQuery.isLoading && !productionQuery.isError && items.length === 0 ? <EmptyState icon={Shirt} title="No production items found" message="Confirmed garment items will appear here." /> : null}

      {items.length > 0 ? (
        <section className="software-panel" data-production-view="table" aria-label="Production table view">
          <h2 className="software-panel-title">Production items · {items.length}</h2>
          <div className="overflow-x-auto">
            <table className="min-w-[1320px] w-full border-collapse text-xs">
              <thead>
                <tr className="text-left uppercase tracking-wide text-slate-600">
                  <th className="border-b border-r border-slate-300 px-2 py-2">Order No / Token</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Customer</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Mobile</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Garment</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2 text-center">Qty</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Worker</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Delivery Date</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Current Status</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Priority</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Due / Overdue</th>
                  <th className="border-b border-slate-300 px-2 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => <ProductionRow key={item.id} item={item} isUpdating={changeStatus.isPending} onMove={moveItem} />)}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ProductionRow({ item, isUpdating, onMove }: { item: ProductionItem; isUpdating: boolean; onMove: (item: ProductionItem, status: ProductionStatus) => Promise<void> }) {
  const [targetStatus, setTargetStatus] = useState<ProductionStatus>(() => nextStatus(item.production_status));
  const canMove = item.production_status !== 'ready' && item.production_status !== 'delivered';

  return (
    <tr className={item.isOverdue ? 'border-b border-red-200 bg-red-50 align-top' : 'border-b border-slate-200 align-top hover:bg-slate-50'}>
      <td className="border-r border-slate-200 px-2 py-2 font-bold text-brand-800">{item.order?.order_number ?? 'Order'}</td>
      <td className="border-r border-slate-200 px-2 py-2 font-semibold text-slate-900">{item.customer?.name ?? 'Unknown customer'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-700">{item.customer?.phone ?? 'Not set'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-800">{item.garment_name_snapshot}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-center font-semibold">{item.quantity}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-700">{item.assigned_to ? `Assigned #${item.assigned_to.slice(0, 8)}` : 'Unassigned'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-700">{formatDate(item.dueDate)}</td>
      <td className="border-r border-slate-200 px-2 py-2"><span className="inline-flex bg-slate-200 px-2 py-1 font-bold text-slate-800">{statusLabel(item.production_status)}</span></td>
      <td className="border-r border-slate-200 px-2 py-2"><span className={priorityClass(item.order?.priority)}>{statusLabel(item.order?.priority ?? 'normal')}</span></td>
      <td className="border-r border-slate-200 px-2 py-2">{dueBadge(item)}</td>
      <td className="px-2 py-2">
        <div className="flex min-w-max justify-end gap-1.5">
          {canMove ? (
            <>
              <select value={targetStatus} onChange={(event) => setTargetStatus(event.target.value as ProductionStatus)} aria-label={`Move ${item.order?.order_number ?? 'item'} to status`} className="min-h-8 border border-slate-300 px-1.5 text-xs">
                {moveStatuses.filter((status) => status !== item.production_status).map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
              </select>
              <button type="button" disabled={isUpdating} onClick={() => void onMove(item, targetStatus)} className="inline-flex min-h-8 items-center border border-brand-700 bg-brand-700 px-2 font-semibold text-white hover:bg-brand-800 disabled:opacity-50">Move to {statusLabel(targetStatus)}</button>
              {targetStatus !== 'ready' ? <button type="button" disabled={isUpdating} onClick={() => void onMove(item, 'ready')} className="inline-flex min-h-8 items-center gap-1 border border-emerald-700 px-2 font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50"><CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />Mark Ready</button> : null}
            </>
          ) : null}
          <Link to={`/orders/${item.order_id}`} className="inline-flex min-h-8 items-center border border-slate-300 px-2 font-semibold text-slate-700 hover:bg-slate-100">View Details</Link>
        </div>
      </td>
    </tr>
  );
}

function nextStatus(currentStatus: ProductionStatus): ProductionStatus {
  const currentIndex = workflowStatuses.indexOf(currentStatus);
  const candidate = currentIndex >= 0 ? workflowStatuses[currentIndex + 1] : undefined;
  return candidate && candidate !== 'order_received' ? candidate : 'measurement_confirmed';
}

function dueBadge(item: ProductionItem) {
  if (item.production_status === 'delivered') return <span className="font-bold text-emerald-700">Completed</span>;
  if (item.isOverdue) return <span className="bg-red-100 px-2 py-1 font-bold text-red-800">Overdue</span>;
  return <span className="bg-slate-100 px-2 py-1 font-semibold text-slate-700">Due {formatDate(item.dueDate)}</span>;
}

function priorityClass(priority: string | undefined): string {
  if (priority === 'urgent' || priority === 'high') return 'inline-flex bg-red-100 px-2 py-1 font-bold text-red-800';
  if (priority === 'low') return 'inline-flex bg-slate-100 px-2 py-1 font-semibold text-slate-600';
  return 'inline-flex bg-amber-100 px-2 py-1 font-semibold text-amber-800';
}

function statusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}
