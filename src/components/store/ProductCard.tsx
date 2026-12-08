import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, MessageCircle, Plus, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types/store';
import {
  formatCurrency,
  getDiscountPercent,
  getInstallmentText,
  getPixPrice,
} from '../../utils/currency';
import { Badge } from '../ui/Badge';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const { settings } = useStore();
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const { showToast } = useToast();
  const [justAdded, setJustAdded] = useState(false);

  const isFavorite = has(product.id);
  const discountPct = product.priceOnRequest
    ? 0
    : getDiscountPercent(product.price, product.compareAtPrice);
  const pixDiscount = settings.paymentConfig.pixDiscountPercent ?? 0;
  const pixPrice = getPixPrice(product.price, pixDiscount);
  const installment = getInstallmentText(
    product.price,
    settings.paymentConfig,
    settings.currency
  );
  const isOutOfStock = product.stockStatus === 'out_of_stock';
  const hasVariants = product.variantGroups.length > 0;

  const handleQuickAdd = () => {
    if (isOutOfStock || product.priceOnRequest) return;
    addItem(product);
    setJustAdded(true);
    showToast(`${product.name} adicionado ao carrinho`, 'success');
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleToggleFav = () => {
    const added = toggle(product.id);
    showToast(
      added ? 'Adicionado aos favoritos' : 'Removido dos favoritos',
      'info'
    );
  };

  const mainImage = product.images[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      {/* Imagem */}
      <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-950">
        <Link to={`/produto/${product.slug}`} className="block h-full w-full">
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.name}
              loading="lazy"
              className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
                isOutOfStock ? 'opacity-50 grayscale' : ''
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 text-3xl font-bold text-zinc-400 dark:from-zinc-800 dark:to-zinc-900 dark:text-zinc-600">
              {product.name.charAt(0).toUpperCase()}
            </div>
          )}
        </Link>

        {/* Badges top-left */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5 pr-10">
          {discountPct > 0 && (
            <Badge variant="brand">-{discountPct}%</Badge>
          )}
          {isOutOfStock && <Badge variant="danger">Esgotado</Badge>}
          {!isOutOfStock && product.stockStatus === 'low_stock' && (
            <Badge variant="warning">Últimas un.</Badge>
          )}
          {product.badges.slice(0, 2).map((b) => (
            <Badge key={b} variant="neutral" className="backdrop-blur-sm">
              {b}
            </Badge>
          ))}
        </div>

        {/* Favorito top-right */}
        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            isFavorite
              ? 'border-rose-500/40 bg-rose-500 text-white'
              : 'border-zinc-200/80 bg-white/85 text-zinc-600 hover:text-rose-500 dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:text-zinc-300'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {(product.brand || categoryName) && (
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {[product.brand, categoryName].filter(Boolean).join(' • ')}
          </p>
        )}

        <Link
          to={`/produto/${product.slug}`}
          className="mt-1 line-clamp-2 font-display text-sm font-bold leading-snug text-zinc-900 transition hover:text-brand dark:text-zinc-50 sm:text-base"
        >
          {product.name}
        </Link>

        {product.shortDescription && (
          <p className="mt-1 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
            {product.shortDescription}
          </p>
        )}

        {/* Preço */}
        <div className="mt-auto pt-3">
          {product.priceOnRequest ? (
            <div className="space-y-0.5">
              <p className="font-display text-base font-bold text-brand sm:text-lg">
                Sob consulta
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Orçamento personalizado no WhatsApp
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <p className="text-xs text-zinc-400 line-through">
                  {formatCurrency(product.compareAtPrice, settings.currency)}
                </p>
              )}
              <p className="font-display text-lg font-extrabold text-zinc-900 dark:text-zinc-50 sm:text-xl">
                {formatCurrency(product.price, settings.currency)}
              </p>
              {settings.paymentConfig.pixEnabled && pixDiscount > 0 ? (
                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(pixPrice, settings.currency)} no PIX (-{pixDiscount}%)
                </p>
              ) : installment ? (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {installment}
                </p>
              ) : null}
            </div>
          )}

          {/* Botões */}
          <div className="mt-3 flex items-center gap-2">
            {isOutOfStock ? (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-zinc-200 bg-zinc-100 py-2 text-xs font-semibold text-zinc-400 dark:border-zinc-800 dark:bg-zinc-800"
              >
                Indisponível
              </button>
            ) : product.priceOnRequest ? (
              <Link
                to={`/produto/${product.slug}`}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-brand-fg transition hover:bg-brand-hover"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Solicitar orçamento
              </Link>
            ) : hasVariants ? (
              <>
                <Link
                  to={`/produto/${product.slug}`}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-brand-fg transition hover:bg-brand-hover"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Escolher opções
                </Link>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  title="Adicionar opção padrão ao carrinho"
                  aria-label={`Adicionar ${product.name} ao carrinho`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition hover:border-brand hover:text-brand dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {justAdded ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleQuickAdd}
                className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  justAdded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-brand text-brand-fg hover:bg-brand-hover'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Adicionado
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Adicionar
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
