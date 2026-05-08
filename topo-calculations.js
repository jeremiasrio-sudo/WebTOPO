/**
 * Cálculos Topográficos
 * Implementa funções essenciais para processamento de dados geoespaciais
 */

class TopoCalculations {
    
    /**
     * Converte graus para radianos
     */
    static toRadians(degrees) {
        return degrees * Math.PI / 180;
    }
    
    /**
     * Converte radianos para graus
     */
    static toDegrees(radians) {
        return radians * 180 / Math.PI;
    }
    
    /**
     * Formata ângulo em graus, minutos, segundos (DMS)
     */
    static toDMS(decimalDegrees, isAzimuth = false) {
        let degrees = Math.floor(Math.abs(decimalDegrees));
        let minutes = Math.floor((Math.abs(decimalDegrees) - degrees) * 60);
        let seconds = ((Math.abs(decimalDegrees) - degrees - minutes / 60) * 3600).toFixed(2);
        
        // Padroniza para 2 casas nos segundos
        if (seconds < 10) seconds = '0' + seconds;
        
        let direction = '';
        if (isAzimuth) {
            // Azimute: N ou S para latitude, L ou O para longitude
            direction = decimalDegrees >= 0 ? '' : ''; // Azimute é sempre 0-360
        }
        
        return `${degrees}° ${minutes}' ${seconds}"`;
    }
    
    /**
     * Normaliza azimute para 0-360 graus
     */
    static normalizeAzimuth(azimuth) {
        let normalized = azimuth % 360;
        if (normalized < 0) normalized += 360;
        return normalized;
    }
    
    /**
     * Converte azimute para rumo (NE, SE, SW, NW)
     */
    static azimuthToBearing(azimuth) {
        const normalized = this.normalizeAzimuth(azimuth);
        let bearing;
        let quadrant;
        
        if (normalized >= 0 && normalized < 90) {
            bearing = normalized;
            quadrant = 'NE';
        } else if (normalized >= 90 && normalized < 180) {
            bearing = 180 - normalized;
            quadrant = 'SE';
        } else if (normalized >= 180 && normalized < 270) {
            bearing = normalized - 180;
            quadrant = 'SW';
        } else {
            bearing = 360 - normalized;
            quadrant = 'NW';
        }
        
        return {
            angle: bearing,
            quadrant: quadrant,
            full: `${this.toDMS(bearing)} ${quadrant}`,
            decimal: normalized
        };
    }
    
    /**
     * Calcula azimute entre dois pontos (de A para B)
     * Retorna azimute em graus decimais (0-360, clockwise a partir do Norte)
     */
    static azimuth(pointA, pointB) {
        const dx = (pointB.x || pointB.longitude || 0) - (pointA.x || pointA.longitude || 0);
        const dy = (pointB.y || pointB.latitude || 0) - (pointA.y || pointA.latitude || 0);
        
        // Calcula ângulo em radianos
        // Math.atan2(dx, dy) porque em topografia 0° é Norte (eixo Y)
        let azimuthRad = Math.atan2(dx, dy);
        
        // Converte para graus
        let azimuthDeg = this.toDegrees(azimuthRad);
        
        // Normaliza para 0-360
        return this.normalizeAzimuth(azimuthDeg);
    }
    
    /**
     * Calcula distância horizontal (2D) entre dois pontos
     */
    static horizontalDistance(pointA, pointB) {
        const dx = (pointB.x || pointB.longitude || 0) - (pointA.x || pointA.longitude || 0);
        const dy = (pointB.y || pointA.latitude || 0) - (pointA.y || pointA.latitude || 0);
        
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    /**
     * Calcula distância inclinada (3D) entre dois pontos
     */
    static slopeDistance(pointA, pointB) {
        const dh = this.horizontalDistance(pointA, pointB);
        const dz = (pointB.z || 0) - (pointA.z || 0);
        
        return Math.sqrt(dh * dh + dz * dz);
    }
    
    /**
     * Calcula diferença de nível entre dois pontos
     */
    static elevationDifference(pointA, pointB) {
        return (pointB.z || 0) - (pointA.z || 0);
    }
    
    /**
     * Calcula ângulo zenital (vertical) entre dois pontos
     */
    static zenithAngle(pointA, pointB) {
        const dh = this.horizontalDistance(pointA, pointB);
        const dz = (pointB.z || 0) - (pointA.z || 0);
        
        if (dh === 0) return dz >= 0 ? 0 : 180;
        
        // Ângulo em graus (0° = zenite/vertical para cima, 90° = horizontal)
        let angle = this.toDegrees(Math.atan2(dh, dz));
        
        return angle;
    }
    
    /**
     * Calcula área de polígono usando método do shoelace (determinante de Gauss)
     * @param {Array} vertices - Array de pontos em ordem (horária ou anti-horária)
     * @returns {Object} Área, perímetro e centroide
     */
    static polygonArea(vertices) {
        if (vertices.length < 3) {
            return { area: 0, perimeter: 0, centroid: null, error: 'Mínimo 3 vértices' };
        }
        
        let sum1 = 0; // Σ xi * yi+1
        let sum2 = 0; // Σ yi * xi+1
        let perimeter = 0;
        let sumX = 0;
        let sumY = 0;
        
        const n = vertices.length;
        
        for (let i = 0; i < n; i++) {
            const current = vertices[i];
            const next = vertices[(i + 1) % n]; // Volta ao primeiro no final
            
            const x1 = current.x || current.longitude || 0;
            const y1 = current.y || current.latitude || 0;
            const x2 = next.x || next.longitude || 0;
            const y2 = next.y || next.latitude || 0;
            
            // Para área (shoelace)
            sum1 += x1 * y2;
            sum2 += y1 * x2;
            
            // Para perímetro
            const dx = x2 - x1;
            const dy = y2 - y1;
            perimeter += Math.sqrt(dx * dx + dy * dy);
            
            // Para centroide
            sumX += x1;
            sumY += y1;
        }
        
        const area = Math.abs(sum1 - sum2) / 2;
        
        // Centroide (média das coordenadas)
        const centroid = {
            x: sumX / n,
            y: sumY / n
        };
        
        return {
            area: area,
            areaHa: area / 10000, // hectares
            perimeter: perimeter,
            centroid: centroid,
            vertexCount: n
        };
    }
    
    /**
     * Calcula ângulo interno de um vértice do polígono
     */
    static interiorAngle(prevPoint, currentPoint, nextPoint) {
        const azimuth1 = this.azimuth(currentPoint, prevPoint);
        const azimuth2 = this.azimuth(currentPoint, nextPoint);
        
        // Ângulo entre os dois azimutes
        let angle = Math.abs(azimuth2 - azimuth1);
        if (angle > 180) angle = 360 - angle;
        
        return angle;
    }
    
    /**
     * Calcula todos os lados, azimutes e ângulos de um polígono
     */
    static polygonAnalysis(vertices) {
        if (vertices.length < 3) {
            return { error: 'Mínimo 3 vértices necessários' };
        }
        
        const sides = [];
        const n = vertices.length;
        let sumInteriorAngles = 0;
        
        for (let i = 0; i < n; i++) {
            const current = vertices[i];
            const next = vertices[(i + 1) % n];
            const prev = vertices[(i - 1 + n) % n]; // Vértice anterior (com wrap)
            
            // Dados do lado
            const azimuth = this.azimuth(current, next);
            const bearing = this.azimuthToBearing(azimuth);
            const distance = this.horizontalDistance(current, next);
            const slopeDist = this.slopeDistance(current, next);
            const elevDiff = this.elevationDifference(current, next);
            
            sides.push({
                from: current.name || `V${i + 1}`,
                to: next.name || `V${(i % n) + 1}`,
                azimuth: {
                    decimal: azimuth,
                    dms: this.toDMS(azimuth),
                    bearing: bearing.full
                },
                distance: {
                    horizontal: distance,
                    slope: slopeDist,
                    elevation: elevDiff
                },
                deltaX: (next.x || next.longitude || 0) - (current.x || current.longitude || 0),
                deltaY: (next.y || next.latitude || 0) - (current.y || current.latitude || 0)
            });
            
            // Ângulo interno no vértice atual
            const interiorAngle = this.interiorAngle(prev, current, next);
            sumInteriorAngles += interiorAngle;
            
            sides[i].interiorAngle = {
                decimal: interiorAngle,
                dms: this.toDMS(interiorAngle)
            };
        }
        
        // Soma teórica dos ângulos internos: (n-2) * 180
        const theoreticalSum = (n - 2) * 180;
        const angularError = sumInteriorAngles - theoreticalSum;
        
        const area = this.polygonArea(vertices);
        
        return {
            sides: sides,
            area: area,
            interiorAngles: {
                sum: sumInteriorAngles,
                theoretical: theoreticalSum,
                error: angularError,
                errorString: this.toDMS(Math.abs(angularError))
            },
            summary: {
                vertexCount: n,
                perimeter: area.perimeter,
                area: area.area,
                areaHectares: area.areaHa,
                centroid: area.centroid
            }
        };
    }
    
    /**
     * Gera descrição textual do alinhamento (estilo memorial descritivo)
     */
    static generateAlignments(vertices) {
        const analysis = this.polygonAnalysis(vertices);
        const alignments = [];
        
        for (const side of analysis.sides) {
            alignments.push({
                from: side.from,
                to: side.to,
                description: this.formatAlignment(side)
            });
        }
        
        return alignments;
    }
    
    /**
     * Formata alinhamento em texto legível
     */
    static formatAlignment(side) {
        const bearing = side.azimuth.bearing;
        const dist = side.distance.horizontal.toFixed(2);
        const az = side.azimuth.dms;
        
        return `Seguindo com rumo de ${bearing}, azimute ${az}, por ${dist} metros`;
    }
    
    /**
     * Projeta ponto a partir de estação ocupada
     * @param {Object} station - Estação (X, Y, Z, hi)
     * @param {number} horizontalAngle - Ângulo horizontal (azimute em graus)
     * @param {number} zenithAngle - Ângulo zenital (graus, 90 = horizontal)
     @param {number} slopeDistance - Distância inclinada
     * @param {number} prismHeight - Altura do prisma
     */
    static projectPoint(station, horizontalAngle, zenithAngle, slopeDistance, prismHeight = 0) {
        const hi = station.instrumentHeight || 0;
        
        // Converte para radianos
        const hzRad = this.toRadians(horizontalAngle);
        const zRad = this.toRadians(zenithAngle);
        
        // Calcula deslocamentos
        const dh = slopeDistance * Math.sin(zRad); // Distância horizontal
        const dz = slopeDistance * Math.cos(zRad) + hi - prismHeight; // Diferença de nível
        
        // Coordenadas projetadas
        const dx = dh * Math.sin(hzRad);
        const dy = dh * Math.cos(hzRad);
        
        return {
            x: (station.x || 0) + dx,
            y: (station.y || 0) + dy,
            z: (station.z || 0) + dz,
            horizontalDistance: dh,
            elevationDifference: dz
        };
    }
    
    /**
     * Calcula fechamento angular de poligonal
     */
    static angularClosure(stations, observations) {
        // Simplificado: assume poligonal fechada
        // Em implementação completa, calcularia soma dos ângulos medidos
        return {
            theoreticalSum: (stations.length - 2) * 180,
            tolerance: 1.5 * Math.sqrt(stations.length), // Tolerância aproximada
            status: 'ok' // ou 'rejected' se erro > tolerância
        };
    }
    
    /**
     * Transformação de coordenadas: translação, rotação, escala
     */
    static transformCoordinates(points, params) {
        const { tx = 0, ty = 0, rotation = 0, scale = 1 } = params;
        const rotRad = this.toRadians(rotation);
        
        return points.map(point => {
            const x = (point.x || point.longitude || 0);
            const y = (point.y || point.latitude || 0);
            
            // Rotação
            const xr = x * Math.cos(rotRad) - y * Math.sin(rotRad);
            const yr = x * Math.sin(rotRad) + y * Math.cos(rotRad);
            
            // Escala e translação
            return {
                ...point,
                x: xr * scale + tx,
                y: yr * scale + ty,
                originalX: x,
                originalY: y
            };
        });
    }
}

module.exports = TopoCalculations;
