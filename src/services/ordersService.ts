import { supabase } from '../lib/supabase';
import type { Order, OrderStatus } from '../types';

const TABLES = {
    ORDERS: 'orders'
};

/**
 * Mapeamento de status para labels em português
 */
export const STATUS_LABELS: Record<OrderStatus, string> = {
    pending: 'Pendente',
    confirmed: 'Confirmado',
    dispatched: 'Enviado',
    out_for_delivery: 'Saiu para Entrega',
    delivered: 'Entregue'
};

/**
 * Cores para cada status
 */
export const STATUS_COLORS: Record<OrderStatus, string> = {
    pending: '#f59e0b',      // amarelo
    confirmed: '#3b82f6',    // azul
    dispatched: '#f97316',   // laranja
    out_for_delivery: '#8b5cf6', // roxo
    delivered: '#22c55e'     // verde
};

/**
 * Busca pedidos, opcionalmente filtrados por status
 */
export async function getOrders(status?: OrderStatus): Promise<Order[]> {
    let query = supabase
        .from(TABLES.ORDERS)
        .select('*')
        .order('created_at', { ascending: false });

    if (status) {
        query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Erro ao buscar pedidos:', error);
        return [];
    }

    // Converter snake_case para camelCase
    return (data || []).map(row => ({
        id: row.id,
        clienteNome: row.cliente_nome,
        clienteTelefone: row.cliente_telefone,
        produtos: row.produtos,
        total: row.total,
        status: row.status,
        codigoRastreio: row.codigo_rastreio,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    }));
}

/**
 * Atualiza o status de um pedido
 */
export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
    const { error } = await supabase
        .from(TABLES.ORDERS)
        .update({
            status,
            updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

    if (error) {
        console.error('Erro ao atualizar status:', error);
        return false;
    }

    return true;
}

/**
 * Adiciona código de rastreio a um pedido
 */
export async function addTrackingCode(orderId: string, codigoRastreio: string): Promise<boolean> {
    const { error } = await supabase
        .from(TABLES.ORDERS)
        .update({
            codigo_rastreio: codigoRastreio,
            updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

    if (error) {
        console.error('Erro ao adicionar código de rastreio:', error);
        return false;
    }

    return true;
}

/**
 * Cria um novo pedido (chamado quando cliente finaliza compra via WhatsApp)
 */
export async function createOrder(
    clienteNome: string,
    clienteTelefone: string,
    produtos: Order['produtos'],
    total: number
): Promise<Order | null> {
    const { data, error } = await supabase
        .from(TABLES.ORDERS)
        .insert({
            cliente_nome: clienteNome,
            cliente_telefone: clienteTelefone,
            produtos,
            total,
            status: 'pending'
        })
        .select()
        .single();

    if (error) {
        console.error('Erro ao criar pedido:', error);
        return null;
    }

    return {
        id: data.id,
        clienteNome: data.cliente_nome,
        clienteTelefone: data.cliente_telefone,
        produtos: data.produtos,
        total: data.total,
        status: data.status,
        codigoRastreio: data.codigo_rastreio,
        createdAt: data.created_at,
        updatedAt: data.updated_at
    };
}

/**
 * Exclui um pedido
 */
export async function deleteOrder(orderId: string): Promise<boolean> {
    const { error } = await supabase
        .from(TABLES.ORDERS)
        .delete()
        .eq('id', orderId);

    if (error) {
        console.error('Erro ao excluir pedido:', error);
        return false;
    }

    return true;
}
