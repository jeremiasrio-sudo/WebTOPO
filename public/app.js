/**
 * JavaScript para o Sistema Métrica TOPO
 * Interface web completa para o sistema topográfico
 */

class MetricaTopoApp {
    constructor() {
        this.apiBase = window.location.origin + '/api';
        this.currentPage = 'dashboard';
        this.projects = [];
        this.currentProject = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkSystemStatus();
        this.loadDashboard();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.getAttribute('data-page');
                this.showPage(page);
            });
        });

        // Forms
        document.getElementById('upload-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFileUpload();
        });

        document.getElementById('create-project-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createProject();
        });

        document.getElementById('report-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.generateReport();
        });

        // File input change
        document.getElementById('file-input').addEventListener('change', (e) => {
            this.handleFileSelection(e.target.files[0]);
        });
    }

    async checkSystemStatus() {
        try {
            const response = await fetch(`${this.apiBase}/status`);
            const status = await response.json();
            
            this.updateSystemStatus(status);
            return status;
        } catch (error) {
            console.error('Erro ao verificar status do sistema:', error);
            this.showToast('Erro ao conectar com o servidor', 'error');
            this.updateSystemStatus({ status: 'offline' });
        }
    }

    updateSystemStatus(status) {
        const statusElement = document.getElementById('system-status');
        const statusIndicator = statusElement.previousElementSibling;
        
        if (status.status === 'online') {
            statusElement.textContent = 'Online';
            statusIndicator.className = 'bi bi-circle-fill text-success';
        } else {
            statusElement.textContent = 'Offline';
            statusIndicator.className = 'bi bi-circle-fill text-danger';
        }

        // Update dashboard stats
        if (status.database) {
            document.getElementById('projects-count').textContent = status.database.projects || 0;
            document.getElementById('points-count').textContent = status.database.points || 0;
            document.getElementById('drawings-count').textContent = status.database.drawings || 0;
            document.getElementById('measurements-count').textContent = status.database.measurements || 0;
        }
    }

    showPage(pageName) {
        // Hide all pages
        document.querySelectorAll('.page-content').forEach(page => {
            page.style.display = 'none';
        });

        // Show selected page
        const selectedPage = document.getElementById(`${pageName}-page`);
        if (selectedPage) {
            selectedPage.style.display = 'block';
            selectedPage.classList.add('fade-in');
        }

        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-page="${pageName}"]`).classList.add('active');

        this.currentPage = pageName;

        // Load page-specific data
        this.loadPageData(pageName);
    }

    async loadPageData(pageName) {
        switch (pageName) {
            case 'dashboard':
                await this.loadDashboard();
                break;
            case 'projects':
                await this.loadProjects();
                break;
            case 'upload':
                await this.loadProjectsSelect();
                break;
            case 'reports':
                await this.loadReportsPage();
                break;
        }
    }

    async loadDashboard() {
        try {
            const response = await fetch(`${this.apiBase}/projects`);
            const projects = await response.json();
            
            // Sort by updated_at and get recent projects
            const recentProjects = projects
                .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
                .slice(0, 5);

            this.updateRecentProjectsTable(recentProjects);
        } catch (error) {
            console.error('Erro ao carregar dashboard:', error);
        }
    }

    updateRecentProjectsTable(projects) {
        const tbody = document.getElementById('recent-projects');
        
        if (projects.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-muted">
                        Nenhum projeto encontrado
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = projects.map(project => `
            <tr>
                <td>${project.name}</td>
                <td><span class="badge bg-primary">${project.stats?.points || 0}</span></td>
                <td><span class="badge bg-warning">${project.stats?.drawings || 0}</span></td>
                <td>${new Date(project.updated_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="app.viewProject(${project.id})">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" onclick="app.exportProject(${project.id})">
                        <i class="bi bi-download"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    async loadProjects() {
        try {
            const response = await fetch(`${this.apiBase}/projects`);
            this.projects = await response.json();
            this.updateProjectsTable(this.projects);
        } catch (error) {
            console.error('Erro ao carregar projetos:', error);
            this.showToast('Erro ao carregar projetos', 'error');
        }
    }

    updateProjectsTable(projects) {
        const tbody = document.getElementById('projects-table');
        
        if (projects.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted">
                        Nenhum projeto encontrado
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = projects.map(project => `
            <tr>
                <td>${project.id}</td>
                <td>
                    <strong>${project.name}</strong>
                    ${project.description ? `<br><small class="text-muted">${project.description}</small>` : ''}
                </td>
                <td><span class="badge bg-primary">${project.stats?.points || 0}</span></td>
                <td><span class="badge bg-warning">${project.stats?.drawings || 0}</span></td>
                <td>${new Date(project.created_at).toLocaleDateString()}</td>
                <td>${new Date(project.updated_at).toLocaleDateString()}</td>
                <td>
                    <div class="btn-group" role="group">
                        <button class="btn btn-sm btn-outline-primary" onclick="app.viewProject(${project.id})" title="Visualizar">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-warning" onclick="app.editProject(${project.id})" title="Editar">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-success" onclick="app.generateProjectReport(${project.id})" title="Relatório">
                            <i class="bi bi-file-earmark-text"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-info" onclick="app.exportProject(${project.id})" title="Exportar">
                            <i class="bi bi-download"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="app.deleteProject(${project.id})" title="Excluir">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    async loadProjectsSelect() {
        try {
            const response = await fetch(`${this.apiBase}/projects`);
            const projects = await response.json();
            
            const select = document.getElementById('project-select');
            select.innerHTML = '<option value="">Selecione um projeto...</option>';
            
            projects.forEach(project => {
                const option = document.createElement('option');
                option.value = project.id;
                option.textContent = project.name;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Erro ao carregar projetos:', error);
        }
    }

    async loadReportsPage() {
        try {
            const response = await fetch(`${this.apiBase}/projects`);
            const projects = await response.json();
            
            const select = document.getElementById('report-project');
            select.innerHTML = '<option value="">Selecione um projeto...</option>';
            
            projects.forEach(project => {
                const option = document.createElement('option');
                option.value = project.id;
                option.textContent = project.name;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Erro ao carregar página de relatórios:', error);
        }
    }

    // Project Management
    showCreateProjectModal() {
        const modal = new bootstrap.Modal(document.getElementById('createProjectModal'));
        modal.show();
    }

    async createProject() {
        const name = document.getElementById('project-name').value.trim();
        const description = document.getElementById('project-description').value.trim();
        
        if (!name) {
            this.showToast('Nome do projeto é obrigatório', 'warning');
            return;
        }

        try {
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
                
                // Clear form
                document.getElementById('create-project-form').reset();
                
                // Reload projects if on projects page
                if (this.currentPage === 'projects') {
                    await this.loadProjects();
                }
            } else {
                this.showToast(result.error || 'Erro ao criar projeto', 'error');
            }
        } catch (error) {
            console.error('Erro ao criar projeto:', error);
            this.showToast('Erro ao criar projeto', 'error');
        }
    }

    async viewProject(projectId) {
        try {
            const response = await fetch(`${this.apiBase}/projects/${projectId}`);
            const projectData = await response.json();
            
            this.currentProject = projectData;
            this.showProjectDetails(projectData);
        } catch (error) {
            console.error('Erro ao carregar projeto:', error);
            this.showToast('Erro ao carregar projeto', 'error');
        }
    }

    showProjectDetails(projectData) {
        // Create a modal or navigate to project details page
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Detalhes do Projeto: ${projectData.project.name}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6>Informações Gerais</h6>
                                <p><strong>Nome:</strong> ${projectData.project.name}</p>
                                <p><strong>Descrição:</strong> ${projectData.project.description || 'N/A'}</p>
                                <p><strong>Criado:</strong> ${new Date(projectData.project.created_at).toLocaleString()}</p>
                                <p><strong>Atualizado:</strong> ${new Date(projectData.project.updated_at).toLocaleString()}</p>
                            </div>
                            <div class="col-md-6">
                                <h6>Estatísticas</h6>
                                <p><strong>Pontos:</strong> ${projectData.points.length}</p>
                                <p><strong>Desenhos:</strong> ${projectData.drawings.length}</p>
                                <p><strong>Medições:</strong> ${projectData.measurements.length}</p>
                            </div>
                        </div>
                        
                        ${projectData.points.length > 0 ? `
                            <h6 class="mt-3">Pontos (primeiros 10)</h6>
                            <div class="table-responsive">
                                <table class="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>Nome</th>
                                            <th>Norte</th>
                                            <th>Leste</th>
                                            <th>Cota</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${projectData.points.slice(0, 10).map(point => `
                                            <tr>
                                                <td>${point.name}</td>
                                                <td>${point.north?.toFixed(3) || '-'}</td>
                                                <td>${point.east?.toFixed(3) || '-'}</td>
                                                <td>${point.elevation?.toFixed(3) || '-'}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        ` : ''}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Fechar</button>
                        <button type="button" class="btn btn-primary" onclick="app.exportProject(${projectData.project.id})">
                            <i class="bi bi-download"></i> Exportar
                        </button>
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
                                <div class="mb-3">
                                    <label for="edit-project-municipio" class="form-label">Município</label>
                                    <input type="text" class="form-control" id="edit-project-municipio" value="${project.municipio || ''}">
                                </div>
                                <div class="mb-3">
                                    <label for="edit-project-estado" class="form-label">Estado</label>
                                    <input type="text" class="form-control" id="edit-project-estado" value="${project.estado || ''}" maxlength="2">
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
            const municipio = document.getElementById('edit-project-municipio').value.trim();
            const estado = document.getElementById('edit-project-estado').value.trim();
            
            if (!name) {
                this.showToast('Nome do projeto é obrigatório', 'warning');
                return;
            }

            const response = await fetch(`${this.apiBase}/projects/${projectId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, description, municipio, estado })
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

    // File Upload
    handleFileSelection(file) {
        if (!file) return;

        const fileType = this.detectFileType(file.name);
        const dataTypeSelect = document.getElementById('data-type');
        
        if (fileType) {
            dataTypeSelect.value = fileType;
        }
    }

    detectFileType(filename) {
        const ext = filename.toLowerCase().split('.').pop();
        
        const fileTypes = {
            'xlsx': 'field-data',
            'xls': 'field-data',
            'csv': 'field-data',
            'txt': 'field-data',
            'dxf': 'cad',
            'dwg': 'cad',
            'shp': 'gis',
            'dbf': 'gis',
            'geojson': 'gis',
            'kml': 'gis'
        };
        
        return fileTypes[ext] || 'auto';
    }

    async handleFileUpload() {
        const fileInput = document.getElementById('file-input');
        const projectId = document.getElementById('project-select').value;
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

        // Show progress
        const progressDiv = document.getElementById('upload-progress');
        const progressBar = progressDiv.querySelector('.progress-bar');
        const statusDiv = document.getElementById('upload-status');
        
        progressDiv.style.display = 'block';
        progressBar.style.width = '10%';
        statusDiv.textContent = 'Enviando arquivo...';

        try {
            const xhr = new XMLHttpRequest();
            
            xhr.upload.addEventListener('progress', (e) => {
                if (e.lengthComputable) {
                    const percentComplete = (e.loaded / e.total) * 100;
                    progressBar.style.width = percentComplete + '%';
                    statusDiv.textContent = `Enviando... ${Math.round(percentComplete)}%`;
                }
            });

            xhr.addEventListener('load', () => {
                if (xhr.status === 200) {
                    const result = JSON.parse(xhr.responseText);
                    
                    if (result.success) {
                        progressBar.style.width = '100%';
                        statusDiv.textContent = 'Arquivo enviado e processado com sucesso!';
                        this.showToast('Arquivo processado com sucesso', 'success');
                        
                        // Clear form
                        document.getElementById('upload-form').reset();
                        
                        // Hide progress after delay
                        setTimeout(() => {
                            progressDiv.style.display = 'none';
                        }, 3000);
                    } else {
                        statusDiv.textContent = 'Erro: ' + (result.error || 'Erro desconhecido');
                        this.showToast(result.error || 'Erro ao processar arquivo', 'error');
                    }
                } else {
                    statusDiv.textContent = 'Erro no servidor';
                    this.showToast('Erro no servidor', 'error');
                }
            });

            xhr.addEventListener('error', () => {
                statusDiv.textContent = 'Erro de conexão';
                this.showToast('Erro de conexão', 'error');
            });

            xhr.open('POST', `${this.apiBase}/upload`);
            xhr.send(formData);
            
        } catch (error) {
            console.error('Erro no upload:', error);
            statusDiv.textContent = 'Erro: ' + error.message;
            this.showToast('Erro no upload', 'error');
        }
    }

    // Reports
    async generateReport() {
        const projectId = document.getElementById('report-project').value;
        const format = document.getElementById('report-format').value;
        
        if (!projectId) {
            this.showToast('Selecione um projeto', 'warning');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/reports/${projectId}`);
            const report = await response.json();
            
            if (report.success) {
                this.displayReport(report.report, format);
            } else {
                this.showToast('Erro ao gerar relatório', 'error');
            }
        } catch (error) {
            console.error('Erro ao gerar relatório:', error);
            this.showToast('Erro ao gerar relatório', 'error');
        }
    }

    displayReport(report, format) {
        // Create modal to display report
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog modal-xl">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Relatório do Projeto</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        ${this.formatReportContent(report, format)}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Fechar</button>
                        <button type="button" class="btn btn-primary" onclick="app.downloadReport(${format})">
                            <i class="bi bi-download"></i> Download
                        </button>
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
    }

    formatReportContent(report, format) {
        switch (format) {
            case 'json':
                return `<pre><code>${JSON.stringify(report, null, 2)}</code></pre>`;
            case 'html':
                return report; // Assuming report is already HTML
            default:
                return `<pre>${JSON.stringify(report, null, 2)}</pre>`;
        }
    }

    async exportProject(projectId) {
        // Show export options modal
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Exportar Projeto</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>Selecione o formato de exportação:</p>
                        <div class="list-group">
                            <a href="#" class="list-group-item list-group-item-action" onclick="app.doExport(${projectId}, 'json')">
                                <i class="bi bi-file-earmark-code text-primary"></i> JSON
                            </a>
                            <a href="#" class="list-group-item list-group-item-action" onclick="app.doExport(${projectId}, 'csv')">
                                <i class="bi bi-file-earmark-spreadsheet text-success"></i> CSV
                            </a>
                            <a href="#" class="list-group-item list-group-item-action" onclick="app.doExport(${projectId}, 'xlsx')">
                                <i class="bi bi-file-earmark-excel text-success"></i> Excel
                            </a>
                            <a href="#" class="list-group-item list-group-item-action" onclick="app.doExport(${projectId}, 'pdf')">
                                <i class="bi bi-file-earmark-pdf text-danger"></i> PDF
                            </a>
                            <a href="#" class="list-group-item list-group-item-action" onclick="app.doExport(${projectId}, 'dxf')">
                                <i class="bi bi-file-earmark-code text-info"></i> DXF
                            </a>
                            <a href="#" class="list-group-item list-group-item-action" onclick="app.doExport(${projectId}, 'kml')">
                                <i class="bi bi-file-earmark-map text-warning"></i> KML
                            </a>
                        </div>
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
    }

    doExport(projectId, format) {
        window.open(`${this.apiBase}/export/${projectId}/${format}`, '_blank');
        bootstrap.Modal.getInstance(document.querySelector('.modal.show')).hide();
    }

    // Utilities
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastBody = document.getElementById('toast-body');
        const toastHeader = toast.querySelector('.toast-header strong');
        
        toastBody.textContent = message;
        
        // Update header based on type
        const icons = {
            success: 'bi-check-circle-fill text-success',
            error: 'bi-x-circle-fill text-danger',
            warning: 'bi-exclamation-triangle-fill text-warning',
            info: 'bi-info-circle-fill text-info'
        };
        
        toastHeader.innerHTML = `<i class="bi ${icons[type]} me-2"></i>Métrica TOPO`;
        
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
    }

    formatNumber(num, decimals = 3) {
        if (num === null || num === undefined) return '-';
        return parseFloat(num).toFixed(decimals);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleString('pt-BR');
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new MetricaTopoApp();
});

// Global functions for inline event handlers
window.showPage = (page) => {
    if (window.app) {
        window.app.showPage(page);
    }
};

window.checkSystemStatus = () => {
    if (window.app) {
        window.app.checkSystemStatus();
    }
};

window.showCreateProjectModal = () => {
    if (window.app) {
        window.app.showCreateProjectModal();
    }
};

window.createProject = () => {
    if (window.app) {
        window.app.createProject();
    }
};
