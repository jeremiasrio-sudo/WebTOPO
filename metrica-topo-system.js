/**
 * Sistema Completo Métrica TOPO - Versão Web
 * Baseado no sistema original Métrica TOPO para Windows
 * 
 * Funcionalidades:
 * - CAD (Desenhos técnicos)
 * - GIS (Sistema de Informações Geográficas)
 * - Processamento de dados de campo
 * - Geração de relatórios
 * - Exportação em múltiplos formatos
 */

const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const XLSX = require('xlsx');
const ExcelJS = require('exceljs');
const Database = require('better-sqlite3');
const sharp = require('sharp');
const dxfParser = require('dxf-parser');
const { PDFDocument } = require('pdf-lib');
const { XMLBuilder } = require('xml2js');

// Importar módulos especializados
const FieldDataProcessor = require('./modules/FieldDataProcessor');
const CADProcessor = require('./modules/CADProcessor');
const GISProcessor = require('./modules/GISProcessor');
const DataExporter = require('./modules/DataExporter');
const ReportGenerator = require('./modules/ReportGenerator');
const SymbolLibrary = require('./modules/SymbolLibrary');
const DocumentGenerator = require('./modules/DocumentGenerator');
const AltimetryProcessor = require('./modules/AltimetryProcessor');
const GeodesyProcessor = require('./modules/GeodesyProcessor');

class MetricaTopoSystem {
    constructor() {
        this.app = express();
        this.port = process.env.METRICA_PORT || 3000;
        this.uploadDir = './uploads';
        this.exportsDir = './exports';
        this.dbPath = './metrica_topo.db';
        
        this.setupMiddleware();
        this.setupRoutes();
        this.initializeDatabase();
        this.createDirectories();
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
        this.app.use(express.static('public'));
        
        // Configuração de upload
        const storage = multer.diskStorage({
            destination: (req, file, cb) => {
                cb(null, this.uploadDir);
            },
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
            }
        });
        
        this.upload = multer({ 
            storage: storage,
            limits: { fileSize: 100 * 1024 * 1024 } // 100MB
        });
    }

    setupRoutes() {
        // Status endpoint
        this.app.get('/api/status', (req, res) => this.getStatus(req, res));
        
        // Projects endpoints
        this.app.get('/api/projects', (req, res) => this.getProjects(req, res));
        this.app.post('/api/projects', (req, res) => this.createProject(req, res));
        this.app.get('/api/projects/:id', (req, res) => this.getProject(req, res));
        this.app.put('/api/projects/:id', (req, res) => this.updateProject(req, res));
        this.app.delete('/api/projects/:id', (req, res) => this.deleteProject(req, res));
        
        // File upload endpoint
        this.app.post('/api/upload', this.upload.single('file'), (req, res) => this.handleUpload(req, res));
        
        // Processing endpoints
        this.app.post('/api/process/field-data', (req, res) => this.processFieldData(req, res));
        this.app.post('/api/process/cad', (req, res) => this.processCAD(req, res));
        this.app.post('/api/process/gis', (req, res) => this.processGIS(req, res));
        
        // Symbol Library endpoints
        this.app.get('/api/symbols', (req, res) => this.getSymbols(req, res));
        this.app.get('/api/symbols/categories', (req, res) => this.getSymbolCategories(req, res));
        this.app.get('/api/symbols/category/:category', (req, res) => this.getSymbolsByCategory(req, res));
        this.app.get('/api/symbols/:id', (req, res) => this.getSymbol(req, res));
        
        // Document Generator endpoints
        this.app.get('/api/templates/memorial', (req, res) => this.getMemorialTemplates(req, res));
        this.app.get('/api/templates/anuencia', (req, res) => this.getAnuenciaTemplates(req, res));
        this.app.get('/api/templates/relatorio', (req, res) => this.getRelatorioTemplates(req, res));
        this.app.post('/api/documents/memorial', (req, res) => this.generateMemorial(req, res));
        this.app.post('/api/documents/anuencia', (req, res) => this.generateAnuencia(req, res));
        this.app.post('/api/documents/relatorio', (req, res) => this.generateRelatorio(req, res));
        
        // Altimetry endpoints
        this.app.post('/api/altimetry/tin', (req, res) => this.generateTIN(req, res));
        this.app.post('/api/altimetry/contours', (req, res) => this.generateContours(req, res));
        this.app.post('/api/altimetry/volume', (req, res) => this.calculateVolume(req, res));

        // Geodesy endpoints
        this.app.post('/api/geodesy/transform', (req, res) => this.transformCoords(req, res));
        this.app.post('/api/geodesy/convergence', (req, res) => this.calculateConvergence(req, res));

        // Export endpoint
        this.app.get('/api/export/:id/:format', (req, res) => this.exportProject(req, res));
        
        // Report endpoint
        this.app.get('/api/reports/:id', (req, res) => this.generateReport(req, res));

        // Advanced Calculation endpoint
        this.app.post('/api/calculate/polygonal', (req, res) => this.calculatePolygonal(req, res));

        // SIGEF Validation endpoint
        this.app.get('/api/validate/sigef/:projectId', (req, res) => this.validateSIGEF(req, res));
        
        // Serve static files
        this.app.use(express.static('public'));
    }

    initializeDatabase() {
        this.db = new Database(this.dbPath);
        
        // Criar tabelas
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                settings TEXT
            );

            CREATE TABLE IF NOT EXISTS points (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                name TEXT,
                north REAL,
                east REAL,
                elevation REAL,
                description TEXT,
                sigma_x REAL,
                sigma_y REAL,
                sigma_z REAL,
                point_type TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (project_id) REFERENCES projects (id)
            );

            CREATE TABLE IF NOT EXISTS drawings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                name TEXT,
                file_path TEXT,
                drawing_type TEXT,
                layers_info TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (project_id) REFERENCES projects (id)
            );

            CREATE TABLE IF NOT EXISTS measurements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                station_name TEXT,
                target_name TEXT,
                angle_angle REAL,
                zenith_angle REAL,
                slope_distance REAL,
                horizontal_distance REAL,
                vertical_distance REAL,
                instrument_height REAL,
                target_height REAL,
                measurement_type TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (project_id) REFERENCES projects (id)
            );

            CREATE TABLE IF NOT EXISTS coordinate_systems (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE,
                description TEXT,
                epsg_code INTEGER,
                parameters TEXT
            );

            CREATE TABLE IF NOT EXISTS point_types (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT UNIQUE,
                description TEXT,
                symbol TEXT,
                layer TEXT,
                color TEXT
            );
        `);

        // Inserir dados básicos
        this.insertBasicData();
    }

    insertBasicData() {
        // Sistemas de coordenadas
        const coordinateSystems = [
            ['UTM SIRGAS 2000', 'Universal Transversa de Mercator - SIRGAS 2000', 31982, '{"zone": 22, "hemisphere": "S"}'],
            ['UTM SAD 69', 'Universal Transversa de Mercator - South American Datum 1969', 29182, '{"zone": 22, "hemisphere": "S"}'],
            ['WGS 84 Geographic', 'World Geodetic System 1984 - Geographic', 4326, '{"projection": "geographic"}'],
            ['Local', 'Sistema de coordenadas local', 0, '{"projection": "local"}']
        ];

        const insertCoord = this.db.prepare('INSERT OR IGNORE INTO coordinate_systems (name, description, epsg_code, parameters) VALUES (?, ?, ?, ?)');
        coordinateSystems.forEach(system => insertCoord.run(system));

        // Tipos de pontos (baseado no limites.txt do sistema original)
        const pointTypes = [
            ['LA1', 'Cerca', 'fence_line', 'Cercas', '#8B4513'],
            ['LA2', 'Muro', 'wall_line', 'Muros', '#808080'],
            ['LA3', 'Estrada', 'road_line', 'Estradas', '#4169E1'],
            ['LA4', 'Vala', 'ditch_line', 'Valas', '#4682B4'],
            ['LA5', 'Canal', 'canal_line', 'Canais', '#1E90FF'],
            ['LA6', 'Linha ideal', 'ideal_line', 'Linhas Ideais', '#FF6347'],
            ['LN1', 'Corpo d\'água', 'water_line', 'Rios/ Lagos', '#0000FF'],
            ['LN2', 'Linha de cumeada', 'ridge_line', 'Cumeadas', '#8B4513'],
            ['LN3', 'Grota', 'gully_line', 'Grotas', '#654321'],
            ['PT1', 'Vértice', 'vertex_point', 'Vértices', '#FF0000'],
            ['PT2', 'Estação', 'station_point', 'Estações Total', '#FF4500'],
            ['PT3', 'Referência', 'reference_point', 'Pontos de Ref', '#FFD700']
        ];

        const insertPointType = this.db.prepare('INSERT OR IGNORE INTO point_types (code, description, symbol, layer, color) VALUES (?, ?, ?, ?, ?)');
        pointTypes.forEach(type => insertPointType.run(type));
    }

    createDirectories() {
        const dirs = [this.uploadDir, this.exportsDir, './public', './projects'];
        dirs.forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
    }

    async getStatus(req, res) {
        try {
            const projectCount = this.db.prepare('SELECT COUNT(*) as count FROM projects').get();
            const pointCount = this.db.prepare('SELECT COUNT(*) as count FROM points').get();
            const drawingCount = this.db.prepare('SELECT COUNT(*) as count FROM drawings').get();

            res.json({
                status: 'online',
                version: '2.0.0',
                database: {
                    projects: projectCount.count,
                    points: pointCount.count,
                    drawings: drawingCount.count
                },
                capabilities: {
                    cad: true,
                    gis: true,
                    field_data: true,
                    reports: true,
                    exports: ['json', 'csv', 'xlsx', 'dxf', 'pdf']
                }
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async validateSIGEF(req, res) {
        try {
            const { projectId } = req.params;
            const project = this.db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
            const points = this.db.prepare('SELECT * FROM points WHERE project_id = ?').all(projectId);

            const SIGEFValidator = require('./modules/SIGEFValidator');
            const validator = new SIGEFValidator();
            const result = validator.validateProject(project, points);

            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async calculatePolygonal(req, res) {
        try {
            const config = req.body;
            const PolygonalCalculator = require('./modules/PolygonalCalculator');
            const calculator = new PolygonalCalculator();
            const result = calculator.calcular(config);

            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async uploadFile(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'Nenhum arquivo enviado' });
            }

            const fileAnalyzer = new FileAnalyzer();
            const analysis = await fileAnalyzer.analyzeFile(req.file.path);

            res.json({
                success: true,
                file: {
                    originalName: req.file.originalname,
                    filename: req.file.filename,
                    path: req.file.path,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                },
                analysis: analysis
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async processFieldData(req, res) {
        try {
            const { projectId, data, dataType } = req.body;
            
            if (!projectId || !data) {
                return res.status(400).json({ error: 'Dados insuficientes' });
            }

            const processor = new FieldDataProcessor(this.db);
            const result = await processor.processData(projectId, data, dataType);

            res.json({
                success: true,
                processed: result.processed,
                errors: result.errors,
                warnings: result.warnings
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async processCAD(req, res) {
        try {
            const { projectId, filePath } = req.body;
            
            if (!projectId || !filePath) {
                return res.status(400).json({ error: 'Parâmetros insuficientes' });
            }

            const cadProcessor = new CADProcessor();
            const result = await cadProcessor.processFile(filePath, projectId);

            // Salvar informações do desenho no banco
            const insert = this.db.prepare('INSERT INTO drawings (project_id, name, file_path, drawing_type, layer_info) VALUES (?, ?, ?, ?, ?)');
            insert.run(projectId, result.name, filePath, result.type, JSON.stringify(result.layer));

            res.json({
                success: true,
                drawing: result
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async processGIS(req, res) {
        try {
            const { projectId, filePath, gisType } = req.body;
            
            if (!projectId || !filePath) {
                return res.status(400).json({ error: 'Parâmetros insuficientes' });
            }

            const gisProcessor = new GISProcessor();
            const result = await gisProcessor.processFile(filePath, gisType);

            res.json({
                success: true,
                gisData: result
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getProjects(req, res) {
        try {
            const projects = this.db.prepare('SELECT * FROM projects ORDER BY updated_at DESC').all();
            
            // Adicionar estatísticas de cada projeto
            for (let project of projects) {
                const pointCount = this.db.prepare('SELECT COUNT(*) as count FROM points WHERE project_id = ?').get(project.id);
                const drawingCount = this.db.prepare('SELECT COUNT(*) as count FROM drawings WHERE project_id = ?').get(project.id);
                
                project.stats = {
                    points: pointCount.count,
                    drawings: drawingCount.count
                };
            }

            res.json(projects);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async getProject(req, res) {
        try {
            const { id } = req.params;
            
            const project = this.db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
            if (!project) {
                return res.status(404).json({ error: 'Projeto não encontrado' });
            }

            // Buscar dados relacionados
            const points = this.db.prepare('SELECT * FROM points WHERE project_id = ?').all(id);
            const drawings = this.db.prepare('SELECT * FROM drawings WHERE project_id = ?').all(id);
            const measurements = this.db.prepare('SELECT * FROM measurements WHERE project_id = ?').all(id);

            res.json({
                project: project,
                points: points,
                drawings: drawings,
                measurements: measurements
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async createProject(req, res) {
        try {
            const { name, description, settings } = req.body;
            
            if (!name) {
                return res.status(400).json({ error: 'Nome do projeto é obrigatório' });
            }

            const insert = this.db.prepare('INSERT INTO projects (name, description, settings) VALUES (?, ?, ?)');
            const result = insert.run(name, description || '', JSON.stringify(settings || {}));

            res.json({
                success: true,
                projectId: result.lastInsertRowid,
                message: 'Projeto criado com sucesso'
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async updateProject(req, res) {
        try {
            const { id } = req.params;
            const { name, description, settings } = req.body;

            const update = this.db.prepare('UPDATE projects SET name = ?, description = ?, settings = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
            const result = update.run(name, description, JSON.stringify(settings), id);

            if (result.changes === 0) {
                return res.status(404).json({ error: 'Projeto não encontrado' });
            }

            res.json({
                success: true,
                message: 'Projeto atualizado com sucesso'
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async deleteProject(req, res) {
        try {
            const { id } = req.params;

            // Excluir registros relacionados
            this.db.prepare('DELETE FROM points WHERE project_id = ?').run(id);
            this.db.prepare('DELETE FROM drawings WHERE project_id = ?').run(id);
            this.db.prepare('DELETE FROM measurements WHERE project_id = ?').run(id);
            
            // Excluir projeto
            const result = this.db.prepare('DELETE FROM projects WHERE id = ?').run(id);

            if (result.changes === 0) {
                return res.status(404).json({ error: 'Projeto não encontrado' });
            }

            res.json({
                success: true,
                message: 'Projeto excluído com sucesso'
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async exportProject(req, res) {
        try {
            const { id, format } = req.params;
            
            const exporter = new DataExporter();
            const filePath = await exporter.exportProject(id, format, this.db);

            res.download(filePath, `project_${id}.${format}`);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async generateReport(req, res) {
        try {
            const { id } = req.params;
            
            const reportGenerator = new ReportGenerator();
            const report = await reportGenerator.generateProjectReport(id, this.db);

            res.json({
                success: true,
                report: report
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Symbol Library endpoints
    getSymbols(req, res) {
        try {
            const symbolLibrary = new SymbolLibrary();
            const symbols = Array.from(symbolLibrary.symbols.values());
            
            res.json({
                success: true,
                symbols,
                total: symbols.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getSymbol(req, res) {
        try {
            const { id } = req.params;
            const symbolLibrary = new SymbolLibrary();
            const symbol = symbolLibrary.getSymbol(id);
            
            if (!symbol) {
                return res.status(404).json({ error: 'Símbolo não encontrado' });
            }
            
            res.json({
                success: true,
                symbol
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getSymbolsByCategory(req, res) {
        try {
            const { category } = req.params;
            const symbolLibrary = new SymbolLibrary();
            const symbols = symbolLibrary.getSymbolsByCategory(category);
            
            res.json({
                success: true,
                symbols,
                total: symbols.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getSymbolCategories(req, res) {
        try {
            const symbolLibrary = new SymbolLibrary();
            const categories = Array.from(symbolLibrary.categories.entries()).map(([key, value]) => ({
                key,
                ...value
            }));
            
            res.json({
                success: true,
                categories,
                total: categories.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // Document Generator endpoints
    getMemorialTemplates(req, res) {
        try {
            const documentGenerator = new DocumentGenerator(this.db);
            const templates = documentGenerator.getMemorialTemplates();
            
            res.json({
                success: true,
                templates,
                total: templates.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getAnuenciaTemplates(req, res) {
        try {
            const documentGenerator = new DocumentGenerator(this.db);
            const templates = documentGenerator.getAnuenciaTemplates();
            
            res.json({
                success: true,
                templates,
                total: templates.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getRelatorioTemplates(req, res) {
        try {
            const documentGenerator = new DocumentGenerator(this.db);
            const templates = documentGenerator.getRelatorioTemplates();
            
            res.json({
                success: true,
                templates,
                total: templates.length
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async generateMemorial(req, res) {
        try {
            const { projectId, templateId, data } = req.body;
            
            if (!projectId || !templateId) {
                return res.status(400).json({ error: 'projectId e templateId são obrigatórios' });
            }
            
            const documentGenerator = new DocumentGenerator(this.db);
            const result = await documentGenerator.generateMemorial(projectId, templateId, data);
            
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async generateAnuencia(req, res) {
        try {
            const { projectId, templateId, confrontanteData, data } = req.body;
            
            if (!projectId || !templateId || !confrontanteData) {
                return res.status(400).json({ error: 'projectId, templateId e confrontanteData são obrigatórios' });
            }
            
            const documentGenerator = new DocumentGenerator(this.db);
            const result = await documentGenerator.generateAnuencia(projectId, templateId, confrontanteData, data);
            
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async generateRelatorio(req, res) {
        try {
            const { projectId, templateId, data } = req.body;
            
            if (!projectId || !templateId) {
                return res.status(400).json({ error: 'projectId e templateId são obrigatórios' });
            }
            
            const documentGenerator = new DocumentGenerator(this.db);
            const result = await documentGenerator.generateRelatorio(projectId, templateId, data);
            
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // --- Altimetry Handlers ---
    generateTIN(req, res) {
        try {
            const { points } = req.body;
            const processor = new AltimetryProcessor();
            const tin = processor.generateTIN(points);
            res.json({ success: true, triangles: tin });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    generateContours(req, res) {
        try {
            const { points, interval } = req.body;
            const processor = new AltimetryProcessor();
            processor.generateTIN(points);
            const contours = processor.generateContours(interval || 1);
            res.json({ success: true, contours });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    calculateVolume(req, res) {
        try {
            const { points, referenceZ } = req.body;
            const processor = new AltimetryProcessor();
            processor.generateTIN(points);
            const volume = processor.calculateVolume(referenceZ || 0);
            res.json({ success: true, volume });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    // --- Geodesy Handlers ---
    transformCoords(req, res) {
        try {
            const { lat, lon, h } = req.body;
            const processor = new GeodesyProcessor();
            const result = processor.sad69ToSirgas(lat, lon, h);
            res.json({ success: true, result });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    calculateConvergence(req, res) {
        try {
            const { lat, lon } = req.body;
            const processor = new GeodesyProcessor();
            const gamma = processor.calculateMeridianConvergence(lat, lon);
            const k = processor.calculateScaleFactor(500000); // Placeholder X
            res.json({ success: true, convergence: gamma, scaleFactor: k });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    start() {
        this.app.listen(this.port, () => {
            console.log(`🚀 Sistema Métrica TOPO iniciado na porta ${this.port}`);
            console.log(`📊 Dashboard: http://localhost:${this.port}`);
            console.log(`📁 Uploads: ${path.resolve(this.uploadDir)}`);
            console.log(`📤 Exportações: ${path.resolve(this.exportsDir)}`);
        });
    }
}

module.exports = MetricaTopoSystem;
