import { createClient } from '@supabase/supabase-js';

const s = createClient(
    'https://uiddjaeourxqndfnsefv.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg'
);

async function verificar() {
    const { data: cats } = await s.from('zeta_categorias').select('id, nome, margem');
    const { data: prods } = await s.from('zeta_produtos').select('nome, preco_atacado, preco_venda, categoria_id');

    console.log('=== CATEGORIAS E MARGENS ===\n');
    cats?.forEach(c => {
        console.log(`${c.nome}: ${(c.margem * 100).toFixed(0)}%`);
    });

    console.log('\n=== VERIFICACAO DE PRODUTOS ===\n');
    let erros = 0;

    prods?.forEach(p => {
        const cat = cats?.find(c => c.id === p.categoria_id);
        const margemCat = cat?.margem || 0.3;
        const precoEsperado = Math.round(p.preco_atacado * (1 + margemCat));
        const diff = Math.abs(p.preco_venda - precoEsperado);

        if (diff > 1) {
            console.log(`❌ ${p.nome}`);
            console.log(`   Atacado: ${p.preco_atacado} | Venda: ${p.preco_venda} | Esperado: ${precoEsperado}`);
            erros++;
        }
    });

    if (erros === 0) {
        console.log('✅ Todos os produtos estão com o calculo correto!');
    } else {
        console.log(`\n❌ ${erros} produtos com calculo incorreto`);
    }

    console.log(`\nTotal de produtos verificados: ${prods?.length}`);
}

verificar();
