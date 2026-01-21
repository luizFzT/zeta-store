import styles from './ProductCardSkeleton.module.css';

export function ProductCardSkeleton() {
    return (
        <div className={styles.card}>
            <div className={styles.imageSkeleton}></div>
            <div className={styles.content}>
                <div className={styles.marcaSkeleton}></div>
                <div className={styles.nomeSkeleton}></div>
                <div className={styles.varianteSkeleton}></div>
                <div className={styles.precoSkeleton}></div>
                <div className={styles.buttonSkeleton}></div>
            </div>
        </div>
    );
}
