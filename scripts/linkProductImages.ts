/**
 * Script para atualizar as URLs de imagem dos produtos no Supabase
 * Executa de forma incremental para não sobrecarregar o sistema
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Base URL para imagens no Storage
const STORAGE_BASE_URL = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/';

// Mapeamento: palavras-chave no nome do produto -> nome do arquivo de imagem
// Ordem importa! Mais específico primeiro
const imageMapping: [string, string][] = [
    // iPhones - do mais específico ao mais genérico
    ['iPhone 15 Pro Max', 'iphone_15_pro_max_1768263389704.png'],
    ['iPhone 15 Pro', 'iphone_15_pro_max_1768263389704.png'],
    ['iPhone 14 Pro', 'iphone_14_pro_1768263402527.png'],
    ['iPhone 14', 'iphone_14_pro_1768263402527.png'],
    ['iPhone 13 Pro', 'iphone_13_pro_1768264663943.png'],
    ['iPhone 13', 'iphone_13_pro_1768264663943.png'],
    ['iPhone 11', 'iphone_11_1768263636647.png'],
    ['iPhone XS', 'iphone_11_1768263636647.png'],
    ['iPhone', 'iphone_11_1768263636647.png'],

    // MacBooks
    ['MacBook', 'macbook_air_m3_1768263414880.png'],

    // Poco
    ['Poco C75', 'poco_x7_pro_1768263442026.png'],
    ['Poco F6', 'poco_x7_pro_1768263442026.png'],
    ['Poco X7', 'poco_x7_pro_1768263442026.png'],
    ['Poco', 'poco_x7_pro_1768263442026.png'],

    // Redmi
    ['Redmi Note 14', 'redmi_note_14_pro_1768263428885.png'],
    ['Redmi Note 13', 'redmi_note_14_pro_1768263428885.png'],
    ['Redmi Note', 'redmi_note_14_pro_1768263428885.png'],
    ['Redmi A2', 'realme_c67_1768263553380.png'],
    ['Redmi A1', 'realme_c67_1768263553380.png'],
    ['Redmi', 'redmi_note_14_pro_1768263428885.png'],

    // Xiaomi outros
    ['Mi Band', 'xiaomi_mi_band_9_1768263565579.png'],
    ['TV Box', 'xiaomi_tv_box_s_1768263605091.png'],

    // Audio
    ['AirPods', 'airpods_pro_2_1768263470275.png'],
    ['JBL Flip', 'jbl_flip_6_1768263483421.png'],
    ['JBL Tune', 'jbl_tune_520_1768263649863.png'],
    ['JBL', 'jbl_flip_6_1768263483421.png'],

    // Wearables
    ['Amazfit', 'amazfit_gts_4_mini_1768263495249.png'],
    ['Garmin', 'garmin_fenix_8_1768263675812.png'],

    // Gaming
    ['PS5', 'ps5_controller_1768263507725.png'],
    ['PlayStation', 'ps5_controller_1768263507725.png'],
    ['Controller', 'ps5_controller_1768263507725.png'],

    // Smart Home
    ['Echo Dot', 'alexa_echo_dot_5_1768263521204.png'],
    ['Echo', 'alexa_echo_dot_5_1768263521204.png'],
    ['Alexa', 'alexa_echo_dot_5_1768263521204.png'],

    // Tablets e Acessórios
    ['Galaxy Tab', 'samsung_tab_s6_lite_1768263591720.png'],
    ['Tab S6', 'samsung_tab_s6_lite_1768263591720.png'],
    ['Apple Pencil', 'apple_pencil_2_1768263662679.png'],
    ['Pencil', 'apple_pencil_2_1768263662679.png'],

    // Outros smartphones
    ['Realme', 'realme_c67_1768263553380.png'],
    ['Infinix', 'infinix_note_50_pro_1768263578284.png'],
    ['Honor', 'honor_magic_7_lite_1768263689353.png'],

    // Fallbacks baseados em especificações
    ['Tela Retina', 'iphone_11_1768263636647.png'],
    ['AMOLED', 'poco_x7_pro_1768263442026.png'],
    ['A13 Bionic', 'iphone_11_1768263636647.png'],
    ['A15 Bionic', 'iphone_13_pro_1768264663943.png'],
    ['A16 Bionic', 'iphone_14_pro_1768263402527.png'],
    ['A17 Pro', 'iphone_15_pro_max_1768263389704.png'],
    ['Helio', 'realme_c67_1768263553380.png'],
    ['Snapdragon', 'poco_x7_pro_1768263442026.png'],
    ['Dimensity', 'poco_x7_pro_1768263442026.png'],
    ['M3', 'macbook_air_m3_1768263414880.png'],
];

async function main() {
    console.log('🔄 Iniciando atualização de URLs de imagem...\n');

    // 1. Buscar todos os produtos
    const { data: produtos, error: fetchError } = await supabase
        .from('zeta_produtos')
        .select('id, nome, descricao, url_imagem')
        .order('nome');

    if (fetchError) {
        console.error('❌ Erro ao buscar produtos:', fetchError.message);
        return;
    }

    console.log(`📦 Total de produtos encontrados: ${produtos.length}\n`);

    // 2. Filtrar produtos que precisam de atualização
    const produtosParaAtualizar = produtos.filter(p => !p.url_imagem || p.url_imagem === '');
    console.log(`🔍 Produtos sem imagem: ${produtosParaAtualizar.length}\n`);

    let atualizados = 0;
    let semImagem = 0;

    // 3. Atualizar cada produto
    for (const produto of produtosParaAtualizar) {
        // Combinar nome e descrição para busca
        const textoCompleto = `${produto.nome} ${produto.descricao || ''}`.toLowerCase();

        // Encontrar imagem correspondente
        let imagemEncontrada = '';

        for (const [chave, nomeArquivo] of imageMapping) {
            if (textoCompleto.includes(chave.toLowerCase())) {
                imagemEncontrada = nomeArquivo;
                break;
            }
        }

        if (imagemEncontrada) {
            const urlCompleta = STORAGE_BASE_URL + imagemEncontrada;

            const { error: updateError } = await supabase
                .from('zeta_produtos')
                .update({ url_imagem: urlCompleta })
                .eq('id', produto.id);

            if (updateError) {
                console.error(`❌ Erro ao atualizar "${produto.nome}":`, updateError.message);
            } else {
                console.log(`✅ ${produto.nome} -> ${imagemEncontrada}`);
                atualizados++;
            }

            // Pequena pausa para não sobrecarregar
            await new Promise(resolve => setTimeout(resolve, 100));
        } else {
            console.log(`⚠️  Sem imagem para: ${produto.nome}`);
            semImagem++;
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log(`📊 Resumo:`);
    console.log(`   ✅ Atualizados: ${atualizados}`);
    console.log(`   ⚠️  Sem imagem disponível: ${semImagem}`);
    console.log(`   📦 Total de produtos: ${produtos.length}`);
    console.log('='.repeat(50));
}

main().catch(console.error);
