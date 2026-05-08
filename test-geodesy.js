const GeodesyProcessor = require('./modules/GeodesyProcessor');
const assert = require('assert');

function testGeodesy() {
    console.log('--- Testando GeodesyProcessor ---');
    const geo = new GeodesyProcessor();

    // Teste de Convergência Meridiana (Exemplo: SP, -23.5, -46.6)
    const conv = geo.calculateMeridianConvergence(-23.5, -46.6);
    console.log(`Convergência em SP: ${conv.toFixed(4)}°`);
    // Em SP (lon -46.6, CM -45), deltaL = -1.6. gamma approx -1.6 * sin(-23.5) = -1.6 * -0.39 = +0.63
    assert(conv > 0.5 && conv < 0.8, 'Convergência deve ser positiva e próxima a 0.6°');

    // Teste de Fator k (No Meridiano Central x=500000 k deve ser 0.9996)
    const k_cm = geo.calculateScaleFactor(500000);
    console.log(`Fator k no MC: ${k_cm}`);
    assert(Math.abs(k_cm - 0.9996) < 0.000001, 'k no MC deve ser 0.9996');

    // Teste de Transformação SAD69 -> SIRGAS
    // Ponto fictício no Brasil
    const pSAD = { lat: -20.0, lon: -45.0 };
    const pSIRGAS = geo.sad69ToSirgas(pSAD.lat, pSAD.lon);
    console.log('SAD69:', pSAD);
    console.log('SIRGAS2000:', pSIRGAS);

    // A diferença lat/lon SAD69 -> SIRGAS costuma ser na ordem de segundos (aprox 60-70m)
    const diffLat = Math.abs(pSAD.lat - pSIRGAS.lat) * 3600; // segundos
    const diffLon = Math.abs(pSAD.lon - pSIRGAS.lon) * 3600; // segundos
    console.log(`Deslocamento: Lat=${diffLat.toFixed(3)}", Lon=${diffLon.toFixed(3)}"`);
    assert(diffLat > 1 && diffLat < 5, 'Deslocamento de latitude esperado');

    console.log('Testes de geodesia concluídos com sucesso!\n');
}

try {
    testGeodesy();
} catch (e) {
    console.error('Falha nos testes de geodesia:', e);
    process.exit(1);
}
