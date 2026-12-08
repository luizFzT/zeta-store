# Arquitetura — Zeta Store v2

## Visão Geral

O Zeta Store foi desenhado com foco em portabilidade, tipagem estrita e facilidade para forks open-source:

```text
src/
├── adapters/
│   ├── types.ts             # Interface StoreAdapter (contrato único de dados e auth)
│   ├── localAdapter.ts      # Persistência em localStorage + upload comprimido + backup JSON
│   ├── supabaseAdapter.ts   # Integração Supabase (Auth, Postgres, RLS, RPCs e Storage)
│   ├── demoSeeds.ts         # 4 segmentos demo (general, fashion, cafe, tech)
│   ├── demoArtwork.ts       # Ilustrações SVG offline em Data URI
│   └── index.ts             # Seleção automática (auto | local | supabase)
├── components/
│   ├── ui/                  # Primitivos reutilizáveis (Modal, Badge, EmptyState, QrCodeModal, IconPicker)
│   ├── store/               # Layout e componentes da vitrine pública
│   └── admin/               # Shell e modais administrativos
├── context/                 # ToastContext, StoreContext, ThemeContext, WishlistContext, CartContext
├── pages/
│   ├── store/               # HomePage, ProductDetailPage, WishlistPage, CheckoutPage, OrderTrackingPage
│   └── admin/               # Login, Dashboard, Produtos, Categorias, Pedidos, Cupons, Ferramentas, Configurações
├── services/
│   ├── pdfService.ts        # Recibos de pedido/avulso e Catálogo PDF multipágina (jsPDF)
│   └── qrService.ts         # Geração e download de QR Codes PNG
├── types/store.ts           # Modelos de domínio
└── utils/                   # Funções puras (preços, cupons, moeda, horários, slugs, WhatsApp, CSV)
```

## Sistema de Tema Dinâmico

As cores primárias configuradas no Painel Admin são convertidas para RGB em `src/utils/theme.ts` e aplicadas em `:root` (`--brand-rgb`, `--brand-hover-rgb`, `--brand-fg-rgb`). No `tailwind.config.js`, a cor `brand` usa o formato `'rgb(var(--brand-rgb) / <alpha-value>)'`, permitindo transparências como `bg-brand/15` em Light e Dark mode.

## Segurança no Supabase

- Toda escrita no banco e upload no Storage exige sessão autenticada (`Supabase Auth`).
- A tabela `orders` permite `INSERT` público no checkout, mas bloqueia `SELECT` público direto. O acompanhamento público em `/pedido/:orderCode` utiliza a função RPC `get_order_by_code(p_code)` (`SECURITY DEFINER`), retornando apenas o pedido consultado com telefone mascarado e endereço omitido.
- O incremento de usos de cupom (`increment_coupon_usage`) e a baixa de estoque (`decrement_product_stock`) são atômicos no PostgreSQL.
