import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
  Zap,
} from 'lucide-react';
import { z } from 'zod';
import { EmptyState } from '../../components/ui/EmptyState';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import type { FulfillmentType, PaymentMethod } from '../../types/store';
import { formatCurrency } from '../../utils/currency';
import { calculateOrderTotals } from '../../utils/pricing';
import { buildOrderWhatsAppUrl } from '../../utils/whatsapp';

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Informe seu nome completo'),
  customerPhone: z
    .string()
    .trim()
    .min(8, 'Informe um WhatsApp válido com DDD'),
});

export function CheckoutPage() {
  const navigate = useNavigate();
  const { adapter, settings } = useStore();
  const {
    items,
    subtotal,
    totalItems,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>(
    settings.deliveryConfig.deliveryEnabled ? 'delivery' : 'pickup'
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const availablePayments = useMemo(() => {
    const list: { id: PaymentMethod; label: string; detail: string; Icon: typeof Zap }[] = [];
    if (settings.paymentConfig.pixEnabled) {
      list.push({
        id: 'pix',
        label: 'PIX',
        detail:
          settings.paymentConfig.pixDiscountPercent > 0
            ? `${settings.paymentConfig.pixDiscountPercent}% de desconto`
            : 'À vista',
        Icon: Zap,
      });
    }
    if (settings.paymentConfig.creditEnabled) {
      list.push({
        id: 'credit',
        label: 'Crédito',
        detail: `Até ${settings.paymentConfig.maxInstallments}x`,
        Icon: CreditCard,
      });
    }
    if (settings.paymentConfig.debitEnabled) {
      list.push({
        id: 'debit',
        label: 'Débito',
        detail: 'À vista',
        Icon: CreditCard,
      });
    }
    if (settings.paymentConfig.cashEnabled) {
      list.push({
        id: 'cash',
        label: 'Dinheiro',
        detail: 'Na entrega/retirada',
        Icon: CreditCard,
      });
    }
    return list;
  }, [settings.paymentConfig]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    availablePayments[0]?.id ?? 'pix'
  );
  const [pixCopied, setPixCopied] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const breakdown = useMemo(
    () =>
      calculateOrderTotals({
        subtotal,
        coupon: appliedCoupon,
        fulfillmentType,
        paymentMethod,
        settings,
      }),
    [subtotal, appliedCoupon, fulfillmentType, paymentMethod, settings]
  );

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    setCouponError('');
    try {
      const res = await applyCouponCode(couponInput);
      if (res.ok) {
        setCouponInput('');
        showToast('Cupom aplicado com sucesso!', 'success');
      } else {
        setCouponError(res.reason || 'Cupom inválido.');
      }
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleCopyPix = async () => {
    if (!settings.paymentConfig.pixKey) return;
    try {
      await navigator.clipboard.writeText(settings.paymentConfig.pixKey);
      setPixCopied(true);
      showToast('Chave PIX copiada!', 'success');
      setTimeout(() => setPixCopied(false), 2000);
    } catch {
      showToast('Não foi possível copiar a chave PIX.', 'error');
    }
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsed = checkoutSchema.safeParse({ customerName, customerPhone });
    if (!parsed.success) {
      setFormError(parsed.error.errors[0]?.message || 'Verifique seus dados.');
      return;
    }

    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setFormError('Informe o endereço de entrega ou selecione retirada no local.');
      return;
    }

    setSubmitting(true);
    try {
      const orderItems = items.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        sku: item.product.sku,
        imageUrl: item.product.images[0] ?? null,
        selectedVariants: item.selectedVariants,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        priceOnRequest: item.product.priceOnRequest,
      }));

      const createdOrder = await adapter.createOrder({
        customerName: parsed.data.customerName,
        customerPhone: parsed.data.customerPhone,
        items: orderItems,
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : '',
        notes,
        subtotal: breakdown.subtotal,
        couponCode: appliedCoupon?.code ?? null,
        couponDiscount: breakdown.couponDiscount,
        pixDiscount: breakdown.pixDiscount,
        deliveryFee: breakdown.deliveryFee,
        total: breakdown.total,
        paymentMethod,
      });

      if (appliedCoupon && breakdown.couponDiscount > 0) {
        await adapter.incrementCouponUsage(appliedCoupon.id);
      }

      const trackingUrl = `${window.location.origin}/pedido/${createdOrder.orderCode}`;
      const waUrl = buildOrderWhatsAppUrl(createdOrder, settings, trackingUrl);

      clearCart();
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      navigate(`/pedido/${createdOrder.orderCode}?created=1`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao registrar pedido.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Seu carrinho está vazio"
          description="Adicione produtos ao carrinho para calcular frete, aplicar cupons e finalizar seu pedido."
          action={
            <Link
              to="/"
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
            >
              Voltar ao catálogo
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-brand dark:text-zinc-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Continuar comprando
          </Link>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            Finalizar Pedido ({totalItems} {totalItems === 1 ? 'item' : 'itens'})
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid gap-6 lg:grid-cols-12">
        {/* Coluna esquerda: Itens, Entrega, Pagamento, Dados */}
        <div className="space-y-6 lg:col-span-7">
          {/* Itens do carrinho */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Itens do pedido
            </h2>
            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
              {items.map((item) => {
                const variants = Object.entries(item.selectedVariants);
                return (
                  <li key={item.key} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-950">
                      {item.product.images[0] ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-bold text-zinc-400">
                          {item.product.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/produto/${item.product.slug}`}
                        className="line-clamp-1 font-semibold text-zinc-900 hover:text-brand dark:text-zinc-100"
                      >
                        {item.product.name}
                      </Link>
                      {variants.length > 0 && (
                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                          {variants.map(([k, v]) => `${k}: ${v}`).join(' • ')}
                        </p>
                      )}
                      <p className="mt-1 text-sm font-bold text-zinc-900 dark:text-zinc-50">
                        {formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                      </p>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="p-1.5 text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[28px] text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="p-1.5 text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remover
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Entrega vs Retirada */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Entrega ou Retirada
            </h2>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {settings.deliveryConfig.deliveryEnabled && (
                <button
                  type="button"
                  onClick={() => setFulfillmentType('delivery')}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    fulfillmentType === 'delivery'
                      ? 'border-brand bg-brand/10'
                      : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800'
                  }`}
                >
                  <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Entrega
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {breakdown.deliveryFee === 0 &&
                      settings.deliveryConfig.freeShippingThreshold
                        ? 'Frete grátis aplicado'
                        : settings.deliveryConfig.deliveryFee > 0
                        ? `Taxa fixa: ${formatCurrency(
                            settings.deliveryConfig.deliveryFee,
                            settings.currency
                          )}`
                        : 'Grátis'}
                    </p>
                    {settings.deliveryConfig.deliveryLeadTime && (
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {settings.deliveryConfig.deliveryLeadTime}
                      </p>
                    )}
                  </div>
                </button>
              )}

              {settings.deliveryConfig.pickupEnabled && (
                <button
                  type="button"
                  onClick={() => setFulfillmentType('pickup')}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    fulfillmentType === 'pickup'
                      ? 'border-brand bg-brand/10'
                      : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800'
                  }`}
                >
                  <Store className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Retirar no local
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Sem taxa de entrega
                    </p>
                    {settings.deliveryConfig.pickupAddress && (
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {settings.deliveryConfig.pickupAddress}
                      </p>
                    )}
                  </div>
                </button>
              )}
            </div>

            {fulfillmentType === 'delivery' ? (
              <div className="mt-4">
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Endereço completo para entrega *
                </label>
                <div className="relative mt-1">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Rua, número, complemento, bairro e referência"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              </div>
            ) : (
              settings.deliveryConfig.pickupAddress && (
                <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  <strong>Endereço de retirada:</strong> {settings.deliveryConfig.pickupAddress}
                  {settings.deliveryConfig.pickupNote && (
                    <span className="block mt-1">{settings.deliveryConfig.pickupNote}</span>
                  )}
                </div>
              )
            )}
          </section>

          {/* Forma de pagamento */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Forma de pagamento
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {availablePayments.map((pm) => {
                const selected = paymentMethod === pm.id;
                const Icon = pm.Icon;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-brand bg-brand/10'
                        : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${selected ? 'text-brand' : 'text-zinc-400'}`} />
                    <span className="mt-1.5 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {pm.label}
                    </span>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {pm.detail}
                    </span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'pix' && settings.paymentConfig.pixKey && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                    Chave PIX para pagamento após confirmação
                  </p>
                  <p className="truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {settings.paymentConfig.pixKey}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyPix()}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-800 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
                >
                  {pixCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {pixCopied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            )}
          </section>

          {/* Seus dados */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Seus dados
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Nome completo *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Seu nome"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  WhatsApp com DDD *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>
            <div className="mt-3">
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Observações (opcional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: horário preferido, embalagem para presente..."
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </section>
        </div>

        {/* Coluna direita: Cupom + Resumo */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-4">
            {/* Cupom */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
              <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
                <Tag className="h-4 w-4 text-brand" />
                Cupom de desconto
              </h3>
              {appliedCoupon ? (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Cupom <strong>{appliedCoupon.code}</strong> aplicado (
                    {appliedCoupon.type === 'percentage'
                      ? `-${appliedCoupon.value}%`
                      : `-${formatCurrency(appliedCoupon.value, settings.currency)}`}
                    )
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Remover
                  </button>
                </div>
              ) : (
                <div className="mt-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Ex: BEMVINDO10"
                      className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm uppercase focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <button
                      type="button"
                      disabled={applyingCoupon || !couponInput.trim()}
                      onClick={() => void handleApplyCoupon()}
                      className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      {applyingCoupon ? '...' : 'Aplicar'}
                    </button>
                  </div>
                  {couponError && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {couponError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Resumo financeiro */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
              <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                Resumo do pedido
              </h3>

              {breakdown.freeShippingRemaining !== null && fulfillmentType === 'delivery' && (
                <div className="mt-3 rounded-xl bg-zinc-50 p-3 text-xs dark:bg-zinc-950">
                  {breakdown.freeShippingRemaining === 0 ? (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Frete grátis conquistado!
                    </span>
                  ) : (
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Faltam{' '}
                      <strong>
                        {formatCurrency(breakdown.freeShippingRemaining, settings.currency)}
                      </strong>{' '}
                      para frete grátis.
                    </span>
                  )}
                </div>
              )}

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <dt>Subtotal</dt>
                  <dd>{formatCurrency(breakdown.subtotal, settings.currency)}</dd>
                </div>
                {breakdown.couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <dt>Cupom ({appliedCoupon?.code})</dt>
                    <dd>-{formatCurrency(breakdown.couponDiscount, settings.currency)}</dd>
                  </div>
                )}
                {breakdown.pixDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <dt>Desconto PIX ({settings.paymentConfig.pixDiscountPercent}%)</dt>
                    <dd>-{formatCurrency(breakdown.pixDiscount, settings.currency)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <dt>{fulfillmentType === 'delivery' ? 'Entrega' : 'Retirada'}</dt>
                  <dd>
                    {breakdown.deliveryFee > 0
                      ? formatCurrency(breakdown.deliveryFee, settings.currency)
                      : 'Grátis'}
                  </dd>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <dt className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Total
                  </dt>
                  <dd className="font-display text-2xl font-extrabold text-brand">
                    {formatCurrency(breakdown.total, settings.currency)}
                  </dd>
                </div>
              </dl>

              {formError && (
                <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <MessageCircle className="h-5 w-5" />
                {submitting ? 'Registrando pedido...' : 'Confirmar e Enviar via WhatsApp'}
              </button>

              <p className="mt-2.5 text-center text-[11px] text-zinc-500 dark:text-zinc-400">
                Você receberá um código para acompanhar o status do pedido em tempo real.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
