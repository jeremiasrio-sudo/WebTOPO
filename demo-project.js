#!/usr/bin/env node

/**
 * Script de Demonstração do Sistema Métrica TOPO
 * Cria um projeto completo e importa dados de exemplo
 */

const fs = require('fs');
const path = require('path');

class DemoProject {
    constructor() {
        this.apiBase = 'http://localhost:3000/api';
        this.projectId = null;
    }

    async run() {
        console.log('🚀 Iniciando Demonstração do Sistema Métrica TOPO');
        console.log('='.repeat(60));

        try {
            // Verificar se o servidor está online
            await this.checkServer();

            // Criar projeto de exemplo
            await this.createProject();

            // Importar dados de campo (SIGMAS)
            await this.importFieldData();

            // Importar desenho CAD (DXF)
            await this.importCAD();

            // Gerar relatório
            await this.generateReport();

            // Demonstrar exportações
            await this.demonstrateExports();

            console.log('\n🎉 Demonstração concluída com sucesso!');
            console.log(`📊 Projeto criado: ID ${this.projectId}`);
            console.log('🌐 Acesse: http://localhost:3000');

        } catch (error) {
            console.error('❌ Erro na demonstração:', error.message);
            process.exit(1);
        }
    }

    async checkServer() {
        console.log('🔍 Verificando servidor...');
        
        try {
            const response = await fetch(`${this.apiBase}/status`);
            const status = await response.json();
            
            if (status.status === 'online') {
                console.log('✅ Servidor online');
                console.log(`📊 Database: ${status.database.projects} projetos, ${status.database.points} pontos`);
            } else {
                throw new Error('Servidor offline');
            }
        } catch (error) {
            throw new Error('Servidor não está online. Inicie com: node start-metrica-topo.js web');
        }
    }

    async createProject() {
        console.log('\n📁 Criando projeto de exemplo...');
        
        const projectData = {
            name: 'Projeto Demonstração - Levantamento Topográfico',
            description: 'Projeto exemplo criado automaticamente para demonstrar as funcionalidades do Sistema Métrica TOPO Web. Incluii dados de campo, desenho CAD e relatórios completos.',
            settings: {
                coordinateSystem: 'UTM SIRGAS 2000 Zone 22S',
                datum: 'SIRGAS2000',
                zone: 22,
                hemisphere: 'S'
            }
        };

        const response = await fetch(`${this.apiBase}/projects`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(projectData)
        });

        const result = await response.json();
        
        if (result.success) {
            this.projectId = result.projectId;
            console.log(`✅ Projeto criado: ID ${this.projectId}`);
        } else {
            throw new Error(result.error || 'Erro ao criar projeto');
        }
    }

    async importFieldData() {
        console.log('\n📊 Importando dados de campo (formato SIGMAS)...');
        
        const sigmasFile = path.join(__dirname, 'examples', 'projeto_exemplo_sigmas.txt');
        
        if (!fs.existsSync(sigmasFile)) {
            throw new Error('Arquivo SIGMAS de exemplo não encontrado');
        }

        // Ler arquivo SIGMAS
        const sigmasContent = fs.readFileSync(sigmasFile, 'utf8');
        const lines = sigmasContent.split('\n').filter(line => line.trim());
        
        // Parsear dados SIGMAS
        const headers = lines[0].split('\t').map(h => h.trim());
        const data = [];
        
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split('\t').map(v => v.trim());
            if (values.length === headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index];
                });
                data.push(row);
            }
        }

        // Enviar dados para processamento
        const response = await fetch(`${this.apiBase}/process/field-data`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                projectId: this.projectId,
                data: data,
                dataType: 'sigmas'
            })
        });

        const result = await response.json();
        
        if (result.success) {
            console.log(`✅ Dados importados: ${result.processed} pontos processados`);
            if (result.errors.length > 0) {
                console.log(`⚠️  Avisos: ${result.errors.length}`);
            }
        } else {
            throw new Error(result.error || 'Erro ao importar dados');
        }
    }

    async importCAD() {
        console.log('\n📐 Importando desenho CAD (DXF)...');
        
        const dxfFile = path.join(__dirname, 'examples', 'projeto_exemplo.dxf');
        
        if (!fs.existsSync(dxfFile)) {
            throw new Error('Arquivo DXF de exemplo não encontrado');
        }

        // Processar arquivo DXF
        const response = await fetch(`${this.apiBase}/process/cad`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                projectId: this.projectId,
                filePath: dxfFile
            })
        });

        const result = await response.json();
        
        if (result.success) {
            console.log(`✅ Desenho importado: ${result.drawing.name}`);
            console.log(`📊 Entidades: ${result.drawing.statistics?.total || 0}`);
            console.log(`🎨 Camadas: ${Object.keys(result.drawing.layer || {}).length}`);
        } else {
            throw new Error(result.error || 'Erro ao importar desenho');
        }
    }

    async generateReport() {
        console.log('\n📋 Gerando relatório do projeto...');
        
        try {
            const response = await fetch(`${this.apiBase}/reports/${this.projectId}`);
            const result = await response.json();
            
            if (result.success) {
                const report = result.report;
                console.log('✅ Relatório gerado com sucesso');
                console.log(`📊 Pontos: ${report.statistics.points.total}`);
                console.log(`📐 Desenhos: ${report.statistics.drawings.total}`);
                console.log(`📏 Medições: ${report.statistics.measurements.total}`);
                console.log(`🎯 Qualidade geral: ${report.dataQuality.overall}`);
                
                if (report.recommendations.length > 0) {
                    console.log('💡 Recomendações:');
                    report.recommendations.slice(0, 3).forEach(rec => {
                        console.log(`   • ${rec}`);
                    });
                }
            } else {
                console.log('⚠️  Não foi possível gerar relatório detalhado');
            }
        } catch (error) {
            console.log('⚠️  Erro ao gerar relatório:', error.message);
        }
    }

    async demonstrateExports() {
        console.log('\n📤 Demonstrando exportações...');
        
        const formats = ['json', 'csv', 'dxf', 'kml'];
        const exportedFiles = [];
        
        for (const format of formats) {
            try {
                console.log(`📄 Exportando ${format.toUpperCase()}...`);
                
                // Simular exportação (na interface web, isso faria download)
                const response = await fetch(`${this.apiBase}/export/${this.projectId}/${format}`);
                
                if (response.ok) {
                    exportedFiles.push(format);
                    console.log(`✅ ${format.toUpperCase()} exportado com sucesso`);
                } else {
                    console.log(`⚠️  Erro ao exportar ${format.toUpperCase()}`);
                }
            } catch (error) {
                console.log(`⚠️  Erro ao exportar ${format.toUpperCase()}:`, error.message);
            }
        }
        
        console.log(`📊 Exportações concluídas: ${exportedFiles.length}/${formats.length} formatos`);
    }

    async showProjectDetails() {
        console.log('\n📋 Detalhes do Projeto:');
        
        try {
            const response = await fetch(`${this.apiBase}/projects/${this.projectId}`);
            const projectData = await response.json();
            
            console.log(`📁 Nome: ${projectData.project.name}`);
            console.log(`📝 Descrição: ${projectData.project.description}`);
            console.log(`📅 Criado: ${new Date(projectData.project.created_at).toLocaleString()}`);
            console.log(`📊 Pontos: ${projectData.points.length}`);
            console.log(`📐 Desenhos: ${projectData.drawings.length}`);
            console.log(`📏 Medições: ${projectData.measurements.length}`);
            
            if (projectData.points.length > 0) {
                console.log('\n📍 Primeiros pontos:');
                projectData.points.slice(0, 5).forEach(point => {
                    console.log(`   ${point.name}: N=${point.north?.toFixed(3)}, E=${point.east?.toFixed(3)}, Z=${point.elevation?.toFixed(3)}`);
                });
            }
        } catch (error) {
            console.log('⚠️  Erro ao obter detalhes:', error.message);
        }
    }
}

// Executar demonstração
if (require.main === module) {
    const demo = new DemoProject();
    demo.run().catch(error => {
        console.error('❌ Erro fatal:', error.message);
        process.exit(1);
    });
}

module.exports = DemoProject;
