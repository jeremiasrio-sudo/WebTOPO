const CollectorParser = require('./collector-parser');
const fs = require('fs');
const path = require('path');

console.log('🧪 Teste de Integração Completo - WebTOPO\n');
console.log('=' .repeat(60));

// Testa com diferentes formatos
const testFiles = [
    'Métrica TOPO/Exemplos de coletores/Estação Total GEOMAX ZTS.gsi',
    'Métrica TOPO/Exemplos de coletores/Estação Total STONEX R2 (Coordenadas).DAT',
    'Métrica TOPO/Exemplos de coletores/Estação Total TOPCON ES 105 (Coordenadas .SDR).SDR',
    'Métrica TOPO/Exemplos de coletores/ASCII Nome,X,Y,Z,Descrição.TXT',
    'Métrica TOPO/Exemplos de coletores/Latitude e Longitude (Disponibilizador Coordenadas - INCRA).csv'
];

const parser = new CollectorParser();
let totalTests = 0;
let passedTests = 0;

async function testFile(filePath) {
    try {
        console.log(`\n📄 ${path.basename(filePath)}`);
        console.log('-'.repeat(50));
        
        totalTests++;
        
        // Parse do arquivo
        const result = await parser.parse(filePath);
        
        console.log(`✅ Formato: ${result.format}`);
        console.log(`✅ Pontos: ${result.points?.length || 0}`);
        console.log(`✅ Estações: ${result.stations?.length || 0}`);
        
        // Validações básicas
        let passed = true;
        
        if (!result.points || result.points.length === 0) {
            console.log(`❌ Nenhum ponto encontrado`);
            passed = false;
        }
        
        // Verifica coordenadas válidas
        const validPoints = result.points.filter(p => 
            !isNaN(p.x || p.longitude || 0) && 
            !isNaN(p.y || p.latitude || 0)
        );
        
        if (validPoints.length === 0) {
            console.log(`❌ Nenhuma coordenada válida`);
            passed = false;
        }
        
        // Testa exportação GeoJSON
        try {
            const geojson = parser.toGeoJSON(result);
            if (!geojson || !geojson.features || geojson.features.length === 0) {
                console.log(`❌ GeoJSON vazio`);
                passed = false;
            } else {
                console.log(`✅ GeoJSON: ${geojson.features.length} features`);
            }
        } catch (e) {
            console.log(`❌ Erro GeoJSON: ${e.message}`);
            passed = false;
        }
        
        // Testa exportação CSV
        try {
            const csv = parser.toCSV(result);
            if (!csv || csv.length < 10) {
                console.log(`❌ CSV vazio ou inválido`);
                passed = false;
            } else {
                console.log(`✅ CSV: ${csv.split('\n').length} linhas`);
            }
        } catch (e) {
            console.log(`❌ Erro CSV: ${e.message}`);
            passed = false;
        }
        
        // Exibe estatísticas se disponíveis
        if (result.statistics) {
            console.log(`📊 Extensão: ${result.statistics.extent?.width?.toFixed(1)}m × ${result.statistics.extent?.height?.toFixed(1)}m`);
            console.log(`📊 Códigos únicos: ${result.statistics.uniqueCodes?.length || 0}`);
            
            if (result.statistics.bounds) {
                console.log(`📊 Bounds: X[${result.statistics.bounds.x?.min?.toFixed(1)}, ${result.statistics.bounds.x?.max?.toFixed(1)}] Y[${result.statistics.bounds.y?.min?.toFixed(1)}, ${result.statistics.bounds.y?.max?.toFixed(1)}]`);
            }
        }
        
        // Exibe primeiros pontos
        if (result.points && result.points.length > 0) {
            console.log(`📍 Primeiro ponto: ${result.points[0].name || 'P' + result.points[0].id} (${(result.points[0].x || result.points[0].longitude)?.toFixed(3)}, ${(result.points[0].y || result.points[0].latitude)?.toFixed(3)}, ${result.points[0].z?.toFixed(3) || 'N/A'})`);
        }
        
        if (passed) {
            passedTests++;
            console.log(`✅ TESTE PASSOU`);
        } else {
            console.log(`❌ TESTE FALHOU`);
        }
        
    } catch (error) {
        console.log(`❌ ERRO: ${error.message}`);
        totalTests++;
    }
}

// Executa testes
async function runAllTests() {
    console.log(`🚀 Iniciando ${testFiles.length} testes...\n`);
    
    for (const file of testFiles) {
        if (fs.existsSync(file)) {
            await testFile(file);
        } else {
            console.log(`\n⚠️  Arquivo não encontrado: ${file}`);
        }
    }
    
    // Resumo final
    console.log('\n' + '='.repeat(60));
    console.log('📋 RESUMO DOS TESTES');
    console.log(`✅ Passaram: ${passedTests}/${totalTests}`);
    console.log(`❌ Falharam: ${totalTests - passedTests}/${totalTests}`);
    console.log(`📈 Taxa de sucesso: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
        console.log('\n🎉 TODOS OS TESTES PASSARAM!');
        console.log('✅ Parser pronto para integração com o frontend');
    } else {
        console.log('\n⚠️  Alguns testes falharam. Verifique os erros acima.');
    }
    
    // Teste específico para polígono
    console.log('\n' + '='.repeat(60));
    console.log('📐 TESTE DE ANÁLISE DE POLÍGONO');
    
    try {
        // Cria polígono de teste com pontos do primeiro arquivo
        const firstFile = testFiles.find(f => fs.existsSync(f));
        if (firstFile) {
            const result = await parser.parse(firstFile);
            
            if (result.points && result.points.length >= 4) {
                // Seleciona primeiros 4 pontos para formar polígono
                const polygonVertices = result.points.slice(0, 4);
                
                // Importa TopoCalculations
                const TopoCalculations = require('./topo-calculations');
                
                // Analisa polígono
                const analysis = TopoCalculations.polygonAnalysis(polygonVertices);
                
                console.log(`✅ Polígono com ${analysis.summary.vertexCount} vértices`);
                console.log(`✅ Área: ${analysis.area.area?.toFixed(2)} m² (${analysis.area.areaHa?.toFixed(4)} ha)`);
                console.log(`✅ Perímetro: ${analysis.area.perimeter?.toFixed(2)} m`);
                console.log(`✅ Centroide: (${analysis.summary.centroid?.x?.toFixed(2)}, ${analysis.summary.centroid?.y?.toFixed(2)})`);
                console.log(`✅ Erro angular: ${analysis.interiorAngles?.errorString}`);
                
                // Gera alinhamentos
                const alignments = TopoCalculations.generateAlignments(polygonVertices);
                console.log(`✅ ${alignments.length} alinhamentos gerados`);
                
                console.log('\n📜 Alinhamentos (Memorial Descritivo):');
                alignments.forEach((al, idx) => {
                    console.log(`  ${idx + 1}. ${al.from} -> ${al.to}: ${al.description}`);
                });
                
                console.log('\n🎉 ANÁLISE DE POLÍGONO FUNCIONANDO!');
            } else {
                console.log('❌ Pontos insuficientes para teste de polígono');
            }
        }
    } catch (e) {
        console.log(`❌ Erro na análise de polígono: ${e.message}`);
    }
}

// Executa todos os testes
runAllTests().catch(console.error);
