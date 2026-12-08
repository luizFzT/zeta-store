import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Order, Product } from '../../types/store';
import { formatCurrency } from '../../utils/currency';
import { ORDER_STATUS_META } from '../../utils/whatsapp';

export function AdminDashboardPage() {
  const { adapter, settings } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([adapter.getOrders(), adapter.getProducts(true)])
      .then(([ords, prods]) => {
        if (!active) return;
        setOrders(ords);
        setProducts(prods);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adapter]);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((acc, o) => acc + o.total, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const avgTicket = validOrders.length > 0 ? revenue / validOrders.length : 0;
    const activeProducts = products.filter((p) => p.active).length;
    const lowStock = products.filter(
      (p) =>
        p.active &&
        (p.stockStatus === 'low_stock' ||
          p.stockStatus === 'out_of_stock' ||
          (p.trackStock && p.stockQuantity !== null && p.stockQuantity <= 3))
    );

    return {
      revenue,
      pendingCount,
      totalOrders: orders.length,
      avgTicket,
      activeProducts,
      lowStock,
    };
  }, [orders, products]);

  // Série dos últimos 7 dias
  const last7Days = useMemo(() => {
    const days: { key: string; label: string; revenue: number; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
      days.push({ key, label, revenue: 0, count: 0 });
    }

    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      const dayKey = o.createdAt.slice(0, 10);
      const bucket = days.find((d) => d.key === dayKey);
      if (bucket) {
        bucket.revenue += o.total;
        bucket.count += 1;
      }
    }
    return days;
  }, [orders]);

  const maxDayRevenue = Math.max(1, ...last7Days.map((d) => d.revenue));

  // Top produtos por quantidade pedida
  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      for (const item of o.items) {
        const cur = map.get(item.productId) || {
          name: item.name,
          qty: 0,
          revenue: 0,
        };
        cur.qty += item.quantity;
        cur.revenue += item.unitPrice * item.quantity;
        map.set(item.productId, cur);
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders]);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            Dashboard
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Visão geral de vendas, pedidos e saúde do catálogo.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            to="/admin/produtos"
            className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-brand-fg hover:bg-brand-hover"
          >
            Gerenciar Produtos
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Faturamento
            </span>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            {formatCurrency(metrics.revenue, settings.currency)}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Ticket médio: {formatCurrency(metrics.avgTicket, settings.currency)}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Pedidos Pendentes
            </span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            {metrics.pendingCount}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Total acumulado: {metrics.totalOrders} pedidos
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Produtos Ativos
            </span>
            <Package className="h-4 w-4 text-brand" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            {metrics.activeProducts}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Cadastrados no total: {products.length}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Alertas de Estoque
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            {metrics.lowStock.length}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {metrics.lowStock.length > 0
              ? 'Itens com estoque baixo ou esgotado'
              : 'Estoque saudável'}
          </p>
        </div>
      </div>

      {/* Gráfico 7 dias + Top produtos */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <TrendingUp className="h-4 w-4 text-brand" />
              Movimento dos últimos 7 dias
            </h2>
          </div>

          <div className="mt-6 flex h-44 items-end gap-2 sm:gap-4">
            {last7Days.map((day) => {
              const heightPct = Math.max(8, Math.round((day.revenue / maxDayRevenue) * 100));
              return (
                <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] font-semibold text-zinc-500">
                    {day.count > 0 ? `${day.count}p` : ''}
                  </span>
                  <div className="flex h-28 w-full items-end justify-center">
                    <div
                      title={`${day.label}: ${formatCurrency(day.revenue, settings.currency)}`}
                      className="w-full max-w-[36px] rounded-t-lg bg-brand/85 transition-all hover:bg-brand"
                      style={{ height: `${day.revenue > 0 ? heightPct : 6}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium capitalize text-zinc-500">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5">
          <h2 className="font-display text-base font-bold">Mais pedidos</h2>
          {topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">Ainda não há pedidos registrados.</p>
          ) : (
            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
              {topProducts.map((tp, idx) => (
                <li key={`${tp.name}-${idx}`} className="flex items-center justify-between py-2.5">
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {tp.name}
                    </p>
                    <p className="text-xs text-zinc-500">{tp.qty} un. pedidas</p>
                  </div>
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                    {formatCurrency(tp.revenue, settings.currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Pedidos recentes */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <ShoppingBag className="h-4 w-4 text-brand" />
            Pedidos Recentes
          </h2>
          <Link
            to="/admin/pedidos"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            Ver todos
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">Nenhum pedido registrado.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-800">
                <tr>
                  <th className="py-2 pr-4">Código</th>
                  <th className="py-2 pr-4">Cliente</th>
                  <th className="py-2 pr-4">Itens</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {orders.slice(0, 5).map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-bold">#{ord.orderCode}</td>
                    <td className="py-3 pr-4">{ord.customerName}</td>
                    <td className="py-3 pr-4 text-xs text-zinc-500">
                      {ord.items.reduce((a, i) => a + i.quantity, 0)} item(ns)
                    </td>
                    <td className="py-3 pr-4 font-semibold">
                      {formatCurrency(ord.total, settings.currency)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          ORDER_STATUS_META[ord.status].badgeClass
                        }`}
                      >
                        {ORDER_STATUS_META[ord.status].label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
