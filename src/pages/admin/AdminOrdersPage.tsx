import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  FileDown,
  MapPin,
  MessageCircle,
  Search,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { generateOrderReceiptPDF } from '../../services/pdfService';
import type { Order, OrderStatus } from '../../types/store';
import { formatCurrency } from '../../utils/currency';
import {
  ORDER_STATUS_META,
  PAYMENT_LABELS,
  buildStatusNotificationUrl,
} from '../../utils/whatsapp';

const ALL_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminOrdersPage() {
  const { adapter, settings, refreshStore } = useStore();
  const { showToast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adapter.getOrders();
      setOrders(list);
      const drafts: Record<string, string> = {};
      for (const ord of list) {
        drafts[ord.id] = ord.trackingCode || '';
      }
      setTrackingDrafts(drafts);
    } finally {
      setLoading(false);
    }
  }, [adapter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q) {
        const hay = `${o.orderCode} ${o.customerName} ${o.customerPhone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    const updated = await adapter.updateOrderStatus(order.id, nextStatus);
    if (
      !order.stockDeducted &&
      (nextStatus === 'confirmed' ||
        nextStatus === 'preparing' ||
        nextStatus === 'shipped' ||
        nextStatus === 'delivered')
    ) {
      await adapter.deductStockForOrder(order.id);
      await refreshStore();
      showToast('Status atualizado e estoque baixado automaticamente.', 'success');
    } else {
      showToast(`Status alterado para ${ORDER_STATUS_META[nextStatus].label}`, 'success');
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...updated,
              stockDeducted:
                o.stockDeducted ||
                ['confirmed', 'preparing', 'shipped', 'delivered'].includes(nextStatus),
            }
          : o
      )
    );
  };

  const handleSaveTracking = async (order: Order) => {
    const code = trackingDrafts[order.id] ?? '';
    const updated = await adapter.updateOrderTracking(order.id, code);
    setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
    showToast('Código de rastreio salvo!', 'success');
  };

  const handleDelete = async (order: Order) => {
    if (!window.confirm(`Excluir pedido #${order.orderCode}?`)) return;
    await adapter.deleteOrder(order.id);
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    showToast('Pedido excluído.', 'info');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Pedidos</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Visualize todos os itens, atualize status (com baixa automática de estoque), envie notificações e gere recibos PDF.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, cliente ou telefone..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'all')}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <option value="all">Todos os status</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_META[st].label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-zinc-500">Carregando pedidos...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
          Nenhum pedido encontrado.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const trackingUrl = `${window.location.origin}/pedido/${order.orderCode}`;
            const notifyUrl = buildStatusNotificationUrl(
              order,
              order.status,
              settings,
              trackingUrl
            );

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-zinc-900 dark:text-zinc-50">
                        #{order.orderCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          ORDER_STATUS_META[order.status].badgeClass
                        }`}
                      >
                        {ORDER_STATUS_META[order.status].label}
                      </span>
                      {order.stockDeducted && (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          Estoque baixado
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                      {order.customerName}{' '}
                      <span className="font-normal text-zinc-500">• {order.customerPhone}</span>
                    </p>
                    <p className="text-xs text-zinc-500">
                      {new Date(order.createdAt).toLocaleString('pt-BR')} •{' '}
                      {PAYMENT_LABELS[order.paymentMethod]}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-display text-xl font-extrabold text-brand">
                      {formatCurrency(order.total, settings.currency)}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-zinc-500">
                      {order.fulfillmentType === 'delivery' ? (
                        <>
                          <Truck className="h-3.5 w-3.5" /> Entrega
                        </>
                      ) : (
                        <>
                          <Store className="h-3.5 w-3.5" /> Retirada
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Lista completa de itens */}
                <div className="mt-3 space-y-2">
                  {order.items.map((item, idx) => {
                    const variants = Object.entries(item.selectedVariants || {});
                    return (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-950"
                      >
                        <div className="flex items-center gap-2.5">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="h-9 w-9 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {item.quantity}x {item.name}
                            </p>
                            {variants.length > 0 && (
                              <p className="text-zinc-500">
                                {variants.map(([k, v]) => `${k}: ${v}`).join(' • ')}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="font-bold text-zinc-800 dark:text-zinc-200">
                          {item.priceOnRequest
                            ? 'Sob consulta'
                            : formatCurrency(item.unitPrice * item.quantity, settings.currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {(order.deliveryAddress || order.notes) && (
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-zinc-600 dark:text-zinc-400">
                    {order.deliveryAddress && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-brand" />
                        {order.deliveryAddress}
                      </span>
                    )}
                    {order.notes && <span>Obs: {order.notes}</span>}
                  </div>
                )}

                {/* Controles */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        void handleStatusChange(order, e.target.value as OrderStatus)
                      }
                      aria-label="Alterar status do pedido"
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={trackingDrafts[order.id] ?? ''}
                        onChange={(e) =>
                          setTrackingDrafts((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))
                        }
                        placeholder="Código de rastreio..."
                        className="w-36 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveTracking(order)}
                        title="Salvar rastreio"
                        className="rounded-xl border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={notifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Notificar Cliente
                    </a>
                    <button
                      type="button"
                      onClick={() => generateOrderReceiptPDF(order, settings)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      Recibo PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(order)}
                      className="rounded-xl p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-600"
                      title="Excluir pedido"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
