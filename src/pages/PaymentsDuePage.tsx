import { AlertTriangle, Banknote, FileText, Printer, Search, WalletCards } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';
import { Loading } from '../components/ui/Loading';
import { useDueOrders, usePaymentsPageSummary } from '../features/orders/orderHooks';
import type { OrderListItem } from '../features/orders/orderService';
import { useShop } from '../features/shop/shopContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { canRecordPayments } from '../utils/authorization';
import { formatCurrency, formatDate } from '../utils/format';

export function PaymentsDuePage() {
  const { currentRole, currentShopId } = useShop();
  const canTakePayment = canRecordPayments(currentRole);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const dueQuery = useDueOrders(currentShopId, debouncedSearch);
  const summaryQuery = usePaymentsPageSummary(currentShopId);
  const orders = dueQuery.data ?? [];
  const visibleDue = orders.reduce((sum, order) => sum + Math.max(order.dueAmount, 0), 0);
  const summary = summaryQuery.data;

  return (
    <div className="space-y-3">
      <header className="software-page-header">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-200 bg-brand-50 text-brand-700">
          <Banknote aria-hidden="true" className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-[var(--section-heading)]">Payments & Customer Invoices</h1>
          <p className="mt-0.5 text-xs text-slate-600">Review customer balances, record append-only payments, and print a branded A4 invoice.</p>
        </div>
      </header>

      <section className="grid gap-2 sm:grid-cols-3" aria-label="Payment summary">
        <SummaryCard label="Total Due Amount" value={formatCurrency(summary?.totalDueAmount ?? visibleDue)} />
        <SummaryCard label="Paid Today" value={formatCurrency(summary?.paidTodayAmount ?? 0)} />
        <SummaryCard label="Unpaid Orders" value={String(summary?.unpaidOrderCount ?? orders.length)} />
      </section>
      {summaryQuery.isError ? <p className="text-xs text-amber-800">Live payment totals are temporarily unavailable; the visible due list remains available.</p> : null}

      <section className="software-panel p-3">
        <label className="relative block">
          <span className="sr-only">Search payments</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search token, customer, mobile, order no" className="w-full border border-slate-300 pl-8 pr-3 text-sm" />
        </label>
      </section>

      {dueQuery.isLoading ? <Loading label="Loading customer balances" /> : null}
      {dueQuery.isError ? <EmptyState icon={AlertTriangle} title="Could not load customer balances" message="Refresh and try again." /> : null}
      {!dueQuery.isLoading && !dueQuery.isError && orders.length === 0 ? <EmptyState icon={WalletCards} title="No due payments found" message="Unpaid and partially paid orders will appear here." /> : null}

      {orders.length > 0 ? (
        <section className="software-panel" aria-label="Customer due list">
          <h2 className="software-panel-title">Customer-wise due list · {orders.length} order(s)</h2>
          <div className="overflow-x-auto">
            <table className="min-w-[1300px] w-full border-collapse text-xs">
              <thead>
                <tr className="text-left uppercase tracking-wide text-slate-600">
                  <th className="border-b border-r border-slate-300 px-2 py-2">Order No / Token</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Customer</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Mobile</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Garment</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2 text-right">Total</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2 text-right">Advance</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2 text-right">Paid</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2 text-right">Due</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Delivery Date</th>
                  <th className="border-b border-r border-slate-300 px-2 py-2">Payment Status</th>
                  <th className="border-b border-slate-300 px-2 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>{orders.map((order) => <PaymentRow key={order.id} order={order} canTakePayment={canTakePayment} />)}</tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return <div className="software-panel border-l-4 border-l-brand-700 p-3"><p className="text-[0.68rem] font-bold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-xl font-bold text-slate-950">{value}</p></div>;
}

function PaymentRow({ order, canTakePayment }: { order: OrderListItem; canTakePayment: boolean }) {
  return (
    <tr className="border-b border-slate-200 align-top hover:bg-slate-50">
      <td className="border-r border-slate-200 px-2 py-2 font-bold text-brand-800"><Link to={`/orders/${order.id}`} className="hover:underline">{order.order_number}</Link></td>
      <td className="border-r border-slate-200 px-2 py-2 font-semibold text-slate-900">{order.customer?.name ?? 'Unknown customer'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-700">{order.customer?.phone ?? 'Not set'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-slate-700">{order.garmentNames.join(', ') || 'No garment'}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-right font-semibold">{formatCurrency(order.total_amount)}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-right">{formatCurrency(order.advancePaid)}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-right">{formatCurrency(order.totalPaid)}</td>
      <td className="border-r border-slate-200 px-2 py-2 text-right font-bold text-amber-800">{formatCurrency(order.dueAmount)}</td>
      <td className="border-r border-slate-200 px-2 py-2">{formatDate(order.delivery_date)}</td>
      <td className="border-r border-slate-200 px-2 py-2"><span className="inline-flex bg-amber-100 px-2 py-1 font-bold capitalize text-amber-800">{order.paymentState}</span></td>
      <td className="px-2 py-2">
        <div className="flex min-w-max justify-end gap-1.5">
          <Link to={`/orders/${order.id}/invoice`} className="inline-flex min-h-8 items-center gap-1 border border-slate-300 px-2 font-semibold text-slate-700 hover:bg-slate-100"><FileText aria-hidden="true" className="h-3.5 w-3.5" />View Invoice</Link>
          <Link to={`/orders/${order.id}/invoice?autoprint=1`} className="inline-flex min-h-8 items-center gap-1 border border-slate-300 px-2 font-semibold text-slate-700 hover:bg-slate-100"><Printer aria-hidden="true" className="h-3.5 w-3.5" />Print Invoice</Link>
          {canTakePayment ? <Link to={`/orders/${order.id}/payment`} className="inline-flex min-h-8 items-center gap-1 bg-brand-700 px-2 font-semibold text-white hover:bg-brand-800"><Banknote aria-hidden="true" className="h-3.5 w-3.5" />Record Payment</Link> : null}
        </div>
      </td>
    </tr>
  );
}