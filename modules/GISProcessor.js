/**
 * Processador GIS - Sistema de Informações Geográficas
 * Baseado nas funcionalidades GIS do Métrica TOPO
 */

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

class GISProcessor {
    constructor() {
        this.supportedFormats = ['.shp', '.dbf', '.shx', '.prj', '.qpj', '.csv', '.geojson', '.kml'];
        this.coordinateSystems = new Map();
        this.initializeCoordinateSystems();
    }

    initializeCoordinateSystems() {
        // Sistemas de coordenadas baseados no Métrica TOPO
        this.coordinateSystems.set('4326', {
            name: 'WGS 84 Geographic',
            type: 'geographic',
            datum: 'WGS84',
            units: 'degrees'
        });

        this.coordinateSystems.set('31982', {
            name: 'UTM SIRGAS 2000 Zone 22S',
            type: 'projected',
            datum: 'SIRGAS2000',
            units: 'meters',
            zone: 22,
            hemisphere: 'S'
        });

        this.coordinateSystems.set('29182', {
            name: 'UTM SAD 69 Zone 22S',
            type: 'projected',
            datum: 'SAD69',
            units: 'meters',
            zone: 22,
            hemisphere: 'S'
        });
    }

    async processFile(filePath, gisType) {
        const ext = path.extname(filePath).toLowerCase();
        const basename = path.basename(filePath, ext);
        
        if (!this.supportedFormats.includes(ext)) {
            throw new Error(`Formato GIS não suportado: ${ext}`);
        }

        const result = {
            name: basename,
            path: filePath,
            type: gisType || this.detectType(ext),
            features: [],
            metadata: {},
            coordinateSystem: null,
            bounds: null,
            statistics: {}
        };

        try {
            switch (ext) {
                case '.shp':
                    return await this.processShapefile(filePath, result);
                case '.dbf':
                    return await this.processDBF(filePath, result);
                case '.prj':
                case '.qpj':
                    return await this.processProjection(filePath, result);
                case '.csv':
                    return await this.processCSV(filePath, result);
                case '.geojson':
                    return await this.processGeoJSON(filePath, result);
                case '.kml':
                    return await this.processKML(filePath, result);
                default:
                    throw new Error(`Processamento não implementado para: ${ext}`);
            }
        } catch (error) {
            throw new Error(`Erro ao processar arquivo GIS: ${error.message}`);
        }
    }

    async processShapefile(filePath, result) {
        try {
            const shpPath = filePath;
            const dbfPath = filePath.replace('.shp', '.dbf');
            const prjPath = filePath.replace('.shp', '.prj');
            
            // Ler arquivo SHP (simplificado - em produção usar biblioteca como shapefile-js)
            const shpBuffer = fs.readFileSync(shpPath);
            const features = this.parseShapefile(shpBuffer);
            
            // Ler arquivo DBF para atributos
            let attributes = {};
            if (fs.existsSync(dbfPath)) {
                const dbfBuffer = fs.readFileSync(dbfPath);
                attributes = this.parseDBF(dbfBuffer);
            }
            
            // Combinar geometrias com atributos
            result.features = features.map((feature, index) => ({
                ...feature,
                properties: attributes[index] || {},
                id: index + 1
            }));
            
            // Ler sistema de coordenadas
            if (fs.existsSync(prjPath)) {
                const prjContent = fs.readFileSync(prjPath, 'utf8');
                result.coordinateSystem = this.parseProjectionFile(prjContent);
            }
            
            // Calcular estatísticas
            result.statistics = this.calculateGISStatistics(result.features);
            result.bounds = this.calculateGISBounds(result.features);
            result.metadata = this.extractShapefileMetadata(shpBuffer);
            
            return result;
        } catch (error) {
            throw new Error(`Erro ao processar Shapefile: ${error.message}`);
        }
    }

    async processDBF(filePath, result) {
        try {
            const dbfBuffer = fs.readFileSync(filePath);
            const records = this.parseDBF(dbfBuffer);
            
            result.type = 'DBF Attributes';
            result.features = records.map((record, index) => ({
                type: 'Feature',
                geometry: null,
                properties: record,
                id: index + 1
            }));
            
            result.statistics = {
                totalRecords: records.length,
                fields: Object.keys(records[0] || {}).length
            };
            
            return result;
        } catch (error) {
            throw new Error(`Erro ao processar DBF: ${error.message}`);
        }
    }

    async processProjection(filePath, result) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            result.type = 'Projection Definition';
            result.coordinateSystem = this.parseProjectionFile(content);
            result.metadata = {
                format: path.extname(filePath).substring(1).toUpperCase(),
                content: content
            };
            
            return result;
        } catch (error) {
            throw new Error(`Erro ao processar projeção: ${error.message}`);
        }
    }

    async processCSV(filePath, result) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const lines = content.split('\n').filter(line => line.trim());
            
            if (lines.length === 0) {
                throw new Error('Arquivo CSV vazio');
            }
            
            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
            const features = [];
            
            // Detectar colunas de coordenadas
            const latCol = this.findCoordinateColumn(headers, ['lat', 'latitude', 'y']);
            const lonCol = this.findCoordinateColumn(headers, ['lon', 'lng', 'longitude', 'x']);
            
            for (let i = 1; i < lines.length; i++) {
                const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
                if (values.length === headers.length) {
                    const properties = {};
                    headers.forEach((header, index) => {
                        properties[header] = values[index];
                    });
                    
                    const feature = {
                        type: 'Feature',
                        geometry: null,
                        properties: properties,
                        id: i
                    };
                    
                    // Criar geometria se houver coordenadas
                    if (latCol && lonCol && properties[latCol] && properties[lonCol]) {
                        feature.geometry = {
                            type: 'Point',
                            coordinates: [
                                parseFloat(properties[lonCol]),
                                parseFloat(properties[latCol])
                            ]
                        };
                    }
                    
                    features.push(feature);
                }
            }
            
            result.features = features;
            result.statistics = {
                totalFeatures: features.length,
                withGeometry: features.filter(f => f.geometry).length,
                fields: headers.length
            };
            
            if (features.some(f => f.geometry)) {
                result.bounds = this.calculateGISBounds(features.filter(f => f.geometry));
            }
            
            return result;
        } catch (error) {
            throw new Error(`Erro ao processar CSV: ${error.message}`);
        }
    }

    // Métodos de parsing simplificados
    parseShapefile(buffer) {
        // Parser simplificado de Shapefile
        const features = [];
        
        // Cabeçalho Shapefile (100 bytes)
        const fileCode = buffer.readInt32BE(0);
        const fileLength = buffer.readInt32BE(24);
        const version = buffer.readInt32LE(28);
        const shapeType = buffer.readInt32LE(32);
        
        // Bounding box
        const minX = buffer.readDoubleLE(36);
        const minY = buffer.readDoubleLE(44);
        const maxX = buffer.readDoubleLE(52);
        const maxY = buffer.readDoubleLE(60);
        
        let offset = 100;
        
        while (offset < buffer.length) {
            const recordNumber = buffer.readInt32BE(offset);
            const contentLength = buffer.readInt32BE(offset + 4);
            const recordShapeType = buffer.readInt32LE(offset + 8);
            
            if (recordShapeType === 1) { // Point
                const x = buffer.readDoubleLE(offset + 12);
                const y = buffer.readDoubleLE(offset + 20);
                
                features.push({
                    type: 'Feature',
                    geometry: {
                        type: 'Point',
                        coordinates: [x, y]
                    },
                    properties: {}
                });
                
                offset += 8 + contentLength * 2;
            } else {
                // Pular outros tipos por enquanto
                break;
            }
        }
        
        return features;
    }

    parseDBF(buffer) {
        // Parser simplificado de DBF
        const records = [];
        
        // Cabeçalho DBF
        const fileType = buffer[0];
        const lastUpdate = buffer.slice(1, 4);
        const recordCount = buffer.readInt32LE(4);
        const headerSize = buffer.readInt16LE(8);
        const recordSize = buffer.readInt16LE(10);
        
        // Ler descrição dos campos
        let offset = 32;
        const fields = [];
        
        while (offset < headerSize - 1) {
            if (buffer[offset] === 0x0D) break;
            
            const name = buffer.slice(offset, offset + 11).toString('ascii').replace(/\0/g, '');
            const type = String.fromCharCode(buffer[offset + 11]);
            const length = buffer[offset + 16];
            
            fields.push({ name, type, length });
            offset += 32;
        }
        
        // Ler registros
        offset = headerSize;
        for (let i = 0; i < recordCount; i++) {
            if (buffer[offset] === 0x20) { // Registro não deletado
                const record = {};
                let fieldOffset = 1;
                
                for (const field of fields) {
                    const value = buffer.slice(offset + fieldOffset, offset + fieldOffset + field.length)
                        .toString('ascii').trim();
                    record[field.name] = value;
                    fieldOffset += field.length;
                }
                
                records.push(record);
            }
            offset += recordSize;
        }
        
        return records;
    }

    parseProjectionFile(content) {
        // Parser de arquivo de projeção (WKT)
        const epsgMatch = content.match(/AUTHORITY\[\"EPSG\",\"(\d+)\"\]/);
        const datumMatch = content.match(/DATUM\[\"([^\"]+)\"/);
        const projectionMatch = content.match(/PROJECTION\[\"([^\"]+)\"/);
        
        const epsg = epsgMatch ? parseInt(epsgMatch[1]) : null;
        const datum = datumMatch ? datumMatch[1] : null;
        const projection = projectionMatch ? projectionMatch[1] : null;
        
        return {
            epsg: epsg,
            datum: datum,
            projection: projection,
            wkt: content,
            system: this.coordinateSystems.get(epsg?.toString()) || null
        };
    }

    // Métodos utilitários
    detectType(ext) {
        const types = {
            '.shp': 'Shapefile',
            '.dbf': 'DBF Attributes',
            '.prj': 'Projection',
            '.qpj': 'Projection',
            '.csv': 'CSV Data',
            '.geojson': 'GeoJSON',
            '.kml': 'KML'
        };
        return types[ext] || 'Unknown';
    }

    findCoordinateColumn(headers, possibleNames) {
        for (const name of possibleNames) {
            const found = headers.find(h => h.toLowerCase().includes(name.toLowerCase()));
            if (found) return found;
        }
        return null;
    }

    calculateGISStatistics(features) {
        const stats = {
            totalFeatures: features.length,
            geometryTypes: {},
            withGeometry: 0,
            withoutGeometry: 0
        };
        
        features.forEach(feature => {
            if (feature.geometry) {
                stats.withGeometry++;
                const type = feature.geometry.type;
                stats.geometryTypes[type] = (stats.geometryTypes[type] || 0) + 1;
            } else {
                stats.withoutGeometry++;
            }
        });
        
        return stats;
    }

    calculateGISBounds(features) {
        if (features.length === 0) return null;
        
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;
        
        features.forEach(feature => {
            if (feature.geometry && feature.geometry.coordinates) {
                const coords = feature.geometry.coordinates;
                
                if (feature.geometry.type === 'Point') {
                    minX = Math.min(minX, coords[0]);
                    minY = Math.min(minY, coords[1]);
                    maxX = Math.max(maxX, coords[0]);
                    maxY = Math.max(maxY, coords[1]);
                }
                // Adicionar outros tipos de geometria
            }
        });
        
        return {
            min: [minX, minY],
            max: [maxX, maxY],
            width: maxX - minX,
            height: maxY - minY
        };
    }

    extractShapefileMetadata(buffer) {
        const version = buffer.readInt32LE(28);
        const shapeType = buffer.readInt32LE(32);
        
        return {
            version: version,
            shapeType: this.getShapeTypeName(shapeType),
            fileSize: buffer.length
        };
    }

    getShapeTypeName(type) {
        const types = {
            0: 'Null',
            1: 'Point',
            3: 'Polyline',
            5: 'Polygon',
            8: 'MultiPoint',
            11: 'PointZ',
            13: 'PolylineZ',
            15: 'PolygonZ',
            18: 'MultiPointZ'
        };
        return types[type] || 'Unknown';
    }

    // Conversão de coordenadas
    async transformCoordinates(features, fromEPSG, toEPSG) {
        // Implementar transformação de coordenadas
        // Em produção usar biblioteca como proj4js
        
        const fromSystem = this.coordinateSystems.get(fromEPSG.toString());
        const toSystem = this.coordinateSystems.get(toEPSG.toString());
        
        if (!fromSystem || !toSystem) {
            throw new Error('Sistema de coordenadas não suportado');
        }
        
        return features.map(feature => {
            if (feature.geometry && feature.geometry.type === 'Point') {
                const [x, y] = feature.geometry.coordinates;
                const transformed = this.transformPoint(x, y, fromSystem, toSystem);
                
                return {
                    ...feature,
                    geometry: {
                        ...feature.geometry,
                        coordinates: [transformed.x, transformed.y]
                    }
                };
            }
            return feature;
        });
    }

    transformPoint(x, y, fromSystem, toSystem) {
        // Transformação simplificada
        if (fromSystem.type === 'geographic' && toSystem.type === 'projected') {
            // Geographic to UTM (simplificado)
            return this.geographicToUTM(x, y, toSystem);
        } else if (fromSystem.type === 'projected' && toSystem.type === 'geographic') {
            // UTM to Geographic (simplificado)
            return this.utmToGeographic(x, y, fromSystem);
        }
        
        return { x, y };
    }

    geographicToUTM(lon, lat, utmSystem) {
        // Conversão simplificada
        const zone = utmSystem.zone || 22;
        const falseEasting = 500000;
        const falseNorthing = lat < 0 ? 10000000 : 0;
        
        const east = (lon * 111320 * Math.cos(lat * Math.PI / 180)) + falseEasting;
        const north = (lat * 110540) + falseNorthing;
        
        return { x: east, y: north };
    }

    utmToGeographic(east, north, utmSystem) {
        // Conversão simplificada
        const falseEasting = 500000;
        const falseNorthing = utmSystem.hemisphere === 'S' ? 10000000 : 0;
        
        const x = east - falseEasting;
        const y = north - falseNorthing;
        
        const lon = x / (111320 * Math.cos(y * Math.PI / 180 / 110540));
        const lat = y / 110540;
        
        return { x: lon, y: lat };
    }

    // Exportar para GeoJSON
    exportToGeoJSON(features, outputPath) {
        const geoJSON = {
            type: 'FeatureCollection',
            features: features
        };
        
        fs.writeFileSync(outputPath, JSON.stringify(geoJSON, null, 2));
        return outputPath;
    }

    // Exportar para KML
    exportToKML(features, outputPath) {
        let kml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        kml += '<kml xmlns="http://www.opengis.net/kml/2.2">\n';
        kml += '<Document>\n';
        
        features.forEach(feature => {
            if (feature.geometry && feature.geometry.type === 'Point') {
                const [lon, lat] = feature.geometry.coordinates;
                kml += '<Placemark>\n';
                kml += `<name>${feature.properties.name || feature.id}</name>\n`;
                kml += '<Point>\n';
                kml += `<coordinates>${lon},${lat},0</coordinates>\n`;
                kml += '</Point>\n';
                kml += '</Placemark>\n';
            }
        });
        
        kml += '</Document>\n';
        kml += '</kml>\n';
        
        fs.writeFileSync(outputPath, kml);
        return outputPath;
    }
}

module.exports = GISProcessor;
