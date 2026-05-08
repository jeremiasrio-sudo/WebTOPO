const fs = require('fs');
const path = require('path');
const readline = require('readline');

/**
 * Parser de dados de coletores topográficos
 * Suporta: GSI, DAT (Stonex), SDR (Topcon), CSV ASCII, INCRA
 */
class CollectorParser {
    constructor() {
        this.supportedFormats = {
            '.gsi': 'gsi',
            '.GSI': 'gsi',
            '.dat': 'dat',
            '.DAT': 'dat',
            '.sdr': 'sdr',
            '.SDR': 'sdr',
            '.csv': 'csv',
            '.CSV': 'csv',
            '.txt': 'ascii',
            '.TXT': 'ascii'
        };
    }

    /**
     * Detecta e parseia arquivo de coletor
     */
    async parse(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        
        // Para CSV/TXT, sempre tenta detectar pelo conteúdo primeiro (INCRA, ASCII, etc)
        if (ext === '.csv' || ext === '.txt') {
            const detected = await this.detectFormat(filePath);
            if (detected && detected !== 'csv') {
                return this.parseByFormat(filePath, detected);
            }
        }
        
        const format = this.supportedFormats[ext];
        
        if (!format) {
            // Tenta detectar pelo conteúdo
            const detected = await this.detectFormat(filePath);
            if (!detected) {
                throw new Error(`Formato não suportado: ${ext}`);
            }
            return this.parseByFormat(filePath, detected);
        }
        
        return this.parseByFormat(filePath, format);
    }

    /**
     * Detecta formato pelo conteúdo do arquivo
     */
    async detectFormat(filePath) {
        const content = await this.readFirstLines(filePath, 10);
        const sample = content.join('\n');
        
        // Detecta GSI (campos posicionais com * ou # no início)
        if (sample.match(/^[*#]\d{2,}/m)) {
            return 'gsi';
        }
        
        // Detecta DAT Stonex (linhas começando com A, B, E)
        if (sample.match(/^[ABE],/m)) {
            return 'dat';
        }
        
        // Detecta SDR (linhas começando com códigos numéricos de 2 dígitos)
        if (sample.match(/^\d{2}[A-Z]{2}/m)) {
            return 'sdr';
        }
        
        // Detecta CSV INCRA (formato "graus minutos segundos D")
        // Padrão: "49 10 42.862 W","24 18 6.039 S"
        if (sample.match(/\d+\s+\d+\s+\d+\.?\d*\s*[NSWE]/)) {
            return 'incra';
        }
        
        // Detecta ASCII simples (X,Y,Z ou Nome,X,Y,Z)
        if (sample.match(/^[^,]+,[^,]+,[^,]+,/)) {
            return 'ascii';
        }
        
        return null;
    }

    /**
     * Parseia arquivo pelo formato detectado
     */
    async parseByFormat(filePath, format) {
        switch (format) {
            case 'gsi':
                return this.parseGSI(filePath);
            case 'dat':
                return this.parseDAT(filePath);
            case 'sdr':
                return this.parseSDR(filePath);
            case 'csv':
                return this.parseCSV(filePath);
            case 'incra':
                return this.parseINCRA(filePath);
            case 'ascii':
                return this.parseASCII(filePath);
            default:
                throw new Error(`Parser não implementado para: ${format}`);
        }
    }

    /**
     * Parseia formato GSI (GEOMax, Leica, Sanding)
     * Formato: *IIIIII+00000000000000PPPP CC... dados
     */
    async parseGSI(filePath) {
        const lines = await this.readAllLines(filePath);
        const points = [];
        const metadata = {
            format: 'GSI',
            equipment: null,
            station: null,
            prismHeight: 0,
            instrumentHeight: 0
        };
        
        let currentStation = null;
        let pointNumber = 1;
        
        for (const line of lines) {
            if (!line.trim()) continue;
            
            // Identifica bloco de dados (* ou #)
            const isBlockStart = line.startsWith('*') || line.startsWith('#');
            if (!isBlockStart) continue;
            
            // Parseia campos posicionais
            // Formato: WII+00000000000000 onde W=*,# e II=código do campo
            const fields = this.parseGSIFields(line);
            
            // Identifica tipo de registro
            if (fields['11'] || fields['41']) {
                // Ponto medido ou coordenada
                const point = {
                    id: pointNumber++,
                    name: fields['11'] || fields['41'] || `P${pointNumber}`,
                    x: this.parseGSICoordinate(fields['21']),
                    y: this.parseGSICoordinate(fields['22']),
                    z: this.parseGSICoordinate(fields['31']),
                    code: fields['51'] || fields['71'] || '',
                    station: currentStation,
                    horizontalAngle: this.parseGSIAngle(fields['32']),
                    verticalAngle: this.parseGSIAngle(fields['33']),
                    slopeDistance: this.parseGSIDistance(fields['34']),
                    horizontalDistance: this.parseGSIDistance(fields['35']),
                    prismHeight: this.parseGSIDistance(fields['87']) || metadata.prismHeight,
                    instrumentHeight: this.parseGSIDistance(fields['88']) || metadata.instrumentHeight,
                    raw: line.substring(0, 100) // Primeiros 100 chars para debug
                };
                
                if (point.x || point.y || point.z) {
                    points.push(point);
                }
            }
            
            // Atualiza estação atual (campo 16 ou 42)
            if (fields['16'] || fields['42']) {
                currentStation = fields['16'] || fields['42'];
                metadata.station = currentStation;
            }
        }
        
        return {
            format: 'GSI',
            metadata,
            points,
            statistics: this.calculateStatistics(points)
        };
    }

    /**
     * Extrai campos de uma linha GSI
     */
    parseGSIFields(line) {
        const fields = {};
        let pos = 1; // Pula o * ou # inicial
        
        while (pos < line.length - 16) {
            const fieldCode = line.substring(pos, pos + 2);
            const infoCode = line.substring(pos + 2, pos + 6);
            const sign = line.substring(pos + 6, pos + 7);
            const value = line.substring(pos + 7, pos + 23);
            
            if (fieldCode && value) {
                const signedValue = sign === '-' ? `-${value}` : value;
                fields[fieldCode] = signedValue.trim();
            }
            
            pos += 24; // Cada campo tem 24 caracteres
        }
        
        return fields;
    }

    /**
     * Converte valor GSI para coordenada (remove zeros à esquerda, aplica escala)
     * GSI usa escala 1:1000 para coordenadas (3 decimais de metros)
     */
    parseGSICoordinate(value) {
        if (!value) return null;
        const num = parseFloat(value);
        if (isNaN(num)) return null;
        // GSI usa escala 1:1000 para coordenadas (3 casas decimais)
        return num / 1000;
    }

    /**
     * Converte ângulo GSI (gon/grados ou graus decimais)
     */
    parseGSIAngle(value) {
        if (!value) return null;
        const num = parseFloat(value);
        if (isNaN(num)) return null;
        return num / 100000; // Escala padrão para ângulos
    }

    /**
     * Converte distância GSI
     */
    parseGSIDistance(value) {
        if (!value) return null;
        const num = parseFloat(value);
        if (isNaN(num)) return null;
        return num / 10000; // Escala padrão para distâncias em metros
    }

    /**
     * Parseia formato DAT (Stonex)
     * Formato: TIPO,NOME,X,Y,Z,ALTURA_INSTRUMENTO,CODIGO
     * Tipo A = Coordenada fixa
     * Tipo B = Ponto medido/coordenada calculada
     * Tipo E = Estação ocupada
     */
    async parseDAT(filePath) {
        const lines = await this.readAllLines(filePath);
        const points = [];
        const stations = [];
        const metadata = {
            format: 'DAT (Stonex)',
            projectName: null,
            totalPoints: 0
        };
        
        let currentStation = null;
        let pointNumber = 1;
        
        for (const line of lines) {
            if (!line.trim()) continue;
            
            const parts = line.split(',').map(p => p.trim());
            const type = parts[0];
            
            // Cabeçalho do projeto
            if (type === ' CADENCAI' || type === 'CADENCAI') {
                metadata.projectName = parts[1] || 'Projeto';
                continue;
            }
            
            switch (type) {
                case 'A': // Coordenada fixa/conhecida
                    points.push({
                        id: pointNumber++,
                        name: parts[1],
                        x: parseFloat(parts[2]),
                        y: parseFloat(parts[3]),
                        z: parseFloat(parts[4]),
                        type: 'fixed',
                        isStation: true,
                        raw: line
                    });
                    break;
                    
                case 'B': // Ponto medido/calculado
                    points.push({
                        id: pointNumber++,
                        name: parts[1],
                        x: parseFloat(parts[2]),
                        y: parseFloat(parts[3]),
                        z: parseFloat(parts[4]),
                        instrumentHeight: parseFloat(parts[5]) || 0,
                        code: parts[6] || '',
                        type: 'measured',
                        station: currentStation,
                        raw: line
                    });
                    break;
                    
                case 'E': // Estação ocupada
                    currentStation = {
                        name: parts[1],
                        x: parseFloat(parts[2]) || 0,
                        y: parseFloat(parts[3]) || 0,
                        instrumentHeight: parseFloat(parts[4]) || 0,
                        code: parts[5] || '',
                        backsight: parts[6] || null
                    };
                    stations.push(currentStation);
                    break;
            }
        }
        
        metadata.totalPoints = points.length;
        metadata.totalStations = stations.length;
        
        return {
            format: 'DAT (Stonex)',
            metadata,
            points,
            stations,
            statistics: this.calculateStatistics(points)
        };
    }

    /**
     * Parseia formato SDR (Topcon)
     * Formato de registros com códigos de 2 dígitos
     */
    async parseSDR(filePath) {
        const lines = await this.readAllLines(filePath);
        const points = [];
        const metadata = {
            format: 'SDR (Topcon)',
            equipment: null,
            software: null,
            date: null,
            jobName: null
        };
        
        let currentStation = null;
        let pointNumber = 1;
        
        for (const line of lines) {
            if (!line.trim()) continue;
            
            const recordType = line.substring(0, 2);
            const data = line.substring(2).trim();
            
            switch (recordType) {
                case '00': // Cabeçalho/versão
                    metadata.software = data;
                    break;
                    
                case '10': // Nome do trabalho
                    metadata.jobName = data;
                    break;
                    
                case '01': // Identificação do equipamento
                    metadata.equipment = data;
                    break;
                    
                case '02': // Estação (TP)
                    const tpParts = data.split(/\s+/);
                    // Extrai coordenada de campo que pode ter letras (ex: J87953712.076 -> 7953712.076)
                    const xStr = tpParts[1] || '';
                    const xMatch = xStr.match(/(\d+\.?\d*)/);
                    currentStation = {
                        name: tpParts[0] || 'EST',
                        x: xMatch ? parseFloat(xMatch[1]) : 0,
                        y: parseFloat(tpParts[2]) || 0,
                        z: parseFloat(tpParts[3]) || 0,
                        instrumentHeight: parseFloat(tpParts[4]) || 0
                    };
                    break;
                    
                case '08': // Coordenada (KI ou similar)
                case '09': // Medida (F1)
                    const parts = data.split(/\s+/);
                    // Extrai coordenadas de campos que podem ter letras concatenadas
                    const xVal = parts[1] || '';
                    const yVal = parts[2] || '';
                    const zVal = parts[3] || '';
                    
                    const xCoordMatch = xVal.match(/(-?\d+\.?\d*)/);
                    const yCoordMatch = yVal.match(/(-?\d+\.?\d*)/);
                    const zCoordMatch = zVal.match(/(-?\d+\.?\d*)/);
                    
                    const x = xCoordMatch ? parseFloat(xCoordMatch[1]) : 0;
                    const y = yCoordMatch ? parseFloat(yCoordMatch[1]) : 0;
                    const z = zCoordMatch ? parseFloat(zCoordMatch[1]) : 0;
                    
                    // Só adiciona se tiver coordenadas válidas
                    if (x !== 0 || y !== 0) {
                        const point = {
                            id: pointNumber++,
                            name: parts[0] || `P${pointNumber}`,
                            x: x,
                            y: y,
                            z: z,
                            code: parts[parts.length - 1] || '',
                            station: currentStation,
                            type: recordType === '08' ? 'coordinate' : 'measurement',
                            raw: line.substring(0, 80)
                        };
                        points.push(point);
                    }
                    break;
            }
        }
        
        return {
            format: 'SDR (Topcon)',
            metadata,
            points,
            stations: currentStation ? [currentStation] : [],
            statistics: this.calculateStatistics(points)
        };
    }

    /**
     * Parseia CSV genérico
     */
    async parseCSV(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n').filter(l => l.trim());
        
        // Detecta se tem header
        const firstLine = lines[0];
        const hasHeader = isNaN(parseFloat(firstLine.split(',')[0]));
        
        const points = [];
        let startIndex = hasHeader ? 1 : 0;
        
        // Parseia cabeçalho se existir
        const headers = hasHeader ? firstLine.split(',').map(h => h.trim().replace(/"/g, '')) : [];
        
        for (let i = startIndex; i < lines.length; i++) {
            const parts = lines[i].split(',').map(p => p.trim().replace(/"/g, ''));
            
            // Tenta identificar colunas X, Y, Z
            const point = this.extractCoordinatesFromParts(parts, headers);
            if (point) {
                point.id = i - startIndex + 1;
                points.push(point);
            }
        }
        
        return {
            format: 'CSV',
            metadata: {
                hasHeader,
                headers,
                totalPoints: points.length
            },
            points,
            statistics: this.calculateStatistics(points)
        };
    }

    /**
     * Parseia formato INCRA (Latitude/Longitude em DMS)
     * Formato: "Coordenada X","Coordenada Y" (header)
     *          "49 10 42.862 W","24 18 6.039 S" (dados em DMS)
     */
    async parseINCRA(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n').filter(l => l.trim());
        
        const points = [];
        let pointNumber = 1;
        
        // Pula header
        const startIndex = 1;
        
        for (let i = startIndex; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            // Remove aspas e split
            const parts = line.split(',').map(p => p.trim().replace(/"/g, ''));
            if (parts.length < 2) continue;
            
            const lonDMS = parts[0];
            const latDMS = parts[1];
            
            // Converte DMS para decimal
            const longitude = this.parseDMS(lonDMS);
            const latitude = this.parseDMS(latDMS);
            
            if (longitude !== null && latitude !== null) {
                points.push({
                    id: pointNumber++,
                    name: `V${pointNumber - 1}`,
                    longitude_dms: lonDMS,
                    latitude_dms: latDMS,
                    longitude: longitude,
                    latitude: latitude,
                    x: longitude,
                    y: latitude,
                    z: 0,
                    type: 'vertex',
                    raw: line.substring(0, 50)
                });
            }
        }
        
        return {
            format: 'INCRA (DMS)',
            metadata: {
                format: 'Degrees Minutes Seconds',
                coordinateSystem: 'Geographic (Lat/Lon)',
                totalPoints: points.length
            },
            points,
            statistics: this.calculateStatistics(points)
        };
    }

    /**
     * Parseia ASCII simples (Nome,X,Y,Z,Descrição)
     * Também suporta: Tipo,Ponto,?,X,Y,Z (formato Métrica TOPO)
     */
    async parseASCII(filePath) {
        const lines = await this.readAllLines(filePath);
        const points = [];
        let pointNumber = 1;
        
        for (const line of lines) {
            if (!line.trim()) continue;
            
            const parts = line.split(',').map(p => p.trim());
            
            // Formato Métrica TOPO: Tipo,Ponto,?,X,Y,Z
            // Onde tipo=2 (coordenada) ou 3 (ponto), ?=0
            if (parts.length >= 6) {
                const type = parts[0];
                const pointNum = parts[1];
                const x = parseFloat(parts[3]);
                const y = parseFloat(parts[4]);
                const z = parseFloat(parts[5]);
                
                if (!isNaN(x) && !isNaN(y)) {
                    points.push({
                        id: pointNumber++,
                        name: pointNum,
                        x: x,
                        y: y,
                        z: z || 0,
                        type: type === '2' ? 'coordinate' : 'point',
                        raw: line.substring(0, 50)
                    });
                    continue;
                }
            }
            
            // Detecta formato padrão: pode ser X,Y,Z ou Nome,X,Y,Z
            if (parts.length >= 3) {
                const point = this.extractCoordinatesFromParts(parts, []);
                if (point && (point.x || point.y)) {
                    point.id = pointNumber++;
                    points.push(point);
                }
            }
        }
        
        return {
            format: 'ASCII',
            metadata: {
                totalPoints: points.length
            },
            points,
            statistics: this.calculateStatistics(points)
        };
    }

    /**
     * Extrai coordenadas de array de partes
     */
    extractCoordinatesFromParts(parts, headers) {
        const point = { raw: parts.join(',') };
        
        if (headers.length > 0) {
            // Usa headers para mapear
            for (let i = 0; i < headers.length && i < parts.length; i++) {
                const header = headers[i].toLowerCase();
                const value = parts[i];
                
                if (header.includes('nome') || header.includes('id') || header.includes('name')) {
                    point.name = value;
                } else if (header.includes('x') || header.includes('easting') || header.includes('longitude') || header.includes('lon')) {
                    point.x = parseFloat(value) || value;
                } else if (header.includes('y') || header.includes('northing') || header.includes('latitude') || header.includes('lat')) {
                    point.y = parseFloat(value) || value;
                } else if (header.includes('z') || header.includes('altura') || header.includes('height') || header.includes('elevation')) {
                    point.z = parseFloat(value) || 0;
                } else if (header.includes('desc') || header.includes('codigo') || header.includes('code')) {
                    point.code = value;
                }
            }
        } else {
            // Sem headers - tenta inferir pela posição
            if (parts.length === 3) {
                // Formato: X,Y,Z
                point.x = parseFloat(parts[0]);
                point.y = parseFloat(parts[1]);
                point.z = parseFloat(parts[2]);
            } else if (parts.length >= 4) {
                // Formato: Nome,X,Y,Z ou Tipo,Nome,X,Y,Z
                const firstNum = parseFloat(parts[0]);
                if (isNaN(firstNum)) {
                    // Primeiro é nome
                    point.name = parts[0];
                    point.x = parseFloat(parts[1]);
                    point.y = parseFloat(parts[2]);
                    point.z = parseFloat(parts[3]) || 0;
                    point.code = parts[4] || '';
                } else {
                    // Primeiro é número (tipo ou X)
                    point.x = parseFloat(parts[0]);
                    point.y = parseFloat(parts[1]);
                    point.z = parseFloat(parts[2]);
                    point.name = parts[3] || `P${points.length + 1}`;
                }
            }
        }
        
        // Se não conseguiu X ou Y, retorna null
        if ((point.x === undefined || isNaN(point.x)) && 
            (point.y === undefined || isNaN(point.y))) {
            return null;
        }
        
        return point;
    }

    /**
     * Converte DMS (graus minutos segundos) para decimal
     * Ex: "49 10 42.862 W" -> -49.1785728
     */
    parseDMS(dmsString) {
        if (!dmsString) return null;
        
        // Remove aspas se houver
        dmsString = dmsString.replace(/"/g, '');
        
        // Regex para capturar graus, minutos, segundos e direção
        const match = dmsString.match(/(\d+)\s+(\d+)\s+(\d+\.?\d*)\s*([NSWE])/i);
        if (!match) return null;
        
        const degrees = parseInt(match[1]);
        const minutes = parseInt(match[2]);
        const seconds = parseFloat(match[3]);
        const direction = match[4].toUpperCase();
        
        let decimal = degrees + (minutes / 60) + (seconds / 3600);
        
        // Negativo para Sul e Oeste
        if (direction === 'S' || direction === 'W') {
            decimal = -decimal;
        }
        
        return decimal;
    }

    /**
     * Calcula estatísticas dos pontos
     */
    calculateStatistics(points) {
        if (points.length === 0) {
            return { count: 0 };
        }
        
        const xs = points.map(p => p.x).filter(x => x !== undefined && !isNaN(x));
        const ys = points.map(p => p.y).filter(y => y !== undefined && !isNaN(y));
        const zs = points.map(p => p.z).filter(z => z !== undefined && !isNaN(z));
        
        const stats = {
            count: points.length,
            bounds: {
                x: { min: Math.min(...xs), max: Math.max(...xs) },
                y: { min: Math.min(...ys), max: Math.max(...ys) }
            }
        };
        
        if (zs.length > 0) {
            stats.bounds.z = { min: Math.min(...zs), max: Math.max(...zs) };
            stats.zRange = Math.max(...zs) - Math.min(...zs);
        }
        
        // Calcula extensão aproximada do projeto
        const width = stats.bounds.x.max - stats.bounds.x.min;
        const height = stats.bounds.y.max - stats.bounds.y.min;
        stats.extent = { width, height };
        stats.area = width * height;
        
        // Conta códigos únicos
        const codes = new Set(points.map(p => p.code).filter(c => c));
        stats.uniqueCodes = codes.size;
        stats.codes = Array.from(codes).slice(0, 10); // Primeiros 10
        
        return stats;
    }

    /**
     * Lê as primeiras N linhas do arquivo
     */
    async readFirstLines(filePath, n) {
        const lines = [];
        const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
        const rl = readline.createInterface({
            input: fileStream,
            crlfDelay: Infinity
        });
        
        for await (const line of rl) {
            lines.push(line);
            if (lines.length >= n) break;
        }
        
        rl.close();
        return lines;
    }

    /**
     * Lê todas as linhas do arquivo
     */
    async readAllLines(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        return content.split(/\r?\n/).filter(l => l.trim());
    }

    /**
     * Exporta pontos para formato padronizado (GeoJSON)
     */
    toGeoJSON(result) {
        const features = result.points.map(point => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [
                    point.x || 0,
                    point.y || 0,
                    point.z || 0
                ]
            },
            properties: {
                id: point.id,
                name: point.name || `P${point.id}`,
                code: point.code || '',
                type: point.type || 'point',
                station: point.station?.name || null
            }
        }));
        
        return {
            type: 'FeatureCollection',
            metadata: result.metadata,
            features
        };
    }

    /**
     * Exporta para CSV simples
     */
    toCSV(result) {
        const lines = ['ID,Nome,X,Y,Z,Codigo,Tipo'];
        
        for (const point of result.points) {
            lines.push([
                point.id,
                point.name || '',
                point.x || '',
                point.y || '',
                point.z || '',
                point.code || '',
                point.type || ''
            ].join(','));
        }
        
        return lines.join('\n');
    }
}

module.exports = CollectorParser;
