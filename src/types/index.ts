// Tipos principais do ZETA Store

export interface Categoria {
    id: string;
    nome: string;
    margem: number;
    icone: string;
    ordem: number;
}

export interface ProdutoBase {
    id: string;
    nome_modelo: string;
    categoria_id: string;
    marca: string;
    url_imagem: string | null;
    palavras_chave: string[];
}

export interface ProdutoDiario {
    id: string;
    produto_base_id: string | null;
    nome_raw: string;
    variante: string;
    condicao: 'LACRADO' | 'SEMI_NOVO';
    preco_atacado: number;
    preco_venda: number;
    data_lista: string;
    ativo: boolean;
    descricao?: string;
    produto_base?: ProdutoBase;
    categoria?: Categoria;
}

export interface Cupom {
    id: string;
    codigo: string;
    desconto: number;
    ativo: boolean;
    validade: string | null;
}

export interface ItemCarrinho {
    produto: ProdutoDiario;
    quantidade: number;
}

export interface Config {
    whatsapp: string;
    margem_padrao: number;
    nome_loja: string;
}

export interface CarrinhoContextType {
    itens: ItemCarrinho[];
    adicionarItem: (produto: ProdutoDiario) => void;
    removerItem: (produtoId: string) => void;
    atualizarQuantidade: (produtoId: string, quantidade: number) => void;
    limparCarrinho: () => void;
    cupomAplicado: Cupom | null;
    aplicarCupom: (codigo: string) => Promise<boolean>;
    removerCupom: () => void;
    subtotal: number;
    desconto: number;
    total: number;
    totalItens: number;
}

// Tipos para gestão de pedidos
export type OrderStatus = 'pending' | 'confirmed' | 'dispatched' | 'out_for_delivery' | 'delivered';

export interface OrderItem {
    produtoId: string;
    nome: string;
    variante: string;
    quantidade: number;
    precoUnitario: number;
}

export interface Order {
    id: string;
    clienteNome: string;
    clienteTelefone: string;
    produtos: OrderItem[];
    total: number;
    status: OrderStatus;
    codigoRastreio: string | null;
    createdAt: string;
    updatedAt: string;
}

