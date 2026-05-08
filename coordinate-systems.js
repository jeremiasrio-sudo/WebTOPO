/**
 * Sistema de Coordenadas Geográficas
 * Implementa transformações entre SIRGAS2000, SAD69, UTM e outros sistemas
 */

class CoordinateSystem {
    
    constructor() {
        // Definições de sistemas de coordenadas
        this.systems = {
            SIRGAS2000: {
                name: 'SIRGAS2000',
                datum: 'SIRGAS2000',
                ellipsoid: 'GRS80',
                semiMajorAxis: 6378137.0,
                inverseFlattening: 298.257222101,
                epsg: 4674
            },
            SAD69: {
                name: 'SAD69',
                datum: 'SAD69',
                ellipsoid: 'GRS67',
                semiMajorAxis: 6378160.0,
                inverseFlattening: 298.25,
                epsg: 4618
            },
            WGS84: {
                name: 'WGS84',
                datum: 'WGS84',
                ellipsoid: 'WGS84',
                semiMajorAxis: 6378137.0,
                inverseFlattening: 298.257223563,
                epsg: 4326
            },
            CORREGO_ALEGRE: {
                name: 'Córego Alegre',
                datum: 'Córego Alegre',
                ellipsoid: 'International 1924',
                semiMajorAxis: 6378388.0,
                inverseFlattening: 297.0,
                epsg: 4322
            }
        };

        // Fusos UTM do Brasil
        this.utmZones = {
            '18S': { centralMeridian: -75, originLatitude: 0, scale: 0.9996 },
            '19S': { centralMeridian: -69, originLatitude: 0, scale: 0.9996 },
            '20S': { centralMeridian: -63, originLatitude: 0, scale: 0.9996 },
            '21S': { centralMeridian: -57, originLatitude: 0, scale: 0.9996 },
            '22S': { centralMeridian: -51, originLatitude: 0, scale: 0.9996 },
            '23S': { centralMeridian: -45, originLatitude: 0, scale: 0.9996 },
            '24S': { centralMeridian: -39, originLatitude: 0, scale: 0.9996 },
            '25S': { centralMeridian: -33, originLatitude: 0, scale: 0.9996 }
        };
    }

    /**
     * Converte coordenadas geográficas para UTM
     * @param {number} lat - Latitude em graus decimais
     * @param {number} lon - Longitude em graus decimais
     * @param {string} zone - Zona UTM (ex: '23S')
     * @param {Object} system - Sistema de coordenadas
     */
    geographicToUTM(lat, lon, zone, system = this.systems.SIRGAS2000) {
        const hemisphere = zone.includes('S') ? 'S' : 'N';
        const zoneNumber = parseInt(zone.replace(/[NS]/, ''));
        
        const zoneInfo = this.utmZones[zone];
        if (!zoneInfo) {
            throw new Error(`Zona UTM inválida: ${zone}`);
        }

        const lambda0 = zoneInfo.centralMeridian * Math.PI / 180; // Meridiano central em radianos
        const phi = lat * Math.PI / 180; // Latitude em radianos
        const lambda = lon * Math.PI / 180; // Longitude em radianos

        const a = system.semiMajorAxis;
        const f = 1 / system.inverseFlattening;
        const e2 = 2 * f - f * f;
        const e = Math.sqrt(e2);

        // Coeficientes da série
        const N = a / Math.sqrt(1 - e2 * Math.sin(phi) * Math.sin(phi));
        const T = Math.tan(phi) * Math.tan(phi);
        const C = e2 * Math.cos(phi) * Math.cos(phi) / (1 - e2);
        const A = (lambda - lambda0) * Math.cos(phi);

        const M = this.calculateMeridionalArc(phi, a, f);

        // Cálculo das coordenadas UTM
        const M0 = this.calculateMeridionalArc(0, a, f);
        
        const easting = 500000 + 
            N * (A + (1 - T + C) * A * A * A / 6 + 
            (5 - 18 * T + T * T + 72 * C - 58 * e2) * A * A * A * A * A / 120);

        const northing = (hemisphere === 'S' ? 10000000 : 0) + 
            M - M0 + N * Math.tan(phi) * 
            (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A * A * A * A / 24 + 
            (61 - 58 * T + T * T + 600 * C - 330 * e2) * A * A * A * A * A * A * A / 720);

        return {
            easting: easting,
            northing: northing,
            zone: zone,
            hemisphere: hemisphere,
            system: system.name
        };
    }

    /**
     * Converte UTM para coordenadas geográficas
     */
    utmToGeographic(easting, northing, zone, system = this.systems.SIRGAS2000) {
        const hemisphere = zone.includes('S') ? 'S' : 'N';
        const zoneInfo = this.utmZones[zone];
        
        if (!zoneInfo) {
            throw new Error(`Zona UTM inválida: ${zone}`);
        }

        const lambda0 = zoneInfo.centralMeridian * Math.PI / 180;
        const phi1 = 0 * Math.PI / 180; // Latitude de origem
        const k0 = zoneInfo.scale;

        const a = system.semiMajorAxis;
        const f = 1 / system.inverseFlattening;
        const e2 = 2 * f - f * f;
        const e = Math.sqrt(e2);

        // Ajuste do northing para hemisfério sul
        const N = (hemisphere === 'S' ? northing - 10000000 : northing);
        const E = easting - 500000;

        const M = N + this.calculateMeridionalArc(phi1, a, f);
        const mu = M / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256));

        const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));

        const phi1_rad = mu + 
            (3 * e1 / 2 - 27 * e1 * e1 * e1 / 32) * Math.sin(2 * mu) +
            (21 * e1 * e1 / 16 - 55 * e1 * e1 * e1 * e1 / 32) * Math.sin(4 * mu) +
            (151 * e1 * e1 * e1 / 96) * Math.sin(6 * mu);

        const N1 = a / Math.sqrt(1 - e2 * Math.sin(phi1_rad) * Math.sin(phi1_rad));
        const T1 = Math.tan(phi1_rad) * Math.tan(phi1_rad);
        const C1 = e2 * Math.cos(phi1_rad) * Math.cos(phi1_rad) / (1 - e2);
        const R1 = a * (1 - e2) / Math.pow(1 - e2 * Math.sin(phi1_rad) * Math.sin(phi1_rad), 1.5);

        const D = E / (N1 * k0);

        // Cálculo da latitude
        const phi = phi1_rad - 
            (N1 * Math.tan(phi1_rad) / R1) * (D * D / 2 - 
            (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * e2) * D * D * D * D / 24 +
            (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * e2 - 3 * C1 * C1) * 
            D * D * D * D * D * D / 720);

        // Cálculo da longitude
        const lambda = lambda0 + 
            (D / Math.cos(phi1_rad) - 
            (1 + 2 * T1 + C1) * D * D * D / 6 + 
            (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * e2 + 24 * T1 * T1) * 
            D * D * D * D * D / 120) / k0;

        return {
            latitude: phi * 180 / Math.PI,
            longitude: lambda * 180 / Math.PI,
            zone: zone,
            system: system.name
        };
    }

    /**
     * Calcula arco meridiano
     */
    calculateMeridionalArc(phi, a, f) {
        const e2 = 2 * f - f * f;
        
        return a * ((1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256) * phi -
            (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 * e2 * e2 / 1024) * Math.sin(2 * phi) +
            (15 * e2 * e2 / 256 + 45 * e2 * e2 * e2 / 1024) * Math.sin(4 * phi) -
            (35 * e2 * e2 * e2 / 3072) * Math.sin(6 * phi));
    }

    /**
     * Transforma coordenadas entre sistemas
     */
    transformCoordinates(x, y, fromSystem, toSystem) {
        if (fromSystem.name === toSystem.name) {
            return { x, y, system: fromSystem.name };
        }

        // Para simplificação, implementamos transformações básicas
        // Em um sistema real, usaríamos bibliotecas como proj4js
        
        // Converte para geográficas primeiro
        let lat, lon;
        
        if (fromSystem.name.includes('UTM')) {
            // Assume coordenadas UTM
            const geo = this.utmToGeographic(x, y, fromSystem.zone || '23S', fromSystem);
            lat = geo.latitude;
            lon = geo.longitude;
        } else {
            // Assume coordenadas geográficas
            lat = y;
            lon = x;
        }

        // Aplica transformações simplificadas
        if (toSystem.name.includes('UTM')) {
            return this.geographicToUTM(lat, lon, toSystem.zone || '23S', toSystem);
        } else {
            // Retorna coordenadas geográficas
            return { x: lon, y: lat, system: toSystem.name };
        }
    }

    /**
     * Detecta automaticamente a zona UTM
     */
    detectUTMZone(longitude, latitude) {
        const zoneNumber = Math.floor((longitude + 180) / 6) + 1;
        const hemisphere = latitude >= 0 ? 'N' : 'S';
        return `${zoneNumber}${hemisphere}`;
    }

    /**
     * Valida coordenadas
     */
    validateCoordinates(x, y, system) {
        const errors = [];

        // Validação básica
        if (isNaN(x) || isNaN(y)) {
            errors.push('Coordenadas devem ser numéricas');
        }

        if (system && system.name.includes('UTM')) {
            // Validação específica para UTM
            if (x < 100000 || x > 999999) {
                errors.push('Easting UTM fora do intervalo válido (100000-999999)');
            }
            if (y < 0 || y > 10000000) {
                errors.push('Northing UTM fora do intervalo válido (0-10000000)');
            }
        } else {
            // Validação para coordenadas geográficas
            if (x < -180 || x > 180) {
                errors.push('Longitude fora do intervalo válido (-180 a 180)');
            }
            if (y < -90 || y > 90) {
                errors.push('Latitude fora do intervalo válido (-90 a 90)');
            }
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Formata coordenadas para exibição
     */
    formatCoordinates(x, y, system, precision = 6) {
        if (system && system.name.includes('UTM')) {
            return {
                formatted: `E: ${x.toFixed(precision)} m, N: ${y.toFixed(precision)} m`,
                easting: x.toFixed(precision),
                northing: y.toFixed(precision),
                type: 'UTM'
            };
        } else {
            // Formata como graus decimais
            return {
                formatted: `Lon: ${x.toFixed(precision)}°, Lat: ${y.toFixed(precision)}°`,
                longitude: x.toFixed(precision),
                latitude: y.toFixed(precision),
                type: 'Geographic'
            };
        }
    }

    /**
     * Converte graus decimais para DMS
     */
    decimalToDMS(decimal, isLongitude = false) {
        const absolute = Math.abs(decimal);
        const degrees = Math.floor(absolute);
        const minutesNotTruncated = (absolute - degrees) * 60;
        const minutes = Math.floor(minutesNotTruncated);
        const seconds = ((minutesNotTruncated - minutes) * 60).toFixed(2);

        const direction = isLongitude ? 
            (decimal >= 0 ? 'E' : 'W') : 
            (decimal >= 0 ? 'N' : 'S');

        return {
            degrees,
            minutes,
            seconds: parseFloat(seconds),
            direction,
            dmsString: `${degrees}° ${minutes}' ${seconds}" ${direction}`
        };
    }

    /**
     * Converte DMS para graus decimais
     */
    dmsToDecimal(degrees, minutes, seconds, direction) {
        let decimal = degrees + minutes / 60 + seconds / 3600;
        
        if (direction === 'W' || direction === 'S') {
            decimal = -decimal;
        }
        
        return decimal;
    }

    /**
     * Obtém informações do sistema
     */
    getSystemInfo(systemName) {
        return this.systems[systemName] || null;
    }

    /**
     * Lista todos os sistemas disponíveis
     */
    getAvailableSystems() {
        return Object.keys(this.systems).map(key => ({
            id: key,
            name: this.systems[key].name,
            datum: this.systems[key].datum,
            ellipsoid: this.systems[key].ellipsoid,
            epsg: this.systems[key].epsg
        }));
    }

    /**
     * Lista todas as zonas UTM
     */
    getUTMZones() {
        return Object.keys(this.utmZones).map(zone => ({
            id: zone,
            centralMeridian: this.utmZones[zone].centralMeridian,
            description: `Fuso ${zone} - Meridiano Central ${this.utmZones[zone].centralMeridian}°`
        }));
    }
}

module.exports = CoordinateSystem;
