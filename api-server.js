const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const CollectorParser = require('./collector-parser');
const PolygonalCalculator = require('./modules/PolygonalCalculator');
const MemorialDescritivoGenerator = require('./modules/MemorialDescritivoGenerator');
const TopoCalculations = require('./topo-calculations');
const CoordinateSystem = require('./coordinate-systems');

const app = express();
const upload = multer({ dest: 'temp/uploads/' });

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Instâncias
const parser = new CollectorParser();
const poligonal = new PolygonalCalculator();
const memorial = new MemorialDescritivoGenerator();
const coordSys = new CoordinateSystem();

// Garante diretórios
['temp/uploads', 'exports'].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ═══════════════════════════════════════════════
// HEALTH & STATUS
// ═══════════════════════════════════════════════

app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'WebTOPO API',
        version: '3.0.0',
        timestamp: new Date().toISOString(),
        modules: {
            collectorParser: true,
            polygonalCalculator: true,
            memorialGenerator: true,
            topoCalculations: true,
            coordinateSystem: true
        }
    });
});

// ═══════════════════════════════════════════════
// IMPORTAÇÃO DE COLETORES
// ═══════════════════════════════════════════════

app.post('/api/import/coletor', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado' });
        const filePath = req.file.path;
        const originalName = req.file.originalname;
        console.log(`📥 Importando: ${originalName}`);
        const result = await parser.parse(filePath);
        fs.unlinkSync(filePath);
        res.json({
            success: true, filename: originalName, format: result.format,
            metadata: result.metadata,
            summary: {
                totalPoints: result.points?.length || 0,
                totalStations: result.stations?.length || 0,
                bounds: result.statistics?.bounds,
                extent: result.statistics?.extent,
                uniqueCodes: result.statistics?.uniqueCodes
            },
            points: result.points,
            stations: result.stations || [],
            geojson: parser.toGeoJSON(result)
        });
    } catch (error) {
        console.error('❌ Erro ao importar:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/import/coletor/convert', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado' });
        const result = await parser.parse(req.file.path);
        fs.unlinkSync(req.file.path);
        const fmt = (req.body.format || 'geojson').toLowerCase();
        if (fmt === 'csv') {
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="pontos.csv"');
            res.send(parser.toCSV(result));
        } else {
            res.setHeader('Content-Type', 'application/geo+json');
            res.setHeader('Content-Disposition', 'attachment; filename="pontos.geojson"');
            res.send(JSON.stringify(parser.toGeoJSON(result), null, 2));
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/formats', (req, res) => {
    res.json({
        formats: [
            { id: 'gsi', name: 'GSI (GEOMax, Leica, Sanding)', extensions: ['.gsi'] },
            { id: 'dat', name: 'DAT (Stonex)', extensions: ['.dat'] },
            { id: 'sdr', name: 'SDR (Topcon)', extensions: ['.sdr'] },
            { id: 'csv', name: 'CSV Genérico', extensions: ['.csv'] },
            { id: 'incra', name: 'INCRA (DMS)', extensions: ['.csv'] },
            { id: 'ascii', name: 'ASCII (Métrica TOPO)', extensions: ['.txt', '.csv'] }
        ]
    });
});

// ═══════════════════════════════════════════════
// CÁLCULO DE POLIGONAL
// ═══════════════════════════════════════════════

app.post('/api/poligonal/calcular', (req, res) => {
    try {
        const resultado = poligonal.calcular(req.body);
        if (resultado.erro) {
            return res.status(400).json({ success: false, error: resultado.erro, data: resultado });
        }
        const relatorio = poligonal.gerarRelatorio(resultado);
        res.json({ success: true, data: resultado, relatorio });
    } catch (error) {
        console.error('❌ Erro no cálculo de poligonal:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/poligonal/tolerancias', (req, res) => {
    res.json({ tolerancias: poligonal.tolerances });
});

// ═══════════════════════════════════════════════
// MEMORIAL DESCRITIVO
// ═══════════════════════════════════════════════

app.post('/api/memorial/gerar', (req, res) => {
    try {
        const resultado = memorial.gerar(req.body);
        if (resultado.erro) {
            return res.status(400).json({ success: false, error: resultado.erro });
        }
        res.json({ success: true, data: resultado });
    } catch (error) {
        console.error('❌ Erro ao gerar memorial:', error.message);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/memorial/templates', (req, res) => {
    res.json({
        templates: [
            { id: 'incra_3ed', name: 'INCRA 3ª Edição (NTGIR/SIGEF)', description: 'Memorial completo para certificação SIGEF' },
            { id: 'tabular', name: 'Tabular', description: 'Formato de tabela com coordenadas e azimutes' },
            { id: 'descritivo', name: 'Descritivo', description: 'Texto corrido com descrição do perímetro' },
            { id: 'utm', name: 'Quadro UTM', description: 'Quadro de coordenadas UTM com precisões' }
        ]
    });
});

app.get('/api/memorial/tipos-divisa', (req, res) => {
    res.json({ tipos: memorial.tiposDivisa });
});

// ═══════════════════════════════════════════════
// CÁLCULOS TOPOGRÁFICOS
// ═══════════════════════════════════════════════

app.post('/api/calculos/area', (req, res) => {
    try {
        const { vertices } = req.body;
        const resultado = TopoCalculations.polygonArea(vertices);
        res.json({ success: true, data: resultado });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/calculos/azimute', (req, res) => {
    try {
        const { pontoA, pontoB } = req.body;
        const az = TopoCalculations.azimuth(pontoA, pontoB);
        const dist = TopoCalculations.horizontalDistance(pontoA, pontoB);
        const bearing = TopoCalculations.azimuthToBearing(az);
        res.json({ success: true, data: { azimute: az, azimuteDMS: TopoCalculations.toDMS(az), distancia: dist, rumo: bearing } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/calculos/poligono', (req, res) => {
    try {
        const { vertices } = req.body;
        const resultado = TopoCalculations.polygonAnalysis(vertices);
        res.json({ success: true, data: resultado });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ═══════════════════════════════════════════════
// COORDENADAS
// ═══════════════════════════════════════════════

app.post('/api/coordenadas/converter', (req, res) => {
    try {
        const { lat, lon, zone, direction } = req.body;
        if (direction === 'geo2utm') {
            const result = coordSys.geographicToUTM(lat, lon, zone || '22S');
            res.json({ success: true, data: result });
        } else {
            const result = coordSys.utmToGeographic(req.body.easting, req.body.northing, zone || '22S');
            res.json({ success: true, data: result });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/coordenadas/sistemas', (req, res) => {
    res.json({ sistemas: coordSys.getAvailableSystems(), fusosUTM: coordSys.getUTMZones() });
});

// ═══════════════════════════════════════════════
// ANÁLISE DE PROJETO
// ═══════════════════════════════════════════════

app.get('/api/project/analyze', (req, res) => {
    try {
        const basePath = path.resolve('.');
        const files = {};
        const categories = { topografia: 0, cad: 0, dados: 0, documentos: 0, codigo: 0, outros: 0 };
        
        const exts = { 
            topografia: ['.gsi','.dat','.sdr','.sigmas','.rinex','.obs'],
            cad: ['.dxf','.dwg','.shp','.kml','.kmz','.geojson'],
            dados: ['.csv','.xlsx','.xls','.json','.xml','.db','.mdb','.sqlite'],
            documentos: ['.pdf','.doc','.docx','.txt','.md','.rtf'],
            codigo: ['.js','.jsx','.ts','.html','.css']
        };

        const countFiles = (dir, depth = 0) => {
            if (depth > 2) return;
            try {
                const items = fs.readdirSync(dir);
                for (const item of items) {
                    if (item === 'node_modules' || item === '.git' || item === 'dist') continue;
                    const fullPath = path.join(dir, item);
                    const stat = fs.statSync(fullPath);
                    if (stat.isDirectory()) { countFiles(fullPath, depth + 1); }
                    else {
                        const ext = path.extname(item).toLowerCase();
                        let found = false;
                        for (const [cat, extList] of Object.entries(exts)) {
                            if (extList.includes(ext)) { categories[cat]++; found = true; break; }
                        }
                        if (!found) categories.outros++;
                    }
                }
            } catch(e) {}
        };
        countFiles(basePath);
        
        const total = Object.values(categories).reduce((s,v) => s+v, 0);
        res.json({
            success: true,
            data: {
                summary: { basePath, estimatedComplexity: total > 50 ? 'Alta' : total > 20 ? 'Média' : 'Baixa' },
                fileCounts: { total, categories },
                capabilities: {
                    cad: categories.cad > 0, topografia: categories.topografia > 0,
                    dados: categories.dados > 0, documentos: categories.documentos > 0,
                    poligonal: true, memorial: true, sigef: true, coordenadas: true
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ═══════════════════════════════════════════════
// EXPORTAÇÃO
// ═══════════════════════════════════════════════

app.post('/api/export/csv', (req, res) => {
    try {
        const { pontos, filename } = req.body;
        if (!pontos || !pontos.length) return res.status(400).json({ error: 'Sem pontos' });
        
        const headers = Object.keys(pontos[0]).join(',');
        const rows = pontos.map(p => Object.values(p).join(','));
        const csv = [headers, ...rows].join('\n');
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${filename || 'export'}.csv"`);
        res.send(csv);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/export/geojson', (req, res) => {
    try {
        const { pontos, filename } = req.body;
        if (!pontos || !pontos.length) return res.status(400).json({ error: 'Sem pontos' });
        
        const geojson = {
            type: 'FeatureCollection',
            features: pontos.map(p => ({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [p.x || p.longitude || 0, p.y || p.latitude || 0] },
                properties: { ...p }
            }))
        };
        
        res.setHeader('Content-Type', 'application/geo+json');
        res.setHeader('Content-Disposition', `attachment; filename="${filename || 'export'}.geojson"`);
        res.send(JSON.stringify(geojson, null, 2));
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Inicia servidor
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`\n🚀 WebTOPO API v3.0.0 rodando na porta ${PORT}`);
    console.log(`📡 Endpoints disponíveis:`);
    console.log(`   GET  /api/health`);
    console.log(`   POST /api/import/coletor`);
    console.log(`   POST /api/poligonal/calcular`);
    console.log(`   POST /api/memorial/gerar`);
    console.log(`   POST /api/calculos/area`);
    console.log(`   POST /api/calculos/azimute`);
    console.log(`   POST /api/coordenadas/converter`);
    console.log(`   POST /api/export/csv`);
    console.log(`   POST /api/export/geojson`);
    console.log(`   GET  /api/project/analyze\n`);
});

module.exports = app;
