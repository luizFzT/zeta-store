// Script para upload de imagens - Lote 5 (Complementar)
// Execute com: node scripts/upload-images-lote5.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapeamento: nome do arquivo -> IDs dos produtos
// Usando imagens similares para produtos que não têm imagem exata
const imageMapping = [
    // JBL CLIP 5 - usar imagem do JBL Pulse 5 (speaker similar)
    { file: 'jbl_pulse_5.png', ids: ['f04f25f4-0864-439d-acb8-39940eab316b'] }, // JBL CLIP 5

    // Fone AirPods Pro Max - usar imagem do AirPods Pro 2 (similar)
    { file: 'airpods_pro_2.png', ids: ['f0f9109f-a495-4616-93e4-80984720001b'], useExisting: true },

    // JBL Tune 770 - usar para JBL Quantum 100 Gaming (headset similar)
    { file: 'jbl_tune_770.png', ids: ['c6801244-ae2c-46a6-994f-ef67614b80f1'] }, // Fone JBL Quantum 100 Gaming

    // Corsair HS65 não existe, mas Amazfit GTR pode usar imagem do GTS 3
    { file: 'amazfit_gts_3.png', ids: ['bb2f2d19-1427-4b66-ba75-af22e028fbe9'], useExisting: true }, // Relógio AMAZFIT GTR Mine
];

const imagesDir = './imagens-lote2';

async function uploadAndUpdateProducts() {
    console.log('🚀 Iniciando upload de imagens - Lote 5 (Complementar)\n');

    for (const mapping of imageMapping) {
        const filePath = path.join(imagesDir, mapping.file);

        if (!fs.existsSync(filePath)) {
            console.log(`⏭️ Arquivo não encontrado: ${mapping.file}`);
            continue;
        }

        let publicUrl;

        if (mapping.useExisting) {
            // Buscar URL existente do banco
            const { data: existingData } = await supabase
                .from('zeta_produtos')
                .select('url_imagem')
                .not('url_imagem', 'is', null)
                .ilike('url_imagem', `%${mapping.file.replace('.png', '')}%`)
                .limit(1);

            if (existingData && existingData.length > 0) {
                publicUrl = existingData[0].url_imagem;
                console.log(`♻️ Reutilizando URL existente: ${publicUrl}`);
            } else {
                console.log(`⏭️ URL não encontrada para ${mapping.file}`);
                continue;
            }
        } else {
            // Upload novo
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

            publicUrl = urlData.publicUrl;
            console.log(`✅ Uploaded: ${publicUrl}`);
        }

        // Atualizar produtos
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
