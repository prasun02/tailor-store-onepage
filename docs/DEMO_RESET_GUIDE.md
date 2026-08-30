# Faabrico Demo Reset Guide

Use this checklist immediately before recording a customer-facing demo.

## 1. Run the reset SQL

1. Open the correct Supabase project and confirm that it is the intended demo environment.
2. Back up any data that must be retained.
3. Open **SQL Editor** and run `supabase/manual/reset_customer_demo_data.sql` as a database administrator.
4. Confirm the completion notice lists only customer and transaction tables.

The script preserves shops, shop memberships, authentication users, staff access, shop settings, garment configuration, the design library, design assets, and storage objects. It skips optional transaction tables that do not exist.

## 2. Confirm the app is empty

1. Refresh Faabrico and sign in to the intended shop.
2. Confirm Ready Product, Orders, Production, Payments, and Reports contain no old customer or order records.
3. Confirm Settings, garment/style/measurement configuration, staff access, and the design library are still available.

## 3. Create a new demo customer

Use **New Order** to create a fresh customer and complete the normal design, measurement, fabric, payment, and delivery-date steps. Use realistic presentation data and avoid placeholder or garbage values.

## 4. Record the screen

Start from Login or Home, then show the complete flow: create and print the order, update production, find it in Ready Product, collect any final payment, deliver it, open/print the invoice, and finish with Reports.

## Safety notes

- Run the script manually; the application never exposes a reset button.
- The reset is destructive for customer and transaction records and cannot be undone without a backup.
- Do not run it against a live production shop unless the data is intentionally disposable.
- No schema migration is required for this reset file.
