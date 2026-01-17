import { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './Header.module.css';

function Header() {
    const [showGarantia, setShowGarantia] = useState(false);

    const hoje = new Date().toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    return (
        <>
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <Link to="/" className={styles.logo}>
                        <div className={styles.logoIcon}>Z</div>
                        <div className={styles.logoText}>
                            ZETA<span>Store</span>
                        </div>
                    </Link>

                    <div className={styles.headerRight}>
                        <button
                            className={styles.garantiaBtn}
                            onClick={() => setShowGarantia(true)}
                        >
                            🛡️ Garantia
                        </button>
                        <div className={styles.headerDate}>
                            <span>Lista de {hoje}</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Modal de Garantia */}
            {showGarantia && (
                <div className={styles.modalOverlay} onClick={() => setShowGarantia(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <button className={styles.modalClose} onClick={() => setShowGarantia(false)}>×</button>
                        <h2>🛡️ Política de Garantia</h2>
                        <div className={styles.garantiaContent}>
                            <p className={styles.destaque}>
                                Todos os aparelhos possuem <strong>garantia de 1 mês</strong>
                            </p>
                            <h3>O que NÃO está coberto:</h3>
                            <ul>
                                <li>❌ Avarias físicas (quedas, impactos)</li>
                                <li>❌ Danos por água ou líquidos</li>
                                <li>❌ Quebra de tela ou componentes</li>
                                <li>❌ Mau uso do aparelho</li>
                            </ul>
                            <h3>O que ESTÁ coberto:</h3>
                            <ul>
                                <li>✅ Defeitos de fabricação</li>
                                <li>✅ Problemas de software</li>
                                <li>✅ Falhas de hardware não causadas pelo usuário</li>
                            </ul>
                            <p className={styles.nota}>
                                Para acionar a garantia, entre em contato via WhatsApp com a nota de compra.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Header;
