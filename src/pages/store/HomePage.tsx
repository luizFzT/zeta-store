import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from 'lucide-react';
import { ProductCard } from '../../components/store/ProductCard';
import { ProductCardSkeleton } from '../../components/store/ProductCardSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { DynamicIcon } from '../../components/ui/IconPicker';
import { useStore } from '../../context/StoreContext';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';

export function HomePage() {
  const { settings, categories, products, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    searchParams.get('cat')
  );
  const [searchTerm, setSearchTerm] = useState<string>(searchParams.get('q') || '');
  const [onlyPromo, setOnlyPromo] = useState<boolean>(searchParams.get('promo') === '1');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showFilters, setShowFilters] = useState<boolean>(false);

  // Sincroniza busca/promo vindas de links do Header ou AnnouncementBar
  useEffect(() => {
    const q = searchParams.get('q') || '';
    const promo = searchParams.get('promo') === '1';
    const cat = searchParams.get('cat');
    setSearchTerm(q);
    if (promo) setOnlyPromo(true);
    if (cat) setSelectedCategoryId(cat);
  }, [searchParams]);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const countByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      if (p.categoryId) {
        counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
      }
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    const list = products.filter((p) => {
      if (selectedCategoryId && p.categoryId !== selectedCategoryId) return false;
      if (onlyPromo && (!p.compareAtPrice || p.compareAtPrice <= p.price || p.priceOnRequest)) {
        return false;
      }
      if (onlyInStock && p.stockStatus === 'out_of_stock') return false;
      if (min !== null && !Number.isNaN(min) && (p.priceOnRequest || p.price < min)) {
        return false;
      }
      if (max !== null && !Number.isNaN(max) && (p.priceOnRequest || p.price > max)) {
        return false;
      }
      if (term) {
        const haystack = [
          p.name,
          p.brand,
          p.sku,
          p.shortDescription,
          p.badges.join(' '),
          p.categoryId ? categoryMap.get(p.categoryId) || '' : '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        if (a.priceOnRequest !== b.priceOnRequest) return a.priceOnRequest ? 1 : -1;
        return a.price - b.price;
      }
      if (sortBy === 'price_desc') {
        if (a.priceOnRequest !== b.priceOnRequest) return a.priceOnRequest ? 1 : -1;
        return b.price - a.price;
      }
      if (sortBy === 'name_asc') {
        return a.name.localeCompare(b.name, 'pt-BR');
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [
    products,
    selectedCategoryId,
    onlyPromo,
    onlyInStock,
    minPrice,
    maxPrice,
    searchTerm,
    sortBy,
    categoryMap,
  ]);

  const hasActiveFilters = Boolean(
    selectedCategoryId || searchTerm || onlyPromo || onlyInStock || minPrice || maxPrice
  );

  const resetFilters = () => {
    setSelectedCategoryId(null);
    setSearchTerm('');
    setOnlyPromo(false);
    setOnlyInStock(false);
    setMinPrice('');
    setMaxPrice('');
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero compacto */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white px-5 py-7 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand/10 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            <Sparkles className="h-3.5 w-3.5" />
            {settings.slogan || settings.storeName}
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            {settings.heroTitle}
          </h1>

          {settings.heroSubtitle && (
            <p className="mt-2.5 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
              {settings.heroSubtitle}
            </p>
          )}
        </div>

        {settings.heroBadges.length > 0 && (
          <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
            {settings.heroBadges.map((badge, idx) => (
              <div
                key={`${badge.title}-${idx}`}
                className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <DynamicIcon name={badge.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100 sm:text-sm">
                    {badge.title}
                  </p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {badge.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Busca Mobile */}
      <div className="mt-5 md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar produtos, marcas ou código..."
            className="w-full rounded-2xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Categorias */}
      <nav aria-label="Categorias" className="mt-6">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategoryId(null)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              selectedCategoryId === null
                ? 'border-brand bg-brand text-brand-fg shadow-sm'
                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            <span>Todos</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                selectedCategoryId === null
                  ? 'bg-white/20'
                  : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
              }`}
            >
              {products.length}
            </span>
          </button>

          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            const count = countByCategory.get(cat.id) || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'border-brand bg-brand text-brand-fg shadow-sm'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                <DynamicIcon name={cat.icon} className="h-3.5 w-3.5" />
                <span>{cat.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    active
                      ? 'bg-white/20'
                      : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toolbar de ordenação e filtros */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {selectedCategoryId ? categoryMap.get(selectedCategoryId) : 'Catálogo'}
          </h2>
          <span className="rounded-full bg-zinc-200/80 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {filteredProducts.length}
          </span>

          <button
            type="button"
            onClick={() => setOnlyPromo((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              onlyPromo
                ? 'border-brand bg-brand/15 text-brand'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
            }`}
          >
            <Tag className="h-3 w-3" />
            Promoções
          </button>

          <button
            type="button"
            onClick={() => setOnlyInStock((v) => !v)}
            className={`hidden items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition sm:inline-flex ${
              onlyInStock
                ? 'border-brand bg-brand/15 text-brand'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
            }`}
          >
            Em estoque
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              showFilters
                ? 'border-brand bg-brand/10 text-brand'
                : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros
          </button>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Ordenar produtos"
              className="rounded-xl border border-zinc-200 bg-white py-2 pl-8 pr-3 text-xs font-semibold text-zinc-700 focus:border-brand focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <option value="featured">Destaques</option>
              <option value="price_asc">Menor preço</option>
              <option value="price_desc">Maior preço</option>
              <option value="name_asc">Nome (A-Z)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              title="Limpar filtros"
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Limpar</span>
            </button>
          )}
        </div>
      </div>

      {/* Painel expansível de filtros avançados */}
      {showFilters && (
        <div className="mt-3 grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Preço mínimo
            </label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0,00"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Preço máximo
            </label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Sem limite"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="flex items-end gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 sm:hidden">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="accent-brand"
              />
              Somente em estoque
            </label>
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Resetar filtros
            </button>
          </div>
        </div>
      )}

      {/* Grid de produtos */}
      <section className="mt-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title="Nenhum produto encontrado"
            description="Tente remover alguns filtros ou buscar por outro termo."
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
                >
                  Mostrar todos os produtos
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                categoryName={prod.categoryId ? categoryMap.get(prod.categoryId) : undefined}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
