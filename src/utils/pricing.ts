import type {
  Coupon,
  FulfillmentType,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types/store';

export function buildCartItemKey(
  productId: string,
  selectedVariants: Record<string, string>
): string {
  const pairs = Object.keys(selectedVariants)
    .sort()
    .map((key) => `${key}:${selectedVariants[key]}`);
  return `${productId}::${pairs.join('|')}`;
}

export function getDefaultSelectedVariants(product: Product): Record<string, string> {
  const result: Record<string, string> = {};
  for (const group of product.variantGroups) {
    const firstAvailable = group.options.find((opt) => opt.inStock) ?? group.options[0];
    if (firstAvailable) {
      result[group.name] = firstAvailable.label;
    }
  }
  return result;
}

export function calculateProductUnitPrice(
  product: Product,
  selectedVariants: Record<string, string>
): number {
  if (product.priceOnRequest) return 0;
  let delta = 0;
  for (const group of product.variantGroups) {
    const selectedLabel = selectedVariants[group.name];
    if (!selectedLabel) continue;
    const option = group.options.find((opt) => opt.label === selectedLabel);
    if (option) {
      delta += option.priceDelta;
    }
  }
  return Math.max(0, Math.round((product.price + delta) * 100) / 100);
}

export interface CouponValidationResult {
  valid: boolean;
  reason?: string;
}

export function validateCouponForSubtotal(
  coupon: Coupon | null,
  subtotal: number,
  now: Date = new Date()
): CouponValidationResult {
  if (!coupon) {
    return { valid: false, reason: 'Cupom não encontrado.' };
  }
  if (!coupon.active) {
    return { valid: false, reason: 'Este cupom está desativado.' };
  }
  if (coupon.currentUses >= coupon.maxUses) {
    return { valid: false, reason: 'Este cupom atingiu o limite de usos.' };
  }
  if (coupon.expiresAt) {
    const endOfDay = new Date(`${coupon.expiresAt.slice(0, 10)}T23:59:59.999`);
    if (!Number.isNaN(endOfDay.getTime()) && endOfDay.getTime() < now.getTime()) {
      return { valid: false, reason: 'Este cupom já expirou.' };
    }
  }
  if (coupon.minOrderValue !== null && coupon.minOrderValue > 0 && subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      reason: `Pedido mínimo de ${coupon.minOrderValue.toFixed(2)} para usar este cupom.`,
    };
  }
  return { valid: true };
}

export interface OrderTotalsInput {
  subtotal: number;
  coupon: Coupon | null;
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod | null;
  settings: StoreSettings;
}

export interface OrderTotalsBreakdown {
  subtotal: number;
  couponDiscount: number;
  pixDiscount: number;
  deliveryFee: number;
  freeShippingRemaining: number | null;
  total: number;
}

export function calculateOrderTotals({
  subtotal,
  coupon,
  fulfillmentType,
  paymentMethod,
  settings,
}: OrderTotalsInput): OrderTotalsBreakdown {
  const safeSubtotal = Math.max(0, Math.round(subtotal * 100) / 100);

  let couponDiscount = 0;
  if (coupon && validateCouponForSubtotal(coupon, safeSubtotal).valid) {
    if (coupon.type === 'percentage') {
      couponDiscount = safeSubtotal * (Math.max(0, Math.min(100, coupon.value)) / 100);
    } else {
      couponDiscount = Math.min(safeSubtotal, Math.max(0, coupon.value));
    }
  }
  couponDiscount = Math.round(couponDiscount * 100) / 100;

  const afterCoupon = Math.max(0, safeSubtotal - couponDiscount);

  let pixDiscount = 0;
  const pixPct = settings.paymentConfig.pixDiscountPercent ?? 0;
  if (paymentMethod === 'pix' && pixPct > 0 && afterCoupon > 0) {
    pixDiscount = afterCoupon * (Math.min(100, pixPct) / 100);
  }
  pixDiscount = Math.round(pixDiscount * 100) / 100;

  const threshold = settings.deliveryConfig.freeShippingThreshold;
  const baseFee = settings.deliveryConfig.deliveryFee ?? 0;

  let deliveryFee = 0;
  let freeShippingRemaining: number | null = null;

  if (fulfillmentType === 'delivery' && settings.deliveryConfig.deliveryEnabled) {
    if (threshold !== null && threshold > 0) {
      if (afterCoupon >= threshold) {
        deliveryFee = 0;
        freeShippingRemaining = 0;
      } else {
        deliveryFee = baseFee;
        freeShippingRemaining = Math.round((threshold - afterCoupon) * 100) / 100;
      }
    } else {
      deliveryFee = baseFee;
    }
  }

  deliveryFee = Math.max(0, Math.round(deliveryFee * 100) / 100);

  const total = Math.max(
    0,
    Math.round((afterCoupon - pixDiscount + deliveryFee) * 100) / 100
  );

  return {
    subtotal: safeSubtotal,
    couponDiscount,
    pixDiscount,
    deliveryFee,
    freeShippingRemaining,
    total,
  };
}
