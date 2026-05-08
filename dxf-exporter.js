/**
 * Exportador DXF para WebTOPO
 * Gera arquivos DXF compatíveis com AutoCAD
 */
class DXFExporter {
    
    constructor() {
        this.version = 'AC1021'; // AutoCAD 2018
        this.units = 'Meters';
    }
    
    /**
     * Exporta pontos para DXF
     * @param {Array} points - Array de pontos
     * @param {Object} options - Opções de exportação
     */
    exportPoints(points, options = {}) {
        const {
            layer = 'PONTOS',
            color = 1, // Vermelho
            pointSize = 5,
            includeLabels = true,
            labelLayer = 'TEXTOS',
            labelHeight = 2.5
        } = options;
        
        let dxf = this._generateHeader();
        
        // Layers
        dxf += this._generateLayer(layer, color, 1);
        if (includeLabels) {
            dxf += this._generateLayer(labelLayer, 7, 1); // Branco
        }
        
        // Pontos
        dxf += '  0\nSECTION\n  2\nENTITIES\n';
        
        points.forEach((point, idx) => {
            const x = point.x || point.longitude || 0;
            const y = point.y || point.latitude || 0;
            const z = point.z || 0;
            
            // Ponto (POINT entity)
            dxf += '  0\nPOINT\n';
            dxf += `  8\n${layer}\n`; // Layer
            dxf += ` 62\n${color}\n`; // Color
            dxf += ` 10\n${x.toFixed(6)}\n`; // X
            dxf += ` 20\n${y.toFixed(6)}\n`; // Y
            dxf += ` 30\n${z.toFixed(6)}\n`; // Z
            dxf += ` 50\n${pointSize}\n`; // Point size
            
            // Label (TEXT entity)
            if (includeLabels && (point.name || point.id)) {
                dxf += '  0\nTEXT\n';
                dxf += `  8\n${labelLayer}\n`; // Layer
                dxf += ` 62\n7\n`; // Color (branco)
                dxf += ` 10\n${x.toFixed(6)}\n`; // X
                dxf += ` 20\n${(y + labelHeight).toFixed(6)}\n`; // Y (acima do ponto)
                dxf += ` 30\n${z.toFixed(6)}\n`; // Z
                dxf += ` 40\n${labelHeight}\n`; // Height
                dxf += `  1\n${point.name || `P${point.id}`}\n`; // Text
                dxf += '  1\n'; // Justificação (padrão)
            }
        });
        
        dxf += '  0\nENDSEC\n';
        dxf += this._generateFooter();
        
        return dxf;
    }
    
    /**
     * Exporta polígono para DXF
     * @param {Array} vertices - Vértices do polígono
     * @param {Object} options - Opções de exportação
     */
    exportPolygon(vertices, options = {}) {
        const {
            layer = 'POLIGONO',
            color = 2, // Amarelo
            lineWidth = 0.3,
            closePolygon = true,
            fillPolygon = false,
            fillLayer = 'HACHURA',
            fillColor = 3 // Verde
        } = options;
        
        let dxf = this._generateHeader();
        
        // Layers
        dxf += this._generateLayer(layer, color, lineWidth);
        if (fillPolygon) {
            dxf += this._generateLayer(fillLayer, fillColor, 1);
        }
        
        dxf += '  0\nSECTION\n  2\nENTITIES\n';
        
        // Polígono (LWPOLYLINE)
        dxf += '  0\nLWPOLYLINE\n';
        dxf += `  8\n${layer}\n`; // Layer
        dxf += ` 62\n${color}\n`; // Color
        dxf += ' 90\n25\n'; // Número de vértices máximo
        dxf += ' 70\n1\n'; // Flag polígono fechado
        dxf += ` 43\n${lineWidth}\n`; // Largura da linha
        
        // Vértices
        const nVertices = vertices.length;
        dxf += ` 90\n${nVertices}\n`; // Número real de vértices
        
        vertices.forEach(vertex => {
            const x = vertex.x || vertex.longitude || 0;
            const y = vertex.y || vertex.latitude || 0;
            
            dxf += ` 10\n${x.toFixed(6)}\n`; // X
            dxf += ` 20\n${y.toFixed(6)}\n`; // Y
            dxf += ' 30\n0.000000\n'; // Z (plano)
        });
        
        // Hachura (se solicitado)
        if (fillPolygon) {
            dxf += '  0\nHATCH\n';
            dxf += `  8\n${fillLayer}\n`; // Layer
            dxf += ` 62\n${fillColor}\n`; // Color
            dxf += '  2\nSOLID\n'; // Padrão sólido
            dxf += '  3\n'; // Início dos boundary paths
            dxf += ' 92\n1\n'; // Número de paths
            dxf += ' 72\n1\n'; // Tipo de path (polígono)
            dxf += ' 93\n1\n'; // Número de polilinhas no path
            dxf += ` 90\n${nVertices}\n`; // Número de vértices
            
            vertices.forEach(vertex => {
                const x = vertex.x || vertex.longitude || 0;
                const y = vertex.y || vertex.latitude || 0;
                
                dxf += ` 10\n${x.toFixed(6)}\n`; // X
                dxf += ` 20\n${y.toFixed(6)}\n`; // Y
            });
            
            dxf += '  97\n0\n'; // Fim dos boundary loops
            dxf += ' 75\n1\n'; // Estilo de hachura
            dxf += ' 76\n1\n'; // Padrão de hachura
            dxf += ' 47\n0.000000\n'; // Ângulo
            dxf += ' 98\n0\n'; // Fim do hatch
        }
        
        dxf += '  0\nENDSEC\n';
        dxf += this._generateFooter();
        
        return dxf;
    }
    
    /**
     * Exporta análise completa (pontos + polígono)
     */
    exportAnalysis(analysis, options = {}) {
        const {
            includePoints = true,
            includePolygon = true,
            includeLabels = true,
            includeDimensions = true
        } = options;
        
        let dxf = this._generateHeader();
        
        // Layers
        dxf += this._generateLayer('PONTOS', 1, 1); // Vermelho
        dxf += this._generateLayer('POLIGONO', 2, 0.3); // Amarelo
        dxf += this._generateLayer('TEXTOS', 7, 1); // Branco
        dxf += this._generateLayer('COTACOES', 3, 1); // Verde
        dxf += this._generateLayer('ESTACOES', 4, 1); // Ciano
        
        dxf += '  0\nSECTION\n  2\nENTITIES\n';
        
        // Estações (se houver)
        if (analysis.stations && analysis.stations.length > 0) {
            analysis.stations.forEach(station => {
                dxf += '  0\nCIRCLE\n';
                dxf += '  8\nESTACOES\n';
                dxf += ' 62\n4\n'; // Ciano
                dxf += ` 10\n${station.x.toFixed(6)}\n`;
                dxf += ` 20\n${station.y.toFixed(6)}\n`;
                dxf += ` 40\n${(station.instrumentHeight || 1.5).toFixed(6)}\n`; // Raio = altura do instrumento
            });
        }
        
        // Polígono
        if (includePolygon && analysis.sides && analysis.sides.length > 0) {
            const vertices = analysis.sides.map(side => {
                // Encontra o ponto correspondente
                return side.fromPoint || { x: 0, y: 0 };
            });
            
            dxf += '  0\nLWPOLYLINE\n';
            dxf += '  8\nPOLIGONO\n';
            dxf += ' 62\n2\n'; // Amarelo
            dxf += ' 90\n25\n';
            dxf += ' 70\n1\n'; // Polígono fechado
            dxf += ' 43\n0.300000\n';
            dxf += ` 90\n${vertices.length}\n`;
            
            vertices.forEach(vertex => {
                dxf += ` 10\n${vertex.x.toFixed(6)}\n`;
                dxf += ` 20\n${vertex.y.toFixed(6)}\n`;
                dxf += ' 30\n0.000000\n';
            });
        }
        
        // Pontos
        if (includePoints && analysis.points) {
            analysis.points.forEach((point, idx) => {
                const x = point.x || point.longitude || 0;
                const y = point.y || point.latitude || 0;
                const z = point.z || 0;
                
                // Ponto
                dxf += '  0\nPOINT\n';
                dxf += '  8\nPONTOS\n';
                dxf += ' 62\n1\n'; // Vermelho
                dxf += ` 10\n${x.toFixed(6)}\n`;
                dxf += ` 20\n${y.toFixed(6)}\n`;
                dxf += ` 30\n${z.toFixed(6)}\n`;
                dxf += ' 50\n5\n'; // Tamanho
                
                // Label
                if (includeLabels && (point.name || point.id)) {
                    dxf += '  0\nTEXT\n';
                    dxf += '  8\nTEXTOS\n';
                    dxf += ' 62\n7\n'; // Branco
                    dxf += ` 10\n${x.toFixed(6)}\n`;
                    dxf += ` 20\n${(y + 2.5).toFixed(6)}\n`;
                    dxf += ` 30\n${z.toFixed(6)}\n`;
                    dxf += ' 40\n2.5\n';
                    dxf += `  1\n${point.name || `P${point.id}`}\n`;
                }
            });
        }
        
        // Cotações (distâncias)
        if (includeDimensions && analysis.sides) {
            analysis.sides.forEach((side, idx) => {
                const fromPoint = side.fromPoint || { x: 0, y: 0 };
                const toPoint = side.toPoint || { x: 0, y: 0 };
                
                // Ponto médio para cotação
                const midX = (fromPoint.x + toPoint.x) / 2;
                const midY = (fromPoint.y + toPoint.y) / 2;
                
                // Cotação linear
                dxf += '  0\nDIMENSION\n';
                dxf += '  8\nCOTACOES\n';
                dxf += ' 62\n3\n'; // Verde
                dxf += ` 10\n${fromPoint.x.toFixed(6)}\n`; // Ponto inicial
                dxf += ` 20\n${fromPoint.y.toFixed(6)}\n`;
                dxf += ` 11\n${toPoint.x.toFixed(6)}\n`; // Ponto final
                dxf += ` 21\n${toPoint.y.toFixed(6)}\n`;
                dxf += ` 13\n${midX.toFixed(6)}\n`; // Ponto do texto
                dxf += ` 23\n${midY.toFixed(6)}\n`;
                dxf += ' 40\n2.5\n'; // Altura do texto
                dxf += `  1\n${side.distance.horizontal.toFixed(2)} m\n`; // Texto da cotação
            });
        }
        
        dxf += '  0\nENDSEC\n';
        dxf += this._generateFooter();
        
        return dxf;
    }
    
    /**
     * Gera cabeçalho DXF
     */
    _generateHeader() {
        let header = '  0\nSECTION\n  2\nHEADER\n';
        header += '  9\n$ACADVER\n  1\nAC1021\n'; // Versão AutoCAD
        header += '  9\n$ACADMAINTVER\n  7\n23\n'; // Nível de manutenção
        header += '  9\n$DWGCODEPAGE\n  3\nANSI_1252\n'; // Codepage
        header += '  9\n$INSUNITS\n 70\n4\n'; // Unidades (4 = Métrico)
        header += '  9\n$INSUNITSDEFSRC\n 70\n2\n'; // Fonte das unidades
        header += '  9\n$MEASUREMENT\n 70\n1\n'; // Sistema métrico
        header += '  9\n$LUPREC\n 70\n4\n'; // Precisão de unidades lineares
        header += '  9\n$AUPREC\n 70\n2\n'; // Precisão angular
        header += '  9\n$ANGDIR\n 70\n0\n'; // Direção angular (0 = sentido horário)
        header += '  9\n$ANGBASE\n 50\n0.0\n'; // Base angular
        header += '  0\nENDSEC\n';
        return header;
    }
    
    /**
     * Gera definição de layer
     */
    _generateLayer(name, color, lineWidth) {
        let layer = '  0\nSECTION\n  2\nTABLES\n';
        layer += '  0\nTABLE\n  2\nLAYER\n  70\n1\n'; // Uma entrada
        layer += '  0\nLAYER\n';
        layer += `  2\n${name}\n`; // Nome do layer
        layer += ` 70\n0\n`; // Estado (0 = on)
        layer += ` 62\n${color}\n`; // Cor
        layer += `  6\nContinuous\n`; // Tipo de linha
        layer += ` 370\n${(lineWidth * 100).toFixed(0)}\n`; // Largura da linha
        layer += '  0\nENDTAB\n  0\nENDSEC\n';
        return layer;
    }
    
    /**
     * Gera rodapé DXF
     */
    _generateFooter() {
        let footer = '  0\nSECTION\n  2\nOBJECTS\n';
        footer += '  0\nENDSEC\n';
        footer += '  0\nEOF\n';
        return footer;
    }
    
    /**
     * Salva DXF em arquivo
     */
    saveToFile(dxfContent, filename) {
        const fs = require('fs');
        
        // Garante extensão .dxf
        if (!filename.toLowerCase().endsWith('.dxf')) {
            filename += '.dxf';
        }
        
        fs.writeFileSync(filename, dxfContent, 'utf-8');
        return filename;
    }
    
    /**
     * Exporta para DWG (requer biblioteca adicional)
     */
    async exportToDWG(dxfContent, filename) {
        // Nota: DWG é formato proprietário da Autodesk
        // Requer bibliotecas como @dwgdxf/dwg ou Open Design Alliance
        throw new Error('Exportação DWG requer biblioteca adicional. Use DXF para compatibilidade universal.');
    }
}

module.exports = DXFExporter;
