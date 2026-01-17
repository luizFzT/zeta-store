import { createClient } from '@supabase/supabase-js';

const s = createClient(
    'https://uiddjaeourxqndfnsefv.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg'
);

async function testarMargens() {
    console.log('========================================');
    console.log('  TESTE DE ISOLAMENTO DE MARGENS');
    console.log('========================================\n');

    // 1. Buscar categorias e suas margens
    const { data: cats } = await s.from('zeta_categorias').select('id, nome, margem');

    console.log('📋 MARGENS ATUAIS POR CATEGORIA:\n');
    cats?.forEach(c => {
        console.log(`  ${c.nome.padEnd(15)} → ${(c.margem * 100).toFixed(0)}%`);
    });

    // 2. Verificar produtos por categoria
    const { data: prods } = await s.from('zeta_produtos')
        .select('nome, preco_atacado, preco_venda, categoria_id')
        .eq('disponivel_hoje', true);

    console.log('\n📊 VERIFICAÇÃO POR CATEGORIA:\n');

    let totalErros = 0;

    for (const cat of cats || []) {
        const prodsCat = prods?.filter(p => p.categoria_id === cat.id) || [];

        if (prodsCat.length === 0) continue;

        let erros = 0;
        let acertos = 0;

        for (const p of prodsCat) {
            const esperado = Math.round(p.preco_atacado * (1 + cat.margem));
            const diff = Math.abs(p.preco_venda - esperado);

            if (diff > 1) {
                erros++;
                totalErros++;
            } else {
                acertos++;
            }
        }

        const status = erros === 0 ? '✅' : '❌';
        console.log(`${status} ${cat.nome.padEnd(15)} | Margem: ${(cat.margem * 100).toFixed(0)}% | Produtos: ${prodsCat.length} | Corretos: ${acertos}/${prodsCat.length}`);

        // Mostrar exemplo de calculo
        if (prodsCat.length > 0) {
            const ex = prodsCat[0];
            const esperado = Math.round(ex.preco_atacado * (1 + cat.margem));
            console.log(`   └─ Exemplo: ${ex.nome.substring(0, 25)}`);
            console.log(`      Atacado: R$ ${ex.preco_atacado} × ${(1 + cat.margem).toFixed(2)} = R$ ${esperado} (atual: R$ ${ex.preco_venda})`);
        }
        console.log('');
    }

    console.log('========================================');
    if (totalErros === 0) {
        console.log('✅ TODOS OS CÁLCULOS ESTÃO CORRETOS!');
        console.log('✅ As margens estão isoladas por categoria.');
    } else {
        console.log(`❌ ${totalErros} produtos com cálculo incorreto`);
    }
    console.log('========================================');
}

testarMargens();
