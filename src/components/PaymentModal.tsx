import { useState } from 'react';
import type { ProdutoDiario } from '../types';
import { validarCupom, usarCupom, type Cupom } from '../services/cuponsService';
import { createOrder } from '../services/ordersService';
import styles from './PaymentModal.module.css';

// Número do WhatsApp
const WHATSAPP_NUMERO = '5567981498564';

interface PaymentModalProps {
    produto: ProdutoDiario;
    onClose: () => void;
}

type FormaPagamento = 'pix' | 'debito' | 'credito';

const FORMAS_PAGAMENTO = [
    { id: 'pix' as FormaPagamento, label: 'PIX', detail: 'À vista - Transferência instantânea', icon: '⚡' },
    { id: 'debito' as FormaPagamento, label: 'Débito', detail: 'À vista - Cartão de débito', icon: '💳' },
    { id: 'credito' as FormaPagamento, label: 'Crédito', detail: 'Até 12x (sujeito a juros)', icon: '💎' },
];

function PaymentModal({ produto, onClose }: PaymentModalProps) {
    const [formaSelecionada, setFormaSelecionada] = useState<FormaPagamento | null>(null);
    const [codigoCupom, setCodigoCupom] = useState('');
    const [cupomAplicado, setCupomAplicado] = useState<Cupom | null>(null);
    const [cupomErro, setCupomErro] = useState('');
    const [validandoCupom, setValidandoCupom] = useState(false);

    // Dados do cliente
    const [clienteNome, setClienteNome] = useState('');
    const [clienteTelefone, setClienteTelefone] = useState('');
    const [criandoPedido, setCriandoPedido] = useState(false);

    const formatarPreco = (valor: number) => {
        return valor.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    // Calcular preço com desconto
    const precoOriginal = produto.preco_venda;
    const desconto = cupomAplicado ? precoOriginal * cupomAplicado.desconto : 0;
    const precoFinal = precoOriginal - desconto;

    const handleValidarCupom = async () => {
        if (!codigoCupom.trim()) return;

        setValidandoCupom(true);
        setCupomErro('');

        const cupom = await validarCupom(codigoCupom);

        if (cupom) {
            setCupomAplicado(cupom);
            setCupomErro('');
        } else {
            setCupomAplicado(null);
            setCupomErro('Cupom inválido ou expirado');
        }

        setValidandoCupom(false);
    };

    const handleRemoverCupom = () => {
        setCupomAplicado(null);
        setCodigoCupom('');
        setCupomErro('');
    };

    const gerarMensagem = () => {
        if (!formaSelecionada) return '';

        const condicaoTexto = produto.condicao === 'LACRADO' ? 'Novo Lacrado' : 'Seminovo';
        const formaPagamento = FORMAS_PAGAMENTO.find(f => f.id === formaSelecionada);

        let mensagem = `Olá! Tenho interesse neste produto:

*${produto.nome_raw}*
${produto.variante ? `Variante: ${produto.variante}` : ''}
Condição: ${condicaoTexto}`;

        if (cupomAplicado) {
            mensagem += `
Valor Original: R$ ${formatarPreco(precoOriginal)}
Cupom: ${cupomAplicado.codigo} (-${(cupomAplicado.desconto * 100).toFixed(0)}%)
*Valor Final: R$ ${formatarPreco(precoFinal)}*`;
        } else {
            mensagem += `
Valor: R$ ${formatarPreco(precoOriginal)}`;
        }

        mensagem += `

*Forma de Pagamento:* ${formaPagamento?.label}${formaSelecionada === 'credito' ? ' (até 12x)' : ' (à vista)'}

_Obs: O envio é realizado após a confirmação do pagamento._

Aguardo retorno!`;

        return mensagem.trim();
    };

    const handleEnviar = async () => {
        if (!formaSelecionada || !clienteNome.trim() || !clienteTelefone.trim()) return;

        setCriandoPedido(true);
        try {
            // Criar pedido no banco
            const produtos = [{
                produtoId: produto.id || '',
                nome: produto.nome_raw,
                variante: produto.variante || '',
                quantidade: 1,
                precoUnitario: precoFinal
            }];

            await createOrder(clienteNome, clienteTelefone, produtos, precoFinal);

            // Registrar uso do cupom se tiver
            if (cupomAplicado) {
                await usarCupom(cupomAplicado.id);
            }

            // Abrir WhatsApp
            const mensagem = gerarMensagem();
            const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
            window.open(url, '_blank');
            onClose();
        } catch (error) {
            console.error('Erro ao criar pedido:', error);
        } finally {
            setCriandoPedido(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h2 className={styles.modalTitle}>Forma de Pagamento</h2>
                    <button className={styles.closeBtn} onClick={onClose}>×</button>
                </div>

                <div className={styles.productSummary}>
                    <p className={styles.productName}>{produto.nome_raw}</p>
                    {cupomAplicado ? (
                        <div className={styles.priceWithDiscount}>
                            <span className={styles.originalPrice}>R$ {formatarPreco(precoOriginal)}</span>
                            <span className={styles.discountBadge}>-{(cupomAplicado.desconto * 100).toFixed(0)}%</span>
                            <p className={styles.finalPrice}>R$ {formatarPreco(precoFinal)}</p>
                        </div>
                    ) : (
                        <p className={styles.productPrice}>R$ {formatarPreco(precoOriginal)}</p>
                    )}
                </div>

                {/* Campo de Cupom */}
                <div className={styles.cupomSection}>
                    <label className={styles.cupomLabel}>Tem cupom de desconto?</label>
                    {cupomAplicado ? (
                        <div className={styles.cupomAplicado}>
                            <span className={styles.cupomCodigo}>{cupomAplicado.codigo}</span>
                            <button onClick={handleRemoverCupom} className={styles.cupomRemover}>Remover</button>
                        </div>
                    ) : (
                        <div className={styles.cupomInput}>
                            <input
                                type="text"
                                value={codigoCupom}
                                onChange={(e) => setCodigoCupom(e.target.value.toUpperCase())}
                                placeholder="Digite o código"
                                className={styles.cupomField}
                            />
                            <button
                                onClick={handleValidarCupom}
                                disabled={validandoCupom || !codigoCupom.trim()}
                                className={styles.cupomBtn}
                            >
                                {validandoCupom ? '...' : 'Aplicar'}
                            </button>
                        </div>
                    )}
                    {cupomErro && <span className={styles.cupomErro}>{cupomErro}</span>}
                </div>

                <div className={styles.paymentOptions}>
                    {FORMAS_PAGAMENTO.map(forma => (
                        <div
                            key={forma.id}
                            className={`${styles.paymentOption} ${formaSelecionada === forma.id ? styles.selected : ''}`}
                            onClick={() => setFormaSelecionada(forma.id)}
                        >
                            <div className={styles.paymentIcon}>{forma.icon}</div>
                            <div className={styles.paymentInfo}>
                                <span className={styles.paymentLabel}>{forma.label}</span>
                                <span className={styles.paymentDetail}>{forma.detail}</span>
                            </div>
                            <div className={styles.radioCircle}></div>
                        </div>
                    ))}
                </div>

                {/* Dados do Cliente */}
                <div className={styles.cupomSection}>
                    <label className={styles.cupomLabel}>Seus dados para contato</label>
                    <div className={styles.clienteInputs}>
                        <input
                            type="text"
                            value={clienteNome}
                            onChange={(e) => setClienteNome(e.target.value)}
                            placeholder="Seu nome"
                            className={styles.cupomField}
                        />
                        <input
                            type="tel"
                            value={clienteTelefone}
                            onChange={(e) => setClienteTelefone(e.target.value)}
                            placeholder="WhatsApp (67) 99999-9999"
                            className={styles.cupomField}
                        />
                    </div>
                </div>

                <p className={styles.avisoEnvio}>Envio realizado após confirmação do pagamento</p>

                <button
                    className={styles.whatsappBtn}
                    onClick={handleEnviar}
                    disabled={!formaSelecionada || !clienteNome.trim() || !clienteTelefone.trim() || criandoPedido}
                >
                    <span className={styles.whatsappBtnIcon}>📱</span>
                    {criandoPedido ? 'Criando pedido...' : 'Enviar via WhatsApp'}
                </button>
            </div>
        </div>
    );
}

export default PaymentModal;

