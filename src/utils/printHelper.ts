import { OrderDetails } from '../types';
import { getCartItemUnitPrice } from './pricing';

function escapeHtml(value: string | undefined | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPaymentMethod(method: OrderDetails['paymentMethod']): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery (COD)';
    case 'bkash':
      return 'bKash Mobile Banking';
    case 'nagad':
      return 'Nagad Mobile Banking';
    case 'rocket':
      return 'Rocket Mobile Banking';
    default:
      return String(method).toUpperCase();
  }
}

/**
 * Builds a clean, standalone, high-resolution HTML document for printing
 */
export function buildInvoiceHtml(order: OrderDetails): string {
  const itemRows = order.items
    .map(
      (item, idx) => {
        const unitPrice = getCartItemUnitPrice(item);
        return `
      <tr style="border-bottom: 1px solid #e2e8f0; ${idx % 2 === 1 ? 'background-color: #f8fafc;' : ''}">
        <td style="padding: 8px 10px; text-align: center; color: #64748b; font-size: 12px;">${idx + 1}</td>
        <td style="padding: 8px 10px; font-weight: 600; color: #0f172a; font-size: 13px;">
          ${escapeHtml(item.product.title)}
          <div style="font-size: 11px; color: #64748b; font-weight: normal;">
            Variant/Unit: ${escapeHtml(item.selectedOption || item.product.unit || 'Standard')} | SKU: #${escapeHtml(item.product.id)}
          </div>
        </td>
        <td style="padding: 8px 10px; text-align: right; color: #334155; font-size: 13px;">
          ৳${unitPrice.toLocaleString('en-BD')}
        </td>
        <td style="padding: 8px 10px; text-align: center; font-weight: bold; color: #0f172a; font-size: 13px;">
          ${item.quantity}
        </td>
        <td style="padding: 8px 10px; text-align: right; font-weight: bold; color: #059669; font-size: 13px;">
          ৳${(unitPrice * item.quantity).toLocaleString('en-BD')}
        </td>
      </tr>
    `;
      }
    )
    .join('');

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const posLogoUrl = `${origin}/assets/aistudio/pos-website-logo_f8d18de4.png`;
  const msiLogoUrl = `${origin}/assets/aistudio/msi-vertex-logo_1b281246.png`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Invoice - ${escapeHtml(order.orderId)} - Paikgacha Online Shopping</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 16px;
      font-size: 13px;
      line-height: 1.5;
    }
    .invoice-card {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    }
    .header-bar {
      background: #059669;
      color: #ffffff;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header-title {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.5px;
      margin: 0;
    }
    .header-sub {
      font-size: 11px;
      opacity: 0.9;
      margin-top: 2px;
    }
    .header-meta {
      text-align: right;
    }
    .badge {
      display: inline-block;
      padding: 4px 10px;
      background: #ffffff;
      color: #059669;
      font-weight: 800;
      font-size: 11px;
      border-radius: 9999px;
      text-transform: uppercase;
    }
    .content-body {
      padding: 20px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 20px;
    }
    .info-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 14px;
    }
    .info-title {
      font-size: 11px;
      font-weight: 800;
      color: #059669;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 6px;
    }
    .table-container {
      margin-bottom: 20px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      overflow: hidden;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    th {
      background: #f1f5f9;
      color: #334155;
      font-size: 11px;
      font-weight: 700;
      padding: 10px;
      text-transform: uppercase;
      border-bottom: 1px solid #cbd5e1;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 16px;
      align-items: start;
    }
    .total-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
      font-size: 12px;
      color: #475569;
    }
    .grand-total-row {
      display: flex;
      justify-content: space-between;
      padding-top: 8px;
      margin-top: 8px;
      border-top: 2px solid #cbd5e1;
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
    }
    .footer-bar {
      margin-top: 30px;
      padding-top: 16px;
      border-top: 1px dashed #cbd5e1;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #64748b;
    }
    .sign-col {
      text-align: center;
      width: 180px;
    }
    .sign-line {
      border-bottom: 1px solid #94a3b8;
      height: 35px;
      margin-bottom: 6px;
    }
    @media print {
      body {
        padding: 0;
      }
      .invoice-card {
        border: none;
        box-shadow: none;
        border-radius: 0;
      }
    }
  </style>
</head>
<body>
  <div class="invoice-card">
    <div class="header-bar">
      <div style="display: flex; align-items: center;">
        <img src="${posLogoUrl}" alt="POS Logo" style="height: 42px; width: auto; object-fit: contain; background: #ffffff; border-radius: 8px; padding: 2px; margin-right: 12px;" />
        <div>
          <h1 class="header-title">PAIKGACHA ONLINE SHOPPING</h1>
          <div class="header-sub">পাইকগাছা অনলাইন শপিং • Official Customer Invoice</div>
        </div>
      </div>
      <div class="header-meta">
        <div class="badge">${escapeHtml(order.status.toUpperCase())}</div>
        <div style="font-size: 11px; margin-top: 4px; font-weight: bold;">Order: ${escapeHtml(order.orderId)}</div>
      </div>
    </div>

    <div class="content-body">
      <div class="grid-2">
        <div class="info-box">
          <div class="info-title">Main Hub &amp; Shop Contact</div>
          <div style="font-weight: bold; color: #0f172a; font-size: 13px;">Paikgacha Online Shopping</div>
          <div style="color: #475569; font-size: 12px; margin-top: 2px;">
            Paikgacha Zero Point, Paikgacha, Khulna-9280, Bangladesh<br>
            <strong>Hotline/WhatsApp:</strong> +880 1614-261129<br>
            <strong>Email:</strong> paikgachaonlineshopping@gmail.com<br>
            <strong>Web:</strong> https://paikgachaonlineshopping.vercel.app/
          </div>
        </div>

        <div class="info-box">
          <div class="info-title">Customer &amp; Delivery Details</div>
          <div style="font-weight: bold; color: #0f172a; font-size: 13px;">${escapeHtml(order.customerName)}</div>
          <div style="color: #475569; font-size: 12px; margin-top: 2px;">
            <strong>Mobile:</strong> ${escapeHtml(order.phone)}${order.email ? ` | ${escapeHtml(order.email)}` : ''}<br>
            <strong>Area / Union:</strong> ${escapeHtml(order.unionArea)}<br>
            <strong>Address:</strong> ${escapeHtml(order.address)}<br>
            <strong>Courier:</strong> ${escapeHtml(order.courierService || 'POS Express Local Rider')}
            ${order.deliveryNote ? `<br><strong>Note:</strong> ${escapeHtml(order.deliveryNote)}` : ''}
          </div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 12px; color: #475569;">
        <div><strong>Order Date:</strong> ${escapeHtml(order.createdAt)}</div>
        <div><strong>Payment Method:</strong> ${escapeHtml(formatPaymentMethod(order.paymentMethod))}</div>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">#</th>
              <th>Product Details</th>
              <th style="width: 100px; text-align: right;">Unit Price</th>
              <th style="width: 60px; text-align: center;">Qty</th>
              <th style="width: 110px; text-align: right;">Total (BDT)</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
        </table>
      </div>

      <div class="summary-grid">
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px; font-size: 11px; color: #166534;">
          <div style="font-weight: bold; margin-bottom: 4px; font-size: 12px;">Paikgacha Online Shopping Guarantee</div>
          <div>• 100% authentic Sundarbans honey, Dublar Char shutki, spices &amp; coastal goods sourced directly.</div>
          <div>• 7-day easy replacement policy for damaged or defective items.</div>
          <div style="margin-top: 6px; font-weight: bold;">Support Hotline: +880 1614-261129</div>
        </div>

        <div class="total-box">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>৳${order.subtotal.toLocaleString('en-BD')}</span>
          </div>
          ${
            order.discount > 0
              ? `
          <div class="total-row" style="color: #059669; font-weight: 600;">
            <span>Discount Coupon:</span>
            <span>- ৳${order.discount.toLocaleString('en-BD')}</span>
          </div>
          `
              : ''
          }
          <div class="total-row">
            <span>Delivery Charge (${escapeHtml(order.unionArea)}):</span>
            <span>৳${order.deliveryFee.toLocaleString('en-BD')}</span>
          </div>
          <div class="grand-total-row">
            <span>Grand Total:</span>
            <span style="color: #059669;">৳${order.total.toLocaleString('en-BD')}</span>
          </div>
        </div>
      </div>

      <div class="footer-bar">
        <div class="sign-col">
          <div class="sign-line"></div>
          <div>Customer Signature</div>
        </div>
        <div style="text-align: center; max-width: 340px; font-size: 10px; line-height: 1.4;">
          <img src="${msiLogoUrl}" alt="MSI VERTEX" style="height: 28px; width: auto; object-fit: contain; margin: 0 auto 4px; display: block;" />
          Thank you for shopping with <strong>Paikgacha Online Shopping</strong>!<br>
          Computerized official invoice issued at Paikgacha Zero Point Hub.<br>
          <div style="font-weight: bold; color: #0f172a; margin-top: 3px; font-size: 9.5px;">Managed &amp; Operated by MSI VERTEX (Identity • Vision • Victory)</div>
        </div>
        <div class="sign-col">
          <div class="sign-line"></div>
          <div>Authorized Signature &amp; Seal</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Triggers printing using a hidden iframe for 100% reliable printing without parent window styling conflicts
 */
export function triggerPrintInvoice(order: OrderDetails): void {
  try {
    const html = buildInvoiceHtml(order);
    
    // Create an invisible iframe for isolated printing
    const iframe = document.createElement('iframe');
    iframe.id = 'pos-invoice-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (!doc) {
      // Fallback
      window.print();
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const printWindow = iframe.contentWindow;
    if (printWindow) {
      setTimeout(() => {
        try {
          printWindow.focus();
          printWindow.print();
        } catch (err) {
          console.warn('Iframe print failed, falling back to window.print()', err);
          window.print();
        } finally {
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 3000);
        }
      }, 300);
    } else {
      window.print();
    }
  } catch (err) {
    console.error('Error invoking print:', err);
    window.print();
  }
}
