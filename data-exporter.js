const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const xml2js = require('xml2js');
const { PDFDocument, rgb } = require('pdf-lib');

class DataExporter {
    constructor() {
        this.outputDir = path.join(__dirname, 'exports');
        this.supportedFormats = ['json', 'csv', 'xlsx', 'xml', 'pdf', 'txt'];
        this.ensureOutputDir();
    }

    ensureOutputDir() {
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    async exportData(data, format, filename, options = {}) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const baseName = filename || `export_${timestamp}`;
        const outputPath = path.join(this.outputDir, `${baseName}.${format}`);

        try {
            switch (format.toLowerCase()) {
                case 'json':
                    return await this.exportToJSON(data, outputPath, options);
                case 'csv':
                    return await this.exportToCSV(data, outputPath, options);
                case 'xlsx':
                    return await this.exportToXLSX(data, outputPath, options);
                case 'xml':
                    return await this.exportToXML(data, outputPath, options);
                case 'pdf':
                    return await this.exportToPDF(data, outputPath, options);
                case 'txt':
                    return await this.exportToTXT(data, outputPath, options);
                default:
                    throw new Error(`Formato não suportado: ${format}`);
            }
        } catch (error) {
            throw new Error(`Erro ao exportar para ${format}: ${error.message}`);
        }
    }

    async exportToJSON(data, outputPath, options = {}) {
        const exportData = {
            metadata: {
                exportedAt: new Date().toISOString(),
                format: 'JSON',
                version: '1.0',
                ...options.metadata
            },
            data: data
        };

        const jsonString = JSON.stringify(exportData, null, options.pretty !== false ? 2 : 0);
        fs.writeFileSync(outputPath, jsonString, 'utf8');

        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size,
            format: 'JSON'
        };
    }

    async exportToCSV(data, outputPath, options = {}) {
        if (!Array.isArray(data)) {
            throw new Error('Dados para CSV devem ser um array de objetos');
        }

        if (data.length === 0) {
            throw new Error('Array de dados vazio');
        }

        const headers = Object.keys(data[0]);
        const csvWriter = createCsvWriter({
            path: outputPath,
            header: headers.map(header => ({
                id: header,
                title: options.headerMap ? options.headerMap[header] || header : header
            })),
            encoding: options.encoding || 'utf8'
        });

        await csvWriter.writeRecords(data);

        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size,
            format: 'CSV',
            rows: data.length,
            columns: headers.length
        };
    }

    async exportToXLSX(data, outputPath, options = {}) {
        const workbook = XLSX.utils.book_new();

        if (Array.isArray(data)) {
            // Se for array, criar uma worksheet
            const worksheet = XLSX.utils.json_to_sheet(data, {
                header: options.headers,
                skipHeader: options.skipHeader || false
            });
            XLSX.utils.book_append_sheet(workbook, worksheet, options.sheetName || 'Data');
        } else if (typeof data === 'object') {
            // Se for objeto, criar múltiplas worksheets
            for (const [sheetName, sheetData] of Object.entries(data)) {
                if (Array.isArray(sheetData)) {
                    const worksheet = XLSX.utils.json_to_sheet(sheetData);
                    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
                }
            }
        }

        XLSX.writeFile(workbook, outputPath, {
            bookType: 'xlsx',
            compression: true
        });

        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size,
            format: 'XLSX'
        };
    }

    async exportToXML(data, outputPath, options = {}) {
        const builder = new xml2js.Builder({
            rootName: options.rootName || 'data',
            xmldec: { version: '1.0', encoding: 'UTF-8' },
            renderOpts: { pretty: options.pretty !== false }
        });

        const xmlData = {
            metadata: {
                exportedAt: new Date().toISOString(),
                format: 'XML',
                version: '1.0',
                ...options.metadata
            },
            records: Array.isArray(data) ? data : [data]
        };

        const xmlString = builder.buildObject(xmlData);
        fs.writeFileSync(outputPath, xmlString, 'utf8');

        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size,
            format: 'XML'
        };
    }

    async exportToPDF(data, outputPath, options = {}) {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([595, 842]); // A4 size
        const font = await pdfDoc.embedFont('Helvetica');
        const boldFont = await pdfDoc.embedFont('Helvetica-Bold');

        const { width, height } = page.getSize();
        let yPosition = height - 50;
        const fontSize = options.fontSize || 12;
        const lineHeight = fontSize * 1.5;

        // Title
        if (options.title) {
            page.drawText(options.title, {
                x: 50,
                y: yPosition,
                size: fontSize + 4,
                font: boldFont,
                color: rgb(0, 0, 0)
            });
            yPosition -= lineHeight * 2;
        }

        // Metadata
        if (options.includeMetadata !== false) {
            page.drawText(`Exportado em: ${new Date().toLocaleString('pt-BR')}`, {
                x: 50,
                y: yPosition,
                size: fontSize - 2,
                font: font,
                color: rgb(0.5, 0.5, 0.5)
            });
            yPosition -= lineHeight;
        }

        yPosition -= lineHeight;

        // Data content
        if (Array.isArray(data)) {
            for (let i = 0; i < data.length; i++) {
                if (yPosition < 100) {
                    // Add new page if needed
                    const newPage = pdfDoc.addPage([595, 842]);
                    yPosition = height - 50;
                }

                const item = data[i];
                const itemText = this.formatItemForPDF(item, i + 1);
                
                page.drawText(itemText, {
                    x: 50,
                    y: yPosition,
                    size: fontSize,
                    font: font,
                    color: rgb(0, 0, 0)
                });
                
                yPosition -= lineHeight;
            }
        } else if (typeof data === 'object') {
            const text = JSON.stringify(data, null, 2);
            const lines = text.split('\n');
            
            for (const line of lines) {
                if (yPosition < 100) {
                    const newPage = pdfDoc.addPage([595, 842]);
                    yPosition = height - 50;
                }
                
                page.drawText(line, {
                    x: 50,
                    y: yPosition,
                    size: fontSize - 2,
                    font: font,
                    color: rgb(0, 0, 0)
                });
                
                yPosition -= lineHeight * 0.8;
            }
        }

        const pdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, pdfBytes);

        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size,
            format: 'PDF'
        };
    }

    async exportToTXT(data, outputPath, options = {}) {
        let content = '';

        if (options.title) {
            content += `${options.title}\n`;
            content += '='.repeat(options.title.length) + '\n\n';
        }

        if (options.includeMetadata !== false) {
            content += `Exportado em: ${new Date().toLocaleString('pt-BR')}\n`;
            content += `Formato: TXT\n`;
            content += `Registros: ${Array.isArray(data) ? data.length : 1}\n\n`;
        }

        if (Array.isArray(data)) {
            data.forEach((item, index) => {
                content += `${index + 1}. ${this.formatItemForTXT(item)}\n\n`;
            });
        } else if (typeof data === 'object') {
            content += JSON.stringify(data, null, 2);
        } else {
            content += String(data);
        }

        fs.writeFileSync(outputPath, content, 'utf8');

        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size,
            format: 'TXT'
        };
    }

    formatItemForPDF(item, index) {
        if (typeof item === 'object') {
            const keys = Object.keys(item).slice(0, 5); // Limitar para evitar texto muito longo
            const values = keys.map(key => `${key}: ${item[key]}`);
            return `${index}. ${values.join(', ')}`;
        }
        return `${index}. ${String(item)}`;
    }

    formatItemForTXT(item) {
        if (typeof item === 'object') {
            return JSON.stringify(item, null, 2);
        }
        return String(item);
    }

    async exportMultipleFormats(data, baseFilename, formats = ['json', 'csv', 'xlsx']) {
        const results = [];

        for (const format of formats) {
            try {
                const result = await this.exportData(data, format, baseFilename);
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

    async exportFromAnalyzer(analyzerResult, formats = ['json']) {
        const baseFilename = `webtopo_analysis_${Date.now()}`;
        const results = [];

        for (const format of formats) {
            try {
                const options = this.getOptionsForAnalyzer(format, analyzerResult);
                const result = await this.exportData(analyzerResult, format, baseFilename, options);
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

    getOptionsForAnalyzer(format, analyzerResult) {
        const baseOptions = {
            metadata: {
                source: 'WebTOPO Analyzer',
                timestamp: new Date().toISOString(),
                type: analyzerResult.type || 'Unknown'
            }
        };

        switch (format) {
            case 'csv':
                if (analyzerResult.entities && analyzerResult.entities.details) {
                    return {
                        ...baseOptions,
                        headerMap: {
                            type: 'Tipo',
                            layer: 'Layer',
                            color: 'Cor'
                        }
                    };
                }
                break;
            case 'pdf':
                return {
                    ...baseOptions,
                    title: `Relatório WebTOPO - ${analyzerResult.type || 'Análise'}`,
                    includeMetadata: true
                };
            case 'xlsx':
                if (analyzerResult.tables) {
                    return {
                        ...baseOptions,
                        sheetName: 'Dados'
                    };
                }
                break;
        }

        return baseOptions;
    }

    async createExportReport(exportResults) {
        const report = {
            timestamp: new Date().toISOString(),
            summary: {
                total: exportResults.length,
                successful: exportResults.filter(r => r.success).length,
                failed: exportResults.filter(r => !r.success).length
            },
            exports: exportResults,
            outputDirectory: this.outputDir
        };

        const reportPath = path.join(this.outputDir, `export_report_${Date.now()}.json`);
        await this.exportToJSON(report, 'json', 'export_report');

        return report;
    }

    listExports() {
        try {
            const files = fs.readdirSync(this.outputDir);
            return files.map(file => {
                const filePath = path.join(this.outputDir, file);
                const stats = fs.statSync(filePath);
                return {
                    name: file,
                    path: filePath,
                    size: stats.size,
                    modified: stats.mtime,
                    format: path.extname(file).substring(1)
                };
            }).sort((a, b) => b.modified - a.modified);
        } catch (error) {
            return [];
        }
    }

    cleanOldExports(daysOld = 30) {
        try {
            const files = fs.readdirSync(this.outputDir);
            const cutoffDate = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
            let deletedCount = 0;

            files.forEach(file => {
                const filePath = path.join(this.outputDir, file);
                const stats = fs.statSync(filePath);
                
                if (stats.mtime < cutoffDate) {
                    fs.unlinkSync(filePath);
                    deletedCount++;
                }
            });

            return {
                success: true,
                deletedCount: deletedCount,
                message: `${deletedCount} arquivos antigos removidos`
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}

// CLI usage
if (require.main === module) {
    const exporter = new DataExporter();
    const action = process.argv[2];
    const inputFile = process.argv[3];
    const format = process.argv[4] || 'json';

    switch (action) {
        case 'test':
            // Test with sample data
            const sampleData = [
                { id: 1, name: 'Test Item 1', value: 100 },
                { id: 2, name: 'Test Item 2', value: 200 },
                { id: 3, name: 'Test Item 3', value: 300 }
            ];
            
            exporter.exportMultipleFormats(sampleData, 'test_export', ['json', 'csv', 'xlsx', 'pdf'])
                .then(results => {
                    console.log('\n📤 EXPORTAÇÃO TESTE');
                    console.log('='.repeat(50));
                    results.forEach(result => {
                        if (result.success) {
                            console.log(`✅ ${result.format}: ${result.path} (${result.size} bytes)`);
                        } else {
                            console.log(`❌ ${result.format}: ${result.error}`);
                        }
                    });
                })
                .catch(console.error);
            break;

        case 'list':
            const exports = exporter.listExports();
            console.log('\n📋 ARQUIVOS EXPORTADOS');
            console.log('='.repeat(50));
            exports.forEach(exp => {
                console.log(`${exp.name} (${exp.format}) - ${(exp.size / 1024).toFixed(1)} KB`);
            });
            break;

        case 'clean':
            const days = parseInt(process.argv[3]) || 30;
            exporter.cleanOldExports(days).then(result => {
                console.log('\n🧹 LIMPEZA DE EXPORTS');
                console.log('='.repeat(50));
                console.log(result.message);
            });
            break;

        default:
            console.log('Uso: node data-exporter.js [test|list|clean] [args]');
            console.log('  test - Testa exportação com dados amostra');
            console.log('  list - Lista arquivos exportados');
            console.log('  clean [dias] - Remove arquivos antigos');
    }
}

module.exports = DataExporter;
