import { supabase } from '../lib/supabase';

// Constante para a tabela de cupons
const TABLE_CUPONS = 'zeta_cupons';

// Tipo do cupom
export interface Cupom {
    id: string;
    codigo: string;
    desconto: number;
    ativo: boolean;
    validade: string | null;
    uso_maximo: number;
    uso_atual: number;
    created_at: string;
}

// Buscar todos os cupons
export async function getCupons(): Promise<Cupom[]> {
    const { data, error } = await supabase
        .from(TABLE_CUPONS)
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Erro ao buscar cupons:', error);
        return [];
    }

    return data as Cupom[];
}

// Criar novo cupom
export async function criarCupom(
    codigo: string,
    desconto: number,
    validade?: string,
    usoMaximo: number = 100
): Promise<Cupom | null> {
    const { data, error } = await supabase
        .from(TABLE_CUPONS)
        .insert({
            codigo: codigo.toUpperCase(),
            desconto,
            validade: validade || null,
            uso_maximo: usoMaximo,
        })
        .select()
        .single();

    if (error) {
        console.error('Erro ao criar cupom:', error);
        return null;
    }

    return data as Cupom;
}

// Ativar/desativar cupom
export async function toggleCupom(id: string, ativo: boolean): Promise<boolean> {
    const { error } = await supabase
        .from(TABLE_CUPONS)
        .update({ ativo })
        .eq('id', id);

    return !error;
}

// Excluir cupom
export async function excluirCupom(id: string): Promise<boolean> {
    const { error } = await supabase
        .from(TABLE_CUPONS)
        .delete()
        .eq('id', id);

    return !error;
}

// Validar cupom (para uso no checkout)
export async function validarCupom(codigo: string): Promise<Cupom | null> {
    console.log('Validando cupom:', codigo);

    const { data, error } = await supabase
        .from(TABLE_CUPONS)
        .select('*')
        .eq('codigo', codigo.toUpperCase())
        .eq('ativo', true)
        .single();

    if (error || !data) {
        console.log('Cupom não encontrado ou erro:', error);
        return null;
    }

    const cupom = data as Cupom;
    console.log('Cupom encontrado:', cupom);

    // Verifica se ainda pode ser usado
    if (cupom.uso_atual >= cupom.uso_maximo) {
        console.log('Cupom atingiu uso máximo');
        return null;
    }

    // Verifica validade (inclui o dia inteiro)
    if (cupom.validade) {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        const validade = new Date(cupom.validade);
        validade.setHours(23, 59, 59, 999);

        if (validade < hoje) {
            console.log('Cupom expirado');
            return null;
        }
    }

    return cupom;
}

// Usar cupom (incrementar contador)
export async function usarCupom(id: string): Promise<boolean> {
    const { error } = await supabase
        .from(TABLE_CUPONS)
        .update({ uso_atual: supabase.rpc('increment_uso', { cupom_id: id }) })
        .eq('id', id);

    // Fallback: buscar e atualizar manualmente
    if (error) {
        const { data } = await supabase
            .from(TABLE_CUPONS)
            .select('uso_atual')
            .eq('id', id)
            .single();

        if (data) {
            await supabase
                .from(TABLE_CUPONS)
                .update({ uso_atual: (data.uso_atual || 0) + 1 })
                .eq('id', id);
        }
    }

    return true;
}

// Gerar código aleatório
export function gerarCodigoCupom(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = 'ZETA';
    for (let i = 0; i < 6; i++) {
        codigo += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return codigo;
}
