import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.jsx';
import { Printer, FileText } from 'lucide-react';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, WidthType, BorderStyle, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';

export default function ProtocoloDialog({ open, onOpenChange, notas, onSuccess }) {
  const [numeroDespacho, setNumeroDespacho] = useState('');
  const [secretaria, setSecretaria] = useState('Secretaria Municipal de Assistência Social');
  const printRef = useRef();

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handlePrint = () => {
    const printContent = printRef.current;
    const windowPrint = window.open('', '', 'width=800,height=600');
    
    windowPrint.document.write(`
      <html>
        <head>
          <title>Protocolo de Entrega</title>
          <style>
            @page {
              size: A4;
              margin: 2cm;
            }
            body {
              font-family: 'Times New Roman', Times, serif;
              font-size: 12pt;
              line-height: 1.6;
              color: #000;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .header img {
              width: 80px;
              margin-bottom: 10px;
            }
            .header h1 {
              font-size: 14pt;
              font-weight: bold;
              margin: 5px 0;
            }
            .header p {
              font-size: 11pt;
              margin: 2px 0;
            }
            .title {
              text-align: center;
              font-size: 14pt;
              font-weight: bold;
              margin: 30px 0;
            }
            .content {
              text-align: justify;
              margin: 20px 0;
            }
            .content p {
              margin: 15px 0;
            }
            .planilha {
              margin: 20px 0;
            }
            .planilha h3 {
              text-align: center;
              font-size: 12pt;
              font-weight: bold;
              margin-bottom: 15px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
            }
            th, td {
              border: 1px solid #000;
              padding: 8px;
              text-align: center;
              font-size: 10pt;
            }
            th {
              background-color: #f0f0f0;
              font-weight: bold;
            }
            .footer {
              margin-top: 50px;
              text-align: center;
            }
            .signature {
              margin-top: 60px;
              text-align: center;
            }
            .signature-line {
              border-top: 1px solid #000;
              width: 300px;
              margin: 0 auto 5px;
            }
            .red-text {
              color: red;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    
    windowPrint.document.close();
    windowPrint.focus();
    setTimeout(() => {
      windowPrint.print();
      windowPrint.close();
    }, 250);
  };

  const handleExportWord = async () => {
    const hoje = new Date();
    const dataFormatada = formatDate(hoje.toISOString());

    // Criar linhas da tabela
    const tableRows = [
      // Cabeçalho
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({ text: 'EMPENHO', alignment: AlignmentType.CENTER, style: 'tableHeader' })],
            shading: { fill: 'D9D9D9' },
          }),
          new TableCell({
            children: [new Paragraph({ text: 'EMPRESA', alignment: AlignmentType.CENTER, style: 'tableHeader' })],
            shading: { fill: 'D9D9D9' },
          }),
          new TableCell({
            children: [new Paragraph({ text: 'UNID. ORC', alignment: AlignmentType.CENTER, style: 'tableHeader' })],
            shading: { fill: 'D9D9D9' },
          }),
          new TableCell({
            children: [new Paragraph({ text: 'NF', alignment: AlignmentType.CENTER, style: 'tableHeader' })],
            shading: { fill: 'D9D9D9' },
          }),
          new TableCell({
            children: [new Paragraph({ text: 'DATA NF', alignment: AlignmentType.CENTER, style: 'tableHeader' })],
            shading: { fill: 'D9D9D9' },
          }),
          new TableCell({
            children: [new Paragraph({ text: 'VALOR', alignment: AlignmentType.CENTER, style: 'tableHeader' })],
            shading: { fill: 'D9D9D9' },
          }),
        ],
      }),
      // Dados
      ...notas.map(nota => new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ text: nota.empenho, alignment: AlignmentType.CENTER })] }),
          new TableCell({ children: [new Paragraph({ text: nota.empresa, alignment: AlignmentType.CENTER })] }),
          new TableCell({ children: [new Paragraph({ text: nota.setor, alignment: AlignmentType.CENTER })] }),
          new TableCell({ children: [new Paragraph({ text: nota.numero_nota, alignment: AlignmentType.CENTER })] }),
          new TableCell({ children: [new Paragraph({ text: formatDate(nota.data_nota), alignment: AlignmentType.CENTER })] }),
          new TableCell({ children: [new Paragraph({ text: formatCurrency(nota.valor), alignment: AlignmentType.CENTER })] }),
        ],
      })),
    ];

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch = 1440 twips
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children: [
          // Cabeçalho
          new Paragraph({
            text: 'ESTADO DO PARÁ',
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: 'PREFEITURA MUNICIPAL DE CASTANHAL',
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: 'COORDENADORIA DE CONTROLE INTERNO',
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'E-MAIL: controleinternodecastanhal@gmail.com',
                color: '0000FF',
                underline: {},
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Título
          new Paragraph({
            text: `DESPACHO DO CONTROLE INTERNO Nº ${numeroDespacho || 'XXX/2025'}`,
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 400 },
            bold: true,
          }),

          // Conteúdo
          new Paragraph({
            text: 'Ilmo. Sr°.',
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${secretaria},`,
                bold: true,
                color: 'FF0000',
              }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: 'Em atenção à solicitação de manifestação, desta Coordenadoria de Controle Interno do Município quanto à legitimidade e regularidade das emissões de tal como descrito nas Ordens de Fornecimentos e, fundamentando-se nos artigos 62 e seguintes da Lei nº 4.320/64 que dispõem sobre o pagamento de despesas, assim como a sua regular liquidação, manifesta-se que:',
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: '1. DO RELATÓRIO',
            bold: true,
            spacing: { before: 200, after: 200 },
          }),
          new Paragraph({
            text: 'Este Controle Interno promoveu a análise documental quanto ao processamento da despesa abaixo descrita, considerando a documentação acostada, a redação do direito adquirido pelos prestadores(es), tendo por base os títulos e documentos comprobatórios do respectivo crédito, apurando a origem, o objeto, a importância exata a ser paga, o concurso e o cumprimento do objeto através da juntada de Notas Fiscais (devidamente atestadas pela fiscais do Contrato e Notas de Empenho, cabendo assim o processamento do feito e efetivo pagamento visto o cumprimento dos ditames legais.',
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 400 },
          }),

          // Título da planilha
          new Paragraph({
            text: 'PLANILHA DE PAGAMENTO:',
            alignment: AlignmentType.CENTER,
            bold: true,
            spacing: { before: 200, after: 200 },
          }),

          // Tabela
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: tableRows,
          }),

          // Rodapé
          new Paragraph({
            text: `Castanhal (PA), ${dataFormatada}.`,
            alignment: AlignmentType.CENTER,
            spacing: { before: 600, after: 800 },
          }),

          // Assinatura
          new Paragraph({
            text: '_______________________________________________',
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 100 },
          }),
          new Paragraph({
            text: 'Helton J. de S. Trajano da S. Teles',
            alignment: AlignmentType.CENTER,
            bold: true,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: 'Coordenador de Controle Interno do Município',
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: 'Portaria nº275/2025',
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Linha de separação
          new Paragraph({
            text: '_______________________________________________',
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 200 },
          }),
          new Paragraph({
            text: 'RECEBIMENTO PELA SECRETARIA',
            alignment: AlignmentType.CENTER,
            bold: true,
          }),
        ],
      }],
    });

    // Gerar e baixar o arquivo
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `Protocolo_${numeroDespacho || 'XXX'}_${new Date().toISOString().split('T')[0]}.docx`);
  };

  const hoje = new Date();
  const dataFormatada = formatDate(hoje.toISOString());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerar Protocolo de Entrega</DialogTitle>
          <DialogDescription>
            Preencha as informações e gere o protocolo de entrega das notas fiscais
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="numeroDespacho">Número do Despacho</Label>
              <Input
                id="numeroDespacho"
                placeholder="Ex: XXX/2025"
                value={numeroDespacho}
                onChange={(e) => setNumeroDespacho(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="secretaria">Secretaria</Label>
              <Input
                id="secretaria"
                value={secretaria}
                onChange={(e) => setSecretaria(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Preview do Protocolo */}
          <div
            ref={printRef}
            className="border border-gray-300 p-8 bg-white"
            style={{ fontFamily: 'Times New Roman, Times, serif' }}
          >
            <div className="header text-center mb-6">
              <div className="text-sm">
                <p className="font-bold">ESTADO DO PARÁ</p>
                <p className="font-bold">PREFEITURA MUNICIPAL DE CASTANHAL</p>
                <p className="font-bold">COORDENADORIA DE CONTROLE INTERNO</p>
                <p className="text-blue-600 underline text-xs">
                  E-MAIL: controleinternodecastanhal@gmail.com
                </p>
              </div>
            </div>

            <div className="title text-center font-bold my-6">
              DESPACHO DO CONTROLE INTERNO Nº {numeroDespacho || 'XXX/2025'}
            </div>

            <div className="content text-justify">
              <p>Ilmo. Sr°.</p>
              <p className="text-red-600 font-bold">{secretaria},</p>
              <p className="mt-4">
                Em atenção à solicitação de manifestação, desta Coordenadoria de Controle
                Interno do Município quanto à legitimidade e regularidade das emissões de
                tal como descrito nas Ordens de Fornecimentos e, fundamentando-se nos artigos
                62 e seguintes da Lei nº 4.320/64 que dispõem sobre o pagamento de despesas,
                assim como a sua regular liquidação, manifesta-se que:
              </p>
              <p className="font-bold mt-4">1. DO RELATÓRIO</p>
              <p>
                Este Controle Interno promoveu a análise documental quanto ao
                processamento da despesa abaixo descrita, considerando a documentação
                acostada, a redação do direito adquirido pelos prestadores(es), tendo por
                base os títulos e documentos comprobatórios do respectivo crédito, apurando a
                origem, o objeto, a importância exata a ser paga, o concurso e o cumprimento
                do objeto através da juntada de Notas Fiscais (devidamente atestadas pela
                fiscais do Contrato e Notas de Empenho, cabendo assim o processamento do
                feito e efetivo pagamento visto o cumprimento dos ditames legais.
              </p>
            </div>

            <div className="planilha my-6">
              <h3 className="text-center font-bold mb-4">PLANILHA DE PAGAMENTO:</h3>
              <table>
                <thead>
                  <tr>
                    <th>EMPENHO</th>
                    <th>EMPRESA</th>
                    <th>UNID. ORC</th>
                    <th>NF</th>
                    <th>DATA NF</th>
                    <th>VALOR</th>
                  </tr>
                </thead>
                <tbody>
                  {notas.map((nota, index) => (
                    <tr key={index}>
                      <td>{nota.empenho}</td>
                      <td>{nota.empresa}</td>
                      <td>{nota.setor}</td>
                      <td>{nota.numero_nota}</td>
                      <td>{formatDate(nota.data_nota)}</td>
                      <td>{formatCurrency(nota.valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="footer mt-8">
              <p>Castanhal (PA), {dataFormatada}.</p>
            </div>

            <div className="signature mt-16">
              <div className="signature-line"></div>
              <p className="font-bold">Helton J. de S. Trajano da S. Teles</p>
              <p>Coordenador de Controle Interno do Município</p>
              <p>Portaria nº275/2025</p>
            </div>

            <div className="mt-8 text-center border-t border-gray-300 pt-4">
              <p className="font-bold">RECEBIMENTO PELA SECRETARIA</p>
            </div>
          </div>

          {/* Botões de ação */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={!numeroDespacho}
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            <Button
              onClick={handleExportWord}
              className="bg-green-600 hover:bg-green-700"
              disabled={!numeroDespacho}
            >
              <FileText className="h-4 w-4 mr-2" />
              Gerar Word
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

