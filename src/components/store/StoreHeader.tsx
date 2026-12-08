import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Heart,
  Info,
  Moon,
  PackageSearch,
  Search,
  ShoppingBag,
  Sun,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { useWishlist } from '../../context/WishlistContext';
import { getStoreOpenStatus } from '../../utils/businessHours';

interface StoreHeaderProps {
  onOpenPolicy: () => void;
}

export function StoreHeader({ onOpenPolicy }: StoreHeaderProps) {
  const { settings } = useStore();
  const { isDark, toggleTheme } = useTheme();
  const { totalItems, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const openStatus = getStoreOpenStatus(settings.businessHours);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Marca */}
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.storeName}
              className="h-9 w-9 shrink-0 rounded-xl object-cover ring-1 ring-zinc-200 dark:ring-zinc-800"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand font-display text-base font-extrabold text-brand-fg shadow-sm">
              {settings.storeName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-display text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-lg">
                {settings.storeName}
              </span>
              {settings.businessHours.enabled && (
                <span
                  title={openStatus.detail}
                  className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${
                    openStatus.isOpen
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      openStatus.isOpen ? 'bg-emerald-500' : 'bg-zinc-400'
                    }`}
                  />
                  {openStatus.isOpen ? 'Aberto' : 'Fechado'}
                </span>
              )}
            </div>
            {settings.slogan && (
              <p className="hidden truncate text-xs text-zinc-500 dark:text-zinc-400 sm:block">
                {settings.slogan}
              </p>
            )}
          </div>
        </Link>

        {/* Busca Desktop */}
        <form onSubmit={handleSearch} className="hidden max-w-md flex-1 md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value === '') navigate('/');
              }}
              placeholder="Buscar produtos, marcas ou código..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:bg-zinc-950"
            />
          </div>
        </form>

        {/* Ações */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/pedido"
            title="Acompanhar pedido"
            className="hidden items-center gap-1.5 rounded-xl border border-zinc-200 px-2.5 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 sm:inline-flex"
          >
            <PackageSearch className="h-4 w-4" />
            <span>Pedido</span>
          </Link>

          <button
            type="button"
            onClick={onOpenPolicy}
            title={settings.policyTitle || 'Políticas da loja'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            aria-label="Políticas e horários"
          >
            <Info className="h-4 w-4" />
          </button>

          <Link
            to="/favoritos"
            title="Favoritos"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            aria-label="Produtos favoritos"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            aria-label="Alternar tema claro ou escuro"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex h-9 items-center gap-2 rounded-xl bg-brand px-3 text-sm font-semibold text-brand-fg shadow-sm transition hover:bg-brand-hover"
            aria-label="Abrir carrinho"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Carrinho</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/25 px-1.5 text-xs font-bold">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
