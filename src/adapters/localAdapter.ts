import type {
  Category,
  Coupon,
  DemoSegment,
  Order,
  OrderStatus,
  Product,
  StoreBackupPayload,
  StoreSettings,
} from '../types/store';
import { validateCouponForSubtotal } from '../utils/pricing';
import { generateId, generateOrderCode, slugify } from '../utils/slug';
import { getDemoBundle } from './demoSeeds';
import type { AdminSession, CreateOrderInput, StoreAdapter } from './types';

const KEYS = {
  SEGMENT: 'zeta_v2_demo_segment',
  SETTINGS: 'zeta_v2_settings',
  CATEGORIES: 'zeta_v2_categories',
  PRODUCTS: 'zeta_v2_products',
  COUPONS: 'zeta_v2_coupons',
  ORDERS: 'zeta_v2_orders',
  ADMIN_SESSION: 'zeta_v2_admin_session',
};

const memoryFallback = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {
    // Fallback em memória
  }
  return memoryFallback.get(key) ?? null;
}

function writeRaw(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
      return;
    }
  } catch {
    // Fallback em memória caso localStorage falhe ou lote
  }
  memoryFallback.set(key, value);
}

function removeRaw(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignorar
  }
  memoryFallback.delete(key);
}

function readJson<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  writeRaw(key, JSON.stringify(value));
}

function ensureSeeded(): void {
  if (readRaw(KEYS.SETTINGS)) return;
  const bundle = getDemoBundle('general');
  writeRaw(KEYS.SEGMENT, bundle.segment);
  writeJson(KEYS.SETTINGS, bundle.settings);
  writeJson(KEYS.CATEGORIES, bundle.categories);
  writeJson(KEYS.PRODUCTS, bundle.products);
  writeJson(KEYS.COUPONS, bundle.coupons);
  writeJson(KEYS.ORDERS, bundle.orders);
}

async function compressImageToDataUrl(file: File): Promise<string> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 900;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

export class LocalStoreAdapter implements StoreAdapter {
  readonly mode = 'local' as const;

  async getSettings(): Promise<StoreSettings> {
    ensureSeeded();
    const fallback = getDemoBundle('general').settings;
    return readJson<StoreSettings>(KEYS.SETTINGS, fallback);
  }

  async getCategories(includeInactive = false): Promise<Category[]> {
    ensureSeeded();
    const all = readJson<Category[]>(KEYS.CATEGORIES, []);
    const list = includeInactive ? all : all.filter((c) => c.active);
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getProducts(includeInactive = false): Promise<Product[]> {
    ensureSeeded();
    const all = readJson<Product[]>(KEYS.PRODUCTS, []);
    const list = includeInactive ? all : all.filter((p) => p.active);
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const products = await this.getProducts(false);
    return products.find((p) => p.slug === slug || p.id === slug) ?? null;
  }

  async validateCoupon(
    code: string,
    subtotal: number
  ): Promise<{ coupon: Coupon | null; reason?: string }> {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { coupon: null, reason: 'Informe um código de cupom.' };
    const coupons = await this.getCoupons();
    const found = coupons.find((c) => c.code.toUpperCase() === normalized) ?? null;
    const check = validateCouponForSubtotal(found, subtotal);
    if (!check.valid) return { coupon: null, reason: check.reason };
    return { coupon: found };
  }

  async getOrderByCode(orderCode: string): Promise<Order | null> {
    ensureSeeded();
    const orders = readJson<Order[]>(KEYS.ORDERS, []);
    const normalized = orderCode.trim().toUpperCase();
    return orders.find((o) => o.orderCode.toUpperCase() === normalized) ?? null;
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    ensureSeeded();
    const orders = readJson<Order[]>(KEYS.ORDERS, []);
    const now = new Date().toISOString();
    let orderCode = generateOrderCode('ZS');
    while (orders.some((o) => o.orderCode === orderCode)) {
      orderCode = generateOrderCode('ZS');
    }

    const created: Order = {
      id: generateId('ord'),
      orderCode,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      items: input.items,
      fulfillmentType: input.fulfillmentType,
      deliveryAddress: input.deliveryAddress.trim(),
      notes: input.notes.trim(),
      subtotal: input.subtotal,
      couponCode: input.couponCode,
      couponDiscount: input.couponDiscount,
      pixDiscount: input.pixDiscount,
      deliveryFee: input.deliveryFee,
      total: input.total,
      paymentMethod: input.paymentMethod,
      status: 'pending',
      trackingCode: null,
      stockDeducted: false,
      createdAt: now,
      updatedAt: now,
    };

    writeJson(KEYS.ORDERS, [created, ...orders]);
    return created;
  }

  async incrementCouponUsage(couponId: string): Promise<void> {
    ensureSeeded();
    const coupons = readJson<Coupon[]>(KEYS.COUPONS, []);
    const updated = coupons.map((c) =>
      c.id === couponId ? { ...c, currentUses: c.currentUses + 1 } : c
    );
    writeJson(KEYS.COUPONS, updated);
  }

  async updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    const current = await this.getSettings();
    const next: StoreSettings = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    writeJson(KEYS.SETTINGS, next);
    return next;
  }

  async saveCategory(
    category: Omit<Category, 'id'> & { id?: string }
  ): Promise<Category> {
    ensureSeeded();
    const categories = readJson<Category[]>(KEYS.CATEGORIES, []);
    const slug = category.slug.trim() || slugify(category.name);

    if (category.id) {
      const existing = categories.find((c) => c.id === category.id);
      const updated: Category = {
        ...existing,
        ...category,
        id: category.id,
        slug,
      };
      writeJson(
        KEYS.CATEGORIES,
        categories.map((c) => (c.id === category.id ? updated : c))
      );
      return updated;
    }

    const created: Category = {
      ...category,
      id: generateId('cat'),
      slug,
    };
    writeJson(KEYS.CATEGORIES, [...categories, created]);
    return created;
  }

  async deleteCategory(id: string): Promise<void> {
    ensureSeeded();
    const categories = readJson<Category[]>(KEYS.CATEGORIES, []);
    writeJson(
      KEYS.CATEGORIES,
      categories.filter((c) => c.id !== id)
    );
    const products = readJson<Product[]>(KEYS.PRODUCTS, []);
    writeJson(
      KEYS.PRODUCTS,
      products.map((p) => (p.categoryId === id ? { ...p, categoryId: null } : p))
    );
  }

  async saveProduct(
    product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ): Promise<Product> {
    ensureSeeded();
    const products = readJson<Product[]>(KEYS.PRODUCTS, []);
    const now = new Date().toISOString();
    const baseSlug = product.slug.trim() || slugify(product.name);
    const duplicateSlug = products.some((p) => p.slug === baseSlug && p.id !== product.id);
    const finalSlug = duplicateSlug ? `${baseSlug}-${generateId('s').slice(-4)}` : baseSlug;

    if (product.id) {
      const existing = products.find((p) => p.id === product.id);
      const updated: Product = {
        ...product,
        id: product.id,
        slug: finalSlug,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      writeJson(
        KEYS.PRODUCTS,
        products.map((p) => (p.id === product.id ? updated : p))
      );
      return updated;
    }

    const created: Product = {
      ...product,
      id: generateId('prod'),
      slug: finalSlug,
      createdAt: now,
      updatedAt: now,
    };
    writeJson(KEYS.PRODUCTS, [created, ...products]);
    return created;
  }

  async deleteProduct(id: string): Promise<void> {
    ensureSeeded();
    const products = readJson<Product[]>(KEYS.PRODUCTS, []);
    writeJson(
      KEYS.PRODUCTS,
      products.filter((p) => p.id !== id)
    );
  }

  async bulkCreateProducts(
    items: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]
  ): Promise<Product[]> {
    const created: Product[] = [];
    for (const item of items) {
      created.push(await this.saveProduct(item));
    }
    return created;
  }

  async getCoupons(): Promise<Coupon[]> {
    ensureSeeded();
    return readJson<Coupon[]>(KEYS.COUPONS, []);
  }

  async saveCoupon(
    coupon: Omit<Coupon, 'id' | 'createdAt' | 'currentUses'> & {
      id?: string;
      currentUses?: number;
    }
  ): Promise<Coupon> {
    ensureSeeded();
    const coupons = readJson<Coupon[]>(KEYS.COUPONS, []);
    const code = coupon.code.trim().toUpperCase();

    if (coupon.id) {
      const existing = coupons.find((c) => c.id === coupon.id);
      const updated: Coupon = {
        ...coupon,
        id: coupon.id,
        code,
        currentUses: coupon.currentUses ?? existing?.currentUses ?? 0,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      writeJson(
        KEYS.COUPONS,
        coupons.map((c) => (c.id === coupon.id ? updated : c))
      );
      return updated;
    }

    if (coupons.some((c) => c.code.toUpperCase() === code)) {
      throw new Error(`Já existe um cupom com o código ${code}.`);
    }

    const created: Coupon = {
      ...coupon,
      id: generateId('cup'),
      code,
      currentUses: coupon.currentUses ?? 0,
      createdAt: new Date().toISOString(),
    };
    writeJson(KEYS.COUPONS, [created, ...coupons]);
    return created;
  }

  async deleteCoupon(id: string): Promise<void> {
    ensureSeeded();
    const coupons = readJson<Coupon[]>(KEYS.COUPONS, []);
    writeJson(
      KEYS.COUPONS,
      coupons.filter((c) => c.id !== id)
    );
  }

  async getOrders(status?: OrderStatus): Promise<Order[]> {
    ensureSeeded();
    const orders = readJson<Order[]>(KEYS.ORDERS, []);
    const filtered = status ? orders.filter((o) => o.status === status) : orders;
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    ensureSeeded();
    const orders = readJson<Order[]>(KEYS.ORDERS, []);
    let target: Order | null = null;
    const updated = orders.map((o) => {
      if (o.id !== orderId) return o;
      target = { ...o, status, updatedAt: new Date().toISOString() };
      return target;
    });
    if (!target) throw new Error('Pedido não encontrado.');
    writeJson(KEYS.ORDERS, updated);
    return target;
  }

  async updateOrderTracking(orderId: string, trackingCode: string): Promise<Order> {
    ensureSeeded();
    const orders = readJson<Order[]>(KEYS.ORDERS, []);
    let target: Order | null = null;
    const updated = orders.map((o) => {
      if (o.id !== orderId) return o;
      target = {
        ...o,
        trackingCode: trackingCode.trim() || null,
        updatedAt: new Date().toISOString(),
      };
      return target;
    });
    if (!target) throw new Error('Pedido não encontrado.');
    writeJson(KEYS.ORDERS, updated);
    return target;
  }

  async deductStockForOrder(orderId: string): Promise<void> {
    ensureSeeded();
    const orders = readJson<Order[]>(KEYS.ORDERS, []);
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.stockDeducted) return;

    const products = readJson<Product[]>(KEYS.PRODUCTS, []);
    const updatedProducts = products.map((prod) => {
      const boughtQty = target.items
        .filter((i) => i.productId === prod.id)
        .reduce((acc, i) => acc + i.quantity, 0);

      if (boughtQty <= 0 || !prod.trackStock || prod.stockQuantity === null) {
        return prod;
      }

      const nextQty = Math.max(0, prod.stockQuantity - boughtQty);
      const nextStatus =
        nextQty === 0
          ? 'out_of_stock'
          : nextQty <= 3
          ? 'low_stock'
          : prod.stockStatus;

      return {
        ...prod,
        stockQuantity: nextQty,
        stockStatus: nextStatus,
        updatedAt: new Date().toISOString(),
      };
    });

    writeJson(KEYS.PRODUCTS, updatedProducts);
    writeJson(
      KEYS.ORDERS,
      orders.map((o) =>
        o.id === orderId ? { ...o, stockDeducted: true, updatedAt: new Date().toISOString() } : o
      )
    );
  }

  async deleteOrder(orderId: string): Promise<void> {
    ensureSeeded();
    const orders = readJson<Order[]>(KEYS.ORDERS, []);
    writeJson(
      KEYS.ORDERS,
      orders.filter((o) => o.id !== orderId)
    );
  }

  async uploadImage(file: File): Promise<string> {
    return compressImageToDataUrl(file);
  }

  async getAdminSession(): Promise<AdminSession | null> {
    return readJson<AdminSession | null>(KEYS.ADMIN_SESSION, null);
  }

  async signInAdmin(email = 'admin@demo.local'): Promise<AdminSession> {
    const session: AdminSession = { email, mode: 'local' };
    writeJson(KEYS.ADMIN_SESSION, session);
    return session;
  }

  async signOutAdmin(): Promise<void> {
    removeRaw(KEYS.ADMIN_SESSION);
  }

  getActiveDemoSegment(): DemoSegment {
    ensureSeeded();
    const raw = readRaw(KEYS.SEGMENT) as DemoSegment | null;
    if (raw === 'fashion' || raw === 'cafe' || raw === 'tech' || raw === 'general') {
      return raw;
    }
    return 'general';
  }

  async loadDemoSegment(segment: DemoSegment): Promise<void> {
    const bundle = getDemoBundle(segment);
    writeRaw(KEYS.SEGMENT, bundle.segment);
    writeJson(KEYS.SETTINGS, bundle.settings);
    writeJson(KEYS.CATEGORIES, bundle.categories);
    writeJson(KEYS.PRODUCTS, bundle.products);
    writeJson(KEYS.COUPONS, bundle.coupons);
    writeJson(KEYS.ORDERS, bundle.orders);
  }

  async exportBackup(): Promise<StoreBackupPayload> {
    ensureSeeded();
    return {
      version: 2,
      exportedAt: new Date().toISOString(),
      settings: await this.getSettings(),
      categories: await this.getCategories(true),
      products: await this.getProducts(true),
      coupons: await this.getCoupons(),
      orders: await this.getOrders(),
    };
  }

  async importBackup(payload: StoreBackupPayload): Promise<void> {
    writeJson(KEYS.SETTINGS, payload.settings);
    writeJson(KEYS.CATEGORIES, payload.categories);
    writeJson(KEYS.PRODUCTS, payload.products);
    writeJson(KEYS.COUPONS, payload.coupons);
    if (payload.orders) {
      writeJson(KEYS.ORDERS, payload.orders);
    }
  }
}
