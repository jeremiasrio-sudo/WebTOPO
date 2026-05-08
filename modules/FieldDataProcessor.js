/**
 * Processador de Dados de Campo
 * Baseado nos formatos de coletores do Métrica TOPO
 */

const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

class FieldDataProcessor {
    constructor(database) {
        this.db = database;
        this.supportedFormats = [
            'sigmas',      // Formato SIGMAS (Nome, X, Y, Z, Descrição)
            'csv',         // CSV genérico
            'txt',         // Arquivos de texto delimitados
            'gsi',         // Formato GSI (Leica)
            'sdr',         // Formato SDR (Topcon)
            'idx',         // Formato IDX (Leica)
            'dat',         // Formato DAT genérico
            'm21',         // Formato M21 (Gowin)
            'mmk'          // Formato MMK (Trimble)
        ];
    }

    async processData(projectId, data, dataType) {
        const result = {
            processed: 0,
            errors: [],
            warnings: []
        };

        try {
            switch (dataType.toLowerCase()) {
                case 'sigmas':
                    return await this.processSigmasFormat(projectId, data);
                case 'csv':
                    return await this.processCSVFormat(projectId, data);
                case 'txt':
                    return await this.processTXTFormat(projectId, data);
                case 'gsi':
                    return await this.processGSIFormat(projectId, data);
                case 'sdr':
                    return await this.processSDRFormat(projectId, data);
                case 'coordinates':
                    return await this.processCoordinatesFormat(projectId, data);
                default:
                    result.errors.push(`Formato não suportado: ${dataType}`);
                    return result;
            }
        } catch (error) {
            result.errors.push(`Erro no processamento: ${error.message}`);
            return result;
        }
    }

    async processSigmasFormat(projectId, data) {
        const result = { processed: 0, errors: [], warnings: [] };
        
        // Se for arquivo, ler o conteúdo
        if (typeof data === 'string' && fs.existsSync(data)) {
            const content = fs.readFileSync(data, 'utf8');
            data = this.parseTabDelimited(content);
        }

        const insert = this.db.prepare(`
            INSERT INTO points (project_id, name, north, east, elevation, sigma_x, sigma_y, sigma_z, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (let i = 0; i < data.length; i++) {
            try {
                const row = data[i];
                if (!row || !row.Nome || !row['Malha Norte (m)'] || !row['Malha Este (m)']) {
                    continue;
                }

                const point = {
                    name: row.Nome.toString().trim(),
                    north: parseFloat(row['Malha Norte (m)']),
                    east: parseFloat(row['Malha Este (m)']),
                    elevation: parseFloat(row['Elevação (m)']) || 0,
                    sigma_x: parseFloat(row['SigmaX (m)']) || 0,
                    sigma_y: parseFloat(row['SigmaY (m)']) || 0,
                    sigma_z: parseFloat(row['SigmaZ (m)']) || 0,
                    description: row.Descrição || ''
                };

                insert.run(
                    projectId,
                    point.name,
                    point.north,
                    point.east,
                    point.elevation,
                    point.sigma_x,
                    point.sigma_y,
                    point.sigma_z,
                    point.description
                );

                result.processed++;
            } catch (error) {
                result.errors.push(`Linha ${i + 1}: ${error.message}`);
            }
        }

        return result;
    }

    async processCSVFormat(projectId, data) {
        const result = { processed: 0, errors: [], warnings: [] };
        
        // Se for arquivo CSV
        if (typeof data === 'string' && fs.existsSync(data)) {
            const workbook = XLSX.readFile(data);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            data = XLSX.utils.sheet_to_json(worksheet);
        }

        const insert = this.db.prepare(`
            INSERT INTO points (project_id, name, north, east, elevation, description)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        for (let i = 0; i < data.length; i++) {
            try {
                const row = data[i];
                
                // Detectar colunas automaticamente
                const nameCol = this.findColumn(row, ['name', 'nome', 'point', 'ponto', 'estação']);
                const northCol = this.findColumn(row, ['north', 'norte', 'y', 'latitude', 'lat']);
                const eastCol = this.findColumn(row, ['east', 'leste', 'x', 'longitude', 'lon', 'lng']);
                const elevCol = this.findColumn(row, ['elevation', 'elevacao', 'z', 'altitude', 'alt']);
                const descCol = this.findColumn(row, ['description', 'descricao', 'obs', 'observacao']);

                if (!nameCol || !northCol || !eastCol) {
                    result.warnings.push(`Linha ${i + 1}: Colunas essenciais não encontradas`);
                    continue;
                }

                const point = {
                    name: row[nameCol].toString().trim(),
                    north: this.parseCoordinate(row[northCol]),
                    east: this.parseCoordinate(row[eastCol]),
                    elevation: elevCol ? this.parseCoordinate(row[elevCol]) : 0,
                    description: descCol ? row[descCol] : ''
                };

                insert.run(
                    projectId,
                    point.name,
                    point.north,
                    point.east,
                    point.elevation,
                    point.description
                );

                result.processed++;
            } catch (error) {
                result.errors.push(`Linha ${i + 1}: ${error.message}`);
            }
        }

        return result;
    }

    async processCoordinatesFormat(projectId, data) {
        const result = { processed: 0, errors: [], warnings: [] };
        
        // Processar formato de coordenadas geográficas (lat/long)
        if (typeof data === 'string' && fs.existsSync(data)) {
            const content = fs.readFileSync(data, 'utf8');
            data = this.parseCSV(content);
        }

        const insert = this.db.prepare(`
            INSERT INTO points (project_id, name, north, east, elevation, description, point_type)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        for (let i = 0; i < data.length; i++) {
            try {
                const row = data[i];
                
                if (!row || !row['Coordenada X'] || !row['Coordenada Y']) {
                    continue;
                }

                // Converter coordenadas geográficas para UTM (simplificado)
                const coord = this.convertGeoToUTM(
                    row['Coordenada Y'], // Latitude
                    row['Coordenada X']  // Longitude
                );

                const point = {
                    name: `P${i + 1}`,
                    north: coord.north,
                    east: coord.east,
                    elevation: 0,
                    description: `Coord: ${row['Coordenada X']}, ${row['Coordenada Y']}`,
                    point_type: 'GEO'
                };

                insert.run(
                    projectId,
                    point.name,
                    point.north,
                    point.east,
                    point.elevation,
                    point.description,
                    point.point_type
                );

                result.processed++;
            } catch (error) {
                result.errors.push(`Linha ${i + 1}: ${error.message}`);
            }
        }

        return result;
    }

    async processGSIFormat(projectId, data) {
        const result = { processed: 0, errors: [], warnings: [] };
        
        if (typeof data === 'string' && fs.existsSync(data)) {
            const content = fs.readFileSync(data, 'utf8');
            data = this.parseGSI(content);
        }

        const insert = this.db.prepare(`
            INSERT INTO points (project_id, name, north, east, elevation, description, point_type)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        for (let i = 0; i < data.length; i++) {
            try {
                const point = data[i];
                
                insert.run(
                    projectId,
                    point.name,
                    point.north,
                    point.east,
                    point.elevation,
                    point.description || '',
                    'GSI'
                );

                result.processed++;
            } catch (error) {
                result.errors.push(`Ponto ${i + 1}: ${error.message}`);
            }
        }

        return result;
    }

    // Métodos auxiliares
    parseTabDelimited(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const headers = lines[0].split('\t').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split('\t').map(v => v.trim());
            if (values.length === headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index];
                });
                data.push(row);
            }
        }

        return data;
    }

    parseCSV(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
            if (values.length === headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index];
                });
                data.push(row);
            }
        }

        return data;
    }

    parseGSI(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const points = [];
        let currentPoint = null;

        for (const line of lines) {
            if (line.startsWith('41')) {
                // Código de ponto
                if (currentPoint) {
                    points.push(currentPoint);
                }
                currentPoint = {
                    name: line.substring(8).trim(),
                    north: 0,
                    east: 0,
                    elevation: 0,
                    description: ''
                };
            } else if (line.startsWith('85') && currentPoint) {
                // Coordenada Y (Norte)
                currentPoint.north = parseFloat(line.substring(8)) / 100000;
            } else if (line.startsWith('86') && currentPoint) {
                // Coordenada X (Leste)
                currentPoint.east = parseFloat(line.substring(8)) / 100000;
            } else if (line.startsWith('87') && currentPoint) {
                // Elevação
                currentPoint.elevation = parseFloat(line.substring(8)) / 1000;
            }
        }

        if (currentPoint) {
            points.push(currentPoint);
        }

        return points;
    }

    findColumn(row, possibleNames) {
        for (const name of possibleNames) {
            if (row.hasOwnProperty(name)) {
                return name;
            }
        }
        return null;
    }

    parseCoordinate(value) {
        if (typeof value === 'number') return value;
        
        // Remove formatação e converte
        const cleanValue = value.toString().replace(/[^\d\.\-\+]/g, '');
        return parseFloat(cleanValue) || 0;
    }

    convertGeoToUTM(lat, lon) {
        // Conversão simplificada (aproximada)
        // Em um sistema real, usar biblioteca como proj4js
        
        const latNum = this.parseDMSToDD(lat);
        const lonNum = this.parseDMSToDD(lon);
        
        // Fuso 22 (Brasil)
        const zone = 22;
        const k0 = 0.9996;
        
        // Cálculos simplificados
        const falseEasting = 500000;
        const falseNorthing = latNum < 0 ? 10000000 : 0;
        
        // Aproximação para UTM
        const east = (lonNum * 111320 * Math.cos(latNum * Math.PI / 180)) + falseEasting;
        const north = (latNum * 110540) + falseNorthing;
        
        return { north, east };
    }

    parseDMSToDD(dms) {
        // Converter DMS (Graus Minutos Segundos) para Decimal Degrees
        if (typeof dms === 'number') return dms;
        
        const clean = dms.toString().trim();
        
        // Formato: 49 10 42.862 W
        const parts = clean.match(/(\d+)\s+(\d+)\s+([\d\.]+)\s*([NSEW])/i);
        if (parts) {
            const degrees = parseInt(parts[1]);
            const minutes = parseInt(parts[2]);
            const seconds = parseFloat(parts[3]);
            const direction = parts[4].toUpperCase();
            
            let decimal = degrees + minutes / 60 + seconds / 3600;
            if (direction === 'S' || direction === 'W') {
                decimal = -decimal;
            }
            
            return decimal;
        }
        
        return parseFloat(clean) || 0;
    }
}

module.exports = FieldDataProcessor;
