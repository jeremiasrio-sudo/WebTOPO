const fs = require('fs');
const path = require('path');
const dxfParser = require('dxf-parser');
const sharp = require('sharp');

class CADViewer {
    constructor() {
        this.supportedFormats = ['.dxf', '.dwg', '.svg', '.plt', '.hpgl'];
        this.outputDir = path.join(__dirname, 'cad_output');
        this.ensureOutputDir();
    }

    ensureOutputDir() {
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
        }
    }

    async analyzeCADFile(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        
        try {
            switch (ext) {
                case '.dxf':
                    return await this.analyzeDXF(filePath);
                case '.dwg':
                    return await this.analyzeDWG(filePath);
                case '.svg':
                    return await this.analyzeSVG(filePath);
                default:
                    throw new Error(`Formato CAD não suportado: ${ext}`);
            }
        } catch (error) {
            return {
                type: 'CAD',
                error: `Erro ao analisar arquivo CAD: ${error.message}`,
                filePath: filePath,
                format: ext
            };
        }
    }

    async analyzeDXF(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parser = new dxfParser();
        
        try {
            const dxf = parser.parseSync(content);
            
            const analysis = {
                type: 'DXF CAD File',
                format: 'DXF',
                version: this.detectDXFVersion(dxf),
                units: this.detectUnits(dxf),
                layers: this.analyzeLayers(dxf),
                entities: this.analyzeEntities(dxf),
                blocks: this.analyzeBlocks(dxf),
                viewport: this.analyzeViewport(dxf),
                statistics: this.calculateStatistics(dxf),
                metadata: {
                    header: dxf.header || {},
                    variables: this.extractVariables(dxf)
                }
            };
            
            return analysis;
        } catch (parseError) {
            return {
                type: 'DXF CAD File',
                format: 'DXF',
                parseError: parseError.message,
                rawContent: this.analyzeRawDXF(content),
                size: fs.statSync(filePath).size
            };
        }
    }

    async analyzeDWG(filePath) {
        // DWG é um formato proprietário, faremos análise básica
        const stats = fs.statSync(filePath);
        const buffer = fs.readFileSync(filePath);
        
        return {
            type: 'DWG CAD File',
            format: 'DWG',
            size: stats.size,
            modified: stats.mtime,
            capabilities: [
                'Análise básica de metadados',
                'Extração de informações limitada',
                'Conversão requer ferramentas comerciais'
            ],
            binaryAnalysis: {
                signature: buffer.slice(0, 10).toString('ascii'),
                version: this.detectDWGVersion(buffer),
                estimatedLayers: this.estimateDWGContent(buffer)
            },
            recommendations: [
                'Usar AutoCAD ou DWG TrueView para visualização completa',
                'Converter para DXF para análise detalhada',
                'Considerar bibliotecas como Open Design Alliance'
            ]
        };
    }

    async analyzeSVG(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        
        return {
            type: 'SVG CAD File',
            format: 'SVG',
            elements: this.analyzeSVGElements(content),
            dimensions: this.extractSVGDimensions(content),
            styles: this.extractSVGStyles(content),
            metadata: this.extractSVGMetadata(content)
        };
    }

    detectDXFVersion(dxf) {
        if (dxf.header && dxf.header.$ACADVER) {
            return dxf.header.$ACADVER;
        }
        return 'Unknown';
    }

    detectUnits(dxf) {
        if (dxf.header && dxf.header.$INSUNITS) {
            const units = {
                0: 'Unspecified',
                1: 'Inches',
                2: 'Feet',
                3: 'Miles',
                4: 'Millimeters',
                5: 'Centimeters',
                6: 'Meters',
                7: 'Kilometers'
            };
            return units[dxf.header.$INSUNITS] || 'Unknown';
        }
        return 'Unknown';
    }

    analyzeLayers(dxf) {
        if (!dxf.layers) return [];
        
        return Object.values(dxf.layers).map(layer => ({
            name: layer.name,
            color: layer.color,
            frozen: layer.frozen || false,
            locked: layer.locked || false,
            linetype: layer.linetype || 'CONTINUOUS'
        }));
    }

    analyzeEntities(dxf) {
        if (!dxf.entities) return { total: 0, byType: {}, details: [] };
        
        const entities = dxf.entities;
        const byType = {};
        const details = [];
        
        entities.forEach(entity => {
            const type = entity.type;
            byType[type] = (byType[type] || 0) + 1;
            
            const entityInfo = {
                type: type,
                layer: entity.layer,
                color: entity.color,
                coordinates: this.extractCoordinates(entity)
            };
            
            if (type === 'LINE') {
                entityInfo.length = this.calculateLineLength(entity);
            } else if (type === 'CIRCLE') {
                entityInfo.radius = entity.radius;
                entityInfo.area = Math.PI * entity.radius * entity.radius;
            } else if (type === 'ARC') {
                entityInfo.radius = entity.radius;
                entityInfo.startAngle = entity.startAngle;
                entityInfo.endAngle = entity.endAngle;
            }
            
            details.push(entityInfo);
        });
        
        return {
            total: entities.length,
            byType: byType,
            details: details.slice(0, 100) // Limitar para evitar output muito grande
        };
    }

    analyzeBlocks(dxf) {
        if (!dxf.blocks) return { total: 0, names: [] };
        
        return {
            total: Object.keys(dxf.blocks).length,
            names: Object.keys(dxf.blocks).slice(0, 20)
        };
    }

    analyzeViewport(dxf) {
        if (!dxf.header) return null;
        
        return {
            limits: {
                min: {
                    x: dxf.header.$PLIMMIN ? dxf.header.$PLIMMIN.x : 0,
                    y: dxf.header.$PLIMMIN ? dxf.header.$PLIMMIN.y : 0
                },
                max: {
                    x: dxf.header.$PLIMMAX ? dxf.header.$PLIMMAX.x : 0,
                    y: dxf.header.$PLIMMAX ? dxf.header.$PLIMMAX.y : 0
                }
            },
            units: this.detectUnits({ header: dxf.header })
        };
    }

    calculateStatistics(dxf) {
        const entities = this.analyzeEntities(dxf);
        const layers = this.analyzeLayers(dxf);
        
        return {
            entityCount: entities.total,
            layerCount: layers.length,
            blockCount: this.analyzeBlocks(dxf).total,
            mostCommonEntity: this.getMostCommon(entities.byType),
            complexity: this.calculateComplexity(entities)
        };
    }

    extractCoordinates(entity) {
        const coords = [];
        
        if (entity.startPoint) {
            coords.push({ type: 'start', x: entity.startPoint.x, y: entity.startPoint.y });
        }
        if (entity.endPoint) {
            coords.push({ type: 'end', x: entity.endPoint.x, y: entity.endPoint.y });
        }
        if (entity.center) {
            coords.push({ type: 'center', x: entity.center.x, y: entity.center.y });
        }
        if (entity.vertices) {
            entity.vertices.forEach((v, i) => {
                coords.push({ type: `vertex_${i}`, x: v.x, y: v.y });
            });
        }
        
        return coords;
    }

    calculateLineLength(line) {
        if (!line.startPoint || !line.endPoint) return 0;
        
        const dx = line.endPoint.x - line.startPoint.x;
        const dy = line.endPoint.y - line.startPoint.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    getMostCommon(byType) {
        let max = 0;
        let mostCommon = null;
        
        for (const [type, count] of Object.entries(byType)) {
            if (count > max) {
                max = count;
                mostCommon = { type, count };
            }
        }
        
        return mostCommon;
    }

    calculateComplexity(entities) {
        const weights = {
            'LINE': 1,
            'CIRCLE': 2,
            'ARC': 2,
            'POLYLINE': 3,
            'LWPOLYLINE': 3,
            'INSERT': 4,
            'TEXT': 2,
            'MTEXT': 3
        };
        
        let complexity = 0;
        for (const [type, count] of Object.entries(entities.byType)) {
            complexity += (weights[type] || 1) * count;
        }
        
        if (complexity < 50) return 'Simple';
        if (complexity < 200) return 'Moderate';
        if (complexity < 500) return 'Complex';
        return 'Very Complex';
    }

    extractVariables(dxf) {
        const variables = {};
        if (dxf.header) {
            for (const [key, value] of Object.entries(dxf.header)) {
                if (key.startsWith('$')) {
                    variables[key] = value;
                }
            }
        }
        return variables;
    }

    analyzeRawDXF(content) {
        const lines = content.split('\n');
        const sections = [];
        let currentSection = null;
        
        lines.forEach((line, index) => {
            const trimmed = line.trim();
            if (trimmed === 'SECTION') {
                currentSection = { start: index, type: null, lines: [] };
            } else if (trimmed === 'ENDSEC' && currentSection) {
                currentSection.end = index;
                sections.push(currentSection);
                currentSection = null;
            } else if (currentSection && trimmed.startsWith('2')) {
                const nextLine = lines[index + 1];
                currentSection.type = nextLine ? nextLine.trim() : 'Unknown';
            } else if (currentSection) {
                currentSection.lines.push(trimmed);
            }
        });
        
        return {
            totalLines: lines.length,
            sections: sections.map(s => ({
                type: s.type,
                lines: s.end - s.start + 1
            }))
        };
    }

    detectDWGVersion(buffer) {
        // Versões DWG baseadas em assinaturas
        const signatures = {
            'AC1.50': 'R2.10',
            'AC2.10': 'R2.10',
            'AC2.21': 'R2.5',
            'AC2.22': 'R2.5',
            'AC1001': 'R2.6',
            'AC1002': 'R9',
            'AC1003': 'R10',
            'AC1004': 'R11',
            'AC1006': 'R12',
            'AC1009': 'R13',
            'AC1012': 'R14',
            'AC1014': '2000',
            'AC1015': '2000i',
            'AC1018': '2004',
            'AC1021': '2007',
            'AC1024': '2010',
            'AC1027': '2013',
            'AC1032': '2018',
            'AC1033': '2021'
        };
        
        const content = buffer.toString('ascii', 0, Math.min(buffer.length, 100));
        for (const [sig, version] of Object.entries(signatures)) {
            if (content.includes(sig)) {
                return version;
            }
        }
        
        return 'Unknown';
    }

    estimateDWGContent(buffer) {
        // Estimativa baseada no tamanho e padrões binários
        const size = buffer.length;
        const content = buffer.toString('ascii', 0, Math.min(buffer.length, 1000));
        
        const layerMatches = (content.match(/LAYER/gi) || []).length;
        const entityMatches = (content.match(/ENTITY/gi) || []).length;
        
        return {
            estimatedLayers: Math.max(1, layerMatches),
            estimatedEntities: Math.max(1, entityMatches * 10),
            complexity: size < 100000 ? 'Simple' : size < 1000000 ? 'Moderate' : 'Complex'
        };
    }

    analyzeSVGElements(content) {
        const elementRegex = /<(\w+)(?:\s[^>]*)?>/g;
        const elements = {};
        let match;
        
        while ((match = elementRegex.exec(content)) !== null) {
            const element = match[1];
            elements[element] = (elements[element] || 0) + 1;
        }
        
        return {
            total: Object.values(elements).reduce((a, b) => a + b, 0),
            byType: elements
        };
    }

    extractSVGDimensions(content) {
        const viewBoxMatch = content.match(/viewBox="([^"]*)"/);
        const widthMatch = content.match(/width="([^"]*)"/);
        const heightMatch = content.match(/height="([^"]*)"/);
        
        return {
            viewBox: viewBoxMatch ? viewBoxMatch[1] : null,
            width: widthMatch ? widthMatch[1] : null,
            height: heightMatch ? heightMatch[1] : null
        };
    }

    extractSVGStyles(content) {
        const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/g;
        const styles = [];
        let match;
        
        while ((match = styleRegex.exec(content)) !== null) {
            styles.push(match[1].trim());
        }
        
        return {
            styleBlocks: styles.length,
            styles: styles.slice(0, 5) // Limitar output
        };
    }

    extractSVGMetadata(content) {
        const titleMatch = content.match(/<title[^>]*>([^<]*)<\/title>/);
        const descMatch = content.match(/<desc[^>]*>([^<]*)<\/desc>/);
        
        return {
            title: titleMatch ? titleMatch[1] : null,
            description: descMatch ? descMatch[1] : null
        };
    }

    async exportToJSON(filePath, outputPath) {
        const analysis = await this.analyzeCADFile(filePath);
        
        if (analysis.error) {
            throw new Error(analysis.error);
        }
        
        const exportData = {
            metadata: {
                source: filePath,
                type: analysis.type,
                format: analysis.format,
                exportedAt: new Date().toISOString()
            },
            analysis: analysis
        };
        
        fs.writeFileSync(outputPath, JSON.stringify(exportData, null, 2));
        
        return {
            success: true,
            outputPath: outputPath,
            size: fs.statSync(outputPath).size
        };
    }

    async generateReport(filePath) {
        const analysis = await this.analyzeCADFile(filePath);
        
        const report = {
            file: filePath,
            analysis: analysis,
            summary: {
                type: analysis.type,
                format: analysis.format,
                complexity: analysis.statistics?.complexity || 'Unknown',
                entityCount: analysis.entities?.total || 0,
                layerCount: analysis.layers?.length || 0
            },
            recommendations: this.generateCADRecommendations(analysis)
        };
        
        return report;
    }

    generateCADRecommendations(analysis) {
        const recommendations = [];
        
        if (analysis.format === 'DWG') {
            recommendations.push('Converter para DXF para análise completa');
            recommendations.push('Usar AutoCAD ou DWG TrueView para visualização');
        }
        
        if (analysis.statistics?.complexity === 'Very Complex') {
            recommendations.push('Considerar dividir o desenho em múltiplos layers');
            recommendations.push('Otimizar entidades para melhor performance');
        }
        
        if (analysis.entities?.total > 1000) {
            recommendations.push('Considerar usar blocos para elementos repetitivos');
            recommendations.push('Limpar entidades não utilizadas');
        }
        
        return recommendations;
    }
}

// CLI usage
if (require.main === module) {
    const viewer = new CADViewer();
    const filePath = process.argv[2];
    const action = process.argv[3] || 'analyze';
    
    if (!filePath) {
        console.log('Uso: node cad-viewer.js <arquivo_cad> [analyze|export|report]');
        process.exit(1);
    }
    
    switch (action) {
        case 'analyze':
            viewer.analyzeCADFile(filePath).then(result => {
                console.log('\n📐 ANÁLISE DO ARQUIVO CAD');
                console.log('='.repeat(50));
                console.log(JSON.stringify(result, null, 2));
            }).catch(console.error);
            break;
            
        case 'export':
            const outputPath = process.argv[4] || 'cad_analysis.json';
            viewer.exportToJSON(filePath, outputPath).then(result => {
                console.log('✅ Exportado:', result);
            }).catch(console.error);
            break;
            
        case 'report':
            viewer.generateReport(filePath).then(report => {
                console.log('\n📋 RELATÓRIO CAD');
                console.log('='.repeat(50));
                console.log(JSON.stringify(report, null, 2));
            }).catch(console.error);
            break;
            
        default:
            console.log('Ação não reconhecida:', action);
    }
}

module.exports = CADViewer;
