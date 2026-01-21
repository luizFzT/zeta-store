// Script para upload de imagens - Lote 4 (Geradas em 21/01/2026)
// Execute com: node scripts/upload-images-lote4.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapeamento: nome do arquivo -> IDs dos produtos
const imageMapping = [
    // Alexa/Amazon
    { file: 'alexa_echo_dot_5.png', ids: ['3a2c6caa-a346-4a8f-b855-455b5ca64aa6', '37ef2090-976a-4b43-9f23-d3b715c37a65', 'd9046449-7250-445d-8d4b-71009ab1fa46'] },
    { file: 'amazon_fire_stick.png', ids: ['c61a4090-b63b-4f77-837e-9d4d07edafa2'] },

    // Amazfit
    { file: 'amazfit_bip_5.png', ids: ['f5214bfa-e2a7-4f97-a247-237396186fbb'] },
    { file: 'amazfit_gts_3.png', ids: ['052a8969-061b-4195-ba9b-22cf15e9de7a'] },
    { file: 'amazfit_gts_4_mini.png', ids: ['a8efbab0-bebe-45b4-aa09-891fcc36aba4'] },

    // Corsair
    { file: 'corsair_hs55.png', ids: ['a7a51889-70cc-46de-b718-f17c462ba2fa'] },

    // Apple
    { file: 'airpods_pro_2.png', ids: ['6d1a6aeb-badc-4942-81cd-c5c34e6e4669'] },

    // Mi Band
    { file: 'mi_band_10.png', ids: ['33cab7be-f77d-4e66-869e-d650050b1667'] },
];

const imagesDir = './imagens-lote2';

async function uploadAndUpdateProducts() {
    console.log('🚀 Iniciando upload de imagens - Lote 4\n');

    for (const mapping of imageMapping) {
        const filePath = path.join(imagesDir, mapping.file);

        if (!fs.existsSync(filePath)) {
            console.log(`⏭️ Arquivo não encontrado: ${mapping.file}`);
            continue;
        }

        const fileBuffer = fs.readFileSync(filePath);
        const ext = mapping.file.split('.').pop();
        const baseName = mapping.file.replace(`.${ext}`, '');
        const uploadName = `${baseName}-${Date.now()}.${ext}`;

        console.log(`📤 Uploading ${mapping.file}...`);

        // Upload para Storage
        const { data, error } = await supabase.storage
            .from('zeta-produtos')
            .upload(uploadName, fileBuffer, {
                contentType: ext === 'png' ? 'image/png' : 'image/jpeg'
            });

        if (error) {
            console.error(`❌ Erro upload ${mapping.file}:`, error.message);
            continue;
        }

        // Obter URL pública
        const { data: urlData } = supabase.storage
            .from('zeta-produtos')
            .getPublicUrl(data.path);

        const publicUrl = urlData.publicUrl;
        console.log(`✅ Uploaded: ${publicUrl}`);

        // Atualizar todos os produtos que correspondem
        for (const productId of mapping.ids) {
            const { error: updateError } = await supabase
                .from('zeta_produtos')
                .update({ url_imagem: publicUrl })
                .eq('id', productId);

            if (updateError) {
                console.error(`❌ Erro update produto ${productId}:`, updateError.message);
            } else {
                console.log(`   ✅ Produto ${productId} atualizado!`);
            }
        }

        console.log('');
    }

    console.log('🎉 Processo finalizado!');
}

uploadAndUpdateProducts();
