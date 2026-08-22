import { ArrowLeft, Banknote, FileDown, Printer, ShieldAlert } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';
import { Loading } from '../components/ui/Loading';
import { useOrderDetail } from '../features/orders/orderHooks';
import { CustomerInvoicePrint } from '../features/printing/CustomerInvoicePrint';
import { resolveShopBrand, useShopBrand } from '../features/printing/useShopBrand';
import { useShop } from '../features/shop/shopContext';

export function OrderInvoicePage() {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const { currentShop, currentShopId } = useShop();
  const orderQuery = useOrderDetail(currentShopId, orderId);
  const shopBrandQuery = useShopBrand(currentShopId, currentShop);
  const shop = resolveShopBrand(shopBrandQuery.data, currentShop);
  const shouldAutoPrint = searchParams.get('autoprint') === '1';

  useEffect(() => {
    if (!shouldAutoPrint || !orderQuery.data) return;
    const timer = window.setTimeout(() => window.print(), 450);
    return () => window.clearTimeout(timer);
  }, [orderQuery.data, shouldAutoPrint]);

  if (orderQuery.isLoading) return <Loading label="Loading customer invoice" />;
  if (orderQuery.isError || !orderQuery.data) return <EmptyState icon={ShieldAlert} title="Invoice unavailable" message="The order invoice could not be loaded." />;

  const detail = orderQuery.data;

  return (
    <div className="print-workspace">
      <div className="print-toolbar no-print software-panel p-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Invoice Preview</p>
            <h1 className="text-lg font-semibold text-slate-950">Customer Invoice · {detail.order.order_number}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className="inline-flex min-h-9 items-center gap-2 bg-brand-700 px-3 text-sm font-semibold text-white hover:bg-brand-800"><Printer aria-hidden="true" className="h-4 w-4" />Print Invoice</button>
            <button type="button" onClick={() => window.print()} className="inline-flex min-h-9 items-center gap-2 border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"><FileDown aria-hidden="true" className="h-4 w-4" />Save as PDF</button>
            {detail.financial.dueAmount > 0 ? <Link to={`/orders/${detail.order.id}/payment`} className="inline-flex min-h-9 items-center gap-2 border border-amber-600 bg-amber-50 px-3 text-sm font-semibold text-amber-800"><Banknote aria-hidden="true" className="h-4 w-4" />Record Payment</Link> : null}
            <Link to="/payments" className="inline-flex min-h-9 items-center gap-2 border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Back to Payments</Link>
          </div>
        </div>
      </div>
      <div className="print-preview-frame"><CustomerInvoicePrint detail={detail} shop={shop} /></div>
    </div>
  );
}
