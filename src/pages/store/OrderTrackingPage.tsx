import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  FileDown,
  MessageCircle,
  Package,
  PackageSearch,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { generateOrderReceiptPDF } from '../../services/pdfService';
import type { Order, OrderStatus } from '../../types/store';
import { formatCurrency } from '../../utils/currency';
import {
  ORDER_STATUS_META,
  PAYMENT_LABELS,
  buildOrderWhatsAppUrl,
} from '../../utils/whatsapp';

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'pending', label: 'Recebido' },
  { key: 'confirmed', label: 'Confirmado' },
  { key: 'preparing', label: 'Preparando' },
  { key: 'shipped', label: 'Enviado' },
  { key: 'delivered', label: 'Entregue' },
];

export function OrderTrackingPage() {
  const { orderCode } = useParams<{ orderCode?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { adapter, adapterMode, settings } = useStore();
  const { showToast } = useToast();

  const [lookupInput, setLookupInput] = useState(orderCode || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(Boolean(orderCode));
  const [notFound, setNotFound] = useState(false);
  const [copiedTracking, setCopiedTracking] = useState(false);

  const justCreated = searchParams.get('created') === '1';

  useEffect(() => {
    if (!orderCode) {
      setOrder(null);
      setLoading(false);
      setNotFound(false);
      return;
    }

    let active = true;
    setLoading(true);
    setNotFound(false);
    setLookupInput(orderCode);

    adapter
      .getOrderByCode(orderCode)
      .then((res) => {
        if (!active) return;
        setOrder(res);
        setNotFound(!res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderCode, adapter]);

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/pedido/${encodeURIComponent(cleaned)}`);
  };

  const handleCopyTracking = async () => {
    if (!order?.trackingCode) return;
    try {
      await navigator.clipboard.writeText(order.trackingCode);
      setCopiedTracking(true);
      showToast('Código de rastreio copiado!', 'success');
      setTimeout(() => setCopiedTracking(false), 2000);
    } catch {
      // Ignorar
    }
  };

  const currentStep = order ? ORDER_STATUS_META[order.status].stepIndex : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-brand dark:text-zinc-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao catálogo
        </Link>
      </div>

      {/* Buscador de pedido */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="flex items-center gap-2 font-display text-xl font-extrabold text-zinc-900 dark:text-zinc-50">
          <PackageSearch className="h-5 w-5 text-brand" />
          Acompanhar Pedido
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Digite o código do pedido para consultar o status atualizado e o rastreamento.
        </p>

        <form onSubmit={handleLookup} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
              placeholder="Ex: ZS-DEMO01"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm font-semibold uppercase focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            Consultar
          </button>
        </form>

        {adapterMode === 'local' && !orderCode && (
          <p className="mt-2.5 text-xs text-zinc-500 dark:text-zinc-400">
            Dica do Modo Demo: experimente consultar{' '}
            <button
              type="button"
              onClick={() => navigate('/pedido/ZS-DEMO01')}
              className="font-semibold text-brand underline"
            >
              ZS-DEMO01
            </button>{' '}
            ou{' '}
            <button
              type="button"
              onClick={() => navigate('/pedido/ZS-DEMO02')}
              className="font-semibold text-brand underline"
            >
              ZS-DEMO02
            </button>
            .
          </p>
        )}
      </div>

      {loading && (
        <div className="mt-6 h-48 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      )}

      {!loading && notFound && (
        <div className="mt-6">
          <EmptyState
            title={`Pedido "${orderCode}" não encontrado`}
            description="Confira se o código foi digitado corretamente ou fale conosco no WhatsApp."
          />
        </div>
      )}

      {!loading && order && (
        <div className="mt-6 space-y-5">
          {justCreated && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="font-display text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    Pedido #{order.orderCode} registrado com sucesso!
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    Caso o WhatsApp não tenha aberto automaticamente, use o botão ao lado.
                  </p>
                </div>
              </div>
              <a
                href={buildOrderWhatsAppUrl(order, settings, window.location.href)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Abrir WhatsApp
              </a>
            </div>
          )}

          {/* Status & Stepper */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Pedido #{order.orderCode}
                </p>
                <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                  Realizado em{' '}
                  {new Date(order.createdAt).toLocaleDateString('pt-BR')} às{' '}
                  {new Date(order.createdAt).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${
                  ORDER_STATUS_META[order.status].badgeClass
                }`}
              >
                {ORDER_STATUS_META[order.status].label}
              </span>
            </div>

            {order.status === 'cancelled' ? (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">
                <XCircle className="h-5 w-5 shrink-0" />
                Este pedido foi cancelado. Entre em contato se tiver alguma dúvida.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-5 gap-2">
                {STEPS.map((step, idx) => {
                  const completed = idx <= currentStep;
                  return (
                    <div key={step.key} className="flex flex-col items-center text-center">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition ${
                          completed
                            ? 'border-brand bg-brand text-brand-fg'
                            : 'border-zinc-300 bg-zinc-100 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800'
                        }`}
                      >
                        {completed ? <Check className="h-4 w-4" /> : idx + 1}
                      </div>
                      <span
                        className={`mt-1.5 text-[11px] font-semibold ${
                          completed
                            ? 'text-zinc-900 dark:text-zinc-100'
                            : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {order.trackingCode && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center gap-2 text-sm">
                  <Truck className="h-4 w-4 text-brand" />
                  <span className="text-zinc-500">Rastreio:</span>
                  <strong className="font-mono text-zinc-900 dark:text-zinc-100">
                    {order.trackingCode}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyTracking()}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {copiedTracking ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copiar
                </button>
              </div>
            )}
          </div>

          {/* Itens & Resumo */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                <Package className="h-4 w-4 text-brand" />
                Itens do Pedido
              </h2>
              <button
                type="button"
                onClick={() => generateOrderReceiptPDF(order, settings)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <FileDown className="h-3.5 w-3.5" />
                Baixar Comprovante PDF
              </button>
            </div>

            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
              {order.items.map((item, idx) => {
                const variants = Object.entries(item.selectedVariants || {});
                return (
                  <li key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg object-cover bg-zinc-100"
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.quantity}x {item.name}
                        </p>
                        {variants.length > 0 && (
                          <p className="text-xs text-zinc-500">
                            {variants.map(([k, v]) => `${k}: ${v}`).join(' • ')}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {item.priceOnRequest
                        ? 'Sob consulta'
                        : formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-1.5 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
              <div className="flex justify-between text-zinc-500">
                <dt>Pagamento</dt>
                <dd>{PAYMENT_LABELS[order.paymentMethod]}</dd>
              </div>
              <div className="flex justify-between text-zinc-500">
                <dt>Modalidade</dt>
                <dd>{order.fulfillmentType === 'delivery' ? 'Entrega' : 'Retirada'}</dd>
              </div>
              {order.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <dt>Cupom ({order.couponCode})</dt>
                  <dd>-{formatCurrency(order.couponDiscount, settings.currency)}</dd>
                </div>
              )}
              {order.pixDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <dt>Desconto PIX</dt>
                  <dd>-{formatCurrency(order.pixDiscount, settings.currency)}</dd>
                </div>
              )}
              <div className="flex justify-between pt-2 font-display text-base font-extrabold text-zinc-900 dark:text-zinc-50">
                <dt>Total</dt>
                <dd className="text-brand">{formatCurrency(order.total, settings.currency)}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
