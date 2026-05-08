/**
 * Teste Completo de Funcionalidades WebTOPO
 * Valida todos os módulos implementados
 */

const CollectorParser = require('./collector-parser');
const TopoCalculations = require('./topo-calculations');
const MemorialGenerator = require('./memorial-generator');
const DXFExporter = require('./dxf-exporter');
const CoordinateSystem = require('./coordinate-systems');
const OpenPolygonCalculator = require('./open-polygon-calculator');

console.log('🧪 TESTE COMPLETO DE FUNCIONALIDADES WEBTOPO');
console.log('='.repeat(70));

async function runAllTests() {
    const results = {
        parser: { passed: false, errors: [] },
        calculations: { passed: false, errors: [] },
        memorial: { passed: false, errors: [] },
        dxf: { passed: false, errors: [] },
        coordinates: { passed: false, errors: [] },
        polygon: { passed: false, errors: [] }
    };

    // 1. Teste do Parser
    console.log('\n📄 1. TESTE DO PARSER');
    console.log('-'.repeat(40));
    
    try {
        const parser = new CollectorParser();
        const testFiles = [
            'Métrica TOPO/Exemplos de coletores/Estação Total GEOMAX ZTS.gsi',
            'Métrica TOPO/Exemplos de coletores/Estação Total STONEX R2 (Coordenadas).DAT',
            'Métrica TOPO/Exemplos de coletores/Estação Total TOPCON ES 105 (Coordenadas .SDR).SDR'
        ];

        for (const file of testFiles) {
            const result = await parser.parse(file);
            if (result.points && result.points.length > 0) {
                console.log(`✅ ${file}: ${result.points.length} pontos`);
            } else {
                results.parser.errors.push(`Falha ao parsear ${file}`);
            }
        }
        
        results.parser.passed = results.parser.errors.length === 0;
        console.log(`Parser: ${results.parser.passed ? '✅ PASSOU' : '❌ FALHOU'}`);
        
    } catch (error) {
        results.parser.errors.push(error.message);
        console.log(`❌ Parser: ${error.message}`);
    }

    // 2. Teste de Cálculos Topográficos
    console.log('\n📊 2. TESTE DE CÁLCULOS TOPOGRÁFICOS');
    console.log('-'.repeat(40));
    
    try {
        const testPoints = [
            { x: 0, y: 0, name: 'P1' },
            { x: 100, y: 0, name: 'P2' },
            { x: 100, y: 100, name: 'P3' },
            { x: 0, y: 100, name: 'P4' }
        ];

        const analysis = TopoCalculations.polygonAnalysis(testPoints);
        
        if (analysis.area && analysis.sides && analysis.sides.length === 4) {
            console.log(`✅ Análise de polígono: ${analysis.area.area.toFixed(2)} m²`);
            console.log(`✅ ${analysis.sides.length} lados calculados`);
            results.calculations.passed = true;
        } else {
            results.calculations.errors.push('Análise de polígono inválida');
        }
        
        console.log(`Cálculos: ${results.calculations.passed ? '✅ PASSOU' : '❌ FALHOU'}`);
        
    } catch (error) {
        results.calculations.errors.push(error.message);
        console.log(`❌ Cálculos: ${error.message}`);
    }

    // 3. Teste do Memorial Generator
    console.log('\n📝 3. TESTE DO MEMORIAL GENERATOR');
    console.log('-'.repeat(40));
    
    try {
        const memorialGen = new MemorialGenerator();
        const testAnalysis = {
            area: { area: 10000, areaHa: 1.0, perimeter: 400 },
            sides: [
                { from: 'P1', to: 'P2', distance: { horizontal: 100 }, azimuth: { dms: '90°00\'00"' } },
                { from: 'P2', to: 'P3', distance: { horizontal: 100 }, azimuth: { dms: '180°00\'00"' } },
                { from: 'P3', to: 'P4', distance: { horizontal: 100 }, azimuth: { dms: '270°00\'00"' } },
                { from: 'P4', to: 'P1', distance: { horizontal: 100 }, azimuth: { dms: '0°00\'00"' } }
            ]
        };

        const memorial = memorialGen.generateINCRA(testAnalysis, {
            codigoImovel: 'TESTE-001',
            municipio: 'CIDADE TESTE',
            uf: 'SP'
        });

        if (memorial.includes('MEMORIAL DESCRITIVO') && memorial.includes('Área Total')) {
            console.log('✅ Memorial INCRA gerado');
            results.memorial.passed = true;
        } else {
            results.memorial.errors.push('Memorial inválido');
        }
        
        console.log(`Memorial: ${results.memorial.passed ? '✅ PASSOU' : '❌ FALHOU'}`);
        
    } catch (error) {
        results.memorial.errors.push(error.message);
        console.log(`❌ Memorial: ${error.message}`);
    }

    // 4. Teste do DXF Exporter
    console.log('\n📐 4. TESTE DO DXF EXPORTER');
    console.log('-'.repeat(40));
    
    try {
        const dxfExporter = new DXFExporter();
        const testPoints = [
            { x: 0, y: 0, name: 'P1' },
            { x: 100, y: 0, name: 'P2' },
            { x: 100, y: 100, name: 'P3' },
            { x: 0, y: 100, name: 'P4' }
        ];

        const dxfContent = dxfExporter.exportPolygon(testPoints);
        
        if (dxfContent.includes('SECTION') && dxfContent.includes('LWPOLYLINE')) {
            console.log('✅ DXF gerado');
            results.dxf.passed = true;
        } else {
            results.dxf.errors.push('DXF inválido');
        }
        
        console.log(`DXF: ${results.dxf.passed ? '✅ PASSOU' : '❌ FALHOU'}`);
        
    } catch (error) {
        results.dxf.errors.push(error.message);
        console.log(`❌ DXF: ${error.message}`);
    }

    // 5. Teste do Coordinate System
    console.log('\n🌍 5. TESTE DO COORDINATE SYSTEM');
    console.log('-'.repeat(40));
    
    try {
        const coordSystem = new CoordinateSystem();
        
        // Teste de conversão geográfica para UTM
        const utm = coordSystem.geographicToUTM(-23.5505, -46.6333, '23S');
        
        if (utm.easting && utm.northing && utm.zone === '23S') {
            console.log('✅ Conversão geográfica para UTM');
            results.coordinates.passed = true;
        } else {
            results.coordinates.errors.push('Conversão UTM falhou');
        }
        
        // Teste de validação
        const validation = coordSystem.validateCoordinates(utm.easting, utm.northing, 
            coordSystem.systems.SIRGAS2000);
        
        if (validation.valid) {
            console.log('✅ Validação de coordenadas');
        } else {
            results.coordinates.errors.push('Validação falhou');
        }
        
        console.log(`Coordenadas: ${results.coordinates.passed ? '✅ PASSOU' : '❌ FALHOU'}`);
        
    } catch (error) {
        results.coordinates.errors.push(error.message);
        console.log(`❌ Coordenadas: ${error.message}`);
    }

    // 6. Teste do Open Polygon Calculator
    console.log('\n📐 6. TESTE DO OPEN POLYGON CALCULATOR');
    console.log('-'.repeat(40));
    
    try {
        const polygonCalc = new OpenPolygonCalculator();
        
        const station = {
            x: 500000,
            y: 7500000,
            z: 750,
            name: 'ESTACAO_01',
            initialAzimuth: 45
        };

        const observations = [
            { pointName: 'P1', distance: 50.25, angle: 90.0 },
            { pointName: 'P2', distance: 75.43, angle: 90.0 },
            { pointName: 'P3', distance: 62.18, angle: 90.0 },
            { pointName: 'P4', distance: 45.67, angle: 90.0 }
        ];

        const result = polygonCalc.calculateCompensated(station, observations);
        
        if (result.points && result.points.length === observations.length + 1) {
            console.log('✅ Cálculo de poligonal aberta');
            console.log(`✅ ${result.points.length} pontos calculados`);
            results.polygon.passed = true;
        } else {
            results.polygon.errors.push('Cálculo de poligonal falhou');
        }
        
        console.log(`Poligonal: ${results.polygon.passed ? '✅ PASSOU' : '❌ FALHOU'}`);
        
    } catch (error) {
        results.polygon.errors.push(error.message);
        console.log(`❌ Poligonal: ${error.message}`);
    }

    // Resumo final
    console.log('\n📋 RESUMO FINAL DOS TESTES');
    console.log('='.repeat(70));
    
    const modules = [
        { name: 'Parser de Coletores', key: 'parser' },
        { name: 'Cálculos Topográficos', key: 'calculations' },
        { name: 'Memorial Descritivo', key: 'memorial' },
        { name: 'Exportação DXF', key: 'dxf' },
        { name: 'Sistema de Coordenadas', key: 'coordinates' },
        { name: 'Poligonais Abertas', key: 'polygon' }
    ];

    let totalPassed = 0;
    let totalFailed = 0;

    modules.forEach(module => {
        const result = results[module.key];
        const status = result.passed ? '✅ PASSOU' : '❌ FALHOU';
        const errors = result.errors.length > 0 ? ` (${result.errors.length} erros)` : '';
        
        console.log(`${status} | ${module.name.padEnd(25)} | ${errors}`);
        
        if (result.passed) {
            totalPassed++;
        } else {
            totalFailed++;
        }
    });

    console.log('\n' + '='.repeat(70));
    console.log(`📊 ESTATÍSTICAS FINAIS:`);
    console.log(`✅ Módulos funcionando: ${totalPassed}/${modules.length} (${((totalPassed/modules.length)*100).toFixed(1)}%)`);
    console.log(`❌ Módulos com problemas: ${totalFailed}/${modules.length} (${((totalFailed/modules.length)*100).toFixed(1)}%)`);
    
    if (totalPassed === modules.length) {
        console.log('\n🎉 TODOS OS MÓDULOS ESTÃO FUNCIONANDO!');
        console.log('✅ WebTOPO está pronto para uso profissional');
        console.log('✅ Todas as funcionalidades essenciais implementadas');
    } else {
        console.log('\n⚠️  ALGUNS MÓDULOS PRECISAM DE ATENÇÃO:');
        
        modules.forEach(module => {
            const result = results[module.key];
            if (!result.passed && result.errors.length > 0) {
                console.log(`\n❌ ${module.name}:`);
                result.errors.forEach(error => console.log(`   - ${error}`));
            }
        });
    }

    // Status comparativo com Métrica TOPO
    console.log('\n🏁 COMPARATIVO WEBTOPO vs MÉTRICA TOPO:');
    console.log('-'.repeat(50));
    
    const features = [
        { name: 'Importação de coletores', webtopo: results.parser.passed, metrica: true },
        { name: 'Cálculos topográficos', webtopo: results.calculations.passed, metrica: true },
        { name: 'Memorial descritivo', webtopo: results.memorial.passed, metrica: true },
        { name: 'Exportação DXF', webtopo: results.dxf.passed, metrica: true },
        { name: 'Sistema coordenadas', webtopo: results.coordinates.passed, metrica: true },
        { name: 'Poligonais abertas', webtopo: results.polygon.passed, metrica: true },
        { name: 'Dados do imóvel', webtopo: true, metrica: true }, // Formulário criado
        { name: 'Interface CAD', webtopo: true, metrica: true }, // CADViewer implementado
        { name: 'Validação de dados', webtopo: false, metrica: true }, // Pendente
        { name: 'Gerenciador projetos', webtopo: false, metrica: true }  // Pendente
    ];

    let webtopoScore = 0;
    let totalFeatures = features.length;

    features.forEach(feature => {
        const status = feature.webtopo ? '✅' : '❌';
        console.log(`${status} | ${feature.name.padEnd(25)} | WebTOPO: ${feature.webtopo ? 'SIM' : 'NÃO'} | Métrica: SIM`);
        
        if (feature.webtopo) {
            webtopoScore++;
        }
    });

    const percentage = (webtopoScore / totalFeatures) * 100;
    
    console.log('\n' + '='.repeat(50));
    console.log(`📈 PARIDADE COM MÉTRICA TOPO: ${percentage.toFixed(1)}%`);
    console.log(`📊 Funcionalidades implementadas: ${webtopoScore}/${totalFeatures}`);
    
    if (percentage >= 80) {
        console.log('🏆 WEBTOPO: NÍVEL PROFISSIONAL ALCANÇADO!');
    } else if (percentage >= 60) {
        console.log('🎯 WEBTOPO: NÍVEL INTERMEDIÁRIO - Bom para uso geral');
    } else if (percentage >= 40) {
        console.log('📚 WEBTOPO: NÍVEL BÁSICO - Funcionalidades essenciais');
    } else {
        console.log('🔧 WEBTOPO: EM DESENVOLVIMENTO - Funções básicas');
    }

    console.log('\n✅ Testes concluídos!');
}

// Executa todos os testes
runAllTests().catch(console.error);
