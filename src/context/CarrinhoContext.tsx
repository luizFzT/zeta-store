import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import type { ItemCarrinho, ProdutoDiario, Cupom, CarrinhoContextType } from '../types';
import { validarCupom } from '../services/cuponsService';

const CarrinhoContext = createContext<CarrinhoContextType | null>(null);

export function CarrinhoProvider({ children }: { children: ReactNode }) {
    const [itens, setItens] = useState<ItemCarrinho[]>([]);
    const [cupomAplicado, setCupomAplicado] = useState<Cupom | null>(null);

    const adicionarItem = useCallback((produto: ProdutoDiario) => {
        setItens(prev => {
            const existente = prev.find(item => item.produto.id === produto.id);
            if (existente) {
                return prev.map(item =>
                    item.produto.id === produto.id
                        ? { ...item, quantidade: item.quantidade + 1 }
                        : item
                );
            }
            return [...prev, { produto, quantidade: 1 }];
        });
    }, []);

    const removerItem = useCallback((produtoId: string) => {
        setItens(prev => prev.filter(item => item.produto.id !== produtoId));
    }, []);

    const atualizarQuantidade = useCallback((produtoId: string, quantidade: number) => {
        if (quantidade <= 0) {
            setItens(prev => prev.filter(item => item.produto.id !== produtoId));
            return;
        }
        setItens(prev =>
            prev.map(item =>
                item.produto.id === produtoId ? { ...item, quantidade } : item
            )
        );
    }, []);

    const limparCarrinho = useCallback(() => {
        setItens([]);
        setCupomAplicado(null);
    }, []);

    const aplicarCupom = useCallback(async (codigo: string): Promise<boolean> => {
        // Buscar cupom do Supabase
        const cupom = await validarCupom(codigo);
        if (cupom) {
            setCupomAplicado({
                id: cupom.id,
                codigo: cupom.codigo,
                desconto: cupom.desconto,
                ativo: cupom.ativo,
                validade: cupom.validade,
            });
            return true;
        }
        return false;
    }, []);

    const removerCupom = useCallback(() => {
        setCupomAplicado(null);
    }, []);

    const subtotal = useMemo(() => {
        return itens.reduce((acc, item) => acc + item.produto.preco_venda * item.quantidade, 0);
    }, [itens]);

    const desconto = useMemo(() => {
        if (!cupomAplicado) return 0;
        return subtotal * cupomAplicado.desconto;
    }, [subtotal, cupomAplicado]);

    const total = useMemo(() => subtotal - desconto, [subtotal, desconto]);

    const totalItens = useMemo(() => {
        return itens.reduce((acc, item) => acc + item.quantidade, 0);
    }, [itens]);

    const value: CarrinhoContextType = {
        itens,
        adicionarItem,
        removerItem,
        atualizarQuantidade,
        limparCarrinho,
        cupomAplicado,
        aplicarCupom,
        removerCupom,
        subtotal,
        desconto,
        total,
        totalItens,
    };

    return (
        <CarrinhoContext.Provider value={value}>
            {children}
        </CarrinhoContext.Provider>
    );
}

export function useCarrinho(): CarrinhoContextType {
    const context = useContext(CarrinhoContext);
    if (!context) {
        throw new Error('useCarrinho deve ser usado dentro de CarrinhoProvider');
    }
    return context;
}

