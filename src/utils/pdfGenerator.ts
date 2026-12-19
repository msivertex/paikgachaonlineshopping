import jsPDF from 'jspdf';
import { OrderDetails } from '../types';
import { getCartItemUnitPrice } from './pricing';

const POS_LOGO_PATH = '/assets/aistudio/pos-website-logo_f8d18de4.png';

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function formatPaymentLabel(method: OrderDetails['paymentMethod']): string {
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
 * Generates and downloads a clean, professional vector PDF invoice for Paikgacha Online Shopping
 * with the official POS logo, order number, customer details, items, delivery charge, total,
 * payment method, and official shop contact.
 */
export async function downloadInvoicePdf(order: OrderDetails): Promise<boolean> {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
    const margin = 14;
    const contentWidth = pageWidth - margin * 2; // 182mm

    const posLogoDataUrl = await loadImageAsDataUrl(POS_LOGO_PATH);

    let y = 14;

    // --- TOP HEADER BAR WITH POS LOGO ---
    doc.setFillColor(5, 150, 105); // emerald-600
    doc.roundedRect(margin, y, contentWidth, 21, 3, 3, 'F');

    let textStartX = margin + 6;
    if (posLogoDataUrl) {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin + 4, y + 3, 15, 15, 2, 2, 'F');
      try {
        doc.addImage(posLogoDataUrl, 'PNG', margin + 5, y + 4, 13, 13);
        textStartX = margin + 22;
      } catch {
        textStartX = margin + 6;
      }
    }

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13.5);
    doc.setFont('helvetica', 'bold');
    doc.text('PAIKGACHA ONLINE SHOPPING', textStartX, y + 9);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Customer Invoice • A Sister Concern of MSI VERTEX', textStartX, y + 15);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE / RECEIPT', pageWidth - margin - 6, y + 9, { align: 'right' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Order: ${order.orderId}`, pageWidth - margin - 6, y + 15, { align: 'right' });

    y += 27;

    // --- STORE INFO & ORDER META BLOCK ---
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(8.5);

    // Left Column: Official Shop Contact
    doc.setFont('helvetica', 'bold');
    doc.text('Main Hub & Shop Contact:', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Paikgacha Zero Point, Paikgacha, Khulna-9280, Bangladesh', margin, y + 4.5);
    doc.text('Hotline & WhatsApp: +880 1614-261129', margin, y + 9);
    doc.text('Email: paikgachaonlineshopping@gmail.com', margin, y + 13.5);

    // Right Column: Order Details
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text('Order Summary:', pageWidth - margin, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Order Date: ${order.createdAt}`, pageWidth - margin, y + 4.5, { align: 'right' });
    doc.text(`Payment: ${formatPaymentLabel(order.paymentMethod)}`, pageWidth - margin, y + 9, {
      align: 'right',
    });
    doc.text(`Status: ${order.status.toUpperCase()}`, pageWidth - margin, y + 13.5, {
      align: 'right',
    });

    y += 20;

    // --- CUSTOMER & SHIPPING INFO CARD ---
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 31, 2, 2, 'FD');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(5, 150, 105);
    doc.text('BILL TO & DELIVERY DESTINATION:', margin + 4, y + 5.5);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(`Customer Name: ${order.customerName}`, margin + 4, y + 11.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(
      `Mobile: ${order.phone}${order.email ? ` | Email: ${order.email}` : ''}`,
      margin + 4,
      y + 16.5
    );
    doc.text(`Area / Union: ${order.unionArea}`, margin + 4, y + 21.5);

    const cleanAddress =
      order.address.length > 78 ? `${order.address.substring(0, 75)}...` : order.address;
    doc.text(`Address: ${cleanAddress}`, margin + 4, y + 26.5);

    // Right Side Delivery Courier Info
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Courier & Logistics:', pageWidth - margin - 4, y + 11.5, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(5, 150, 105);
    doc.text(
      order.courierService || 'POS Express Local Rider',
      pageWidth - margin - 4,
      y + 16.5,
      { align: 'right' }
    );

    if (order.deliveryNote) {
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(7.5);
      const cleanNote =
        order.deliveryNote.length > 42
          ? `${order.deliveryNote.substring(0, 39)}...`
          : order.deliveryNote;
      doc.text(`Note: ${cleanNote}`, pageWidth - margin - 4, y + 22, { align: 'right' });
    }

    y += 37;

    // --- ITEM TABLE HEADER ---
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y + 7.5, margin + contentWidth, y + 7.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);

    const colSl = margin + 3;
    const colDesc = margin + 12;
    const colVar = margin + 95;
    const colPrice = margin + 130;
    const colQty = margin + 148;
    const colTotal = pageWidth - margin - 4;

    doc.text('#', colSl, y + 5);
    doc.text('ITEM DESCRIPTION', colDesc, y + 5);
    doc.text('VARIANT / PACK', colVar, y + 5);
    doc.text('UNIT PRICE', colPrice, y + 5, { align: 'right' });
    doc.text('QTY', colQty, y + 5, { align: 'right' });
    doc.text('TOTAL (BDT)', colTotal, y + 5, { align: 'right' });

    y += 8.5;

    // --- ITEM TABLE ROWS ---
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    order.items.forEach((item, idx) => {
      if (y > pageHeight - 62) {
        doc.addPage();
        y = 18;
      }

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 1, contentWidth, 7, 'F');
      }

      const unitPrice = getCartItemUnitPrice(item);
      const itemTotal = unitPrice * item.quantity;
      doc.setTextColor(71, 85, 105);
      doc.text(`${idx + 1}`, colSl, y + 3.5);

      const cleanTitle =
        item.product.title.length > 44
          ? `${item.product.title.substring(0, 41)}...`
          : item.product.title;

      doc.setTextColor(15, 23, 42);
      doc.text(cleanTitle, colDesc, y + 3.5);

      doc.setTextColor(71, 85, 105);
      const varText = item.selectedOption || item.product.unit || 'Standard';
      doc.text(varText.length > 18 ? `${varText.substring(0, 16)}..` : varText, colVar, y + 3.5);

      doc.text(`Tk ${unitPrice.toLocaleString('en-BD')}`, colPrice, y + 3.5, { align: 'right' });
      doc.text(`${item.quantity}`, colQty, y + 3.5, { align: 'right' });

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`Tk ${itemTotal.toLocaleString('en-BD')}`, colTotal, y + 3.5, { align: 'right' });
      doc.setFont('helvetica', 'normal');

      y += 7;
    });

    y += 2;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, margin + contentWidth, y);
    y += 5;

    // --- FINANCIAL SUMMARY & PAYMENT BOX ---
    const summaryWidth = 72;
    const summaryX = pageWidth - margin - summaryWidth;

    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(187, 247, 208);
    doc.roundedRect(margin, y, 96, 32, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(5, 150, 105);
    doc.text('Paikgacha Online Shopping Guarantee', margin + 4, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('• Authentic Sundarbans & coastal products directly from Paikgacha', margin + 4, y + 10.5);
    doc.text('• Please inspect package upon delivery before completing payment', margin + 4, y + 15);
    doc.text('• Helpline / WhatsApp: +880 1614-261129', margin + 4, y + 19.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('https://paikgachaonlineshopping.vercel.app/', margin + 4, y + 26.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);

    doc.text('Items Subtotal:', summaryX, y + 4);
    doc.text(`Tk ${order.subtotal.toLocaleString('en-BD')}`, colTotal, y + 4, { align: 'right' });

    let lineOffset = 9;
    if (order.discount > 0) {
      doc.setTextColor(5, 150, 105);
      doc.text('Discount Applied:', summaryX, y + lineOffset);
      doc.text(`- Tk ${order.discount.toLocaleString('en-BD')}`, colTotal, y + lineOffset, {
        align: 'right',
      });
      lineOffset += 5;
    }

    doc.setTextColor(71, 85, 105);
    doc.text('Delivery Charge:', summaryX, y + lineOffset);
    doc.text(`Tk ${order.deliveryFee.toLocaleString('en-BD')}`, colTotal, y + lineOffset, {
      align: 'right',
    });
    lineOffset += 6;

    doc.setFillColor(5, 150, 105);
    doc.roundedRect(summaryX - 2, y + lineOffset - 4, summaryWidth + 2, 8.5, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Grand Total:', summaryX + 2, y + lineOffset + 1.5);
    doc.text(`Tk ${order.total.toLocaleString('en-BD')}`, colTotal, y + lineOffset + 1.5, {
      align: 'right',
    });

    y += 42;

    // --- SIGNATURES & VERIFICATION ---
    doc.setDrawColor(203, 213, 225);
    doc.line(margin + 10, y + 10, margin + 55, y + 10);
    doc.line(pageWidth - margin - 55, y + 10, pageWidth - margin - 10, y + 10);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Customer Signature', margin + 32.5, y + 14, { align: 'center' });
    doc.text('Authorized Seal / Hub Manager', pageWidth - margin - 32.5, y + 14, {
      align: 'center',
    });

    // --- BOTTOM FOOTER ---
    y = pageHeight - 12;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y - 4, margin + contentWidth, y - 4);

    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Computerized Invoice • Paikgacha Online Shopping • Managed & Operated by MSI VERTEX • ${new Date().toLocaleDateString()}`,
      pageWidth / 2,
      y,
      { align: 'center' }
    );

    const fileName = `POS-Invoice-${order.orderId}.pdf`;
    doc.save(fileName);
    return true;
  } catch (error) {
    console.error('Error generating direct PDF invoice:', error);
    return false;
  }
}
