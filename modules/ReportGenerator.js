/**
 * Gerador de Relatórios - Sistema Métrica TOPO
 * Baseado nos relatórios do sistema original
 */

const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const ExcelJS = require('exceljs');

class ReportGenerator {
    constructor() {
        this.reportsDir = './reports';
        this.ensureReportsDirectory();
    }

    ensureReportsDirectory() {
        if (!fs.existsSync(this.reportsDir)) {
            fs.mkdirSync(this.reportsDir, { recursive: true });
        }
    }

    async generateProjectReport(projectId, database, format = 'json') {
        const projectData = await this.getProjectData(projectId, database);
        
        switch (format.toLowerCase()) {
            case 'pdf':
                return await this.generatePDFReport(projectData);
            case 'excel':
                return await this.generateExcelReport(projectData);
            case 'html':
                return await this.generateHTMLReport(projectData);
            case 'json':
            default:
                return await this.generateJSONReport(projectData);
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

        // Calcular estatísticas adicionais
        const statistics = this.calculateProjectStatistics(points, measurements, drawings);

        return {
            project: project,
            points: points,
            drawings: drawings,
            measurements: measurements,
            statistics: statistics,
            generatedAt: new Date().toISOString()
        };
    }

    calculateProjectStatistics(points, measurements, drawings) {
        const stats = {
            points: {
                total: points.length,
                withElevation: points.filter(p => p.elevation && p.elevation !== 0).length,
                withSigma: points.filter(p => p.sigma_x || p.sigma_y || p.sigma_z).length,
                byType: {},
                elevationRange: this.calculateElevationRange(points),
                sigmaStats: this.calculateSigmaStatistics(points)
            },
            measurements: {
                total: measurements.length,
                byType: {},
                distanceStats: this.calculateDistanceStatistics(measurements),
                angleStats: this.calculateAngleStatistics(measurements)
            },
            drawings: {
                total: drawings.length,
                byType: {}
            }
        };

        // Estatísticas de pontos por tipo
        points.forEach(point => {
            const type = point.point_type || 'UNKNOWN';
            stats.points.byType[type] = (stats.points.byType[type] || 0) + 1;
        });

        // Estatísticas de medições por tipo
        measurements.forEach(measurement => {
            const type = measurement.measurement_type || 'UNKNOWN';
            stats.measurements.byType[type] = (stats.measurements.byType[type] || 0) + 1;
        });

        // Estatísticas de desenhos por tipo
        drawings.forEach(drawing => {
            const type = drawing.drawing_type || 'UNKNOWN';
            stats.drawings.byType[type] = (stats.drawings.byType[type] || 0) + 1;
        });

        return stats;
    }

    calculateElevationRange(points) {
        const elevations = points.filter(p => p.elevation && p.elevation !== 0).map(p => p.elevation);
        if (elevations.length === 0) return null;

        return {
            min: Math.min(...elevations),
            max: Math.max(...elevations),
            mean: elevations.reduce((a, b) => a + b, 0) / elevations.length,
            stdDev: this.calculateStandardDeviation(elevations)
        };
    }

    calculateSigmaStatistics(points) {
        const sigmaX = points.filter(p => p.sigma_x).map(p => p.sigma_x);
        const sigmaY = points.filter(p => p.sigma_y).map(p => p.sigma_y);
        const sigmaZ = points.filter(p => p.sigma_z).map(p => p.sigma_z);

        return {
            sigmaX: sigmaX.length > 0 ? this.calculateBasicStats(sigmaX) : null,
            sigmaY: sigmaY.length > 0 ? this.calculateBasicStats(sigmaY) : null,
            sigmaZ: sigmaZ.length > 0 ? this.calculateBasicStats(sigmaZ) : null
        };
    }

    calculateDistanceStatistics(measurements) {
        const distances = measurements
            .filter(m => m.horizontal_distance)
            .map(m => m.horizontal_distance);

        if (distances.length === 0) return null;

        return {
            ...this.calculateBasicStats(distances),
            total: distances.reduce((a, b) => a + b, 0)
        };
    }

    calculateAngleStatistics(measurements) {
        const zenithAngles = measurements
            .filter(m => m.zenith_angle)
            .map(m => m.zenith_angle);

        const phaseAngles = measurements
            .filter(m => m.phase_angle)
            .map(m => m.phase_angle);

        return {
            zenith: zenithAngles.length > 0 ? this.calculateBasicStats(zenithAngles) : null,
            phase: phaseAngles.length > 0 ? this.calculateBasicStats(phaseAngles) : null
        };
    }

    calculateBasicStats(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        return {
            count: values.length,
            mean: mean,
            min: Math.min(...values),
            max: Math.max(...values),
            stdDev: this.calculateStandardDeviation(values)
        };
    }

    calculateStandardDeviation(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
        const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
        return Math.sqrt(avgSquaredDiff);
    }

    async generateJSONReport(projectData) {
        const report = {
            title: `Relatório do Projeto: ${projectData.project.name}`,
            generatedAt: projectData.generatedAt,
            projectInfo: {
                name: projectData.project.name,
                description: projectData.project.description,
                createdAt: projectData.project.created_at,
                updatedAt: projectData.project.updated_at
            },
            statistics: projectData.statistics,
            summary: this.generateSummary(projectData),
            recommendations: this.generateRecommendations(projectData),
            dataQuality: this.assessDataQuality(projectData)
        };

        return report;
    }

    async generatePDFReport(projectData) {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([595, 842]); // A4
        const { width, height } = page.getSize();
        const margin = 50;
        let yPosition = height - margin;

        // Fontes
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        // Título
        page.drawText(`Relatório do Projeto: ${projectData.project.name}`, {
            x: margin,
            y: yPosition,
            size: 18,
            font: boldFont,
            color: rgb(0, 0, 0),
        });
        yPosition -= 40;

        // Informações do projeto
        this.addTextSection(page, font, 'Informações do Projeto', margin, yPosition, 14);
        yPosition -= 25;
        
        this.addTextLine(page, font, `Nome: ${projectData.project.name}`, margin, yPosition);
        yPosition -= 20;
        
        this.addTextLine(page, font, `Descrição: ${projectData.project.description || 'N/A'}`, margin, yPosition);
        yPosition -= 20;
        
        this.addTextLine(page, font, `Data de Criação: ${new Date(projectData.project.created_at).toLocaleDateString()}`, margin, yPosition);
        yPosition -= 40;

        // Estatísticas
        this.addTextSection(page, font, 'Estatísticas Gerais', margin, yPosition, 14);
        yPosition -= 25;

        this.addTextLine(page, font, `Total de Pontos: ${projectData.statistics.points.total}`, margin, yPosition);
        yPosition -= 20;
        
        this.addTextLine(page, font, `Pontos com Cota: ${projectData.statistics.points.withElevation}`, margin, yPosition);
        yPosition -= 20;
        
        this.addTextLine(page, font, `Total de Medições: ${projectData.statistics.measurements.total}`, margin, yPosition);
        yPosition -= 20;
        
        this.addTextLine(page, font, `Total de Desenhos: ${projectData.statistics.drawings.total}`, margin, yPosition);
        yPosition -= 40;

        // Análise de qualidade
        const quality = this.assessDataQuality(projectData);
        this.addTextSection(page, font, 'Análise de Qualidade dos Dados', margin, yPosition, 14);
        yPosition -= 25;

        this.addTextLine(page, font, `Qualidade Geral: ${quality.overall}`, margin, yPosition);
        yPosition -= 20;
        
        this.addTextLine(page, font, `Pontualidade: ${quality.completeness}`, margin, yPosition);
        yPosition -= 20;
        
        this.addTextLine(page, font, `Precisão: ${quality.accuracy}`, margin, yPosition);
        yPosition -= 40;

        // Recomendações
        const recommendations = this.generateRecommendations(projectData);
        if (recommendations.length > 0) {
            this.addTextSection(page, font, 'Recomendações', margin, yPosition, 14);
            yPosition -= 25;

            recommendations.forEach(rec => {
                if (yPosition < margin + 30) {
                    // Nova página
                    const newPage = pdfDoc.addPage([595, 842]);
                    yPosition = newPage.getSize().height - margin;
                }
                
                this.addTextLine(page, font, `• ${rec}`, margin, yPosition);
                yPosition -= 18;
            });
        }

        // Rodapé
        const footerY = margin - 20;
        page.drawText(`Gerado em: ${new Date().toLocaleString()} - Métrica TOPO Web System`, {
            x: margin,
            y: footerY,
            size: 10,
            font: font,
            color: rgb(0.5, 0.5, 0.5),
        });

        const pdfBytes = await pdfDoc.save();
        const filename = `relatorio_${projectData.project.id}_${Date.now()}.pdf`;
        const outputPath = path.join(this.reportsDir, filename);
        
        fs.writeFileSync(outputPath, pdfBytes);
        return { path: outputPath, filename: filename };
    }

    async generateExcelReport(projectData) {
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Métrica TOPO Web System';
        workbook.created = new Date();

        // Planilha de resumo
        const summarySheet = workbook.addWorksheet('Resumo');
        summarySheet.addRow(['Relatório do Projeto']);
        summarySheet.addRow(['Nome:', projectData.project.name]);
        summarySheet.addRow(['Descrição:', projectData.project.description]);
        summarySheet.addRow(['Data de Geração:', new Date(projectData.generatedAt).toLocaleString()]);
        summarySheet.addRow([]);

        // Estatísticas
        summarySheet.addRow(['ESTATÍSTICAS']);
        summarySheet.addRow(['Pontos Totais:', projectData.statistics.points.total]);
        summarySheet.addRow(['Pontos com Cota:', projectData.statistics.points.withElevation]);
        summarySheet.addRow(['Pontos com Sigma:', projectData.statistics.points.withSigma]);
        summarySheet.addRow(['Medições Totais:', projectData.statistics.measurements.total]);
        summarySheet.addRow(['Desenhos Totais:', projectData.statistics.drawings.total]);
        summarySheet.addRow([]);

        // Análise de qualidade
        const quality = this.assessDataQuality(projectData);
        summarySheet.addRow(['ANÁLISE DE QUALIDADE']);
        summarySheet.addRow(['Qualidade Geral:', quality.overall]);
        summarySheet.addRow(['Pontualidade:', quality.completeness]);
        summarySheet.addRow(['Precisão:', quality.accuracy]);
        summarySheet.addRow([]);

        // Recomendações
        const recommendations = this.generateRecommendations(projectData);
        if (recommendations.length > 0) {
            summarySheet.addRow(['RECOMENDAÇÕES']);
            recommendations.forEach(rec => {
                summarySheet.addRow(['•', rec]);
            });
        }

        // Planilha de estatísticas detalhadas
        const statsSheet = workbook.addWorksheet('Estatísticas Detalhadas');
        
        // Estatísticas de pontos
        statsSheet.addRow(['ESTATÍSTICAS DE PONTOS']);
        statsSheet.addRow(['Tipo', 'Quantidade']);
        Object.entries(projectData.statistics.points.byType).forEach(([type, count]) => {
            statsSheet.addRow([type, count]);
        });
        statsSheet.addRow([]);

        // Estatísticas de medições
        statsSheet.addRow(['ESTATÍSTICAS DE MEDIDÕES']);
        statsSheet.addRow(['Tipo', 'Quantidade']);
        Object.entries(projectData.statistics.measurements.byType).forEach(([type, count]) => {
            statsSheet.addRow([type, count]);
        });
        statsSheet.addRow([]);

        // Planilha de pontos
        if (projectData.points.length > 0) {
            const pointsSheet = workbook.addWorksheet('Pontos');
            const headers = Object.keys(projectData.points[0]);
            pointsSheet.addRow(headers);

            projectData.points.forEach(point => {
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

        const filename = `relatorio_${projectData.project.id}_${Date.now()}.xlsx`;
        const outputPath = path.join(this.reportsDir, filename);
        
        await workbook.xlsx.writeFile(outputPath);
        return { path: outputPath, filename: filename };
    }

    async generateHTMLReport(projectData) {
        const quality = this.assessDataQuality(projectData);
        const recommendations = this.generateRecommendations(projectData);

        let html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Relatório - ${projectData.project.name}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background: #f0f0f0; padding: 20px; border-radius: 5px; }
        .section { margin: 20px 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
        .stat-card { background: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff; }
        .quality-good { border-left-color: #28a745; }
        .quality-warning { border-left-color: #ffc107; }
        .quality-error { border-left-color: #dc3545; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .recommendation { background: #fff3cd; padding: 10px; margin: 5px 0; border-radius: 3px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Relatório do Projeto: ${projectData.project.name}</h1>
        <p><strong>Descrição:</strong> ${projectData.project.description || 'N/A'}</p>
        <p><strong>Data de Geração:</strong> ${new Date(projectData.generatedAt).toLocaleString()}</p>
    </div>

    <div class="section">
        <h2>Estatísticas Gerais</h2>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>${projectData.statistics.points.total}</h3>
                <p>Pontos Totais</p>
            </div>
            <div class="stat-card">
                <h3>${projectData.statistics.points.withElevation}</h3>
                <p>Pontos com Cota</p>
            </div>
            <div class="stat-card">
                <h3>${projectData.statistics.measurements.total}</h3>
                <p>Medições Totais</p>
            </div>
            <div class="stat-card">
                <h3>${projectData.statistics.drawings.total}</h3>
                <p>Desenhos Totais</p>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>Análise de Qualidade</h2>
        <div class="stats-grid">
            <div class="stat-card ${this.getQualityClass(quality.overall)}">
                <h3>Qualidade Geral</h3>
                <p>${quality.overall}</p>
            </div>
            <div class="stat-card ${this.getQualityClass(quality.completeness)}">
                <h3>Pontualidade</h3>
                <p>${quality.completeness}</p>
            </div>
            <div class="stat-card ${this.getQualityClass(quality.accuracy)}">
                <h3>Precisão</h3>
                <p>${quality.accuracy}</p>
            </div>
        </div>
    </div>
`;

        // Adicionar tabelas de estatísticas detalhadas
        if (Object.keys(projectData.statistics.points.byType).length > 0) {
            html += `
    <div class="section">
        <h2>Pontos por Tipo</h2>
        <table>
            <tr><th>Tipo</th><th>Quantidade</th></tr>
`;
            Object.entries(projectData.statistics.points.byType).forEach(([type, count]) => {
                html += `<tr><td>${type}</td><td>${count}</td></tr>`;
            });
            html += `</table></div>`;
        }

        // Adicionar recomendações
        if (recommendations.length > 0) {
            html += `
    <div class="section">
        <h2>Recomendações</h2>
`;
            recommendations.forEach(rec => {
                html += `<div class="recommendation">• ${rec}</div>`;
            });
            html += `</div>`;
        }

        html += `
    <div style="margin-top: 40px; text-align: center; color: #666; font-size: 12px;">
        <p>Gerado por Métrica TOPO Web System em ${new Date().toLocaleString()}</p>
    </div>
</body>
</html>`;

        const filename = `relatorio_${projectData.project.id}_${Date.now()}.html`;
        const outputPath = path.join(this.reportsDir, filename);
        
        fs.writeFileSync(outputPath, html, 'utf8');
        return { path: outputPath, filename: filename };
    }

    // Métodos auxiliares
    addTextSection(page, font, title, x, y, size) {
        page.drawText(title, {
            x: x,
            y: y,
            size: size,
            font: font,
            color: rgb(0, 0, 0),
        });
    }

    addTextLine(page, font, text, x, y) {
        page.drawText(text, {
            x: x,
            y: y,
            size: 12,
            font: font,
            color: rgb(0, 0, 0),
        });
    }

    generateSummary(projectData) {
        return {
            totalElements: projectData.statistics.points.total + projectData.statistics.measurements.total + projectData.statistics.drawings.total,
            dataCompleteness: this.calculateCompleteness(projectData),
            hasElevationData: projectData.statistics.points.withElevation > 0,
            hasAccuracyData: projectData.statistics.points.withSigma > 0,
            hasGeometricData: projectData.statistics.measurements.total > 0
        };
    }

    generateRecommendations(projectData) {
        const recommendations = [];
        const stats = projectData.statistics;

        // Verificar completude dos dados
        if (stats.points.total > 0) {
            const elevationRatio = stats.points.withElevation / stats.points.total;
            if (elevationRatio < 0.5) {
                recommendations.push('Considere adicionar dados de elevação para melhor análise topográfica');
            }

            const sigmaRatio = stats.points.withSigma / stats.points.total;
            if (sigmaRatio < 0.3) {
                recommendations.push('Adicionar informações de precisão (sigma) melhorará a qualidade do levantamento');
            }
        }

        // Verificar quantidade de medições
        if (stats.measurements.total === 0 && stats.points.total > 10) {
            recommendations.push('Adicionar medições de campo para aumentar a precisão do levantamento');
        }

        // Verificar desenhos
        if (stats.drawings.total === 0 && stats.points.total > 50) {
            recommendations.push('Considere criar desenhos técnicos para visualização dos dados');
        }

        // Verificar distribuição de tipos de pontos
        const pointTypes = Object.keys(stats.points.byType);
        if (pointTypes.length === 1 && pointTypes[0] === 'UNKNOWN') {
            recommendations.push('Classifique os pontos por tipo para melhor organização dos dados');
        }

        if (recommendations.length === 0) {
            recommendations.push('Os dados do projeto estão bem estruturados e completos');
        }

        return recommendations;
    }

    assessDataQuality(projectData) {
        const stats = projectData.statistics;
        let overallScore = 100;
        let completenessScore = 100;
        let accuracyScore = 100;

        // Avaliar completude
        if (stats.points.total > 0) {
            const elevationRatio = stats.points.withElevation / stats.points.total;
            const sigmaRatio = stats.points.withSigma / stats.points.total;
            
            completenessScore = Math.round((elevationRatio * 0.6 + sigmaRatio * 0.4) * 100);
        }

        // Avaliar precisão
        if (stats.points.total > 0) {
            const sigmaRatio = stats.points.withSigma / stats.points.total;
            accuracyScore = Math.round(sigmaRatio * 100);
        }

        // Score geral
        overallScore = Math.round((completenessScore * 0.5 + accuracyScore * 0.5));

        return {
            overall: this.getQualityLabel(overallScore),
            completeness: this.getQualityLabel(completenessScore),
            accuracy: this.getQualityLabel(accuracyScore),
            scores: {
                overall: overallScore,
                completeness: completenessScore,
                accuracy: accuracyScore
            }
        };
    }

    getQualityLabel(score) {
        if (score >= 80) return 'Excelente';
        if (score >= 60) return 'Bom';
        if (score >= 40) return 'Regular';
        return 'Precisa Melhorar';
    }

    getQualityClass(quality) {
        switch (quality) {
            case 'Excelente': return 'quality-good';
            case 'Bom': return 'quality-good';
            case 'Regular': return 'quality-warning';
            case 'Precisa Melhorar': return 'quality-error';
            default: return '';
        }
    }

    calculateCompleteness(projectData) {
        const stats = projectData.statistics;
        if (stats.points.total === 0) return 0;

        const elevationRatio = stats.points.withElevation / stats.points.total;
        const sigmaRatio = stats.points.withSigma / stats.points.total;
        
        return Math.round((elevationRatio * 0.6 + sigmaRatio * 0.4) * 100);
    }
}

module.exports = ReportGenerator;
