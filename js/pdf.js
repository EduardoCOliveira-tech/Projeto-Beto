async function gerarPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // --- CORES DA MARCA ---
    const verdeReforsolo = [0, 104, 55];    // #006837
    const laranjaResilieng = [245, 130, 31]; // #F5821F

    // --- DADOS DO DOM ---
    const cliente = document.getElementById('cliNome').value || "CLIENTE";
    const propostaNum = document.getElementById('propNumero').value;
    const dataRaw = document.getElementById('propData').value;
    const dataProp = dataRaw ? new Date(dataRaw).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR');
    const endereco = document.getElementById('cliObra').value;
    const tel = document.getElementById('cliTel').value;
    const prazo = document.getElementById('regraPrazo').value;
    const validade = document.getElementById('regraValidade').value;

    // --- IMAGENS ESTÁTICAS (AUTO-LOAD) ---
    const imgQRElement = document.getElementById('staticQR');
    const imgCapaElement = document.getElementById('staticCapa');

    // ==========================================
    // FUNÇÃO: CABEÇALHO
    // ==========================================
    const addHeader = (pageNum) => {
        // 1. QR Code (Automático da pasta img)
        try {
            doc.addImage(imgQRElement, 'PNG', 10, 10, 25, 25);
        } catch (e) {
            // Se der erro (ex: imagem não existe), desenha um quadrado verde
            doc.setFillColor(...verdeReforsolo);
            doc.rect(10, 10, 25, 25, 'F');
        }

        // 2. Logos Centrais (Vetoriais)
        // Logo REFORSOLO
        doc.setTextColor(...verdeReforsolo);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(24);
        doc.text("REFORSOLO", 40, 18);

        // Logo RESILIENG
        doc.setTextColor(...laranjaResilieng);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(24);
        doc.text("RESILIENG", 40, 32);

        doc.setTextColor(80, 80, 80);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.text("Engenharia Consultiva", 40, 36);

        // Selo "30 ANOS"
        doc.setTextColor(80, 80, 80);
        doc.setFontSize(8);
        doc.text("30 ANOS DE VISTORIA", 90, 36);

        // 3. Info da Proposta
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(`Proposta nº. ${propostaNum}`, 200, 15, { align: 'right' });
        
        doc.setFontSize(9);
        doc.text("Ao Sr.", 200, 22, { align: 'right' });
        doc.setFont("helvetica", "bold");
        doc.text(cliente.substring(0, 25), 200, 26, { align: 'right' });
        
        if(tel) {
            doc.setFont("helvetica", "normal");
            doc.text(`Tel: ${tel}`, 200, 31, { align: 'right' });
        }
        
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`Brasília, ${dataProp}`, 200, 36, { align: 'right' });
        
        // Linha divisória
        doc.setDrawColor(...verdeReforsolo);
        doc.setLineWidth(0.5);
        doc.line(10, 40, 200, 40);
    };

    // ==========================================
    // FUNÇÃO: RODAPÉ
    // ==========================================
    const addFooter = () => {
        const pageHeight = doc.internal.pageSize.height;
        const y = pageHeight - 15;
        
        doc.setDrawColor(200);
        doc.setLineWidth(0.1);
        doc.line(10, y, 200, y);

        doc.setFontSize(8);
        doc.setTextColor(...verdeReforsolo);
        doc.setFont("helvetica", "bold");
        doc.text("www.resilieng.com.br  |  reforsolo@gmail.com", 105, y + 5, { align: 'center' });
        
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("(61) 9 9202 8436  |  CREA-DF", 105, y + 9, { align: 'center' });
    };

    // ==========================================
    // PÁGINA 1: TÉCNICA
    // ==========================================
    addHeader();
    let cursorY = 50;

    // Obra e Endereço
    doc.setFontSize(9);
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.text("Obra:", 10, cursorY);
    doc.setFont("helvetica", "normal");
    const enderecoLines = doc.splitTextToSize(endereco.toUpperCase(), 170);
    doc.text(enderecoLines, 22, cursorY);
    cursorY += (enderecoLines.length * 5) + 5;

    // Título
    doc.setFont("helvetica", "bold");
    doc.text("PROPOSTA DE PREÇOS PARA DESENVOLVIMENTO DE PROJETO", 105, cursorY, { align: 'center' });
    cursorY += 8;

    // Texto Introdutório
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const textoIntro = "Prezado senhor,\n\nAtendendo vossa solicitação, estamos enviando nossa estimativa de preço para os serviços solicitados.\n\nA REFORSOLO teve suas atividades iniciadas em abril de 2006. Seu representante legal o Engenheiro Haroldo Paranhos, tem atuado em área da Engenharia Civil, especialmente em Geotecnia e Meio Ambiente (Projetos Básicos, Executivos, Sondagens, Avaliação de Solos, Rochas, Recuperação de Áreas Degradadas, etc.).";
    const introLines = doc.splitTextToSize(textoIntro, 190);
    doc.text(introLines, 10, cursorY);
    cursorY += (introLines.length * 4.5) + 5;

    // Bullet Points
    const servicosList = [
        "Estudos Geotécnicos em geral - ensaios de campo e laboratório;",
        "Sondagens em geral (DPL, SPT, trado, poços de inspeção);",
        "Projeto e execução de sistemas de drenagens;",
        "Projeto e execução de estruturas de contenção e fundações;",
        "Consultorias na área da Engenharia Civil."
    ];
    servicosList.forEach(item => {
        doc.text(`• ${item}`, 15, cursorY);
        cursorY += 4.5;
    });
    cursorY += 5;

    // Escopo
    doc.setFont("helvetica", "bold");
    doc.text("ESCOPO DOS SERVIÇOS E MATERIAIS", 10, cursorY);
    cursorY += 5;
    doc.setFont("helvetica", "normal");
    const escopoTxt = "Os serviços compreendem o desenvolvimento de projeto e fornecimento de ART.\n\nEstão incluídos: Fornecimento de ART / CREA DF; Plantas digitais; Quantitativo de materiais; Laudos técnicos.";
    doc.text(doc.splitTextToSize(escopoTxt, 190), 10, cursorY);
    
    addFooter();

    // ==========================================
    // PÁGINA 2: VALORES
    // ==========================================
    doc.addPage();
    addHeader();
    cursorY = 50;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...verdeReforsolo);
    doc.text("VALORES E PLANILHA ORÇAMENTÁRIA", 10, cursorY);
    cursorY += 5;

    // Dados da Tabela
    let totalGeral = 0;
    const bodyTabela = itensSelecionados.map((i, index) => {
        const total = i.qtd * i.valorUnit;
        totalGeral += total;
        return [`1.${index+1}`, i.descricao, i.unidade, i.qtd, formatarMoeda(i.valorUnit), formatarMoeda(total)];
    });
    
    bodyTabela.push([
        { content: 'VALOR TOTAL', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 240, 240] } }, 
        { content: formatarMoeda(totalGeral), styles: { fontStyle: 'bold', textColor: verdeReforsolo, fillColor: [240, 240, 240] } }
    ]);

    doc.autoTable({
        startY: cursorY,
        head: [['ITEM', 'DISCRIMINAÇÃO', 'UNID', 'QTD', 'UNITÁRIO', 'TOTAL']],
        body: bodyTabela,
        theme: 'grid',
        headStyles: { fillColor: verdeReforsolo, fontSize: 8, fontStyle: 'bold' },
        styles: { fontSize: 8, cellPadding: 2, lineColor: [200, 200, 200] },
        columnStyles: { 
            0: { cellWidth: 10 },
            3: { halign: 'center' },
            4: { halign: 'right' },
            5: { halign: 'right' }
        }
    });

    cursorY = doc.lastAutoTable.finalY + 10;

    // Cronograma
    const pctEntrada = parseInt(document.getElementById('pagEntrada').value) || 0;
    const pctEntrega = parseInt(document.getElementById('pagEntrega').value) || 0;
    const valEntrada = totalGeral * (pctEntrada / 100);
    const valEntrega = totalGeral * (pctEntrega / 100);

    doc.setFontSize(11);
    doc.text("CRONOGRAMA DE DESEMBOLSO", 10, cursorY);
    cursorY += 5;

    doc.autoTable({
        startY: cursorY,
        head: [['EVENTO / FASE', 'PERCENTUAL (%)', 'VALOR (R$)']],
        body: [
            ['Aceite da Proposta / Mobilização', `${pctEntrada},00%`, formatarMoeda(valEntrada)],
            ['Entrega Final / Desmobilização', `${pctEntrega},00%`, formatarMoeda(valEntrega)],
            [{ content: 'TOTAL GERAL', styles: { fontStyle: 'bold' } }, '100,00%', { content: formatarMoeda(totalGeral), styles: { fontStyle: 'bold' } }]
        ],
        theme: 'grid',
        headStyles: { fillColor: laranjaResilieng, fontSize: 9 },
        styles: { fontSize: 9, cellPadding: 3 }
    });

    addFooter();

    // ==========================================
    // PÁGINA 3: FOTOS DINÂMICAS
    // ==========================================
    if (imagensBase64.length > 0) {
        doc.addPage();
        addHeader();
        cursorY = 50;

        doc.setTextColor(0);
        doc.setFontSize(11);
        doc.text("REGISTRO FOTOGRÁFICO / METODOLOGIA", 10, cursorY);
        cursorY += 10;

        let col = 0;
        const imgW = 60;
        const imgH = 45;
        const gap = 5;

        imagensBase64.forEach((img) => {
            // Nova página se não couber
            if (cursorY + imgH > 260) {
                addFooter();
                doc.addPage();
                addHeader();
                cursorY = 50;
                col = 0;
            }

            const x = 10 + (col * (imgW + gap));
            doc.addImage(img, 'JPEG', x, cursorY, imgW, imgH);
            
            col++;
            if (col > 2) { // 3 colunas
                col = 0;
                cursorY += imgH + gap + 5;
            }
        });

        if (col !== 0) cursorY += imgH + gap + 10;
        else cursorY += 10;
    }

    // ==========================================
    // PÁGINA FINAL: CONDIÇÕES E ASSINATURA
    // ==========================================
    if (cursorY + 80 > 260) {
        addFooter();
        doc.addPage();
        addHeader();
        cursorY = 50;
    }

    // Condições
    doc.setFillColor(245, 245, 245);
    doc.rect(10, cursorY, 190, 45, 'F');
    
    doc.setTextColor(...verdeReforsolo);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("CONDIÇÕES GERAIS E PAGAMENTO", 15, cursorY + 8);
    
    doc.setTextColor(0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    
    let condY = cursorY + 15;
    const condicoes = [
        `1. PAGAMENTO: ${pctEntrada}% no aceite + ${pctEntrega}% na entrega.`,
        `2. PRAZO DE ENTREGA: ${prazo} Dias após a entrega de todos os arquivos necessários.`,
        `3. VALIDADE DA PROPOSTA: ${validade} Dias.`,
        "4. Esta proposta foi emitida em duas vias de igual teor.",
        "5. Caso aprovada, favor apor o DE ACORDO e devolver assinada."
    ];

    condicoes.forEach(c => {
        doc.text(c, 15, condY);
        condY += 5;
    });

    // Assinatura Física (Linha apenas)
    cursorY += 65;
    
    doc.setDrawColor(0);
    doc.setLineWidth(0.2);
    
    // Engenheiro
    doc.line(15, cursorY, 80, cursorY);
    doc.setFontSize(8);
    doc.text("Haroldo Paranhos", 15, cursorY + 5);
    doc.text("Engenheiro Civil - CREA 9649/D-DF", 15, cursorY + 9);

    // Cliente
    doc.line(110, cursorY, 190, cursorY);
    doc.text("DE ACORDO", 110, cursorY + 5);
    doc.text(`Cliente: ${cliente.substring(0,30)}`, 110, cursorY + 9);

    addFooter();

    // ==========================================
    // CAPA FINAL: CLIENTES (AUTOMÁTICA)
    // ==========================================
    try {
        doc.addPage();
        // Cabeçalho simples
        doc.setFillColor(...verdeReforsolo);
        doc.rect(0, 0, 210, 10, 'F');
        doc.setTextColor(255);
        doc.setFontSize(12);
        doc.text("ALGUNS DE NOSSOS CLIENTES", 105, 7, { align: 'center' });

        // Imagem da pasta img
        doc.addImage(imgCapaElement, 'PNG', 10, 20, 190, 250);
        
        // Rodapé simples
        doc.setTextColor(150);
        doc.setFontSize(8);
        doc.text("REFORSOLO - Engenharia, Geotecnia e Meio Ambiente", 105, 290, { align: 'center' });
    } catch (e) {
        console.warn("Imagem de capa não encontrada em img/capa_clientes.png");
    }

    doc.save(`Proposta_${propostaNum}_Reforsolo.pdf`);
}