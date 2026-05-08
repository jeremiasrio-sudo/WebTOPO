const fs = require('fs');
const path = require('path');
const readline = require('readline');

class LogAnalyzer {
    constructor() {
        this.supportedFormats = ['.log', '.txt', '.out', '.err', '.trace'];
        this.logPatterns = {
            timestamp: /\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}/,
            error: /\b(error|erro|exception|falha|failed|failure)\b/i,
            warning: /\b(warning|aviso|warn)\b/i,
            info: /\b(info|informação|informacao)\b/i,
            debug: /\b(debug|depurar)\b/i,
            critical: /\b(critical|crítico|critico|fatal)\b/i,
            ip: /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
            url: /https?:\/\/[^\s]+/,
            email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/
        };
    }

    async analyzeLogFile(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        
        if (!this.supportedFormats.includes(ext) && !filePath.toLowerCase().includes('log')) {
            throw new Error(`Formato de log não suportado: ${ext}`);
        }

        try {
            const stats = fs.statSync(filePath);
            const content = await this.readFileContent(filePath);
            
            const analysis = {
                type: 'Log File',
                format: ext,
                size: stats.size,
                modified: stats.mtime,
                lines: content.split('\n').length,
                encoding: 'utf-8',
                summary: this.generateSummary(content),
                patterns: this.analyzePatterns(content),
                timeline: this.analyzeTimeline(content),
                errors: this.extractErrors(content),
                warnings: this.extractWarnings(content),
                statistics: this.calculateStatistics(content),
                recommendations: this.generateRecommendations(content)
            };

            return analysis;
        } catch (error) {
            return {
                type: 'Log File',
                error: `Erro ao analisar log: ${error.message}`,
                filePath: filePath
            };
        }
    }

    async readFileContent(filePath) {
        return new Promise((resolve, reject) => {
            const content = [];
            const readStream = fs.createReadStream(filePath, { encoding: 'utf8' });
            const rl = readline.createInterface({
                input: readStream,
                crlfDelay: Infinity
            });

            rl.on('line', (line) => {
                content.push(line);
            });

            rl.on('close', () => {
                resolve(content.join('\n'));
            });

            rl.on('error', (error) => {
                reject(error);
            });
        });
    }

    generateSummary(content) {
        const lines = content.split('\n');
        const totalLines = lines.length;
        const emptyLines = lines.filter(line => !line.trim()).length;
        const nonEmptyLines = totalLines - emptyLines;
        
        // Detectar tipo de log baseado no conteúdo
        let logType = 'Unknown';
        if (content.includes('ERROR') || content.includes('Exception')) {
            logType = 'Error Log';
        } else if (content.includes('INFO') || content.includes('DEBUG')) {
            logType = 'Application Log';
        } else if (content.includes('Access') || content.includes('Request')) {
            logType = 'Access Log';
        } else if (content.includes('System') || content.includes('Kernel')) {
            logType = 'System Log';
        }

        return {
            totalLines: totalLines,
            emptyLines: emptyLines,
            nonEmptyLines: nonEmptyLines,
            logType: logType,
            estimatedTimeRange: this.estimateTimeRange(content)
        };
    }

    estimateTimeRange(content) {
        const timestamps = content.match(this.logPatterns.timestamp);
        if (!timestamps || timestamps.length < 2) {
            return null;
        }

        const dates = timestamps.map(ts => new Date(ts)).filter(date => !isNaN(date));
        if (dates.length < 2) {
            return null;
        }

        dates.sort();
        const start = dates[0];
        const end = dates[dates.length - 1];
        const duration = end - start;

        return {
            start: start.toISOString(),
            end: end.toISOString(),
            duration: duration,
            durationHuman: this.formatDuration(duration)
        };
    }

    formatDuration(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days} dias`;
        if (hours > 0) return `${hours} horas`;
        if (minutes > 0) return `${minutes} minutos`;
        return `${seconds} segundos`;
    }

    analyzePatterns(content) {
        const patterns = {};
        
        for (const [name, pattern] of Object.entries(this.logPatterns)) {
            const matches = content.match(new RegExp(pattern.source, 'gi'));
            patterns[name] = {
                count: matches ? matches.length : 0,
                samples: matches ? matches.slice(0, 5) : []
            };
        }

        return patterns;
    }

    analyzeTimeline(content) {
        const lines = content.split('\n');
        const timeline = [];
        const hourCounts = {};
        
        lines.forEach((line, index) => {
            const timestamp = line.match(this.logPatterns.timestamp);
            if (timestamp) {
                const date = new Date(timestamp[0]);
                if (!isNaN(date)) {
                    const hour = date.getHours();
                    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
                    
                    timeline.push({
                        line: index + 1,
                        timestamp: timestamp[0],
                        hour: hour,
                        content: line.substring(0, 100)
                    });
                }
            }
        });

        // Agrupar por hora do dia
        const hourlyDistribution = [];
        for (let i = 0; i < 24; i++) {
            hourlyDistribution.push({
                hour: i,
                count: hourCounts[i] || 0
            });
        }

        return {
            totalEntries: timeline.length,
            hourlyDistribution: hourlyDistribution,
            peakHour: this.findPeakHour(hourCounts),
            samples: timeline.slice(0, 10)
        };
    }

    findPeakHour(hourCounts) {
        let maxCount = 0;
        let peakHour = null;
        
        for (const [hour, count] of Object.entries(hourCounts)) {
            if (count > maxCount) {
                maxCount = count;
                peakHour = parseInt(hour);
            }
        }
        
        return peakHour ? { hour: peakHour, count: maxCount } : null;
    }

    extractErrors(content) {
        const lines = content.split('\n');
        const errors = [];
        
        lines.forEach((line, index) => {
            if (this.logPatterns.error.test(line)) {
                errors.push({
                    line: index + 1,
                    content: line.trim(),
                    severity: this.determineSeverity(line),
                    context: this.extractContext(lines, index)
                });
            }
        });

        return {
            total: errors.length,
            errors: errors.slice(0, 50), // Limitar para evitar output muito grande
            bySeverity: this.groupBySeverity(errors)
        };
    }

    extractWarnings(content) {
        const lines = content.split('\n');
        const warnings = [];
        
        lines.forEach((line, index) => {
            if (this.logPatterns.warning.test(line) && !this.logPatterns.error.test(line)) {
                warnings.push({
                    line: index + 1,
                    content: line.trim(),
                    context: this.extractContext(lines, index)
                });
            }
        });

        return {
            total: warnings.length,
            warnings: warnings.slice(0, 30)
        };
    }

    determineSeverity(line) {
        const criticalWords = ['critical', 'fatal', 'crítico', 'critico'];
        const highWords = ['exception', 'error', 'erro', 'failed', 'failure'];
        
        if (criticalWords.some(word => line.toLowerCase().includes(word))) {
            return 'critical';
        }
        if (highWords.some(word => line.toLowerCase().includes(word))) {
            return 'high';
        }
        return 'medium';
    }

    extractContext(lines, index, contextSize = 2) {
        const start = Math.max(0, index - contextSize);
        const end = Math.min(lines.length - 1, index + contextSize);
        
        return lines.slice(start, end + 1).map((line, i) => ({
            lineNumber: start + i + 1,
            content: line.trim(),
            isTarget: start + i === index
        }));
    }

    groupBySeverity(errors) {
        const grouped = { critical: 0, high: 0, medium: 0 };
        
        errors.forEach(error => {
            grouped[error.severity] = (grouped[error.severity] || 0) + 1;
        });
        
        return grouped;
    }

    calculateStatistics(content) {
        const lines = content.split('\n');
        const stats = {
            totalLines: lines.length,
            averageLineLength: 0,
            longestLine: '',
            shortestLine: '',
            uniqueIPs: new Set(),
            uniqueURLs: new Set(),
            uniqueEmails: new Set()
        };

        let totalLength = 0;
        let maxLength = 0;
        let minLength = Infinity;

        lines.forEach(line => {
            const trimmed = line.trim();
            const length = trimmed.length;
            
            if (length > 0) {
                totalLength += length;
                
                if (length > maxLength) {
                    maxLength = length;
                    stats.longestLine = trimmed.substring(0, 100);
                }
                
                if (length < minLength) {
                    minLength = length;
                    stats.shortestLine = trimmed;
                }
            }

            // Extrair padrões
            const ips = line.match(this.logPatterns.ip);
            if (ips) ips.forEach(ip => stats.uniqueIPs.add(ip));
            
            const urls = line.match(this.logPatterns.url);
            if (urls) urls.forEach(url => stats.uniqueURLs.add(url));
            
            const emails = line.match(this.logPatterns.email);
            if (emails) emails.forEach(email => stats.uniqueEmails.add(email));
        });

        stats.averageLineLength = totalLength / lines.length;
        stats.uniqueIPs = Array.from(stats.uniqueIPs);
        stats.uniqueURLs = Array.from(stats.uniqueURLs);
        stats.uniqueEmails = Array.from(stats.uniqueEmails);

        return stats;
    }

    generateRecommendations(content) {
        const recommendations = [];
        const errors = this.extractErrors(content);
        const warnings = this.extractWarnings(content);
        const patterns = this.analyzePatterns(content);

        if (errors.total > 100) {
            recommendations.push({
                priority: 'high',
                category: 'errors',
                message: `Alto número de erros detectados (${errors.total}). Recomenda-se investigar urgentemente.`
            });
        }

        if (warnings.total > 500) {
            recommendations.push({
                priority: 'medium',
                category: 'warnings',
                message: `Muitos avisos encontrados (${warnings.total}). Considere revisar o código/configuração.`
            });
        }

        if (patterns.critical.count > 0) {
            recommendations.push({
                priority: 'critical',
                category: 'critical',
                message: `Erros críticos detectados (${patterns.critical.count}). Ação imediata necessária.`
            });
        }

        if (patterns.ip.count > 1000) {
            recommendations.push({
                priority: 'low',
                category: 'performance',
                message: `Muitos IPs únicos nos logs (${patterns.ip.count}). Considere implementar rate limiting.`
            });
        }

        const timeline = this.analyzeTimeline(content);
        if (timeline.peakHour && timeline.peakHour.count > timeline.totalEntries * 0.3) {
            recommendations.push({
                priority: 'medium',
                category: 'performance',
                message: `Pico de atividade detectado às ${timeline.peakHour.hour}h. Considere otimizar recursos.`
            });
        }

        return recommendations;
    }

    async analyzeMultipleLogFiles(filePaths) {
        const results = [];
        
        for (const filePath of filePaths) {
            try {
                const analysis = await this.analyzeLogFile(filePath);
                results.push({
                    file: filePath,
                    analysis: analysis
                });
            } catch (error) {
                results.push({
                    file: filePath,
                    error: error.message
                });
            }
        }

        // Gerar resumo consolidado
        const summary = this.generateConsolidatedSummary(results);
        
        return {
            files: results,
            summary: summary
        };
    }

    generateConsolidatedSummary(results) {
        const successful = results.filter(r => !r.error);
        const failed = results.filter(r => r.error);

        let totalErrors = 0;
        let totalWarnings = 0;
        let totalLines = 0;
        const allRecommendations = [];

        successful.forEach(result => {
            const analysis = result.analysis;
            totalErrors += analysis.errors?.total || 0;
            totalWarnings += analysis.warnings?.total || 0;
            totalLines += analysis.summary?.totalLines || 0;
            
            if (analysis.recommendations) {
                allRecommendations.push(...analysis.recommendations);
            }
        });

        return {
            totalFiles: results.length,
            successfulFiles: successful.length,
            failedFiles: failed.length,
            totalErrors: totalErrors,
            totalWarnings: totalWarnings,
            totalLines: totalLines,
            topRecommendations: allRecommendations
                .sort((a, b) => {
                    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
                    return priorityOrder[a.priority] - priorityOrder[b.priority];
                })
                .slice(0, 10)
        };
    }

    async exportToJSON(analysis, outputPath) {
        const exportData = {
            metadata: {
                exportedAt: new Date().toISOString(),
                analyzer: 'WebTOPO Log Analyzer',
                version: '1.0.0'
            },
            analysis: analysis
        };

        fs.writeFileSync(outputPath, JSON.stringify(exportData, null, 2));
        
        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size
        };
    }

    async generateReport(analysis, outputPath) {
        const report = this.generateTextReport(analysis);
        fs.writeFileSync(outputPath, report, 'utf-8');
        
        return {
            success: true,
            path: outputPath,
            size: fs.statSync(outputPath).size
        };
    }

    generateTextReport(analysis) {
        const report = [];
        
        report.push('RELATÓRIO DE ANÁLISE DE LOGS');
        report.push('='.repeat(50));
        report.push(`Data: ${new Date().toLocaleString('pt-BR')}`);
        report.push(`Arquivo: ${analysis.filePath || 'N/A'}`);
        report.push(`Tipo: ${analysis.type}`);
        report.push(`Formato: ${analysis.format}`);
        report.push(`Tamanho: ${(analysis.size / 1024).toFixed(2)} KB`);
        report.push('');

        report.push('RESUMO');
        report.push('-'.repeat(20));
        if (analysis.summary) {
            report.push(`Linhas totais: ${analysis.summary.totalLines}`);
            report.push(`Linhas vazias: ${analysis.summary.emptyLines}`);
            report.push(`Tipo de log: ${analysis.summary.logType}`);
            
            if (analysis.summary.estimatedTimeRange) {
                const timeRange = analysis.summary.estimatedTimeRange;
                report.push(`Período: ${new Date(timeRange.start).toLocaleString('pt-BR')} - ${new Date(timeRange.end).toLocaleString('pt-BR')}`);
                report.push(`Duração: ${timeRange.durationHuman}`);
            }
        }
        report.push('');

        report.push('ERROS E AVISOS');
        report.push('-'.repeat(20));
        report.push(`Erros: ${analysis.errors?.total || 0}`);
        report.push(`Avisos: ${analysis.warnings?.total || 0}`);
        report.push('');

        if (analysis.errors && analysis.errors.errors.length > 0) {
            report.push('PRINCIPAIS ERROS:');
            analysis.errors.errors.slice(0, 10).forEach((error, index) => {
                report.push(`${index + 1}. Linha ${error.line}: ${error.content.substring(0, 100)}`);
            });
            report.push('');
        }

        report.push('ESTATÍSTICAS');
        report.push('-'.repeat(20));
        if (analysis.statistics) {
            report.push(`Comprimento médio da linha: ${analysis.statistics.averageLineLength.toFixed(2)} caracteres`);
            report.push(`IPs únicos: ${analysis.statistics.uniqueIPs.length}`);
            report.push(`URLs únicas: ${analysis.statistics.uniqueURLs.length}`);
            report.push(`Emails únicos: ${analysis.statistics.uniqueEmails.length}`);
        }
        report.push('');

        if (analysis.recommendations && analysis.recommendations.length > 0) {
            report.push('RECOMENDAÇÕES');
            report.push('-'.repeat(20));
            analysis.recommendations.forEach((rec, index) => {
                report.push(`${index + 1}. [${rec.priority.toUpperCase()}] ${rec.message}`);
            });
        }

        return report.join('\n');
    }
}

// CLI usage
if (require.main === module) {
    const analyzer = new LogAnalyzer();
    const filePath = process.argv[2];
    const action = process.argv[3] || 'analyze';
    
    if (!filePath) {
        console.log('Uso: node log-analyzer.js <arquivo_log> [analyze|report|export]');
        process.exit(1);
    }
    
    switch (action) {
        case 'analyze':
            analyzer.analyzeLogFile(filePath).then(result => {
                console.log('\n📋 ANÁLISE DE LOG');
                console.log('='.repeat(50));
                console.log(JSON.stringify(result, null, 2));
            }).catch(console.error);
            break;
            
        case 'report':
            const reportPath = filePath.replace(/\.[^/.]+$/, '_report.txt');
            analyzer.analyzeLogFile(filePath).then(analysis => {
                return analyzer.generateReport(analysis, reportPath);
            }).then(result => {
                console.log('✅ Relatório gerado:', result.path);
            }).catch(console.error);
            break;
            
        case 'export':
            const jsonPath = filePath.replace(/\.[^/.]+$/, '_analysis.json');
            analyzer.analyzeLogFile(filePath).then(analysis => {
                return analyzer.exportToJSON(analysis, jsonPath);
            }).then(result => {
                console.log('✅ Análise exportada:', result.path);
            }).catch(console.error);
            break;
            
        default:
            console.log('Ação não reconhecida:', action);
    }
}

module.exports = LogAnalyzer;
