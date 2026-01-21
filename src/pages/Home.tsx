import { useState, useEffect, useMemo } from 'react';
import type { Categoria, ProdutoDiario } from '../types';
import { getCategorias, getProdutos } from '../services/productsService';
import CategoryFilter from '../components/CategoryFilter';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';
import styles from './Home.module.css';

// Dados locais de fallback caso o Supabase falhe
const CATEGORIAS_FALLBACK: Categoria[] = [
    { id: 'cat-iphone-semi', nome: 'iPhone Semi', margem: 0.30, icone: '', ordem: 1 },
    { id: 'cat-iphone-lac', nome: 'iPhone Lacrado', margem: 0.25, icone: '', ordem: 2 },
    { id: 'cat-redmi', nome: 'Redmi', margem: 0.30, icone: '', ordem: 3 },
    { id: 'cat-poco', nome: 'Poco', margem: 0.30, icone: '', ordem: 4 },
    { id: 'cat-fones', nome: 'Fones', margem: 0.35, icone: '', ordem: 8 },
    { id: 'cat-relogios', nome: 'Relógios', margem: 0.30, icone: '', ordem: 9 },
    { id: 'cat-outros', nome: 'Smart Home', margem: 0.30, icone: '', ordem: 10 },
];

function Home() {
    const [categorias, setCategorias] = useState<Categoria[]>(CATEGORIAS_FALLBACK);
    const [produtos, setProdutos] = useState<ProdutoDiario[]>([]);
    const [categoriaSelecionada, setCategoriaSelecionada] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [busca, setBusca] = useState('');

    // Carregar categorias e produtos do Supabase
    useEffect(() => {
        async function carregarDados() {
            setLoading(true);
            try {
                const [cats, prods] = await Promise.all([
                    getCategorias(),
                    getProdutos()
                ]);

                if (cats.length > 0) setCategorias(cats);
                setProdutos(prods);
            } catch (error) {
                console.error('Erro ao carregar dados:', error);
            } finally {
                setLoading(false);
            }
        }

        carregarDados();
    }, []);

    // Filtrar produtos por categoria e busca
    const produtosFiltrados = useMemo(() => {
        let filtered = produtos;

        if (categoriaSelecionada) {
            filtered = filtered.filter(p => p.categoria?.id === categoriaSelecionada);
        }

        if (busca.trim()) {
            const termo = busca.toLowerCase();
            filtered = filtered.filter(p =>
                p.nome_raw.toLowerCase().includes(termo) ||
                p.descricao?.toLowerCase().includes(termo) ||
                p.variante.toLowerCase().includes(termo)
            );
        }

        return filtered;
    }, [produtos, categoriaSelecionada, busca]);

    return (
        <div className={styles.home}>
            <section className={styles.hero}>
                <h1 className={styles.heroTitle}>
                    <span className="text-gradient">Eletrônicos Premium</span>
                </h1>
                <p className={styles.heroSubtitle}>Lista atualizada diariamente • Preços especiais para revenda</p>

                <div className={styles.badges}>
                    <div className={styles.badge}>
                        <span className={styles.badgeIcon}>⚡</span>
                        <div className={styles.badgeText}>
                            <strong>Entrega em até 36h</strong>
                            <span>Campo Grande - MS</span>
                        </div>
                    </div>
                    <div className={styles.badge}>
                        <span className={styles.badgeIcon}>🚚</span>
                        <div className={styles.badgeText}>
                            <strong>Despacho para todo MS</strong>
                            <span>Enviamos para o interior</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Barra de Busca */}
            <div className={styles.searchWrapper}>
                <input
                    type="search"
                    className={styles.searchInput}
                    placeholder="Buscar produtos..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
            </div>

            <CategoryFilter
                categorias={categorias}
                categoriaSelecionada={categoriaSelecionada}
                onCategoriaSelecionada={setCategoriaSelecionada}
                produtos={produtos}
            />

            <section className={styles.productsSection}>
                <h2 className={styles.sectionTitle}>
                    {categoriaSelecionada ? categorias.find(c => c.id === categoriaSelecionada)?.nome : 'Todos os Produtos'}
                    <span className={styles.productCount}>{produtosFiltrados.length}</span>
                </h2>

                {loading ? (
                    <div className={styles.productsGrid}>
                        {[...Array(8)].map((_, i) => (
                            <ProductCardSkeleton key={i} />
                        ))}
                    </div>
                ) : (
                    <div className={styles.productsGrid}>
                        {produtosFiltrados.length > 0 ? (
                            produtosFiltrados.map(produto => <ProductCard key={produto.id} produto={produto} />)
                        ) : (
                            <div className={styles.emptyState}>
                                <p>{busca ? 'Nenhum produto encontrado para essa busca' : 'Nenhum produto nesta categoria'}</p>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Home;
