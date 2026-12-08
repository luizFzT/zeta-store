import { jsPDF } from 'jspdf';
import type { Category, Order, PaymentMethod, Product, StoreSettings } from '../types/store';
import { formatCurrency } from '../utils/currency';
import { hexToRgbTuple } from '../utils/theme';
import { ORDER_STATUS_META, PAYMENT_LABELS } from '../utils/whatsapp';

export interface CustomReceiptInput {
  customerName: string;
  customerPhone?: string;
  itemName: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

function drawReceiptHeader(
  doc: jsPDF,
  settings: StoreSettings,
  titleRight: string,
  subtitleRight: string
): void {
  const [r, g, b] = hexToRgbTuple(settings.primaryColor);
  doc.setFillColor(18, 18, 24);
  doc.rect(0, 0, 210, 44, 'F');
  doc.setFillColor(r, g, b);
  doc.rect(0, 42, 210, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(settings.storeName, 16, 20);

  if (settings.slogan) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(210, 214, 224);
    doc.text(settings.slogan, 16, 29);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(titleRight, 194, 19, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 204, 214);
  doc.text(subtitleRight, 194, 28, { align: 'right' });
}

function drawReceiptFooter(doc: jsPDF, settings: StoreSettings): void {
  doc.setFillColor(246, 247, 249);
  doc.rect(0, 258, 210, 39, 'F');

  doc.setTextColor(95, 100, 112);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    'Comprovante de pedido gerado pelo sistema — não substitui documento fiscal.',
    105,
    267,
    { align: 'center' }
  );

  const metaParts = [settings.storeName, settings.cityState, settings.documentId ? `Doc: ${settings.documentId}` : '']
    .filter(Boolean)
    .join(' • ');
  if (metaParts) {
    doc.text(metaParts, 105, 275, { align: 'center' });
  }

  const contactParts = [
    settings.whatsapp ? `WhatsApp: ${settings.whatsapp}` : '',
    settings.email || '',
    settings.instagram || '',
  ]
    .filter(Boolean)
    .join(' • ');
  if (contactParts) {
    doc.text(contactParts, 105, 283, { align: 'center' });
  }
}

export function generateOrderReceiptPDF(order: Order, settings: StoreSettings): void {
  const doc = new jsPDF();
  const created = new Date(order.createdAt);
  const dateStr = `${created.toLocaleDateString('pt-BR')} às ${created.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
  const [r, g, b] = hexToRgbTuple(settings.primaryColor);

  drawReceiptHeader(doc, settings, `Pedido #${order.orderCode}`, dateStr);

  let y = 58;

  // Dados do cliente
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(115, 120, 130);
  doc.text('CLIENTE', 16, y);
  doc.text('MODALIDADE & PAGAMENTO', 110, y);

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 25);
  doc.text(order.customerName, 16, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${order.fulfillmentType === 'delivery' ? 'Entrega' : 'Retirada'} • ${PAYMENT_LABELS[order.paymentMethod]}`,
    110,
    y
  );

  y += 6;
  doc.setFontSize(9.5);
  doc.setTextColor(80, 85, 95);
  if (order.customerPhone) {
    doc.text(`WhatsApp: ${order.customerPhone}`, 16, y);
  }
  doc.text(`Status: ${ORDER_STATUS_META[order.status].label}`, 110, y);

  if (order.fulfillmentType === 'delivery' && order.deliveryAddress) {
    y += 7;
    const addrLines = doc.splitTextToSize(`Endereço: ${order.deliveryAddress}`, 178);
    doc.text(addrLines, 16, y);
    y += (addrLines.length - 1) * 5;
  }

  y += 12;

  // Cabeçalho da tabela de itens
  doc.setFillColor(242, 244, 247);
  doc.rect(16, y - 5, 178, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(70, 75, 85);
  doc.text('ITEM', 18, y);
  doc.text('QTD', 136, y, { align: 'right' });
  doc.text('SUBTOTAL', 192, y, { align: 'right' });
  y += 8;

  // Itens
  for (const item of order.items) {
    if (y > 225) {
      doc.addPage();
      y = 24;
    }

    const variantText = Object.entries(item.selectedVariants)
      .map(([k, v]) => `${k}: ${v}`)
      .join(' | ');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(20, 20, 25);
    const titleLines = doc.splitTextToSize(item.name, 108);
    doc.text(titleLines, 18, y);

    doc.setFont('helvetica', 'normal');
    doc.text(String(item.quantity), 136, y, { align: 'right' });
    const rowPrice = item.priceOnRequest
      ? 'Sob consulta'
      : formatCurrency(item.unitPrice * item.quantity, settings.currency);
    doc.text(rowPrice, 192, y, { align: 'right' });

    y += titleLines.length * 5;

    if (variantText) {
      doc.setFontSize(8.5);
      doc.setTextColor(110, 115, 125);
      doc.text(variantText, 18, y);
      y += 5;
    }

    doc.setDrawColor(230, 232, 236);
    doc.line(16, y, 194, y);
    y += 6;
  }

  // Totais
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 85, 95);
  doc.text('Subtotal', 130, y);
  doc.text(formatCurrency(order.subtotal, settings.currency), 192, y, { align: 'right' });

  if (order.couponDiscount > 0) {
    y += 6;
    doc.text(`Cupom (${order.couponCode || ''})`, 130, y);
    doc.text(`-${formatCurrency(order.couponDiscount, settings.currency)}`, 192, y, {
      align: 'right',
    });
  }

  if (order.pixDiscount > 0) {
    y += 6;
    doc.text('Desconto PIX', 130, y);
    doc.text(`-${formatCurrency(order.pixDiscount, settings.currency)}`, 192, y, {
      align: 'right',
    });
  }

  if (order.fulfillmentType === 'delivery') {
    y += 6;
    doc.text('Entrega', 130, y);
    doc.text(
      order.deliveryFee > 0 ? formatCurrency(order.deliveryFee, settings.currency) : 'Grátis',
      192,
      y,
      { align: 'right' }
    );
  }

  y += 8;
  doc.setFillColor(r, g, b);
  doc.rect(126, y - 5.5, 68, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL', 130, y + 1);
  doc.text(formatCurrency(order.total, settings.currency), 191, y + 1, { align: 'right' });

  if (order.notes) {
    y += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(115, 120, 130);
    doc.text('OBSERVAÇÕES', 16, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(40, 45, 55);
    doc.text(doc.splitTextToSize(order.notes, 178), 16, y);
  }

  drawReceiptFooter(doc, settings);
  doc.save(`recibo-${order.orderCode}.pdf`);
}

export function generateCustomReceiptPDF(
  input: CustomReceiptInput,
  settings: StoreSettings
): void {
  const code = `AV-${Date.now().toString().slice(-6)}`;
  const nowIso = new Date().toISOString();
  const total = Math.max(0, input.quantity * input.unitPrice);

  const syntheticOrder: Order = {
    id: code,
    orderCode: code,
    customerName: input.customerName || 'Cliente',
    customerPhone: input.customerPhone || '',
    items: [
      {
        productId: 'custom',
        name: input.itemName,
        sku: '',
        imageUrl: null,
        selectedVariants: input.variantLabel ? { Detalhe: input.variantLabel } : {},
        quantity: input.quantity,
        unitPrice: input.unitPrice,
      },
    ],
    fulfillmentType: 'pickup',
    deliveryAddress: '',
    notes: input.notes || '',
    subtotal: total,
    couponCode: null,
    couponDiscount: 0,
    pixDiscount: 0,
    deliveryFee: 0,
    total,
    paymentMethod: input.paymentMethod,
    status: 'confirmed',
    trackingCode: null,
    stockDeducted: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  generateOrderReceiptPDF(syntheticOrder, settings);
}

export function generateCatalogPDF(
  products: Product[],
  categories: Category[],
  settings: StoreSettings,
  options?: { categoryId?: string | null; includeOutOfStock?: boolean }
): void {
  const doc = new jsPDF();
  const [r, g, b] = hexToRgbTuple(settings.primaryColor);
  const dateLabel = `Atualizado em ${new Date().toLocaleDateString('pt-BR')}`;

  drawReceiptHeader(doc, settings, 'Catálogo de Produtos', dateLabel);

  const filtered = products.filter((p) => {
    if (!p.active) return false;
    if (options?.categoryId && p.categoryId !== options.categoryId) return false;
    if (!options?.includeOutOfStock && p.stockStatus === 'out_of_stock') return false;
    return true;
  });

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const grouped = new Map<string, Product[]>();

  for (const prod of filtered) {
    const catName = (prod.categoryId && catMap.get(prod.categoryId)?.name) || 'Outros';
    if (!grouped.has(catName)) grouped.set(catName, []);
    grouped.get(catName)!.push(prod);
  }

  let y = 56;

  if (grouped.size === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(90, 95, 105);
    doc.text('Nenhum produto ativo encontrado para gerar o catálogo.', 16, y);
  } else {
    for (const [catName, items] of grouped.entries()) {
      if (y > 240) {
        drawReceiptFooter(doc, settings);
        doc.addPage();
        y = 24;
      }

      doc.setFillColor(r, g, b);
      doc.rect(16, y - 5, 3, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(20, 20, 25);
      doc.text(`${catName} (${items.length})`, 22, y);
      y += 8;

      for (const prod of items) {
        if (y > 246) {
          drawReceiptFooter(doc, settings);
          doc.addPage();
          y = 24;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(24, 24, 27);
        const nameLines = doc.splitTextToSize(prod.name, 120);
        doc.text(nameLines, 16, y);

        const priceLabel = prod.priceOnRequest
          ? 'Sob consulta'
          : formatCurrency(prod.price, settings.currency);
        doc.setTextColor(r, g, b);
        doc.text(priceLabel, 194, y, { align: 'right' });

        y += nameLines.length * 4.8;

        const details: string[] = [];
        if (prod.brand) details.push(prod.brand);
        if (prod.sku) details.push(`SKU: ${prod.sku}`);
        if (prod.variantGroups.length > 0) {
          details.push(
            prod.variantGroups
              .map((vg) => `${vg.name}: ${vg.options.map((o) => o.label).join('/')}`)
              .join(' • ')
          );
        }

        if (details.length > 0) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(113, 113, 122);
          const detLines = doc.splitTextToSize(details.join(' — '), 176);
          doc.text(detLines, 16, y);
          y += detLines.length * 4.2;
        }

        if (prod.shortDescription) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(82, 82, 91);
          const descLines = doc.splitTextToSize(prod.shortDescription, 176);
          doc.text(descLines, 16, y);
          y += descLines.length * 4.2;
        }

        doc.setDrawColor(232, 232, 238);
        doc.line(16, y + 1, 194, y + 1);
        y += 6;
      }

      y += 4;
    }
  }

  drawReceiptFooter(doc, settings);
  doc.save(`catalogo-${settings.storeName.toLowerCase().replace(/\s+/g, '-')}.pdf`);
}
