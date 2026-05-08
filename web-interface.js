const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const FileAnalyzer = require('./file-analyzer');
const DatabaseAnalyzer = require('./database-analyzer');
const CADViewer = require('./cad-viewer');
const DataExporter = require('./data-exporter');

class WebInterface {
    constructor(port = 3001) {
        this.app = express();
        this.port = port;
        this.fileAnalyzer = new FileAnalyzer();
        this.databaseAnalyzer = new DatabaseAnalyzer();
        this.cadViewer = new CADViewer();
        this.dataExporter = new DataExporter();
        
        this.setupMiddleware();
        this.setupRoutes();
        this.setupStaticFiles();
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
        
        // Configurar multer para upload de arquivos
        const storage = multer.diskStorage({
            destination: (req, file, cb) => {
                const uploadDir = path.join(__dirname, 'uploads');
                if (!fs.existsSync(uploadDir)) {
                    fs.mkdirSync(uploadDir, { recursive: true });
                }
                cb(null, uploadDir);
            },
            filename: (req, file, cb) => {
                cb(null, Date.now() + '-' + file.originalname);
            }
        });
        
        this.upload = multer({ 
            storage: storage,
            limits: { fileSize: 100 * 1024 * 1024 } // 100MB
        });
    }

    setupStaticFiles() {
        // Servir arquivos do React (após build)
        this.app.use(express.static(path.join(__dirname, 'frontend/dist')));
        this.app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
        this.app.use('/exports', express.static(path.join(__dirname, 'exports')));
    }

    setupRoutes() {
        // API Routes
        this.app.get('/api/health', this.healthCheck.bind(this));
        this.app.get('/api/project/analyze', this.analyzeProject.bind(this));
        this.app.post('/api/file/analyze', this.upload.single('file'), this.analyzeFile.bind(this));
        this.app.post('/api/database/analyze', this.upload.single('database'), this.analyzeDatabase.bind(this));
        this.app.post('/api/cad/analyze', this.upload.single('cad'), this.analyzeCAD.bind(this));
        this.app.post('/api/export', this.exportData.bind(this));
        this.app.get('/api/exports', this.listExports.bind(this));
        this.app.get('/api/files/browse', this.browseFiles.bind(this));
        
        // Fallback para o React Router funcionar (SPA)
        this.app.use((req, res) => {
            if (!req.path.startsWith('/api/')) {
                const index = path.join(__dirname, 'frontend/dist/index.html');
                if (fs.existsSync(index)) {
                    res.sendFile(index);
                } else {
                    res.send('Frontend ainda não foi compilado. Execute "npm run build" na pasta frontend.');
                }
            }
        });
    }

    async healthCheck(req, res) {
        res.json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            version: '1.0.0',
            services: {
                fileAnalyzer: true,
                databaseAnalyzer: true,
                cadViewer: true,
                dataExporter: true
            }
        });
    }

    async analyzeProject(req, res) {
        try {
            const projectPath = req.query.path || 'c:\\Users\\Jeremias\\Documents\\WebTOPO';
            const WebTopoAnalyzer = require('./webtopo-analyzer');
            const analyzer = new WebTopoAnalyzer();
            
            const analysis = await analyzer.analyzeProject();
            res.json({
                success: true,
                data: analysis
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async analyzeFile(req, res) {
        try {
            let filePath = null;
            let filename = null;
            
            if (req.file) {
                filePath = req.file.path;
                filename = req.file.originalname;
            } else if (req.body && req.body.filepath) {
                filePath = req.body.filepath;
                filename = path.basename(filePath);
            } else {
                return res.status(400).json({
                    success: false,
                    error: 'Nenhum arquivo ou caminho enviado'
                });
            }

            const analysis = await this.fileAnalyzer.analyzeFile(filePath);
            
            res.json({
                success: true,
                data: {
                    filename: filename,
                    path: filePath,
                    analysis: analysis
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async analyzeDatabase(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: 'Nenhum banco de dados enviado'
                });
            }

            const analysis = await this.databaseAnalyzer.analyzeDatabase(req.file.path);
            
            res.json({
                success: true,
                data: {
                    filename: req.file.originalname,
                    path: req.file.path,
                    analysis: analysis
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async analyzeCAD(req, res) {
        try {
            let filePath = null;
            let filename = null;
            
            if (req.file) {
                filePath = req.file.path;
                filename = req.file.originalname;
            } else if (req.body && req.body.filepath) {
                filePath = req.body.filepath;
                filename = path.basename(filePath);
            } else {
                return res.status(400).json({
                    success: false,
                    error: 'Nenhum arquivo CAD ou caminho enviado'
                });
            }

            const analysis = await this.cadViewer.analyzeCADFile(filePath);
            
            res.json({
                success: true,
                data: {
                    filename: filename,
                    path: filePath,
                    analysis: analysis
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async exportData(req, res) {
        try {
            const { data, format, filename, options } = req.body;
            
            const result = await this.dataExporter.exportData(data, format, filename, options);
            
            res.json({
                success: true,
                data: result
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async listExports(req, res) {
        try {
            const exports = this.dataExporter.listExports();
            res.json({
                success: true,
                data: exports
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async browseFiles(req, res) {
        try {
            const dirPath = req.query.path || 'c:\\Users\\Jeremias\\Documents\\WebTOPO';
            const files = await this.fileAnalyzer.analyzeDirectory(dirPath, 100);
            
            res.json({
                success: true,
                data: {
                    path: dirPath,
                    files: files
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    start() {
        this.app.listen(this.port, () => {
            console.log(`🌐 WebTOPO Analyzer Interface rodando em http://localhost:${this.port}`);
            console.log(`📊 Dashboard: http://localhost:${this.port}/`);
            console.log(`📄 File Analyzer: http://localhost:${this.port}/analyzer`);
            console.log(`💾 Database Analyzer: http://localhost:${this.port}/database`);
            console.log(`📐 CAD Viewer: http://localhost:${this.port}/cad`);
            console.log(`📤 Data Exporter: http://localhost:${this.port}/export`);
        });
    }
}

// CLI usage
if (require.main === module) {
    const port = process.argv[2] || 3001;
    const webInterface = new WebInterface(parseInt(port));
    webInterface.start();
}

module.exports = WebInterface;
