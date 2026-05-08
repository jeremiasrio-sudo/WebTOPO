#!/usr/bin/env node

/**
 * Sistema Completo Métrica TOPO - Versão Web
 * Script de inicialização principal
 * 
 * Baseado no sistema original Métrica TOPO para Windows
 * Versão 2.0.0 - Web Application
 */

const MetricaTopoSystem = require('./metrica-topo-system');
const FileAnalyzer = require('./file-analyzer');

// Importar módulos especializados
const FieldDataProcessor = require('./modules/FieldDataProcessor');
const CADProcessor = require('./modules/CADProcessor');
const GISProcessor = require('./modules/GISProcessor');
const DataExporter = require('./modules/DataExporter');
const ReportGenerator = require('./modules/ReportGenerator');

console.log('='.repeat(60));
console.log('🚀 SISTEMA MÉTRICA TOPO - VERSÃO WEB 2.0.0');
console.log('='.repeat(60));
console.log('📊 Baseado no sistema original Métrica TOPO para Windows');
console.log('🌐 Interface web completa com funcionalidades CAD/GIS');
console.log('💾 Suporte a múltiplos formatos de dados');
console.log('='.repeat(60));

// Verificar argumentos de linha de comando
const args = process.argv.slice(2);
const command = args[0] || 'web';
const port = args[1] || process.env.METRICA_PORT || 3000;

async function main() {
    try {
        switch (command.toLowerCase()) {
            case 'web':
            case 'start':
                await startWebServer(port);
                break;
            case 'analyze':
                await analyzeFile(args[1]);
                break;
            case 'test':
                await runTests();
                break;
            case 'help':
            case '--help':
            case '-h':
                showHelp();
                break;
            default:
                console.error(`❌ Comando não reconhecido: ${command}`);
                showHelp();
                process.exit(1);
        }
    } catch (error) {
        console.error('❌ Erro fatal:', error.message);
        process.exit(1);
    }
}

async function startWebServer(port) {
    console.log(`🔧 Iniciando servidor web na porta ${port}...`);
    
    // Criar e iniciar o sistema
    const sistema = new MetricaTopoSystem();
    sistema.port = port;
    
    // Adicionar rotas adicionais para os módulos especializados
    setupAdvancedRoutes(sistema);
    
    sistema.start();
    
    // Manter o processo rodando
    process.on('SIGINT', () => {
        console.log('\n🛑 Desligando servidor...');
        if (sistema.db) {
            sistema.db.close();
        }
        process.exit(0);
    });
}

function setupAdvancedRoutes(sistema) {
    const { app, db } = sistema;
    
    // Rotas avançadas para processamento de dados
    app.post('/api/process/field-data/sigmas', async (req, res) => {
        try {
            const { projectId, data } = req.body;
            const processor = new FieldDataProcessor(db);
            const result = await processor.processSigmasFormat(projectId, data);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    app.post('/api/process/cad/dxf', async (req, res) => {
        try {
            const { projectId, filePath } = req.body;
            const processor = new CADProcessor();
            const result = await processor.processDXF(filePath, { projectId });
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    app.post('/api/process/gis/shapefile', async (req, res) => {
        try {
            const { projectId, filePath } = req.body;
            const processor = new GISProcessor();
            const result = await processor.processShapefile(filePath, { projectId });
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Rotas para exportação avançada
    app.post('/api/export/batch', async (req, res) => {
        try {
            const { projectIds, formats } = req.body;
            const exporter = new DataExporter();
            const result = await exporter.exportBatch(projectIds, formats, db);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    app.get('/api/exports/list', (req, res) => {
        try {
            const exporter = new DataExporter();
            const files = exporter.listExports();
            res.json(files);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    app.delete('/api/exports/clean/:days', (req, res) => {
        try {
            const days = parseInt(req.params.days) || 30;
            const exporter = new DataExporter();
            const deleted = exporter.cleanOldExports(days);
            res.json({ deleted });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Rotas para relatórios avançados
    app.post('/api/reports/:projectId/:format', async (req, res) => {
        try {
            const { projectId, format } = req.params;
            const generator = new ReportGenerator();
            const result = await generator.generateProjectReport(projectId, db, format);
            
            if (format === 'pdf' || format === 'excel') {
                res.download(result.path, result.filename);
            } else {
                res.json(result);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Rota para análise de arquivos individual
    app.post('/api/analyze/file', async (req, res) => {
        try {
            const { filePath } = req.body;
            const analyzer = new FileAnalyzer();
            const result = await analyzer.analyzeFile(filePath);
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // Rota para estatísticas detalhadas
    app.get('/api/stats/detailed/:projectId', async (req, res) => {
        try {
            const { projectId } = req.params;
            const generator = new ReportGenerator();
            const projectData = await generator.getProjectData(projectId, db);
            const statistics = generator.calculateProjectStatistics(
                projectData.points, 
                projectData.measurements, 
                projectData.drawings
            );
            res.json(statistics);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
}

async function analyzeFile(filePath) {
    if (!filePath) {
        console.error('❌ Caminho do arquivo não especificado');
        console.log('Uso: node start-metrica-topo.js analyze <caminho_do_arquivo>');
        process.exit(1);
    }
    
    console.log(`📁 Analisando arquivo: ${filePath}`);
    
    try {
        const analyzer = new FileAnalyzer();
        const result = await analyzer.analyzeFile(filePath);
        
        console.log('\n📊 Resultado da Análise:');
        console.log('='.repeat(40));
        console.log(JSON.stringify(result, null, 2));
        console.log('='.repeat(40));
        console.log('✅ Análise concluída com sucesso!');
    } catch (error) {
        console.error('❌ Erro na análise:', error.message);
        process.exit(1);
    }
}

async function runTests() {
    console.log('🧪 Executando testes do sistema...');
    
    try {
        // Testar conexão com banco de dados
        console.log('📊 Testando banco de dados...');
        const sistema = new MetricaTopoSystem();
        
        // Testar banco de dados diretamente
        sistema.db.prepare('SELECT 1').get();
        console.log('✅ Banco de dados OK');
        
        // Testar processadores
        console.log('🔧 Testando processadores...');
        const fieldProcessor = new FieldDataProcessor(sistema.db);
        const cadProcessor = new CADProcessor();
        const gisProcessor = new GISProcessor();
        console.log('✅ Processadores OK');
        
        // Testar exportadores
        console.log('📤 Testando exportadores...');
        const exporter = new DataExporter();
        const reportGenerator = new ReportGenerator();
        console.log('✅ Exportadores OK');
        
        // Fechar conexões
        if (sistema.db) {
            sistema.db.close();
        }
        
        console.log('\n🎉 Todos os testes passaram com sucesso!');
        console.log('Sistema pronto para uso.');
        
    } catch (error) {
        console.error('❌ Falha nos testes:', error.message);
        process.exit(1);
    }
}

function showHelp() {
    console.log(`
🚀 SISTEMA MÉTRICA TOPO - AJUDA

Uso: node start-metrica-topo.js [comando] [opções]

Comandos disponíveis:

  web [porta]           Inicia servidor web (padrão: porta 3000)
  start [porta]        Igual a 'web'
  analyze <arquivo>     Analisa um arquivo específico
  test                  Executa testes do sistema
  help                  Mostra esta ajuda

Exemplos:

  node start-metrica-topo.js web 3001
  node start-metrica-topo.js analyze "dados.xlsx"
  node start-metrica-topo.js test

Funcionalidades:

  ✅ CAD (Desenhos técnicos)     - DXF, DWG, SVG
  ✅ GIS (Geoprocessamento)     - Shapefile, GeoJSON, KML
  ✅ Dados de Campo             - Excel, CSV, TXT, GSI, SDR
  ✅ Banco de Dados             - SQLite com múltiplas tabelas
  ✅ Relatórios                 - PDF, Excel, HTML, JSON
  ✅ Exportação                   - Múltiplos formatos

Variáveis de Ambiente:

  METRICA_PORT           Porta do servidor web (padrão: 3000)
  NODE_ENV               Ambiente (development/production)

Endpoints da API:

  GET  /api/status              Status do sistema
  GET  /api/projects            Listar projetos
  POST /api/projects            Criar projeto
  GET  /api/projects/:id        Detalhes do projeto
  PUT  /api/projects/:id        Atualizar projeto
  DELETE /api/projects/:id      Excluir projeto
  POST /api/upload              Upload de arquivos
  POST /api/process/field-data  Processar dados de campo
  POST /api/process/cad         Processar arquivos CAD
  POST /api/process/gis         Processar dados GIS
  GET  /api/export/:id/:format    Exportar projeto
  GET  /api/reports/:id         Gerar relatório

Para mais informações, consulte a documentação em:
  📖 README-FERRAMENTAS.md
  📖 WEBTOPO-TOOLS-README.md

Desenvolvido baseado no sistema original Métrica TOPO.
Versão 2.0.0 - Web Application
`);
}

// Tratamento de erros não capturados
process.on('uncaughtException', (error) => {
    console.error('❌ Erro não capturado:', error.message);
    console.error(error.stack);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Promise rejeitada:', reason);
    process.exit(1);
});

// Iniciar aplicação
if (require.main === module) {
    main();
}

module.exports = {
    MetricaTopoSystem,
    FieldDataProcessor,
    CADProcessor,
    GISProcessor,
    DataExporter,
    ReportGenerator
};
