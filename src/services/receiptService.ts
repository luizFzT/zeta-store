import { jsPDF } from 'jspdf';

export interface DadosRecibo {
    nomeCliente: string;
    produto: string;
    variante?: string;
    preco: number;
    formaPagamento: 'PIX' | 'CARTAO' | 'DINHEIRO';
    observacao?: string;
}

export function gerarReciboPDF(dados: DadosRecibo): void {
    const doc = new jsPDF();
    const dataAtual = new Date();
    const dataFormatada = dataAtual.toLocaleDateString('pt-BR');
    const horaFormatada = dataAtual.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const numeroRecibo = `ZS-${Date.now().toString().slice(-8)}`;

    // Cores
    const verde = [0, 255, 135];
    const cinzaEscuro = [30, 30, 30];
    const cinzaClaro = [100, 100, 100];

    // Configurações
    const margemEsquerda = 20;
    let posY = 20;

    // === CABEÇALHO ===
    doc.setFillColor(cinzaEscuro[0], cinzaEscuro[1], cinzaEscuro[2]);
    doc.rect(0, 0, 210, 50, 'F');

    // Logo/Título
    doc.setTextColor(verde[0], verde[1], verde[2]);
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text('ZETA Store', margemEsquerda, 30);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Eletrônicos Premium', margemEsquerda, 40);

    // Número do recibo (direita)
    doc.setFontSize(10);
    doc.text(`Recibo: ${numeroRecibo}`, 190, 25, { align: 'right' });
    doc.text(`${dataFormatada} às ${horaFormatada}`, 190, 35, { align: 'right' });

    posY = 70;

    // === DADOS DO CLIENTE ===
    doc.setTextColor(cinzaClaro[0], cinzaClaro[1], cinzaClaro[2]);
    doc.setFontSize(10);
    doc.text('CLIENTE', margemEsquerda, posY);

    posY += 8;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(dados.nomeCliente || 'Não informado', margemEsquerda, posY);

    posY += 20;

    // === PRODUTO ===
    doc.setTextColor(cinzaClaro[0], cinzaClaro[1], cinzaClaro[2]);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('PRODUTO', margemEsquerda, posY);

    posY += 8;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(dados.produto, margemEsquerda, posY);

    if (dados.variante) {
        posY += 7;
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.text(dados.variante, margemEsquerda, posY);
    }

    posY += 20;

    // === VALOR ===
    doc.setTextColor(cinzaClaro[0], cinzaClaro[1], cinzaClaro[2]);
    doc.setFontSize(10);
    doc.text('VALOR', margemEsquerda, posY);

    posY += 10;
    doc.setTextColor(verde[0], verde[1], verde[2]);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    const precoFormatado = dados.preco.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
    doc.text(precoFormatado, margemEsquerda, posY);

    posY += 20;

    // === FORMA DE PAGAMENTO ===
    doc.setTextColor(cinzaClaro[0], cinzaClaro[1], cinzaClaro[2]);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('FORMA DE PAGAMENTO', margemEsquerda, posY);

    posY += 8;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');

    const formasPagamento = {
        'PIX': 'PIX',
        'CARTAO': 'Cartão de Crédito/Débito',
        'DINHEIRO': 'Dinheiro'
    };
    doc.text(formasPagamento[dados.formaPagamento], margemEsquerda, posY);

    // === OBSERVAÇÃO ===
    if (dados.observacao) {
        posY += 20;
        doc.setTextColor(cinzaClaro[0], cinzaClaro[1], cinzaClaro[2]);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('OBSERVAÇÃO', margemEsquerda, posY);

        posY += 8;
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        const linhasObs = doc.splitTextToSize(dados.observacao, 170);
        doc.text(linhasObs, margemEsquerda, posY);
    }

    // === RODAPÉ ===
    doc.setFillColor(245, 245, 245);
    doc.rect(0, 250, 210, 47, 'F');

    doc.setTextColor(cinzaClaro[0], cinzaClaro[1], cinzaClaro[2]);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Este documento é um comprovante de venda e não possui valor fiscal.', 105, 260, { align: 'center' });
    doc.text('ZETA Store - Eletrônicos Premium - Campo Grande, MS', 105, 270, { align: 'center' });
    doc.text('CNPJ: 33.849.664/0001-89', 105, 280, { align: 'center' });
    doc.text('Contato: (67) 98149-8564', 105, 290, { align: 'center' });

    // Baixar PDF
    const nomeArquivo = `recibo-${numeroRecibo}-${dados.nomeCliente.replace(/\s+/g, '-').toLowerCase()}.pdf`;
    doc.save(nomeArquivo);
}
