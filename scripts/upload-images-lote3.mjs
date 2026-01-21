// Script para upload de imagens - Lote 3
// Execute com: node scripts/upload-images-lote3.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapeamento: padrão do nome do arquivo -> IDs dos produtos
const imageMapping = [
    { pattern: 'poco_x7_pro', ids: ['2e6fa5e4-2adc-42fa-bed8-fdb71f182b22'] },
    { pattern: 'realme_c61', ids: ['f72fb46b-841c-4183-b882-2db662e086e5', 'a0af56c9-ca25-47ab-852a-b3fd3fa9de83', '6e39f0c2-b9e7-4518-9a75-1351d5a81253'] },
    { pattern: 'realme_c75x', ids: ['f9eae2ba-3143-4e06-9b62-bfd797ed9fd2', 'a6e6e38c-d494-45e8-9951-64a31a7ea7c0'] },
    { pattern: 'realme_note_60', ids: ['0fc362f1-5f80-4192-b4e1-d4bf30dbd660', 'e60adfc4-4590-4909-806f-c747fd7a5bfb'] },
    { pattern: 'realme_note_70', ids: ['b2d7395b-e2b7-484a-89a6-64f11b184a2a'] },
    { pattern: 'honor_magic_7', ids: ['adb937df-0c08-4b52-864f-ccb1ce41b71c'] },
    { pattern: 'infinix_note_50', ids: ['68d5386d-fe59-4e7e-b0b6-4d142ee0f179', '53741aa5-8992-43f7-9670-ecc5cdbf0f18'] },
    { pattern: 'infinix_hot_60', ids: ['7d291763-2d33-42aa-938b-dd5bc0a98f7a'] },
    { pattern: 'jbl_flip_6', ids: ['cedb064a-497d-41db-97ca-b80495d11160'] },
    { pattern: 'jbl_tune_510', ids: ['ff757d94-2f47-4c83-a8eb-aa77264b7a1c'] },
    { pattern: 'jbl_tune_520', ids: ['73ecf2de-dff6-467a-ad7e-8d0e11542ff5'] },
];

const imagesDir = './imagens-lote2';

async function uploadAndUpdateProducts() {
    const files = fs.readdirSync(imagesDir);

    for (const mapping of imageMapping) {
        // Encontrar arquivo que corresponde ao padrão
        const matchingFile = files.find(f => f.startsWith(mapping.pattern) && (f.endsWith('.png') || f.endsWith('.jpg')));

        if (!matchingFile) {
            console.log(`⏭️ Nenhum arquivo encontrado para ${mapping.pattern}`);
            continue;
        }

        const filePath = path.join(imagesDir, matchingFile);
        const fileBuffer = fs.readFileSync(filePath);
        const ext = matchingFile.split('.').pop();
        const uploadName = `${mapping.pattern}-${Date.now()}.${ext}`;

        console.log(`📤 Uploading ${matchingFile}...`);

        // Upload para Storage
        const { data, error } = await supabase.storage
            .from('zeta-produtos')
            .upload(uploadName, fileBuffer, {
                contentType: ext === 'png' ? 'image/png' : 'image/jpeg'
            });

        if (error) {
            console.error(`❌ Erro upload ${matchingFile}:`, error.message);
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
    }

    console.log('\n🎉 Processo finalizado!');
}

uploadAndUpdateProducts();
