const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const ini = require('ini');
const ExcelJS = require('exceljs');
const dxfParser = require('dxf-parser');
const sharp = require('sharp');

class FileAnalyzer {
    constructor() {
        this.supportedFormats = {
            '.xlsx': 'excel',
            '.xls': 'excel', 
            '.ini': 'ini',
            '.dat': 'text',
            '.txt': 'text',
            '.dxf': 'dxf',
            '.png': 'image',
            '.jpg': 'image',
            '.jpeg': 'image',
            '.svg': 'image',
            '.mdb': 'database',
            '.json': 'json'
        };
    }

    async analyzeFile(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        const format = this.supportedFormats[ext];
        
        if (!format) {
            return { error: `Formato não suportado: ${ext}` };
        }

        try {
            switch (format) {
                case 'excel':
                    return await this.analyzeExcel(filePath);
                case 'ini':
                    return this.analyzeIni(filePath);
                case 'text':
                    return this.analyzeText(filePath);
                case 'dxf':
                    return this.analyzeDxf(filePath);
                case 'image':
                    return await this.analyzeImage(filePath);
                case 'json':
                    return this.analyzeJson(filePath);
                default:
                    return { error: `Análise não implementada para: ${format}` };
            }
        } catch (error) {
            return { error: `Erro ao analisar arquivo: ${error.message}` };
        }
    }

    async analyzeExcel(filePath) {
        const workbook = XLSX.readFile(filePath);
        const result = {
            type: 'Excel',
            sheets: [],
            metadata: {
                sheetNames: workbook.SheetNames,
                sheetCount: workbook.SheetNames.length
            }
        };

        workbook.SheetNames.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            result.sheets.push({
                name: sheetName,
                rows: data.length,
                columns: data[0] ? data[0].length : 0,
                preview: data.slice(0, 5),
                hasHeaders: this.detectHeaders(data)
            });
        });

        return result;
    }

    analyzeIni(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = ini.parse(content);
        
        return {
            type: 'INI',
            sections: Object.keys(parsed),
            content: parsed,
            size: content.length
        };
    }

    analyzeText(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n');
        
        return {
            type: 'Text',
            lines: lines.length,
            size: content.length,
            preview: lines.slice(0, 10),
            encoding: 'utf-8'
        };
    }

    analyzeDxf(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parser = new dxfParser();
        
        try {
            const dxf = parser.parseSync(content);
            
            return {
                type: 'DXF',
                entities: dxf.entities ? dxf.entities.length : 0,
                layers: dxf.layers ? Object.keys(dxf.layers) : [],
                blocks: dxf.blocks ? Object.keys(dxf.blocks) : [],
                header: dxf.header || {},
                preview: {
                    entities: dxf.entities ? dxf.entities.slice(0, 5) : [],
                    totalEntities: dxf.entities ? dxf.entities.length : 0
                }
            };
        } catch (error) {
            return {
                type: 'DXF',
                error: `Erro ao parsear DXF: ${error.message}`,
                content: content.substring(0, 1000)
            };
        }
    }

    async analyzeImage(filePath) {
        const metadata = await sharp(filePath).metadata();
        
        return {
            type: 'Image',
            format: metadata.format,
            width: metadata.width,
            height: metadata.height,
            channels: metadata.channels,
            density: metadata.density,
            hasAlpha: metadata.hasAlpha,
            size: metadata.size
        };
    }

    analyzeJson(filePath) {
        const content = fs.readFileSync(filePath, 'utf-8');
        
        try {
            const parsed = JSON.parse(content);
            
            return {
                type: 'JSON',
                structure: this.analyzeJsonStructure(parsed),
                keys: this.getAllKeys(parsed),
                preview: parsed
            };
        } catch (error) {
            return {
                type: 'JSON',
                error: `JSON inválido: ${error.message}`,
                content: content.substring(0, 1000)
            };
        }
    }

    analyzeJsonStructure(obj, depth = 0) {
        if (depth > 3) return '...';
        
        if (Array.isArray(obj)) {
            return `Array[${obj.length}]`;
        }
        
        if (typeof obj === 'object' && obj !== null) {
            const keys = Object.keys(obj);
            const result = {};
            keys.slice(0, 5).forEach(key => {
                result[key] = this.analyzeJsonStructure(obj[key], depth + 1);
            });
            if (keys.length > 5) result['...'] = '...';
            return result;
        }
        
        return typeof obj;
    }

    getAllKeys(obj, prefix = '') {
        let keys = [];
        
        if (Array.isArray(obj)) {
            obj.forEach((item, index) => {
                keys = keys.concat(this.getAllKeys(item, `${prefix}[${index}]`));
            });
        } else if (typeof obj === 'object' && obj !== null) {
            Object.keys(obj).forEach(key => {
                keys.push(prefix ? `${prefix}.${key}` : key);
                keys = keys.concat(this.getAllKeys(obj[key], prefix ? `${prefix}.${key}` : key));
            });
        }
        
        return keys;
    }

    detectHeaders(data) {
        if (data.length < 2) return false;
        
        const firstRow = data[0];
        const secondRow = data[1];
        
        return firstRow.some((cell, index) => {
            const secondCell = secondRow[index];
            return typeof cell === 'string' && typeof secondCell !== 'string';
        });
    }

    async analyzeDirectory(dirPath, maxFiles = 50) {
        const results = [];
        
        const walk = (currentPath, depth = 0) => {
            if (depth > 3 || results.length >= maxFiles) return;
            
            try {
                const items = fs.readdirSync(currentPath);
                
                for (const item of items) {
                    if (results.length >= maxFiles) break;
                    
                    const itemPath = path.join(currentPath, item);
                    const stat = fs.statSync(itemPath);
                    
                    if (stat.isDirectory()) {
                        walk(itemPath, depth + 1);
                    } else {
                        const ext = path.extname(item).toLowerCase();
                        if (this.supportedFormats[ext]) {
                            results.push({
                                path: itemPath,
                                relative: path.relative(dirPath, itemPath),
                                size: stat.size,
                                modified: stat.mtime
                            });
                        }
                    }
                }
            } catch (error) {
                console.error(`Erro ao ler diretório ${currentPath}: ${error.message}`);
            }
        };
        
        walk(dirPath);
        return results;
    }
}

module.exports = FileAnalyzer;

// CLI usage
if (require.main === module) {
    const analyzer = new FileAnalyzer();
    const filePath = process.argv[2];
    
    if (!filePath) {
        console.log('Uso: node file-analyzer.js <arquivo_ou_diretorio>');
        process.exit(1);
    }
    
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
        analyzer.analyzeDirectory(filePath).then(files => {
            console.log(`\nArquivos encontrados em: ${filePath}`);
            console.log('='.repeat(50));
            files.forEach(file => {
                console.log(`${file.relative} (${file.size} bytes)`);
            });
        });
    } else {
        analyzer.analyzeFile(filePath).then(result => {
            console.log(`\nAnálise do arquivo: ${filePath}`);
            console.log('='.repeat(50));
            console.log(JSON.stringify(result, null, 2));
        });
    }
}
