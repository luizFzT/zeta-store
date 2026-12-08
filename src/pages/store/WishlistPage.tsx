import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { ProductCard } from '../../components/store/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStore } from '../../context/StoreContext';
import { useWishlist } from '../../context/WishlistContext';

export function WishlistPage() {
  const { products, categories } = useStore();
  const { ids, clear } = useWishlist();

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const favoriteProducts = useMemo(
    () => products.filter((p) => ids.includes(p.id)),
    [products, ids]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            Meus Favoritos
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Itens salvos neste navegador para você comparar ou comprar depois.
          </p>
        </div>

        {favoriteProducts.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Limpar lista
          </button>
        )}
      </div>

      {favoriteProducts.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Nenhum produto favoritado ainda"
          description="Clique no coração dos produtos que mais gostar para guardá-los aqui."
          action={
            <Link
              to="/"
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
            >
              Explorar catálogo
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {favoriteProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              categoryName={p.categoryId ? categoryMap.get(p.categoryId) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
