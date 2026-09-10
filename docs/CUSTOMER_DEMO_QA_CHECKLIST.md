# Customer Demo QA Checklist

Use a non-production demo shop and test on both a laptop and a mobile-sized screen. Confirm that no page shows raw database errors or broken images.

## Core demo flow

- [ ] Log in with an active shop member account.
- [ ] Create a new order and select at least one garment.
- [ ] Enter measurements; Enter moves to the next measurement field and the last field moves to Notes + Design.
- [ ] Press Enter in a notes textarea; it creates a new line and does not change section.
- [ ] Open Customize Design Details, select options, save, and confirm the summary appears in Preview.
- [ ] Enter a required mobile number/customer ID and confirm an existing customer is found without duplication.
- [ ] Complete payment and delivery details, review Preview, and confirm the order once.
- [ ] Print the Customer Token Copy and verify that it has no measurement table.
- [ ] Print the Production Copy and verify measurements/design/notes are present and prices are absent.
- [ ] Print the Store Copy and verify measurements, payment, delivery, and signature areas are present.
- [ ] Find the order in Ready Product, record any due payment, deliver it, and verify Delivered status.
- [ ] Open Payments, view/print the invoice, record a payment, and verify paid/due totals.
- [ ] Open every report, apply date and customer filters, export CSV, and print a report.
- [ ] Log out and confirm protected pages redirect to Login.

## Print check

- [ ] Customer token fits one compact 148 × 210 mm page.
- [ ] Production copy fits one A4 portrait page.
- [ ] Store copy fits one A4 portrait page.
- [ ] Customer invoice fits one A4 portrait page.
- [ ] Long reports continue cleanly across pages with repeated table headers.
- [ ] Sidebar, top bar, filters, and action buttons do not print.

## Final demo checks

- [ ] Global search finds by token/order number, mobile/customer ID, and customer name.
- [ ] Customer list shows mobile/customer ID, latest order, and outstanding amount.
- [ ] Production opens in table view and status/filter actions work.
- [ ] Dashboard cards load or show a safe retry state if metrics are unavailable.
- [ ] Empty, loading, and error states are readable on mobile and laptop.
