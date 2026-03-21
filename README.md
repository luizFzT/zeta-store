# ZETA Store

ZETA Store é um catálogo online de eletrônicos B2B/B2C otimizado para mobile, com foco em conversão via WhatsApp. O sistema permite gerenciamento completo de produtos, pedidos, cupons e margens de lucro de forma simples e intuitiva.

## 💻 A Interface do Usuário

![Print da Interface do Catálogo de Fones - ZETA Store](./docs/screenshot.png)
![Print da Interface de iPhones - ZETA Store](./docs/screenshot2.png)

A interface foi projetada com foco na experiência do usuário final, especialmente em dispositivos móveis (Mobile-First):
- **Catálogo Principal:** Exibição elegante em grid, utilizando "glassmorphism" e fundo escuro que transmite o tom de produtos "Premium".
- **Modal de Compra Rápida:** O cliente visualiza o produto e finaliza a compra preenchendo apenas as opções de pagamento (PIX, Crédito, Débito), inserindo cupons de desconto e informando seu nome e WhatsApp.
- **Carrinho de Compras:** Gestão prática de múltiplos produtos antes do fechamento do pedido de forma agregada.
- **Integração com WhatsApp:** O fechamento do pedido redireciona automaticamente o cliente para o WhatsApp da loja com um resumo claro da solicitação (produtos, valores e descontos).

## 🏢 O Painel Administrativo

A parte de administração (`Admin.tsx`) é o coração da operação do lojista, acessível mediante senha, contendo as seguintes funcionalidades (abas):
1. **Lista:** Importação em massa de produtos através de texto, onde o sistema extrai nome, variantes e calcula o preço final baseado na margem de lucro.
2. **Margens:** Configuração da margem de lucro estipulada para diferentes categorias (ex: iPhone, Xiaomi, Fones).
3. **Cupons:** Criação e gestão de cupons de desconto, controle de validade e número de utilizações.
4. **Recibos:** Geração rápida de recibos em PDF para envio aos clientes.
5. **Pedidos:** Gestão do fluxo logístico de compras, podendo alterar o status do pedido (Pendente, Confirmado, Enviado, Saiu para Entrega e Entregue) e incluir código de rastreamento com notificação automática via WhatsApp para o cliente.

## 📂 Estrutura do Projeto

A arquitetura de diretórios principal baseia-se no ecossistema React/Vite/TypeScript:

```text
zeta-store/
├── src/
│   ├── components/  # Componentes reutilizáveis (ProductCard, PaymentModal, Header)
│   ├── pages/       # Páginas principais (Home, Admin, Carrinho)
│   ├── services/    # Regras de negócio e comunicação com Supabase e WhatsApp
│   ├── lib/         # Configuração de conexão (ex: supabase.ts)
│   ├── types/       # Definições de tipos do TypeScript
│   └── index.css    # Estilos globais e variáveis de cores
├── docs/            # Documentação técnica e Whitepaper
```

## Tecnologias Utilizadas

- **Frontend:** React 18, Vite, TypeScript, React Router DOM
- **Banco de Dados/Backend:** Supabase (PostgreSQL, Authentication e Storage para imagens)
- **Estilização:** CSS Modules com variáveis de Design System focadas em Neon/Dark Mode.
- **Deploy:** Vercel

## Como Executar o Projeto Localmente

1. Clone o repositório:
```bash
git clone https://github.com/luizFzT/zeta-store.git
```

2. Acesse a pasta do projeto e instale as dependências:
```bash
cd zeta-store
npm install
```

3. Execute a aplicação em modo de desenvolvimento:
```bash
npm run dev
```
A aplicação estará disponível no endereço `http://localhost:5173`.

4. (Opcional) Gere o build de produção:
```bash
npm run build
```
