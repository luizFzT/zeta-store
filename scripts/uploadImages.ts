import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const IMAGES_DIR = 'C:/Users/mano_/.gemini/antigravity/brain/0fda51d4-631a-45c9-b191-7b8ed33dd079';

const productImages = [
    'iphone_15_pro_max_1768263389704.png',
    'iphone_14_pro_1768263402527.png',
    'iphone_11_1768263636647.png',
    'macbook_air_m3_1768263414880.png',
    'redmi_note_14_pro_1768263428885.png',
    'poco_x7_pro_1768263442026.png',
    'airpods_pro_2_1768263470275.png',
    'jbl_flip_6_1768263483421.png',
    'amazfit_gts_4_mini_1768263495249.png',
    'ps5_controller_1768263507725.png',
    'alexa_echo_dot_5_1768263521204.png',
    'realme_c67_1768263553380.png',
    'xiaomi_mi_band_9_1768263565579.png',
    'infinix_note_50_pro_1768263578284.png',
    'samsung_tab_s6_lite_1768263591720.png',
    'xiaomi_tv_box_s_1768263605091.png',
    'jbl_tune_520_1768263649863.png',
    'apple_pencil_2_1768263662679.png',
    'garmin_fenix_8_1768263675812.png',
    'honor_magic_7_lite_1768263689353.png',
];

async function uploadImages() {
    console.log('Iniciando upload das imagens para Supabase Storage...\n');

    const uploadedUrls: Record<string, string> = {};

    for (const imageName of productImages) {
        const filePath = path.join(IMAGES_DIR, imageName);

        if (!fs.existsSync(filePath)) {
            console.log(`❌ Arquivo não encontrado: ${imageName}`);
            continue;
        }

        const fileBuffer = fs.readFileSync(filePath);
        const cleanName = imageName.replace(/_\d+\.png$/, '.png');

        console.log(`📤 Fazendo upload: ${cleanName}...`);

        const { data, error } = await supabase.storage
            .from('zeta-produtos')
            .upload(cleanName, fileBuffer, {
                contentType: 'image/png',
                upsert: true,
            });

        if (error) {
            console.log(`   ❌ Erro: ${error.message}`);
        } else {
            const publicUrl = `${supabaseUrl}/storage/v1/object/public/zeta-produtos/${cleanName}`;
            uploadedUrls[cleanName] = publicUrl;
            console.log(`   ✅ Sucesso: ${publicUrl}`);
        }
    }

    console.log('\n=== Resumo ===');
    console.log(`Total de arquivos: ${productImages.length}`);
    console.log(`Uploads bem-sucedidos: ${Object.keys(uploadedUrls).length}`);
    console.log('\nURLs das imagens:');
    for (const [name, url] of Object.entries(uploadedUrls)) {
        console.log(`${name}: ${url}`);
    }
}

uploadImages().catch(console.error);
