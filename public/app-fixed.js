/**
 * JavaScript para o Sistema Métrica TOPO - Versão Corrigida
 * Interface web completa para o sistema topográfico
 */

class MetricaTopoApp {
    constructor() {
        this.apiBase = window.location.origin + '/api';
        this.currentPage = 'dashboard';
        this.projects = [];
        this.currentProject = null;
        this.cadData = {
            points: [],
            lines: [],
            symbols: [],
            scale: 1.0,
            offset: { x: 0, y: 0 },
            snapMode: 'endpoint', // 'endpoint', 'midpoint', 'center', 'none'
            activeTool: 'select'  // 'select', 'distance', 'area', 'line', 'point'
        };
        
        console.log('Métrica TOPO App inicializado');
        this.init();
    }

    init() {
        console.log('Iniciando aplicação...');
        this.setupEventListeners();
        this.checkSystemStatus();
        this.showPage('dashboard');
    }

    setupEventListeners() {
        console.log('Configurando event listeners...');
        
        // Navigation
        document.querySelectorAll('.nav-link[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.getAttribute('data-page');
                this.showPage(page);
            });
        });

        // Forms
        const uploadForm = document.getElementById('upload-form');
        if (uploadForm) {
            uploadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFileUpload();
            });
        }

        const createProjectForm = document.getElementById('create-project-form');
        if (createProjectForm) {
            createProjectForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createProject();
            });
        }

        const reportForm = document.getElementById('report-form');
        if (reportForm) {
            reportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.generateReport();
            });
        }

        // File input change
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleFileSelection(e.target.files[0]);
            });
        }
    }

    async checkSystemStatus() {
        try {
            const response = await fetch(`${this.apiBase}/status`);
            const status = await response.json();
            
            this.updateSystemStatus(status);
            console.log('Status do sistema:', status);
        } catch (error) {
            console.error('Erro ao verificar status:', error);
            this.showToast('Erro ao conectar ao servidor', 'error');
        }
    }

    updateSystemStatus(status) {
        const statusElement = document.getElementById('system-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <span class="badge bg-success">Online</span>
                <small class="text-muted ms-2">v${status.version}</small>
            `;
        }

        const databaseElement = document.getElementById('database-stats');
        if (databaseElement && status.database) {
            databaseElement.innerHTML = `
                <span class="badge bg-info">${status.database.projects} projetos</span>
                <span class="badge bg-info ms-1">${status.database.points} pontos</span>
            `;
        }
    }

    showPage(pageName) {
        console.log('Mostrando página:', pageName);
        
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.style.display = 'none';
        });

        // Remove active class from all nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Show selected page
        const selectedPage = document.getElementById(`${pageName}-page`);
        if (selectedPage) {
            selectedPage.style.display = 'block';
        }

        // Add active class to selected nav link
        const activeLink = document.querySelector(`[data-page="${pageName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        this.currentPage = pageName;

        // Load page-specific data
        switch (pageName) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'projects':
                this.loadProjects();
                break;
            case 'upload':
                this.loadUploadPage();
                break;
            case 'cad':
                this.loadCADPage();
                break;
            case 'gis':
                this.loadGISPage();
                break;
            case 'reports':
                this.loadReportsPage();
                break;
            case 'tools':
                this.loadToolsPage();
                break;
        }
    }

    async loadDashboard() {
        try {
            const response = await fetch(`${this.apiBase}/status`);
            const status = await response.json();
            
            const dashboardContent = document.getElementById('dashboard-content');
            if (dashboardContent) {
                dashboardContent.innerHTML = `
                    <div class="row">
                        <div class="col-md-3">
                            <div class="card bg-primary text-white">
                                <div class="card-body">
                                    <h5 class="card-title">${status.database.projects}</h5>
                                    <p class="card-text">Projetos</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-success text-white">
                                <div class="card-body">
                                    <h5 class="card-title">${status.database.points}</h5>
                                    <p class="card-text">Pontos</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-info text-white">
                                <div class="card-body">
                                    <h5 class="card-title">${status.database.drawings}</h5>
                                    <p class="card-text">Desenhos</p>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card bg-warning text-white">
                                <div class="card-body">
                                    <h5 class="card-title">${status.database.measurements}</h5>
                                    <p class="card-text">Medições</p>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Erro ao carregar dashboard:', error);
        }
    }

    async loadProjects() {
        try {
            this.showToast('Carregando projetos...', 'info');
            
            const response = await fetch(`${this.apiBase}/projects`);
            const result = await response.json();
            
            if (result.success) {
                this.projects = result.projects;
                this.displayProjects(result.projects);
            } else {
                this.showToast(result.error || 'Erro ao carregar projetos', 'error');
            }
        } catch (error) {
            console.error('Erro ao carregar projetos:', error);
            this.showToast('Erro ao carregar projetos', 'error');
        }
    }

    displayProjects(projects) {
        // Popula a tabela de projetos na página de projetos
        const projectsTable = document.getElementById('projects-table');
        if (projectsTable) {
            if (projects.length === 0) {
                projectsTable.innerHTML = '<tr><td colspan="7" class="text-center">Nenhum projeto encontrado</td></tr>';
            } else {
                projectsTable.innerHTML = projects.map(project => `
                    <tr>
                        <td>${project.id}</td>
                        <td><strong>${project.name}</strong></td>
                        <td>${project.description || '-'}</td>
                        <td><span class="badge bg-info">${project.stats?.points || 0}</span></td>
                        <td><span class="badge bg-secondary">${project.stats?.drawings || 0}</span></td>
                        <td>${new Date(project.created_at).toLocaleDateString('pt-BR')}</td>
                        <td>
                            <div class="btn-group btn-group-sm">
                                <button class="btn btn-outline-primary" onclick="app.exportDXF(${project.id})" title="Exportar DXF">
                                    <i class="bi bi-download"></i>
                                </button>
                                <button class="btn btn-outline-warning" onclick="app.editProject(${project.id})">
                                    <i class="bi bi-pencil"></i>
                                </button>
                                <button class="btn btn-outline-danger" onclick="app.deleteProject(${project.id})">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('');
            }
        }

        // Popula projetos recentes no Dashboard
        const recentProjects = document.getElementById('recent-projects');
        if (recentProjects) {
            const recent = projects.slice(0, 5);
            if (recent.length === 0) {
                recentProjects.innerHTML = '<tr><td colspan="5" class="text-center">Nenhum projeto recente</td></tr>';
            } else {
                recentProjects.innerHTML = recent.map(project => `
                    <tr>
                        <td>${project.name}</td>
                        <td>${project.stats?.points || 0}</td>
                        <td>${project.stats?.drawings || 0}</td>
                        <td>${new Date(project.updated_at || project.created_at).toLocaleDateString('pt-BR')}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary" onclick="app.loadProjectToCAD(${project.id})">
                                <i class="bi bi-eye"></i> Abrir no CAD
                            </button>
                        </td>
                    </tr>
                `).join('');
            }
        }
    }

    async exportDXF(projectId) {
        window.location.href = `${this.apiBase}/export/${projectId}/dxf`;
        this.showToast('Iniciando exportação DXF com Curvas de Nível...', 'info');
    }

    async loadProjectToCAD(projectId) {
        try {
            const response = await fetch(`${this.apiBase}/projects/${projectId}`);
            const data = await response.json();
            if (data.project) {
                this.currentProject = data;
                this.cadData.points = data.points || [];
                this.showPage('cad');
                this.showToast(`Projeto ${data.project.name} carregado no CAD`, 'success');
            }
        } catch (error) {
            this.showToast('Erro ao carregar projeto', 'error');
        }
    }

    async editWorkflow(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) return;

        const settings = JSON.parse(project.settings || '{}');
        const workflow = settings.workflow || { phase: 'Levantamento', status: 'Iniciado' };

        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Status do Fluxo de Trabalho</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">Fase Atual</label>
                            <select class="form-select" id="workflow-phase">
                                <option value="Levantamento" ${workflow.phase === 'Levantamento' ? 'selected' : ''}>Levantamento de Campo</option>
                                <option value="Processamento" ${workflow.phase === 'Processamento' ? 'selected' : ''}>Processamento / Cálculos</option>
                                <option value="Desenho" ${workflow.phase === 'Desenho' ? 'selected' : ''}>Desenho / CAD</option>
                                <option value="Documentação" ${workflow.phase === 'Documentação' ? 'selected' : ''}>Documentação Legal</option>
                                <option value="SIGEF" ${workflow.phase === 'SIGEF' ? 'selected' : ''}>Submissão SIGEF/INCRA</option>
                                <option value="Finalizado" ${workflow.phase === 'Finalizado' ? 'selected' : ''}>Projeto Finalizado</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="app.saveWorkflow(${projectId})">Atualizar Status</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }

    async saveWorkflow(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        const phase = document.getElementById('workflow-phase').value;
        const settings = JSON.parse(project.settings || '{}');
        settings.workflow = { phase, status: 'Atualizado em ' + new Date().toLocaleDateString() };

        try {
            const response = await fetch(`${this.apiBase}/projects/${projectId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: project.name,
                    description: project.description,
                    settings: settings
                })
            });
            if ((await response.json()).success) {
                this.showToast('Fluxo de trabalho atualizado', 'success');
                bootstrap.Modal.getInstance(document.querySelector('.modal.show')).hide();
                this.loadProjects();
            }
        } catch (error) {
            this.showToast('Erro ao atualizar fluxo', 'error');
        }
    }

    async createProject() {
        const name = document.getElementById('project-name').value.trim();
        const description = document.getElementById('project-description').value.trim();

        if (!name) {
            this.showToast('Nome do projeto é obrigatório', 'warning');
            return;
        }

        try {
            this.showToast('Criando projeto...', 'info');

            const response = await fetch(`${this.apiBase}/projects`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, description })
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Projeto criado com sucesso', 'success');
                bootstrap.Modal.getInstance(document.getElementById('createProjectModal')).hide();
                document.getElementById('project-name').value = '';
                document.getElementById('project-description').value = '';
                await this.loadProjects();
            } else {
                this.showToast(result.error || 'Erro ao criar projeto', 'error');
            }
        } catch (error) {
            console.error('Erro ao criar projeto:', error);
            this.showToast('Erro ao criar projeto', 'error');
        }
    }

    async editProject(projectId) {
        try {
            const project = this.projects.find(p => p.id === projectId);
            if (!project) {
                this.showToast('Projeto não encontrado', 'error');
                return;
            }

            // Criar modal de edição
            const modal = document.createElement('div');
            modal.className = 'modal fade';
            modal.innerHTML = `
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Editar Projeto</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="edit-project-form">
                                <div class="mb-3">
                                    <label for="edit-project-name" class="form-label">Nome do Projeto</label>
                                    <input type="text" class="form-control" id="edit-project-name" value="${project.name}" required>
                                </div>
                                <div class="mb-3">
                                    <label for="edit-project-description" class="form-label">Descrição</label>
                                    <textarea class="form-control" id="edit-project-description" rows="3">${project.description || ''}</textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="app.updateProject(${projectId})">Salvar Alterações</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            const bsModal = new bootstrap.Modal(modal);
            bsModal.show();
            
            modal.addEventListener('hidden.bs.modal', () => {
                document.body.removeChild(modal);
            });
        } catch (error) {
            console.error('Erro ao editar projeto:', error);
            this.showToast('Erro ao editar projeto', 'error');
        }
    }

    async updateProject(projectId) {
        try {
            const name = document.getElementById('edit-project-name').value.trim();
            const description = document.getElementById('edit-project-description').value.trim();
            
            if (!name) {
                this.showToast('Nome do projeto é obrigatório', 'warning');
                return;
            }

            const response = await fetch(`${this.apiBase}/projects/${projectId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, description })
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Projeto atualizado com sucesso', 'success');
                bootstrap.Modal.getInstance(document.querySelector('.modal.show')).hide();
                await this.loadProjects();
            } else {
                this.showToast(result.error || 'Erro ao atualizar projeto', 'error');
            }
        } catch (error) {
            console.error('Erro ao atualizar projeto:', error);
            this.showToast('Erro ao atualizar projeto', 'error');
        }
    }

    async deleteProject(projectId) {
        if (!confirm('Tem certeza que deseja excluir este projeto? Esta ação não pode ser desfeita.')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/projects/${projectId}`, {
                method: 'DELETE'
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Projeto excluído com sucesso', 'success');
                await this.loadProjects();
            } else {
                this.showToast(result.error || 'Erro ao excluir projeto', 'error');
            }
        } catch (error) {
            console.error('Erro ao excluir projeto:', error);
            this.showToast('Erro ao excluir projeto', 'error');
        }
    }

    async generateProjectReport(projectId) {
        try {
            this.showToast('Gerando relatório do projeto...', 'info');
            
            const response = await fetch(`${this.apiBase}/reports/${projectId}`);
            const result = await response.json();
            
            if (result.success) {
                this.displayReport(result.report, 'json');
            } else {
                this.showToast('Erro ao gerar relatório', 'error');
            }
        } catch (error) {
            console.error('Erro ao gerar relatório:', error);
            this.showToast('Erro ao gerar relatório', 'error');
        }
    }

    async generateReport() {
        const projectId = document.getElementById('report-project').value;
        
        if (!projectId) {
            this.showToast('Selecione um projeto', 'warning');
            return;
        }

        await this.generateProjectReport(parseInt(projectId));
    }

    displayReport(report, format) {
        const reportContent = document.getElementById('report-content');
        if (!reportContent) return;

        reportContent.innerHTML = `
            <div class="card">
                <div class="card-header">
                    <h6>Relatório do Projeto</h6>
                </div>
                <div class="card-body">
                    <pre class="bg-light p-3 rounded">${JSON.stringify(report, null, 2)}</pre>
                </div>
            </div>
        `;
    }

    loadUploadPage() {
        console.log('Carregando página de upload...');
    }

    loadCADPage() {
        console.log('Carregando página CAD...');
        this.loadSymbolsForCAD();
        this.initCADCanvas();
    }

    async loadSymbolsForCAD() {
        try {
            const response = await fetch(`${this.apiBase}/symbols`);
            const data = await response.json();

            const cadLayers = document.getElementById('cad-layers');
            if (!cadLayers) return;

            cadLayers.innerHTML = '<h6>Inserir Símbolo</h6>';
            const container = document.createElement('div');
            container.className = 'd-flex flex-wrap gap-2';

            if (data.success && data.symbols) {
                data.symbols.slice(0, 20).forEach(sym => {
                    const btn = document.createElement('div');
                    btn.className = 'symbol-item p-1 border rounded text-center';
                    btn.style.width = '60px';
                    btn.style.cursor = 'pointer';
                    btn.innerHTML = `
                        <div style="height: 30px">${sym.svg}</div>
                        <small style="font-size: 10px; display: block; overflow: hidden; white-space: nowrap">${sym.name}</small>
                    `;
                    btn.onclick = () => this.selectSymbolForPlacement(sym);
                    container.appendChild(btn);
                });
            }
            cadLayers.appendChild(container);
        } catch (error) {
            console.error('Erro ao carregar símbolos para CAD:', error);
        }
    }

    initCADCanvas() {
        const canvas = document.getElementById('cad-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        this.renderCAD(ctx, canvas);

        canvas.onmousedown = (e) => this.handleCADMouseDown(e, canvas, ctx);
        canvas.onmousemove = (e) => this.handleCADMouseMove(e, canvas, ctx);

        // Setup snap buttons
        const snapBtns = document.querySelectorAll('.snap-btn');
        snapBtns.forEach(btn => {
            btn.onclick = () => {
                this.cadData.snapMode = btn.dataset.snap;
                this.showToast(`Snap mode: ${this.cadData.snapMode}`, 'info');
            };
        });
    }

    renderCAD(ctx, canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Grid
        ctx.strokeStyle = '#f0f0f0';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 50) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 50) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }

        // Render Existing Lines
        ctx.strokeStyle = '#000';
        this.cadData.lines.forEach(line => {
            ctx.beginPath();
            ctx.moveTo(line.p1.x, line.p1.y);
            ctx.lineTo(line.p2.x, line.p2.y);
            ctx.stroke();
        });

        // Render Existing Symbols
        this.cadData.symbols.forEach(sym => {
            const img = new Image();
            img.src = 'data:image/svg+xml;base64,' + btoa(sym.symbol.svg);
            ctx.drawImage(img, sym.x - 10, sym.y - 10, 20, 20);
        });
    }

    handleCADMouseDown(e, canvas, ctx) {
        const rect = canvas.getBoundingClientRect();
        let x = e.clientX - rect.left;
        let y = e.clientY - rect.top;

        // Apply Snap
        const snapPoint = this.findSnapPoint(x, y);
        if (snapPoint) {
            x = snapPoint.x;
            y = snapPoint.y;
        }

        if (this.selectedSymbol) {
            this.placeSymbolOnCanvas(ctx, this.selectedSymbol, x, y);
        } else if (this.cadData.activeTool === 'distance') {
            if (!this.cadData.tempPoint) {
                this.cadData.tempPoint = { x, y };
                this.showToast('Selecione o segundo ponto', 'info');
            } else {
                const p1 = this.cadData.tempPoint;
                const dist = Math.sqrt(Math.pow(x - p1.x, 2) + Math.pow(y - p1.y, 2));
                this.showToast(`Distância: ${dist.toFixed(3)} m`, 'success');
                this.cadData.tempPoint = null;
            }
        }
    }

    handleCADMouseMove(e, canvas, ctx) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const snapPoint = this.findSnapPoint(x, y);

        this.renderCAD(ctx, canvas);

        if (snapPoint) {
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            ctx.strokeRect(snapPoint.x - 5, snapPoint.y - 5, 10, 10);
        }
    }

    findSnapPoint(x, y) {
        const threshold = 15;
        let closest = null;
        let minDist = threshold;

        // Snap to existing symbols/points
        this.cadData.symbols.forEach(sym => {
            const d = Math.sqrt(Math.pow(x - sym.x, 2) + Math.pow(y - sym.y, 2));
            if (d < minDist) {
                minDist = d;
                closest = { x: sym.x, y: sym.y };
            }
        });

        // Snap to line endpoints if mode is endpoint
        if (this.cadData.snapMode === 'endpoint') {
            this.cadData.lines.forEach(line => {
                [line.p1, line.p2].forEach(p => {
                    const d = Math.sqrt(Math.pow(x - p.x, 2) + Math.pow(y - p.y, 2));
                    if (d < minDist) {
                        minDist = d;
                        closest = { x: p.x, y: p.y };
                    }
                });
            });
        }

        return closest;
    }

    selectSymbolForPlacement(symbol) {
        this.selectedSymbol = symbol;
        this.showToast(`Símbolo selecionado: ${symbol.name}. Clique no canvas para inserir.`, 'info');
    }

    placeSymbolOnCanvas(ctx, symbol, x, y) {
        this.cadData.symbols.push({ symbol, x, y });
        this.renderCAD(ctx, document.getElementById('cad-canvas'));
        this.showToast(`Símbolo ${symbol.name} inserido em (${x.toFixed(0)}, ${y.toFixed(0)})`, 'success');
    }

    loadGISPage() {
        console.log('Carregando página GIS...');
        if (this.map) {
            this.map.remove();
        }

        // Centralizar no Brasil por padrão ou na média do projeto
        this.map = L.map('gis-map').setView([-15.7801, -47.9292], 4);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Adicionar camada de satélite
        const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EBP, and the GIS User Community'
        });

        const baseMaps = {
            "OpenStreetMap": L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'),
            "Satélite": satellite
        };

        L.control.layers(baseMaps).addTo(this.map);
    }

    // --- Métodos de Transformação Geodésica no Frontend ---
    async transformCoordinate() {
        const lat = parseFloat(document.getElementById('trans-lat').value);
        const lon = parseFloat(document.getElementById('trans-lon').value);

        if (isNaN(lat) || isNaN(lon)) {
            this.showToast('Insira coordenadas válidas', 'warning');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/geodesy/transform`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lat, lon })
            });
            const data = await response.json();
            if (data.success) {
                document.getElementById('trans-result').innerHTML = `
                    <div class="alert alert-success mt-2">
                        <strong>SIRGAS 2000:</strong><br>
                        Lat: ${data.result.lat.toFixed(8)}<br>
                        Lon: ${data.result.lon.toFixed(8)}
                    </div>
                `;
            }
        } catch (error) {
            this.showToast('Erro na transformação', 'error');
        }
    }

    async calculateProjectVolume() {
        const projectId = document.getElementById('sigef-project-select').value;
        if (!projectId) {
            this.showToast('Selecione um projeto no seletor abaixo', 'warning');
            return;
        }

        try {
            this.showToast('Buscando pontos do projeto...', 'info');
            const projectResp = await fetch(`${this.apiBase}/projects/${projectId}`);
            const projectData = await projectResp.json();

            if (!projectData.points || projectData.points.length < 3) {
                this.showToast('Projeto precisa de pelo menos 3 pontos com cota', 'warning');
                return;
            }

            const points = projectData.points.map(p => ({
                x: p.east,
                y: p.north,
                z: p.elevation || 0
            }));

            this.showToast('Calculando volume...', 'info');
            const response = await fetch(`${this.apiBase}/altimetry/volume`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ points, referenceZ: 0 }) // Referência no zero por padrão
            });
            const data = await response.json();
            if (data.success) {
                this.showToast(`Corte: ${data.volume.cut.toFixed(2)} m³ | Aterro: ${data.volume.fill.toFixed(2)} m³`, 'success');
            }
        } catch (error) {
            this.showToast('Erro no cálculo de volume', 'error');
        }
    }

    loadReportsPage() {
        console.log('Carregando página de relatórios...');
    }

    async loadToolsPage() {
        console.log('Carregando página de ferramentas...');
        await this.loadSymbolCategories();
        await this.loadTemplates();
        this.loadProjectsForSIGEF();

        // Add event listener for template type change
        const typeSelect = document.getElementById('document-type-select');
        if (typeSelect && !typeSelect.dataset.listener) {
            typeSelect.addEventListener('change', () => this.loadTemplates());
            typeSelect.dataset.listener = "true";
        }
    }

    async loadSymbolCategories() {
        try {
            // Se estiver na página CAD, carregar símbolos para a barra lateral
            if (this.currentPage === 'cad') {
                this.loadSymbolsForCAD();
            }

            const response = await fetch(`${this.apiBase}/symbols/categories`);
            const data = await response.json();

            const list = document.getElementById('symbol-categories-list');
            if (!list) return;
            list.innerHTML = '';

            if (data.success && data.categories) {
                data.categories.forEach(cat => {
                    const item = document.createElement('a');
                    item.className = 'list-group-item list-group-item-action d-flex justify-content-between align-items-center';
                    item.href = '#';
                    item.innerHTML = `
                        <span><i class="bi bi-tag"></i> ${cat.name}</span>
                        <span class="badge bg-secondary rounded-pill">${cat.symbols.length}</span>
                    `;
                    item.onclick = (e) => {
                        e.preventDefault();
                        this.showToast(`Carregando ${cat.symbols.length} símbolos da categoria ${cat.name}...`);
                    };
                    list.appendChild(item);
                });
            }
        } catch (error) {
            console.error('Erro ao carregar categorias de símbolos:', error);
        }
    }

    openPolygonalCalc() {
        const modal = new bootstrap.Modal(document.getElementById('polygonalCalcModal'));
        modal.show();

        // Inicializar com algumas estações de exemplo se estiver vazio
        const tbody = document.getElementById('poly-stations-body');
        if (tbody.children.length === 0) {
            this.polyStations = [
                { nome: 'E-01', anguloHz: '90° 00\' 00"', dist: 100 },
                { nome: 'E-02', anguloHz: '90° 00\' 00"', dist: 100 },
                { nome: 'E-03', anguloHz: '90° 00\' 00"', dist: 100 },
                { nome: 'M-01', anguloHz: '90° 00\' 00"', dist: 100 }
            ];
            this.renderPolyStations();
        }
    }

    addPolyStation() {
        if (!this.polyStations) this.polyStations = [];
        this.polyStations.push({ nome: `E-${this.polyStations.length + 1}`, anguloHz: '00° 00\' 00"', dist: 0 });
        this.renderPolyStations();
    }

    removePolyStation(index) {
        this.polyStations.splice(index, 1);
        this.renderPolyStations();
    }

    renderPolyStations() {
        const tbody = document.getElementById('poly-stations-body');
        if (!tbody) return;
        tbody.innerHTML = this.polyStations.map((s, i) => `
            <tr>
                <td><input type="text" class="form-control form-control-sm" value="${s.nome}" onchange="app.polyStations[${i}].nome = this.value"></td>
                <td><input type="text" class="form-control form-control-sm" value="${s.anguloHz}" onchange="app.polyStations[${i}].anguloHz = this.value"></td>
                <td><input type="number" class="form-control form-control-sm" value="${s.dist}" onchange="app.polyStations[${i}].dist = parseFloat(this.value)"></td>
                <td><button class="btn btn-outline-danger btn-sm" onclick="app.removePolyStation(${i})"><i class="bi bi-trash"></i></button></td>
            </tr>
        `).join('');
    }

    async processPolygonal() {
        try {
            const config = {
                tipo: document.getElementById('calc-type').value,
                metodoAjuste: document.getElementById('calc-method').value,
                pontoInicial: {
                    nome: 'START',
                    x: parseFloat(document.getElementById('start-x').value),
                    y: parseFloat(document.getElementById('start-y').value)
                },
                azInicialConhecido: this.parseGMS(document.getElementById('start-az').value),
                estacoes: this.polyStations.map(s => ({
                    nome: s.nome,
                    anguloHz: this.parseGMS(s.anguloHz),
                    distHorizontal: s.dist
                }))
            };

            this.showToast('Processando cálculo...', 'info');
            const response = await fetch(`${this.apiBase}/calculate/polygonal`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            const result = await response.json();
            this.lastPolyResult = result;

            const resultArea = document.getElementById('poly-result-area');
            if (result.erro) {
                resultArea.innerHTML = `<span class="text-danger">ERRO: ${result.erro}</span>`;
            } else {
                // Formatar um resumo bonito no resultArea
                let report = `POLIGONAL ${config.tipo.toUpperCase()} - ${result.resumo.aprovadoGeral ? '✅ APROVADA' : '❌ REPROVADA'}\n`;
                report += `Erro Angular: ${result.angular.erroStr} | Erro Linear: ${result.linear.erroLinearStr}\n`;
                report += `Precisão: ${result.linear.precisaoStr}\n`;
                report += `--------------------------------------------------\n`;
                report += `COORDENADAS AJUSTADAS:\n`;
                result.coordenadas.forEach(c => {
                    report += `${c.nome.padEnd(10)} | E: ${c.x.toFixed(4).padStart(12)} | N: ${c.y.toFixed(4).padStart(12)}\n`;
                });
                resultArea.innerText = report;
            }
        } catch (error) {
            console.error('Erro no processamento:', error);
            this.showToast('Erro ao processar cálculo', 'error');
        }
    }

    parseGMS(gmsStr) {
        if (!gmsStr) return 0;
        const parts = gmsStr.match(/(\d+)°?\s*(\d*)'?\s*(\d*\.?\d*)"?/);
        if (!parts) return parseFloat(gmsStr) || 0;

        const g = parseFloat(parts[1]) || 0;
        const m = parseFloat(parts[2]) || 0;
        const s = parseFloat(parts[3]) || 0;

        return g + (m / 60) + (s / 3600);
    }

    async loadProjectsForSIGEF() {
        const select = document.getElementById('sigef-project-select');
        if (!select) return;

        try {
            const response = await fetch(`${this.apiBase}/projects`);
            const data = await response.json();

            select.innerHTML = '<option value="">Selecione...</option>';
            if (data.success && data.projects) {
                data.projects.forEach(p => {
                    const opt = document.createElement('option');
                    opt.value = p.id;
                    opt.textContent = p.name;
                    select.appendChild(opt);
                });
            }
        } catch (error) {
            console.error('Erro ao carregar projetos para SIGEF:', error);
        }
    }

    async validateSIGEF() {
        const projectId = document.getElementById('sigef-project-select').value;
        if (!projectId) {
            this.showToast('Selecione um projeto', 'warning');
            return;
        }

        try {
            this.showToast('Validando dados...', 'info');
            const response = await fetch(`${this.apiBase}/validate/sigef/${projectId}`);
            const result = await response.json();

            this.displaySIGEFResults(result);
        } catch (error) {
            console.error('Erro na validação SIGEF:', error);
            this.showToast('Erro ao validar projeto', 'error');
        }
    }

    displaySIGEFResults(result) {
        const body = document.getElementById('sigef-results-body');
        if (!body) return;

        let html = `<h6>Projeto: ${result.projectName}</h6>`;
        html += `<p>Total de Pontos: ${result.totalPoints} | Válidos: <span class="text-success">${result.validPoints}</span> | Inválidos: <span class="text-danger">${result.invalidPoints}</span></p>`;
        html += `<div class="alert ${result.overallValid ? 'alert-success' : 'alert-warning'}">`;
        html += result.overallValid ? '✅ Projeto atende aos requisitos básicos do SIGEF.' : '⚠️ Foram encontrados problemas que podem impedir a certificação.';
        html += '</div>';

        html += '<div class="list-group overflow-auto" style="max-height: 400px;">';
        result.pointReports.forEach(p => {
            html += `
                <div class="list-group-item">
                    <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1">${p.name || 'Vértice sem nome'}</h6>
                        <span class="badge ${p.valid ? 'bg-success' : 'bg-danger'}">${p.valid ? 'Válido' : 'Erro'}</span>
                    </div>
                    ${p.errors.map(e => `<p class="mb-0 text-danger small">• ${e}</p>`).join('')}
                    ${p.warnings.map(w => `<p class="mb-0 text-warning small">• ${w}</p>`).join('')}
                </div>
            `;
        });
        html += '</div>';

        body.innerHTML = html;
        const modal = new bootstrap.Modal(document.getElementById('sigefResultsModal'));
        modal.show();
    }

    exportPolyReport() {
        if (!this.lastPolyResult) {
            this.showToast('Realize um cálculo primeiro', 'warning');
            return;
        }

        // Simular download de arquivo texto
        const blob = new Blob([JSON.stringify(this.lastPolyResult, null, 2)], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'relatorio_poligonal.txt';
        a.click();
    }

    async loadTemplates() {
        const typeSelect = document.getElementById('document-type-select');
        if (!typeSelect) return;
        const type = typeSelect.value;

        try {
            const response = await fetch(`${this.apiBase}/templates/${type}`);
            const data = await response.json();

            const list = document.getElementById('template-list');
            if (!list) return;
            list.innerHTML = '';

            if (data.success && data.templates) {
                data.templates.forEach(tpl => {
                    const item = document.createElement('a');
                    item.className = 'list-group-item list-group-item-action';
                    item.href = '#';
                    item.innerHTML = `
                        <div class="d-flex w-100 justify-content-between">
                            <h6 class="mb-1">${tpl.name}</h6>
                        </div>
                        <small class="text-muted">${tpl.description}</small>
                    `;
                    item.onclick = (e) => {
                        e.preventDefault();
                        this.showToast('Template selecionado: ' + tpl.name);
                    };
                    list.appendChild(item);
                });
            }
        } catch (error) {
            console.error('Erro ao carregar templates:', error);
        }
    }

    handleFileSelection(file) {
        if (!file) return;

        const fileType = this.detectFileType(file.name);
        const dataTypeSelect = document.getElementById('data-type');
        
        if (fileType && dataTypeSelect) {
            dataTypeSelect.value = fileType;
        }

        const fileInfo = document.getElementById('file-info');
        if (fileInfo) {
            fileInfo.innerHTML = `
                <div class="alert alert-info">
                    <strong>Arquivo selecionado:</strong> ${file.name}<br>
                    <strong>Tamanho:</strong> ${(file.size / 1024 / 1024).toFixed(2)} MB<br>
                    <strong>Tipo detectado:</strong> ${fileType || 'Desconhecido'}
                </div>
            `;
        }
    }

    detectFileType(filename) {
        const ext = filename.toLowerCase().split('.').pop();
        
        const typeMap = {
            'txt': 'sigmas',
            'csv': 'csv',
            'xlsx': 'excel',
            'xls': 'excel',
            'dxf': 'cad',
            'dwg': 'cad',
            'shp': 'gis',
            'kml': 'gis',
            'geojson': 'gis'
        };
        
        return typeMap[ext] || null;
    }

    async handleFileUpload() {
        const fileInput = document.getElementById('file-input');
        const projectId = document.getElementById('upload-project').value;
        const dataType = document.getElementById('data-type').value;
        
        if (!fileInput.files[0]) {
            this.showToast('Selecione um arquivo', 'warning');
            return;
        }

        if (!projectId) {
            this.showToast('Selecione um projeto', 'warning');
            return;
        }

        const formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('projectId', projectId);
        formData.append('dataType', dataType);

        try {
            this.showToast('Enviando arquivo...', 'info');
            
            const response = await fetch(`${this.apiBase}/upload`, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            
            if (result.success) {
                this.showToast('Arquivo enviado com sucesso', 'success');
                fileInput.value = '';
                document.getElementById('file-info').innerHTML = '';
            } else {
                this.showToast(result.error || 'Erro ao enviar arquivo', 'error');
            }
        } catch (error) {
            console.error('Erro ao enviar arquivo:', error);
            this.showToast('Erro ao enviar arquivo', 'error');
        }
    }

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toastId = 'toast-' + Date.now();
        const toastHtml = `
            <div id="${toastId}" class="toast align-items-center text-white bg-${type} border-0" role="alert">
                <div class="d-flex">
                    <div class="toast-body">
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                </div>
            </div>
        `;

        toastContainer.insertAdjacentHTML('beforeend', toastHtml);
        
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement);
        toast.show();

        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }
}

// Inicializar a aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM carregado, inicializando app...');
    window.app = new MetricaTopoApp();
    
    // Verificar se os métodos estão disponíveis
    setTimeout(() => {
        console.log('Verificando métodos disponíveis:');
        const methods = ['editProject', 'generateProjectReport', 'createProject', 'deleteProject'];
        methods.forEach(method => {
            if (typeof window.app[method] === 'function') {
                console.log(`✅ ${method} disponível`);
            } else {
                console.log(`❌ ${method} NÃO disponível`);
            }
        });
    }, 1000);
});

// Exportar para debug
window.MetricaTopoApp = MetricaTopoApp;
