# Linkwell Gadgets — Invoice Studio

A responsive Next.js invoice builder for Linkwell Gadgets. Enter customer and product details, review the live A4 invoice/warranty receipt, and export it as a PDF.

## Brand palette
- Linkwell orange: `#FF5936`
- Deep charcoal: `#17181C`
- Warm invoice paper: `#F4F1E9`

## Run locally

1. Install Node.js 20.9+.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Visit `http://localhost:3000`.
6. Before deployment, run `npm run lint` and `npm run build`.

## Deploy to Vercel

1. Create a GitHub repository and upload the contents of this folder (not the outer ZIP folder).
2. In Vercel, choose **Add New → Project** and import that repository.
3. Keep the detected framework as **Next.js**. No environment variables are required. The invoice history is browser-local; it does not sync between devices or browsers.
4. Select **Deploy**. Vercel will build and host the app.

You can also deploy with the Vercel CLI from this folder using `npx vercel`.

## Included features
- Editable invoice number, issue date, customer details, product, specifications, serial/IMEI, quantity, unit price, payment status and warranty duration.
- Live calculations for subtotal, amount received and balance due, including a manually entered partial payment amount.
- Warranty end date calculated from issue date and selected warranty period.
- Linkwell Gadgets business address and contact/social handles prefilled in the invoice.
- A4 PDF export, responsive form and invoice preview.
- Local invoice history (up to 100 records) with load/delete actions and sequential invoice numbering based on saved records.
- No database, login or server-side storage: invoice history is saved in the browser on the current device and is not sent to an API.

## Notes
- The business address is intentionally printed once in the sidebar. Contact details appear in the footer.
- For part-paid invoices, enter the actual amount received; the balance due is calculated from that amount.
- Update the fixed business details in `app/page.tsx` if your address or contact channels change.
