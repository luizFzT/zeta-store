import { beforeEach, describe, expect, it } from 'vitest';
import { LocalStoreAdapter } from '../adapters/localAdapter';

describe('LocalStoreAdapter', () => {
  let adapter: LocalStoreAdapter;

  beforeEach(async () => {
    localStorage.clear();
    adapter = new LocalStoreAdapter();
    await adapter.loadDemoSegment('general');
  });

  it('seeds general demo and switches segments cleanly', async () => {
    const settings = await adapter.getSettings();
    expect(settings.storeName).toBe('Atelier & Casa');

    await adapter.loadDemoSegment('tech');
    const techSettings = await adapter.getSettings();
    expect(techSettings.storeName).toBe('Zeta Tech');
    expect(adapter.getActiveDemoSegment()).toBe('tech');
  });

  it('creates an order, finds it by code, increments coupon, and deducts stock once', async () => {
    const products = await adapter.getProducts();
    const target = products[0];
    const initialQty = target.stockQuantity!;

    const coupons = await adapter.getCoupons();
    const coupon = coupons[0];
    const initialUses = coupon.currentUses;

    const order = await adapter.createOrder({
      customerName: 'Teste Integração',
      customerPhone: '5511999990000',
      items: [
        {
          productId: target.id,
          name: target.name,
          sku: target.sku,
          imageUrl: target.images[0] ?? null,
          selectedVariants: {},
          quantity: 2,
          unitPrice: target.price,
        },
      ],
      fulfillmentType: 'pickup',
      deliveryAddress: '',
      notes: '',
      subtotal: target.price * 2,
      couponCode: coupon.code,
      couponDiscount: 10,
      pixDiscount: 0,
      deliveryFee: 0,
      total: target.price * 2 - 10,
      paymentMethod: 'pix',
    });

    const fetched = await adapter.getOrderByCode(order.orderCode);
    expect(fetched?.customerName).toBe('Teste Integração');

    await adapter.incrementCouponUsage(coupon.id);
    const updatedCoupons = await adapter.getCoupons();
    expect(updatedCoupons.find((c) => c.id === coupon.id)?.currentUses).toBe(
      initialUses + 1
    );

    await adapter.deductStockForOrder(order.id);
    await adapter.deductStockForOrder(order.id); // idempotente: não deve baixar duas vezes
    const updatedProducts = await adapter.getProducts();
    expect(updatedProducts.find((p) => p.id === target.id)?.stockQuantity).toBe(
      initialQty - 2
    );
  });

  it('supports zero-percent default margin on categories without falling back', async () => {
    const saved = await adapter.saveCategory({
      name: 'Sem Margem',
      slug: 'sem-margem',
      description: '',
      icon: 'Tag',
      imageUrl: null,
      sortOrder: 99,
      active: true,
      defaultMargin: 0,
    });
    expect(saved.defaultMargin).toBe(0);
  });
});
