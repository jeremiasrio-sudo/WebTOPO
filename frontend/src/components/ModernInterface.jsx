import { useState, useCallback, useEffect } from 'react';
import { 
  Menu, X, Search, Bell, Settings, User, 
  Home, Map, FileText, Database, Download,
  Upload, Ruler, Users, Shield, ChevronDown,
  Maximize2, Grid, List, Filter, Sort, Plus,
  Save, Share2, Eye, Edit3, Trash2, Copy,
  CheckCircle, AlertCircle, Clock, TrendingUp
} from 'lucide-react';

/**
 * Interface Moderna e Intuitiva - WebTOPO 4.0
 * Design responsivo com experiência de usuário otimizada
 */
export default function ModernInterface() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(3);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedProject, setSelectedProject] = useState(null);
  const [showQuickActions, setShowQuickActions] = useState(false);

  // Módulos do sistema
  const modules = [
    { 
      id: 'dashboard', 
      name: 'Dashboard', 
      icon: Home, 
      description: 'Visão geral e métricas',
      color: '#1976d2',
      badge: null
    },
    { 
      id: 'projects', 
      name: 'Projetos', 
      icon: Map, 
      description: 'Gerenciamento de projetos',
      color: '#4caf50',
      badge: 12
    },
    { 
      id: 'cad', 
      name: 'Visualizador CAD', 
      icon: Grid, 
      description: 'Edição e visualização',
      color: '#ff9800',
      badge: null
    },
    { 
      id: 'import', 
      name: 'Importar', 
      icon: Upload, 
      description: 'Importar dados',
      color: '#9c27b0',
      badge: null
    },
    { 
      id: 'export', 
      name: 'Exportar', 
      icon: Download, 
      description: 'Exportar resultados',
      color: '#f44336',
      badge: null
    },
    { 
      id: 'measurements', 
      name: 'Medições', 
      icon: Ruler, 
      description: 'Ferramentas de medição',
      color: '#607d8b',
      badge: null
    },
    { 
      id: 'templates', 
      name: 'Templates', 
      icon: FileText, 
      description: 'Documentos legais',
      color: '#795548',
      badge: 5
    },
    { 
      id: 'validation', 
      name: 'Validação', 
      icon: Shield, 
      description: 'Verificação automática',
      color: '#e91e63',
      badge: null
    },
    { 
      id: 'collaboration', 
      name: 'Colaboração', 
      icon: Users, 
      description: 'Trabalho em equipe',
      color: '#3f51b5',
      badge: 2
    },
    { 
      id: 'database', 
      name: 'Banco de Dados', 
      icon: Database, 
      description: 'Gerenciamento de dados',
      color: '#009688',
      badge: null
    }
  ];

  // Projetos mock
  const mockProjects = [
    {
      id: 1,
      name: 'Loteamento Jardim das Flores',
      owner: 'Carlos Silva',
      status: 'active',
      progress: 75,
      area: '12.500 m²',
      points: 156,
      lastModified: new Date(Date.now() - 2 * 60 * 60 * 1000),
      collaborators: 3,
      priority: 'high',
      tags: ['urbano', 'residencial', 'em_andamento']
    },
    {
      id: 2,
      name: 'Regularização Fazenda Boa Vista',
      owner: 'Maria Santos',
      status: 'review',
      progress: 90,
      area: '85.750 m²',
      points: 423,
      lastModified: new Date(Date.now() - 4 * 60 * 60 * 1000),
      collaborators: 5,
      priority: 'medium',
      tags: ['rural', 'regularizacao', 'analise']
    },
    {
      id: 3,
      name: 'Levantamento Urbano Centro',
      owner: 'João Oliveira',
      status: 'completed',
      progress: 100,
      area: '3.200 m²',
      points: 89,
      lastModified: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      collaborators: 2,
      priority: 'low',
      tags: ['urbano', 'concluido', 'asbuilt']
    }
  ];

  // Ações rápidas
  const quickActions = [
    { icon: Plus, label: 'Novo Projeto', action: 'new_project', color: '#4caf50' },
    { icon: Upload, label: 'Importar Dados', action: 'import_data', color: '#2196f3' },
    { icon: FileText, label: 'Gerar Memorial', action: 'generate_memorial', color: '#ff9800' },
    { icon: Share2, label: 'Compartilhar', action: 'share_project', color: '#9c27b0' },
    { icon: Download, label: 'Exportar DXF', action: 'export_dxf', color: '#f44336' },
    { icon: Users, label: 'Convidar', action: 'invite_user', color: '#607d8b' }
  ];

  // Notificações mock
  const mockNotifications = [
    { id: 1, type: 'success', message: 'Projeto "Jardim das Flores" validado com sucesso', time: '5 min' },
    { id: 2, type: 'warning', message: 'Maria Santos solicitou acesso ao projeto', time: '1 h' },
    { id: 3, type: 'info', message: 'Novo template de memorial disponível', time: '2 h' }
  ];

  // Filtra projetos baseado na busca
  const filteredProjects = mockProjects.filter(project => 
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Formata timestamp
  const formatTimeAgo = (date) => {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours} h`;
    return `${days} dias`;
  };

  // Renderiza módulo ativo
  const renderActiveModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule />;
      case 'projects':
        return <ProjectsModule projects={filteredProjects} viewMode={viewMode} />;
      case 'cad':
        return <CADModule />;
      default:
        return <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          <h3>Módulo em desenvolvimento</h3>
          <p>Esta funcionalidade estará disponível em breve.</p>
        </div>;
    }
  };

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      background: '#f5f7fa',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      
      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? '280px' : '70px',
        background: 'linear-gradient(180deg, #1a237e 0%, #283593 100%)',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s ease',
        boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
        zIndex: 1000
      }}>
        {/* Header */}
        <div style={{ 
          padding: sidebarOpen ? '20px' : '15px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px'
            }}>
              🛠️
            </div>
            {sidebarOpen && (
              <div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>WebTOPO</h2>
                <p style={{ margin: 0, fontSize: '12px', opacity: 0.8 }}>Suite Profissional</p>
              </div>
            )}
          </div>
          
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '6px'
            }}
          >
            <Menu size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div style={{ flex: 1, padding: sidebarOpen ? '20px 0' : '10px 0' }}>
          {modules.map(module => {
            const Icon = module.icon;
            const isActive = activeModule === module.id;
            
            return (
              <button
                key={module.id}
                onClick={() => setActiveModule(module.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: sidebarOpen ? '12px' : '0',
                  padding: sidebarOpen ? '12px 20px' : '12px',
                  background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  justifyContent: sidebarOpen ? 'flex-start' : 'center'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.target.style.background = 'rgba(255,255,255,0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.target.style.background = 'transparent';
                  }
                }}
              >
                <div style={{ 
                  width: '24px', 
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isActive ? module.color : 'transparent',
                  borderRadius: '6px',
                  fontSize: '12px'
                }}>
                  <Icon size={16} color={isActive ? 'white' : module.color} />
                </div>
                
                {sidebarOpen && (
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontSize: '14px', fontWeight: '500' }}>{module.name}</div>
                    <div style={{ fontSize: '11px', opacity: 0.7 }}>{module.description}</div>
                  </div>
                )}
                
                {module.badge > 0 && sidebarOpen && (
                  <div style={{
                    background: '#f44336',
                    color: 'white',
                    borderRadius: '10px',
                    padding: '2px 8px',
                    fontSize: '10px',
                    fontWeight: 'bold'
                  }}>
                    {module.badge}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* User Section */}
        <div style={{ 
          padding: '20px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            background: '#4caf50',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            JD
          </div>
          
          {sidebarOpen && (
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '500' }}>João Developer</div>
              <div style={{ fontSize: '12px', opacity: 0.7 }}>joao@webtopo.app</div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Top Bar */}
        <div style={{
          height: '70px',
          background: 'white',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
          {/* Left Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Search */}
            <div style={{ 
              position: 'relative',
              width: '300px'
            }}>
              <Search 
                size={18} 
                style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: '#999'
                }} 
              />
              <input
                type="text"
                placeholder="Buscar projetos, pontos, documentos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>

            {/* View Mode Toggle */}
            {activeModule === 'projects' && (
              <div style={{ 
                display: 'flex', 
                background: '#f5f5f5', 
                borderRadius: '6px',
                padding: '2px'
              }}>
                <button
                  onClick={() => setViewMode('grid')}
                  style={{
                    padding: '6px 10px',
                    background: viewMode === 'grid' ? 'white' : 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px'
                  }}
                >
                  <Grid size={14} />
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  style={{
                    padding: '6px 10px',
                    background: viewMode === 'list' ? 'white' : 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px'
                  }}
                >
                  <List size={14} />
                  Lista
                </button>
              </div>
            )}
          </div>

          {/* Right Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Quick Actions */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowQuickActions(!showQuickActions)}
                style={{
                  padding: '8px 16px',
                  background: '#1976d2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Plus size={16} />
                Ações Rápidas
                <ChevronDown size={14} />
              </button>

              {/* Quick Actions Dropdown */}
              {showQuickActions && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: '0',
                  marginTop: '8px',
                  background: 'white',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  minWidth: '200px',
                  zIndex: 1000
                }}>
                  {quickActions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.action}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          background: 'transparent',
                          border: 'none',
                          borderBottom: index < quickActions.length - 1 ? '1px solid #f0f0f0' : 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          fontSize: '13px',
                          textAlign: 'left'
                        }}
                        onMouseEnter={(e) => e.target.style.background = '#f8f9fa'}
                        onMouseLeave={(e) => e.target.style.background = 'transparent'}
                      >
                        <div style={{
                          width: '32px',
                          height: '32px',
                          background: action.color + '20',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Icon size={16} color={action.color} />
                        </div>
                        <span>{action.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
              <button
                style={{
                  width: '40px',
                  height: '40px',
                  background: '#f5f5f5',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                <Bell size={18} />
                {notifications > 0 && (
                  <div style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    width: '18px',
                    height: '18px',
                    background: '#f44336',
                    color: 'white',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    fontWeight: 'bold'
                  }}>
                    {notifications}
                  </div>
                )}
              </button>
            </div>

            {/* Settings */}
            <button
              style={{
                width: '40px',
                height: '40px',
                background: '#f5f5f5',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* Module Content */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          {renderActiveModule()}
        </div>
      </div>
    </div>
  );
}

// Componentes dos módulos
function DashboardModule() {
  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ margin: '0 0 24px 0', fontSize: '28px', color: '#333' }}>Dashboard</h1>
      
      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '20px',
        marginBottom: '32px'
      }}>
        {[
          { title: 'Projetos Ativos', value: '12', change: '+2', color: '#4caf50' },
          { title: 'Pontos Mapeados', value: '1,247', change: '+156', color: '#2196f3' },
          { title: 'Documentos Gerados', value: '48', change: '+8', color: '#ff9800' },
          { title: 'Colaboradores', value: '23', change: '+5', color: '#9c27b0' }
        ].map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            padding: '24px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            borderLeft: `4px solid ${stat.color}`
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666' }}>{stat.title}</h3>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>
              {stat.value}
            </div>
            <div style={{ fontSize: '12px', color: stat.color }}>
              <TrendingUp size={12} style={{ marginRight: '4px' }} />
              {stat.change} este mês
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div style={{ 
        background: 'white', 
        padding: '24px', 
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
      }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Atividade Recente</h2>
        {/* Activity list would go here */}
      </div>
    </div>
  );
}

function ProjectsModule({ projects, viewMode }) {
  return (
    <div style={{ padding: '24px' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <h1 style={{ margin: 0, fontSize: '28px', color: '#333' }}>Projetos</h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{
            padding: '8px 16px',
            background: 'white',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Filter size={16} />
            Filtrar
          </button>
          <button style={{
            padding: '8px 16px',
            background: 'white',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Sort size={16} />
            Ordenar
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
          gap: '20px'
        }}>
          {projects.map(project => (
            <div key={project.id} style={{
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              overflow: 'hidden',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}>
              <div style={{
                height: '120px',
                background: `linear-gradient(135deg, ${project.priority === 'high' ? '#f44336' : project.priority === 'medium' ? '#ff9800' : '#4caf50'}20, ${project.priority === 'high' ? '#f44336' : project.priority === 'medium' ? '#ff9800' : '#4caf50'}10)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px'
              }}>
                📐
              </div>
              
              <div style={{ padding: '20px' }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{project.name}</h3>
                <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#666' }}>
                  {project.owner}
                </p>
                
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ 
                    height: '4px', 
                    background: '#e0e0e0', 
                    borderRadius: '2px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${project.progress}%`,
                      background: '#4caf50',
                      borderRadius: '2px'
                    }}></div>
                  </div>
                  <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    {project.progress}% completo
                  </div>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: '#666'
                }}>
                  <span>📍 {project.area}</span>
                  <span>📊 {project.points} pts</span>
                  <span>👥 {project.collaborators}</span>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  gap: '4px',
                  marginTop: '12px',
                  flexWrap: 'wrap'
                }}>
                  {project.tags.map(tag => (
                    <span key={tag} style={{
                      padding: '2px 8px',
                      background: '#f5f5f5',
                      borderRadius: '12px',
                      fontSize: '10px'
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Projeto</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Responsável</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Progresso</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Área</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '14px', fontWeight: '600' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {projects.map(project => (
                <tr key={project.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '16px' }}>
                    <div>
                      <div style={{ fontWeight: '500', fontSize: '14px' }}>{project.name}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        {project.tags.join(', ')}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px' }}>{project.owner}</td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ 
                        width: '60px', 
                        height: '4px', 
                        background: '#e0e0e0', 
                        borderRadius: '2px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${project.progress}%`,
                          background: '#4caf50'
                        }}></div>
                      </div>
                      <span style={{ fontSize: '12px' }}>{project.progress}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px' }}>{project.area}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 8px',
                      background: project.status === 'active' ? '#e8f5e8' : 
                                 project.status === 'review' ? '#fff3e0' : '#f3e5f5',
                      color: project.status === 'active' ? '#2e7d32' : 
                             project.status === 'review' ? '#f57c00' : '#7b1fa2',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {project.status === 'active' ? 'Ativo' : 
                       project.status === 'review' ? 'Em Revisão' : 'Concluído'}
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button style={{ padding: '4px 8px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>
                        <Eye size={14} />
                      </button>
                      <button style={{ padding: '4px 8px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer' }}>
                        <Edit3 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CADModule() {
  return (
    <div style={{ padding: '24px', textAlign: 'center' }}>
      <h1 style={{ margin: '0 0 16px 0', fontSize: '28px', color: '#333' }}>Visualizador CAD</h1>
      <p style={{ color: '666', marginBottom: '32px' }}>
        Interface CAD avançada com camadas profissionais e ferramentas de medição
      </p>
      
      <div style={{
        width: '100%',
        height: '500px',
        background: '#f8f9fa',
        border: '2px dashed #ddd',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
        <h3 style={{ margin: '0 0 8px 0', color: '#666' }}>Visualizador CAD em Desenvolvimento</h3>
        <p style={{ margin: 0, color: '#999', maxWidth: '400px', textAlign: 'center' }}>
          Interface completa com renderização de símbolos ABNT, camadas técnicas e ferramentas de medição avançadas
        </p>
      </div>
    </div>
  );
}
