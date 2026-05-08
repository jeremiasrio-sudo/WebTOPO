/**
 * GeodesyProcessor.js
 * Módulo para transformações de coordenadas, conversão de DATUM (SAD69 <-> SIRGAS2000)
 * e cálculos geodésicos (convergência meridiana, fator k).
 */

class GeodesyProcessor {
    constructor() {
        // Parâmetros GRS80 (SIRGAS 2000)
        this.sirgas = {
            a: 6378137.0,
            f: 1 / 298.257222101
        };

        // Parâmetros South American Datum 1969 (SAD69)
        this.sad69 = {
            a: 6378160.0,
            f: 1 / 298.25
        };

        // Parâmetros de transformação (SAD69 para SIRGAS2000) - Oficiais IBGE
        // DX, DY, DZ em metros
        this.transformParams = {
            dx: -67.35,
            dy: +3.88,
            dz: -38.22
        };
    }

    /**
     * Calcula a Convergência Meridiana (gamma) para uma coordenada UTM.
     * @param {number} lat - Latitude (graus decimais)
     * @param {number} lon - Longitude (graus decimais)
     * @returns {number} Convergência em graus decimais
     */
    calculateMeridianConvergence(lat, lon) {
        const rad = Math.PI / 180;
        const L = lon;
        const centralMeridian = this.getCentralMeridian(lon);
        const deltaL = (L - centralMeridian) * rad;
        const latRad = lat * rad;

        // Fórmula simplificada: gamma = deltaL * sin(lat)
        const gamma = Math.atan(Math.tan(deltaL) * Math.sin(latRad));
        return gamma / rad;
    }

    /**
     * Calcula o Fator de Escala (k) para uma coordenada UTM.
     * @param {number} x - Coordenada Este (m)
     * @returns {number} Fator k
     */
    calculateScaleFactor(x) {
        const k0 = 0.9996; // Fator no meridiano central
        const R = 6371000; // Raio médio da Terra em metros
        const distFromCM = x - 500000;

        const k = k0 * (1 + Math.pow(distFromCM, 2) / (2 * Math.pow(R * k0, 2)));
        return k;
    }

    getCentralMeridian(lon) {
        const zone = Math.floor((lon + 180) / 6) + 1;
        return (zone * 6) - 183;
    }

    /**
     * Converte coordenadas geográficas SAD69 para SIRGAS2000 usando Molodensky simplificado.
     */
    sad69ToSirgas(lat, lon, h = 0) {
        // Para uma ferramenta profissional, usaríamos o Proj4js ou fórmulas de Molodensky completas.
        // Aqui implementamos o deslocamento base.
        const res = this.molodensky(lat, lon, h, this.sad69, this.sirgas, this.transformParams);
        return res;
    }

    molodensky(lat, lon, h, fromEllip, toEllip, params) {
        const rad = Math.PI / 180;
        const phi = lat * rad;
        const lam = lon * rad;

        const a = fromEllip.a;
        const f = fromEllip.f;
        const b = a * (1 - f);
        const e2 = (a * a - b * b) / (a * a);

        const da = toEllip.a - fromEllip.a;
        const df = toEllip.f - fromEllip.f;

        const sinPhi = Math.sin(phi);
        const cosPhi = Math.cos(phi);
        const sinLam = Math.sin(lam);
        const cosLam = Math.cos(lam);

        const M = a * (1 - e2) / Math.pow(1 - e2 * sinPhi * sinPhi, 1.5);
        const N = a / Math.sqrt(1 - e2 * sinPhi * sinPhi);

        const dPhi = (-params.dx * sinPhi * cosLam - params.dy * sinPhi * sinLam + params.dz * cosPhi +
                     (a * df + f * da) * Math.sin(2 * phi)) / (M + h);

        const dLam = (-params.dx * sinLam + params.dy * cosLam) / ((N + h) * cosPhi);

        const dh = params.dx * cosPhi * cosLam + params.dy * cosPhi * sinLam + params.dz * sinPhi -
                   (a * da / N) + (a * df + f * da) * sinPhi * sinPhi;

        return {
            lat: lat + (dPhi / rad),
            lon: lon + (dLam / rad),
            h: h + dh
        };
    }
}

module.exports = GeodesyProcessor;
