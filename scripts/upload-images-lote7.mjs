// Script para upload de imagens - Lote 7 (22/01/2026 tarde)
// Execute com: node scripts/upload-images-lote7.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

const imageMapping = [
    // TV/Streaming
    { file: 'xiaomi_tv_stick_4k.png', ids: ['8e04e7d3-0ca6-457d-8fe5-2d3baa10a662'] },
    { file: 'btv_13_4k.png', ids: ['d112910a-67cd-478f-a1e0-736264937708'] },

    // Acessórios
    { file: 'air_tag.png', ids: ['6339ab82-dc73-4649-8454-1605c5eecc94'] },
    { file: 'apple_pencil.png', ids: ['79ccaf8e-b6ce-419d-ae2f-c80d368163cb'] },
    { file: 'smart_tag_2.png', ids: ['00184e72-17ce-40fd-b4ab-6143e23fe983', 'a4f58b84-2d4b-415d-ae58-58a595ddad65'] },
    { file: 'alexa_show_5.png', ids: ['a9a35c68-aac1-4cb3-aa47-48f00ff016d8'] },

    // Celulares Xiaomi/Redmi
    { file: 'note_11.png', ids: ['57143479-8c77-4fe5-a845-64ccaed1ca56', 'bcfb460d-38cc-4fab-b7b5-050b0f8e46b6'] }, // Note 11 e 11s
    { file: 'note_13.png', ids: ['6a8c7f3b-74fc-48fa-93ff-f60da66ca795', 'cf5f2234-dcf5-4d40-8ec8-e29431b170d0'] }, // Note 13 (2 variantes)
    { file: 'note_14_pro.png', ids: ['c01f5230-8c37-4819-a4eb-fde28a965875'] },
    { file: 'redmi_15c.png', ids: ['e2ce3781-ba52-49c7-9878-19b50b0af749'] },
    { file: 'poco_m7.png', ids: ['12e5cb69-9b65-40a4-9b0d-76824485b770'] },
    { file: 'poco_m7_pro.png', ids: ['ad5b13ad-cde5-47ee-9e8b-60e4bb8bce0c'] },

    // iPhones
    { file: 'iphone_14_pro_max.png', ids: ['1674c058-27d5-4212-8757-c6a2bea59039'] },
    { file: 'iphone_15_pro_max.png', ids: ['7da8a965-c89f-4fb1-9004-a1ec6ff065bb'] },

    // Outros
    { file: 'infinix_smart_9.png', ids: ['7891af54-24f1-4302-8c2e-59174265924f'] },
    { file: 'tcl_40se.png', ids: ['02378786-18b8-4740-84f6-0ea2d1d48694'] },
];

const imagesDir = './imagens-lote2';

async function uploadAndUpdateProducts() {
    console.log('🚀 Iniciando upload de imagens - Lote 7\n');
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
