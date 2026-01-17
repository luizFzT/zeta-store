import type { Categoria, ProdutoDiario } from '../types';
import styles from './CategoryFilter.module.css';

interface CategoryFilterProps {
    categorias: Categoria[];
    categoriaSelecionada: string | null;
    onCategoriaSelecionada: (categoriaId: string | null) => void;
    produtos: ProdutoDiario[];
}

function CategoryFilter({ categorias, categoriaSelecionada, onCategoriaSelecionada, produtos }: CategoryFilterProps) {
    const contarProdutos = (categoriaId: string | null) => {
        if (categoriaId === null) return produtos.length;
        return produtos.filter(p => p.categoria?.id === categoriaId).length;
    };

    return (
        <nav className={styles.filterWrapper}>
            <ul className={styles.filterList}>
                <li className={styles.filterItem}>
                    <button
                        className={`${styles.filterBtn} ${categoriaSelecionada === null ? styles.filterBtnActive : ''}`}
                        onClick={() => onCategoriaSelecionada(null)}
                    >
                        <span>Todos</span>
                        <span className={styles.filterCount}>{contarProdutos(null)}</span>
                    </button>
                </li>
                {categorias.map(cat => (
                    <li key={cat.id} className={styles.filterItem}>
                        <button
                            className={`${styles.filterBtn} ${categoriaSelecionada === cat.id ? styles.filterBtnActive : ''}`}
                            onClick={() => onCategoriaSelecionada(cat.id)}
                        >
                            <span>{cat.nome}</span>
                            <span className={styles.filterCount}>{contarProdutos(cat.id)}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default CategoryFilter;
