const AltimetryProcessor = require('./modules/AltimetryProcessor');
const assert = require('assert');

function testAltimetry() {
    console.log('--- Testando AltimetryProcessor ---');
    const processor = new AltimetryProcessor();

    // 4 pontos formando um quadrado com um ponto central mais alto
    const points = [
        { id: 1, x: 0, y: 0, z: 10 },
        { id: 2, x: 10, y: 0, z: 10 },
        { id: 3, x: 10, y: 10, z: 10 },
        { id: 4, x: 0, y: 10, z: 10 },
        { id: 5, x: 5, y: 5, z: 15 } // Topo do "morro"
    ];

    const tin = processor.generateTIN(points);
    console.log(`TIN gerada com ${tin.length} triângulos.`);
    assert(tin.length > 0, 'Deveria gerar triângulos');

    const contours = processor.generateContours(1);
    console.log(`Curvas de nível geradas: ${contours.length} níveis.`);
    assert(contours.length >= 5, 'Deveria gerar curvas para os níveis 10 a 15');

    const volume = processor.calculateVolume(10);
    console.log('Volume calculado (ref: 10m):', volume);
    // Pirâmide de base 10x10 e altura 5: V = (1/3)*100*5 = 166.67
    assert(volume.cut > 160 && volume.cut < 170, 'Volume de corte deve ser próximo a 166.67');

    console.log('Testes de altimetria concluídos com sucesso!\n');
}

try {
    testAltimetry();
} catch (e) {
    console.error('Falha nos testes de altimetria:', e);
    process.exit(1);
}
