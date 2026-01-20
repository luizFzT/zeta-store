import type { ProdutoDiario } from '../types';

// Número do WhatsApp da ZETA Store
const WHATSAPP_NUMERO = '5567981498564';

/**
 * Gera o link do WhatsApp com mensagem pré-formatada para um produto
 */
export function gerarLinkWhatsApp(produto: ProdutoDiario): string {
    const condicaoTexto = produto.condicao === 'LACRADO' ? 'Novo Lacrado' : 'Seminovo';

    const mensagem = `Olá! Tenho interesse neste produto:

*${produto.nome_raw}*
${produto.variante ? `Variante: ${produto.variante}` : ''}
Condição: ${condicaoTexto}
Valor: R$ ${produto.preco_venda.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}

*Formas de Pagamento:*
• PIX (à vista)
• Débito (à vista)
• Crédito até 12x*

_*Parcelamento sujeito a juros_

Aguardo retorno!`.trim();

    return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Gera link para contato geral
 */
export function gerarLinkWhatsAppGeral(mensagem?: string): string {
    const msg = mensagem || 'Olá! Vim pelo catálogo ZETA Store.';
    return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(msg)}`;
}

/**
 * Gera link para carrinho completo
 */
export function gerarLinkWhatsAppCarrinho(
    itens: { produto: ProdutoDiario; quantidade: number }[],
    total: number
): string {
    const produtosTexto = itens.map(item =>
        `• ${item.quantidade}x ${item.produto.nome_raw} - R$ ${(item.produto.preco_venda * item.quantidade).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    ).join('\n');

    const mensagem = `Olá! Gostaria de fazer um pedido:

*PRODUTOS:*
${produtosTexto}

*TOTAL: R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}*

*Formas de Pagamento:*
• PIX (à vista)
• Débito (à vista)  
• Crédito até 12x*

_*Parcelamento sujeito a juros_

Aguardo retorno!`.trim();

    return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Gera link para notificar cliente sobre confirmação de pedido
 */
export function gerarLinkNotificacaoConfirmado(telefone: string, pedidoId: string): string {
    const mensagem = `Olá! Seu pedido *#${pedidoId.slice(0, 8)}* foi *CONFIRMADO*! 

Estamos preparando seu pedido e em breve enviaremos.

Obrigado por comprar na ZETA Store!`.trim();

    const telefoneFormatado = telefone.replace(/\D/g, '');
    return `https://wa.me/${telefoneFormatado}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Gera link para notificar cliente sobre envio do pedido
 */
export function gerarLinkNotificacaoEnviado(telefone: string, codigoRastreio: string): string {
    const mensagem = `Olá! Seu pedido foi *ENVIADO*! 

📦 *Código de Rastreio:* ${codigoRastreio}

Acompanhe pelo site dos Correios ou transportadora.

ZETA Store - Obrigado pela preferência!`.trim();

    const telefoneFormatado = telefone.replace(/\D/g, '');
    return `https://wa.me/${telefoneFormatado}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Gera link para notificar cliente que pedido saiu para entrega
 */
export function gerarLinkNotificacaoSaiuEntrega(telefone: string): string {
    const mensagem = `Olá! Seu pedido *SAIU PARA ENTREGA*! 🚚

Fique atento, a entrega será feita hoje!

ZETA Store`.trim();

    const telefoneFormatado = telefone.replace(/\D/g, '');
    return `https://wa.me/${telefoneFormatado}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Gera link para notificar cliente sobre entrega realizada
 */
export function gerarLinkNotificacaoEntregue(telefone: string): string {
    const mensagem = `Olá! Seu pedido foi *ENTREGUE*! ✅

Esperamos que aproveite seu produto!

Qualquer dúvida, estamos à disposição.
ZETA Store - Obrigado pela preferência!`.trim();

    const telefoneFormatado = telefone.replace(/\D/g, '');
    return `https://wa.me/${telefoneFormatado}?text=${encodeURIComponent(mensagem)}`;
}

