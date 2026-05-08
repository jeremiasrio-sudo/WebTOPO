/**
 * Exportador de Dados - Sistema Métrica TOPO
 * Suporta múltiplos formatos de exportação
 */

const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const ExcelJS = require('exceljs');
const { PDFDocument, rgb } = require('pdf-lib');
const { XMLBuilder } = require('xml2js');
const AltimetryProcessor = require('./AltimetryProcessor');

class DataExporter {
    constructor() {
        this.exportsDir = './exports';
        this.ensureExportsDirectory();
    }

    ensureExportsDirectory() {
        if (!fs.existsSync(this.exportsDir)) {
            fs.mkdirSync(this.exportsDir, { recursive: true });
        }
    }

    async exportProject(projectId, format, database) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `project_${projectId}_${timestamp}.${format}`;
        const outputPath = path.join(this.exportsDir, filename);

        // Buscar dados do projeto
        const projectData = await this.getProjectData(projectId, database);

        try {
            switch (format.toLowerCase()) {
                case 'json':
                    return await this.exportToJSON(projectData, outputPath);
                case 'csv':
                    return await this.exportToCSV(projectData, outputPath);
                case 'xlsx':
                    return await this.exportToExcel(projectData, outputPath);
                case 'pdf':
                    return await this.exportToPDF(projectData, outputPath);
                case 'dxf':
                    return await this.exportToDXF(projectData, outputPath);
                case 'kml':
                    return await this.exportToKML(projectData, outputPath);
                case 'geojson':
                    return await this.exportToGeoJSON(projectData, outputPath);
                case 'xml':
                    return await this.exportToXML(projectData, outputPath);
                default:
                    throw new Error(`Formato de exportação não suportado: ${format}`);
            }
        } catch (error) {
            throw new Error(`Erro na exportação: ${error.message}`);
        }
    }

    async getProjectData(projectId, database) {
        const project = database.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
        if (!project) {
            throw new Error('Projeto não encontrado');
        }

        const points = database.prepare('SELECT * FROM points WHERE project_id = ?').all(projectId);
        const drawings = database.prepare('SELECT * FROM drawings WHERE project_id = ?').all(projectId);
        const measurements = database.prepare('SELECT * FROM measurements WHERE project_id = ?').all(projectId);

        return {
            project: project,
            points: points,
            drawings: drawings,
            measurements: measurements,
            exportInfo: {
                timestamp: new Date().toISOString(),
                version: '2.0.0',
                source: 'Métrica TOPO Web System'
            }
        };
    }

    async exportToJSON(data, outputPath) {
        const jsonData = JSON.stringify(data, null, 2);
        fs.writeFileSync(outputPath, jsonData, 'utf8');
        return outputPath;
    }

    async exportToCSV(data, outputPath) {
        let csvContent = '';

        // Exportar pontos
        if (data.points && data.points.length > 0) {
            csvContent += 'PONTOS\n';
            const headers = Object.keys(data.points[0]);
            csvContent += headers.join(',') + '\n';
            
            data.points.forEach(point => {
                const values = headers.map(header => {
                    const value = point[header];
                    return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
                });
                csvContent += values.join(',') + '\n';
            });
            csvContent += '\n';
        }

        // Exportar medições
        if (data.measurements && data.measurements.length > 0) {
            csvContent += 'MEDICOES\n';
            const headers = Object.keys(data.measurements[0]);
            csvContent += headers.join(',') + '\n';
            
            data.measurements.forEach(measurement => {
                const values = headers.map(header => {
                    const value = measurement[header];
                    return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
                });
                csvContent += values.join(',') + '\n';
            });
        }

        fs.writeFileSync(outputPath, csvContent, 'utf8');
        return outputPath;
    }

    async exportToExcel(data, outputPath) {
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Métrica TOPO Web System';
        workbook.created = new Date();

        // Planilha de resumo
        const summarySheet = workbook.addWorksheet('Resumo');
        summarySheet.addRow(['Relatório do Projeto']);
        summarySheet.addRow(['Nome:', data.project.name]);
        summarySheet.addRow(['Descrição:', data.project.description]);
        summarySheet.addRow(['Data de Criação:', data.project.created_at]);
        summarySheet.addRow(['Total de Pontos:', data.points.length]);
        summarySheet.addRow(['Total de Desenhos:', data.drawings.length]);
        summarySheet.addRow(['Total de Medições:', data.measurements.length]);

        // Planilha de pontos
        if (data.points && data.points.length > 0) {
            const pointsSheet = workbook.addWorksheet('Pontos');
            const headers = Object.keys(data.points[0]);
            pointsSheet.addRow(headers);

            data.points.forEach(point => {
                const values = headers.map(header => point[header] || '');
                pointsSheet.addRow(values);
            });

            // Formatar colunas numéricas
            pointsSheet.columns.forEach((column, index) => {
                if (['north', 'east', 'elevation', 'sigma_x', 'sigma_y', 'sigma_z'].includes(headers[index])) {
                    column.numFmt = '#,##0.000';
                }
            });
        }

        // Planilha de medições
        if (data.measurements && data.measurements.length > 0) {
            const measurementsSheet = workbook.addWorksheet('Medições');
            const headers = Object.keys(data.measurements[0]);
            measurementsSheet.addRow(headers);

            data.measurements.forEach(measurement => {
                const values = headers.map(header => measurement[header] || '');
                measurementsSheet.addRow(values);
            });

            // Formatar colunas numéricas
            measurementsSheet.columns.forEach((column, index) => {
                if (['phase_angle', 'zenith_angle', 'slope_distance', 'horizontal_distance', 
                     'vertical_distance', 'instrument_height', 'target_height'].includes(headers[index])) {
                    column.numFmt = '#,##0.000';
                }
            });
        }

        // Planilha de desenhos
        if (data.drawings && data.drawings.length > 0) {
            const drawingsSheet = workbook.addWorksheet('Desenhos');
            const headers = Object.keys(data.drawings[0]);
            drawingsSheet.addRow(headers);

            data.drawings.forEach(drawing => {
                const values = headers.map(header => drawing[header] || '');
                drawingsSheet.addRow(values);
            });
        }

        await workbook.xlsx.writeFile(outputPath);
        return outputPath;
    }

    async exportToPDF(data, outputPath) {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([595, 842]); // A4
        const { width, height } = page.getSize();
        const fontSize = 12;
        const margin = 50;

        let yPosition = height - margin;

        // Título
        page.drawText('Relatório do Projeto - Métrica TOPO', {
            x: margin,
            y: yPosition,
            size: 18,
            color: rgb(0, 0, 0),
        });
        yPosition -= 40;

        // Informações do projeto
        page.drawText(`Nome: ${data.project.name}`, {
            x: margin,
            y: yPosition,
            size: fontSize,
            color: rgb(0, 0, 0),
        });
        yPosition -= 20;

        page.drawText(`Descrição: ${data.project.description || ''}`, {
            x: margin,
            y: yPosition,
            size: fontSize,
            color: rgb(0, 0, 0),
        });
        yPosition -= 20;

        page.drawText(`Data de Criação: ${new Date(data.project.created_at).toLocaleDateString()}`, {
            x: margin,
            y: yPosition,
            size: fontSize,
            color: rgb(0, 0, 0),
        });
        yPosition -= 40;

        // Estatísticas
        page.drawText('Estatísticas:', {
            x: margin,
            y: yPosition,
            size: 14,
            color: rgb(0, 0, 0),
        });
        yPosition -= 20;

        page.drawText(`Total de Pontos: ${data.points.length}`, {
            x: margin,
            y: yPosition,
            size: fontSize,
            color: rgb(0, 0, 0),
        });
        yPosition -= 20;

        page.drawText(`Total de Desenhos: ${data.drawings.length}`, {
            x: margin,
            y: yPosition,
            size: fontSize,
            color: rgb(0, 0, 0),
        });
        yPosition -= 20;

        page.drawText(`Total de Medições: ${data.measurements.length}`, {
            x: margin,
            y: yPosition,
            size: fontSize,
            color: rgb(0, 0, 0),
        });
        yPosition -= 40;

        // Lista de pontos (primeiros 20)
        if (data.points.length > 0) {
            page.drawText('Pontos (primeiros 20):', {
                x: margin,
                y: yPosition,
                size: 14,
                color: rgb(0, 0, 0),
            });
            yPosition -= 20;

            const pointsToShow = Math.min(20, data.points.length);
            for (let i = 0; i < pointsToShow; i++) {
                const point = data.points[i];
                const text = `${point.name}: N=${point.north?.toFixed(3)}, E=${point.east?.toFixed(3)}, Z=${point.elevation?.toFixed(3)}`;
                
                if (yPosition < margin + 20) {
                    // Nova página
                    const newPage = pdfDoc.addPage([595, 842]);
                    yPosition = newPage.getSize().height - margin;
                }

                page.drawText(text, {
                    x: margin,
                    y: yPosition,
                    size: 10,
                    color: rgb(0, 0, 0),
                });
                yPosition -= 15;
            }
        }

        const pdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, pdfBytes);
        return outputPath;
    }

    async exportToDXF(data, outputPath) {
        let dxfContent = '0\nSECTION\n2\nHEADER\n9\n$ACADVERmetadata\n1\nAC1015\n9\n$HANDSEED\n5\nFFFF\n0\nENDSEC\n';
        dxfContent += '0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n1\n0\nLAYER\n2\nPOINTS\n70\n0\n62\n1\n6\nCONTINUOUS\n0\nLAYER\n2\nCURVAS\n70\n0\n62\n3\n6\nCONTINUOUS\n0\nENDTAB\n0\nENDSEC\n';
        dxfContent += '0\nSECTION\n2\nENTITIES\n';

        // Exportar pontos como entidades POINT no DXF
        if (data.points && data.points.length > 0) {
            data.points.forEach(point => {
                const x = point.east || point.x;
                const y = point.north || point.y;
                const z = point.elevation || point.z || 0;

                if (y !== undefined && x !== undefined) {
                    // Entidade POINT
                    dxfContent += '0\nPOINT\n8\nPOINTS\n10\n' + x.toFixed(3) + '\n20\n' + y.toFixed(3) + '\n30\n' + z.toFixed(3) + '\n';

                    // Entidade TEXT (Nome do ponto)
                    dxfContent += '0\nTEXT\n8\nPOINT_LABELS\n10\n' + (x + 0.2).toFixed(3) + '\n20\n' + (y + 0.2).toFixed(3) + '\n30\n' + z.toFixed(3) + '\n40\n0.5\n1\n' + (point.name || 'P') + '\n';
                }
            });

            // Geração automática de curvas de nível se houver pontos o suficiente
            if (data.points.length >= 3) {
                try {
                    const altProcessor = new AltimetryProcessor();
                    const pts = data.points.map(p => ({ x: p.east || p.x, y: p.north || p.y, z: p.elevation || p.z || 0 }));
                    altProcessor.generateTIN(pts);
                    const contours = altProcessor.generateContours(1.0); // Intervalo de 1m padrão

                    contours.forEach(level => {
                        level.segments.forEach(seg => {
                            dxfContent += '0\nLINE\n8\nCURVAS\n';
                            dxfContent += '10\n' + seg[0].x.toFixed(3) + '\n20\n' + seg[0].y.toFixed(3) + '\n30\n' + level.elevation.toFixed(3) + '\n';
                            dxfContent += '11\n' + seg[1].x.toFixed(3) + '\n21\n' + seg[1].y.toFixed(3) + '\n31\n' + level.elevation.toFixed(3) + '\n';
                        });
                    });
                } catch (e) {
                    console.error('Erro ao gerar curvas para DXF:', e.message);
                }
            }
        }

        dxfContent += '0\nENDSEC\n0\nEOF';

        fs.writeFileSync(outputPath, dxfContent, 'utf8');
        return outputPath;
    }

    async exportToKML(data, outputPath) {
        let kmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n';
        kmlContent += '<kml xmlns="http://www.opengis.net/kml/2.2">\n';
        kmlContent += '<Document>\n';
        kmlContent += `<name>${data.project.name}</name>\n`;
        kmlContent += `<description>${data.project.description || ''}</description>\n`;

        // Exportar pontos como placemarks
        if (data.points && data.points.length > 0) {
            data.points.forEach(point => {
                if (point.north && point.east) {
                    // Converter coordenadas UTM para geográficas (simplificado)
                    const geoCoords = this.UTMToGeo(point.east, point.north);
                    
                    kmlContent += '<Placemark>\n';
                    kmlContent += `<name>${point.name}</name>\n`;
                    kmlContent += `<description>${point.description || ''}</description>\n`;
                    kmlContent += '<Point>\n';
                    kmlContent += `<coordinates>${geoCoords.longitude},${geoCoords.latitude},0</coordinates>\n`;
                    kmlContent += '</Point>\n';
                    kmlContent += '</Placemark>\n';
                }
            });
        }

        kmlContent += '</Document>\n';
        kmlContent += '</kml>\n';

        fs.writeFileSync(outputPath, kmlContent, 'utf8');
        return outputPath;
    }

    async exportToGeoJSON(data, outputPath) {
        const features = [];

        // Converter pontos para features GeoJSON
        if (data.points && data.points.length > 0) {
            data.points.forEach(point => {
                if (point.north && point.east) {
                    const geoCoords = this.UTMToGeo(point.east, point.north);
                    
                    features.push({
                        type: 'Feature',
                        geometry: {
                            type: 'Point',
                            coordinates: [geoCoords.longitude, geoCoords.latitude]
                        },
                        properties: {
                            name: point.name,
                            description: point.description,
                            elevation: point.elevation,
                            sigma_x: point.sigma_x,
                            sigma_y: point.sigma_y,
                            sigma_z: point.sigma_z,
                            point_type: point.point_type
                        }
                    });
                }
            });
        }

        const geoJSON = {
            type: 'FeatureCollection',
            features: features
        };

        fs.writeFileSync(outputPath, JSON.stringify(geoJSON, null, 2), 'utf8');
        return outputPath;
    }

    async exportToXML(data, outputPath) {
        const builder = new XMLBuilder({
            rootName: 'MetricaTopoProject',
            renderOpts: { pretty: true }
        });

        const xmlData = {
            project: data.project,
            points: { point: data.points },
            drawings: { drawing: data.drawings },
            measurements: { measurement: data.measurements },
            exportInfo: data.exportInfo
        };

        const xmlContent = builder.build(xmlData);
        fs.writeFileSync(outputPath, xmlContent, 'utf8');
        return outputPath;
    }

    // Métodos utilitários
    UTMToGeo(east, north) {
        // Conversão simplificada UTM para geográficas
        // Em produção usar biblioteca como proj4js
        
        const zone = 22; // Fuso 22 (Brasil)
        const falseEasting = 500000;
        const falseNorthing = 10000000; // Hemisfério sul
        
        const x = east - falseEasting;
        const y = north - falseNorthing;
        
        // Conversão aproximada
        const longitude = x / (111320 * Math.cos(y * Math.PI / 180 / 110540));
        const latitude = y / 110540;
        
        return {
            longitude: longitude,
            latitude: latitude
        };
    }

    // Exportação em lote
    async exportBatch(projectIds, formats, database) {
        const results = [];
        
        for (const projectId of projectIds) {
            for (const format of formats) {
                try {
                    const outputPath = await this.exportProject(projectId, format, database);
                    results.push({
                        projectId,
                        format,
                        success: true,
                        path: outputPath
                    });
                } catch (error) {
                    results.push({
                        projectId,
                        format,
                        success: false,
                        error: error.message
                    });
                }
            }
        }
        
        return results;
    }

    // Limpar exports antigos
    cleanOldExports(daysOld = 30) {
        const files = fs.readdirSync(this.exportsDir);
        const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
        let deletedCount = 0;
        
        files.forEach(file => {
            const filePath = path.join(this.exportsDir, file);
            const stats = fs.statSync(filePath);
            
            if (stats.mtime.getTime() < cutoffTime) {
                fs.unlinkSync(filePath);
                deletedCount++;
            }
        });
        
        return deletedCount;
    }

    // Listar exports
    listExports() {
        const files = fs.readdirSync(this.exportsDir);
        return files.map(file => {
            const filePath = path.join(this.exportsDir, file);
            const stats = fs.statSync(filePath);
            
            return {
                name: file,
                path: filePath,
                size: stats.size,
                created: stats.birthtime,
                modified: stats.mtime
            };
        });
    }
}

module.exports = DataExporter;
