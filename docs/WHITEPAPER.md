# ZETA Store - Whitepaper Técnico

## Visão Geral

**ZETA Store** é um catálogo digital de eletrônicos B2B/B2C otimizado para mobile, com foco em conversão via WhatsApp. O sistema permite gerenciamento completo de produtos, pedidos, cupons e margens de lucro através de um painel administrativo.

**URL de Produção:** https://zeta-store.vercel.app

---

## Arquitetura do Sistema

### Stack Tecnológico

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18 + TypeScript + Vite |
| Estilização | CSS Modules com variáveis CSS |
| Backend/Database | Supabase (PostgreSQL + Storage) |
| Deploy | Vercel (CI/CD automático via GitHub) |
| Repositório | GitHub (luizFzT/zeta-store) |

### Estrutura de Diretórios

```
zeta-store/
├── src/
│   ├── components/     # Componentes reutilizáveis
│   ├── pages/          # Páginas principais
│   ├── services/       # Serviços de API (Supabase)
│   ├── lib/            # Configurações (Supabase client)
│   ├── types/          # TypeScript interfaces
│   └── index.css       # Variáveis CSS globais
├── public/             # Assets estáticos
├── imagens-lote2/      # Imagens de produtos
└── scripts/            # Scripts de automação
```

---

## Banco de Dados (Supabase)

### Tabelas Principais

#### `zeta_produtos`
Armazena todos os produtos do catálogo.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID | Identificador único |
| nome | TEXT | Nome do produto |
| marca | TEXT | Marca (Apple, Xiaomi, etc.) |
| variante | TEXT | Configuração (128gb, 256/8, etc.) |
| preco_venda | NUMERIC | Preço final com margem |
| preco_atacado | NUMERIC | Preço de custo |
| url_imagem | TEXT | URL da imagem no Storage |
| descricao | TEXT | Descrição técnica do produto |
| categoria_id | UUID | FK para categoria |
| condicao | TEXT | Novo, Semi-novo, Lacrado |
| ativo | BOOLEAN | Produto ativo/inativo |
| disponivel_hoje | BOOLEAN | Disponível na lista do dia |
| data_lista | DATE | Data da última atualização |

#### `zeta_categorias`
Categorias de produtos com margens configuráveis.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID | Identificador único |
| nome | TEXT | Nome da categoria |
| margem | NUMERIC | Margem de lucro (%) |

#### `zeta_cupons`
Sistema de cupons de desconto.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID | Identificador único |
| codigo | TEXT | Código do cupom (único) |
| desconto | NUMERIC | Valor do desconto (%) |
| validade | DATE | Data de expiração |
| ativo | BOOLEAN | Cupom ativo/inativo |
| uso_maximo | INTEGER | Limite de usos |
| uso_atual | INTEGER | Usos realizados |

#### `orders`
Pedidos realizados pelos clientes.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID | Identificador único |
| cliente_nome | TEXT | Nome do cliente |
| cliente_telefone | TEXT | WhatsApp do cliente |
| produtos | JSONB | Array de produtos |
| total | NUMERIC | Valor total do pedido |
| status | TEXT | pending, confirmed, dispatched, out_for_delivery, delivered |
| codigo_rastreio | TEXT | Código de rastreamento |
| created_at | TIMESTAMP | Data de criação |

### Supabase Storage

**Bucket:** `zeta-produtos`
- Armazena imagens dos produtos em PNG/JPG
- URLs públicas para exibição no catálogo
- Upload via Admin ou script automatizado

---

## Componentes do Sistema

### Páginas

#### `Home.tsx`
Página principal do catálogo.
- Grid de produtos responsivo
- Filtro por categorias (tabs)
- Busca por nome/marca
- Contador de carrinho

#### `Admin.tsx`
Painel administrativo completo.

**Abas disponíveis:**
1. **Lista** - Publicação de produtos via texto
2. **Margens** - Configuração de margem por categoria
3. **Cupons** - Gestão de cupons de desconto
4. **Recibos** - Geração de recibos em PDF
5. **Pedidos** - Gestão de pedidos e status

#### `Carrinho.tsx`
Página do carrinho de compras.
- Lista de itens com quantidade
- Aplicação de cupons
- Modal de dados do cliente
- Finalização via WhatsApp

### Componentes Principais

#### `ProductCard.tsx`
Card de produto no catálogo.
- Imagem ou placeholder
- Nome, marca, variante
- Descrição técnica (1 linha no mobile)
- Preço formatado
- Botão "Comprar" (abre modal de pagamento)
- Botão 🛒 (adiciona ao carrinho)

#### `PaymentModal.tsx`
Modal de finalização de compra individual.
- Seleção de forma de pagamento (PIX, Débito, Crédito)
- Campo de cupom de desconto
- Campos de nome e telefone do cliente
- Criação automática de pedido no banco
- Redirecionamento para WhatsApp

#### `Header.tsx`
Cabeçalho do site.
- Logo ZETA Store
- Navegação (Home, Carrinho, Admin)
- Indicador de itens no carrinho

---

## Serviços (camada de API)

### `adminService.ts`
Funções de administração.

```typescript
// Principais funções:
processarLista(texto, categoriaId, condicao) // Processa lista de produtos
carregarMargens() // Busca margens do banco
salvarMargens(margens) // Salva margens por categoria
uploadImagem(file, produtoNome) // Upload para Storage
```

### `cuponsService.ts`
Gestão de cupons.

```typescript
validarCupom(codigo) // Valida e retorna cupom
usarCupom(cupomId) // Incrementa uso
criarCupom(dados) // Cria novo cupom
toggleCupom(id, ativo) // Ativa/desativa
excluirCupom(id) // Remove cupom
```

### `ordersService.ts`
Gestão de pedidos.

```typescript
getOrders(status?) // Lista pedidos
createOrder(cliente, produtos, total) // Cria pedido
updateOrderStatus(id, status) // Atualiza status
addTrackingCode(id, codigo) // Adiciona rastreio
deleteOrder(id) // Exclui pedido
```

### `whatsappService.ts`
Notificações via WhatsApp.

```typescript
gerarLinkNotificacaoConfirmado(telefone, pedidoId)
gerarLinkNotificacaoEnviado(telefone, rastreio)
gerarLinkNotificacaoSaiuEntrega(telefone)
gerarLinkNotificacaoEntregue(telefone)
```

---

## Fluxos de Uso

### 1. Publicação de Produtos

```
Admin → Aba "Lista" → Cola texto com produtos → Seleciona categoria/condição → Clica "Publicar"
↓
Sistema processa texto → Extrai nome, variante, preço → Aplica margem da categoria
↓
Produtos salvos no Supabase → Aparecem no catálogo público
```

### 2. Compra pelo Cliente

```
Cliente acessa catálogo → Navega pelos produtos → Clica "Comprar"
↓
Modal de pagamento abre → Seleciona PIX/Débito/Crédito → Aplica cupom (opcional)
↓
Preenche nome e telefone → Clica "Enviar via WhatsApp"
↓
Pedido criado no banco (status: pending) → WhatsApp abre com mensagem formatada
```

### 3. Gestão de Pedido pelo Admin

```
Admin → Aba "Pedidos" → Visualiza pedidos pendentes
↓
Clica "Confirmar" → Status muda para "confirmed" → WhatsApp notifica cliente
↓
Adiciona código de rastreio → Clica "Enviado" → Status "dispatched" → Notifica cliente
↓
"Saiu para Entrega" → "Entregue" → Fluxo completo
```

### 4. Carrinho de Compras

```
Cliente adiciona produtos ao carrinho (🛒) → Acumula itens
↓
Acessa página Carrinho → Ajusta quantidades → Aplica cupom
↓
Clica "Finalizar" → Modal pede nome/telefone → Pedido criado → WhatsApp
```

---

## Configurações e Variáveis

### Número do WhatsApp
Definido em `whatsappService.ts`:
```typescript
export const WHATSAPP_NUMERO = '5567999999999';
```

### Senha do Admin
Definida em `Admin.tsx`:
```typescript
const ADMIN_PASSWORD = 'zeta2024';
```

### Margens Padrão por Categoria
Configuráveis na aba "Margens" do Admin.
- iPhone: 8%
- Xiaomi: 12%
- Fones: 15%
- Relógios: 18%
- etc.

---

## Design System

### Cores (variáveis CSS)

```css
--neon-green: #22c55e;        /* Verde principal */
--neon-green-dim: #10b981;    /* Verde secundário */
--bg-primary: #0a0a0b;        /* Fundo escuro */
--bg-secondary: #111113;      /* Fundo cards */
--text-primary: #ffffff;      /* Texto principal */
--text-muted: #a1a1aa;        /* Texto secundário */
```

### Estilos Visuais
- **Glassmorphism** - Cards com backdrop-filter blur
- **Gradientes** - Botões e destaques com gradiente verde
- **Animações** - Hover effects, transições suaves
- **Responsivo** - Mobile-first, breakpoint 640px

---

## Integrações

### Supabase MCP
Conexão direta via MCP para operações no banco:
- Executar SQL
- Listar tabelas
- Aplicar migrations
- Consultar dados

### Vercel Deploy
Deploy automático ao fazer push no GitHub:
- Build com Vite
- Assets otimizados
- CDN global

---

## Segurança

### Row Level Security (RLS)
Tabelas protegidas com políticas RLS no Supabase.

### Autenticação Admin
Senha simples para acesso ao painel administrativo.
(Recomendado: migrar para Supabase Auth no futuro)

---

## Funcionalidades Futuras (Roadmap)

- [ ] Autenticação com Supabase Auth
- [ ] Pagamentos integrados (Stripe/Mercado Pago)
- [ ] Notificações push
- [ ] App mobile (React Native)
- [ ] Dashboard de analytics
- [ ] Sistema de estoque

---

## Contato e Suporte

**ZETA Store** - Catálogo Digital de Eletrônicos
- Site: https://zeta-store.vercel.app
- WhatsApp: Configurado no sistema

---

*Documento gerado em Janeiro/2026*
