import { useState } from 'react';
import type { ProdutoDiario } from '../types';
import { useCarrinho } from '../context/CarrinhoContext';
import PaymentModal from './PaymentModal';
import styles from './ProductCard.module.css';

interface ProductCardProps {
    produto: ProdutoDiario;
}

function ProductCard({ produto }: ProductCardProps) {
    const { adicionarItem, itens } = useCarrinho();
    const [added, setAdded] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    const noCarrinho = itens.some(item => item.produto.id === produto.id);

    const handleAdd = () => {
        adicionarItem(produto);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
    };

    const formatarPreco = (valor: number) => {
        return valor.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    const marca = produto.produto_base?.marca || produto.nome_raw.split(' ')[0].toUpperCase();
    const nome = produto.produto_base?.nome_modelo || produto.nome_raw;
    const descricao = produto.descricao;

    return (
        <>
            <article className={styles.card}>
                <div className={styles.imageWrapper}>
                    {produto.produto_base?.url_imagem ? (
                        <img src={produto.produto_base.url_imagem} alt={nome} className={styles.image} loading="lazy" />
                    ) : (
                        <span className={styles.imagePlaceholder}>{marca.charAt(0)}</span>
                    )}

                    <span className={`badge ${produto.condicao === 'LACRADO' ? 'badge-new' : 'badge-semi'} ${styles.badge}`}>
                        {produto.condicao === 'LACRADO' ? 'NOVO' : 'SEMI'}
                    </span>
                </div>

                <div className={styles.content}>
                    <span className={styles.marca}>{marca}</span>
                    <h3 className={styles.nome}>{nome}</h3>
                    {produto.variante && <span className={styles.variante}>{produto.variante}</span>}
                    {descricao && <p className={styles.descricao}>{descricao}</p>}

                    <div className={styles.precoWrapper}>
                        <p className={styles.preco}>
                            <span className={styles.precoMoeda}>R$ </span>
                            {formatarPreco(produto.preco_venda)}
                        </p>
                    </div>

                    <div className={styles.buttonsWrapper}>
                        <button
                            className={styles.btnWhatsApp}
                            onClick={() => setShowPaymentModal(true)}
                            title="Comprar via WhatsApp"
                        >
                            Comprar
                        </button>
                        <button
                            className={`${styles.btnAdd} ${(added || noCarrinho) ? styles.btnAdded : ''}`}
                            onClick={handleAdd}
                            disabled={added}
                            title="Adicionar ao carrinho"
                        >
                            {added ? '✓' : noCarrinho ? '+1' : '🛒'}
                        </button>
                    </div>
                </div>
            </article>

            {showPaymentModal && (
                <PaymentModal
                    produto={produto}
                    onClose={() => setShowPaymentModal(false)}
                />
            )}
        </>
    );
}

export default ProductCard;
