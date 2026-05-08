/**
 * Calculadora de Poligonais Abertas
 * Processa dados brutos de campo para calcular coordenadas de vértices
 */

class OpenPolygonCalculator {
    
    constructor() {
        this.tolerances = {
            angular: 10, // segundos
            linear: 0.01, // metros
            ppm: 5 // partes por milhão
        };
    }

    /**
     * Calcula coordenadas por poligonal aberta
     * @param {Object} station - Estação ocupada (coordenadas conhecidas)
     * @param {Array} observations - Observações de campo
     * @param {Object} options - Opções de cálculo
     */
    calculateOpenPolygon(station, observations, options = {}) {
        const {
            method = 'compensated', // 'direct', 'compensated', 'leastSquares'
            coordinateSystem = 'SIRGAS2000',
            applyCorrections = true,
            adjustAngles = true
        } = options;

        // Validação de entrada
        this.validateInputs(station, observations);

        // Inicialização
        const results = {
            station: station,
            points: [],
            errors: [],
            statistics: {},
            closure: {}
        };

        // Processa observações
        const processedObs = this.processObservations(observations, applyCorrections);
        
        // Cálculo das coordenadas
        if (method === 'direct') {
            return this.calculateDirect(station, processedObs);
        } else if (method === 'compensated') {
            return this.calculateCompensated(station, processedObs, adjustAngles);
        } else if (method === 'leastSquares') {
            return this.calculateLeastSquares(station, processedObs);
        }

        return results;
    }

    /**
     * Método direto (sem compensação)
     */
    calculateDirect(station, observations) {
        const results = {
            station: station,
            points: [],
            method: 'direct',
            errors: []
        };

        let currentPoint = {
            x: station.x,
            y: station.y,
            z: station.z || 0,
            name: station.name || 'Estação'
        };

        results.points.push({...currentPoint});

        let currentAzimuth = station.initialAzimuth || 0;

        for (let i = 0; i < observations.length; i++) {
            const obs = observations[i];
            
            // Aplica azimute
            if (obs.azimuth !== undefined) {
                currentAzimuth = obs.azimuth;
            } else if (obs.angle !== undefined) {
                currentAzimuth = (currentAzimuth + obs.angle + 180) % 360;
            }

            // Calcula coordenadas do próximo ponto
            const nextPoint = this.calculateNextPoint(
                currentPoint, 
                currentAzimuth, 
                obs.distance, 
                obs.verticalAngle
            );

            nextPoint.name = obs.pointName || `P${i + 1}`;
            nextPoint.observation = obs;
            
            results.points.push(nextPoint);
            
            currentPoint = nextPoint;
        }

        // Calcula fechamento se houver referência final
        if (observations[observations.length - 1].referencePoint) {
            const lastObs = observations[observations.length - 1];
            const referencePoint = lastObs.referencePoint;
            const calculatedPoint = results.points[results.points.length - 1];
            
            results.closure = this.calculateClosure(
                calculatedPoint, 
                referencePoint
            );
        }

        return results;
    }

    /**
     * Método compensado (com ajuste angular e linear)
     */
    calculateCompensated(station, observations, adjustAngles = true) {
        const results = {
            station: station,
            points: [],
            method: 'compensated',
            errors: [],
            adjustments: {}
        };

        // Cálculo do erro angular total
        let totalAngleError = 0;
        if (adjustAngles && observations.length > 2) {
            const expectedSum = (observations.length - 1) * 180;
            const actualSum = observations.reduce((sum, obs) => sum + (obs.angle || 0), 0);
            totalAngleError = actualSum - expectedSum;
        }

        // Distribuição do erro angular
        const angleAdjustment = totalAngleError / observations.length;
        results.adjustments.angular = angleAdjustment;

        // Cálculo das coordenadas compensadas
        let currentPoint = {
            x: station.x,
            y: station.y,
            z: station.z || 0,
            name: station.name || 'Estação'
        };

        results.points.push({...currentPoint});
        let currentAzimuth = station.initialAzimuth || 0;

        for (let i = 0; i < observations.length; i++) {
            const obs = {...observations[i]};
            
            // Aplica ajuste angular
            if (adjustAngles && obs.angle !== undefined) {
                obs.angle += angleAdjustment;
            }

            // Aplica azimute
            if (obs.azimuth !== undefined) {
                currentAzimuth = obs.azimuth;
            } else if (obs.angle !== undefined) {
                currentAzimuth = (currentAzimuth + obs.angle + 180) % 360;
            }

            // Calcula coordenadas do próximo ponto
            const nextPoint = this.calculateNextPoint(
                currentPoint, 
                currentAzimuth, 
                obs.distance, 
                obs.verticalAngle
            );

            nextPoint.name = obs.pointName || `P${i + 1}`;
            nextPoint.observation = obs;
            nextPoint.adjustedAngle = obs.angle;
            
            results.points.push(nextPoint);
            
            currentPoint = nextPoint;
        }

        // Compensação linear se houver fechamento
        if (observations[observations.length - 1].referencePoint) {
            const lastObs = observations[observations.length - 1];
            const referencePoint = lastObs.referencePoint;
            const calculatedPoint = results.points[results.points.length - 1];
            
            const closure = this.calculateClosure(calculatedPoint, referencePoint);
            results.closure = closure;
            
            // Aplica compensação linear
            if (Math.abs(closure.linearError) > this.tolerances.linear) {
                this.applyLinearAdjustment(results.points, closure);
                results.adjustments.linear = {
                    dx: closure.dx,
                    dy: closure.dy,
                    totalError: closure.linearError
                };
            }
        }

        return results;
    }

    /**
     * Método dos mínimos quadrados
     */
    calculateLeastSquares(station, observations) {
        const results = {
            station: station,
            points: [],
            method: 'leastSquares',
            errors: [],
            matrix: null
        };

        // Para implementação completa, seria necessário resolver sistema de equações
        // Por enquanto, usa método compensado como aproximação
        return this.calculateCompensated(station, observations, true);
    }

    /**
     * Calcula próximo ponto a partir de coordenadas atuais
     */
    calculateNextPoint(currentPoint, azimuth, distance, verticalAngle = 0) {
        const azimuthRad = azimuth * Math.PI / 180;
        const verticalRad = verticalAngle * Math.PI / 180;

        // Cálculo 2D
        const dx = distance * Math.sin(azimuthRad);
        const dy = distance * Math.cos(azimuthRad);

        // Cálculo 3D (se houver ângulo vertical)
        let dz = 0;
        if (verticalAngle !== 0) {
            dz = distance * Math.sin(verticalRad);
        }

        return {
            x: currentPoint.x + dx,
            y: currentPoint.y + dy,
            z: currentPoint.z + dz,
            azimuth: azimuth,
            distance: distance,
            verticalAngle: verticalAngle
        };
    }

    /**
     * Processa observações aplicando correções
     */
    processObservations(observations, applyCorrections = true) {
        const processed = [];

        for (const obs of observations) {
            const processedObs = {...obs};

            if (applyCorrections) {
                // Correção de PPM (constante de prisma)
                if (obs.ppm && obs.distance) {
                    const ppmCorrection = obs.distance * obs.ppm / 1000000;
                    processedObs.distance += ppmCorrection;
                    processedObs.ppmApplied = ppmCorrection;
                }

                // Correção de curvatura terrestre
                if (obs.applyCurvature && obs.distance > 100) {
                    const curvatureCorrection = this.calculateCurvatureCorrection(
                        obs.distance, 
                        processedObs.latitude || 0
                    );
                    processedObs.distance += curvatureCorrection;
                    processedObs.curvatureApplied = curvatureCorrection;
                }

                // Correção de refração atmosférica
                if (obs.applyRefraction && obs.distance > 100) {
                    const refractionCorrection = this.calculateRefractionCorrection(
                        obs.distance, 
                        obs.verticalAngle || 0
                    );
                    processedObs.distance += refractionCorrection;
                    processedObs.refractionApplied = refractionCorrection;
                }
            }

            processed.push(processedObs);
        }

        return processed;
    }

    /**
     * Calcula correção de curvatura terrestre
     */
    calculateCurvatureCorrection(distance, latitude) {
        const R = 6371000; // Raio médio da Terra em metros
        const latRad = latitude * Math.PI / 180;
        
        // Fórmula simplificada
        return -(distance * distance) / (2 * R * Math.cos(latRad));
    }

    /**
     * Calcula correção de refração atmosférica
     */
    calculateRefractionCorrection(distance, verticalAngle) {
        const k = 0.13; // Coeficiente de refração padrão
        const angleRad = verticalAngle * Math.PI / 180;
        
        return k * distance * distance * Math.sin(2 * angleRad) / (2 * 6371000);
    }

    /**
     * Calcula erro de fechamento
     */
    calculateClosure(calculatedPoint, referencePoint) {
        const dx = referencePoint.x - calculatedPoint.x;
        const dy = referencePoint.y - calculatedPoint.y;
        const dz = (referencePoint.z || 0) - (calculatedPoint.z || 0);
        
        const linearError = Math.sqrt(dx * dx + dy * dy);
        const relativeError = linearError / this.calculateTotalDistance(calculatedPoint);

        return {
            dx: dx,
            dy: dy,
            dz: dz,
            linearError: linearError,
            relativeError: relativeError,
            ppm: relativeError * 1000000,
            acceptable: linearError <= this.tolerances.linear
        };
    }

    /**
     * Aplica ajuste linear aos pontos
     */
    applyLinearAdjustment(points, closure) {
        const n = points.length - 1; // Não ajusta a estação
        const dxPerPoint = closure.dx / n;
        const dyPerPoint = closure.dy / n;

        for (let i = 1; i < points.length; i++) {
            points[i].x += dxPerPoint * i;
            points[i].y += dyPerPoint * i;
            points[i].adjusted = true;
        }
    }

    /**
     * Calcula distância total percorrida
     */
    calculateTotalDistance(lastPoint) {
        // Simplificação - somaria todas as distâncias das observações
        return lastPoint.totalDistance || 0;
    }

    /**
     * Valida dados de entrada
     */
    validateInputs(station, observations) {
        const errors = [];

        // Valida estação
        if (!station.x || !station.y) {
            errors.push('Estação deve ter coordenadas X e Y');
        }

        if (typeof station.x !== 'number' || typeof station.y !== 'number') {
            errors.push('Coordenadas da estação devem ser numéricas');
        }

        // Valida observações
        for (let i = 0; i < observations.length; i++) {
            const obs = observations[i];

            if (!obs.distance || typeof obs.distance !== 'number') {
                errors.push(`Observação ${i + 1}: distância inválida`);
            }

            if (obs.distance <= 0) {
                errors.push(`Observação ${i + 1}: distância deve ser positiva`);
            }

            if (obs.angle !== undefined && (typeof obs.angle !== 'number' || 
                obs.angle < 0 || obs.angle > 360)) {
                errors.push(`Observação ${i + 1}: ângulo inválido`);
            }

            if (obs.azimuth !== undefined && (typeof obs.azimuth !== 'number' || 
                obs.azimuth < 0 || obs.azimuth > 360)) {
                errors.push(`Observação ${i + 1}: azimute inválido`);
            }
        }

        if (errors.length > 0) {
            throw new Error(`Erros de validação: ${errors.join(', ')}`);
        }
    }

    /**
     * Gera relatório da poligonal
     */
    generateReport(results) {
        let report = 'RELATÓRIO DE POLIGONAL ABERTA\n';
        report += '='.repeat(50) + '\n\n';

        // Informações da estação
        report += 'ESTAÇÃO OCUPADA:\n';
        report += '-'.repeat(20) + '\n';
        report += `Nome: ${results.station.name || 'Estação'}\n`;
        report += `Coordenadas: X=${results.station.x.toFixed(3)}, Y=${results.station.y.toFixed(3)}`;
        if (results.station.z) {
            report += `, Z=${results.station.z.toFixed(3)}`;
        }
        report += '\n';
        if (results.station.initialAzimuth) {
            report += `Azimute Inicial: ${results.station.initialAzimuth.toFixed(4)}°\n`;
        }
        report += '\n';

        // Método utilizado
        report += `MÉTODO: ${results.method.toUpperCase()}\n`;
        report += '-'.repeat(20) + '\n\n';

        // Tabela de pontos
        report += 'PONTOS CALCULADOS:\n';
        report += '-'.repeat(20) + '\n';
        report += 'Ponto | X (m) | Y (m) | Z (m) | Azimute (°) | Distância (m)\n';
        report += '-'.repeat(70) + '\n';

        results.points.forEach((point, idx) => {
            const name = point.name || `P${idx}`;
            const x = point.x.toFixed(3);
            const y = point.y.toFixed(3);
            const z = (point.z || 0).toFixed(3);
            const azimuth = (point.azimuth || 0).toFixed(4);
            const distance = (point.distance || 0).toFixed(3);

            report += `${name.padEnd(6)} | ${x.padStart(10)} | ${y.padStart(10)} | ${z.padStart(10)} | ${azimuth.padStart(12)} | ${distance.padStart(12)}\n`;
        });

        // Ajustes aplicados
        if (results.adjustments) {
            report += '\nAJUSTES APLICADOS:\n';
            report += '-'.repeat(20) + '\n';
            
            if (results.adjustments.angular !== undefined) {
                report += `Ajuste Angular: ${results.adjustments.angular.toFixed(6)}° por observação\n`;
            }
            
            if (results.adjustments.linear) {
                report += `Ajuste Linear: ΔX=${results.adjustments.linear.dx.toFixed(4)}m, `;
                report += `ΔY=${results.adjustments.linear.dy.toFixed(4)}m\n`;
            }
        }

        // Erro de fechamento
        if (results.closure) {
            report += '\nERRO DE FECHAMENTO:\n';
            report += '-'.repeat(25) + '\n';
            report += `Erro Linear: ${results.closure.linearError.toFixed(4)} m\n`;
            report += `Erro Relativo: 1:${(1/results.closure.relativeError).toFixed(0)}\n`;
            report += `PPM: ${results.closure.ppm.toFixed(2)}\n`;
            report += `Aceitável: ${results.closure.acceptable ? 'SIM' : 'NÃO'}\n`;
        }

        return report;
    }

    /**
     * Exporta resultados para GeoJSON
     */
    toGeoJSON(results) {
        const features = results.points.map((point, idx) => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [point.x, point.y, point.z || 0]
            },
            properties: {
                id: idx,
                name: point.name,
                azimuth: point.azimuth,
                distance: point.distance,
                elevation: point.z,
                adjusted: point.adjusted || false
            }
        }));

        // Adiciona linha conectando os pontos
        if (results.points.length > 1) {
            features.push({
                type: 'Feature',
                geometry: {
                    type: 'LineString',
                    coordinates: results.points.map(p => [p.x, p.y, p.z || 0])
                },
                properties: {
                    type: 'polygonal',
                    method: results.method,
                    station: results.station.name
                }
            });
        }

        return {
            type: 'FeatureCollection',
            features: features
        };
    }

    /**
     * Define tolerâncias
     */
    setTolerances(tolerances) {
        this.tolerances = { ...this.tolerances, ...tolerances };
    }

    /**
     * Obtém tolerâncias atuais
     */
    getTolerances() {
        return { ...this.tolerances };
    }
}

module.exports = OpenPolygonCalculator;
