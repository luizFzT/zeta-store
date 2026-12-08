import { describe, expect, it } from 'vitest';
import { getDemoBundle } from '../adapters/demoSeeds';
import {
  buildOrderWhatsAppUrl,
  buildQuoteWhatsAppUrl,
  buildStatusNotificationUrl,
  sanitizePhone,
} from '../utils/whatsapp';

describe('whatsapp utilities', () => {
  const bundle = getDemoBundle('cafe');
  const settings = bundle.settings;

  it('sanitizes phone numbers leaving digits only', () => {
    expect(sanitizePhone('(11) 99999-1234')).toBe('11999991234');
  });

  it('builds complete order WhatsApp link with items, discounts and tracking URL', () => {
    const order = bundle.orders[1]; // has BEMVINDO10 coupon and pickup
    const url = buildOrderWhatsAppUrl(order, settings, 'https://exemplo.com/pedido/ZS-DEMO02');
    const decoded = decodeURIComponent(url);
    expect(url.startsWith(`https://wa.me/${settings.whatsapp}?text=`)).toBe(true);
    expect(decoded).toContain(order.orderCode);
    expect(decoded).toContain(order.customerName);
    expect(decoded).toContain('BEMVINDO10');
    expect(decoded).toContain('https://exemplo.com/pedido/ZS-DEMO02');
  });

  it('builds quote link for priceOnRequest products', () => {
    const quoteProd = bundle.products.find((p) => p.priceOnRequest)!;
    const url = buildQuoteWhatsAppUrl(quoteProd, {}, settings);
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain(quoteProd.name);
    expect(decoded).toContain('orçamento');
  });

  it('builds customer status notification link with tracking code', () => {
    const order = bundle.orders[0];
    const url = buildStatusNotificationUrl(
      order,
      'shipped',
      settings,
      'https://exemplo.com/pedido/ZS-DEMO01'
    );
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain(order.orderCode);
    expect(decoded).toContain(order.trackingCode!);
    expect(decoded).toContain('Enviado');
  });
});
