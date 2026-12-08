# Contribuindo com o Zeta Store

Obrigado pelo interesse em contribuir! O Zeta Store é um catálogo e loja online open-source projetado para funcionar em **qualquer segmento** com arquitetura limpa e zero acoplamento a backend único.

## Ambiente Local

```bash
npm install
npm run dev
```

Sem `.env`, o projeto inicia automaticamente no **Modo Demo Local** (`localStorage`), permitindo testar vitrine, troca de segmentos e painel admin imediatamente.

## Checks Obrigatórios antes de abrir PR

1. Tipagem estrita:
   ```bash
   npm run typecheck
   ```
2. Testes unitários:
   ```bash
   npm test
   ```
3. Build de produção:
   ```bash
   npm run build
   ```

## Padrões do Projeto

- **Não adicione credenciais ou dados pessoais reais** em nenhum arquivo versionado. Use variáveis de ambiente via `.env` (`.env.example`).
- **Mantenha a separação de camadas:**
  - `src/utils/` — funções puras e determinísticas (cobertas por Vitest).
  - `src/adapters/` — implementações de `StoreAdapter` (`localAdapter`, `supabaseAdapter` ou futuros adaptadores como PocketBase/Firebase/API REST).
  - `src/components/` e `src/pages/` — consomem apenas os contextos e a interface `StoreAdapter`, nunca o cliente Supabase diretamente.
- **Mantenha tudo multi-segmento:** evite textos ou campos específicos de um único nicho. Prefira tornar textos configuráveis em `StoreSettings`.

## Ideias para PRs (Roadmap)

- Novo adaptador (ex: PocketBase, Firebase ou REST API) implementando `StoreAdapter`
- Suporte bilíngue (`pt-BR` / `en-US`) com seletor na vitrine
- Integração opcional de cálculo de frete por CEP
- Integração opcional de checkout online (Mercado Pago / Stripe) além do WhatsApp
