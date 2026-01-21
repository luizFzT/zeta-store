# ZETA Store - Melhorias Visuais Planejadas

> Documento gerado em 21/01/2026 pela análise do Spawner/IdeaRalph

---

## 📊 Status Atual: 9.0/10

O visual do ZETA Store está **excelente**. Abaixo estão as melhorias identificadas para chegar a 10/10.

---

## 🔧 Melhorias a Implementar

### 1. ✅ Importar Fontes do Google Fonts

**Prioridade:** Alta  
**Arquivo:** `index.html` ou `src/styles/index.css`

As variáveis CSS referenciam 'Inter' e 'Space Grotesk', mas o import pode estar faltando.

```css
/* Adicionar no topo do index.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap');
```

**Ou no index.html:**
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
```

---

### 2. ✅ Adicionar Focus States (Acessibilidade)

**Prioridade:** Alta  
**Arquivo:** `src/styles/index.css`

Navegação por teclado precisa de indicadores visuais.

```css
/* Adicionar ao final do index.css */

/* Focus states para acessibilidade */
button:focus-visible,
a:focus-visible,
input:focus-visible {
    outline: 2px solid var(--neon-cyan);
    outline-offset: 2px;
}

.btn-neon:focus-visible {
    outline: 2px solid var(--neon-cyan);
    outline-offset: 2px;
    box-shadow: var(--glow-cyan);
}

/* Remove outline padrão do navegador, mantém focus-visible */
button:focus:not(:focus-visible),
a:focus:not(:focus-visible) {
    outline: none;
}
```

---

### 3. ✅ Micro-animações nos Cards

**Prioridade:** Média  
**Arquivo:** `src/components/ProductCard.module.css`

Adicionar animações sutis para melhorar a experiência.

```css
/* Animação de entrada staggered para grid de produtos */
@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.card {
    animation: fadeInUp 0.4s ease backwards;
}

/* Efeito de shine no hover */
.card::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.1),
        transparent
    );
    transition: left 0.5s ease;
    z-index: 1;
    pointer-events: none;
}

.card:hover::before {
    left: 100%;
}
```

---

### 4. 🔄 Preparação para Light Mode (Futuro)

**Prioridade:** Baixa  
**Arquivo:** `src/styles/index.css`

Estrutura já está pronta com CSS variables. Implementação futura:

```css
/* Light mode automático baseado no sistema */
@media (prefers-color-scheme: light) {
    :root {
        --bg-primary: #fafafa;
        --bg-secondary: #ffffff;
        --bg-tertiary: #f0f0f5;
        --bg-glass: rgba(0, 0, 0, 0.03);
        --bg-glass-hover: rgba(0, 0, 0, 0.06);
        
        --text-primary: #0a0a0f;
        --text-secondary: #1a1a25;
        --text-muted: #5a5a6e;
        --text-dim: #8b8b9e;
        
        --glass-border: 1px solid rgba(0, 0, 0, 0.08);
    }
}
```

---

### 5. ✅ Skeleton Loading

**Prioridade:** Média  
**Arquivo:** Novo componente `src/components/ProductCardSkeleton.tsx`

Melhorar UX durante carregamento.

```css
/* Adicionar ao index.css */
@keyframes shimmer {
    0% {
        background-position: -200% 0;
    }
    100% {
        background-position: 200% 0;
    }
}

.skeleton {
    background: linear-gradient(
        90deg,
        var(--bg-tertiary) 25%,
        var(--bg-glass-hover) 50%,
        var(--bg-tertiary) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: var(--radius-md);
}
```

---

### 6. ✅ Scrollbar Customizada (Firefox)

**Prioridade:** Baixa  
**Arquivo:** `src/styles/index.css`

Já existe para WebKit, adicionar suporte Firefox:

```css
/* Firefox scrollbar */
* {
    scrollbar-width: thin;
    scrollbar-color: var(--bg-tertiary) var(--bg-secondary);
}
```

---

## 📋 Checklist de Implementação

- [ ] Importar fontes Inter e Space Grotesk
- [ ] Adicionar focus states para acessibilidade
- [ ] Implementar micro-animações nos cards
- [ ] Criar componente skeleton loading
- [ ] Adicionar suporte scrollbar Firefox
- [ ] (Opcional) Preparar light mode

---

## 🎯 Pontos Fortes a Manter

| Aspecto | Status |
|---------|--------|
| CSS Variables organizadas | ✅ Manter |
| Tema "Terminal Tech" | ✅ Manter |
| Glassmorphism | ✅ Manter |
| Neon glow effects | ✅ Manter |
| Animações suaves | ✅ Manter |
| CSS Modules | ✅ Manter |
| Mobile-first | ✅ Manter |

---

*Documento para referência futura - implementar conforme disponibilidade*
