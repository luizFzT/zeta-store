// Script para upload de imagens - Lote Final (22/01/2026 noite)
// Execute com: node scripts/upload-images-final.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

const imageMapping = [
    // Celulares
    { file: 'note_14_pro.png', ids: ['c01f5230-8c37-4819-a4eb-fde28a965875'] },
    { file: 'poco_c75.png', ids: ['5deec18e-cfef-4b71-ad80-e00fd2cdc5ec'] },
    { file: 'poco_c85.png', ids: ['d73c2bdc-1bba-4da7-97c0-283009838552'] },
    { file: 'redmi_14c.png', ids: ['314c7e2b-b056-4d09-8a51-83dbb4b2a1c3', 'dcb75ed7-94bc-4155-baf5-7aa430d70bb5'] },
    { file: 'realme_14_freefire.png', ids: ['b8595532-c5d3-40d4-aeba-00ccfb5a38cd'] },
    { file: 'realme_c85_pro.png', ids: ['0ea35e1a-3e00-4a21-94f1-01a118e2df14'] },

    // Tablets
    { file: 'redmi_pad_2.png', ids: ['e20627b8-9f0f-4d89-938d-5c0bfffe1e4a'] },

    // Fones/Audio
    { file: 'realme_buds_t01.png', ids: ['42d3a591-4f8d-48fd-a9ab-f10cb7826c46'] },

    // Acessórios
    { file: 'controle_ps5.png', ids: ['4ebfac6a-ebb5-4574-b566-b12e04aff9ec'] },
    { file: 'baba_motorola.png', ids: ['a69c5682-1eff-43a9-af12-2b322d662271'] },
    { file: 'stabilizador_isteady.png', ids: ['40e73ab2-55f6-475c-85ac-5b93340e3ef8'] },
    { file: 'in_x_plus.png', ids: ['acd3b7e8-aa22-42a9-801b-73a2581c99c9'] },
];

const imagesDir = './imagens-lote2';

async function uploadAndUpdateProducts() {
    console.log('🚀 Iniciando upload de imagens - Lote Final\n');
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
