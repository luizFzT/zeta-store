// Script para upload de imagens - Lote 6 (22/01/2026)
// Execute com: node scripts/upload-images-lote6.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

// Lista de mapeamentos produto -> arquivo de imagem
const imageMapping = [
    // Fones
    { file: 'fone_buds_4_active.png', ids: ['680fb7f9-858b-4d47-b62d-7e3e39b918c0'] },
    { file: 'fone_aiwa_awk17b.png', ids: ['a2f9e321-3cf7-42b5-980e-3e574951309d'] },
    { file: 'fone_buds_ace.png', ids: ['68b3a661-877c-494f-9120-350195149aeb'] },
    { file: 'fone_buds_neo.png', ids: ['1b86defc-5e8a-4322-870c-eca822a9d266'] },
    { file: 'fone_gtide_ac01.png', ids: ['bdbaeda3-88cc-43fb-854a-d055d671dc32'] },
    { file: 'fone_haylou.png', ids: ['e9ef1771-7b91-4362-a63e-5a73f7f501e0'] },
    { file: 'fone_haylou_s30.png', ids: ['01951ad1-2e0e-424c-8f54-ecdbdb62bd4c'] },
    { file: 'fone_imki_t12.png', ids: ['0b2a0170-14c8-4e3c-97ee-1e20fe2ecb1d'] },
    { file: 'fone_qcy_t13.png', ids: ['369b5816-9088-479b-8cf3-8813a5c2494f'] },

    // Relógios
    { file: 'garmin_fenix_8.png', ids: ['452a7ddc-aeca-46a4-8e5d-6b1dada6ec2a'] }, // Garmin fenix 8
    { file: 'redmi_watch_active.png', ids: ['2b699a67-5822-4860-8d21-ad2abcb87b78'] },
    { file: 'haylou_rs5.png', ids: ['4f17ca47-ce99-49d6-9996-eebe8bdefcfc'] },
    { file: 'hower_ultra_3.png', ids: ['b108b42d-3155-4c81-a410-e9dea0f8ffc0'] },
    { file: 'rayloy_solar_neo.png', ids: ['4bcdef45-4582-42db-b5bf-e3cf8f888ba3'] },
    { file: 'udfine_gear.png', ids: ['c06b9d0d-fc67-4c84-8f2c-280151558fb0'] },
    { file: 'udfine_gt.png', ids: ['f9ab9fff-2b43-487b-92e2-786656643146'] },

    // TV Boxes
    { file: 'xiaomi_tv_box_s.png', ids: ['570c66de-cf53-4570-9064-84dfd711bdb8', '72253ff3-10c2-41e1-9a52-bfa4e7cb7faf'] },
];

const imagesDir = './imagens-lote2';

async function uploadAndUpdateProducts() {
    console.log('🚀 Iniciando upload de imagens - Lote 6\n');
    let successCount = 0;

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

        const { data, error } = await supabase.storage
            .from('zeta-produtos')
            .upload(uploadName, fileBuffer, {
                contentType: ext === 'png' ? 'image/png' : 'image/jpeg'
            });

        if (error) {
            console.error(`❌ Erro upload ${mapping.file}:`, error.message);
            continue;
        }

        const { data: urlData } = supabase.storage
            .from('zeta-produtos')
            .getPublicUrl(data.path);

        const publicUrl = urlData.publicUrl;
        console.log(`✅ Uploaded: ${publicUrl}`);

        for (const productId of mapping.ids) {
            const { error: updateError } = await supabase
                .from('zeta_produtos')
                .update({ url_imagem: publicUrl })
                .eq('id', productId);

            if (updateError) {
                console.error(`❌ Erro update produto ${productId}:`, updateError.message);
            } else {
                console.log(`   ✅ Produto ${productId} atualizado!`);
                successCount++;
            }
        }

        console.log('');
    }

    console.log(`🎉 Processo finalizado! ${successCount} produtos atualizados.`);
}

uploadAndUpdateProducts();
