import { formatCurrency, formatDate } from '../../utils/format';
import type { OrderDetail } from '../orders/orderService';
import { PrintHeader } from './PrintHeader';
import {
  completedPaymentTotal,
  latestCompletedPayment,
  paymentMethodLabel,
  withShopBrandDefaults,
  type ShopBrand,
} from './printModel';

export function CustomerInvoicePrint({ detail, shop }: { detail: OrderDetail; shop: ShopBrand }) {
  const { order, customer, items, financial } = detail;
  const brand = withShopBrandDefaults(shop);
  const completedPayments = detail.payments.filter((payment) => payment.payment_status === 'completed');
  const advance = [...completedPayments].sort((left, right) => left.paid_at.localeCompare(right.paid_at))[0];
  const latestPayment = latestCompletedPayment(detail);
  const totalPaid = completedPaymentTotal(detail);

  return (
    <section className="print-document print-sheet print-sheet--a4 print-a4 invoice-copy" data-testid="customer-invoice" data-a4-page-count="1">
      <PrintHeader shop={brand} title="Customer Invoice" subtitle="Tailoring order and payment invoice" orderNumber={order.order_number} />

      <div className="print-section print-meta-grid">
        <Meta label="Invoice / Order No" value={order.order_number} />
        <Meta label="Invoice Date" value={formatDate(order.order_date)} />
        <Meta label="Delivery Date" value={formatDate(order.delivery_date)} />
        <Meta label="Payment Method" value={latestPayment ? paymentMethodLabel(latestPayment.payment_method) : 'Not paid'} />
        <Meta label="Customer" value={customer?.name ?? 'Unknown customer'} />
        <Meta label="Mobile" value={customer?.phone ?? 'Not set'} />
        <Meta label="Alternative Mobile" value={customer?.alternative_phone ?? 'Not set'} />
        <Meta label="Address" value={customer?.address ?? 'Not set'} />
      </div>

      <section className="print-section">
        <h2 className="print-section-title">Garment Items</h2>
        <table className="print-table">
          <thead>
            <tr><th>Garment</th><th>Quantity</th><th>Unit Price</th><th>Line Total</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.garment_name_snapshot}</td>
                <td>{item.quantity}</td>
                <td>{formatCurrency(item.unit_price)}</td>
                <td>{formatCurrency(item.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="print-section print-two-column">
        <section>
          <h2 className="print-section-title">Invoice Summary</h2>
          <Amount label="Subtotal" value={formatCurrency(order.subtotal)} />
          <Amount label="Discount" value={formatCurrency(order.discount_amount)} />
          <Amount label="Total" value={formatCurrency(order.total_amount)} strong />
          <Amount label="Advance" value={formatCurrency(advance?.amount ?? 0)} />
          <Amount label="Paid" value={formatCurrency(totalPaid)} />
          <Amount label="Due" value={formatCurrency(financial.dueAmount)} strong />
        </section>
        <section>
          <h2 className="print-section-title">Payment Detail</h2>
          <div className="print-note-box">
            <p><strong>Status:</strong> {financial.paymentState.replace(/_/g, ' ')}</p>
            <p className="print-cell-line"><strong>Method:</strong> {latestPayment ? paymentMethodLabel(latestPayment.payment_method) : 'Not paid'}</p>
            <p className="print-cell-line"><strong>Reference:</strong> {latestPayment?.reference ?? 'Not set'}</p>
            <p className="print-cell-line"><strong>Delivery:</strong> {formatDate(order.delivery_date)}</p>
          </div>
        </section>
      </div>

      <footer className="print-agreement-footer">
        <div className="print-signature-grid print-signature-grid--three">
          <div className="print-signature-line">Customer Signature</div>
          <div className="print-signature-line">Received By</div>
          <div className="print-signature-line">Authorized Signature</div>
        </div>
        <p className="print-thank-you">Thank you for choosing {brand.name}. Please keep this invoice for delivery and payment reference.</p>
      </footer>
    </section>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return <div className="print-meta-box"><span className="print-label">{label}</span><span className="print-value">{value}</span></div>;
}

function Amount({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className="print-amount-row"><span>{label}</span>{strong ? <strong>{value}</strong> : <span>{value}</span>}</div>;
}
