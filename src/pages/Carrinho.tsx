import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCarrinho } from '../context/CarrinhoContext';
import { usarCupom } from '../services/cuponsService';
import { createOrder } from '../services/ordersService';
import styles from './Carrinho.module.css';

const WHATSAPP_NUMBER = '5567981498564';

type FormaPagamento = 'pix' | 'debito' | 'credito';

const FORMAS_PAGAMENTO = [
    { id: 'pix' as FormaPagamento, label: 'PIX', detail: 'À vista', icon: '⚡' },
    { id: 'debito' as FormaPagamento, label: 'Débito', detail: 'À vista', icon: '💳' },
    { id: 'credito' as FormaPagamento, label: 'Crédito', detail: 'Até 12x*', icon: '💎' },
];

function Carrinho() {
    const { itens, atualizarQuantidade, removerItem, cupomAplicado, aplicarCupom, removerCupom, subtotal, desconto, total, totalItens, limparCarrinho } = useCarrinho();
    const [codigoCupom, setCodigoCupom] = useState('');
    const [cupomError, setCupomError] = useState('');
    const [formaSelecionada, setFormaSelecionada] = useState<FormaPagamento | null>(null);

    // Modal de dados do cliente
    const [showModal, setShowModal] = useState(false);
    const [clienteNome, setClienteNome] = useState('');
    const [clienteTelefone, setClienteTelefone] = useState('');
    const [criandoPedido, setCriandoPedido] = useState(false);

    const formatarPreco = (valor: number) => valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const handleAplicarCupom = async () => {
        if (!codigoCupom.trim()) return;
        setCupomError('');
        const sucesso = await aplicarCupom(codigoCupom);
        if (sucesso) setCodigoCupom('');
        else setCupomError('Cupom inválido ou expirado');
    };

    const gerarLinkWhatsApp = () => {
        const formaPagamento = FORMAS_PAGAMENTO.find(f => f.id === formaSelecionada);

        let msg = `*PEDIDO ZETA STORE*\n\nOlá! Gostaria de encomendar:\n\n`;
        itens.forEach(item => {
            msg += `• ${item.quantidade}x ${item.produto.nome_raw}`;
            if (item.produto.variante) msg += ` (${item.produto.variante})`;
            msg += ` - R$ ${formatarPreco(item.produto.preco_venda * item.quantidade)}\n`;
        });
        if (cupomAplicado) {
            msg += `\nCupom: ${cupomAplicado.codigo} (-${(cupomAplicado.desconto * 100).toFixed(0)}%)\n`;
            msg += `Desconto: -R$ ${formatarPreco(desconto)}\n`;
        }
        msg += `\n*TOTAL: R$ ${formatarPreco(total)}*`;
        msg += `\n\n*Forma de Pagamento:* ${formaPagamento?.label}${formaSelecionada === 'credito' ? ' (até 12x)' : ' (à vista)'}`;
        if (formaSelecionada === 'credito') {
            msg += `\n_*Parcelamento sujeito a juros_`;
        }
        msg += `\n\n_Obs: O envio é realizado após a confirmação do pagamento._`;
        msg += `\n\nAguardo retorno!`;
        return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    };

    if (itens.length === 0) {
        return (
            <div className={styles.cart}>
                <div className={styles.header}>
                    <Link to="/" className={styles.backLink}>← Voltar às compras</Link>
                </div>
                <div className={styles.emptyCart}>
                    <h2 className={styles.emptyTitle}>Seu carrinho está vazio</h2>
                    <p className={styles.emptyText}>Adicione produtos para fazer seu pedido</p>
                    <Link to="/" className="btn-neon">Ver Produtos</Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.cart}>
            <div className={styles.header}>
                <Link to="/" className={styles.backLink}>← Continuar comprando</Link>
                <h1 className={styles.title}>Meu Carrinho <span className={styles.itemCount}>({totalItens} {totalItens === 1 ? 'item' : 'itens'})</span></h1>
            </div>

            <div className={styles.itemsList}>
                {itens.map(item => (
                    <div key={item.produto.id} className={styles.item}>
                        <div className={styles.itemImage}></div>
                        <div className={styles.itemInfo}>
                            <h3 className={styles.itemName}>{item.produto.nome_raw}</h3>
                            {item.produto.variante && <span className={styles.itemVariante}>{item.produto.variante}</span>}
                            <span className={styles.itemPreco}>R$ {formatarPreco(item.produto.preco_venda * item.quantidade)}</span>
                        </div>
                        <div className={styles.itemActions}>
                            <div className={styles.quantityControl}>
                                <button className={styles.quantityBtn} onClick={() => atualizarQuantidade(item.produto.id, item.quantidade - 1)}>−</button>
                                <span className={styles.quantityValue}>{item.quantidade}</span>
                                <button className={styles.quantityBtn} onClick={() => atualizarQuantidade(item.produto.id, item.quantidade + 1)}>+</button>
                            </div>
                            <button className={styles.removeBtn} onClick={() => removerItem(item.produto.id)}>Remover</button>
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.couponSection}>
                <h3 className={styles.couponTitle}>Cupom de desconto</h3>
                {cupomAplicado ? (
                    <div className={styles.couponApplied}>
                        <span className={styles.couponAppliedText}>✓ Cupom <strong>{cupomAplicado.codigo}</strong> aplicado (-{(cupomAplicado.desconto * 100).toFixed(0)}%)</span>
                        <button className={styles.couponRemoveBtn} onClick={removerCupom}>Remover</button>
                    </div>
                ) : (
                    <>
                        <div className={styles.couponForm}>
                            <input type="text" className={styles.couponInput} placeholder="Digite o código do cupom" value={codigoCupom} onChange={e => setCodigoCupom(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && handleAplicarCupom()} />
                            <button className={styles.couponBtn} onClick={handleAplicarCupom}>Aplicar</button>
                        </div>
                        {cupomError && <p className={styles.couponError}>{cupomError}</p>}
                    </>
                )}
            </div>

            {/* Forma de Pagamento */}
            <div className={styles.paymentSection}>
                <h3 className={styles.paymentTitle}>Forma de Pagamento</h3>
                <div className={styles.paymentOptions}>
                    {FORMAS_PAGAMENTO.map(forma => (
                        <button
                            key={forma.id}
                            className={`${styles.paymentOption} ${formaSelecionada === forma.id ? styles.selected : ''}`}
                            onClick={() => setFormaSelecionada(forma.id)}
                        >
                            <span className={styles.paymentIcon}>{forma.icon}</span>
                            <span className={styles.paymentLabel}>{forma.label}</span>
                            <span className={styles.paymentDetail}>{forma.detail}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.summary}>
                <div className={styles.summaryRow}><span>Subtotal</span><span>R$ {formatarPreco(subtotal)}</span></div>
                {cupomAplicado && <div className={`${styles.summaryRow} ${styles.discount}`}><span>Desconto ({cupomAplicado.codigo})</span><span>-R$ {formatarPreco(desconto)}</span></div>}
                <div className={styles.summaryTotal}><span>Total</span><span className={styles.summaryTotalValue}>R$ {formatarPreco(total)}</span></div>
            </div>

            <button
                className={`${styles.whatsappBtn} ${!formaSelecionada ? styles.disabled : ''}`}
                onClick={() => {
                    if (!formaSelecionada) return;
                    setShowModal(true);
                }}
                disabled={!formaSelecionada}
            >
                <svg className={styles.whatsappIcon} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                {formaSelecionada ? 'Finalizar via WhatsApp' : 'Selecione a forma de pagamento'}
            </button>

            {/* Modal de Dados do Cliente */}
            {showModal && (
                <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h3 className={styles.modalTitle}>Seus Dados</h3>
                        <p className={styles.modalDesc}>Informe seus dados para finalizarmos o pedido</p>

                        <div className={styles.formGroup}>
                            <label>Nome</label>
                            <input
                                type="text"
                                value={clienteNome}
                                onChange={(e) => setClienteNome(e.target.value)}
                                placeholder="Seu nome"
                                className={styles.modalInput}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>WhatsApp</label>
                            <input
                                type="tel"
                                value={clienteTelefone}
                                onChange={(e) => setClienteTelefone(e.target.value)}
                                placeholder="(67) 99999-9999"
                                className={styles.modalInput}
                            />
                        </div>

                        <button
                            className={styles.modalBtn}
                            disabled={!clienteNome.trim() || !clienteTelefone.trim() || criandoPedido}
                            onClick={async () => {
                                setCriandoPedido(true);
                                try {
                                    // Criar pedido no banco
                                    const produtos = itens.map(item => ({
                                        produtoId: item.produto.id,
                                        nome: item.produto.nome_raw,
                                        variante: item.produto.variante || '',
                                        quantidade: item.quantidade,
                                        precoUnitario: item.produto.preco_venda
                                    }));

                                    await createOrder(clienteNome, clienteTelefone, produtos, total);

                                    // Registrar uso do cupom
                                    if (cupomAplicado) {
                                        await usarCupom(cupomAplicado.id);
                                    }

                                    // Abrir WhatsApp
                                    window.open(gerarLinkWhatsApp(), '_blank');

                                    // Limpar e fechar
                                    setShowModal(false);
                                    setTimeout(() => limparCarrinho(), 500);
                                } catch (error) {
                                    console.error('Erro ao criar pedido:', error);
                                } finally {
                                    setCriandoPedido(false);
                                }
                            }}
                        >
                            {criandoPedido ? 'Criando pedido...' : 'Finalizar e Abrir WhatsApp'}
                        </button>

                        <button className={styles.modalCancelBtn} onClick={() => setShowModal(false)}>
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Carrinho;

