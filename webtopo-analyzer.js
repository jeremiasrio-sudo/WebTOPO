const FileAnalyzer = require('./file-analyzer');
const fs = require('fs');
const path = require('path');

class WebTopoAnalyzer extends FileAnalyzer {
    constructor() {
        super();
        this.projectRoot = 'c:\\Users\\Jeremias\\Documents\\WebTOPO';
    }

    async analyzeProject() {
        console.log('🔍 Analisando projeto WebTOPO...\n');
        
        const frontend = await this.analyzeFrontend();
        const metricaTopo = await this.analyzeMetricaTopo();
        
        const analysis = {
            frontend: frontend,
            metricaTopo: metricaTopo,
            summary: {}
        };
        
        analysis.summary = this.generateSummary(analysis);
        
        return analysis;
    }

    async analyzeFrontend() {
        const frontendPath = path.join(this.projectRoot, 'frontend');
        
        return {
            path: frontendPath,
            packageJson: await this.analyzeFile(path.join(frontendPath, 'package.json')),
            app: await this.analyzeFile(path.join(frontendPath, 'src', 'App.jsx')),
            main: await this.analyzeFile(path.join(frontendPath, 'src', 'main.jsx')),
            styles: {
                app: await this.analyzeFile(path.join(frontendPath, 'src', 'App.css')),
                index: await this.analyzeFile(path.join(frontendPath, 'src', 'index.css'))
            },
            assets: await this.analyzeDirectory(path.join(frontendPath, 'src', 'assets'))
        };
    }

    async analyzeMetricaTopo() {
        const metricaPath = path.join(this.projectRoot, 'Métrica TOPO');
        
        return {
            path: metricaPath,
            executables: await this.findExecutables(metricaPath),
            databases: await this.findDatabases(metricaPath),
            configurations: await this.analyzeConfigurations(metricaPath),
            libraries: await this.findLibraries(metricaPath),
            examples: await this.analyzeExamples(metricaPath)
        };
    }

    async findExecutables(dirPath) {
        const executables = [];
        
        const scan = (currentPath) => {
            try {
                const items = fs.readdirSync(currentPath);
                
                for (const item of items) {
                    const itemPath = path.join(currentPath, item);
                    const stat = fs.statSync(itemPath);
                    
                    if (stat.isDirectory()) {
                        scan(itemPath);
                    } else if (item.endsWith('.exe')) {
                        executables.push({
                            name: item,
                            path: itemPath,
                            size: stat.size,
                            modified: stat.mtime
                        });
                    }
                }
            } catch (error) {
                // Ignorar erros de permissão
            }
        };
        
        scan(dirPath);
        return executables;
    }

    async findDatabases(dirPath) {
        const databases = [];
        
        const scan = (currentPath) => {
            try {
                const items = fs.readdirSync(currentPath);
                
                for (const item of items) {
                    const itemPath = path.join(currentPath, item);
                    const stat = fs.statSync(itemPath);
                    
                    if (stat.isDirectory()) {
                        scan(itemPath);
                    } else if (item.match(/\.(mdb|xls|xlsx|db|sqlite)$/i)) {
                        databases.push({
                            name: item,
                            path: itemPath,
                            size: stat.size,
                            type: path.extname(item).toLowerCase()
                        });
                    }
                }
            } catch (error) {
                // Ignorar erros de permissão
            }
        };
        
        scan(dirPath);
        return databases;
    }

    async analyzeConfigurations(dirPath) {
        const configs = [];
        
        const scan = async (currentPath) => {
            try {
                const items = fs.readdirSync(currentPath);
                
                for (const item of items) {
                    const itemPath = path.join(currentPath, item);
                    const stat = fs.statSync(itemPath);
                    
                    if (stat.isDirectory()) {
                        await scan(itemPath);
                    } else if (item.match(/\.(ini|conf|config|txt|dat)$/i)) {
                        const analysis = await this.analyzeFile(itemPath);
                        configs.push({
                            name: item,
                            path: itemPath,
                            size: stat.size,
                            analysis: analysis
                        });
                    }
                }
            } catch (error) {
                // Ignorar erros de permissão
            }
        };
        
        await scan(dirPath);
        return configs;
    }

    async findLibraries(dirPath) {
        const libraries = [];
        
        const scan = (currentPath) => {
            try {
                const items = fs.readdirSync(currentPath);
                
                for (const item of items) {
                    const itemPath = path.join(currentPath, item);
                    const stat = fs.statSync(itemPath);
                    
                    if (stat.isDirectory()) {
                        scan(itemPath);
                    } else if (item.match(/\.(dll|ocx|so)$/i)) {
                        libraries.push({
                            name: item,
                            path: itemPath,
                            size: stat.size
                        });
                    }
                }
            } catch (error) {
                // Ignorar erros de permissão
            }
        };
        
        scan(dirPath);
        return libraries;
    }

    async analyzeExamples(basePath) {
        const examples = {};
        
        const exampleDirs = ['Exemplo Stop and Go, Estático e RTK', 'Exemplos de coletores', 'Exemplos de desenhos', 'Exemplos de planilhas'];
        
        for (const dirName of exampleDirs) {
            const dirPath = path.join(basePath, dirName);
            if (fs.existsSync(dirPath)) {
                examples[dirName] = await this.analyzeDirectory(dirPath, 20);
            }
        }
        
        return examples;
    }

    generateSummary(analysis) {
        return {
            project: 'WebTOPO',
            components: {
                frontend: {
                    type: 'React + Vite',
                    files: Object.keys(analysis.frontend).length,
                    status: 'Template padrão'
                },
                metricaTopo: {
                    type: 'Aplicação Desktop Windows',
                    executables: analysis.metricaTopo.executables.length,
                    databases: analysis.metricaTopo.databases.length,
                    libraries: analysis.metricaTopo.libraries.length,
                    configurations: analysis.metricaTopo.configurations.length
                }
            },
            capabilities: {
                cad: analysis.metricaTopo.libraries.some(lib => lib.name.includes('CAD') || lib.name.includes('dwg')),
                gis: analysis.metricaTopo.libraries.some(lib => lib.name.includes('Garmin') || lib.name.includes('GPS')),
                imaging: analysis.metricaTopo.libraries.some(lib => lib.name.includes('Image') || lib.name.includes('FreeImage')),
                database: analysis.metricaTopo.databases.length > 0
            }
        };
    }

    async generateReport() {
        const analysis = await this.analyzeProject();
        
        console.log('📊 RELATÓRIO DE ANÁLISE - WebTOPO');
        console.log('='.repeat(60));
        
        console.log('\n🎯 RESUMO DO PROJETO:');
        console.log(`- Frontend: ${analysis.summary.components.frontend.type}`);
        console.log(`- Desktop: ${analysis.summary.components.metricaTopo.type}`);
        console.log(`- Executáveis: ${analysis.summary.components.metricaTopo.executables}`);
        console.log(`- Bancos de dados: ${analysis.summary.components.metricaTopo.databases}`);
        console.log(`- Bibliotecas: ${analysis.summary.components.metricaTopo.libraries}`);
        
        console.log('\n🚀 CAPABILIDADES DETECTADAS:');
        Object.entries(analysis.summary.capabilities).forEach(([cap, has]) => {
            console.log(`- ${cap.toUpperCase()}: ${has ? '✅' : '❌'}`);
        });
        
        console.log('\n📱 FRONTEND:');
        console.log(`- Framework: React ${analysis.frontend.packageJson?.preview?.dependencies?.react || 'N/A'}`);
        console.log(`- Build tool: Vite ${analysis.frontend.packageJson?.preview?.devDependencies?.vite || 'N/A'}`);
        console.log(`- Arquivos principais: ${Object.keys(analysis.frontend).length}`);
        
        console.log('\n⚙️  EXECUTÁVEIS PRINCIPAIS:');
        analysis.metricaTopo.executables.slice(0, 5).forEach(exe => {
            console.log(`- ${exe.name} (${(exe.size / 1024 / 1024).toFixed(1)} MB)`);
        });
        
        console.log('\n💾 BANCOS DE DADOS:');
        analysis.metricaTopo.databases.slice(0, 5).forEach(db => {
            console.log(`- ${db.name} (${db.type}, ${(db.size / 1024).toFixed(1)} KB)`);
        });
        
        console.log('\n📚 BIBLIOTECAS IMPORTANTES:');
        const importantLibs = analysis.metricaTopo.libraries.filter(lib => 
            lib.name.includes('CAD') || lib.name.includes('dwg') || 
            lib.name.includes('Image') || lib.name.includes('GPS')
        );
        importantLibs.slice(0, 10).forEach(lib => {
            console.log(`- ${lib.name} (${(lib.size / 1024 / 1024).toFixed(1)} MB)`);
        });
        
        return analysis;
    }
}

// CLI usage
if (require.main === module) {
    const analyzer = new WebTopoAnalyzer();
    analyzer.generateReport().then(() => {
        console.log('\n✅ Análise concluída!');
    }).catch(error => {
        console.error('❌ Erro na análise:', error.message);
    });
}

module.exports = WebTopoAnalyzer;
