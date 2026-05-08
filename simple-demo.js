#!/usr/bin/env node

/**
 * Demonstração Simplificada do Sistema Métrica TOPO
 * Foco nas funcionalidades principais de dados de campo
 */

const fs = require('fs');
const path = require('path');

class SimpleDemo {
    constructor() {
        this.apiBase = 'http://localhost:3000/api';
        this.projectId = null;
    }

    async run() {
        console.log('🚀 Demonstração Simplificada - Sistema Métrica TOPO');
        console.log('='.repeat(60));

        try {
            // Verificar servidor
            await this.checkServer();

            // Criar projeto
            await this.createProject();

            // Importar dados SIGMAS
            await this.importSIGMASData();

            // Gerar relatório
            await this.showReport();

            console.log('\n🎉 Demonstração concluída!');
            console.log('🌐 Acesse o projeto completo em: http://localhost:3000');
            console.log(`📊 Projeto ID: ${this.projectId}`);

        } catch (error) {
            console.error('❌ Erro:', error.message);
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

    async createProject() {
        console.log('\n📁 Criando projeto...');
        
        const projectData = {
            name: 'Demo Levantamento Topográfico',
            description: 'Projeto demonstração com dados SIGMAS importados'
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

    async importSIGMASData() {
        console.log('\n📊 Importando dados SIGMAS...');
        
        // Criar dados SIGMAS de exemplo diretamente
        const sigmasData = [
            {
                'Nome': 'P1',
                'Malha Norte (m)': '7562513.790',
                'Malha Este (m)': '262287.408',
                'Elevação (m)': '550.819',
                'SigmaX (m)': '0.006',
                'SigmaY (m)': '0.006',
                'SigmaZ (m)': '0.003',
                'Descrição': 'Vértice Referência'
            },
            {
                'Nome': 'P2',
                'Malha Norte (m)': '7562494.670',
                'Malha Este (m)': '262347.886',
                'Elevação (m)': '551.095',
                'SigmaX (m)': '0.002',
                'SigmaY (m)': '0.002',
                'SigmaZ (m)': '0.001',
                'Descrição': 'Estação Total 1'
            },
            {
                'Nome': 'P3',
                'Malha Norte (m)': '7562391.906',
                'Malha Este (m)': '262662.902',
                'Elevação (m)': '551.713',
                'SigmaX (m)': '0.006',
                'SigmaY (m)': '0.006',
                'SigmaZ (m)': '0.004',
                'Descrição': 'Ponto Apoio'
            },
            {
                'Nome': 'P4',
                'Malha Norte (m)': '7562339.426',
                'Malha Este (m)': '262812.224',
                'Elevação (m)': '550.952',
                'SigmaX (m)': '0.010',
                'SigmaY (m)': '0.013',
                'SigmaZ (m)': '0.005',
                'Descrição': 'Vértice Divisa'
            },
            {
                'Nome': 'P5',
                'Malha Norte (m)': '7562332.872',
                'Malha Este (m)': '262815.784',
                'Elevação (m)': '552.709',
                'SigmaX (m)': '0.003',
                'SigmaY (m)': '0.003',
                'SigmaZ (m)': '0.001',
                'Descrição': 'Ponto Intermediário'
            }
        ];

        const response = await fetch(`${this.apiBase}/process/field-data`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectId: this.projectId,
                data: sigmasData,
                dataType: 'sigmas'
            })
        });

        const result = await response.json();
        
        if (result.success) {
            console.log(`✅ ${result.processed} pontos importados`);
        } else {
            throw new Error(result.error);
        }
    }

    async showReport() {
        console.log('\n📋 Gerando relatório...');
        
        try {
            const response = await fetch(`${this.apiBase}/projects/${this.projectId}`);
            const projectData = await response.json();
            
            console.log('📊 Estatísticas do Projeto:');
            console.log(`   Nome: ${projectData.project.name}`);
            console.log(`   Pontos: ${projectData.points.length}`);
            console.log(`   Desenhos: ${projectData.drawings.length}`);
            console.log(`   Medições: ${projectData.measurements.length}`);
            
            if (projectData.points.length > 0) {
                console.log('\n📍 Pontos Importados:');
                projectData.points.forEach(point => {
                    console.log(`   ${point.name}: N=${point.north?.toFixed(3)}, E=${point.east?.toFixed(3)}, Z=${point.elevation?.toFixed(3)}`);
                });
            }
            
            // Calcular estatísticas básicas
            const elevations = projectData.points
                .filter(p => p.elevation)
                .map(p => p.elevation);
            
            if (elevations.length > 0) {
                const minElev = Math.min(...elevations);
                const maxElev = Math.max(...elevations);
                const meanElev = elevations.reduce((a, b) => a + b, 0) / elevations.length;
                
                console.log('\n📈 Análise de Elevações:');
                console.log(`   Mínima: ${minElev.toFixed(3)} m`);
                console.log(`   Máxima: ${maxElev.toFixed(3)} m`);
                console.log(`   Média: ${meanElev.toFixed(3)} m`);
                console.log(`   Amplitude: ${(maxElev - minElev).toFixed(3)} m`);
            }
            
        } catch (error) {
            console.log('⚠️ Erro ao gerar relatório:', error.message);
        }
    }
}

// Executar demonstração
if (require.main === module) {
    const demo = new SimpleDemo();
    demo.run();
}

module.exports = SimpleDemo;
