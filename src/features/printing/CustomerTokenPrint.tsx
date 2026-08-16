import type { OrderDetail } from '../orders/orderService';
import { formatCurrency, formatDate } from '../../utils/format';
import { PrintHeader } from './PrintHeader';
import { PrintImageThumb } from './PrintImageThumb';
import {
  completedPaymentTotal,
  designForPrint,
  recordFromPrintValue,
  snapshotEntries,
  withShopBrandDefaults,
  type ShopBrand,
} from './printModel';

type CustomerTokenPrintProps = {
  detail: OrderDetail;
  shop: ShopBrand;
};

export function CustomerTokenPrint({ detail, shop }: CustomerTokenPrintProps) {
  const { order, customer, items, financial } = detail;
  const advancePaid = completedPaymentTotal(detail);
  const brand = withShopBrandDefaults(shop);

  return (
    <section
      className="print-document print-sheet print-sheet--a4 customer-token"
      data-testid="customer-token-copy"
      data-print-copy="customer-agreement"
      data-a4-page-count="1"
    >
      <PrintHeader
        shop={brand}
        title="Customer Agreement / Order Sheet"
        subtitle="Customer copy · tailoring and delivery agreement"
        orderNumber={order.order_number}
      />

      <section className="print-section" aria-labelledby="customer-agreement-customer">
        <h2 id="customer-agreement-customer" className="print-section-title">Customer Information</h2>
        <div className="print-meta-grid">
          <Meta label="Customer" value={customer?.name ?? 'Unknown customer'} />
          <Meta label="Mobile" value={customer?.phone ?? 'Not set'} />
          <Meta label="Email" value={customer?.email ?? 'Not set'} />
          <Meta label="Address" value={customer?.address ?? 'Not set'} />
          <Meta label="Order Date" value={formatDate(order.order_date)} />
          <Meta label="Trial Date" value={formatDate(order.trial_date)} />
          <Meta label="Delivery Date" value={formatDate(order.delivery_date)} />
          <Meta label="Priority" value={order.priority.replace(/_/g, ' ')} />
        </div>
      </section>

      <section className="print-section" aria-labelledby="customer-agreement-garments">
        <h2 id="customer-agreement-garments" className="print-section-title">Garment, Design & Measurement Agreement</h2>
        <table className="print-table print-agreement-table">
          <thead>
            <tr>
              <th>Garment / Delivery</th>
              <th>Design Selection</th>
              <th>Important Measurements</th>
              <th>Reference Images</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => {
              const design = designForPrint(item);
              const designLabel = design.code ? `${design.name} (${design.code})` : design.name;
              const modelLabel = design.modelName ?? designLabel;
              const designSummary = design.summary === 'No design details selected'
                ? modelLabel
                : `${modelLabel}: ${design.summary}`;
              const measurements = snapshotEntries(recordFromPrintValue(item.measurement_snapshot)).slice(0, 8);

              return (
                <tr key={item.id}>
                  <td>
                    <strong>Item {index + 1}: {item.garment_name_snapshot}</strong>
                    <span className="print-cell-line">Qty: {item.quantity}</span>
                    <span className="print-cell-line">Delivery: {formatDate(item.item_delivery_date ?? order.delivery_date)}</span>
                    {item.special_instructions ? <span className="print-cell-line">Instruction: {item.special_instructions}</span> : null}
                  </td>
                  <td>{designSummary}</td>
                  <td>
                    {measurements.length > 0
                      ? measurements.map((entry) => `${entry.label}: ${entry.value}`).join(' · ')
                      : 'No measurement snapshot'}
                  </td>
                  <td>
                    <div className="print-image-row">
                      <PrintImageThumb src={design.designImageUrl} label="Design" compact />
                      <PrintImageThumb src={design.fabricImageUrl} label="Fabric" compact emptyText={design.fabricStatus} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="print-section print-two-column print-agreement-summary">
        <section aria-labelledby="customer-agreement-payment">
          <h2 id="customer-agreement-payment" className="print-section-title">Payment Summary</h2>
          <AmountRow label="Subtotal" value={formatCurrency(order.subtotal)} />
          <AmountRow label="Discount" value={formatCurrency(order.discount_amount)} />
          <AmountRow label="Total Amount" value={formatCurrency(order.total_amount)} strong />
          <AmountRow label="Advance Paid" value={formatCurrency(advancePaid)} />
          <AmountRow label="Due Amount" value={formatCurrency(financial.dueAmount)} strong />
        </section>

        <section aria-labelledby="customer-agreement-delivery">
          <h2 id="customer-agreement-delivery" className="print-section-title">Delivery Agreement</h2>
          <div className="print-note-box">
            <p><strong>Committed delivery:</strong> {formatDate(order.delivery_date)}</p>
            <p className="print-cell-line"><strong>Balance due:</strong> {formatCurrency(financial.dueAmount)} at or before delivery.</p>
            <p className="print-cell-line">Measurements, design selections, fabric references, prices, and dates shown above are accepted for this tailoring order.</p>
          </div>
        </section>
      </div>

      {order.notes ? <p className="print-note-box print-section"><strong>Order Notes:</strong> {order.notes}</p> : null}

      <footer className="print-agreement-footer">
        <div className="print-signature-grid print-signature-grid--three">
          <div className="print-signature-line">Customer Signature</div>
          <div className="print-signature-line">Staff Signature</div>
          <div className="print-signature-line">Owner / Manager Signature</div>
        </div>
        <p className="print-thank-you">Thank you for choosing {brand.name}. Please keep this agreement for delivery.</p>
      </footer>
    </section>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="print-meta-box">
      <span className="print-label">{label}</span>
      <span className="print-value">{value}</span>
    </div>
  );
}

function AmountRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="print-amount-row">
      <span>{label}</span>
      {strong ? <strong>{value}</strong> : <span>{value}</span>}
    </div>
  );
}