#!/usr/bin/env node

/**
 * Demonstração das Funcionalidades Avançadas - Métrica TOPO Web 3.0.0
 * Biblioteca de Símbolos ABNT e Gerador de Documentos Legais
 */

class AdvancedFeaturesDemo {
    constructor() {
        this.apiBase = 'http://localhost:3000/api';
        this.projectId = null;
    }

    async run() {
        console.log('🚀 Demonstração Funcionalidades Avançadas - Métrica TOPO Web 3.0.0');
        console.log('='.repeat(70));

        try {
            // Verificar servidor
            await this.checkServer();

            // Criar projeto para demonstração
            await this.createDemoProject();

            // Demonstração da Biblioteca de Símbolos
            await this.demonstrateSymbolLibrary();

            // Demonstração do Gerador de Documentos
            await this.demonstrateDocumentGenerator();

            // Gerar memorial descritivo
            await this.generateMemorialDemo();

            // Gerar anuência
            await this.generateAnuenciaDemo();

            // Gerar relatório técnico
            await this.generateRelatorioDemo();

            console.log('\n🎉 Demonstração concluída com sucesso!');
            console.log('🌐 Acesse as novas funcionalidades em: http://localhost:3000');

        } catch (error) {
            console.error('❌ Erro na demonstração:', error.message);
            process.exit(1);
        }
    }

    async checkServer() {
        console.log('🔍 Verificando servidor...');
        
        const response = await fetch(`${this.apiBase}/status`);
        const status = await response.json();
        
        if (status.status === 'online') {
            console.log('✅ Servidor online');
        } else {
            throw new Error('Servidor offline');
        }
    }

    async createDemoProject() {
        console.log('\n📁 Criando projeto para demonstração...');
        
        const projectData = {
            name: 'Demo Funcionalidades Avançadas',
            description: 'Projeto demonstração com símbolos ABNT e documentos legais',
            municipio: 'Belém',
            estado: 'PA',
            comarca: 'Belém',
            cartorio: '1º Cartório de Registro de Imóveis',
            matricula: '12345',
            datum: 'SIRGAS2000',
            fuso: '22',
            hemisferio: 'S',
            confrontante_norte: 'João da Silva',
            confrontante_sul: 'Maria Santos',
            confrontante_leste: 'Pedro Oliveira',
            confrontante_oeste: 'Ana Costa'
        };

        const response = await fetch(`${this.apiBase}/projects`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData)
        });

        const result = await response.json();
        
        if (result.success) {
            this.projectId = result.projectId;
            console.log(`✅ Projeto criado: ID ${this.projectId}`);
        } else {
            throw new Error(result.error);
        }
    }

    async demonstrateSymbolLibrary() {
        console.log('\n🎨 Demonstrando Biblioteca de Símbolos ABNT...');
        
        // Obter todas as categorias de símbolos
        const categoriesResponse = await fetch(`${this.apiBase}/symbols/categories`);
        const categories = await categoriesResponse.json();
        
        console.log(`📊 Categorias disponíveis: ${categories.total}`);
        categories.categories.forEach(cat => {
            console.log(`   • ${cat.name}: ${cat.symbols.length} símbolos`);
        });

        // Obter símbolos de referência geodésica
        const geodesicResponse = await fetch(`${this.apiBase}/symbols/category/referencia_geodesica`);
        const geodesicSymbols = await geodesicResponse.json();
        
        console.log('\n📍 Símbolos de Referência Geodésica:');
        geodesicSymbols.symbols.forEach(symbol => {
            console.log(`   • ${symbol.name}: ${symbol.description}`);
        });

        // Obter símbolos de vértices topográficos
        const topographicResponse = await fetch(`${this.apiBase}/symbols/category/vertices_topograficos`);
        const topographicSymbols = await topographicResponse.json();
        
        console.log('\n📐 Símbolos de Vértices Topográficos:');
        topographicSymbols.symbols.forEach(symbol => {
            console.log(`   • ${symbol.name}: ${symbol.description}`);
        });

        // Obter símbolos de infraestrutura
        const infraResponse = await fetch(`${this.apiBase}/symbols/category/infraestrutura_urbana`);
        const infraSymbols = await infraResponse.json();
        
        console.log('\n🏗️ Símbolos de Infraestrutura Urbana:');
        infraSymbols.symbols.slice(0, 5).forEach(symbol => {
            console.log(`   • ${symbol.name}: ${symbol.description}`);
        });
        if (infraSymbols.symbols.length > 5) {
            console.log(`   ... e mais ${infraSymbols.symbols.length - 5} símbolos`);
        }
    }

    async demonstrateDocumentGenerator() {
        console.log('\n📋 Demonstrando Gerador de Documentos Legais...');
        
        // Obter templates de memoriais
        const memorialResponse = await fetch(`${this.apiBase}/templates/memorial`);
        const memorialTemplates = await memorialResponse.json();
        
        console.log(`📄 Templates de Memorial Descritivo: ${memorialTemplates.total}`);
        memorialTemplates.templates.forEach(template => {
            console.log(`   • ${template.name}: ${template.description}`);
        });

        // Obter templates de anuências
        const anuenciaResponse = await fetch(`${this.apiBase}/templates/anuencia`);
        const anuenciaTemplates = await anuenciaResponse.json();
        
        console.log(`\n📝 Templates de Anuência: ${anuenciaTemplates.total}`);
        anuenciaTemplates.templates.slice(0, 5).forEach(template => {
            console.log(`   • ${template.name}: ${template.description}`);
        });
        if (anuenciaTemplates.templates.length > 5) {
            console.log(`   ... e mais ${anuenciaTemplates.templates.length - 5} templates`);
        }

        // Obter templates de relatórios
        const relatorioResponse = await fetch(`${this.apiBase}/templates/relatorio`);
        const relatorioTemplates = await relatorioResponse.json();
        
        console.log(`\n📊 Templates de Relatório: ${relatorioTemplates.total}`);
        relatorioTemplates.templates.forEach(template => {
            console.log(`   • ${template.name}: ${template.description}`);
        });
    }

    async generateMemorialDemo() {
        console.log('\n📄 Gerando Memorial Descritivo...');
        
        const memorialData = {
            responsavel: 'Eng. João Silva',
            crea: 'PA-12345',
            proprietario: 'Maria Santos',
            area_area: '1250.75',
            perimetro: '150.25'
        };

        const response = await fetch(`${this.apiBase}/documents/memorial`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: this.projectId,
                templateId: 'memorial_incra_3ed',
                data: memorialData
            })
        });

        const result = await response.json();
        
        if (result.success) {
            console.log('✅ Memorial descritivo gerado com sucesso');
            console.log(`📋 Template: ${result.template}`);
            console.log(`📊 Estrutura: ${Object.keys(result.document).length} seções`);
            
            // Mostrar estrutura do documento
            console.log('\n📋 Estrutura do Memorial:');
            console.log(`   • Cabeçalho: ${result.document.header.title}`);
            result.document.sections.forEach((section, index) => {
                console.log(`   • Seção ${index + 1}: ${section.title}`);
            });
            console.log(`   • Rodapé: ${result.document.footer.signatures.length} assinaturas`);
        } else {
            console.log('⚠️ Erro ao gerar memorial:', result.error);
        }
    }

    async generateAnuenciaDemo() {
        console.log('\n📝 Gerando Anuência de Confrontante...');
        
        const confrontanteData = {
            id: '1',
            declarante: 'João da Silva',
            cpf_cnpj: '123.456.789-00',
            endereco: 'Rua das Flores, 123 - Belém/PA',
            imovel: 'Lote 01, Quadra A'
        };

        const response = await fetch(`${this.apiBase}/documents/anuencia`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: this.projectId,
                templateId: 'anuencia_incra_3ed',
                confrontanteData,
                data: {
                    testemunha1: 'Carlos Alberto',
                    testemunha2: 'Roberto Lima'
                }
            })
        });

        const result = await response.json();
        
        if (result.success) {
            console.log('✅ Anuência gerada com sucesso');
            console.log(`📝 Template: ${result.template}`);
            console.log(`📊 Estrutura: ${Object.keys(result.document).length} seções`);
            
            // Mostrar estrutura do documento
            console.log('\n📝 Estrutura da Anuência:');
            console.log(`   • Cabeçalho: ${result.document.header.title}`);
            result.document.sections.forEach((section, index) => {
                console.log(`   • Seção ${index + 1}: ${section.title}`);
            });
            console.log(`   • Rodapé: ${result.document.footer.signatures.length} assinaturas`);
        } else {
            console.log('⚠️ Erro ao gerar anuência:', result.error);
        }
    }

    async generateRelatorioDemo() {
        console.log('\n📊 Gerando Relatório Técnico...');
        
        const relatorioData = {
            responsavel: 'Eng. João Silva',
            crea: 'PA-12345',
            aprovador: 'Dr. Pedro Oliveira',
            resumo_executivo: 'Levantamento topográfico completo do imóvel com 5 vértices, utilizando estação total com precisão de ±5mm.',
            metodologia: 'Levantamento topográfico convencional com estação total, processamento em sistema UTM SIRGAS2000.'
        };

        const response = await fetch(`${this.apiBase}/documents/relatorio`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: this.projectId,
                templateId: 'relatorio_analitico_pa1',
                data: relatorioData
            })
        });

        const result = await response.json();
        
        if (result.success) {
            console.log('✅ Relatório técnico gerado com sucesso');
            console.log(`📊 Template: ${result.template}`);
            console.log(`📈 Estrutura: ${Object.keys(result.document).length} seções`);
            
            // Mostrar estrutura do documento
            console.log('\n📊 Estrutura do Relatório:');
            console.log(`   • Cabeçalho: ${result.document.header.title}`);
            result.document.sections.forEach((section, index) => {
                console.log(`   • Seção ${index + 1}: ${section.title}`);
            });
            console.log(`   • Rodapé: ${result.document.footer.signatures.length} assinaturas`);
        } else {
            console.log('⚠️ Erro ao gerar relatório:', result.error);
        }
    }
}

// Executar demonstração
if (require.main === module) {
    const demo = new AdvancedFeaturesDemo();
    demo.run();
}

module.exports = AdvancedFeaturesDemo;
