import { describe, expect, it } from 'vitest';
import { getDemoBundle } from '../adapters/demoSeeds';
import type { Coupon } from '../types/store';
import {
  calculateOrderTotals,
  calculateProductUnitPrice,
  validateCouponForSubtotal,
} from '../utils/pricing';

describe('pricing utilities', () => {
  const bundle = getDemoBundle('fashion');
  const settings = bundle.settings;

  it('calculates product unit price including variant price deltas and prevents negatives', () => {
    const shirt = bundle.products[0]; // base 139.9, GG +10
    expect(calculateProductUnitPrice(shirt, { Tamanho: 'M', Cor: 'Off-White' })).toBe(139.9);
    expect(calculateProductUnitPrice(shirt, { Tamanho: 'GG', Cor: 'Preto Carvão' })).toBe(149.9);
  });

  it('returns 0 for priceOnRequest products regardless of variants', () => {
    const bespoke = bundle.products.find((p) => p.priceOnRequest)!;
    expect(calculateProductUnitPrice(bespoke, {})).toBe(0);
  });

  it('validates percentage and fixed coupons, minOrderValue, expiration and maxUses', () => {
    const baseCoupon: Coupon = {
      id: 'c1',
      code: 'PROMO10',
      type: 'percentage',
      value: 10,
      minOrderValue: 100,
      expiresAt: '2099-12-31',
      maxUses: 10,
      currentUses: 2,
      active: true,
      createdAt: new Date().toISOString(),
    };

    expect(validateCouponForSubtotal(baseCoupon, 150).valid).toBe(true);
    expect(validateCouponForSubtotal(baseCoupon, 80).valid).toBe(false);
    expect(validateCouponForSubtotal({ ...baseCoupon, active: false }, 150).valid).toBe(false);
    expect(validateCouponForSubtotal({ ...baseCoupon, currentUses: 10 }, 150).valid).toBe(false);
    expect(
      validateCouponForSubtotal(
        { ...baseCoupon, expiresAt: '2020-01-01' },
        150,
        new Date('2026-05-01T12:00:00Z')
      ).valid
    ).toBe(false);
  });

  it('computes coupon discount, PIX discount after coupon, delivery fee and free shipping threshold', () => {
    const fixedCoupon: Coupon = {
      id: 'c2',
      code: 'FIX50',
      type: 'fixed',
      value: 50,
      minOrderValue: null,
      expiresAt: null,
      maxUses: 100,
      currentUses: 0,
      active: true,
      createdAt: new Date().toISOString(),
    };

    // Subtotal 200 -> cupom 50 -> afterCoupon 150 -> PIX 5% = 7.50 -> afterPix 142.50 -> deliveryFee 18 (since 150 < 250) -> total 160.50
    const res1 = calculateOrderTotals({
      subtotal: 200,
      coupon: fixedCoupon,
      fulfillmentType: 'delivery',
      paymentMethod: 'pix',
      settings,
    });
    expect(res1.couponDiscount).toBe(50);
    expect(res1.pixDiscount).toBe(7.5);
    expect(res1.deliveryFee).toBe(18);
    expect(res1.freeShippingRemaining).toBe(100);
    expect(res1.total).toBe(160.5);

    // Subtotal 300 -> no coupon -> >= 250 free shipping!
    const res2 = calculateOrderTotals({
      subtotal: 300,
      coupon: null,
      fulfillmentType: 'delivery',
      paymentMethod: 'credit',
      settings,
    });
    expect(res2.deliveryFee).toBe(0);
    expect(res2.freeShippingRemaining).toBe(0);
    expect(res2.total).toBe(300);

    // Pickup never charges delivery fee even with 0 subtotal
    const res3 = calculateOrderTotals({
      subtotal: 100,
      coupon: { ...fixedCoupon, value: 500 },
      fulfillmentType: 'pickup',
      paymentMethod: 'cash',
      settings,
    });
    expect(res3.couponDiscount).toBe(100);
    expect(res3.deliveryFee).toBe(0);
    expect(res3.total).toBe(0);
  });
});
