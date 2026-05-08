/**
 * Validador SIGEF/INCRA - Métrica TOPO Web
 * Valida dados georreferenciados conforme NTGIR (Norma Técnica para Georreferenciamento de Imóveis Rurais)
 */

class SIGEFValidator {
    constructor() {
        this.tolerances = {
            'Vértice de Divisa': 0.50, // m
            'Vértice de Apoio': 0.10,  // m
            'Vértice de Inacessível': 3.00 // m
        };
    }

    validatePoint(point) {
        const errors = [];
        const warnings = [];

        // 1. Validar precisão (Sigma)
        if (point.sigma_x > 0.5 || point.sigma_y > 0.5) {
            errors.push(`Precisão posicional (${point.sigma_x}m) excede o limite de 0.50m para vértices de divisa.`);
        }

        // 2. Validar nomenclatura (Padrão SIGEF: AAA-M-0000)
        const nameRegex = /^[A-Z]{3}-[MPV]-\d{4}$/;
        if (point.name && !nameRegex.test(point.name)) {
            warnings.push(`Nomenclatura do vértice "${point.name}" não segue o padrão SIGEF (Ex: ABC-M-0001).`);
        }

        // 3. Validar coordenadas
        if (!point.north || !point.east) {
            errors.push('Coordenadas Norte/Este ausentes.');
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }

    validateProject(project, points) {
        const results = {
            projectName: project.name,
            totalPoints: points.length,
            validPoints: 0,
            invalidPoints: 0,
            pointReports: []
        };

        points.forEach(p => {
            const report = this.validatePoint(p);
            if (report.valid) results.validPoints++;
            else results.invalidPoints++;
            results.pointReports.push({ name: p.name, ...report });
        });

        results.overallValid = results.invalidPoints === 0;
        return results;
    }
}

module.exports = SIGEFValidator;
