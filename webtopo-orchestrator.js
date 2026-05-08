const fs = require('fs');
const path = require('path');
const FileAnalyzer = require('./file-analyzer');
const DatabaseAnalyzer = require('./database-analyzer');
const CADViewer = require('./cad-viewer');
const DataExporter = require('./data-exporter');
const AdvancedExporter = require('./advanced-exporter-fixed');
const LogAnalyzer = require('./log-analyzer');
const WebTopoAnalyzer = require('./webtopo-analyzer');
const WebInterface = require('./web-interface');

class WebTopoOrchestrator {
    constructor() {
        this.projectRoot = 'c:\\Users\\Jeremias\\Documents\\WebTOPO';
        this.outputDir = path.join(__dirname, 'orchestrator_output');
        this.ensureOutputDir();
        
        // Inicializar analisadores
        this.fileAnalyzer = new FileAnalyzer();
        this.databaseAnalyzer = new DatabaseAnalyzer();
        this.cadViewer = new CADViewer();
        this.dataExporter = new DataExporter();
        this.advancedExporter = new AdvancedExporter();
        this.logAnalyzer = new LogAnalyzer();
        this.webTopoAnalyzer = new WebTopoAnalyzer();
        this.webInterface = null;
    }

    ensureOutputDir() {
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    async runFullAnalysis() {
        console.log('🚀 Iniciando análise completa do WebTOPO...');
        
        const analysis = {
            timestamp: new Date().toISOString(),
            project: {
                root: this.projectRoot,
                analysis: await this.webTopoAnalyzer.analyzeProject()
            },
            files: await this.analyzeAllFiles(),
            databases: await this.analyzeAllDatabases(),
            cadFiles: await this.analyzeAllCADFiles(),
            logs: await this.analyzeAllLogs(),
            summary: {},
            recommendations: []
        };

        analysis.summary = this.generateFullSummary(analysis);
        analysis.recommendations = this.generateFullRecommendations(analysis);

        // Exportar resultados
        await this.exportFullAnalysis(analysis);
        
        console.log('✅ Análise completa concluída!');
        return analysis;
    }

    async analyzeAllFiles() {
        console.log('📄 Analisando arquivos diversos...');
        
        const files = [];
        const supportedExtensions = ['.ini', '.txt', '.dat', '.conf', '.config', '.json'];
        
        await this.findFiles(this.projectRoot, files, supportedExtensions, 50);
        
        const results = [];
        for (const file of files) {
            try {
                const analysis = await this.fileAnalyzer.analyzeFile(file.path);
                results.push({
                    file: file,
                    analysis: analysis
                });
            } catch (error) {
                results.push({
                    file: file,
                    error: error.message
                });
            }
        }

        return {
            total: files.length,
            analyzed: results.filter(r => !r.error).length,
            errors: results.filter(r => r.error).length,
            results: results
        };
    }

    async analyzeAllDatabases() {
        console.log('💾 Analisando bancos de dados...');
        
        const databases = [];
        const supportedExtensions = ['.mdb', '.accdb', '.db', '.sqlite', '.sqlite3', '.xls', '.xlsx'];
        
        await this.findFiles(this.projectRoot, databases, supportedExtensions, 20);
        
        const results = [];
        for (const db of databases) {
            try {
                const analysis = await this.databaseAnalyzer.analyzeDatabase(db.path);
                results.push({
                    database: db,
                    analysis: analysis
                });
            } catch (error) {
                results.push({
                    database: db,
                    error: error.message
                });
            }
        }

        return {
            total: databases.length,
            analyzed: results.filter(r => !r.error).length,
            errors: results.filter(r => r.error).length,
            results: results
        };
    }

    async analyzeAllCADFiles() {
        console.log('📐 Analisando arquivos CAD...');
        
        const cadFiles = [];
        const supportedExtensions = ['.dxf', '.dwg', '.svg', '.plt', '.hpgl'];
        
        await this.findFiles(this.projectRoot, cadFiles, supportedExtensions, 20);
        
        const results = [];
        for (const cad of cadFiles) {
            try {
                const analysis = await this.cadViewer.analyzeCADFile(cad.path);
                results.push({
                    cadFile: cad,
                    analysis: analysis
                });
            } catch (error) {
                results.push({
                    cadFile: cad,
                    error: error.message
                });
            }
        }

        return {
            total: cadFiles.length,
            analyzed: results.filter(r => !r.error).length,
            errors: results.filter(r => r.error).length,
            results: results
        };
    }

    async analyzeAllLogs() {
        console.log('📋 Analisando arquivos de log...');
        
        const logs = [];
        const supportedExtensions = ['.log', '.txt', '.out', '.err', '.trace'];
        
        await this.findFiles(this.projectRoot, logs, supportedExtensions, 15);
        
        const results = [];
        for (const log of logs) {
            try {
                const analysis = await this.logAnalyzer.analyzeLogFile(log.path);
                results.push({
                    logFile: log,
                    analysis: analysis
                });
            } catch (error) {
                results.push({
                    logFile: log,
                    error: error.message
                });
            }
        }

        return {
            total: logs.length,
            analyzed: results.filter(r => !r.error).length,
            errors: results.filter(r => r.error).length,
            results: results
        };
    }

    async findFiles(rootDir, files, extensions, maxFiles = 100) {
        const scan = async (currentDir, depth = 0) => {
            if (depth > 3 || files.length >= maxFiles) return;
            
            try {
                const items = fs.readdirSync(currentDir);
                
                for (const item of items) {
                    if (files.length >= maxFiles) break;
                    
                    const itemPath = path.join(currentDir, item);
                    const stat = fs.statSync(itemPath);
                    
                    if (stat.isDirectory()) {
                        await scan(itemPath, depth + 1);
                    } else {
                        const ext = path.extname(item).toLowerCase();
                        if (extensions.includes(ext)) {
                            files.push({
                                name: item,
                                path: itemPath,
                                relative: path.relative(rootDir, itemPath),
                                size: stat.size,
                                modified: stat.mtime
                            });
                        }
                    }
                }
            } catch (error) {
                // Ignorar erros de permissão
            }
        };
        
        await scan(rootDir);
    }

    generateFullSummary(analysis) {
        const summary = {
            project: analysis.project.analysis.summary,
            files: {
                total: analysis.files.total,
                analyzed: analysis.files.analyzed,
                errors: analysis.files.errors
            },
            databases: {
                total: analysis.databases.total,
                analyzed: analysis.databases.analyzed,
                errors: analysis.databases.errors
            },
            cadFiles: {
                total: analysis.cadFiles.total,
                analyzed: analysis.cadFiles.analyzed,
                errors: analysis.cadFiles.errors
            },
            logs: {
                total: analysis.logs.total,
                analyzed: analysis.logs.analyzed,
                errors: analysis.logs.errors
            },
            overall: {
                totalItems: analysis.files.total + analysis.databases.total + analysis.cadFiles.total + analysis.logs.total,
                totalAnalyzed: analysis.files.analyzed + analysis.databases.analyzed + analysis.cadFiles.analyzed + analysis.logs.analyzed,
                totalErrors: analysis.files.errors + analysis.databases.errors + analysis.cadFiles.errors + analysis.logs.errors
            }
        };

        return summary;
    }

    generateFullRecommendations(analysis) {
        const recommendations = [];
        
        // Recomendações do projeto
        if (analysis.project.analysis.summary) {
            const capabilities = analysis.project.analysis.summary.capabilities;
            if (capabilities.CAD && capabilities.GIS && capabilities.DATABASE) {
                recommendations.push({
                    priority: 'high',
                    category: 'integration',
                    message: 'Projeto possui capacidades completas CAD/GIS/Database. Considere criar interface unificada.'
                });
            }
        }

        // Recomendações de arquivos
        if (analysis.files.errors > 0) {
            recommendations.push({
                priority: 'medium',
                category: 'files',
                message: `${analysis.files.errors} arquivos não puderam ser analisados. Verifique permissões e formatos.`
            });
        }

        // Recomendações de bancos de dados
        if (analysis.databases.analyzed > 0) {
            recommendations.push({
                priority: 'medium',
                category: 'database',
                message: `${analysis.databases.analyzed} bancos de dados encontrados. Considere criar catálogo de dados.`
            });
        }

        // Recomendações CAD
        if (analysis.cadFiles.analyzed > 0) {
            recommendations.push({
                priority: 'low',
                category: 'cad',
                message: `${analysis.cadFiles.analyzed} arquivos CAD encontrados. Considere sistema de versionamento.`
            });
        }

        // Recomendações de logs
        if (analysis.logs.results.length > 0) {
            const totalErrors = analysis.logs.results.reduce((sum, log) => 
                sum + (log.analysis?.errors?.total || 0), 0
            );
            
            if (totalErrors > 100) {
                recommendations.push({
                    priority: 'high',
                    category: 'logs',
                    message: `${totalErrors} erros encontrados nos logs. Investigação urgente recomendada.`
                });
            }
        }

        return recommendations.sort((a, b) => {
            const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });
    }

    async exportFullAnalysis(analysis) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const baseFilename = `webtopo_full_analysis_${timestamp}`;
        
        // Exportar JSON completo
        const jsonPath = path.join(this.outputDir, `${baseFilename}.json`);
        await this.dataExporter.exportData(analysis, 'json', baseFilename, {
            metadata: {
                type: 'Full WebTOPO Analysis',
                version: '1.0.0'
            }
        });

        // Exportar relatório em texto
        const reportPath = path.join(this.outputDir, `${baseFilename}_report.txt`);
        await this.generateTextReport(analysis, reportPath);

        // Exportar resumo em Excel
        const excelPath = path.join(this.outputDir, `${baseFilename}_summary.xlsx`);
        await this.generateExcelSummary(analysis, excelPath);

        // Exportar relatórios avançados (PDF e Word)
        const advancedResults = await this.advancedExporter.exportMultipleFormats(analysis, [
            'pdf-technical',
            'pdf-executive',
            'word-report',
            'word-technical',
            'word-summary'
        ], baseFilename);

        console.log(`📤 Análise exportada para:`);
        console.log(`   JSON: ${jsonPath}`);
        console.log(`   Report: ${reportPath}`);
        console.log(`   Excel: ${excelPath}`);
        console.log(`   Advanced: ${advancedResults.filter(r => r.success).length} arquivos gerados`);

        return {
            json: jsonPath,
            report: reportPath,
            excel: excelPath,
            advanced: advancedResults
        };
    }

    async generateTextReport(analysis, outputPath) {
        const report = [];
        
        report.push('RELATÓRIO COMPLETO DE ANÁLISE - WebTOPO');
        report.push('='.repeat(60));
        report.push(`Data: ${new Date().toLocaleString('pt-BR')}`);
        report.push(`Projeto: ${analysis.project.root}`);
        report.push('');

        report.push('RESUMO EXECUTIVO');
        report.push('-'.repeat(30));
        report.push(`Total de itens analisados: ${analysis.summary.overall.totalItems}`);
        report.push(`Itens analisados com sucesso: ${analysis.summary.overall.totalAnalyzed}`);
        report.push(`Erros encontrados: ${analysis.summary.overall.totalErrors}`);
        report.push('');

        report.push('ANÁLISE POR CATEGORIA');
        report.push('-'.repeat(30));
        report.push(`Arquivos: ${analysis.files.analyzed}/${analysis.files.total} analisados`);
        report.push(`Bancos de dados: ${analysis.databases.analyzed}/${analysis.databases.total} analisados`);
        report.push(`Arquivos CAD: ${analysis.cadFiles.analyzed}/${analysis.cadFiles.total} analisados`);
        report.push(`Logs: ${analysis.logs.analyzed}/${analysis.logs.total} analisados`);
        report.push('');

        if (analysis.recommendations.length > 0) {
            report.push('PRINCIPAIS RECOMENDAÇÕES');
            report.push('-'.repeat(30));
            analysis.recommendations.slice(0, 10).forEach((rec, index) => {
                report.push(`${index + 1}. [${rec.priority.toUpperCase()}] ${rec.message}`);
            });
            report.push('');
        }

        report.push('DETALHES DO PROJETO');
        report.push('-'.repeat(30));
        if (analysis.project.analysis.summary) {
            const summary = analysis.project.analysis.summary;
            report.push(`Frontend: ${summary.components.frontend.type}`);
            report.push(`Desktop: ${summary.components.metricaTopo.type}`);
            report.push(`Executáveis: ${summary.components.metricaTopo.executables}`);
            report.push(`Bibliotecas: ${summary.components.metricaTopo.libraries}`);
        }

        fs.writeFileSync(outputPath, report.join('\n'), 'utf-8');
    }

    async generateExcelSummary(analysis, outputPath) {
        const workbook = XLSX.utils.book_new();

        // Resumo geral
        const summaryData = [
            ['Categoria', 'Total', 'Analisados', 'Erros'],
            ['Arquivos', analysis.files.total, analysis.files.analyzed, analysis.files.errors],
            ['Bancos de Dados', analysis.databases.total, analysis.databases.analyzed, analysis.databases.errors],
            ['Arquivos CAD', analysis.cadFiles.total, analysis.cadFiles.analyzed, analysis.cadFiles.errors],
            ['Logs', analysis.logs.total, analysis.logs.analyzed, analysis.logs.errors]
        ];

        const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(workbook, summarySheet, 'Resumo');

        // Recomendações
        if (analysis.recommendations.length > 0) {
            const recommendationsData = analysis.recommendations.map(rec => [
                rec.priority,
                rec.category,
                rec.message
            ]);

            const recommendationsSheet = XLSX.utils.aoa_to_sheet([
                ['Prioridade', 'Categoria', 'Recomendação'],
                ...recommendationsData
            ]);
            XLSX.utils.book_append_sheet(workbook, recommendationsSheet, 'Recomendações');
        }

        XLSX.writeFile(workbook, outputPath);
    }

    async startWebInterface(port = 3001) {
        console.log(`🌐 Iniciando interface web na porta ${port}...`);
        
        if (!this.webInterface) {
            this.webInterface = new WebInterface(port);
        }
        
        this.webInterface.start();
        
        // Aguardar um pouco e depois rodar análise completa em background
        setTimeout(() => {
            console.log('🔄 Iniciando análise completa em background...');
            this.runFullAnalysis().catch(console.error);
        }, 5000);
    }

    async runQuickAnalysis() {
        console.log('⚡ Iniciando análise rápida...');
        
        const quickAnalysis = {
            timestamp: new Date().toISOString(),
            project: {
                capabilities: await this.quickProjectCapabilities()
            },
            fileCounts: await this.quickFileCounts(),
            summary: {}
        };

        quickAnalysis.summary = {
            totalFiles: quickAnalysis.fileCounts.total,
            mainCategories: Object.keys(quickAnalysis.fileCounts.categories).length,
            estimatedComplexity: this.estimateComplexity(quickAnalysis)
        };

        return quickAnalysis;
    }

    async quickProjectCapabilities() {
        const metricaPath = path.join(this.projectRoot, 'Métrica TOPO');
        const capabilities = {
            cad: false,
            gis: false,
            database: false,
            imaging: false
        };

        try {
            const files = fs.readdirSync(metricaPath);
            
            capabilities.cad = files.some(f => f.includes('CAD') || f.includes('dwg'));
            capabilities.gis = files.some(f => f.includes('Garmin') || f.includes('GPS'));
            capabilities.database = files.some(f => f.match(/\.(mdb|xls|xlsx)$/i));
            capabilities.imaging = files.some(f => f.includes('Image') || f.includes('FreeImage'));
        } catch (error) {
            // Ignorar erros
        }

        return capabilities;
    }

    async quickFileCounts() {
        const counts = { total: 0, categories: {} };
        const categories = {
            executables: ['.exe'],
            libraries: ['.dll', '.ocx'],
            databases: ['.mdb', '.accdb', '.db', '.sqlite', '.xls', '.xlsx'],
            cad: ['.dxf', '.dwg', '.svg'],
            config: ['.ini', '.conf', '.txt', '.dat'],
            images: ['.png', '.jpg', '.jpeg', '.gif', '.bmp']
        };

        for (const [category, extensions] of Object.entries(categories)) {
            counts.categories[category] = 0;
        }

        const countFiles = (dir, depth = 0) => {
            if (depth > 2) return; // Limitar profundidade para rapidez
            
            try {
                const items = fs.readdirSync(dir);
                
                for (const item of items) {
                    const itemPath = path.join(dir, item);
                    const stat = fs.statSync(itemPath);
                    
                    if (stat.isDirectory()) {
                        countFiles(itemPath, depth + 1);
                    } else {
                        counts.total++;
                        const ext = path.extname(item).toLowerCase();
                        
                        for (const [category, extensions] of Object.entries(categories)) {
                            if (extensions.includes(ext)) {
                                counts.categories[category]++;
                                break;
                            }
                        }
                    }
                }
            } catch (error) {
                // Ignorar erros
            }
        };

        countFiles(this.projectRoot);
        return counts;
    }

    estimateComplexity(analysis) {
        const { fileCounts, project } = analysis;
        
        let complexity = 0;
        complexity += fileCounts.categories.executables * 10;
        complexity += fileCounts.categories.libraries * 5;
        complexity += fileCounts.categories.databases * 8;
        complexity += fileCounts.categories.cad * 7;
        complexity += fileCounts.categories.config * 2;
        
        if (project.capabilities.cad) complexity += 20;
        if (project.capabilities.gis) complexity += 15;
        if (project.capabilities.database) complexity += 10;
        if (project.capabilities.imaging) complexity += 5;

        if (complexity < 50) return 'Simple';
        if (complexity < 150) return 'Moderate';
        if (complexity < 300) return 'Complex';
        return 'Very Complex';
    }
}

// CLI usage
if (require.main === module) {
    const orchestrator = new WebTopoOrchestrator();
    const action = process.argv[2] || 'quick';
    
    switch (action) {
        case 'full':
            orchestrator.runFullAnalysis().then(() => {
                console.log('\n🎉 Análise completa finalizada!');
            }).catch(console.error);
            break;
            
        case 'quick':
            orchestrator.runQuickAnalysis().then(analysis => {
                console.log('\n⚡ Análise rápida:');
                console.log('='.repeat(40));
                console.log(JSON.stringify(analysis, null, 2));
            }).catch(console.error);
            break;
            
        case 'web':
            const port = parseInt(process.argv[3]) || 3001;
            orchestrator.startWebInterface(port);
            break;
            
        default:
            console.log('Uso: node webtopo-orchestrator.js [full|quick|web] [porta]');
            console.log('  full  - Análise completa do projeto');
            console.log('  quick - Análise rápida');
            console.log('  web   - Iniciar interface web');
    }
}

module.exports = WebTopoOrchestrator;
