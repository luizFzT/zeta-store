// Script para upload da imagem corrigida do Note 14 Pro
// Execute com: node scripts/upload-note14-fix.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const supabaseUrl = 'https://uiddjaeourxqndfnsefv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg';

const supabase = createClient(supabaseUrl, supabaseKey);

async function uploadNote14Pro() {
    console.log('🚀 Corrigindo imagem do Note 14 Pro...\n');

    const filePath = './imagens-lote2/note_14_pro.png';
    const productId = 'c01f5230-8c37-4819-a4eb-fde28a965875';

    const fileBuffer = fs.readFileSync(filePath);
    const uploadName = `note_14_pro_fix-${Date.now()}.png`;

    console.log(`📤 Uploading note_14_pro.png (versão corrigida)...`);

    const { data, error } = await supabase.storage
        .from('zeta-produtos')
        .upload(uploadName, fileBuffer, {
            contentType: 'image/png'
        });

    if (error) {
        console.error(`❌ Erro upload:`, error.message);
        return;
    }

    const { data: urlData } = supabase.storage
        .from('zeta-produtos')
        .getPublicUrl(data.path);

    const publicUrl = urlData.publicUrl;
    console.log(`✅ Uploaded: ${publicUrl}`);

    const { error: updateError } = await supabase
        .from('zeta_produtos')
        .update({ url_imagem: publicUrl })
        .eq('id', productId);

    if (updateError) {
        console.error(`❌ Erro update produto:`, updateError.message);
    } else {
        console.log(`✅ Produto Note 14 Pro atualizado com imagem corrigida!`);
    }
}

uploadNote14Pro();
