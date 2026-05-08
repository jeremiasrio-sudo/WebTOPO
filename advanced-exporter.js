const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } = require('docx');
const XLSX = require('xlsx');

class AdvancedExporter {
    constructor() {
        this.outputDir = path.join(__dirname, 'advanced_exports');
        this.templatesDir = path.join(__dirname, 'templates');
        this.ensureDirectories();
        
        this.pdfTemplates = {
            technical: this.createTechnicalPDFTemplate.bind(this),
            executive: this.createExecutivePDFTemplate.bind(this),
            detailed: this.createDetailedPDFTemplate.bind(this)
        };
        
        this.wordTemplates = {
            report: this.createWordReportTemplate.bind(this),
            technical: this.createWordTechnicalTemplate.bind(this),
            summary: this.createWordSummaryTemplate.bind(this)
        };
    }

    ensureDirectories() {
        [this.outputDir, this.templatesDir].forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
    }

    async exportToAdvancedPDF(data, options = {}) {
        const {
            template = 'technical',
            filename = `report_${Date.now()}`,
            title = 'Relatório WebTOPO',
            includeCharts = false,
            includeMetadata = true
        } = options;

        const outputPath = path.join(this.outputDir, `${filename}.pdf`);
        
        try {
            const pdfDoc = await this.pdfTemplates[template](data, {
                title,
                includeCharts,
                includeMetadata
            });
            
            const pdfBytes = await pdfDoc.save();
            fs.writeFileSync(outputPath, pdfBytes);

            return {
                success: true,
                path: outputPath,
                size: fs.statSync(outputPath).size,
                format: 'PDF',
                template: template
            };
        } catch (error) {
            throw new Error(`Erro ao criar PDF avançado: ${error.message}`);
        }
    }

    async createTechnicalPDFTemplate(data, options) {
        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        
        // Página de título
        const titlePage = pdfDoc.addPage([595, 842]);
        await this.addTitlePage(titlePage, options.title, font, boldFont);
        
        // Sumário
        const summaryPage = pdfDoc.addPage([595, 842]);
        await this.addSummaryPage(summaryPage, data, font, boldFont);
        
        // Conteúdo principal
        await this.addTechnicalContent(pdfDoc, data, font, boldFont);
        
        // Análises detalhadas
        if (data.analysis) {
            await this.addDetailedAnalysis(pdfDoc, data.analysis, font, boldFont);
        }
        
        // Gráficos (se solicitado)
        if (options.includeCharts && data.statistics) {
            await this.addChartsSection(pdfDoc, data.statistics, font, boldFont);
        }
        
        return pdfDoc;
    }

    async createExecutivePDFTemplate(data, options) {
        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        
        // Design executivo com foco em resumos e KPIs
        const page = pdfDoc.addPage([595, 842]);
        
        let yPosition = 750;
        
        // Cabeçalho executivo
        page.drawText(options.title, {
            x: 50,
            y: yPosition,
            size: 24,
            font: boldFont,
            color: rgb(0.2, 0.2, 0.8)
        });
        
        yPosition -= 40;
        
        // Data e informações gerais
        page.drawText(`Data: ${new Date().toLocaleDateString('pt-BR')}`, {
            x: 50,
            y: yPosition,
            size: 12,
            font: font,
            color: rgb(0.5, 0.5, 0.5)
        });
        
        yPosition -= 30;
        
        // KPIs principais
        if (data.summary) {
            const kpis = this.extractExecutiveKPIs(data.summary);
            
            page.drawText('Principais Indicadores', {
                x: 50,
                y: yPosition,
                size: 16,
                font: boldFont,
                color: rgb(0, 0, 0)
            });
            
            yPosition -= 25;
            
            kpis.forEach(kpi => {
                page.drawText(`${kpi.label}: ${kpi.value}`, {
                    x: 70,
                    y: yPosition,
                    size: 12,
                    font: font,
                    color: rgb(0.3, 0.3, 0.3)
                });
                yPosition -= 20;
            });
        }
        
        // Recomendações executivas
        if (data.recommendations && data.recommendations.length > 0) {
            yPosition -= 20;
            
            page.drawText('Recomendações Estratégicas', {
                x: 50,
                y: yPosition,
                size: 14,
                font: boldFont,
                color: rgb(0, 0, 0)
            });
            
            yPosition -= 25;
            
            data.recommendations.slice(0, 5).forEach((rec, index) => {
                const lines = this.wrapText(rec.message, 70);
                lines.forEach((line, lineIndex) => {
                    page.drawText(line, {
                        x: lineIndex === 0 ? 70 : 90,
                        y: yPosition,
                        size: 10,
                        font: font,
                        color: rgb(0.3, 0.3, 0.3)
                    });
                    yPosition -= 15;
                });
                yPosition -= 5;
            });
        }
        
        return pdfDoc;
    }

    async createDetailedPDFTemplate(data, options) {
        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        
        // Versão detalhada com todas as informações
        await this.addDetailedReport(pdfDoc, data, font, boldFont, options);
        
        return pdfDoc;
    }

    async addTitlePage(page, title, font, boldFont) {
        page.drawText(title, {
            x: 297.5,
            y: 500,
            size: 32,
            font: boldFont,
            color: rgb(0.2, 0.2, 0.8),
            align: 'center'
        });
        
        page.drawText('WebTOPO Analysis Suite', {
            x: 297.5,
            y: 450,
            size: 18,
            font: font,
            color: rgb(0.5, 0.5, 0.5),
            align: 'center'
        });
        
        page.drawText(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, {
            x: 297.5,
            y: 400,
            size: 12,
            font: font,
            color: rgb(0.7, 0.7, 0.7),
            align: 'center'
        });
    }

    async addSummaryPage(page, data, font, boldFont) {
        let yPosition = 750;
        
        page.drawText('Sumário Executivo', {
            x: 50,
            y: yPosition,
            size: 20,
            font: boldFont,
            color: rgb(0, 0, 0)
        });
        
        yPosition -= 40;
        
        if (data.summary) {
            const summary = data.summary;
            
            page.drawText(`Total de Arquivos: ${summary.totalFiles || 'N/A'}`, {
                x: 50,
                y: yPosition,
                size: 12,
                font: font
            });
            yPosition -= 20;
            
            page.drawText(`Complexidade: ${summary.estimatedComplexity || 'N/A'}`, {
                x: 50,
                y: yPosition,
                size: 12,
                font: font
            });
            yPosition -= 20;
            
            if (summary.capabilities) {
                page.drawText('Capacidades Detectadas:', {
                    x: 50,
                    y: yPosition,
        let yPosition = 750;
        
        page.drawText('Análise Técnica Detalhada', {
            x: 50,
            y: yPosition,
            size: 18,
            font: boldFont
        });
        
        yPosition -= 30;
        
        if (data.files) {
            page.drawText('Arquivos por Categoria:', {
                x: 50,
                y: yPosition,
                size: 14,
                font: boldFont
            });
            
            yPosition -= 25;
            
            Object.entries(data.files.categories || {}).forEach(([category, count]) => {
                page.drawText(`  ${category}: ${count}`, {
                    x: 50,
                    y: yPosition,
                    size: 11,
                    font: font
                });
                yPosition -= 18;
            });
        }
        
        if (data.statistics) {
            yPosition -= 20;
            page.drawText('Estatísticas:', {
                x: 50,
                y: yPosition,
                size: 14,
                font: boldFont
            });
            
            yPosition -= 25;
            
            Object.entries(data.statistics).forEach(([key, value]) => {
                if (typeof value === 'number' || typeof value === 'string') {
                    page.drawText(`  ${key}: ${value}`, {
                        x: 50,
                        y: yPosition,
                        size: 11,
                        font: font
                    });
                    yPosition -= 18;
                }
            });
        }
    }

    async exportToWord(data, options = {}) {
        const {
            template = 'report',
            filename = `report_${Date.now()}`,
            title = 'Relatório WebTOPO',
            includeCharts = false
        } = options;

        const outputPath = path.join(this.outputDir, `${filename}.docx`);
        
        try {
            const doc = await this.wordTemplates[template](data, {
                title,
                includeCharts
            });
            
            const buffer = await Packer.toBuffer(doc);
            fs.writeFileSync(outputPath, buffer);

            return {
                success: true,
                path: outputPath,
                size: fs.statSync(outputPath).size,
                format: 'DOCX',
                template: template
            };
        } catch (error) {
            throw new Error(`Erro ao criar Word: ${error.message}`);
        }
    }

    async createWordReportTemplate(data, options) {
        const children = [];
        
        // Título
        children.push(
            new Paragraph({
                text: options.title,
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 }
            })
        );
        
        // Data
        children.push(
            new Paragraph({
                children: [
                    new TextRun({
                        text: `Data: ${new Date().toLocaleDateString('pt-BR')}`,
                        size: 24,
                        color: '666666'
                    })
                ],
                spacing: { after: 200 }
            })
        );
        
        // Sumário Executivo
        if (data.summary) {
            children.push(
                new Paragraph({
                    text: 'Sumário Executivo',
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 400, after: 200 }
                })
            );
            
            Object.entries(data.summary).forEach(([key, value]) => {
                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `${this.formatKey(key)}: `,
                                bold: true
                            }),
                            new TextRun({
                                text: this.formatValue(value)
                            })
                        ],
                        spacing: { after: 100 }
                    })
                );
            });
        }
        
        // Análise Detalhada
        if (data.analysis) {
            children.push(
                new Paragraph({
                    text: 'Análise Detalhada',
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 400, after: 200 }
                })
            );
            
            await this.addWordAnalysisSection(children, data.analysis);
        }
        
        // Recomendações
        if (data.recommendations && data.recommendations.length > 0) {
            children.push(
                new Paragraph({
                    text: 'Recomendações',
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 400, after: 200 }
                })
            );
            
            data.recommendations.forEach((rec, index) => {
                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `${index + 1}. `,
                                bold: true
                            }),
                            new TextRun({
                                text: `[${rec.priority.toUpperCase()}] `,
                                color: this.getPriorityColor(rec.priority)
                            }),
                            new TextRun({
                                text: rec.message
                            })
                        ],
                        spacing: { after: 150 }
                    })
                );
            });
        }
        
        return new Document({
            sections: [{
                properties: {},
                children: children
            }]
        });
    }

    async createWordTechnicalTemplate(data, options) {
        const children = [];
        
        // Título técnico
        children.push(
            new Paragraph({
                text: `Relatório Técnico - ${options.title}`,
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 }
            })
        );
        
        // Metadados técnicos
        children.push(
            new Paragraph({
                text: 'Metadados Técnicos',
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 }
            })
        );
        
        if (data.metadata) {
            Object.entries(data.metadata).forEach(([key, value]) => {
                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `${key}: `,
                                bold: true
                            }),
                            new TextRun({
                                text: String(value),
                                font: 'Courier New'
                            })
                        ],
                        spacing: { after: 100 }
                    })
                );
            });
        }
        
        // Tabelas de dados
        if (data.statistics) {
            children.push(
                new Paragraph({
                    text: 'Estatísticas Técnicas',
                    heading: HeadingLevel.HEADING_1,
                    spacing: { before: 400, after: 200 }
                })
            );
            
            await this.addWordStatisticsTable(children, data.statistics);
        }
        
        return new Document({
            sections: [{
                properties: {},
                children: children
            }]
        });
    }

    async createWordSummaryTemplate(data, options) {
        const children = [];
        
        // Título de resumo
        children.push(
            new Paragraph({
                text: `Resumo Executivo - ${options.title}`,
                heading: HeadingLevel.TITLE,
                alignment: AlignmentType.CENTER,
                spacing: { after: 300 }
            })
        );
        
        // KPIs principais
        if (data.summary) {
            const kpis = this.extractExecutiveKPIs(data.summary);
            
            children.push(
                new Paragraph({
                    text: 'Principais Indicadores',
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 300, after: 200 }
                })
            );
            
            kpis.forEach(kpi => {
                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `${kpi.label}: `,
                                bold: true,
                                size: 28
                            }),
                            new TextRun({
                                text: kpi.value,
                                size: 28,
                                color: '2E75B6'
                            })
                        ],
                        spacing: { after: 150 }
                    })
                );
            });
        }
        
        // Conclusão
        children.push(
            new Paragraph({
                text: 'Conclusão',
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 400, after: 200 }
            })
        );
        
        children.push(
            new Paragraph({
                text: this.generateExecutiveConclusion(data),
                spacing: { after: 200 }
            })
        );
        
        return new Document({
            sections: [{
                properties: {},
                children: children
            }]
        });
    }

    extractExecutiveKPIs(summary) {
        const kpis = [];
        
        if (summary.totalFiles !== undefined) {
            kpis.push({
                label: 'Total de Arquivos',
                value: summary.totalFiles.toLocaleString('pt-BR')
            });
        }
        
        if (summary.estimatedComplexity) {
            kpis.push({
                label: 'Complexidade',
                value: summary.estimatedComplexity
            });
        }
        
        if (summary.mainCategories !== undefined) {
            kpis.push({
                label: 'Categorias Principais',
                value: summary.mainCategories
            });
        }
        
        return kpis;
    }

    formatKey(key) {
        return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    }

    formatValue(value) {
        if (typeof value === 'object') {
            return JSON.stringify(value, null, 2);
        }
        return String(value);
    }

    getPriorityColor(priority) {
        const colors = {
            critical: 'FF0000',
            high: 'FF6600',
            medium: 'FFAA00',
            low: '00AA00'
        };
        return colors[priority] || '000000';
    }

    generateExecutiveConclusion(data) {
        const conclusions = [];
        
        if (data.summary?.estimatedComplexity === 'Very Complex') {
            conclusions.push('O projeto apresenta alta complexidade técnica, exigindo atenção especial na manutenção e evolução.');
        }
        
        if (data.summary?.capabilities) {
            const activeCapabilities = Object.entries(data.summary.capabilities)
                .filter(([_, has]) => has)
                .map(([cap, _]) => cap.toUpperCase());
            
            if (activeCapabilities.length > 2) {
                conclusions.push(`O sistema possui capacidades integradas em ${activeCapabilities.join(', ')}, representando uma solução completa.`);
            }
        }
        
        if (data.recommendations && data.recommendations.length > 0) {
            const criticalRecs = data.recommendations.filter(r => r.priority === 'critical');
            if (criticalRecs.length > 0) {
                conclusions.push(`Foram identificadas ${criticalRecs.length} recomendações críticas que requerem atenção imediata.`);
            }
        }
        
        return conclusions.join(' ') || 'O projeto está em estado estável com boas práticas de desenvolvimento e manutenção.';
    }

    wrapText(text, maxLength) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';
        
        words.forEach(word => {
            if ((currentLine + word).length <= maxLength) {
                currentLine += (currentLine ? ' ' : '') + word;
            } else {
                if (currentLine) lines.push(currentLine);
                currentLine = word;
            }
        });
        
        if (currentLine) lines.push(currentLine);
        return lines;
    }

    async addDetailedAnalysis(pdfDoc, analysis, font, boldFont) {
        // Implementação para adicionar análises detalhadas
        // Esta é uma versão simplificada
        const page = pdfDoc.addPage([595, 842]);
        let yPosition = 750;
        
        page.drawText('Análise Detalhada', {
            x: 50,
            y: yPosition,
            size: 16,
            font: boldFont
        });
        
        yPosition -= 30;
        
        if (typeof analysis === 'object') {
            Object.entries(analysis).forEach(([key, value]) => {
                if (yPosition < 100) {
                    const newPage = pdfDoc.addPage([595, 842]);
                    yPosition = 750;
                }
                
                page.drawText(`${key}: ${JSON.stringify(value).substring(0, 100)}...`, {
                    x: 50,
                    y: yPosition,
                    size: 10,
                    font: font
                });
                
                yPosition -= 20;
            });
        }
    }

    async addChartsSection(pdfDoc, statistics, font, boldFont) {
        // Placeholder para seção de gráficos
        const page = pdfDoc.addPage([595, 842]);
        
        page.drawText('Gráficos e Visualizações', {
            x: 50,
            y: 750,
            size: 16,
            font: boldFont
        });
        
        page.drawText('[Gráficos seriam gerados aqui com dados reais]', {
            x: 50,
            y: 700,
            size: 12,
            font: font,
            color: rgb(0.5, 0.5, 0.5)
        });
    }

    async addWordAnalysisSection(children, analysis) {
        if (typeof analysis === 'object') {
            Object.entries(analysis).forEach(([key, value]) => {
                children.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `${key}: `,
                                bold: true
                            }),
                            new TextRun({
                                text: JSON.stringify(value, null, 2),
                                font: 'Courier New',
                                size: 20
                            })
                        ],
                        spacing: { after: 150 }
                    })
                );
            });
        }
    }

    async addWordStatisticsTable(children, statistics) {
        // Criar tabela de estatísticas
        const tableData = Object.entries(statistics).map(([key, value]) => ({
            key: this.formatKey(key),
            value: String(value)
        }));
        
        tableData.forEach(row => {
            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: row.key,
                            bold: true
                        }),
                        new TextRun({
                            text: `: ${row.value}`
                        })
                    ],
                    spacing: { after: 100 }
                })
            );
        });
    }

    async addDetailedReport(pdfDoc, data, font, boldFont, options) {
        let yPosition = 750;
        const page = pdfDoc.addPage([595, 842]);
        
        // Título
        page.drawText(options.title, {
            x: 50,
            y: yPosition,
            size: 20,
            font: boldFont,
            color: rgb(0.2, 0.2, 0.8)
        });
        
        yPosition -= 40;
        
        // Informações gerais
        page.drawText(`Data: ${new Date().toLocaleString('pt-BR')}`, {
            x: 50,
            y: yPosition,
            size: 12,
            font: font
        });
        
        yPosition -= 30;
        
        // Conteúdo completo
        const content = JSON.stringify(data, null, 2);
        const lines = content.split('\n');
        
        lines.forEach(line => {
            if (yPosition < 100) {
                const newPage = pdfDoc.addPage([595, 842]);
                yPosition = 750;
            }
            
            page.drawText(line.substring(0, 80), {
                x: 50,
                y: yPosition,
                size: 8,
                font: font
            });
            
            yPosition -= 12;
        });
    }

    async exportMultipleFormats(data, formats, baseFilename) {
        const results = [];
        
        for (const format of formats) {
            try {
                let result;
                
                switch (format) {
                    case 'pdf-technical':
                        result = await this.exportToAdvancedPDF(data, {
                            template: 'technical',
                            filename: `${baseFilename}_technical`
                        });
                        break;
                    case 'pdf-executive':
                        result = await this.exportToAdvancedPDF(data, {
                            template: 'executive',
                            filename: `${baseFilename}_executive`
                        });
                        break;
                    case 'word-report':
                        result = await this.exportToWord(data, {
                            template: 'report',
                            filename: `${baseFilename}_report`
                        });
                        break;
                    case 'word-technical':
                        result = await this.exportToWord(data, {
                            template: 'technical',
                            filename: `${baseFilename}_technical`
                        });
                        break;
                    case 'word-summary':
                        result = await this.exportToWord(data, {
                            template: 'summary',
                            filename: `${baseFilename}_summary`
                        });
                        break;
                    default:
                        throw new Error(`Formato não suportado: ${format}`);
                }
                
                results.push(result);
            } catch (error) {
                results.push({
                    format: format,
                    success: false,
                    error: error.message
                });
            }
        }
        
        return results;
    }
}

// CLI usage
if (require.main === module) {
    const exporter = new AdvancedExporter();
    const action = process.argv[2];
    
    switch (action) {
        case 'test':
            // Testar com dados amostra
            const testData = {
                summary: {
                    totalFiles: 1491,
                    estimatedComplexity: 'Very Complex',
                    capabilities: {
                        cad: true,
                        gis: true,
                        database: true,
                        imaging: true
                    }
                },
                analysis: {
                    files: { categories: { executables: 6, libraries: 67 } },
                    statistics: { errors: 0, warnings: 5 }
                },
                recommendations: [
                    { priority: 'high', message: 'Recomendação importante 1' },
                    { priority: 'medium', message: 'Recomendação média 2' }
                ]
            };
            
            exporter.exportMultipleFormats(testData, [
                'pdf-technical',
                'pdf-executive',
                'word-report',
                'word-summary'
            ], 'test_advanced').then(results => {
                console.log('\n📤 EXPORTAÇÃO AVANÇADA TESTE');
                console.log('='.repeat(50));
                results.forEach(result => {
                    if (result.success) {
                        console.log(`✅ ${result.format}: ${result.path} (${(result.size / 1024).toFixed(1)} KB)`);
                    } else {
                        console.log(`❌ ${result.format}: ${result.error}`);
                    }
                });
            }).catch(console.error);
            break;
            
        default:
            console.log('Uso: node advanced-exporter.js [test]');
            console.log('  test - Testa exportação avançada com dados amostra');
    }
}

module.exports = AdvancedExporter;
