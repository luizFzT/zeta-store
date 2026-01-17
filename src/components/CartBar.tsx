import { Link } from 'react-router-dom';
import { useCarrinho } from '../context/CarrinhoContext';
import styles from './CartBar.module.css';

function CartBar() {
    const { totalItens, total } = useCarrinho();

    const formatarPreco = (valor: number) => {
        return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <div className={`${styles.cartBar} ${totalItens > 0 ? styles.cartBarVisible : ''}`}>
            <div className={styles.cartBarContent}>
                <div className={styles.cartInfo}>
                    <div className={styles.cartBadge}>
                        <span className={styles.cartCount}>{totalItens}</span>
                    </div>
                    <div className={styles.cartText}>
                        <span className={styles.cartLabel}>Total do pedido</span>
                        <span className={styles.cartTotal}>R$ {formatarPreco(total)}</span>
                    </div>
                </div>
                <Link to="/carrinho" className={styles.cartBtn}>Ver Carrinho →</Link>
            </div>
        </div>
    );
}

export default CartBar;
