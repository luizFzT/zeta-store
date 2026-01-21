// Script para upload de imagens e associação aos produtos
// Execute com: node --loader ts-node/esm scripts/upload-images.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapeamento: nome do arquivo -> ID do produto
const imageMapping = {
    'iphone_11_64gb': '3714ecf2-e4e4-4d9f-ad00-de71a738d7e2',
    'iphone_13_pro_128gb': 'cfa18a5e-5904-4bda-8a1f-0ed311d01b56',
    'iphone_14_128gb': 'ae35d70b-53b3-42ef-9366-6210d38d6c72',
    'iphone_14_pro_128gb': 'efed3374-24ef-4fd6-b66c-67da34dc0b9f',
    'iphone_14_pro_max_256gb': 'ec1d49e0-649c-4627-b0e8-0acac1916045',
    'iphone_15_128gb_lacrado': '226d17d5-a834-4cda-9de4-fdf3bdc9313b',
    'iphone_15_pro_512gb': '36a9e6f6-69fc-4d7c-a562-fd3846f141ad',
    'iphone_16_128gb': '8bbae4ac-9d54-493f-a9f0-f0f78fff1ef8',
    'macbook_air_m3': '5e159a2d-8012-4ef8-b588-57d0d391fab7',
    'poco_pad_256gb': 'c7653af6-16a2-4bf8-9e6b-c8a740fa17cc',
    'poco_m6_pro_512gb': 'cbe457f0-3053-494f-92f6-48ce95a9ecd7',
    'samsung_tab_s6_lite': '50a9d408-e7f6-4287-ba1e-fd8ba6e0ee9b',
    'redmi_a5_64gb': '1b27c605-c383-4e93-aa3a-f4f65b04954e',
    'redmi_15c_256gb': '0a7527df-4c2b-4c6c-8f5d-e24316be50ef',
    'redmi_note_13_128gb': null, // Não encontrado na lista atual
    'redmi_note_14_pro': null, // Não encontrado na lista atual
};

const imagesDir = './imagens-lote2';

async function uploadAndUpdateProducts() {
    const files = fs.readdirSync(imagesDir);

    for (const file of files) {
        if (!file.endsWith('.png') && !file.endsWith('.jpg')) continue;

        // Extrair nome base (sem timestamp e extensão)
        const baseName = file.replace(/_\d+\.(png|jpg)$/, '').replace(/\.(png|jpg)$/, '');
        const productId = imageMapping[baseName];

        if (!productId) {
            console.log(`⏭️ Pulando ${file} - Sem match de produto`);
            continue;
        }

        const filePath = path.join(imagesDir, file);
        const fileBuffer = fs.readFileSync(filePath);
        const ext = file.split('.').pop();
        const uploadName = `${baseName}-${Date.now()}.${ext}`;

        console.log(`📤 Uploading ${file}...`);

        // Upload para Storage
        const { data, error } = await supabase.storage
            .from('zeta-produtos')
            .upload(uploadName, fileBuffer, {
                contentType: ext === 'png' ? 'image/png' : 'image/jpeg'
            });

        if (error) {
            console.error(`❌ Erro upload ${file}:`, error.message);
            continue;
        }

        // Obter URL pública
        const { data: urlData } = supabase.storage
            .from('zeta-produtos')
            .getPublicUrl(data.path);

        const publicUrl = urlData.publicUrl;
        console.log(`✅ Uploaded: ${publicUrl}`);

        // Atualizar produto no banco
        const { error: updateError } = await supabase
            .from('zeta_produtos')
            .update({ url_imagem: publicUrl })
            .eq('id', productId);

        if (updateError) {
            console.error(`❌ Erro update produto ${productId}:`, updateError.message);
        } else {
            console.log(`✅ Produto ${productId} atualizado!`);
        }
    }

    console.log('\n🎉 Processo finalizado!');
}

uploadAndUpdateProducts();
