const TopoCalculations = require('./topo-calculations');

/**
 * Gerador de Memorial Descritivo
 * Cria documentos técnicos para processos de regularização fundiária
 */
class MemorialGenerator {
    
    constructor() {
        this.templates = {
            INCRA: 'incra',
            PREFEITURA: 'prefeitura',
            SIMPLES: 'simples'
        };
    }
    
    /**
     * Gera memorial descritivo completo
     * @param {Object} analysis - Análise do polígono
     * @param {Object} options - Opções de formatação
     */
    generateMemorial(analysis, options = {}) {
        const {
            tipo = 'INCRA',
            titulo = 'MEMORIAL DESCRITIVO',
            proprietario = 'PROPRIETÁRIO',
            matricula = 'MATRÍCULA',
            municipio = 'MUNICÍPIO',
            estado = 'ESTADO',
            data = new Date().toLocaleDateString('pt-BR'),
            responsavel = 'ENGENHEIRO RESPONSÁVEL',
            crea = 'CREA/UF XXXXX'
        } = options;
        
        const memorial = [];
        
        // Cabeçalho
        memorial.push(this._generateHeader(titulo, proprietario, matricula));
        
        // Identificação
        memorial.push(this._generateIdentification(municipio, estado, data));
        
        // Descrição do imóvel
        memorial.push(this._generateDescription(analysis));
        
        // Alinhamentos
        memorial.push(this._generateAlignments(analysis));
        
        // Área e perímetro
        memorial.push(this._generateArea(analysis));
        
        // Confrontações
        memorial.push(this._generateConfrontations(analysis));
        
        // Responsável técnico
        memorial.push(this._generateFooter(responsavel, crea));
        
        return memorial.join('\n\n');
    }
    
    /**
     * Gera memorial em formato de tabela
     */
    generateTableMemorial(analysis, options = {}) {
        const { titulo = 'QUADRO DE ALINHAMENTOS' } = options;
        
        let table = `${titulo}\n`;
        table += '='.repeat(titulo.length) + '\n\n';
        
        // Cabeçalho da tabela
        table += '| No | De | Para | Azimute | Rumo | Distância (m) | Coordenadas (X, Y) |\n';
        table += '|----|----|------|---------|------|----------------|-------------------|\n';
        
        // Linhas da tabela
        analysis.sides?.forEach((side, idx) => {
            const fromPoint = side.from;
            const toPoint = side.to;
            const azimuth = side.azimuth.dms;
            const bearing = side.azimuth.bearing;
            const distance = side.distance.horizontal.toFixed(2);
            
            // Coordenadas do ponto inicial
            const coords = `(${(side.from.x || side.from.longitude || 0).toFixed(3)}, ${(side.from.y || side.from.latitude || 0).toFixed(3)})`;
            
            table += `| ${idx + 1} | ${fromPoint} | ${toPoint} | ${azimuth} | ${bearing} | ${distance} | ${coords} |\n`;
        });
        
        return table;
    }
    
    /**
     * Gera memorial para INCRA (formato específico)
     */
    generateINCRA(analysis, options = {}) {
        const {
            codigoImovel = 'CÓDIGO DO IMÓVEL',
            municipio = 'MUNICÍPIO',
            uf = 'UF',
            comarca = 'COMARCA',
            cartorio = 'CARTÓRIO',
            matricula = 'MATRÍCULA'
        } = options;
        
        let memorial = 'MEMORIAL DESCRITIVO - INCRA\n';
        memorial += '='.repeat(40) + '\n\n';
        
        // Identificação do imóvel
        memorial += '1. IDENTIFICAÇÃO DO IMÓVEL\n';
        memorial += '-'.repeat(30) + '\n';
        memorial += `Código do Imóvel: ${codigoImovel}\n`;
        memorial += `Município: ${municipio} - ${uf}\n`;
        memorial += `Comarca: ${comarca}\n`;
        memorial += `Cartório: ${cartorio}\n`;
        memorial += `Matrícula: ${matricula}\n\n`;
        
        // Descrição geométrica
        memorial += '2. DESCRIÇÃO GEOMÉTRICA\n';
        memorial += '-'.repeat(30) + '\n';
        memorial += `Área Total: ${analysis.area?.area?.toFixed(2)} m² (${analysis.area?.areaHa?.toFixed(4)} ha)\n`;
        memorial += `Perímetro: ${analysis.area?.perimeter?.toFixed(2)} m\n`;
        memorial += `Número de Vértices: ${analysis.summary?.vertexCount}\n\n`;
        
        // Alinhamentos
        memorial += '3. ALINHAMENTOS\n';
        memorial += '-'.repeat(30) + '\n';
        
        analysis.sides?.forEach((side, idx) => {
            memorial += `${idx + 1}. Partindo do vértice ${side.from}, segue com:\n`;
            memorial += `   - Azimute: ${side.azimuth.dms}\n`;
            memorial += `   - Rumo: ${side.azimuth.bearing}\n`;
            memorial += `   - Distância: ${side.distance.horizontal.toFixed(2)} m\n`;
            memorial += `   - Até o vértice ${side.to}\n\n`;
        });
        
        // Confrontações
        memorial += '4. CONFRONTAÇÕES\n';
        memorial += '-'.repeat(30) + '\n';
        memorial += this._generateConfrontationsINCRA(analysis);
        
        return memorial;
    }
    
    /**
     * Gera memorial para Prefeitura (formato municipal)
     */
    generatePrefeitura(analysis, options = {}) {
        const {
            endereco = 'ENDEREÇO DO IMÓVEL',
            lote = 'LOTE',
            quadra = 'QUADRA',
            loteamento = 'LOTEAMENTO'
        } = options;
        
        let memorial = 'MEMORIAL DESCRITIVO - PREFEITURA\n';
        memorial += '='.repeat(50) + '\n\n';
        
        // Identificação
        memorial += '1. IDENTIFICAÇÃO\n';
        memorial += '-'.repeat(20) + '\n';
        memorial += `Endereço: ${endereco}\n`;
        memorial += `Lote: ${lote}\n`;
        memorial += `Quadra: ${quadra}\n`;
        memorial += `Loteamento: ${loteamento}\n\n`;
        
        // Descrição
        memorial += '2. DESCRIÇÃO\n';
        memorial += '-'.repeat(20) + '\n';
        memorial += `O imóvel apresenta forma poligonal irregular com ${analysis.summary?.vertexCount} vértices,\n`;
        memorial += `área total de ${analysis.area?.area?.toFixed(2)} m² e perímetro de ${analysis.area?.perimeter?.toFixed(2)} m.\n\n`;
        
        // Alinhamentos
        memorial += '3. ALINHAMENTOS\n';
        memorial += '-'.repeat(20) + '\n';
        
        analysis.sides?.forEach((side, idx) => {
            memorial += `${idx + 1}. Do vértice ${side.from} ao vértice ${side.to}:\n`;
            memorial += `   Distância: ${side.distance.horizontal.toFixed(2)} m\n`;
            memorial += `   Azimute: ${side.azimuth.dms} (${side.azimuth.bearing})\n\n`;
        });
        
        return memorial;
    }
    
    /**
     * Gera cabeçalho do memorial
     */
    _generateHeader(titulo, proprietario, matricula) {
        let header = titulo.toUpperCase() + '\n';
        header += '='.repeat(titulo.length) + '\n\n';
        header += `Proprietário: ${proprietario}\n`;
        header += `Matrícula: ${matricula}\n`;
        return header;
    }
    
    /**
     * Gera seção de identificação
     */
    _generateIdentification(municipio, estado, data) {
        let id = 'IDENTIFICAÇÃO\n';
        id += '-'.repeat(20) + '\n';
        id += `Município: ${municipio} - ${estado}\n`;
        id += `Data: ${data}\n`;
        return id;
    }
    
    /**
     * Gera descrição do imóvel
     */
    _generateDescription(analysis) {
        let desc = 'DESCRIÇÃO DO IMÓVEL\n';
        desc += '-'.repeat(25) + '\n';
        desc += `O imóvel apresenta forma poligonal com ${analysis.summary?.vertexCount} vértices,\n`;
        desc += `área total de ${analysis.area?.area?.toFixed(2)} m² (${analysis.area?.areaHa?.toFixed(4)} ha)\n`;
        desc += `e perímetro de ${analysis.area?.perimeter?.toFixed(2)} metros.\n`;
        
        if (analysis.summary?.centroid) {
            desc += `Centroide geográfico: X=${analysis.summary.centroid.x.toFixed(3)}, Y=${analysis.summary.centroid.y.toFixed(3)}\n`;
        }
        
        return desc;
    }
    
    /**
     * Gera alinhamentos
     */
    _generateAlignments(analysis) {
        let alignments = 'ALINHAMENTOS\n';
        alignments += '-'.repeat(20) + '\n';
        
        analysis.sides?.forEach((side, idx) => {
            alignments += `${idx + 1}. Partindo do vértice ${side.from}, segue com:\n`;
            alignments += `   - Azimute: ${side.azimuth.dms}\n`;
            alignments += `   - Rumo: ${side.azimuth.bearing}\n`;
            alignments += `   - Distância: ${side.distance.horizontal.toFixed(2)} m\n`;
            alignments += `   - Até o vértice ${side.to}\n\n`;
        });
        
        return alignments;
    }
    
    /**
     * Gera área e perímetro
     */
    _generateArea(analysis) {
        let area = 'ÁREA E PERÍMETRO\n';
        area += '-'.repeat(25) + '\n';
        area += `Área Total: ${analysis.area?.area?.toFixed(2)} m²\n`;
        area += `Área (hectares): ${analysis.area?.areaHa?.toFixed(4)} ha\n`;
        area += `Perímetro: ${analysis.area?.perimeter?.toFixed(2)} m\n`;
        
        if (analysis.interiorAngles) {
            area += `Erro Angular: ${analysis.interiorAngles.errorString}\n`;
        }
        
        return area;
    }
    
    /**
     * Gera confrontações
     */
    _generateConfrontations(analysis) {
        let conf = 'CONFRONTAÇÕES\n';
        conf += '-'.repeat(20) + '\n';
        conf += 'Norte: [descrição da confrontação norte]\n';
        conf += 'Sul: [descrição da confrontação sul]\n';
        conf += 'Leste: [descrição da confrontação leste]\n';
        conf += 'Oeste: [descrição da confrontação oeste]\n';
        conf += '\n*As confrontações deverão ser preenchidas com base em levantamento de campo.';
        return conf;
    }
    
    /**
     * Gera confrontações formato INCRA
     */
    _generateConfrontationsINCRA(analysis) {
        // Simplificado - em implementação real usaria coordenadas para determinar confrontações
        return 'Norte: [a ser preenchido]\nSul: [a ser preenchido]\nLeste: [a ser preenchido]\nOeste: [a ser preenchido]\n';
    }
    
    /**
     * Gera rodapé com responsável técnico
     */
    _generateFooter(responsavel, crea) {
        let footer = 'RESPONSÁVEL TÉCNICO\n';
        footer += '-'.repeat(25) + '\n';
        footer += `${responsavel}\n`;
        footer += `${crea}\n`;
        footer += `Data: ${new Date().toLocaleDateString('pt-BR')}\n`;
        return footer;
    }
    
    /**
     * Exporta memorial para arquivo
     */
    exportToFile(memorial, filename, format = 'txt') {
        const fs = require('fs');
        
        switch (format.toLowerCase()) {
            case 'txt':
                fs.writeFileSync(filename, memorial, 'utf-8');
                break;
            case 'html':
                const html = this._toHTML(memorial);
                fs.writeFileSync(filename, html, 'utf-8');
                break;
            case 'pdf':
                // Requer biblioteca adicional
                throw new Error('Exportação PDF requer biblioteca adicional (puppeteer/jsPDF)');
            default:
                throw new Error(`Formato não suportado: ${format}`);
        }
    }
    
    /**
     * Converte memorial para HTML
     */
    _toHTML(memorial) {
        let html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Memorial Descritivo</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
        h1, h2, h3 { color: #333; }
        h1 { border-bottom: 2px solid #333; padding-bottom: 10px; }
        h2 { border-bottom: 1px solid #666; padding-bottom: 5px; }
        pre { background: #f5f5f5; padding: 15px; border-radius: 5px; }
        table { border-collapse: collapse; width: 100%; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #f2f2f2; }
        .footer { margin-top: 50px; text-align: right; }
    </style>
</head>
<body>
    <pre>${memorial}</pre>
</body>
</html>`;
        
        return html;
    }
}

module.exports = MemorialGenerator;
