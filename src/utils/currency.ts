import type { CurrencyCode, PaymentConfig } from '../types/store';

const CURRENCY_CONFIG: Record<CurrencyCode, { locale: string; symbol: string }> = {
  BRL: { locale: 'pt-BR', symbol: 'R$' },
  USD: { locale: 'en-US', symbol: '$' },
  EUR: { locale: 'pt-PT', symbol: '€' },
};

export function formatCurrency(value: number, currency: CurrencyCode = 'BRL'): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.BRL;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeValue);
}

export function getDiscountPercent(price: number, compareAtPrice: number | null): number {
  if (!compareAtPrice || compareAtPrice <= price || price <= 0) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function getPixPrice(price: number, pixDiscountPercent: number): number {
  if (price <= 0 || pixDiscountPercent <= 0) return Math.max(0, price);
  const discounted = price * (1 - Math.min(100, pixDiscountPercent) / 100);
  return Math.max(0, Math.round(discounted * 100) / 100);
}

export function getInstallmentText(
  price: number,
  paymentConfig: Pick<PaymentConfig, 'creditEnabled' | 'maxInstallments'>,
  currency: CurrencyCode = 'BRL'
): string | null {
  if (!paymentConfig.creditEnabled || paymentConfig.maxInstallments <= 1 || price <= 0) {
    return null;
  }
  const count = Math.max(2, Math.min(24, paymentConfig.maxInstallments));
  const installmentValue = price / count;
  return `ou ${count}x de ${formatCurrency(installmentValue, currency)}`;
}
