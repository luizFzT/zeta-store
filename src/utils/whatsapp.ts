import type { Order, OrderStatus, PaymentMethod, Product, StoreSettings } from '../types/store';
import { formatCurrency } from './currency';

export function sanitizePhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  pix: 'PIX',
  debit: 'Cartão de Débito',
  credit: 'Cartão de Crédito',
  cash: 'Dinheiro',
  quote: 'Orçamento / A combinar',
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; stepIndex: number }
> = {
  pending: {
    label: 'Pendente',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    stepIndex: 0,
  },
  confirmed: {
    label: 'Confirmado',
    badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    stepIndex: 1,
  },
  preparing: {
    label: 'Em preparo',
    badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    stepIndex: 2,
  },
  shipped: {
    label: 'Enviado',
    badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
    stepIndex: 3,
  },
  delivered: {
    label: 'Entregue',
    badgeClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    stepIndex: 4,
  },
  cancelled: {
    label: 'Cancelado',
    badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    stepIndex: -1,
  },
};

function formatVariantsText(selectedVariants: Record<string, string>): string {
  const entries = Object.entries(selectedVariants);
  if (entries.length === 0) return '';
  return ` (${entries.map(([k, v]) => `${k}: ${v}`).join(', ')})`;
}

export function buildGeneralWhatsAppUrl(settings: StoreSettings, customMsg?: string): string {
  const phone = sanitizePhone(settings.whatsapp);
  const message = customMsg || `Olá! Vim pelo catálogo ${settings.storeName} e gostaria de tirar uma dúvida.`;
  if (!phone) return `https://wa.me/?text=${encodeURIComponent(message)}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildQuoteWhatsAppUrl(
  product: Product,
  selectedVariants: Record<string, string>,
  settings: StoreSettings
): string {
  const phone = sanitizePhone(settings.whatsapp);
  const variantsText = formatVariantsText(selectedVariants);
  const lines = [
    `Olá! Gostaria de solicitar um orçamento na *${settings.storeName}*:`,
    '',
    `• Produto: *${product.name}*${variantsText}`,
    product.sku ? `• SKU: ${product.sku}` : '',
    '',
    'Aguardo retorno com valores e prazos!',
  ].filter(Boolean);

  const msg = lines.join('\n');
  if (!phone) return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function buildOrderWhatsAppUrl(
  order: Order,
  settings: StoreSettings,
  trackingUrl?: string
): string {
  const phone = sanitizePhone(settings.whatsapp);
  const cur = settings.currency;

  const itemsText = order.items
    .map((item) => {
      const variants = formatVariantsText(item.selectedVariants);
      const priceLabel = item.priceOnRequest
        ? 'Sob consulta'
        : formatCurrency(item.unitPrice * item.quantity, cur);
      return `• ${item.quantity}x ${item.name}${variants} — ${priceLabel}`;
    })
    .join('\n');

  const lines: string[] = [
    `*NOVO PEDIDO — ${settings.storeName.toUpperCase()}*`,
    `Código: *${order.orderCode}*`,
    `Cliente: ${order.customerName} (${order.customerPhone})`,
    '',
    '*Itens:*',
    itemsText,
    '',
    `Subtotal: ${formatCurrency(order.subtotal, cur)}`,
  ];

  if (order.couponCode && order.couponDiscount > 0) {
    lines.push(`Cupom (${order.couponCode}): -${formatCurrency(order.couponDiscount, cur)}`);
  }
  if (order.pixDiscount > 0) {
    lines.push(`Desconto PIX: -${formatCurrency(order.pixDiscount, cur)}`);
  }
  if (order.fulfillmentType === 'delivery') {
    lines.push(
      `Entrega: ${order.deliveryFee > 0 ? formatCurrency(order.deliveryFee, cur) : 'Grátis'}`
    );
    if (order.deliveryAddress) {
      lines.push(`Endereço: ${order.deliveryAddress}`);
    }
  } else {
    lines.push(`Modalidade: Retirada no local`);
    if (settings.deliveryConfig.pickupAddress) {
      lines.push(`Local: ${settings.deliveryConfig.pickupAddress}`);
    }
  }

  lines.push(`*Total: ${formatCurrency(order.total, cur)}*`);
  lines.push(`Pagamento: ${PAYMENT_LABELS[order.paymentMethod]}`);

  if (order.notes) {
    lines.push(`Observações: ${order.notes}`);
  }
  if (trackingUrl) {
    lines.push('');
    lines.push(`Acompanhar pedido: ${trackingUrl}`);
  }
  if (settings.whatsappFooterNote) {
    lines.push('');
    lines.push(`_${settings.whatsappFooterNote}_`);
  }

  const msg = lines.join('\n');
  if (!phone) return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function buildStatusNotificationUrl(
  order: Order,
  status: OrderStatus,
  settings: StoreSettings,
  trackingUrl?: string
): string {
  const customerPhone = sanitizePhone(order.customerPhone);
  const statusLabel = ORDER_STATUS_META[status].label;

  const lines = [
    `Olá, *${order.customerName}*!`,
    `Seu pedido *#${order.orderCode}* na *${settings.storeName}* foi atualizado para: *${statusLabel}*.`,
  ];

  if (status === 'shipped' && order.trackingCode) {
    lines.push(`Código de rastreio: *${order.trackingCode}*`);
  }
  if (trackingUrl) {
    lines.push(`Acompanhe em: ${trackingUrl}`);
  }

  const msg = lines.join('\n\n');
  if (!customerPhone) return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  return `https://wa.me/${customerPhone}?text=${encodeURIComponent(msg)}`;
}
