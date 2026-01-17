import styles from './Footer.module.css';

// Dados da empresa
const EMPRESA = {
    cnpj: '33.849.664/0001-89',
    whatsapp: '5567981498564',
    whatsappDisplay: '(67) 98149-8564',
};

function Footer() {
    const whatsappLink = `https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent('Olá! Vim pelo catálogo ZETA Store.')}`;

    return (
        <footer className={styles.footer}>
            <div className={styles.footerContent}>
                {/* Formas de Pagamento */}
                <div className={styles.paymentSection}>
                    <h3 className={styles.paymentTitle}>Formas de Pagamento</h3>
                    <div className={styles.paymentMethods}>
                        <div className={styles.paymentMethod}>
                            <div className={styles.paymentIcon}>💳</div>
                            <span className={styles.paymentLabel}>Crédito</span>
                            <span className={styles.paymentDetail}>até 12x*</span>
                        </div>
                        <div className={styles.paymentMethod}>
                            <div className={styles.paymentIcon}>💳</div>
                            <span className={styles.paymentLabel}>Débito</span>
                            <span className={styles.paymentDetail}>à vista</span>
                        </div>
                        <div className={styles.paymentMethod}>
                            <div className={styles.paymentIcon}>⚡</div>
                            <span className={styles.paymentLabel}>PIX</span>
                            <span className={styles.paymentDetail}>à vista</span>
                        </div>
                    </div>
                    <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.75rem' }}>
                        *Parcelamento sujeito a juros da operadora
                    </p>
                </div>

                {/* Info da Empresa */}
                <div className={styles.companyInfo}>
                    <span className={styles.logo}>ZETA STORE</span>
                    <span className={styles.cnpj}>CNPJ: {EMPRESA.cnpj}</span>

                    <a
                        href={whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.whatsappButton}
                    >
                        <span className={styles.whatsappIcon}>📱</span>
                        Fale Conosco: {EMPRESA.whatsappDisplay}
                    </a>
                </div>

                {/* Copyright */}
                <div className={styles.copyright}>
                    © 2026 ZETA Store. Todos os direitos reservados.
                </div>
            </div>
        </footer>
    );
}

export default Footer;
