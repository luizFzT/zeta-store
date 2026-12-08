import { STORAGE_BUCKET, supabase } from '../lib/supabase';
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
import { generateOrderCode, slugify } from '../utils/slug';
import { getDemoBundle } from './demoSeeds';
import type { AdminSession, CreateOrderInput, StoreAdapter } from './types';

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase não está configurado neste ambiente.');
  }
  return supabase;
}

function mapSettingsFromDb(row: Record<string, unknown>): StoreSettings {
  const fallback = getDemoBundle('general').settings;
  return {
    id: String(row.id ?? 'default'),
    storeName: String(row.store_name ?? fallback.storeName),
    slogan: String(row.slogan ?? ''),
    description: String(row.description ?? ''),
    logoUrl: (row.logo_url as string | null) ?? null,
    currency: (row.currency as StoreSettings['currency']) ?? 'BRL',
    themeMode: (row.theme_mode as StoreSettings['themeMode']) ?? 'light',
    primaryColor: String(row.primary_color ?? fallback.primaryColor),
    heroTitle: String(row.hero_title ?? fallback.heroTitle),
    heroSubtitle: String(row.hero_subtitle ?? fallback.heroSubtitle),
    heroBadges: Array.isArray(row.hero_badges) ? (row.hero_badges as StoreSettings['heroBadges']) : fallback.heroBadges,
    announcementBar: (row.announcement_bar as StoreSettings['announcementBar']) ?? fallback.announcementBar,
    whatsapp: String(row.whatsapp ?? ''),
    instagram: String(row.instagram ?? ''),
    email: String(row.email ?? ''),
    documentId: String(row.document_id ?? ''),
    cityState: String(row.city_state ?? ''),
    policyTitle: String(row.policy_title ?? fallback.policyTitle),
    policyContent: String(row.policy_content ?? fallback.policyContent),
    whatsappFooterNote: String(row.whatsapp_footer_note ?? ''),
    paymentConfig: (row.payment_config as StoreSettings['paymentConfig']) ?? fallback.paymentConfig,
    deliveryConfig: (row.delivery_config as StoreSettings['deliveryConfig']) ?? fallback.deliveryConfig,
    businessHours: (row.business_hours as StoreSettings['businessHours']) ?? fallback.businessHours,
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapCategoryFromDb(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    icon: String(row.icon ?? 'Package'),
    imageUrl: (row.image_url as string | null) ?? null,
    sortOrder: Number(row.sort_order ?? 0),
    active: Boolean(row.active ?? true),
    defaultMargin: row.default_margin !== null && row.default_margin !== undefined ? Number(row.default_margin) : null,
  };
}

function mapProductFromDb(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sku: String(row.sku ?? ''),
    brand: String(row.brand ?? ''),
    categoryId: (row.category_id as string | null) ?? null,
    shortDescription: String(row.short_description ?? ''),
    description: String(row.description ?? ''),
    price: Number(row.price ?? 0),
    compareAtPrice: row.compare_at_price !== null && row.compare_at_price !== undefined ? Number(row.compare_at_price) : null,
    costPrice: row.cost_price !== null && row.cost_price !== undefined ? Number(row.cost_price) : null,
    priceOnRequest: Boolean(row.price_on_request ?? false),
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    variantGroups: Array.isArray(row.variant_groups) ? (row.variant_groups as Product['variantGroups']) : [],
    badges: Array.isArray(row.badges) ? (row.badges as string[]) : [],
    stockStatus: (row.stock_status as Product['stockStatus']) ?? 'in_stock',
    trackStock: Boolean(row.track_stock ?? false),
    stockQuantity: row.stock_quantity !== null && row.stock_quantity !== undefined ? Number(row.stock_quantity) : null,
    featured: Boolean(row.featured ?? false),
    active: Boolean(row.active ?? true),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapCouponFromDb(row: Record<string, unknown>): Coupon {
  return {
    id: String(row.id),
    code: String(row.code),
    type: (row.type as Coupon['type']) ?? 'percentage',
    value: Number(row.value ?? 0),
    minOrderValue: row.min_order_value !== null && row.min_order_value !== undefined ? Number(row.min_order_value) : null,
    expiresAt: (row.expires_at as string | null) ?? null,
    maxUses: Number(row.max_uses ?? 100),
    currentUses: Number(row.current_uses ?? 0),
    active: Boolean(row.active ?? true),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapOrderFromDb(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderCode: String(row.order_code),
    customerName: String(row.customer_name ?? ''),
    customerPhone: String(row.customer_phone ?? ''),
    items: Array.isArray(row.items) ? (row.items as Order['items']) : [],
    fulfillmentType: (row.fulfillment_type as Order['fulfillmentType']) ?? 'delivery',
    deliveryAddress: String(row.delivery_address ?? ''),
    notes: String(row.notes ?? ''),
    subtotal: Number(row.subtotal ?? 0),
    couponCode: (row.coupon_code as string | null) ?? null,
    couponDiscount: Number(row.coupon_discount ?? 0),
    pixDiscount: Number(row.pix_discount ?? 0),
    deliveryFee: Number(row.delivery_fee ?? 0),
    total: Number(row.total ?? 0),
    paymentMethod: (row.payment_method as Order['paymentMethod']) ?? 'pix',
    status: (row.status as Order['status']) ?? 'pending',
    trackingCode: (row.tracking_code as string | null) ?? null,
    stockDeducted: Boolean(row.stock_deducted ?? false),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export class SupabaseStoreAdapter implements StoreAdapter {
  readonly mode = 'supabase' as const;

  async getSettings(): Promise<StoreSettings> {
    const client = requireClient();
    const { data, error } = await client
      .from('store_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (error || !data) {
      return getDemoBundle('general').settings;
    }
    return mapSettingsFromDb(data);
  }

  async getCategories(includeInactive = false): Promise<Category[]> {
    const client = requireClient();
    let query = client.from('categories').select('*').order('sort_order');
    if (!includeInactive) query = query.eq('active', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapCategoryFromDb);
  }

  async getProducts(includeInactive = false): Promise<Product[]> {
    const client = requireClient();
    let query = client
      .from('products')
      .select('*')
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (!includeInactive) query = query.eq('active', true);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapProductFromDb);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const client = requireClient();
    const { data, error } = await client
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('active', true)
      .maybeSingle();
    if (error || !data) return null;
    return mapProductFromDb(data);
  }

  async validateCoupon(
    code: string,
    subtotal: number
  ): Promise<{ coupon: Coupon | null; reason?: string }> {
    const client = requireClient();
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { coupon: null, reason: 'Informe um código de cupom.' };

    const { data, error } = await client
      .from('coupons')
      .select('*')
      .eq('code', normalized)
      .maybeSingle();

    if (error || !data) return { coupon: null, reason: 'Cupom não encontrado.' };
    const coupon = mapCouponFromDb(data);
    const check = validateCouponForSubtotal(coupon, subtotal);
    if (!check.valid) return { coupon: null, reason: check.reason };
    return { coupon };
  }

  async getOrderByCode(orderCode: string): Promise<Order | null> {
    const client = requireClient();
    const normalized = orderCode.trim().toUpperCase();
    if (!normalized) return null;

    const { data, error } = await client.rpc('get_order_by_code', {
      p_code: normalized,
    });
    if (!error && data) {
      const row = Array.isArray(data) ? data[0] : data;
      if (row) return mapOrderFromDb(row as Record<string, unknown>);
    }

    const session = await this.getAdminSession();
    if (!session) return null;
    const { data: adminRow } = await client
      .from('orders')
      .select('*')
      .eq('order_code', normalized)
      .maybeSingle();
    return adminRow ? mapOrderFromDb(adminRow) : null;
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const client = requireClient();
    const orderCode = generateOrderCode('ZS');
    const payload = {
      order_code: orderCode,
      customer_name: input.customerName.trim(),
      customer_phone: input.customerPhone.trim(),
      items: input.items,
      fulfillment_type: input.fulfillmentType,
      delivery_address: input.deliveryAddress.trim(),
      notes: input.notes.trim(),
      subtotal: input.subtotal,
      coupon_code: input.couponCode,
      coupon_discount: input.couponDiscount,
      pix_discount: input.pixDiscount,
      delivery_fee: input.deliveryFee,
      total: input.total,
      payment_method: input.paymentMethod,
      status: 'pending',
      stock_deducted: false,
    };

    const { error } = await client.from('orders').insert(payload);
    if (error) throw new Error(error.message);

    const now = new Date().toISOString();
    return {
      id: orderCode,
      orderCode,
      customerName: payload.customer_name,
      customerPhone: payload.customer_phone,
      items: payload.items,
      fulfillmentType: payload.fulfillment_type,
      deliveryAddress: payload.delivery_address,
      notes: payload.notes,
      subtotal: payload.subtotal,
      couponCode: payload.coupon_code,
      couponDiscount: payload.coupon_discount,
      pixDiscount: payload.pix_discount,
      deliveryFee: payload.delivery_fee,
      total: payload.total,
      paymentMethod: payload.payment_method,
      status: 'pending',
      trackingCode: null,
      stockDeducted: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  async incrementCouponUsage(couponId: string): Promise<void> {
    const client = requireClient();
    await client.rpc('increment_coupon_usage', { p_coupon_id: couponId });
  }

  async updateSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
    const client = requireClient();
    const current = await this.getSettings();
    const merged: StoreSettings = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    const { data, error } = await client
      .from('store_settings')
      .upsert({
        id: 'default',
        store_name: merged.storeName,
        slogan: merged.slogan,
        description: merged.description,
        logo_url: merged.logoUrl,
        currency: merged.currency,
        theme_mode: merged.themeMode,
        primary_color: merged.primaryColor,
        hero_title: merged.heroTitle,
        hero_subtitle: merged.heroSubtitle,
        hero_badges: merged.heroBadges,
        announcement_bar: merged.announcementBar,
        whatsapp: merged.whatsapp,
        instagram: merged.instagram,
        email: merged.email,
        document_id: merged.documentId,
        city_state: merged.cityState,
        policy_title: merged.policyTitle,
        policy_content: merged.policyContent,
        whatsapp_footer_note: merged.whatsappFooterNote,
        payment_config: merged.paymentConfig,
        delivery_config: merged.deliveryConfig,
        business_hours: merged.businessHours,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapSettingsFromDb(data);
  }

  async saveCategory(
    category: Omit<Category, 'id'> & { id?: string }
  ): Promise<Category> {
    const client = requireClient();
    const payload = {
      name: category.name,
      slug: category.slug.trim() || slugify(category.name),
      description: category.description,
      icon: category.icon,
      image_url: category.imageUrl,
      sort_order: category.sortOrder,
      active: category.active,
      default_margin: category.defaultMargin,
    };

    const query = category.id
      ? client.from('categories').update(payload).eq('id', category.id).select().single()
      : client.from('categories').insert(payload).select().single();

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return mapCategoryFromDb(data);
  }

  async deleteCategory(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async saveProduct(
    product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ): Promise<Product> {
    const client = requireClient();
    const payload = {
      name: product.name,
      slug: product.slug.trim() || `${slugify(product.name)}-${Date.now().toString(36).slice(-4)}`,
      sku: product.sku,
      brand: product.brand,
      category_id: product.categoryId,
      short_description: product.shortDescription,
      description: product.description,
      price: product.price,
      compare_at_price: product.compareAtPrice,
      cost_price: product.costPrice,
      price_on_request: product.priceOnRequest,
      images: product.images,
      variant_groups: product.variantGroups,
      badges: product.badges,
      stock_status: product.stockStatus,
      track_stock: product.trackStock,
      stock_quantity: product.stockQuantity,
      featured: product.featured,
      active: product.active,
    };

    const query = product.id
      ? client.from('products').update(payload).eq('id', product.id).select().single()
      : client.from('products').insert(payload).select().single();

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return mapProductFromDb(data);
  }

  async deleteProduct(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);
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
    const client = requireClient();
    const { data, error } = await client
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapCouponFromDb);
  }

  async saveCoupon(
    coupon: Omit<Coupon, 'id' | 'createdAt' | 'currentUses'> & {
      id?: string;
      currentUses?: number;
    }
  ): Promise<Coupon> {
    const client = requireClient();
    const payload = {
      code: coupon.code.trim().toUpperCase(),
      type: coupon.type,
      value: coupon.value,
      min_order_value: coupon.minOrderValue,
      expires_at: coupon.expiresAt,
      max_uses: coupon.maxUses,
      active: coupon.active,
    };

    const query = coupon.id
      ? client.from('coupons').update(payload).eq('id', coupon.id).select().single()
      : client.from('coupons').insert(payload).select().single();

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return mapCouponFromDb(data);
  }

  async deleteCoupon(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('coupons').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async getOrders(status?: OrderStatus): Promise<Order[]> {
    const client = requireClient();
    let query = client.from('orders').select('*').order('created_at', { ascending: false });
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOrderFromDb);
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const client = requireClient();
    const { data, error } = await client
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapOrderFromDb(data);
  }

  async updateOrderTracking(orderId: string, trackingCode: string): Promise<Order> {
    const client = requireClient();
    const { data, error } = await client
      .from('orders')
      .update({ tracking_code: trackingCode.trim() || null })
      .eq('id', orderId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapOrderFromDb(data);
  }

  async deductStockForOrder(orderId: string): Promise<void> {
    const client = requireClient();
    const { data: orderRow } = await client
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();
    if (!orderRow) return;
    const order = mapOrderFromDb(orderRow);
    if (order.stockDeducted) return;

    for (const item of order.items) {
      await client.rpc('decrement_product_stock', {
        p_product_id: item.productId,
        p_qty: item.quantity,
      });
    }

    await client.from('orders').update({ stock_deducted: true }).eq('id', orderId);
  }

  async deleteOrder(orderId: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('orders').delete().eq('id', orderId);
    if (error) throw new Error(error.message);
  }

  async uploadImage(file: File, folder = 'products'): Promise<string> {
    const client = requireClient();
    const ext = file.name.split('.').pop() || 'png';
    const safeName = slugify(file.name.replace(/\.[^.]+$/, '')) || 'image';
    const path = `${folder}/${safeName}-${Date.now()}.${ext}`;

    const { data, error } = await client.storage.from(STORAGE_BUCKET).upload(path, file, {
      upsert: false,
    });
    if (error) throw new Error(error.message);
    const { data: urlData } = client.storage.from(STORAGE_BUCKET).getPublicUrl(data.path);
    return urlData.publicUrl;
  }

  async getAdminSession(): Promise<AdminSession | null> {
    const client = requireClient();
    const { data } = await client.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    return { email: user.email || 'admin', mode: 'supabase' };
  }

  async signInAdmin(email = '', password = ''): Promise<AdminSession> {
    const client = requireClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message || 'Credenciais inválidas.');
    }
    return { email: data.user.email || email, mode: 'supabase' };
  }

  async signOutAdmin(): Promise<void> {
    const client = requireClient();
    await client.auth.signOut();
  }

  getActiveDemoSegment(): DemoSegment {
    return 'general';
  }

  async loadDemoSegment(segment: DemoSegment): Promise<void> {
    const bundle = getDemoBundle(segment);
    await this.updateSettings(bundle.settings);
    const catIdMap = new Map<string, string>();
    for (const cat of bundle.categories) {
      const saved = await this.saveCategory({
        name: cat.name,
        slug: `${cat.slug}-${Date.now().toString(36).slice(-3)}`,
        description: cat.description,
        icon: cat.icon,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        active: cat.active,
        defaultMargin: cat.defaultMargin,
      });
      catIdMap.set(cat.id, saved.id);
    }
    for (const prod of bundle.products) {
      await this.saveProduct({
        ...prod,
        slug: `${prod.slug}-${Date.now().toString(36).slice(-3)}`,
        categoryId: prod.categoryId ? catIdMap.get(prod.categoryId) ?? null : null,
      });
    }
  }

  async exportBackup(): Promise<StoreBackupPayload> {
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
    await this.updateSettings(payload.settings);
    for (const cat of payload.categories) {
      await this.saveCategory({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        active: cat.active,
        defaultMargin: cat.defaultMargin,
      });
    }
    await this.bulkCreateProducts(payload.products);
  }
}
