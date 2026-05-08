/**
 * AltimetryProcessor.js
 * Módulo para processamento de altimetria, MDT (Modelo Digital do Terreno),
 * Curvas de Nível e Cálculos de Volume.
 */

class AltimetryProcessor {
    constructor() {
        this.triangles = [];
        this.points = [];
    }

    /**
     * Gera uma malha triangular (TIN) usando triangulação de Delaunay básica.
     * @param {Array} points - Lista de pontos [{x, y, z, id}, ...]
     */
    generateTIN(points) {
        if (points.length < 3) return [];
        this.points = points;

        let triangles = [];

        // Criar um "super-triângulo" que englobe todos os pontos
        const minX = Math.min(...points.map(p => p.x));
        const maxX = Math.max(...points.map(p => p.x));
        const minY = Math.min(...points.map(p => p.y));
        const maxY = Math.max(...points.map(p => p.y));

        const dx = maxX - minX;
        const dy = maxY - minY;
        const deltaMax = Math.max(dx, dy);
        const midX = (minX + maxX) / 2;
        const midY = (minY + maxY) / 2;

        // Super triângulo gigante para garantir que todos os pontos estejam dentro
        const p1 = { x: midX - 200 * deltaMax, y: midY - 100 * deltaMax, z: 0, isSuper: true };
        const p2 = { x: midX, y: midY + 200 * deltaMax, z: 0, isSuper: true };
        const p3 = { x: midX + 200 * deltaMax, y: midY - 100 * deltaMax, z: 0, isSuper: true };

        triangles.push([p1, p2, p3]);

        for (const point of points) {
            let edges = [];
            for (let i = triangles.length - 1; i >= 0; i--) {
                const tri = triangles[i];
                if (this.inCircle(point, tri[0], tri[1], tri[2])) {
                    edges.push([tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]);
                    triangles.splice(i, 1);
                }
            }

            // Remover arestas duplicadas
            const uniqueEdges = [];
            for (let i = 0; i < edges.length; i++) {
                let isDuplicate = false;
                for (let j = 0; j < edges.length; j++) {
                    if (i !== j && this.isSameEdge(edges[i], edges[j])) {
                        isDuplicate = true;
                        break;
                    }
                }
                if (!isDuplicate) uniqueEdges.push(edges[i]);
            }

            for (const edge of uniqueEdges) {
                // Manter orientação consistente CCW (opcional mas bom para inCircle)
                triangles.push([edge[0], edge[1], point]);
            }
        }

        // Remover triângulos que usam vértices do super-triângulo
        this.triangles = triangles.filter(tri => {
            return !tri.some(v => v.isSuper);
        });

        return this.triangles;
    }

    /**
     * Verifica se um ponto está dentro do círculo circunscrito ao triângulo.
     */
    inCircle(p, a, b, c) {
        // Garantir que a, b, c estão em ordem CCW
        if (this.crossProduct(a, b, c) < 0) {
            [a, b] = [b, a];
        }

        const ax = a.x - p.x;
        const ay = a.y - p.y;
        const bx = b.x - p.x;
        const by = b.y - p.y;
        const cx = c.x - p.x;
        const cy = c.y - p.y;

        const det = (ax * ax + ay * ay) * (bx * cy - cx * by) -
                    (bx * bx + by * by) * (ax * cy - cx * ay) +
                    (cx * cx + cy * cy) * (ax * by - bx * ay);

        return det > 0;
    }

    crossProduct(a, b, c) {
        return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    }

    isSameEdge(e1, e2) {
        return (e1[0] === e2[0] && e1[1] === e2[1]) || (e1[0] === e2[1] && e1[1] === e2[0]);
    }

    /**
     * Gera curvas de nível a partir da malha TIN.
     * @param {number} interval - Intervalo das curvas (ex: 1m, 5m)
     */
    generateContours(interval) {
        if (this.triangles.length === 0) return [];

        const contours = [];
        const zs = this.points.map(p => p.z);
        const minZ = Math.floor(Math.min(...zs) / interval) * interval;
        const maxZ = Math.ceil(Math.max(...zs) / interval) * interval;

        for (let z = minZ; z <= maxZ; z += interval) {
            const levelSegments = [];
            for (const tri of this.triangles) {
                const segment = this.getTriangleIntersection(tri, z);
                if (segment) levelSegments.push(segment);
            }
            if (levelSegments.length > 0) {
                contours.push({ elevation: z, segments: levelSegments });
            }
        }
        return contours;
    }

    getTriangleIntersection(tri, z) {
        const pts = [];
        for (let i = 0; i < 3; i++) {
            const p1 = tri[i];
            const p2 = tri[(i + 1) % 3];

            if ((p1.z < z && p2.z >= z) || (p2.z < z && p1.z >= z)) {
                const t = (z - p1.z) / (p2.z - p1.z);
                // Evitar divisão por zero se p1.z === p2.z
                if (Math.abs(p2.z - p1.z) < 1e-9) continue;

                pts.push({
                    x: p1.x + t * (p2.x - p1.x),
                    y: p1.y + t * (p2.y - p1.y),
                    z: z
                });
            }
        }
        // Se pegamos 3 pontos (uma aresta inteira está na cota z),
        // ou 2 pontos, retornamos o segmento.
        if (pts.length >= 2) {
            return [pts[0], pts[1]];
        }
        return null;
    }

    /**
     * Calcula o volume entre a malha TIN e uma cota de referência (plano).
     * @param {number} referenceZ - Cota de referência.
     */
    calculateVolume(referenceZ) {
        let totalVolume = 0;
        let cutVolume = 0;
        let fillVolume = 0;

        for (const tri of this.triangles) {
            // Área 2D do triângulo
            const area = Math.abs(
                (tri[0].x * (tri[1].y - tri[2].y) +
                 tri[1].x * (tri[2].y - tri[0].y) +
                 tri[2].x * (tri[0].y - tri[1].y)) / 2
            );

            // Altura média em relação à referência
            const avgZ = (tri[0].z + tri[1].z + tri[2].z) / 3;
            const h = avgZ - referenceZ;
            const vol = area * h;

            if (h > 0) cutVolume += vol;
            else fillVolume += Math.abs(vol);

            totalVolume += vol;
        }

        return {
            cut: cutVolume,
            fill: fillVolume,
            net: totalVolume,
            reference: referenceZ
        };
    }
}

module.exports = AltimetryProcessor;
