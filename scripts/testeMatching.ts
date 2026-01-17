import { createClient } from '@supabase/supabase-js';

const s = createClient(
    'https://uiddjaeourxqndfnsefv.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZGRqYWVvdXJ4cW5kZm5zZWZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwOTQxMTEsImV4cCI6MjA4MjY3MDExMX0.qFMPqpGA2lnCc1dSGc_qky9pLosZTON7ZEuvTXSFkBg'
);

// Copia das funções de matching do adminService
function normalizarParaMatch(texto: string): string {
    return texto
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function calcularSimilaridade(texto1: string, texto2: string): number {
    const a = normalizarParaMatch(texto1);
    const b = normalizarParaMatch(texto2);

    if (a === b) return 100;
    if (a.includes(b) || b.includes(a)) return 80;

    const palavrasA = a.split(' ').filter(p => p.length > 1);
    const palavrasB = b.split(' ').filter(p => p.length > 1);

    let matches = 0;
    for (const pa of palavrasA) {
        for (const pb of palavrasB) {
            if (pa === pb || pa.includes(pb) || pb.includes(pa)) {
                matches++;
                break;
            }
        }
    }

    const maxPalavras = Math.max(palavrasA.length, palavrasB.length);
    if (maxPalavras === 0) return 0;

    return Math.round((matches / maxPalavras) * 60);
}

async function testarMatching() {
    // Produtos que estavam falhando antes
    const produtosProblematicos = [
        'iPhone 14',
        'iPhone 14 Pro',
        'iPhone 15 Pro',
        'Note 11s',
        'Realme note 60x',
        'Infinix Note 50 Pro',
        'Fone Haylou S30',
        'Smart Tag 2',
        'XIAOMi tv box s'
    ];

    // Buscar todos os produtos do banco
    const { data: produtosDB } = await s.from('zeta_produtos').select('id, nome, variante');

    console.log('=== TESTE DE MATCHING ===\n');
    console.log('Produtos no banco:', produtosDB?.length);

    for (const nomeProd of produtosProblematicos) {
        let melhorMatch: any = null;
        let melhorScore = 0;

        for (const db of produtosDB || []) {
            const nomeDB = `${db.nome} ${db.variante || ''}`.trim();
            const score = calcularSimilaridade(nomeProd, nomeDB);

            if (score > melhorScore) {
                melhorScore = score;
                melhorMatch = db;
            }
        }

        const status = melhorScore >= 50 ? '✅' : '❌';
        console.log(`${status} "${nomeProd}"`);
        if (melhorMatch) {
            console.log(`   → Match: "${melhorMatch.nome}" (score: ${melhorScore})`);
        } else {
            console.log(`   → Sem match (score: ${melhorScore})`);
        }
    }
}

testarMatching();
