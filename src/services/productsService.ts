import { supabase, TABLES } from '../lib/supabase';
import type { Categoria, ProdutoDiario } from '../types';

// Tipos do banco de dados
interface DBCategoria {
    id: string;
    nome: string;
    margem: number;
    icone: string | null;
    ordem: number;
}

interface DBProduto {
    id: string;
    nome: string;
    marca: string;
    categoria_id: string | null;
    variante: string | null;
    descricao: string | null;
    condicao: 'LACRADO' | 'SEMI_NOVO';
    preco_atacado: number;
    preco_venda: number;
    url_imagem: string | null;
    ativo: boolean;
    data_lista: string;
}

// Buscar todas as categorias
export async function getCategorias(): Promise<Categoria[]> {
    const { data, error } = await supabase
        .from(TABLES.CATEGORIAS)
        .select('*')
        .order('ordem');

    if (error) {
        console.error('Erro ao buscar categorias:', error);
        return [];
    }

    return (data as DBCategoria[]).map(cat => ({
        id: cat.id,
        nome: cat.nome,
        margem: cat.margem,
        icone: cat.icone || '',
        ordem: cat.ordem,
    }));
}

// Buscar todos os produtos ativos
export async function getProdutos(categoriaId?: string): Promise<ProdutoDiario[]> {
    let query = supabase
        .from(TABLES.PRODUTOS)
        .select('*, categoria:zeta_categorias(*)')
        .eq('ativo', true)
        .eq('disponivel_hoje', true)
        .order('marca')
        .order('nome');

    if (categoriaId) {
        query = query.eq('categoria_id', categoriaId);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Erro ao buscar produtos:', error);
        return [];
    }

    return (data as (DBProduto & { categoria: DBCategoria | null })[]).map(prod => ({
        id: prod.id,
        produto_base_id: null,
        nome_raw: prod.nome,
        variante: prod.variante || '',
        condicao: prod.condicao,
        preco_atacado: prod.preco_atacado,
        preco_venda: prod.preco_venda,
        data_lista: prod.data_lista,
        ativo: prod.ativo,
        descricao: prod.descricao || undefined,
        produto_base: prod.url_imagem ? {
            id: prod.id,
            nome_modelo: prod.nome,
            categoria_id: prod.categoria_id || '',
            marca: prod.marca,
            url_imagem: prod.url_imagem,
            palavras_chave: [],
        } : undefined,
        categoria: prod.categoria ? {
            id: prod.categoria.id,
            nome: prod.categoria.nome,
            margem: prod.categoria.margem,
            icone: prod.categoria.icone || '',
            ordem: prod.categoria.ordem,
        } : undefined,
    }));
}

// Buscar produtos por termo de busca
export async function buscarProdutos(termo: string): Promise<ProdutoDiario[]> {
    const { data, error } = await supabase
        .from(TABLES.PRODUTOS)
        .select('*, categoria:zeta_categorias(*)')
        .eq('ativo', true)
        .or(`nome.ilike.%${termo}%,marca.ilike.%${termo}%,descricao.ilike.%${termo}%`)
        .order('marca')
        .order('nome');

    if (error) {
        console.error('Erro ao buscar produtos:', error);
        return [];
    }

    return (data as (DBProduto & { categoria: DBCategoria | null })[]).map(prod => ({
        id: prod.id,
        produto_base_id: null,
        nome_raw: prod.nome,
        variante: prod.variante || '',
        condicao: prod.condicao,
        preco_atacado: prod.preco_atacado,
        preco_venda: prod.preco_venda,
        data_lista: prod.data_lista,
        ativo: prod.ativo,
        descricao: prod.descricao || undefined,
        produto_base: prod.url_imagem ? {
            id: prod.id,
            nome_modelo: prod.nome,
            categoria_id: prod.categoria_id || '',
            marca: prod.marca,
            url_imagem: prod.url_imagem,
            palavras_chave: [],
        } : undefined,
        categoria: prod.categoria ? {
            id: prod.categoria.id,
            nome: prod.categoria.nome,
            margem: prod.categoria.margem,
            icone: prod.categoria.icone || '',
            ordem: prod.categoria.ordem,
        } : undefined,
    }));
}

// Alias para buscar produtos disponíveis hoje (usado em Recibos)
export async function getProdutosDia(): Promise<ProdutoDiario[]> {
    return getProdutos();
}
