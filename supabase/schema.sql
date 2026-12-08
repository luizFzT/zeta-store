-- ============================================================
-- Zeta Store v2 — Schema PostgreSQL + RLS + RPCs (Supabase)
-- Execute no SQL Editor do seu projeto Supabase.
-- ============================================================

create extension if not exists "pgcrypto";

-- Função auxiliar de timestamp automático
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Configurações da Loja
create table if not exists public.store_settings (
  id text primary key default 'default',
  store_name text not null default 'Minha Loja',
  slogan text not null default '',
  description text not null default '',
  logo_url text,
  currency text not null default 'BRL' check (currency in ('BRL', 'USD', 'EUR')),
  theme_mode text not null default 'light' check (theme_mode in ('light', 'dark', 'system')),
  primary_color text not null default '#4F46E5',
  hero_title text not null default 'Catálogo Online',
  hero_subtitle text not null default '',
  hero_badges jsonb not null default '[]'::jsonb,
  announcement_bar jsonb not null default '{"enabled": false, "text": ""}'::jsonb,
  whatsapp text not null default '',
  instagram text not null default '',
  email text not null default '',
  document_id text not null default '',
  city_state text not null default '',
  policy_title text not null default 'Políticas da Loja',
  policy_content text not null default '',
  whatsapp_footer_note text not null default '',
  payment_config jsonb not null default '{}'::jsonb,
  delivery_config jsonb not null default '{}'::jsonb,
  business_hours jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- 2. Categorias
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  icon text not null default 'Package',
  image_url text,
  sort_order integer not null default 0,
  active boolean not null default true,
  default_margin numeric(6, 2),
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_sort on public.categories (sort_order);

-- 3. Produtos
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text not null default '',
  brand text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  short_description text not null default '',
  description text not null default '',
  price numeric(12, 2) not null default 0,
  compare_at_price numeric(12, 2),
  cost_price numeric(12, 2),
  price_on_request boolean not null default false,
  images jsonb not null default '[]'::jsonb,
  variant_groups jsonb not null default '[]'::jsonb,
  badges jsonb not null default '[]'::jsonb,
  stock_status text not null default 'in_stock' check (stock_status in ('in_stock', 'low_stock', 'made_to_order', 'out_of_stock')),
  track_stock boolean not null default false,
  stock_quantity integer,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_active on public.products (active, featured);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 4. Cupons
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type text not null default 'percentage' check (type in ('percentage', 'fixed')),
  value numeric(12, 2) not null,
  min_order_value numeric(12, 2),
  expires_at date,
  max_uses integer not null default 100,
  current_uses integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Pedidos
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  items jsonb not null default '[]'::jsonb,
  fulfillment_type text not null default 'delivery' check (fulfillment_type in ('delivery', 'pickup')),
  delivery_address text not null default '',
  notes text not null default '',
  subtotal numeric(12, 2) not null default 0,
  coupon_code text,
  coupon_discount numeric(12, 2) not null default 0,
  pix_discount numeric(12, 2) not null default 0,
  delivery_fee numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  payment_method text not null default 'pix' check (payment_method in ('pix', 'debit', 'credit', 'cash', 'quote')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')),
  tracking_code text,
  stock_deducted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;

-- store_settings
drop policy if exists "Public can read settings" on public.store_settings;
create policy "Public can read settings" on public.store_settings
  for select using (true);

drop policy if exists "Authenticated can manage settings" on public.store_settings;
create policy "Authenticated can manage settings" on public.store_settings
  for all to authenticated using (true) with check (true);

-- categories
drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories" on public.categories
  for select using (active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage categories" on public.categories;
create policy "Authenticated can manage categories" on public.categories
  for all to authenticated using (true) with check (true);

-- products
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products
  for select using (active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage products" on public.products;
create policy "Authenticated can manage products" on public.products
  for all to authenticated using (true) with check (true);

-- coupons
drop policy if exists "Public can read active coupons" on public.coupons;
create policy "Public can read active coupons" on public.coupons
  for select using (active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage coupons" on public.coupons;
create policy "Authenticated can manage coupons" on public.coupons
  for all to authenticated using (true) with check (true);

-- orders (leitura restrita a autenticados; público cria pedido ou consulta via RPC por código)
drop policy if exists "Public can insert orders" on public.orders;
create policy "Public can insert orders" on public.orders
  for insert to anon, authenticated with check (true);

drop policy if exists "Authenticated can manage orders" on public.orders;
create policy "Authenticated can manage orders" on public.orders
  for select to authenticated using (true);

drop policy if exists "Authenticated can update orders" on public.orders;
create policy "Authenticated can update orders" on public.orders
  for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated can delete orders" on public.orders;
create policy "Authenticated can delete orders" on public.orders
  for delete to authenticated using (true);

-- ============================================================
-- Funções RPC Atômicas e Consulta Segura de Rastreio
-- ============================================================

-- Incremento atômico de uso do cupom
create or replace function public.increment_coupon_usage(p_coupon_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.coupons
  set current_uses = current_uses + 1
  where id = p_coupon_id
    and active = true
    and current_uses < max_uses;
end;
$$;

grant execute on function public.increment_coupon_usage(uuid) to anon, authenticated;

-- Consulta pública de um pedido pelo código exato (mascara telefone para privacidade)
create or replace function public.get_order_by_code(p_code text)
returns table (
  id uuid,
  order_code text,
  customer_name text,
  customer_phone text,
  items jsonb,
  fulfillment_type text,
  delivery_address text,
  notes text,
  subtotal numeric,
  coupon_code text,
  coupon_discount numeric,
  pix_discount numeric,
  delivery_fee numeric,
  total numeric,
  payment_method text,
  status text,
  tracking_code text,
  stock_deducted boolean,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    o.id,
    o.order_code,
    o.customer_name,
    regexp_replace(o.customer_phone, '.(?=.{4})', '*', 'g') as customer_phone,
    o.items,
    o.fulfillment_type,
    ''::text as delivery_address,
    o.notes,
    o.subtotal,
    o.coupon_code,
    o.coupon_discount,
    o.pix_discount,
    o.delivery_fee,
    o.total,
    o.payment_method,
    o.status,
    o.tracking_code,
    o.stock_deducted,
    o.created_at,
    o.updated_at
  from public.orders o
  where upper(o.order_code) = upper(trim(p_code))
  limit 1;
$$;

grant execute on function public.get_order_by_code(text) to anon, authenticated;

-- Baixa atômica de estoque (exclusivo para admin autenticado)
create or replace function public.decrement_product_stock(p_product_id uuid, p_qty integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next_qty integer;
begin
  if auth.role() <> 'authenticated' then
    raise exception 'Apenas administradores autenticados podem baixar estoque.';
  end if;

  update public.products
  set
    stock_quantity = greatest(0, coalesce(stock_quantity, 0) - greatest(1, p_qty)),
    stock_status = case
      when greatest(0, coalesce(stock_quantity, 0) - greatest(1, p_qty)) = 0 then 'out_of_stock'
      when greatest(0, coalesce(stock_quantity, 0) - greatest(1, p_qty)) <= 3 then 'low_stock'
      else stock_status
    end
  where id = p_product_id
    and track_stock = true
    and stock_quantity is not null
  returning stock_quantity into v_next_qty;
end;
$$;

grant execute on function public.decrement_product_stock(uuid, integer) to authenticated;

-- ============================================================
-- Storage Bucket (store-media)
-- ============================================================

insert into storage.buckets (id, name, public)
values ('store-media', 'store-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can read store media" on storage.objects;
create policy "Public can read store media" on storage.objects
  for select using (bucket_id = 'store-media');

drop policy if exists "Authenticated can upload store media" on storage.objects;
create policy "Authenticated can upload store media" on storage.objects
  for insert to authenticated with check (bucket_id = 'store-media');

drop policy if exists "Authenticated can update store media" on storage.objects;
create policy "Authenticated can update store media" on storage.objects
  for update to authenticated using (bucket_id = 'store-media');

drop policy if exists "Authenticated can delete store media" on storage.objects;
create policy "Authenticated can delete store media" on storage.objects
  for delete to authenticated using (bucket_id = 'store-media');
