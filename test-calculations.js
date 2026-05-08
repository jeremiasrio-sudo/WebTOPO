const TopoCalculations = require('./topo-calculations');

console.log('🧪 Testando Cálculos Topográficos\n');
console.log('=' .repeat(60));

// Pontos de teste (quadrado 100x100)
const square = [
    { name: 'V1', x: 0, y: 0, z: 100 },
    { name: 'V2', x: 100, y: 0, z: 100 },
    { name: 'V3', x: 100, y: 100, z: 100 },
    { name: 'V4', x: 0, y: 100, z: 100 }
];

// Triângulo retângulo 3-4-5
const triangle = [
    { name: 'A', x: 0, y: 0, z: 0 },
    { name: 'B', x: 30, y: 0, z: 0 },
    { name: 'C', x: 0, y: 40, z: 0 }
];

// Teste 1: Área do quadrado
console.log('\n📐 Teste 1: Área do Quadrado 100x100');
console.log('-'.repeat(60));
const squareArea = TopoCalculations.polygonArea(square);
console.log(`Área esperada: 10,000 m² (1 ha)`);
console.log(`Área calculada: ${squareArea.area.toFixed(2)} m² (${squareArea.areaHa.toFixed(4)} ha)`);
console.log(`Perímetro: ${squareArea.perimeter.toFixed(2)} m (esperado: 400m)`);
console.log(`Centroide: (${squareArea.centroid.x.toFixed(2)}, ${squareArea.centroid.y.toFixed(2)})`);
console.log(`✅ ${Math.abs(squareArea.area - 10000) < 0.01 ? 'PASSOU' : 'FALHOU'}`);

// Teste 2: Área do triângulo (3-4-5 scaled)
console.log('\n📐 Teste 2: Área do Triângulo Retângulo');
console.log('-'.repeat(60));
const triangleArea = TopoCalculations.polygonArea(triangle);
// Área = (cateto1 * cateto2) / 2 = (30 * 40) / 2 = 600
console.log(`Área esperada: 600 m²`);
console.log(`Área calculada: ${triangleArea.area.toFixed(2)} m²`);
console.log(`✅ ${Math.abs(triangleArea.area - 600) < 0.01 ? 'PASSOU' : 'FALHOU'}`);

// Teste 3: Distância horizontal
console.log('\n📏 Teste 3: Distância Horizontal');
console.log('-'.repeat(60));
const dist = TopoCalculations.horizontalDistance(square[0], square[1]);
console.log(`Distância V1->V2 (esperado 100m): ${dist.toFixed(2)} m`);
console.log(`✅ ${Math.abs(dist - 100) < 0.01 ? 'PASSOU' : 'FALHOU'}`);

// Teste 4: Azimute
console.log('\n🧭 Teste 4: Azimutes');
console.log('-'.repeat(60));
const az1 = TopoCalculations.azimuth(square[0], square[1]); // Norte
const az2 = TopoCalculations.azimuth(square[1], square[2]); // Leste
const az3 = TopoCalculations.azimuth(square[2], square[3]); // Sul
const az4 = TopoCalculations.azimuth(square[3], square[0]); // Oeste

console.log(`Azimute V1->V2 (esperado 90°/Leste): ${az1.toFixed(2)}°`);
console.log(`Azimute V2->V3 (esperado 0°/Norte): ${az2.toFixed(2)}°`);
console.log(`Azimute V3->V4 (esperado 270°/Oeste): ${az3.toFixed(2)}°`);
console.log(`Azimute V4->V1 (esperado 180°/Sul): ${az4.toFixed(2)}°`);

// Teste 5: Rumo (Bearing)
console.log('\n🧭 Teste 5: Rumos (Bearings)');
console.log('-'.repeat(60));
const bearing1 = TopoCalculations.azimuthToBearing(az1);
const bearing2 = TopoCalculations.azimuthToBearing(az2);
console.log(`Rumo V1->V2: ${bearing1.full}`);
console.log(`Rumo V2->V3: ${bearing2.full}`);

// Teste 6: Análise completa do polígono
console.log('\n📊 Teste 6: Análise Completa do Quadrado');
console.log('-'.repeat(60));
const analysis = TopoCalculations.polygonAnalysis(square);

console.log('Lados:');
for (const side of analysis.sides) {
    console.log(`  ${side.from} -> ${side.to}:`);
    console.log(`    Azimute: ${side.azimuth.dms}`);
    console.log(`    Rumo: ${side.azimuth.bearing}`);
    console.log(`    Distância: ${side.distance.horizontal.toFixed(2)} m`);
    console.log(`    Ângulo interno: ${side.interiorAngle?.dms || 'N/A'}`);
}

console.log(`\nSoma dos ângulos internos: ${analysis.interiorAngles.sum.toFixed(2)}°`);
console.log(`Teórico (n-2)*180: ${analysis.interiorAngles.theoretical}°`);
console.log(`Erro angular: ${analysis.interiorAngles.errorString}`);

// Teste 7: Formatação DMS
console.log('\n📝 Teste 7: Formatação DMS');
console.log('-'.repeat(60));
const dms45 = TopoCalculations.toDMS(45.5);
const dms90 = TopoCalculations.toDMS(90);
const dms270 = TopoCalculations.toDMS(270.75);
console.log(`45.5° = ${dms45}`);
console.log(`90° = ${dms90}`);
console.log(`270.75° = ${dms270}`);

// Teste 8: Projeção de ponto
console.log('\n🎯 Teste 8: Projeção de Ponto');
console.log('-'.repeat(60));
const station = { x: 1000, y: 1000, z: 100, instrumentHeight: 1.5 };
const projected = TopoCalculations.projectPoint(station, 45, 90, 100, 2.0);
console.log(`Estação: (${station.x}, ${station.y}, ${station.z})`);
console.log(`Projeção: Hz=45°, Zenite=90° (horizontal), Di=100m`);
console.log(`Ponto projetado: (${projected.x.toFixed(2)}, ${projected.y.toFixed(2)}, ${projected.z.toFixed(2)})`);
console.log(`Distância horizontal: ${projected.horizontalDistance.toFixed(2)} m`);

// Teste 9: Geração de alinhamentos
console.log('\n📜 Teste 9: Geração de Alinhamentos (Memorial Descritivo)');
console.log('-'.repeat(60));
const alignments = TopoCalculations.generateAlignments(square);
for (const al of alignments) {
    console.log(`${al.from} -> ${al.to}: ${al.description}`);
}

// Teste 10: Polígono real (hexágono)
console.log('\n⬡ Teste 10: Hexágono Regular');
console.log('-'.repeat(60));
const hexagon = [];
const radius = 50;
for (let i = 0; i < 6; i++) {
    const angle = (i * 60) * Math.PI / 180;
    hexagon.push({
        name: `V${i+1}`,
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        z: 0
    });
}

const hexAnalysis = TopoCalculations.polygonAnalysis(hexagon);
console.log(`Área do hexágono (r=50): ${hexAnalysis.area.area.toFixed(2)} m²`);
console.log(`Esperado: ~6495 m² (3√3 * r² / 2)`);
console.log(`Perímetro: ${hexAnalysis.area.perimeter.toFixed(2)} m (esperado: 300m)`);

console.log('\n' + '='.repeat(60));
console.log('✅ Testes de cálculos concluídos!');
console.log('\nPróximos passos:');
console.log('  1. Integrar com o visualizador CAD');
console.log('  2. Criar gerador de memoriais descritivos');
console.log('  3. Implementar exportação DXF');
