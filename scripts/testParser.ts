// Script para testar o parser com a lista do usuário
import { parseListaAtacadista } from '../src/services/adminService';

const listaUsuario = `15/01

        IPHONE SEMI NOVO
- Xs Max 256gb R$1.150,00
- 11 128gb R$990,00
- 14 128Gb R$2.300,00
- 14 Pro 128gb R$3.080,00
- 14 Pro Max 256gb R$3600,00
- 15 Pro 512gb R$4.720,00
- 15 PM 256gb R$4200,00

🍎  IPHONE LACRADO 🍎
- MacBook Air M3 512 R$7300,00

                      PAD
- Poco PAD 256/8 1580,00
- tab S6 Lite 64 1230,00 com caneta

                📱 REDMI 📱
- REDMI A5 64/3 R$450,00
- Redmi 15c 256/8 R$770,00

         📱 LINHA NOTE 📱
- Note 11 128/6 R$580,00
- Note 11s 128/6 R$600,00
- note 13 128/4 R$730,00
- Note 14 Pro 256/8 R$1.300,00

          📱 LINHA POCO 📱
- Poco M7 256/8 4G R$790,00
- Poco M7 Pro 5g 512/12 R$1.210,00
- 
           📱 REALME 📱
- REALME note 60x 64/3 R$420,00
- Realme note 60x 128/4 R$560,00

            📱 HONOR 📱
- Honor Magic 7 lite R$1.960,00

                    INFINIX
- Hot 60i 256/4 R$600,00
- Note 50 Pro 256/16 R$1.250,00
- Note 50 Pro 256/8 R$1.230,00

                 🎧FONES🎧

- Fone Apple Pro 2 R$1500,00
- Fonde de ouvido Corsair Hs55 R$690,00
- Fone JBL tune 510 R$220,00
- Fone JBL tune 520 R$250,00
- Fone Haylou R$150,00
- Fone Haylou S30 R$ 240,00
- Fone IMKi T12 R$130,00
- Fone Qcy T1.3 R$130,00
- Fone buds 4 Active R$150,00
- Fone Buds ACE R$120,00
- Fone Buds NEO R$110,00
- Fone G-tide  AC01 R$130,00
* Fone AirPods Pro Max ORIGINAL  R$3.100,00
* Fone AIWA AWK17b 160,00
* Fone JBL Quantum 100 Gaming R$250,00
* REALME buds T01 R$100,00

                 CAIXA DE SOM
- JBL Flip 6 R$700,00
- JBL CLIP 5 R$350,00

           ⌚  RELÓGIO ⌚
- Garmin fênix 8 R$6.550,00
- AMAZFIT GTS 4 Mini R$530,00
- REDMI watch ACTIVE R$300,00
- Relógio AMAZFIT GTR Mine 550,00🩷
- Amazfit Bip 5 R$330,00
- Relógio Amazfit Bip 6 R$420,00
- Amazfit GTS 3 R$650,00
- Relógio HAYLOU RS5 R$160,00
- Relógio UDFINE Gear R$ 450,00
- Relógio UDFINE GT R$ 330,00
- Relógio mi Band 10 R$200,00
- Relógio rayloy solar neo R$230,00
- Relógio Hower ultra 3 R$160,00⚫
- Mi Band 9 active R$180,00

                 OUTROS
- Controle PS5 R$460,00
- Alexa echo dot 5° geração R$320,00
- Amazon echo dot charcoal R$360,00
- Alexa echo dot Sport R$400,00
- Alexa smart screen show 5 R$5450,00 
- BTV 13 4K R$980,00
- In x Plus R$400,00
- XIAOMi tv box s 4K ultra R$420,09
- XIAOMi tv stick 4K R$350,00
- XIAOMi tv box s R$450,00
- Amazon Fire stick lite R$200,00
- Apple Pencil segunda geração R$780,00
- Air Tag 220,00
- Smart Tag 2 R$180,00
- smart tag 2 (4un) R$410,00
- Stabilizador iSteady XE R$480,00
- Baba eletrônica Motorola R$740,00`;

// Conta produtos na lista original
const linhasProduto = listaUsuario.split('\n').filter(l => /^[\-\*]\s*\S/.test(l.trim()));
console.log(`\n📊 Total de linhas de produto na lista original: ${linhasProduto.length}\n`);

// Testa o parser
const categorias = parseListaAtacadista(listaUsuario);

let totalProdutos = 0;
console.log('\n📁 CATEGORIAS PARSEADAS:\n');
for (const cat of categorias) {
    console.log(`${cat.nome}: ${cat.produtos.length} produtos`);
    totalProdutos += cat.produtos.length;
}

console.log(`\n✅ Total de produtos parseados: ${totalProdutos}`);
console.log(`❌ Produtos faltando: ${linhasProduto.length - totalProdutos}\n`);

// Encontra produtos não parseados
const naoParseados: string[] = [];
for (const linha of linhasProduto) {
    const linhaTrimmed = linha.trim();
    let encontrado = false;

    for (const cat of categorias) {
        for (const prod of cat.produtos) {
            // Verifica se alguma parte do nome do produto está na linha
            if (linhaTrimmed.toLowerCase().includes(prod.nome.toLowerCase().substring(0, 10))) {
                encontrado = true;
                break;
            }
        }
        if (encontrado) break;
    }

    if (!encontrado) {
        naoParseados.push(linhaTrimmed);
    }
}

// Escreve resultado em arquivo
import * as fs from 'fs';
const resultado = `
📊 Total de linhas de produto na lista original: ${linhasProduto.length}

📁 CATEGORIAS PARSEADAS:
${categorias.map(c => `${c.nome}: ${c.produtos.length} produtos`).join('\n')}

✅ Total de produtos parseados: ${totalProdutos}
❌ Produtos faltando: ${linhasProduto.length - totalProdutos}

⚠️ PRODUTOS NÃO PARSEADOS:
${naoParseados.map(p => `- "${p}"`).join('\n')}
`;

fs.writeFileSync('parser_result.txt', resultado);
console.log(resultado);
console.log('\n✅ Resultado salvo em parser_result.txt');
