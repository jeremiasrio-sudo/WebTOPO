const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const { Database } = require('better-sqlite3');

class DatabaseAnalyzer {
    constructor() {
        this.supportedFormats = ['.mdb', '.accdb', '.db', '.sqlite', '.sqlite3', '.xls', '.xlsx'];
        this.tempDir = path.join(__dirname, 'temp');
        this.ensureTempDir();
    }

    ensureTempDir() {
        if (!fs.existsSync(this.tempDir)) {
            fs.mkdirSync(this.tempDir, { recursive: true });
        }
    }

    async analyzeDatabase(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        
        try {
            switch (ext) {
                case '.mdb':
                case '.accdb':
                    return await this.analyzeMDB(filePath);
                case '.db':
                case '.sqlite':
                case '.sqlite3':
                    return await this.analyzeSQLite(filePath);
                case '.xls':
                case '.xlsx':
                    return await this.analyzeExcelAsDatabase(filePath);
                default:
                    throw new Error(`Formato não suportado: ${ext}`);
            }
        } catch (error) {
            return {
                type: 'Database',
                error: `Erro ao analisar banco de dados: ${error.message}`,
                filePath: filePath,
                format: ext
            };
        }
    }

    async analyzeMDB(filePath) {
        // Para arquivos MDB, vamos tentar extrair informações básicas
        // Nota: Leitura completa de MDB requer ferramentas específicas do Windows
        const stats = fs.statSync(filePath);
        
        return {
            type: 'Microsoft Access Database',
            format: 'MDB',
            size: stats.size,
            modified: stats.mtime,
            capabilities: [
                'Leitura de metadados básicos',
                'Análise de estrutura (requer ferramentas adicionais)',
                'Extração de dados (limitada)'
            ],
            recommendation: 'Para análise completa, instalar Microsoft Access ou ferramentas como MDB Tools',
            tables: await this.detectMDBTables(filePath),
            structure: 'Estrutura não disponível sem ferramentas específicas'
        };
    }

    async detectMDBTables(filePath) {
        // Tentativa básica de detectar nomes de tabelas lendo o arquivo como binário
        try {
            const buffer = fs.readFileSync(filePath);
            const content = buffer.toString('latin1', 0, Math.min(buffer.length, 10000));
            
            // Procura por padrões que podem ser nomes de tabelas
            const tablePatterns = content.match(/[A-Za-z_][A-Za-z0-9_]{2,30}/g) || [];
            const uniqueTables = [...new Set(tablePatterns)]
                .filter(name => name.length > 2 && name.length < 31)
                .filter(name => !name.match(/^(Microsoft|Access|Standard|Windows|System)/i))
                .slice(0, 20);
            
            return uniqueTables;
        } catch (error) {
            return [];
        }
    }

    async analyzeSQLite(filePath) {
        const db = new Database(filePath, { readonly: true });
        
        try {
            // Obter informações do banco
            const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
            const tableInfo = {};
            
            for (const table of tables) {
                const columns = db.prepare(`PRAGMA table_info(${table.name})`).all();
                const count = db.prepare(`SELECT COUNT(*) as count FROM ${table.name}`).get();
                
                tableInfo[table.name] = {
                    columns: columns.map(col => ({
                        name: col.name,
                        type: col.type,
                        nullable: !col.notnull,
                        primary: col.pk > 0,
                        default: col.dflt_value
                    })),
                    rowCount: count.count,
                    sampleData: this.getSampleData(db, table.name, 5)
                };
            }
            
            // Informações do banco
            const pragma = db.prepare("PRAGMA journal_mode").get();
            const pageSize = db.prepare("PRAGMA page_size").get();
            const pageCount = db.prepare("PRAGMA page_count").get();
            
            return {
                type: 'SQLite Database',
                format: 'SQLite',
                tables: tableInfo,
                metadata: {
                    tableCount: tables.length,
                    journalMode: pragma.journal_mode,
                    pageSize: pageSize.page_size,
                    pageCount: pageCount.page_count,
                    estimatedSize: pageSize.page_size * pageCount.page_count
                },
                capabilities: [
                    'Leitura completa de dados',
                    'Análise de estrutura',
                    'Consultas SQL',
                    'Exportação de dados'
                ]
            };
        } finally {
            db.close();
        }
    }

    getSampleData(db, tableName, limit = 5) {
        try {
            return db.prepare(`SELECT * FROM ${tableName} LIMIT ${limit}`).all();
        } catch (error) {
            return [];
        }
    }

    async analyzeExcelAsDatabase(filePath) {
        const workbook = XLSX.readFile(filePath);
        const tables = {};
        
        workbook.SheetNames.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            if (data.length > 1) {
                const headers = data[0];
                const rows = data.slice(1);
                
                // Detectar tipos de dados
                const columns = headers.map((header, index) => {
                    const values = rows.map(row => row[index]).filter(val => val !== undefined && val !== null);
                    const types = values.map(val => typeof val);
                    const mostCommonType = this.getMostCommonType(types);
                    
                    return {
                        name: header || `Column_${index + 1}`,
                        type: mostCommonType,
                        nullable: values.length < rows.length,
                        sampleValues: values.slice(0, 3)
                    };
                });
                
                tables[sheetName] = {
                    columns: columns,
                    rowCount: rows.length,
                    sampleData: rows.slice(0, 5).map(row => {
                        const obj = {};
                        headers.forEach((header, index) => {
                            obj[header || `Column_${index + 1}`] = row[index];
                        });
                        return obj;
                    })
                };
            }
        });
        
        return {
            type: 'Excel as Database',
            format: 'Excel',
            tables: tables,
            metadata: {
                sheetCount: workbook.SheetNames.length,
                totalRows: Object.values(tables).reduce((sum, table) => sum + table.rowCount, 0)
            },
            capabilities: [
                'Leitura de dados estruturados',
                'Análise de colunas',
                'Exportação para outros formatos',
                'Detecção automática de tipos'
            ]
        };
    }

    getMostCommonType(types) {
        const typeCount = {};
        types.forEach(type => {
            typeCount[type] = (typeCount[type] || 0) + 1;
        });
        
        return Object.keys(typeCount).reduce((a, b) => 
            typeCount[a] > typeCount[b] ? a : b
        );
    }

    async exportToJSON(dbPath, outputPath) {
        const analysis = await this.analyzeDatabase(dbPath);
        
        if (analysis.error) {
            throw new Error(analysis.error);
        }
        
        const exportData = {
            metadata: {
                source: dbPath,
                type: analysis.type,
                format: analysis.format,
                exportedAt: new Date().toISOString(),
                ...analysis.metadata
            },
            tables: analysis.tables
        };
        
        fs.writeFileSync(outputPath, JSON.stringify(exportData, null, 2));
        
        return {
            success: true,
            outputPath: outputPath,
            size: fs.statSync(outputPath).size
        };
    }

    async exportToCSV(dbPath, outputDir) {
        const analysis = await this.analyzeDatabase(dbPath);
        
        if (analysis.error) {
            throw new Error(analysis.error);
        }
        
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        
        const csvWriter = require('csv-writer');
        const results = [];
        
        for (const [tableName, tableData] of Object.entries(analysis.tables)) {
            const csvPath = path.join(outputDir, `${tableName}.csv`);
            
            if (tableData.sampleData && tableData.sampleData.length > 0) {
                const headers = Object.keys(tableData.sampleData[0]);
                
                const writer = csvWriter.createObjectCsvWriter({
                    path: csvPath,
                    header: headers.map(h => ({ id: h, title: h }))
                });
                
                await writer.writeRecords(tableData.sampleData);
                results.push({
                    table: tableName,
                    file: csvPath,
                    rows: tableData.sampleData.length
                });
            }
        }
        
        return results;
    }

    async generateDatabaseReport(dbPath) {
        const analysis = await this.analyzeDatabase(dbPath);
        
        const report = {
            database: dbPath,
            analysis: analysis,
            summary: {
                type: analysis.type,
                format: analysis.format,
                tableCount: Object.keys(analysis.tables || {}).length,
                totalRows: Object.values(analysis.tables || {}).reduce((sum, table) => 
                    sum + (table.rowCount || 0), 0
                ),
                capabilities: analysis.capabilities || []
            },
            recommendations: this.generateRecommendations(analysis)
        };
        
        return report;
    }

    generateRecommendations(analysis) {
        const recommendations = [];
        
        if (analysis.type === 'Microsoft Access Database') {
            recommendations.push('Instalar Microsoft Access para análise completa');
            recommendations.push('Considerar migração para SQLite ou PostgreSQL');
            recommendations.push('Usar ferramentas como MDB Tools para exportação');
        }
        
        if (analysis.type === 'SQLite Database') {
            recommendations.push('Banco de dados bem estruturado, pronto para consultas');
            recommendations.push('Considerar criar índices para melhor performance');
            recommendations.push('Fazer backup regular do arquivo .sqlite');
        }
        
        if (analysis.type === 'Excel as Database') {
            recommendations.push('Considerar migrar para banco de dados relacional');
            recommendations.push('Validar tipos de dados e consistência');
            recommendations.push('Criar chaves primárias para melhor integridade');
        }
        
        return recommendations;
    }
}

// CLI usage
if (require.main === module) {
    const analyzer = new DatabaseAnalyzer();
    const dbPath = process.argv[2];
    const action = process.argv[3] || 'analyze';
    
    if (!dbPath) {
        console.log('Uso: node database-analyzer.js <caminho_banco> [analyze|export-json|export-csv|report]');
        process.exit(1);
    }
    
    switch (action) {
        case 'analyze':
            analyzer.analyzeDatabase(dbPath).then(result => {
                console.log('\n📊 ANÁLISE DO BANCO DE DADOS');
                console.log('='.repeat(50));
                console.log(JSON.stringify(result, null, 2));
            }).catch(console.error);
            break;
            
        case 'export-json':
            const jsonPath = process.argv[4] || 'export.json';
            analyzer.exportToJSON(dbPath, jsonPath).then(result => {
                console.log('✅ Exportado para JSON:', result);
            }).catch(console.error);
            break;
            
        case 'export-csv':
            const csvDir = process.argv[4] || './csv_exports';
            analyzer.exportToCSV(dbPath, csvDir).then(results => {
                console.log('✅ Exportado para CSV:');
                results.forEach(r => console.log(`  ${r.table}: ${r.rows} linhas`));
            }).catch(console.error);
            break;
            
        case 'report':
            analyzer.generateDatabaseReport(dbPath).then(report => {
                console.log('\n📋 RELATÓRIO DO BANCO DE DADOS');
                console.log('='.repeat(50));
                console.log(JSON.stringify(report, null, 2));
            }).catch(console.error);
            break;
            
        default:
            console.log('Ação não reconhecida:', action);
    }
}

module.exports = DatabaseAnalyzer;
