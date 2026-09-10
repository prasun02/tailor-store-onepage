import { endOfMonth, endOfWeek, endOfYear, format, startOfMonth, startOfWeek, startOfYear } from 'date-fns';
import { AlertTriangle, BarChart3, Download, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '../components/ui/EmptyState';
import { Loading } from '../components/ui/Loading';
import { useOrders, useProductionItems } from '../features/orders/orderHooks';
import type { OrderListItem, ProductionItem } from '../features/orders/orderService';
import { downloadCsv, type CsvValue } from '../features/reports/csvExport';
import { useShop } from '../features/shop/shopContext';
import type { ProductionStatus } from '../types/database';
import { formatCurrency, formatDate } from '../utils/format';

type ReportKey = 'due' | 'financial' | 'production-due' | 'ready' | 'orders' | 'delivery';
type PeriodKey = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
type ReportColumn = { key: string; label: string; align?: 'right' | 'left' };
type ReportRow = Record<string, string | number>;

const reportOptions: Array<{ key: ReportKey; label: string; description: string }> = [
  { key: 'due', label: 'Total Due Customer Wise', description: 'Outstanding balance grouped by customer ID/mobile.' },
  { key: 'financial', label: 'Total Financial Report', description: 'Sales, receipts, discounts, and outstanding amounts.' },
  { key: 'production-due', label: 'Production Due List', description: 'Not-ready work grouped by status, worker, and deadline.' },
  { key: 'ready', label: 'Ready Production Report', description: 'Ready garments awaiting delivery and any due payment.' },
  { key: 'orders', label: 'Total Order List', description: 'All orders in the selected order-date period.' },
  { key: 'delivery', label: 'Delivery Report', description: 'Delivered orders and payment status.' },
];

const productionReportStatuses: ProductionStatus[] = [
  'order_received', 'measurement_confirmed', 'cutting', 'stitching', 'finishing', 'ironing', 'quality_check', 'ready', 'delivered',
];

export function ReportsPage() {
  const { currentShopId } = useShop();
  const today = new Date();
  const [reportKey, setReportKey] = useState<ReportKey>('due');
  const [period, setPeriod] = useState<PeriodKey>('monthly');
  const [customFrom, setCustomFrom] = useState(format(startOfMonth(today), 'yyyy-MM-dd'));
  const [customTo, setCustomTo] = useState(format(today, 'yyyy-MM-dd'));
  const [customerSearch, setCustomerSearch] = useState('');
  const range = reportDateRange(period, customFrom, customTo, today);
  const ordersQuery = useOrders(currentShopId, { orderDateFrom: range.from, orderDateTo: range.to, search: customerSearch, page: 1, pageSize: 200 });
  const productionQuery = useProductionItems(currentShopId, { statuses: productionReportStatuses, limit: 200 });
  const orders = useMemo(() => ordersQuery.data?.orders ?? [], [ordersQuery.data]);
  const productionItems = useMemo(() => {
    const items = productionQuery.data ?? [];
    const term = customerSearch.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => `${item.customer?.phone ?? ''} ${item.customer?.name ?? ''} ${item.order?.order_number ?? ''}`.toLowerCase().includes(term));
  }, [customerSearch, productionQuery.data]);
  const report = useMemo(() => buildReport(reportKey, orders, productionItems, range.from, range.to), [orders, productionItems, range.from, range.to, reportKey]);
  const selectedReport = reportOptions.find((option) => option.key === reportKey) ?? reportOptions[0];
  const totalSales = orders.reduce((sum, order) => sum + Number(order.total_amount), 0);
  const totalReceived = orders.reduce((sum, order) => sum + Number(order.totalPaid), 0);
  const totalDue = orders.reduce((sum, order) => sum + Math.max(Number(order.dueAmount), 0), 0);
  const totalDiscount = orders.reduce((sum, order) => sum + Number(order.discount_amount), 0);

  function exportReport() {
    downloadCsv(
      `faabrico-${reportKey}-${range.from}-to-${range.to}.csv`,
      report.columns.map((column) => column.label),
      report.rows.map((row) => report.columns.map((column) => row[column.key] as CsvValue)),
    );
  }

  return (
    <div className="space-y-3">
      <header className="software-page-header">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-brand-200 bg-brand-50 text-brand-700"><BarChart3 aria-hidden="true" className="h-5 w-5" /></div>
        <div className="min-w-0"><h1 className="text-lg font-semibold text-[var(--section-heading)]">Reports</h1><p className="mt-0.5 text-xs text-slate-600">Shop-scoped financial, production, order, and delivery reporting.</p></div>
      </header>

      <section className="software-panel p-3 no-print" aria-label="Report filters">
        <div className="grid gap-2 lg:grid-cols-[18rem_minmax(0,1fr)_18rem_auto] lg:items-end">
          <label className="text-xs font-semibold text-slate-700">Report
            <select value={reportKey} onChange={(event) => setReportKey(event.target.value as ReportKey)} className="mt-1 block w-full border border-slate-300 px-2 text-sm">
              {reportOptions.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}
            </select>
          </label>
          <div>
            <p className="text-xs font-semibold text-slate-700">Period</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {(['daily', 'weekly', 'monthly', 'yearly', 'custom'] as PeriodKey[]).map((option) => <button key={option} type="button" aria-pressed={period === option} onClick={() => setPeriod(option)} className={period === option ? 'min-h-8 border border-brand-700 bg-brand-700 px-3 text-xs font-semibold capitalize text-white' : 'min-h-8 border border-slate-300 bg-white px-3 text-xs font-semibold capitalize text-slate-700 hover:bg-slate-50'}>{option}</button>)}
            </div>
          </div>
          <label className="text-xs font-semibold text-slate-700">Customer ID / Mobile
            <input value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} placeholder="01XXXXXXXXX or customer name" className="mt-1 block w-full border border-slate-300 px-2 text-sm" />
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={exportReport} disabled={report.rows.length === 0} className="inline-flex min-h-8 items-center gap-1.5 bg-brand-700 px-3 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />Export CSV</button>
            <button type="button" disabled title="Excel export can be added when a spreadsheet package is approved." className="inline-flex min-h-8 items-center border border-slate-300 px-3 text-xs font-semibold text-slate-500 opacity-70">Excel (future)</button>
            <button type="button" onClick={() => window.print()} className="inline-flex min-h-8 items-center gap-1.5 border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100"><Printer aria-hidden="true" className="h-4 w-4" />Print Report</button>
          </div>
        </div>
        {period === 'custom' ? <div className="mt-2 grid gap-2 sm:max-w-md sm:grid-cols-2"><label className="text-xs font-semibold text-slate-700">From<input type="date" value={customFrom} onChange={(event) => setCustomFrom(event.target.value)} className="mt-1 block w-full border border-slate-300 px-2" /></label><label className="text-xs font-semibold text-slate-700">To<input type="date" value={customTo} onChange={(event) => setCustomTo(event.target.value)} className="mt-1 block w-full border border-slate-300 px-2" /></label></div> : null}
      </section>

      {ordersQuery.isLoading || productionQuery.isLoading ? <Loading label="Loading report data" /> : null}
      {ordersQuery.isError || productionQuery.isError ? <EmptyState icon={AlertTriangle} title="Could not load reports" message="Refresh and try the selected date range again." /> : null}

      {!ordersQuery.isLoading && !productionQuery.isLoading && !ordersQuery.isError && !productionQuery.isError ? (
        <div className="space-y-3 report-print-area">
          <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5" aria-label="Report summary totals">
            <Summary label="Orders" value={String(orders.length)} />
            <Summary label="Total Sales" value={formatCurrency(totalSales)} />
            <Summary label="Total Received" value={formatCurrency(totalReceived)} />
            <Summary label="Total Due" value={formatCurrency(totalDue)} />
            <Summary label="Discount" value={formatCurrency(totalDiscount)} />
          </section>

          <section className="software-panel">
            <div className="border-b border-slate-300 bg-[var(--table-header)] px-3 py-2">
              <h2 className="font-bold text-[var(--section-heading)]">{selectedReport.label}</h2>
              <p className="mt-0.5 text-xs text-slate-600">{selectedReport.description} · {formatDate(range.from)} to {formatDate(range.to)} · up to 200 records</p>
            </div>
            {report.rows.length === 0 ? <p className="p-6 text-center text-sm text-slate-600">No records found for this report and date range.</p> : (
              <div className="overflow-x-auto">
                <table className="min-w-[900px] w-full border-collapse text-xs">
                  <thead><tr className="text-left uppercase tracking-wide text-slate-600">{report.columns.map((column) => <th key={column.key} className={`border-b border-r border-slate-300 px-2 py-2 last:border-r-0 ${column.align === 'right' ? 'text-right' : ''}`}>{column.label}</th>)}</tr></thead>
                  <tbody>{report.rows.map((row, index) => <tr key={`${reportKey}-${index}`} className="border-b border-slate-200 hover:bg-slate-50">{report.columns.map((column) => <td key={column.key} className={`border-r border-slate-200 px-2 py-2 last:border-r-0 ${column.align === 'right' ? 'text-right font-semibold' : ''}`}>{row[column.key]}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return <div className="software-panel border-l-4 border-l-brand-700 p-2.5"><p className="text-[0.65rem] font-bold uppercase text-slate-500">{label}</p><p className="mt-1 text-lg font-bold text-slate-950">{value}</p></div>;
}

function buildReport(reportKey: ReportKey, orders: OrderListItem[], productionItems: ProductionItem[], from: string, to: string): { columns: ReportColumn[]; rows: ReportRow[] } {
  if (reportKey === 'due') {
    const customerDue = new Map<string, { customer: string; mobile: string; orders: number; due: number; latestDelivery: string | null }>();
    for (const order of orders.filter((candidate) => candidate.dueAmount > 0)) {
      const mobile = order.customer?.phone ?? 'Not set';
      const key = order.customer?.id ?? mobile;
      const current = customerDue.get(key) ?? { customer: order.customer?.name ?? 'Unknown', mobile, orders: 0, due: 0, latestDelivery: null };
      current.orders += 1;
      current.due += Number(order.dueAmount);
      if (!current.latestDelivery || (order.delivery_date && order.delivery_date > current.latestDelivery)) current.latestDelivery = order.delivery_date;
      customerDue.set(key, current);
    }
    return {
      columns: columns(['Customer', 'Customer ID / Mobile', 'Due Orders', 'Total Due', 'Latest Delivery'], ['Due Orders', 'Total Due']),
      rows: Array.from(customerDue.values()).map((entry) => ({ Customer: entry.customer, 'Customer ID / Mobile': entry.mobile, 'Due Orders': entry.orders, 'Total Due': formatCurrency(entry.due), 'Latest Delivery': formatDate(entry.latestDelivery) })),
    };
  }
  if (reportKey === 'financial') {
    return { columns: columns(['Order No', 'Customer', 'Total', 'Discount', 'Received', 'Due', 'Status'], ['Total', 'Discount', 'Received', 'Due']), rows: orders.map((order) => ({ 'Order No': order.order_number, Customer: order.customer?.name ?? 'Unknown', Total: formatCurrency(order.total_amount), Discount: formatCurrency(order.discount_amount), Received: formatCurrency(order.totalPaid), Due: formatCurrency(order.dueAmount), Status: label(order.paymentState) })) };
  }
  if (reportKey === 'production-due') {
    const items = productionItems.filter((item) => !['ready', 'delivered', 'cancelled'].includes(item.production_status) && inRange(item.dueDate, from, to));
    return { columns: columns(['Order No', 'Customer', 'Garment', 'Worker', 'Status', 'Delivery Date', 'Due / Overdue']), rows: items.map((item) => productionRow(item, item.isOverdue ? 'Overdue' : 'Due')) };
  }
  if (reportKey === 'ready') {
    const items = productionItems.filter((item) => item.production_status === 'ready' && inRange(item.dueDate, from, to));
    return { columns: columns(['Order No', 'Customer', 'Garment', 'Ready Date', 'Delivery Date', 'Due Amount'], ['Due Amount']), rows: items.map((item) => ({ 'Order No': item.order?.order_number ?? 'Order', Customer: item.customer?.name ?? 'Unknown', Garment: `${item.garment_name_snapshot} × ${item.quantity}`, 'Ready Date': formatDate(item.updated_at), 'Delivery Date': formatDate(item.dueDate), 'Due Amount': formatCurrency(item.financial.dueAmount) })) };
  }
  if (reportKey === 'delivery') {
    const delivered = orders.filter((order) => order.overall_status === 'delivered');
    return { columns: columns(['Order No', 'Customer', 'Garment', 'Delivery Date', 'Payment Status', 'Total', 'Due'], ['Total', 'Due']), rows: delivered.map((order) => orderRow(order)) };
  }
  return { columns: columns(['Order No', 'Customer', 'Garment', 'Status', 'Total', 'Due', 'Delivery Date'], ['Total', 'Due']), rows: orders.map((order) => orderRow(order)) };
}

function orderRow(order: OrderListItem): ReportRow {
  return { 'Order No': order.order_number, Customer: order.customer?.name ?? 'Unknown', Garment: order.garmentNames.join(', ') || 'No garment', Status: label(order.overall_status), 'Payment Status': label(order.paymentState), Total: formatCurrency(order.total_amount), Due: formatCurrency(order.dueAmount), 'Delivery Date': formatDate(order.delivery_date) };
}

function productionRow(item: ProductionItem, dueLabel: string): ReportRow {
  return { 'Order No': item.order?.order_number ?? 'Order', Customer: item.customer?.name ?? 'Unknown', Garment: `${item.garment_name_snapshot} × ${item.quantity}`, Worker: item.assigned_to ? `#${item.assigned_to.slice(0, 8)}` : 'Unassigned', Status: label(item.production_status), 'Delivery Date': formatDate(item.dueDate), 'Due / Overdue': dueLabel };
}

function columns(labels: string[], rightAligned: string[] = []): ReportColumn[] {
  return labels.map((columnLabel) => ({ key: columnLabel, label: columnLabel, align: rightAligned.includes(columnLabel) ? 'right' : 'left' }));
}

function inRange(value: string | null, from: string, to: string): boolean {
  return Boolean(value && value >= from && value <= to);
}

function label(value: string): string {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function reportDateRange(period: PeriodKey, customFrom: string, customTo: string, now: Date): { from: string; to: string } {
  if (period === 'daily') return { from: format(now, 'yyyy-MM-dd'), to: format(now, 'yyyy-MM-dd') };
  if (period === 'weekly') return { from: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'), to: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd') };
  if (period === 'yearly') return { from: format(startOfYear(now), 'yyyy-MM-dd'), to: format(endOfYear(now), 'yyyy-MM-dd') };
  if (period === 'custom') return { from: customFrom || format(startOfMonth(now), 'yyyy-MM-dd'), to: customTo || format(now, 'yyyy-MM-dd') };
  return { from: format(startOfMonth(now), 'yyyy-MM-dd'), to: format(endOfMonth(now), 'yyyy-MM-dd') };
}
