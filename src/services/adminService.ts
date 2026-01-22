import { supabase, TABLES } from '../lib/supabase';

// Tipos para o parser
export interface ProdutoParsed {
    nome: string;
    variante: string;
    precoAtacado: number;
    categoria: string;
    // Depois de processar
    descricao?: string;
    produtoExistente?: {
        id: string;
        nome: string;
        url_imagem: string | null;
        descricao: string | null;
    };
    isNovo: boolean;
}

interface CategoriaParsed {
    nome: string;
    produtos: ProdutoParsed[];
}

// Mapeamento de nomes de categoria do WhatsApp para IDs do banco
export const CATEGORIA_MAP: Record<string, string> = {
    // iPhones
    'IPHONE SEMI NOVO': 'cat-iphone-semi',
    'IPHONE LACRADO': 'cat-iphone-lac',
    'IPHONE': 'cat-iphone-semi',

    // iPads e Tablets
    'PAD': 'cat-tablets',
    'TABLET': 'cat-tablets',
    'TAB': 'cat-tablets',

    // Xiaomi / Redmi / Poco
    'REDMI': 'cat-redmi',
    'LINHA NOTE': 'cat-redmi',
    'NOTE': 'cat-redmi',
    'LINHA POCO': 'cat-poco',
    'POCO': 'cat-poco',

    // Outras marcas
    'REALME': 'cat-realme',
    'HONOR': 'cat-honor',
    'INFINIX': 'cat-infinix',
    'SAMSUNG': 'cat-samsung',

    // Audio
    'FONES': 'cat-fones',
    'FONE': 'cat-fones',
    'CAIXA DE SOM': 'cat-fones',
    'CAIXA': 'cat-fones',
    'SOM': 'cat-fones',

    // Relógios
    'RELÓGIO': 'cat-relogios',
    'RELOGIO': 'cat-relogios',
    'RELÓGIOS': 'cat-relogios',
    'RELOGIOS': 'cat-relogios',

    // Outros
    'OUTROS': 'cat-outros',
    'ACESSÓRIOS': 'cat-outros',
    'ACESSORIOS': 'cat-outros',
};

// Limpa texto removendo emojis e espaços extras
function limparTexto(texto: string): string {
    return texto
        .replace(/[\u{1F300}-\u{1F9FF}]/gu, '') // Remove emojis unicode
        .replace(/[🍎📱⌚🎧🩷⚫°]/g, '') // Remove emojis específicos
        .replace(/\s+/g, ' ') // Normaliza espaços
        .trim();
}

// Extrai preço de uma string no formato brasileiro
// Exemplos: R$1.150,00, 1580,00, 160,00, R$ 420,09, 550,00🩷, 220,00
function extrairPreco(texto: string): number | null {
    // Remove TODOS os caracteres invisíveis, quebras de linha, zero-width spaces, etc
    const textoLimpo = texto
        .replace(/[\r\n\t\u200B\u200C\u200D\uFEFF\u00A0]/g, '') // Remove quebras de linha e chars invisíveis
        .replace(/[🩷⚫🍎📱⌚🎧°]/g, '')
        .replace(/com caneta/gi, '')
        .replace(/ORIGINAL/gi, '')
        .replace(/Gaming/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

    // Procura padrão de preço: R$X.XXX,XX ou X.XXX,XX ou XXX,XX
    const matches = textoLimpo.match(/R?\$?\s*([\d.]+,\d{2})/g);
    if (matches && matches.length > 0) {
        // Pega o último match (preço sempre no final)
        const precoStr = matches[matches.length - 1];
        const valor = precoStr
            .replace(/R?\$?\s*/, '')
            .replace(/\./g, '')
            .replace(',', '.');
        return parseFloat(valor);
    }

    // Tenta padrão sem centavos no final da string: 1580 ou 220
    const match2 = textoLimpo.match(/\s(\d{2,5})(?:\s*$)/);
    if (match2) {
        const num = parseFloat(match2[1]);
        if (num >= 50 && num <= 50000) return num;
    }

    return null;
}

// Identifica se uma linha é cabeçalho de categoria
function isCategoriaHeader(linha: string): string | null {
    // Linhas de produto começam com - ou * e têm preço - não são cabeçalhos
    if (/^[\-\*]/.test(linha.trim())) {
        return null;
    }

    // Cabeçalhos não devem ter preço (R$ ou números com vírgula no final)
    if (/R?\$?\s*[\d.]+,\d{2}\s*$/.test(linha) || /\d{3,},\d{2}/.test(linha)) {
        return null;
    }

    const limpa = limparTexto(linha).toUpperCase();

    // Ignora linhas muito curtas (provavelmente datas como "15/01")
    if (limpa.length < 3) {
        return null;
    }

    for (const cat of Object.keys(CATEGORIA_MAP)) {
        if (limpa.includes(cat)) {
            return cat;
        }
    }
    return null;
}

// Parse de uma linha de produto
// Formato esperado: "- Xs Max 256gb R$1.150,00" ou "- Note 13 128/4 R$730,00"
function parseProdutoLinha(linha: string, categoriaAtual: string): ProdutoParsed | null {
    // Remove marcador inicial (- ou *)
    let texto = linha.replace(/^[\-\*]\s*/, '').trim();

    if (!texto) return null;

    // Extrai preço primeiro (sempre no final)
    const preco = extrairPreco(texto);
    if (!preco) return null;

    // Remove o preço do texto para pegar o nome completo
    // Padrão: "Nome Produto Variante R$1.234,56" ou sem centavos
    let nomeCompleto = texto
        .replace(/[🩷⚫🍎📱⌚🎧]/g, '') // Remove emojis
        .replace(/com caneta.*$/i, '') // Remove 'com caneta'
        .replace(/R?\$?\s*[\d.,]+\s*$/g, '') // Remove preço do final
        .trim();

    // Expande abreviações comuns
    nomeCompleto = nomeCompleto
        .replace(/\bPM\b/g, 'Pro Max')
        .replace(/\b5g\b/gi, '5G')
        .replace(/\b4g\b/gi, '4G');

    if (!nomeCompleto) return null;

    // Adiciona contexto da categoria no nome se for genérico
    // Ex: categoria "IPHONE SEMI NOVO" + linha "11 128gb" = "iPhone 11 128gb"
    if (categoriaAtual.includes('IPHONE') && !nomeCompleto.toLowerCase().includes('iphone')) {
        nomeCompleto = 'iPhone ' + nomeCompleto;
    } else if (categoriaAtual.includes('REDMI') && !nomeCompleto.toLowerCase().includes('redmi')) {
        nomeCompleto = 'Redmi ' + nomeCompleto;
    } else if (categoriaAtual.includes('NOTE') && !nomeCompleto.toLowerCase().includes('note') && !nomeCompleto.toLowerCase().includes('redmi')) {
        nomeCompleto = 'Redmi Note ' + nomeCompleto.replace(/^Note\s*/i, '');
    } else if (categoriaAtual.includes('POCO') && !nomeCompleto.toLowerCase().includes('poco')) {
        nomeCompleto = 'Poco ' + nomeCompleto;
    } else if (categoriaAtual.includes('REALME') && !nomeCompleto.toLowerCase().includes('realme')) {
        nomeCompleto = 'Realme ' + nomeCompleto;
    } else if (categoriaAtual.includes('HONOR') && !nomeCompleto.toLowerCase().includes('honor')) {
        nomeCompleto = 'Honor ' + nomeCompleto;
    } else if (categoriaAtual.includes('INFINIX') && !nomeCompleto.toLowerCase().includes('infinix')) {
        nomeCompleto = 'Infinix ' + nomeCompleto;
    }

    // Separa variante (última parte com números/memória)
    const partes = nomeCompleto.split(/\s+/);
    let variante = '';
    let nome = nomeCompleto;

    // Procura por padrões de variante no final (256/8, 128GB, 64/3, etc)
    for (let i = partes.length - 1; i >= 0; i--) {
        if (/^\d+[\/gG]/.test(partes[i]) || /^\d+[gG][bB]?$/.test(partes[i])) {
            variante = partes.slice(i).join(' ');
            nome = partes.slice(0, i).join(' ') || nomeCompleto;
            break;
        }
    }

    return {
        nome: nome.trim(),
        variante: variante.trim(),
        precoAtacado: preco,
        categoria: categoriaAtual,
        isNovo: true,
    };
}

// Parser principal da lista
export function parseListaAtacadista(texto: string): CategoriaParsed[] {
    const linhas = texto.split('\n');
    const categorias: CategoriaParsed[] = [];
    let categoriaAtual: CategoriaParsed | null = null;

    for (const linha of linhas) {
        const linhaTrimmed = linha.trim();
        if (!linhaTrimmed) continue;

        // Verifica se é cabeçalho de categoria
        const catNome = isCategoriaHeader(linhaTrimmed);
        if (catNome) {
            console.log(`📁 Categoria encontrada: "${catNome}" (linha: "${linhaTrimmed.substring(0, 30)}...")`);
            if (categoriaAtual) {
                categorias.push(categoriaAtual);
            }
            categoriaAtual = { nome: catNome, produtos: [] };
            continue;
        }

        // Verifica se é linha de produto (começa com - ou *)
        if (/^[\-\*]/.test(linhaTrimmed) && categoriaAtual) {
            const produto = parseProdutoLinha(linhaTrimmed, categoriaAtual.nome);
            if (produto) {
                categoriaAtual.produtos.push(produto);
            } else {
                console.log(`⚠️ Produto não parseado: "${linhaTrimmed.substring(0, 40)}..."`);
            }
        }
    }

    // Adiciona última categoria
    if (categoriaAtual) {
        categorias.push(categoriaAtual);
    }

    return categorias;
}

// Normaliza texto para comparação (remove emojis, acentos, espaços extras)
function normalizarParaMatch(texto: string): string {
    return texto
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Remove acentos
        .replace(/[^\w\s]/g, '') // Remove emojis e caracteres especiais
        .replace(/\s+/g, ' ')
        .trim();
}

// Calcula score de similaridade entre dois textos
function calcularSimilaridade(texto1: string, texto2: string): number {
    const a = normalizarParaMatch(texto1);
    const b = normalizarParaMatch(texto2);

    // Match exato
    if (a === b) return 100;

    // Um contém o outro
    if (a.includes(b) || b.includes(a)) return 80;

    // Palavras em comum
    const palavrasA = a.split(' ').filter(p => p.length > 1);
    const palavrasB = b.split(' ').filter(p => p.length > 1);

    let matches = 0;
    for (const pa of palavrasA) {
        for (const pb of palavrasB) {
            if (pa === pb || pa.includes(pb) || pb.includes(pa)) {
                matches++;
                break;
            }
        }
    }

    const maxPalavras = Math.max(palavrasA.length, palavrasB.length);
    if (maxPalavras === 0) return 0;

    return Math.round((matches / maxPalavras) * 60);
}

// Busca produtos existentes no banco e marca quais são novos
export async function verificarProdutosExistentes(categorias: CategoriaParsed[]): Promise<CategoriaParsed[]> {
    const { data: produtosDB } = await supabase
        .from(TABLES.PRODUTOS)
        .select('id, nome, variante, url_imagem, descricao');

    if (!produtosDB) return categorias;

    return categorias.map(cat => ({
        ...cat,
        produtos: cat.produtos.map(prod => {
            // Busca melhor match no banco usando score de similaridade
            let melhorMatch: typeof produtosDB[0] | null = null;
            let melhorScore = 0;

            const nomeProdCompleto = `${prod.nome} ${prod.variante}`.trim();

            for (const db of produtosDB) {
                const nomeDBCompleto = `${db.nome} ${db.variante || ''}`.trim();

                // Calcula score considerando nome completo (nome + variante)
                const score = calcularSimilaridade(nomeProdCompleto, nomeDBCompleto);

                if (score > melhorScore && score >= 50) {
                    melhorScore = score;
                    melhorMatch = db;
                }
            }

            return {
                ...prod,
                isNovo: !melhorMatch,
                produtoExistente: melhorMatch ? {
                    id: melhorMatch.id,
                    nome: melhorMatch.nome,
                    url_imagem: melhorMatch.url_imagem,
                    descricao: melhorMatch.descricao,
                } : undefined,
            };
        }),
    }));
}

// Upload de imagem para o Storage
export async function uploadImagem(file: File, produtoNome: string): Promise<string | null> {
    const ext = file.name.split('.').pop();
    const fileName = `${produtoNome.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.${ext}`;

    const { data, error } = await supabase.storage
        .from('zeta-produtos')
        .upload(fileName, file);

    if (error) {
        console.error('Erro no upload:', error);
        return null;
    }

    // Retorna URL pública
    const { data: urlData } = supabase.storage
        .from('zeta-produtos')
        .getPublicUrl(data.path);

    return urlData.publicUrl;
}

// Salva/atualiza produtos e marca como disponíveis
export async function publicarListaDia(categorias: CategoriaParsed[], margens: Record<string, number>): Promise<boolean> {
    try {
        console.log('📦 Iniciando publicação. Categorias recebidas:', categorias.length);

        // Primeiro, marca todos como não disponíveis
        const { error: resetError } = await supabase
            .from(TABLES.PRODUTOS)
            .update({ disponivel_hoje: false })
            .neq('id', '00000000-0000-0000-0000-000000000000'); // Update all

        if (resetError) {
            console.error('❌ Erro ao resetar disponivel_hoje:', resetError);
        }

        let atualizados = 0;
        let inseridos = 0;
        let erros = 0;

        // Para cada produto na lista
        for (const cat of categorias) {
            const categoriaId = CATEGORIA_MAP[cat.nome] || 'cat-outros';
            const margem = margens[categoriaId] || 0.25; // Fallback 25% (seguro)

            // Aviso se categoria não foi reconhecida
            if (!CATEGORIA_MAP[cat.nome]) {
                console.warn(`⚠️ CATEGORIA NÃO RECONHECIDA: "${cat.nome}" - usando 'cat-outros' com margem ${(margem * 100).toFixed(0)}%`);
            }

            console.log(`📁 Categoria: ${cat.nome} -> ${categoriaId}, Margem: ${(margem * 100).toFixed(0)}%, Produtos: ${cat.produtos.length}`);

            for (const prod of cat.produtos) {
                const precoVenda = prod.precoAtacado * (1 + margem);

                if (prod.produtoExistente && prod.produtoExistente.id) {
                    // Atualiza produto existente
                    const updateData: Record<string, unknown> = {
                        preco_atacado: prod.precoAtacado,
                        preco_venda: Math.round(precoVenda),
                        disponivel_hoje: true,
                    };

                    // Se tem nova imagem, atualiza também
                    if (prod.produtoExistente.url_imagem) {
                        updateData.url_imagem = prod.produtoExistente.url_imagem;
                    }

                    // Se tem descrição editada, atualiza
                    if (prod.descricao) {
                        updateData.descricao = prod.descricao;
                    }

                    const { error } = await supabase
                        .from(TABLES.PRODUTOS)
                        .update(updateData)
                        .eq('id', prod.produtoExistente.id);

                    if (error) {
                        console.error(`❌ Erro ao atualizar ${prod.nome}:`, error);
                        erros++;
                    } else {
                        atualizados++;
                    }
                } else {
                    // Insere novo produto
                    const insertData: Record<string, unknown> = {
                        nome: prod.nome,
                        marca: prod.nome.split(' ')[0].toUpperCase(),
                        categoria_id: categoriaId,
                        variante: prod.variante,
                        condicao: cat.nome.includes('SEMI') ? 'SEMI_NOVO' : 'LACRADO',
                        preco_atacado: prod.precoAtacado,
                        preco_venda: Math.round(precoVenda),
                        disponivel_hoje: true,
                    };

                    // Se tem imagem, adiciona
                    if (prod.produtoExistente?.url_imagem) {
                        insertData.url_imagem = prod.produtoExistente.url_imagem;
                    }

                    // Se tem descrição, adiciona
                    if (prod.descricao) {
                        insertData.descricao = prod.descricao;
                    }

                    const { error } = await supabase
                        .from(TABLES.PRODUTOS)
                        .insert(insertData);

                    if (error) {
                        console.error(`❌ Erro ao inserir ${prod.nome}:`, error);
                        erros++;
                    } else {
                        inseridos++;
                    }
                }
            }
        }

        console.log(`✅ Publicação concluída: ${atualizados} atualizados, ${inseridos} inseridos, ${erros} erros`);
        return true;
    } catch (error) {
        console.error('❌ Erro ao publicar lista:', error);
        return false;
    }
}

// Buscar margens das categorias
export async function getMargens(): Promise<Record<string, number>> {
    const { data, error } = await supabase
        .from(TABLES.CATEGORIAS)
        .select('id, margem');

    console.log('🔄 getMargens - data do banco:', data);
    console.log('🔄 getMargens - erro:', error);

    if (!data) return {};

    const resultado = data.reduce((acc, cat) => {
        acc[cat.id] = cat.margem;
        return acc;
    }, {} as Record<string, number>);

    console.log('🔄 getMargens - resultado:', resultado);
    return resultado;
}

// Atualizar margem de uma categoria
export async function atualizarMargem(categoriaId: string, margem: number): Promise<boolean> {
    const { error } = await supabase
        .from(TABLES.CATEGORIAS)
        .update({ margem })
        .eq('id', categoriaId);

    return !error;
}
