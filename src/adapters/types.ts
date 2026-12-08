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

export interface AdminSession {
  email: string;
  mode: 'local' | 'supabase';
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  items: Order['items'];
  fulfillmentType: Order['fulfillmentType'];
  deliveryAddress: string;
  notes: string;
  subtotal: number;
  couponCode: string | null;
  couponDiscount: number;
  pixDiscount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: Order['paymentMethod'];
}

export interface StoreAdapter {
  readonly mode: 'local' | 'supabase';

  // Leitura pública da vitrine
  getSettings(): Promise<StoreSettings>;
  getCategories(includeInactive?: boolean): Promise<Category[]>;
  getProducts(includeInactive?: boolean): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  validateCoupon(code: string, subtotal: number): Promise<{ coupon: Coupon | null; reason?: string }>;
  getOrderByCode(orderCode: string): Promise<Order | null>;

  // Checkout público
  createOrder(input: CreateOrderInput): Promise<Order>;
  incrementCouponUsage(couponId: string): Promise<void>;

  // Administração — Settings
  updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings>;

  // Administração — Categorias
  saveCategory(category: Omit<Category, 'id'> & { id?: string }): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  // Administração — Produtos
  saveProduct(
    product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  bulkCreateProducts(
    items: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]
  ): Promise<Product[]>;

  // Administração — Cupons
  getCoupons(): Promise<Coupon[]>;
  saveCoupon(coupon: Omit<Coupon, 'id' | 'createdAt' | 'currentUses'> & { id?: string; currentUses?: number }): Promise<Coupon>;
  deleteCoupon(id: string): Promise<void>;

  // Administração — Pedidos
  getOrders(status?: OrderStatus): Promise<Order[]>;
  updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order>;
  updateOrderTracking(orderId: string, trackingCode: string): Promise<Order>;
  deductStockForOrder(orderId: string): Promise<void>;
  deleteOrder(orderId: string): Promise<void>;

  // Mídia
  uploadImage(file: File, folder?: string): Promise<string>;

  // Autenticação Admin
  getAdminSession(): Promise<AdminSession | null>;
  signInAdmin(email?: string, password?: string): Promise<AdminSession>;
  signOutAdmin(): Promise<void>;

  // Demo & Backup
  getActiveDemoSegment(): DemoSegment;
  loadDemoSegment(segment: DemoSegment): Promise<void>;
  exportBackup(): Promise<StoreBackupPayload>;
  importBackup(payload: StoreBackupPayload): Promise<void>;
}
