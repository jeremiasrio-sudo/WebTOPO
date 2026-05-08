const CollectorParser = require('./collector-parser');
const path = require('path');
const fs = require('fs');

async function testParser() {
    const parser = new CollectorParser();
    const examplesDir = path.join(__dirname, 'Métrica TOPO', 'Exemplos de coletores');
    
    console.log('🧪 Testando Collector Parser\n');
    console.log('=' .repeat(60));
    
    // Lista de arquivos de teste
    const testFiles = [
        'Estação Total GEOMAX ZTS.gsi',
        'Estação Total STONEX R2 (Coordenadas).DAT',
        'Estação Total TOPCON ES 105 (Coordenadas .SDR).SDR',
        'ASCII Nome,X,Y,Z,Descrição.TXT',
        'Latitude e Longitude (Disponibilizador Coordenadas - INCRA).csv'
    ];
    
    for (const file of testFiles) {
        const filePath = path.join(examplesDir, file);
        
        console.log(`\n📄 ${file}`);
        console.log('-'.repeat(60));
        
        if (!fs.existsSync(filePath)) {
            console.log('  ⚠️  Arquivo não encontrado');
            continue;
        }
        
        try {
            const result = await parser.parse(filePath);
            
            console.log(`  Formato detectado: ${result.format}`);
            console.log(`  Pontos lidos: ${result.points?.length || 0}`);
            
            if (result.metadata) {
                console.log(`  Metadados:`, JSON.stringify(result.metadata, null, 2).substring(0, 200));
            }
            
            if (result.statistics) {
                console.log(`  Estatísticas:`);
                console.log(`    - Extensão: ${result.statistics.extent?.width?.toFixed(2)}m x ${result.statistics.extent?.height?.toFixed(2)}m`);
                console.log(`    - Códigos únicos: ${result.statistics.uniqueCodes}`);
                if (result.statistics.codes?.length > 0) {
                    console.log(`    - Exemplos de códigos: ${result.statistics.codes.slice(0, 5).join(', ')}`);
                }
            }
            
            if (result.points && result.points.length > 0) {
                const first = result.points[0];
                console.log(`  Primeiro ponto: ${first.name || first.id} (${first.x?.toFixed(3)}, ${first.y?.toFixed(3)}, ${first.z?.toFixed(3)})`);
                
                const last = result.points[result.points.length - 1];
                console.log(`  Último ponto: ${last.name || last.id} (${last.x?.toFixed(3)}, ${last.y?.toFixed(3)}, ${last.z?.toFixed(3)})`);
            }
            
            // Testa exportação para GeoJSON
            if (result.points && result.points.length > 0) {
                const geojson = parser.toGeoJSON(result);
                console.log(`  ✅ Exportação GeoJSON: ${geojson.features.length} features`);
            }
            
        } catch (error) {
            console.log(`  ❌ Erro: ${error.message}`);
            console.log(`     ${error.stack?.split('\n')[1] || ''}`);
        }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ Testes concluídos!');
}

// Executa testes
testParser().catch(console.error);
