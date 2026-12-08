import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Share2,
  ShoppingBag,
} from 'lucide-react';
import { ProductCard } from '../../components/store/ProductCard';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { QrCodeModal } from '../../components/ui/QrCodeModal';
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
import {
  calculateProductUnitPrice,
  getDefaultSelectedVariants,
} from '../../utils/pricing';
import { buildQuoteWhatsAppUrl } from '../../utils/whatsapp';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { adapter, settings, categories, products } = useStore();
  const { addItem, openDrawer } = useCart();
  const { has, toggle } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const fromContext = products.find((p) => p.slug === slug || p.id === slug) ?? null;
      const resolved = fromContext || (slug ? await adapter.getProductBySlug(slug) : null);
      if (!mounted) return;
      setProduct(resolved);
      if (resolved) {
        setSelectedVariants(getDefaultSelectedVariants(resolved));
        setActiveImage(0);
        setQuantity(1);
      }
      setLoading(false);
    }
    void load();
    return () => {
      mounted = false;
    };
  }, [slug, products, adapter]);

  const category = useMemo(
    () => categories.find((c) => c.id === product?.categoryId) ?? null,
    [categories, product]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
      .slice(0, 4);
  }, [products, product]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="space-y-4">
            <div className="h-6 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-24 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title="Produto não encontrado"
          description="O item pode ter sido removido ou está temporariamente indisponível."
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

  const unitPrice = calculateProductUnitPrice(product, selectedVariants);
  const discountPct = product.priceOnRequest
    ? 0
    : getDiscountPercent(product.price, product.compareAtPrice);
  const pixPrice = getPixPrice(unitPrice, settings.paymentConfig.pixDiscountPercent);
  const installment = getInstallmentText(
    unitPrice,
    settings.paymentConfig,
    settings.currency
  );
  const isOutOfStock = product.stockStatus === 'out_of_stock';
  const isFavorite = has(product.id);
  const productUrl =
    typeof window !== 'undefined' ? window.location.href : `/produto/${product.slug}`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: product.shortDescription || product.name,
          url: productUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(productUrl);
      showToast('Link do produto copiado!', 'success');
    } catch {
      // Usuário cancelou ou erro de clipboard
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock || product.priceOnRequest) return;
    addItem(product, selectedVariants, quantity);
    showToast(`${product.name} adicionado ao carrinho`, 'success');
    openDrawer();
  };

  const handleBuyNow = () => {
    if (isOutOfStock || product.priceOnRequest) return;
    addItem(product, selectedVariants, quantity);
    navigate('/carrinho');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Navegação */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition hover:text-brand dark:text-zinc-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao catálogo
        </Link>
        {category && (
          <Link
            to={`/?cat=${category.id}`}
            className="text-xs font-semibold uppercase tracking-wider text-zinc-500 hover:text-brand dark:text-zinc-400"
          >
            {category.name}
          </Link>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Galeria */}
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            {product.images[activeImage] ? (
              <img
                src={product.images[activeImage]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-5xl font-bold text-zinc-300 dark:text-zinc-700">
                {product.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === idx
                      ? 'border-brand'
                      : 'border-zinc-200 opacity-75 hover:opacity-100 dark:border-zinc-800'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações e Seleção */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            {discountPct > 0 && <Badge variant="brand">-{discountPct}% OFF</Badge>}
            {isOutOfStock && <Badge variant="danger">Esgotado</Badge>}
            {product.stockStatus === 'low_stock' && (
              <Badge variant="warning">Últimas unidades</Badge>
            )}
            {product.stockStatus === 'made_to_order' && (
              <Badge variant="brand">Sob encomenda</Badge>
            )}
            {product.badges.map((b) => (
              <Badge key={b}>{b}</Badge>
            ))}
          </div>

          {(product.brand || product.sku) && (
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {[product.brand, product.sku ? `SKU: ${product.sku}` : '']
                .filter(Boolean)
                .join(' • ')}
            </p>
          )}

          <h1 className="mt-1 font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            {product.name}
          </h1>

          {product.shortDescription && (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
              {product.shortDescription}
            </p>
          )}

          {/* Bloco de preço */}
          <div className="mt-5 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            {product.priceOnRequest ? (
              <div>
                <p className="font-display text-2xl font-extrabold text-brand">
                  Sob consulta / Orçamento
                </p>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Este item é personalizado ou cotado conforme quantidade e prazo.
                </p>
              </div>
            ) : (
              <div>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <p className="text-sm text-zinc-400 line-through">
                    De {formatCurrency(product.compareAtPrice, settings.currency)}
                  </p>
                )}
                <p className="font-display text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">
                  {formatCurrency(unitPrice, settings.currency)}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  {settings.paymentConfig.pixEnabled &&
                    settings.paymentConfig.pixDiscountPercent > 0 && (
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(pixPrice, settings.currency)} à vista no PIX (-
                        {settings.paymentConfig.pixDiscountPercent}%)
                      </span>
                    )}
                  {installment && (
                    <span className="text-zinc-500 dark:text-zinc-400">{installment}</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Grupos de variantes */}
          {product.variantGroups.length > 0 && (
            <div className="mt-5 space-y-4">
              {product.variantGroups.map((group) => (
                <div key={group.id}>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {group.name}:{' '}
                    <span className="text-zinc-900 dark:text-zinc-100">
                      {selectedVariants[group.name]}
                    </span>
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {group.options.map((opt) => {
                      const active = selectedVariants[group.name] === opt.label;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!opt.inStock}
                          onClick={() =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [group.name]: opt.label,
                            }))
                          }
                          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                            !opt.inStock
                              ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 line-through dark:border-zinc-800 dark:bg-zinc-900'
                              : active
                              ? 'border-brand bg-brand/15 text-brand'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
                          }`}
                        >
                          {opt.label}
                          {opt.priceDelta !== 0 && (
                            <span className="ml-1 opacity-75">
                              ({opt.priceDelta > 0 ? '+' : ''}
                              {formatCurrency(opt.priceDelta, settings.currency)})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantidade + CTAs */}
          <div className="mt-6 space-y-3">
            {!product.priceOnRequest && !isOutOfStock && (
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"
                    aria-label="Diminuir quantidade"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[36px] text-center text-sm font-bold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-3 text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"
                    aria-label="Aumentar quantidade"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-brand-fg shadow-sm transition hover:bg-brand-hover"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Adicionar ao carrinho
                </button>
              </div>
            )}

            {product.priceOnRequest ? (
              <a
                href={buildQuoteWhatsAppUrl(product, selectedVariants, settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Solicitar orçamento no WhatsApp
              </a>
            ) : (
              !isOutOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Check className="h-4 w-4 text-emerald-500" />
                  Comprar agora e ir ao checkout
                </button>
              )
            )}

            {/* Ações secundárias */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const added = toggle(product.id);
                  showToast(
                    added ? 'Salvo nos favoritos' : 'Removido dos favoritos',
                    'info'
                  );
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  isFavorite
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                {isFavorite ? 'Favoritado' : 'Favoritar'}
              </button>

              <button
                type="button"
                onClick={() => void handleShare()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                <Share2 className="h-3.5 w-3.5" />
                Compartilhar
              </button>

              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                <QrCode className="h-3.5 w-3.5" />
                QR Code
              </button>
            </div>
          </div>

          {/* Descrição detalhada */}
          {product.description && (
            <div className="mt-7 border-t border-zinc-200 pt-5 dark:border-zinc-800">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Detalhes do produto
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Produtos relacionados */}
      {related.length > 0 && (
        <section className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Você também pode gostar
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                categoryName={category?.name}
              />
            ))}
          </div>
        </section>
      )}

      <QrCodeModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title={product.name}
        subtitle="Escaneie para abrir este produto"
        url={productUrl}
        filename={`qr-${product.slug}.png`}
      />
    </div>
  );
}
