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
        const projectsList = document.getElementById('projects-list');
        if (!projectsList) return;

        if (projects.length === 0) {
            projectsList.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-folder-x display-1 text-muted"></i>
                    <h4 class="mt-3">Nenhum projeto encontrado</h4>
                    <p class="text-muted">Crie seu primeiro projeto para começar</p>
                </div>
            `;
            return;
        }

        projectsList.innerHTML = projects.map(project => `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <h6 class="mb-0">${project.name}</h6>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-warning" onclick="app.editProject(${project.id})" title="Editar">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-success" onclick="app.generateProjectReport(${project.id})" title="Relatório">
                                <i class="bi bi-file-text"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="app.deleteProject(${project.id})" title="Excluir">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                    <div class="card-body">
                        <p class="card-text">${project.description || 'Sem descrição'}</p>
                        <small class="text-muted">
                            <i class="bi bi-calendar"></i> ${new Date(project.created_at).toLocaleDateString('pt-BR')}
                        </small>
                    </div>
                    <div class="card-footer">
                        <small class="text-muted">
                            <i class="bi bi-geo-alt"></i> ${project.stats?.points || 0} pontos
                            <span class="ms-2"><i class="bi bi-image"></i> ${project.stats?.drawings || 0} desenhos</span>
                        </small>
                    </div>
                </div>
            </div>
        `).join('');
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
    }

    loadGISPage() {
        console.log('Carregando página GIS...');
    }

    loadReportsPage() {
        console.log('Carregando página de relatórios...');
    }

    async loadToolsPage() {
        console.log('Carregando página de ferramentas...');
        await this.loadSymbolCategories();
        await this.loadTemplates();

        // Add event listener for template type change
        const typeSelect = document.getElementById('document-type-select');
        if (typeSelect && !typeSelect.dataset.listener) {
            typeSelect.addEventListener('change', () => this.loadTemplates());
            typeSelect.dataset.listener = "true";
        }
    }

    async loadSymbolCategories() {
        try {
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
