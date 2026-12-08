import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/currency';

export function CartDrawer() {
  const { settings } = useStore();
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const threshold = settings.deliveryConfig.freeShippingThreshold;
  const remaining =
    threshold && threshold > 0 ? Math.max(0, threshold - subtotal) : null;
  const progress =
    threshold && threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/55 backdrop-blur-sm"
      onClick={closeDrawer}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-zinc-950"
        onClick={(e) => e.stopPropagation()}
        aria-label="Carrinho lateral"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-brand" />
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Seu Carrinho ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Fechar carrinho"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barra de frete grátis */}
        {settings.deliveryConfig.deliveryEnabled && threshold && threshold > 0 && items.length > 0 && (
          <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <Truck className="h-4 w-4 text-brand" />
              {remaining === 0 ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Você ganhou frete grátis neste pedido!
                </span>
              ) : (
                <span>
                  Faltam{' '}
                  <strong>{formatCurrency(remaining ?? 0, settings.currency)}</strong>{' '}
                  para frete grátis
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Itens */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-zinc-300 dark:text-zinc-700" />
              <p className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Seu carrinho está vazio
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Explore o catálogo para adicionar produtos.
              </p>
              <button
                type="button"
                onClick={closeDrawer}
                className="mt-4 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
              >
                Ver produtos
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const variantEntries = Object.entries(item.selectedVariants);
                return (
                  <li
                    key={item.key}
                    className="flex gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
                      {item.product.images[0] ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm font-bold text-zinc-400">
                          {item.product.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/produto/${item.product.slug}`}
                        onClick={closeDrawer}
                        className="line-clamp-1 text-sm font-semibold text-zinc-900 hover:text-brand dark:text-zinc-100"
                      >
                        {item.product.name}
                      </Link>
                      {variantEntries.length > 0 && (
                        <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {variantEntries.map(([k, v]) => `${k}: ${v}`).join(' • ')}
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
                          <span className="min-w-[26px] text-center text-xs font-semibold">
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
                          className="rounded p-1 text-zinc-400 hover:text-rose-500"
                          aria-label="Remover item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Rodapé */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 p-5 dark:border-zinc-800">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">Subtotal</span>
              <span className="font-display text-lg font-extrabold text-zinc-900 dark:text-zinc-50">
                {formatCurrency(subtotal, settings.currency)}
              </span>
            </div>
            <Link
              to="/carrinho"
              onClick={closeDrawer}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-brand-fg shadow-sm transition hover:bg-brand-hover"
            >
              Ir para o Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
