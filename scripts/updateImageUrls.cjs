// Script para atualizar as URLs das imagens dos produtos no Supabase
// Execute com: node scripts/updateImageUrls.cjs

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';
const supabase = createClient(supabaseUrl, supabaseKey);

const baseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co/storage/v1/object/public/zeta-produtos/';

// Mapeamento: nome exato do produto -> nome do arquivo de imagem
const imageMappings = [
    // iPhones
    { nome: 'iPhone 14 Pro Max 256GB', image: 'iphone_15_pro_max_1768263389704.png' },
    { nome: 'iPhone 15 Pro 512GB', image: 'iphone_15_pro_max_1768263389704.png' },
    // MacBook
    { nome: 'MacBook Air M3 512GB', image: 'macbook_air_m3_1768263414880.png' },
    // Xiaomi
    { nome: 'Redmi Note 14 Pro 256/8', image: 'redmi_note_14_pro_1768263428885.png' },
    { nome: 'Redmi Note 13 256/8', image: 'redmi_note_14_pro_1768263428885.png' },
    { nome: 'Poco X7 Pro 512/12', image: 'poco_x7_pro_1768263442026.png' },
    { nome: 'Poco M7 Pro 5G 512/12', image: 'poco_x7_pro_1768263442026.png' },
    { nome: 'Redmi A5 64/3', image: 'redmi_note_14_pro_1768263428885.png' },
    // Apple Accessories
    { nome: 'AirPods Pro 2', image: 'airpods_pro_2_1768263470275.png' },
    // JBL
    { nome: 'JBL Flip 6', image: 'jbl_flip_6_1768263483421.png' },
    // Smartwatches
    { nome: 'Amazfit GTS 4 Mini', image: 'amazfit_gts_4_mini_1768263495249.png' },
    { nome: 'Garmin Fenix 8', image: 'garmin_fenix_8_1768263675812.png' },
    { nome: 'Mi Band 10', image: 'xiaomi_mi_band_9_1768263565579.png' },
    // Smart Home
    { nome: 'Alexa Echo Dot 5', image: 'alexa_echo_dot_5_1768263521204.png' },
    { nome: 'Xiaomi TV Stick 4K', image: 'xiaomi_tv_box_s_1768263605091.png' },
    // iPhones antigos
    { nome: 'iPhone Xs Max 256GB', image: 'iphone_11_1768263636647.png' },
    { nome: 'iPhone 14 128GB', image: 'iphone_14_pro_1768263402527.png' },
];

async function updateImages() {
    console.log('Buscando produtos...');

    const { data: products, error } = await supabase
        .from('zeta_produtos')
        .select('id, nome, url_imagem');

    if (error) {
        console.error('Erro ao buscar produtos:', error);
        return;
    }

    console.log('Encontrados ' + products.length + ' produtos');

    let updated = 0;
    let skipped = 0;

    for (const product of products) {
        if (product.url_imagem) {
            console.log('SKIP: ' + product.nome);
            skipped++;
            continue;
        }

        const mapping = imageMappings.find(m => m.nome === product.nome);

        if (mapping) {
            const imageUrl = baseUrl + mapping.image;

            const { error: updateError } = await supabase
                .from('zeta_produtos')
                .update({ url_imagem: imageUrl })
                .eq('id', product.id);

            if (updateError) {
                console.error('ERRO ' + product.nome + ': ' + updateError.message);
            } else {
                console.log('OK: ' + product.nome);
                updated++;
            }
        } else {
            console.log('SEM MATCH: ' + product.nome);
        }
    }

    console.log('Resumo: ' + updated + ' atualizados, ' + skipped + ' ja tinham');
}

updateImages().catch(console.error);
