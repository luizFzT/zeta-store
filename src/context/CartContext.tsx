import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Coupon, Product } from '../types/store';
import {
  buildCartItemKey,
  calculateProductUnitPrice,
  getDefaultSelectedVariants,
} from '../utils/pricing';
import { useStore } from './StoreContext';

const CART_STORAGE_KEY = 'zeta_cart_v2';

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  appliedCoupon: Coupon | null;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    product: Product,
    selectedVariants?: Record<string, string>,
    quantity?: number
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  applyCouponCode: (code: string) => Promise<{ ok: boolean; reason?: string }>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { adapter, products } = useStore();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar
    }
  }, [items]);

  // Sincroniza dados do produto com o catálogo atual quando disponível
  useEffect(() => {
    if (products.length === 0) return;
    const byId = new Map(products.map((p) => [p.id, p]));
    setItems((prev) =>
      prev.map((item) => {
        const fresh = byId.get(item.product.id);
        if (!fresh) return item;
        return {
          ...item,
          product: fresh,
          unitPrice: calculateProductUnitPrice(fresh, item.selectedVariants),
        };
      })
    );
  }, [products]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    (
      product: Product,
      selectedVariants?: Record<string, string>,
      quantity = 1
    ) => {
      const variants = selectedVariants ?? getDefaultSelectedVariants(product);
      const key = buildCartItemKey(product.id, variants);
      const unitPrice = calculateProductUnitPrice(product, variants);
      const safeQty = Math.max(1, quantity);

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + safeQty, unitPrice } : i
          );
        }
        return [
          ...prev,
          {
            key,
            product,
            selectedVariants: variants,
            unitPrice,
            quantity: safeQty,
          },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity } : i))
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  }, [items]);

  const totalItems = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const applyCouponCode = useCallback(
    async (code: string) => {
      const result = await adapter.validateCoupon(code, subtotal);
      if (result.coupon) {
        setAppliedCoupon(result.coupon);
        return { ok: true };
      }
      return { ok: false, reason: result.reason || 'Cupom inválido ou expirado.' };
    },
    [adapter, subtotal]
  );

  const removeCoupon = useCallback(() => setAppliedCoupon(null), []);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        appliedCoupon,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyCouponCode,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider');
  return ctx;
}
