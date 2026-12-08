-- ============================================================
-- Zeta Store v2 — Dados Iniciais de Exemplo (Opcional)
-- ============================================================

insert into public.store_settings (
  id,
  store_name,
  slogan,
  description,
  currency,
  theme_mode,
  primary_color,
  hero_title,
  hero_subtitle,
  hero_badges,
  announcement_bar,
  whatsapp,
  policy_title,
  policy_content,
  payment_config,
  delivery_config,
  business_hours
) values (
  'default',
  'Zeta Store',
  'Catálogo Online',
  'Catálogo digital multi-segmento com pedidos diretos pelo WhatsApp.',
  'BRL',
  'light',
  '#4F46E5',
  'Produtos selecionados com atendimento direto',
  'Monte seu carrinho, escolha entrega ou retirada e finalize pelo WhatsApp.',
  '[
    {"icon": "Truck", "title": "Entrega rápida", "subtitle": "Consulte regiões atendidas"},
    {"icon": "Store", "title": "Retirada no local", "subtitle": "Sem taxa de entrega"},
    {"icon": "ShieldCheck", "title": "Compra assistida", "subtitle": "Atendimento direto no WhatsApp"}
  ]'::jsonb,
  '{"enabled": true, "text": "Use o cupom BEMVINDO10 no checkout!", "linkText": "Ver ofertas", "linkUrl": "/?promo=1"}'::jsonb,
  '5500999990000',
  'Política de Trocas e Envio',
  '• Trocas em até 7 dias corridos após o recebimento.\n• Envio realizado após confirmação do pedido.',
  '{"pixEnabled": true, "pixKey": "", "pixDiscountPercent": 5, "debitEnabled": true, "creditEnabled": true, "maxInstallments": 6, "cashEnabled": true, "installmentNote": "Parcelamento em até 6x."}'::jsonb,
  '{"deliveryEnabled": true, "deliveryFee": 18, "freeShippingThreshold": 250, "deliveryLeadTime": "Entrega em até 24h úteis", "pickupEnabled": true, "pickupAddress": "Configure seu endereço no Painel Admin", "pickupNote": ""}'::jsonb,
  '{"enabled": true, "override": "auto", "closedMessage": "Responderemos no próximo dia útil.", "schedule": [{"day":0,"label":"Domingo","enabled":false,"open":"09:00","close":"13:00"},{"day":1,"label":"Segunda","enabled":true,"open":"09:00","close":"18:00"},{"day":2,"label":"Terça","enabled":true,"open":"09:00","close":"18:00"},{"day":3,"label":"Quarta","enabled":true,"open":"09:00","close":"18:00"},{"day":4,"label":"Quinta","enabled":true,"open":"09:00","close":"18:00"},{"day":5,"label":"Sexta","enabled":true,"open":"09:00","close":"18:00"},{"day":6,"label":"Sábado","enabled":true,"open":"09:00","close":"13:00"}]}'::jsonb
)
on conflict (id) do nothing;

insert into public.categories (name, slug, description, icon, sort_order, active, default_margin)
values
  ('Destaques', 'destaques', 'Seleção principal da loja', 'Sparkles', 1, true, 35),
  ('Lançamentos', 'lancamentos', 'Novidades recém-chegadas', 'Tag', 2, true, 30)
on conflict (slug) do nothing;

insert into public.coupons (code, type, value, max_uses, active)
values ('BEMVINDO10', 'percentage', 10, 200, true)
on conflict (code) do nothing;
