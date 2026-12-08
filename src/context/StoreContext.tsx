import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getAdapterMode,
  getStoreAdapter,
  type DataAdapterMode,
  type StoreAdapter,
} from '../adapters';
import { getDemoBundle } from '../adapters/demoSeeds';
import type { Category, DemoSegment, Product, StoreSettings } from '../types/store';

interface StoreContextType {
  adapter: StoreAdapter;
  adapterMode: DataAdapterMode;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  loading: boolean;
  error: string | null;
  activeDemoSegment: DemoSegment;
  refreshStore: () => Promise<void>;
  switchDemoSegment: (segment: DemoSegment) => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);

const initialSettings = getDemoBundle('general').settings;

export function StoreProvider({ children }: { children: ReactNode }) {
  const adapter = getStoreAdapter();
  const adapterMode = getAdapterMode();

  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDemoSegment, setActiveDemoSegment] = useState<DemoSegment>(() =>
    adapter.getActiveDemoSegment()
  );

  const refreshStore = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextSettings, nextCats, nextProds] = await Promise.all([
        adapter.getSettings(),
        adapter.getCategories(false),
        adapter.getProducts(false),
      ]);
      setSettings(nextSettings);
      setCategories(nextCats);
      setProducts(nextProds);
      setActiveDemoSegment(adapter.getActiveDemoSegment());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao carregar catálogo.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [adapter]);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  useEffect(() => {
    document.title = settings.slogan
      ? `${settings.storeName} | ${settings.slogan}`
      : settings.storeName;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && settings.description) {
      metaDesc.setAttribute('content', settings.description);
    }
  }, [settings]);

  const switchDemoSegment = useCallback(
    async (segment: DemoSegment) => {
      await adapter.loadDemoSegment(segment);
      setActiveDemoSegment(segment);
      // Limpa preferência manual de tema para refletir o preset do segmento
      try {
        localStorage.removeItem('zeta_theme_mode');
      } catch {
        // Ignorar
      }
      await refreshStore();
    },
    [adapter, refreshStore]
  );

  return (
    <StoreContext.Provider
      value={{
        adapter,
        adapterMode,
        settings,
        categories,
        products,
        loading,
        error,
        activeDemoSegment,
        refreshStore,
        switchDemoSegment,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextType {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore deve ser usado dentro de StoreProvider');
  return ctx;
}
