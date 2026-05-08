/**
 * Processador CAD - Desenhos Técnicos
 * Baseado nas bibliotecas CAD do Métrica TOPO (LiteCAD, DXF, DWG)
 */

const fs = require('fs');
const path = require('path');
const dxfParser = require('dxf-parser');
const sharp = require('sharp');

class CADProcessor {
    constructor() {
        this.supportedFormats = ['.dxf', '.dwg', '.svg', '.png', '.jpg', '.jpeg'];
        this.layerColors = {
            '0': '#FFFFFF',     // White
            '1': '#FF0000',     // Red
            '2': '#FFFF00',     // Yellow
            '3': '#00FF00',     // Green
            '4': '#00FFFF',     // Cyan
            '5': '#0000FF',     // Blue
            '6': '#FF00FF',     // Magenta
            '7': '#000000',     // Black/White
            '8': '#808080',     // Gray
            '9': '#C0C0C0',     // Light Gray
            '10': '#FFA500',    // Orange
            '11': '#800080',    // Purple
            '12': '#008080',    // Dark Cyan
            '13': '#800000',    // Dark Red
            '14': '#808000',    // Dark Yellow
            '15': '#008000',    // Dark Green
        };
    }

    async processFile(filePath, projectId) {
        const ext = path.extname(filePath).toLowerCase();
        
        if (!this.supportedFormats.includes(ext)) {
            throw new Error(`Formato CAD não suportado: ${ext}`);
        }

        const result = {
            name: path.basename(filePath),
            path: filePath,
            type: this.getFileType(ext),
            layers: {},
            entities: [],
            blocks: [],
            statistics: {},
            bounds: null,
            metadata: {}
        };

        try {
            switch (ext) {
                case '.dxf':
                    return await this.processDXF(filePath, result);
                case '.dwg':
                    return await this.processDWG(filePath, result);
                case '.svg':
                    return await this.processSVG(filePath, result);
                case '.png':
                case '.jpg':
                case '.jpeg':
                    return await this.processImage(filePath, result);
                default:
                    throw new Error(`Processamento não implementado para: ${ext}`);
            }
        } catch (error) {
            throw new Error(`Erro ao processar arquivo CAD: ${error.message}`);
        }
    }

    async processDXF(filePath, result) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const parser = new dxfParser();
            const dxf = parser.parseSync(content);

            // Processar layers
            if (dxf.layers) {
                result.layer = {};
                for (const [layerName, layerData] of Object.entries(dxf.layers)) {
                    result.layer[layerName] = {
                        name: layerName,
                        color: this.getColorFromDXF(layerData.color),
                        frozen: layerData.frozen || false,
                        locked: layerData.locked || false,
                        visible: !layerData.frozen,
                        entities: 0
                    };
                }
            }

            // Processar entidades
            if (dxf.entities) {
                result.entities = dxf.entities.map(entity => ({
                    type: entity.type,
                    layer: entity.layer || '0',
                    color: this.getColorFromDXF(entity.color),
                    visible: entity.visible !== false,
                    data: this.extractEntityData(entity)
                }));

                // Contar entidades por layer
                result.entities.forEach(entity => {
                    if (result.layer[entity.layer]) {
                        result.layer[entity.layer].entities++;
                    }
                });
            }

            // Processar blocos
            if (dxf.blocks) {
                result.blocks = Object.entries(dxf.blocks).map(([name, block]) => ({
                    name: name,
                    basePoint: block.basePoint || { x: 0, y: 0, z: 0 },
                    entities: block.entities ? block.entities.length : 0,
                    data: block
                }));
            }

            // Calcular estatísticas
            result.statistics = this.calculateStatistics(result.entities);
            result.bounds = this.calculateBounds(result.entities);
            result.metadata = this.extractDXFMetadata(dxf);

            return result;
        } catch (error) {
            throw new Error(`Erro ao processar DXF: ${error.message}`);
        }
    }

    async processDWG(filePath, result) {
        // DWG é formato proprietário - análise limitada
        try {
            const stats = fs.statSync(filePath);
            
            result.type = 'DWG (Limited Analysis)';
            result.statistics = {
                fileSize: stats.size,
                estimatedComplexity: this.estimateDWGComplexity(stats.size)
            };
            
            result.metadata = {
                format: 'DWG',
                version: 'Unknown (Proprietary)',
                readOnly: true
            };

            result.warning = 'Análise limitada - DWG é formato proprietário da AutoCAD';
            
            return result;
        } catch (error) {
            throw new Error(`Erro ao processar DWG: ${error.message}`);
        }
    }

    async processSVG(filePath, result) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            
            // Parse SVG básico
            const svgMatch = content.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
            if (!svgMatch) {
                throw new Error('SVG inválido');
            }

            // Extrair elementos básicos
            const elements = {
                circles: (content.match(/<circle[^>]*>/g) || []).length,
                rectangles: (content.match(/<rect[^>]*>/g) || []).length,
                lines: (content.match(/<line[^>]*>/g) || []).length,
                paths: (content.match(/<path[^>]*>/g) || []).length,
                texts: (content.match(/<text[^>]*>/g) || []).length
            };

            result.type = 'SVG Vector Graphics';
            result.entities = Object.entries(elements).map(([type, count]) => ({
                type: type,
                count: count,
                layer: '0'
            }));

            result.statistics = {
                totalElements: Object.values(elements).reduce((a, b) => a + b, 0),
                ...elements
            };

            // Extrair dimensões
            const widthMatch = content.match(/width="([^"]*)"/);
            const heightMatch = content.match(/height="([^"]*)"/);
            
            result.bounds = {
                width: widthMatch ? widthMatch[1] : 'unknown',
                height: heightMatch ? heightMatch[1] : 'unknown'
            };

            return result;
        } catch (error) {
            throw new Error(`Erro ao processar SVG: ${error.message}`);
        }
    }

    async processImage(filePath, result) {
        try {
            const metadata = await sharp(filePath).metadata();
            
            result.type = 'Raster Image';
            result.statistics = {
                width: metadata.width,
                height: metadata.height,
                channels: metadata.channels,
                density: metadata.density,
                hasAlpha: metadata.hasAlpha,
                fileSize: fs.statSync(filePath).size
            };

            result.bounds = {
                width: metadata.width,
                height: metadata.height
            };

            result.metadata = {
                format: metadata.format,
                colorSpace: metadata.space,
                orientation: metadata.orientation
            };

            // Para imagens, criar uma camada padrão
            result.layer = {
                '0': {
                    name: 'Background',
                    color: '#FFFFFF',
                    frozen: false,
                    locked: false,
                    visible: true,
                    entities: 1
                }
            };

            result.entities = [{
                type: 'image',
                layer: '0',
                color: '#FFFFFF',
                visible: true,
                data: {
                    width: metadata.width,
                    height: metadata.height,
                    format: metadata.format
                }
            }];

            return result;
        } catch (error) {
            throw new Error(`Erro ao processar imagem: ${error.message}`);
        }
    }

    // Métodos auxiliares
    getFileType(ext) {
        const types = {
            '.dxf': 'DXF Drawing',
            '.dwg': 'DWG Drawing',
            '.svg': 'SVG Vector',
            '.png': 'PNG Image',
            '.jpg': 'JPEG Image',
            '.jpeg': 'JPEG Image'
        };
        return types[ext] || 'Unknown';
    }

    getColorFromDXF(colorIndex) {
        if (!colorIndex) return this.layerColors['0'];
        return this.layerColors[colorIndex.toString()] || this.layerColors['0'];
    }

    extractEntityData(entity) {
        switch (entity.type) {
            case 'LINE':
                return {
                    start: entity.startPoint,
                    end: entity.endPoint,
                    length: this.calculateDistance(entity.startPoint, entity.endPoint)
                };
            case 'CIRCLE':
                return {
                    center: entity.center,
                    radius: entity.radius,
                    area: Math.PI * entity.radius * entity.radius,
                    circumference: 2 * Math.PI * entity.radius
                };
            case 'ARC':
                return {
                    center: entity.center,
                    radius: entity.radius,
                    startAngle: entity.startAngle,
                    endAngle: entity.endAngle,
                    length: (entity.endAngle - entity.startAngle) * entity.radius
                };
            case 'TEXT':
                return {
                    text: entity.text,
                    position: entity.startPoint,
                    height: entity.height,
                    style: entity.styleName
                };
            case 'POLYLINE':
                return {
                    vertices: entity.vertices || [],
                    closed: entity.closed || false,
                    length: this.calculatePolylineLength(entity.vertices || [])
                };
            default:
                return entity;
        }
    }

    calculateStatistics(entities) {
        const stats = {
            total: entities.length,
            byType: {},
            byLayer: {},
            totalLength: 0
        };

        entities.forEach(entity => {
            // Contar por tipo
            stats.byType[entity.type] = (stats.byType[entity.type] || 0) + 1;
            
            // Contar por layer
            stats.byLayer[entity.layer] = (stats.byLayer[entity.layer] || 0) + 1;
            
            // Somar comprimentos
            if (entity.data.length) {
                stats.totalLength += entity.data.length;
            }
        });

        return stats;
    }

    calculateBounds(entities) {
        if (entities.length === 0) return null;

        let minX = Infinity, minY = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

        entities.forEach(entity => {
            const points = this.extractPointsFromEntity(entity);
            points.forEach(point => {
                minX = Math.min(minX, point.x || 0);
                minY = Math.min(minY, point.y || 0);
                minZ = Math.min(minZ, point.z || 0);
                maxX = Math.max(maxX, point.x || 0);
                maxY = Math.max(maxY, point.y || 0);
                maxZ = Math.max(maxZ, point.z || 0);
            });
        });

        return {
            min: { x: minX, y: minY, z: minZ },
            max: { x: maxX, y: maxY, z: maxZ },
            width: maxX - minX,
            height: maxY - minY,
            depth: maxZ - minZ
        };
    }

    extractPointsFromEntity(entity) {
        const points = [];
        
        switch (entity.type) {
            case 'LINE':
                points.push(entity.data.start, entity.data.end);
                break;
            case 'CIRCLE':
                points.push(entity.data.center);
                break;
            case 'ARC':
                points.push(entity.data.center);
                break;
            case 'TEXT':
                points.push(entity.data.position);
                break;
            case 'POLYLINE':
                points.push(...entity.data.vertices);
                break;
        }
        
        return points;
    }

    calculateDistance(p1, p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dz = (p2.z || 0) - (p1.z || 0);
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    calculatePolylineLength(vertices) {
        let length = 0;
        for (let i = 1; i < vertices.length; i++) {
            length += this.calculateDistance(vertices[i - 1], vertices[i]);
        }
        return length;
    }

    extractDXFMetadata(dxf) {
        const metadata = {
            format: 'DXF',
            version: 'Unknown',
            units: 'Unknown',
            insertionPoint: { x: 0, y: 0, z: 0 }
        };

        // Extrair header information se disponível
        if (dxf.header) {
            if (dxf.header.$ACADVERVERmetadata) {
                metadata.version = dxf.header.$ACADVERmetadata;
            }
            if (dxf.header.$INSUNITS) {
                metadata.units = dxf.header.$INSUNITS;
            }
        }

        return metadata;
    }

    estimateDWGComplexity(fileSize) {
        if (fileSize < 100000) return 'Simple';
        if (fileSize < 1000000) return 'Medium';
        if (fileSize < 5000000) return 'Complex';
        return 'Very Complex';
    }

    // Exportar para diferentes formatos
    async exportToDXF(data, outputPath) {
        // Implementar exportação DXF
        const dxfContent = this.generateDXFContent(data);
        fs.writeFileSync(outputPath, dxfContent);
        return outputPath;
    }

    generateDXFContent(data) {
        // Gerar conteúdo DXF básico
        let dxf = '0\nSECTION\n2\nENTITIES\n';
        
        data.entities.forEach(entity => {
            switch (entity.type) {
                case 'LINE':
                    dxf += this.generateDXFLine(entity);
                    break;
                case 'CIRCLE':
                    dxf += this.generateDXFCircle(entity);
                    break;
                // Adicionar outros tipos
            }
        });
        
        dxf += '0\nENDSEC\n0\nEOF';
        return dxf;
    }

    generateDXFLine(entity) {
        const start = entity.data.start;
        const end = entity.data.end;
        
        return `0\nLINE\n8\n${entity.layer}\n10\n${start.x}\n20\n${start.y}\n30\n${start.z || 0}\n11\n${end.x}\n21\n${end.y}\n31\n${end.z || 0}\n`;
    }

    generateDXFCircle(entity) {
        const center = entity.data.center;
        const radius = entity.data.radius;
        
        return `0\nCIRCLE\n8\n${entity.layer}\n10\n${center.x}\n20\n${center.y}\n30\n${center.z || 0}\n40\n${radio}\n`;
    }
}

module.exports = CADProcessor;
