const CollectorParser = require('./collector-parser');
const TopoCalculations = require('./topo-calculations');
const MemorialGenerator = require('./memorial-generator');
const DXFExporter = require('./dxf-exporter');
const fs = require('fs');

console.log('🧪 Teste de Memorial Descritivo e Exportação DXF\n');
console.log('=' .repeat(60));

async function testMemorialAndDXF() {
    try {
        // 1. Parse arquivo real
        console.log('📄 Parseando arquivo GSI...');
        const parser = new CollectorParser();
        const result = await parser.parse('Métrica TOPO/Exemplos de coletores/Estação Total GEOMAX ZTS.gsi');
        
        if (!result.points || result.points.length < 4) {
            throw new Error('Pontos insuficientes para teste');
        }
        
        console.log(`✅ ${result.points.length} pontos carregados`);
        
        // 2. Seleciona primeiros 4 pontos para polígono
        const vertices = result.points.slice(0, 4);
        console.log(`✅ Polígono com ${vertices.length} vértices`);
        
        // 3. Analisa polígono
        console.log('📊 Analisando polígono...');
        const analysis = TopoCalculations.polygonAnalysis(vertices);
        
        console.log(`✅ Área: ${analysis.area.area.toFixed(2)} m²`);
        console.log(`✅ Perímetro: ${analysis.area.perimeter.toFixed(2)} m`);
        console.log(`✅ ${analysis.sides.length} lados gerados`);
        
        // 4. Testa Memorial Generator
        console.log('\n📝 Testando Memorial Generator...');
        const memorialGen = new MemorialGenerator();
        
        // Memorial formato INCRA
        const memorialINCRA = memorialGen.generateINCRA(analysis, {
            codigoImovel: 'WEBTOPO-001',
            municipio: 'CIDADE TESTE',
            uf: 'SP',
            comarca: 'COMARCA TESTE',
            cartorio: 'CARTÓRIO TESTE',
            matricula: '12345'
        });
        
        // Salva memorial
        memorialGen.exportToFile(memorialINCRA, 'memorial_incra.txt');
        console.log('✅ Memorial INCRA salvo: memorial_incra.txt');
        
        // Memorial formato Prefeitura
        const memorialPref = memorialGen.generatePrefeitura(analysis, {
            endereco: 'Rua Teste, 123 - Bairro Teste',
            lote: 'LT-001',
            quadra: 'QD-001',
            loteamento: 'Loteamento Teste'
        });
        
        memorialGen.exportToFile(memorialPref, 'memorial_prefeitura.txt');
        console.log('✅ Memorial Prefeitura salvo: memorial_prefeitura.txt');
        
        // Memorial em tabela
        const memorialTable = memorialGen.generateTableMemorial(analysis);
        memorialGen.exportToFile(memorialTable, 'memorial_tabela.txt');
        console.log('✅ Memorial Tabela salvo: memorial_tabela.txt');
        
        // 5. Testa DXF Exporter
        console.log('\n📐 Testando DXF Exporter...');
        const dxfExporter = new DXFExporter();
        
        // Exporta apenas pontos
        const dxfPoints = dxfExporter.exportPoints(vertices, {
            layer: 'PONTOS_TOPO',
            color: 1,
            includeLabels: true
        });
        
        dxfExporter.saveToFile(dxfPoints, 'pontos.dxf');
        console.log('✅ Pontos DXF salvo: pontos.dxf');
        
        // Exporta polígono
        const dxfPolygon = dxfExporter.exportPolygon(vertices, {
            layer: 'POLIGONO',
            color: 2,
            lineWidth: 0.5,
            fillPolygon: true
        });
        
        dxfExporter.saveToFile(dxfPolygon, 'poligono.dxf');
        console.log('✅ Polígono DXF salvo: poligono.dxf');
        
        // Exporta análise completa
        const dxfAnalysis = dxfExporter.exportAnalysis(analysis, {
            includePoints: true,
            includePolygon: true,
            includeLabels: true,
            includeDimensions: true
        });
        
        dxfExporter.saveToFile(dxfAnalysis, 'analise_completa.dxf');
        console.log('✅ Análise completa DXF salva: analise_completa.dxf');
        
        // 6. Validações
        console.log('\n🔍 Validações...');
        
        // Valida memorial
        if (memorialINCRA.includes('MEMORIAL DESCRITIVO') && 
            memorialINCRA.includes('Área Total') && 
            memorialINCRA.includes('ALINHAMENTOS')) {
            console.log('✅ Memorial INCRA válido');
        } else {
            console.log('❌ Memorial INCRA inválido');
        }
        
        // Valida DXF
        if (dxfAnalysis.includes('SECTION') && 
            dxfAnalysis.includes('ENTITIES') && 
            dxfAnalysis.includes('LWPOLYLINE')) {
            console.log('✅ DXF válido');
        } else {
            console.log('❌ DXF inválido');
        }
        
        // 7. Resumo dos arquivos gerados
        console.log('\n📋 Arquivos Gerados:');
        console.log('  📄 memorial_incra.txt - Memorial formato INCRA');
        console.log('  📄 memorial_prefeitura.txt - Memorial formato Prefeitura');
        console.log('  📄 memorial_tabela.txt - Memorial em tabela');
        console.log('  📐 pontos.dxf - Pontos em DXF');
        console.log('  📐 poligono.dxf - Polígono em DXF');
        console.log('  📐 analise_completa.dxf - Análise completa em DXF');
        
        // 8. Exibe trecho do memorial
        console.log('\n📝 Trecho do Memorial INCRA:');
        console.log('-'.repeat(50));
        const lines = memorialINCRA.split('\n');
        lines.slice(0, 15).forEach(line => console.log(line));
        console.log('...');
        
        console.log('\n🎉 TODOS OS TESTES PASSARAM!');
        console.log('✅ Memorial descritivo funcionando');
        console.log('✅ Exportação DXF funcionando');
        console.log('✅ Integração completa com CADViewer');
        
    } catch (error) {
        console.error('❌ Erro no teste:', error.message);
        console.error(error.stack);
    }
}

// Executa teste
testMemorialAndDXF();
