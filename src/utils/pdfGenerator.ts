import jsPDF from 'jspdf';
import { OrderDetails } from '../types';
import { getCartItemUnitPrice } from './pricing';

/**
 * Generates and downloads a clean, professional vector PDF invoice for Paikgacha Online Shopping (POS).
 * Uses pure vector jsPDF rendering to avoid modern CSS 'oklch()' color parser incompatibilities.
 */
export function downloadInvoicePdf(order: OrderDetails): boolean {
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

    let y = 14;

    // --- TOP HEADER BAR ---
    doc.setFillColor(5, 150, 105); // emerald-600 #059669
    doc.roundedRect(margin, y, contentWidth, 18, 3, 3, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('PAIKGACHA ONLINE SHOPPING', margin + 6, y + 8);

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text('Your Trusted Local E-Commerce Hub in Paikgacha, Khulna', margin + 6, y + 14);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE / RECEIPT', pageWidth - margin - 6, y + 8, { align: 'right' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`ID: ${order.orderId}`, pageWidth - margin - 6, y + 14, { align: 'right' });

    y += 24;

    // --- STORE INFO & ORDER META BLOCK ---
    doc.setTextColor(30, 41, 59); // slate-800
    doc.setFontSize(8.5);

    // Left Column: Hub Contacts
    doc.setFont('helvetica', 'bold');
    doc.text('Paikgacha Delivery Hub & Office:', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Paikgacha Bazar Main Road, Paikgacha, Khulna-9280', margin, y + 4.5);
    doc.text('Hotline & WhatsApp: +880 1614-261129', margin, y + 9);
    doc.text('Email: support@paikgacha.com | Web: paikgacha-shopping.com', margin, y + 13.5);

    // Right Column: Order Details
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text('Order Summary:', pageWidth - margin, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Order Date: ${order.createdAt}`, pageWidth - margin, y + 4.5, { align: 'right' });
    doc.text(`Payment: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Mobile Banking (bKash/Nagad)'}`, pageWidth - margin, y + 9, { align: 'right' });
    doc.text(`Status: ${order.status.toUpperCase()}`, pageWidth - margin, y + 13.5, { align: 'right' });

    y += 20;

    // --- CUSTOMER & SHIPPING INFO CARD ---
    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.roundedRect(margin, y, contentWidth, 30, 2, 2, 'FD');

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(5, 150, 105);
    doc.text('BILL TO & DELIVERY DESTINATION:', margin + 4, y + 5.5);

    doc.setTextColor(15, 23, 42); // slate-900
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(`Customer Name: ${order.customerName}`, margin + 4, y + 11.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Phone: ${order.phone} ${order.email ? ` | Email: ${order.email}` : ''}`, margin + 4, y + 16.5);
    doc.text(`Union / Area: ${order.unionArea}, Paikgacha Thana, Khulna`, margin + 4, y + 21.5);
    
    // Format full address (truncate or wrap if long)
    const cleanAddress = order.address.length > 80 ? order.address.substring(0, 77) + '...' : order.address;
    doc.text(`Delivery Address: ${cleanAddress}`, margin + 4, y + 26.5);

    // Right Side Delivery Courier Info
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Courier & Logistics:', pageWidth - margin - 4, y + 11.5, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(5, 150, 105);
    doc.text(`${order.courierService || 'POS Express Home Delivery'}`, pageWidth - margin - 4, y + 16.5, { align: 'right' });

    if (order.deliveryNote) {
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(7.5);
      const cleanNote = order.deliveryNote.length > 40 ? order.deliveryNote.substring(0, 37) + '...' : order.deliveryNote;
      doc.text(`Note: ${cleanNote}`, pageWidth - margin - 4, y + 22, { align: 'right' });
    }

    y += 36;

    // --- ITEM TABLE HEADER ---
    doc.setFillColor(241, 245, 249); // slate-100
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.setDrawColor(203, 213, 225); // slate-300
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
    doc.text('VARIATION / UNIT', colVar, y + 5);
    doc.text('UNIT PRICE', colPrice, y + 5, { align: 'right' });
    doc.text('QTY', colQty, y + 5, { align: 'right' });
    doc.text('TOTAL (BDT)', colTotal, y + 5, { align: 'right' });

    y += 8.5;

    // --- ITEM TABLE ROWS ---
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    order.items.forEach((item, idx) => {
      // Background striping
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 1, contentWidth, 7, 'F');
      }

      const unitPrice = getCartItemUnitPrice(item);
      const itemTotal = unitPrice * item.quantity;
      doc.setTextColor(71, 85, 105);
      doc.text(`${idx + 1}`, colSl, y + 3.5);

      // Clean ASCII title
      const cleanTitle = item.product.title.length > 44
        ? item.product.title.substring(0, 41) + '...'
        : item.product.title;

      doc.setTextColor(15, 23, 42);
      doc.text(cleanTitle, colDesc, y + 3.5);

      doc.setTextColor(71, 85, 105);
      const varText = item.selectedOption || item.product.unit || 'Standard';
      doc.text(varText.length > 18 ? varText.substring(0, 16) + '..' : varText, colVar, y + 3.5);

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

    // Left info: Local Delivery Notice & Stamp Box
    doc.setFillColor(240, 253, 244); // emerald-50
    doc.setDrawColor(187, 247, 208); // emerald-200
    doc.roundedRect(margin, y, 96, 32, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(5, 150, 105);
    doc.text('Paikgacha Local Hub Delivery Guarantee', margin + 4, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('• Sundarbans honey, Dublar Char shutki & coastal goods from Paikgacha', margin + 4, y + 10);
    doc.text('• Please inspect goods upon delivery before making payment', margin + 4, y + 14.5);
    doc.text('• 7-day hassle-free replacement for any damaged package', margin + 4, y + 19);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text('Helpline / WhatsApp: +880 1614-261129', margin + 4, y + 26);

    // Right side: Financial Numbers
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);

    doc.text('Subtotal Amount:', summaryX, y + 4);
    doc.text(`Tk ${order.subtotal.toLocaleString('en-BD')}`, colTotal, y + 4, { align: 'right' });

    let lineOffset = 9;
    if (order.discount > 0) {
      doc.setTextColor(5, 150, 105);
      doc.text('Discount Applied:', summaryX, y + lineOffset);
      doc.text(`- Tk ${order.discount.toLocaleString('en-BD')}`, colTotal, y + lineOffset, { align: 'right' });
      lineOffset += 5;
    }

    doc.setTextColor(71, 85, 105);
    doc.text('Delivery Charge:', summaryX, y + lineOffset);
    doc.text(`Tk ${order.deliveryFee.toLocaleString('en-BD')}`, colTotal, y + lineOffset, { align: 'right' });
    lineOffset += 6;

    // Total Highlight Bar
    doc.setFillColor(5, 150, 105);
    doc.roundedRect(summaryX - 2, y + lineOffset - 4, summaryWidth + 2, 8.5, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Grand Total Payable:', summaryX + 2, y + lineOffset + 1.5);
    doc.text(`Tk ${order.total.toLocaleString('en-BD')}`, colTotal, y + lineOffset + 1.5, { align: 'right' });

    y += 42;

    // --- SIGNATURES & VERIFICATION ---
    doc.setDrawColor(203, 213, 225);
    doc.line(margin + 10, y + 10, margin + 55, y + 10);
    doc.line(pageWidth - margin - 55, y + 10, pageWidth - margin - 10, y + 10);

    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Customer Signature', margin + 32.5, y + 14, { align: 'center' });
    doc.text('Authorized Seal / Hub Manager', pageWidth - margin - 32.5, y + 14, { align: 'center' });

    // --- BOTTOM FOOTER ---
    y = pageHeight - 12;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y - 4, margin + contentWidth, y - 4);

    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `This is a computerized tax invoice generated by Paikgacha Online Shopping • Managed & Operated by MSI VERTEX • Date: ${new Date().toLocaleDateString()}`,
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
