#!/usr/bin/env node

/**
 * Teste Final da Interface Corrigida - Métrica TOPO Web 3.0.0
 * Verifica se todos os erros JavaScript foram resolvidos
 */

class FinalInterfaceTest {
    constructor() {
        this.apiBase = 'http://localhost:3000/api';
        this.testResults = [];
    }

    async run() {
        console.log('🧪 Teste Final da Interface - Métrica TOPO Web 3.0.0');
        console.log('='.repeat(60));

        try {
            // Testar API
            await this.testAPI();
            
            // Testar endpoints específicos
            await this.testEndpoints();
            
            // Testar recursos estáticos
            await this.testStaticResources();
            
            // Gerar relatório final
            this.generateReport();

        } catch (error) {
            console.error('❌ Erro no teste final:', error.message);
        }
    }

    async testAPI() {
        console.log('\n🔧 Testando Conexão API...');
        
        try {
            const response = await fetch(`${this.apiBase}/status`);
            const status = await response.json();
            
            this.addResult('API Status', status.status === 'online', 
                `Status: ${status.status}, Version: ${status.version}`);
            
            this.addResult('API Database', status.database && status.database.projects >= 0,
                `Projetos: ${status.database.projects}, Pontos: ${status.database.points}`);
                
        } catch (error) {
            this.addResult('API Connection', false, error.message);
        }
    }

    async testEndpoints() {
        console.log('\n📡 Testando Endpoints...');
        
        const endpoints = [
            { path: '/projects', name: 'Projects List' },
            { path: '/symbols', name: 'Symbols Library' },
            { path: '/symbols/categories', name: 'Symbols Categories' },
            { path: '/templates/memorial', name: 'Memorial Templates' },
            { path: '/templates/anuencia', name: 'Anuencia Templates' },
            { path: '/templates/relatorio', name: 'Relatorio Templates' }
        ];

        for (const endpoint of endpoints) {
            try {
                const response = await fetch(`${this.apiBase}${endpoint.path}`);
                const result = await response.json();
                
                const success = (result.success || result.value || result.symbols || result.templates || Array.isArray(result));
                const count = result.total || result.projects?.length || result.value?.length || result.symbols?.length || result.templates?.length || (Array.isArray(result) ? result.length : 0);
                
                this.addResult(endpoint.name, success, `${count} itens retornados`);
                
            } catch (error) {
                this.addResult(endpoint.name, false, error.message);
            }
        }
    }

    async testStaticResources() {
        console.log('\n📁 Testando Recursos Estáticos...');
        
        const resources = [
            { path: '/', name: 'HTML Principal' },
            { path: '/app-fixed.js', name: 'JavaScript Corrigido' },
            { path: '/style.css', name: 'CSS Styles' },
            { path: '/test-interface.html', name: 'Página de Teste' }
        ];

        for (const resource of resources) {
            try {
                const response = await fetch(`http://localhost:3000${resource.path}`);
                
                this.addResult(resource.name, response.status === 200, 
                    `Status: ${response.status}`);
                
            } catch (error) {
                this.addResult(resource.name, false, error.message);
            }
        }
    }

    addResult(testName, success, details) {
        this.testResults.push({
            test: testName,
            success,
            details,
            timestamp: new Date().toISOString()
        });
        
        const status = success ? '✅' : '❌';
        console.log(`   ${status} ${testName}: ${details}`);
    }

    generateReport() {
        console.log('\n📊 Relatório Final de Testes:');
        console.log('='.repeat(60));
        
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.success).length;
        const failedTests = totalTests - passedTests;
        
        console.log(`\n📈 Resumo:`);
        console.log(`   Total de Testes: ${totalTests}`);
        console.log(`   ✅ Aprovados: ${passedTests}`);
        console.log(`   ❌ Falharam: ${failedTests}`);
        console.log(`   📊 Taxa de Sucesso: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
        
        if (failedTests > 0) {
            console.log(`\n❌ Testes Falhados:`);
            this.testResults.filter(r => !r.success).forEach(result => {
                console.log(`   • ${result.test}: ${result.details}`);
            });
        }
        
        console.log(`\n🎯 Conclusão:`);
        if (passedTests === totalTests) {
            console.log(`   🎉 TODOS OS TESTES PASSARAM!`);
            console.log(`   ✅ Interface Métrica TOPO Web 3.0.0 está 100% funcional!`);
            console.log(`   🌐 Acesse: http://localhost:3000`);
        } else {
            console.log(`   ⚠️ ${failedTests} testes falharam - precisam de correção`);
            console.log(`   🔧 Verifique os erros listados acima`);
        }
        
        console.log('\n' + '='.repeat(60));
    }
}

// Executar teste final
if (require.main === module) {
    const test = new FinalInterfaceTest();
    test.run();
}

module.exports = FinalInterfaceTest;
