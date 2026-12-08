# Zeta Store

Catálogo e loja online **open-source multi-segmento** com checkout via WhatsApp, tema Light/Dark personalizável, painel administrativo completo e **arquitetura de dados plugável** (roda instantaneamente no navegador sem configurar banco de dados ou conectado ao Supabase em produção).

---

## Preview da Interface

| Vitrine Light (Loja Geral) | Vitrine Dark (Eletrônicos) |
| --- | --- |
| ![Vitrine Light — Loja Geral](docs/screenshots/store-light.png) | ![Vitrine Dark — Eletrônicos](docs/screenshots/store-dark-tech.png) |

| Detalhe do Produto & Variantes | Painel Administrativo (Dashboard) |
| --- | --- |
| ![Detalhe do Produto e Variantes](docs/screenshots/product-detail.png) | ![Painel Administrativo — Dashboard](docs/screenshots/admin-dashboard.png) |

---

## Principais Recursos

### Vitrine Pública (Multi-Segmento)
- **Qualquer nicho de negócio:** moda, cafeteria/food, casa & decoração, eletrônicos, papelaria, serviços sob orçamento e mais.
- **Light / Dark Mode + Cor da Marca dinâmica:** configurável ao vivo no Painel Admin.
- **Showcase de Segmentos (Modo Demo):** alterne com 1 clique entre *Loja Geral*, *Moda*, *Cafeteria* e *Eletrônicos*.
- **Página de Produto (`/produto/:slug`):** galeria de fotos, grupos de variantes livres (tamanho, cor, sabor, voltagem, etc. com ajuste de preço), compartilhamento e QR Code.
- **Modo "Sob consulta / Orçamento":** ideal para serviços e encomendas personalizadas, direcionando para solicitação no WhatsApp.
- **Busca, Filtros Combinados & Favoritos:** filtro por categoria, faixa de preço, promoções, estoque e lista de favoritos persistida.
- **Checkout Completo (`/carrinho`):**
  - Carrinho persistente no navegador
  - Entrega (taxa fixa + barra de progresso de **frete grátis**) ou Retirada no local
  - Cupons de desconto (`%` ou valor fixo com pedido mínimo e validade)
  - Formas de pagamento configuráveis com desconto automático e chave **PIX copiável** + simulação de parcelas
  - Envio formatado direto para o WhatsApp da loja
- **Acompanhamento de Pedido (`/pedido/:codigo`):** stepper de status visual, código de rastreio copiável e download de comprovante em PDF.
- **PWA Instalável:** suporte a `manifest.webmanifest` e Service Worker em produção.

### Painel Administrativo (`/admin`)
- **Dashboard:** KPIs de faturamento, ticket médio, pedidos pendentes, alertas de estoque, gráfico de movimento dos últimos 7 dias e ranking de itens mais pedidos.
- **CRUD de Produtos & Categorias:** galeria de fotos, variantes ilimitadas, preço promocional, preço de custo + cálculo opcional por margem da categoria e controle de estoque.
- **Importação & Exportação CSV + Backup JSON:** leve seu catálogo ou migre dados facilmente.
- **Gestão de Pedidos:** visualização completa dos itens e variantes comprados, atualização de status com **baixa automática de estoque**, notificação 1-clique no WhatsApp e geração de Recibo PDF.
- **Ferramentas PDF & QR Code:** gerador de Recibo Avulso, exportação de **Catálogo em PDF** e QR Code da loja e de produtos.
- **Configurações da Loja:** identidade, cores, moeda (`BRL`, `USD`, `EUR`), barra de anúncios, horários de atendimento (*Aberto/Fechado*), políticas e entregas.

---

## Quick Start (Zero-Config)

Para rodar localmente em segundos, **não é necessário criar banco nem `.env`**:

```bash
git clone https://github.com/luizFzT/zeta-store.git
cd zeta-store
npm install
npm run dev
```

Acesse `http://localhost:5173`. O **Modo Demo Local** inicia automaticamente com dados salvos no `localStorage`.

---

## Deploy em Produção com Supabase (Opcional)

Quando quiser persistência na nuvem com autenticação real para o Admin:

1. Crie um projeto gratuito no [Supabase](https://supabase.com).
2. Abra o **SQL Editor** do Supabase e execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
3. *(Opcional)* Execute [`supabase/seed.sql`](supabase/seed.sql) para popular configurações iniciais de exemplo.
4. Em **Authentication → Users**, crie o usuário (e-mail e senha) que acessará o painel `/admin`.
5. Copie `.env.example` para `.env` e preencha suas credenciais públicas:

```env
VITE_DATA_ADAPTER=auto
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key
VITE_STORE_STORAGE_BUCKET=store-media
```

6. Para publicar na Vercel/Cloudflare Pages/Netlify, configure as mesmas variáveis de ambiente no painel de deploy (`vercel.json` já está configurado para rotas SPA).

---

## Scripts Disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite |
| `npm run typecheck` | Executa checagem estrita de TypeScript (`tsc --noEmit`) |
| `npm test` | Roda a suíte de testes unitários com Vitest |
| `npm run build` | Gera o build de produção em `dist/` |
| `npm run preview` | Visualiza localmente o build de produção |

---

## Nota de Segurança para Forks / Publicação Open-Source

- Nunca versione arquivos `.env` nem chaves `service_role`.
- Se você manteve commits antigos antes da v2 em um repositório privado, lembre-se de rotacionar chaves antigas ou limpar o histórico Git antes de tornar o repositório público.

---

## Roadmap da Comunidade

Contribuições são muito bem-vindas! Veja [`CONTRIBUTING.md`](CONTRIBUTING.md).

- [ ] Novos adaptadores de dados implementando `StoreAdapter` (PocketBase, Firebase, API REST)
- [ ] Suporte completo de idioma (`pt-BR` / `en-US`) na vitrine
- [ ] Cálculo de frete por CEP
- [ ] Checkout com pagamento online opcional (Mercado Pago / Stripe)

---

## Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE).
