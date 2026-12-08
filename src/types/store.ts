export type CurrencyCode = 'BRL' | 'USD' | 'EUR';
export type ThemeMode = 'light' | 'dark' | 'system';
export type DemoSegment = 'general' | 'fashion' | 'cafe' | 'tech';
export type PaymentMethod = 'pix' | 'debit' | 'credit' | 'cash' | 'quote';
export type FulfillmentType = 'delivery' | 'pickup';
export type StockStatus = 'in_stock' | 'low_stock' | 'made_to_order' | 'out_of_stock';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface BusinessHour {
  day: number; // 0 (Dom) a 6 (Sáb)
  label: string;
  enabled: boolean;
  open: string; // HH:mm
  close: string; // HH:mm
}

export interface BusinessHoursConfig {
  enabled: boolean;
  override: 'auto' | 'force_open' | 'force_closed';
  closedMessage: string;
  schedule: BusinessHour[];
}

export interface PaymentConfig {
  pixEnabled: boolean;
  pixKey: string;
  pixDiscountPercent: number;
  debitEnabled: boolean;
  creditEnabled: boolean;
  maxInstallments: number;
  cashEnabled: boolean;
  installmentNote: string;
}

export interface DeliveryConfig {
  deliveryEnabled: boolean;
  deliveryFee: number;
  freeShippingThreshold: number | null;
  deliveryLeadTime: string;
  pickupEnabled: boolean;
  pickupAddress: string;
  pickupNote: string;
}

export interface AnnouncementBarConfig {
  enabled: boolean;
  text: string;
  linkText?: string;
  linkUrl?: string;
}

export interface HeroBadge {
  icon: string;
  title: string;
  subtitle: string;
}

export interface StoreSettings {
  id: string;
  storeName: string;
  slogan: string;
  description: string;
  logoUrl: string | null;
  currency: CurrencyCode;
  themeMode: ThemeMode;
  primaryColor: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBadges: HeroBadge[];
  announcementBar: AnnouncementBarConfig;
  whatsapp: string;
  instagram: string;
  email: string;
  documentId: string;
  cityState: string;
  policyTitle: string;
  policyContent: string;
  whatsappFooterNote: string;
  paymentConfig: PaymentConfig;
  deliveryConfig: DeliveryConfig;
  businessHours: BusinessHoursConfig;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  imageUrl: string | null;
  sortOrder: number;
  active: boolean;
  defaultMargin: number | null;
}

export interface ProductVariantOption {
  id: string;
  label: string;
  priceDelta: number;
  inStock: boolean;
}

export interface ProductVariantGroup {
  id: string;
  name: string;
  required: boolean;
  options: ProductVariantOption[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  categoryId: string | null;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  costPrice: number | null;
  priceOnRequest: boolean;
  images: string[];
  variantGroups: ProductVariantGroup[];
  badges: string[];
  stockStatus: StockStatus;
  trackStock: boolean;
  stockQuantity: number | null;
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderValue: number | null;
  expiresAt: string | null;
  maxUses: number;
  currentUses: number;
  active: boolean;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  imageUrl: string | null;
  selectedVariants: Record<string, string>;
  quantity: number;
  unitPrice: number;
  priceOnRequest?: boolean;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  notes: string;
  subtotal: number;
  couponCode: string | null;
  couponDiscount: number;
  pixDiscount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  trackingCode: string | null;
  stockDeducted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  key: string;
  product: Product;
  selectedVariants: Record<string, string>;
  unitPrice: number;
  quantity: number;
}

export interface StoreBackupPayload {
  version: 2;
  exportedAt: string;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  coupons: Coupon[];
  orders?: Order[];
}
