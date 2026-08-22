import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { OrderDetail } from '../orders/orderService';
import { CustomerInvoicePrint } from './CustomerInvoicePrint';

const detail = {
  order: { id: 'order-1', order_number: 'FAB-001', order_date: '2026-08-22', delivery_date: '2026-08-25', subtotal: 1200, discount_amount: 200, total_amount: 1000 },
  customer: { name: 'Rahim', phone: '01710000000', alternative_phone: null, address: 'Dhaka' },
  items: [{ id: 'item-1', garment_name_snapshot: 'Panjabi', quantity: 1, unit_price: 1200, line_total: 1200 }],
  payments: [{ id: 'payment-1', payment_status: 'completed', amount: 300, paid_at: '2026-08-22T10:00:00Z', payment_method: 'cash', reference: null }],
  financial: { totalPaid: 300, dueAmount: 700, paymentState: 'partial' },
  statusHistory: [],
} as unknown as OrderDetail;

describe('CustomerInvoicePrint', () => {
  it('renders a one-page A4 customer invoice', () => {
    render(<CustomerInvoicePrint detail={detail} shop={{ name: 'Faabrico', phone: '01714793555', address: 'Dhaka', logo_url: null }} />);

    const invoice = screen.getByTestId('customer-invoice');
    expect(invoice).toHaveAttribute('data-a4-page-count', '1');
    expect(screen.getByText('Customer Invoice')).toBeInTheDocument();
    expect(screen.getAllByText('FAB-001')).toHaveLength(2);
    expect(screen.getByText('Panjabi')).toBeInTheDocument();
    expect(screen.getByText('Authorized Signature')).toBeInTheDocument();
  });
});
