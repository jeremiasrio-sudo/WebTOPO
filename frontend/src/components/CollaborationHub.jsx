import { useState, useCallback, useEffect, useRef } from 'react';
import { Users, Share2, MessageSquare, Eye, Edit3, Lock, Unlock, Clock, Download, Upload } from 'lucide-react';

/**
 * Hub de Colaboração em Tempo Real
 * Sistema completo para compartilhamento e trabalho colaborativo
 */
export default function CollaborationHub({ 
  projectId = null,
  currentUser = null,
  onProjectShared = null,
  onUserJoined = null 
}) {
  const [activeTab, setActiveTab] = useState('share');
  const [sharedProjects, setSharedProjects] = useState([]);
  const [activeUsers, setActiveUsers] = useState([]);
  const [collaborationHistory, setCollaborationHistory] = useState([]);
  const [shareSettings, setShareSettings] = useState({
    isPublic: false,
    allowEdit: false,
    allowComments: true,
    expires: false,
    expiryDate: null
  });
  const [shareLink, setShareLink] = useState('');
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);

  // Simulação de usuários ativos
  const mockActiveUsers = [
    {
      id: 1,
      name: 'Carlos Silva',
      email: 'carlos@topografia.com',
      role: 'Engenheiro',
      avatar: 'CS',
      status: 'online',
      lastSeen: new Date(),
      permissions: ['view', 'edit']
    },
    {
      id: 2,
      name: 'Maria Santos',
      email: 'maria@topografia.com',
      role: 'Topógrafa',
      avatar: 'MS',
      status: 'online',
      lastSeen: new Date(),
      permissions: ['view']
    },
    {
      id: 3,
      name: 'João Oliveira',
      email: 'joao@topografia.com',
      role: 'Técnico',
      avatar: 'JO',
      status: 'away',
      lastSeen: new Date(Date.now() - 15 * 60000),
      permissions: ['view', 'comment']
    }
  ];

  // Simulação de projetos compartilhados
  const mockSharedProjects = [
    {
      id: 'proj-001',
      name: 'Loteamento Jardim das Flores',
      owner: 'Carlos Silva',
      sharedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      lastModified: new Date(Date.now() - 1 * 60 * 60 * 1000),
      collaborators: 3,
      status: 'active',
      permissions: 'edit'
    },
    {
      id: 'proj-002',
      name: 'Regularização Fazenda Boa Vista',
      owner: 'Maria Santos',
      sharedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      lastModified: new Date(Date.now() - 3 * 60 * 60 * 1000),
      collaborators: 5,
      status: 'active',
      permissions: 'view'
    },
    {
      id: 'proj-003',
      name: 'Levantamento Urbano Centro',
      owner: 'João Oliveira',
      sharedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      lastModified: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      collaborators: 2,
      status: 'archived',
      permissions: 'comment'
    }
  ];

  // Inicializa dados simulados
  useEffect(() => {
    setActiveUsers(mockActiveUsers);
    setSharedProjects(mockSharedProjects);
    
    // Simula histórico de atividades
    const history = [
      {
        id: 1,
        type: 'user_joined',
        user: 'Maria Santos',
        action: 'entrou no projeto',
        timestamp: new Date(Date.now() - 30 * 60000),
        details: 'Convidada por Carlos Silva'
      },
      {
        id: 2,
        type: 'comment_added',
        user: 'João Oliveira',
        action: 'comentou',
        timestamp: new Date(Date.now() - 45 * 60000),
        details: 'Vértice VT-P01 precisa verificação de campo'
      },
      {
        id: 3,
        type: 'point_modified',
        user: 'Carlos Silva',
        action: 'modificou ponto',
        timestamp: new Date(Date.now() - 60 * 60000),
        details: 'GPS-01: coordenadas atualizadas'
      },
      {
        id: 4,
        type: 'document_generated',
        user: 'Maria Santos',
        action: 'gerou documento',
        timestamp: new Date(Date.now() - 90 * 60000),
        details: 'Memorial descritivo - Versão 2.0'
      }
    ];
    setCollaborationHistory(history);
  }, []);

  // Gera link de compartilhamento
  const generateShareLink = useCallback(async () => {
    setIsGeneratingLink(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const token = Math.random().toString(36).substring(2, 15);
      const link = `https://webtopo.app/shared/${projectId || 'demo'}?token=${token}`;
      
      setShareLink(link);
      
      if (onProjectShared) {
        onProjectShared({
          link,
          settings: shareSettings,
          timestamp: new Date()
        });
      }
      
    } catch (error) {
      console.error('Erro ao gerar link:', error);
    } finally {
      setIsGeneratingLink(false);
    }
  }, [projectId, shareSettings, onProjectShared]);

  // Copia link para clipboard
  const copyToClipboard = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // Mostra feedback visual (simulação)
      console.log('Link copiado!');
    } catch (error) {
      console.error('Erro ao copiar:', error);
    }
  }, []);

  // Convida usuário
  const inviteUser = useCallback(async (email, permissions) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newUser = {
        id: Date.now(),
        name: email.split('@')[0],
        email: email,
        role: 'Convidado',
        avatar: email.substring(0, 2).toUpperCase(),
        status: 'pending',
        lastSeen: new Date(),
        permissions: permissions
      };
      
      setActiveUsers(prev => [...prev, newUser]);
      
      const historyEntry = {
        id: Date.now(),
        type: 'user_invited',
        user: currentUser?.name || 'Você',
        action: 'convidou',
        timestamp: new Date(),
        details: `${email} com permissões: ${permissions.join(', ')}`
      };
      
      setCollaborationHistory(prev => [historyEntry, ...prev]);
      
    } catch (error) {
      console.error('Erro ao convidar usuário:', error);
    }
  }, [currentUser]);

  // Atualiza permissões do usuário
  const updateUserPermissions = useCallback((userId, permissions) => {
    setActiveUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, permissions } : user
    ));
  }, []);

  // Remove usuário
  const removeUser = useCallback((userId) => {
    const user = activeUsers.find(u => u.id === userId);
    if (user) {
      setActiveUsers(prev => prev.filter(u => u.id !== userId));
      
      const historyEntry = {
        id: Date.now(),
        type: 'user_removed',
        user: currentUser?.name || 'Você',
        action: 'removeu',
        timestamp: new Date(),
        details: `${user.name} (${user.email})`
      };
      
      setCollaborationHistory(prev => [historyEntry, ...prev]);
    }
  }, [activeUsers, currentUser]);

  // Formata timestamp
  const formatTimestamp = useCallback((timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes} min atrás`;
    if (hours < 24) return `${hours} h atrás`;
    return `${days} dias atrás`;
  }, []);

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ 
        padding: '16px', 
        background: '#f8f9fa',
        borderBottom: '1px solid #ddd',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>🤝 Centro de Colaboração</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ 
            width: '10px', 
            height: '10px', 
            background: '#4caf50', 
            borderRadius: '50%',
            animation: 'pulse 2s infinite'
          }}></div>
          <span style={{ fontSize: '12px', color: '#666' }}>
            {activeUsers.filter(u => u.status === 'online').length} online
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex',
        background: 'white',
        borderBottom: '1px solid #ddd'
      }}>
        {[
          { id: 'share', name: 'Compartilhar', icon: Share2 },
          { id: 'users', name: 'Usuários', icon: Users },
          { id: 'projects', name: 'Projetos', icon: Eye },
          { id: 'history', name: 'Atividade', icon: Clock }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: '12px',
                background: activeTab === tab.id ? '#1976d2' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#666',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Icon size={16} />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ padding: '20px', minHeight: '400px' }}>
        {/* Share Tab */}
        {activeTab === 'share' && (
          <div>
            <h4 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Compartilhar Projeto</h4>
            
            {/* Share Settings */}
            <div style={{ 
              background: '#f8f9fa', 
              padding: '16px', 
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <h5 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Configurações de Compartilhamento</h5>
              
              <div style={{ display: 'grid', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <input 
                    type="checkbox" 
                    checked={shareSettings.isPublic}
                    onChange={(e) => setShareSettings(prev => ({ ...prev, isPublic: e.target.checked }))}
                  />
                  Tornar público (qualquer pessoa com o link pode acessar)
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <input 
                    type="checkbox" 
                    checked={shareSettings.allowEdit}
                    onChange={(e) => setShareSettings(prev => ({ ...prev, allowEdit: e.target.checked }))}
                  />
                  Permitir edição
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <input 
                    type="checkbox" 
                    checked={shareSettings.allowComments}
                    onChange={(e) => setShareSettings(prev => ({ ...prev, allowComments: e.target.checked }))}
                  />
                  Permitir comentários
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                  <input 
                    type="checkbox" 
                    checked={shareSettings.expires}
                    onChange={(e) => setShareSettings(prev => ({ ...prev, expires: e.target.checked }))}
                  />
                  Link expira em:
                  {shareSettings.expires && (
                    <input 
                      type="date" 
                      value={shareSettings.expiryDate || ''}
                      onChange={(e) => setShareSettings(prev => ({ ...prev, expiryDate: e.target.value }))}
                      style={{ marginLeft: '8px', padding: '2px 6px', border: '1px solid #ddd', borderRadius: '3px' }}
                    />
                  )}
                </label>
              </div>
            </div>

            {/* Generate Link */}
            <div style={{ marginBottom: '20px' }}>
              <button
                onClick={generateShareLink}
                disabled={isGeneratingLink}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: isGeneratingLink ? '#ccc' : '#1976d2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isGeneratingLink ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Share2 size={20} />
                {isGeneratingLink ? 'Gerando link...' : 'Gerar Link de Compartilhamento'}
              </button>
            </div>

            {/* Share Link */}
            {shareLink && (
              <div style={{ 
                background: '#e8f5e8', 
                padding: '16px', 
                borderRadius: '8px',
                border: '1px solid #4caf50'
              }}>
                <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#2e7d32' }}>
                  ✅ Link gerado com sucesso!
                </h5>
                
                <div style={{ 
                  display: 'flex', 
                  gap: '8px',
                  alignItems: 'center'
                }}>
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    style={{
                      flex: 1,
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontFamily: 'monospace'
                    }}
                  />
                  <button
                    onClick={() => copyToClipboard(shareLink)}
                    style={{
                      padding: '8px 12px',
                      background: '#4caf50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    📋 Copiar
                  </button>
                </div>
                
                <div style={{ marginTop: '12px', fontSize: '12px', color: '#666' }}>
                  <strong>Permissões:</strong> {shareSettings.allowEdit ? 'Edição' : 'Visualização'} 
                  {shareSettings.allowComments && ', Comentários'}
                  {shareSettings.expires && `, Expira: ${shareSettings.expiryDate}`}
                </div>
              </div>
            )}

            {/* Quick Invite */}
            <div style={{ marginTop: '20px' }}>
              <h5 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Convidar por E-mail</h5>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="email"
                  placeholder="email@exemplo.com"
                  style={{
                    flex: 1,
                    padding: '8px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '13px'
                  }}
                />
                <select style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}>
                  <option value="view">Visualizar</option>
                  <option value="edit">Editar</option>
                  <option value="comment">Comentar</option>
                </select>
                <button
                  onClick={() => {
                    const email = document.querySelector('input[type="email"]').value;
                    const permissions = [document.querySelector('select').value];
                    if (email) inviteUser(email, permissions);
                  }}
                  style={{
                    padding: '8px 16px',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Convidar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <h4 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Usuários Ativos</h4>
            
            <div style={{ display: 'grid', gap: '12px' }}>
              {activeUsers.map(user => (
                <div key={user.id} style={{ 
                  background: 'white', 
                  border: '1px solid #ddd', 
                  borderRadius: '8px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  {/* Avatar */}
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: user.status === 'online' ? '#4caf50' : 
                               user.status === 'away' ? '#ff9800' : '#9e9e9e',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    {user.avatar}
                  </div>
                  
                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{user.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{user.email}</div>
                    <div style={{ fontSize: '11px', color: '#999' }}>
                      {user.role} • {formatTimestamp(user.lastSeen)}
                    </div>
                  </div>
                  
                  {/* Permissions */}
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>
                      Permissões:
                    </div>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {user.permissions.map(perm => (
                        <span key={perm} style={{
                          padding: '2px 6px',
                          background: '#e3f2fd',
                          color: '#1976d2',
                          borderRadius: '3px',
                          fontSize: '10px'
                        }}>
                          {perm}
                        </span>
                      ))}
                    </div>
                    
                    {/* Actions */}
                    <div style={{ marginTop: '8px', display: 'flex', gap: '4px' }}>
                      <button
                        onClick={() => updateUserPermissions(user.id, ['view'])}
                        style={{
                          padding: '4px 8px',
                          background: '#f5f5f5',
                          border: '1px solid #ddd',
                          borderRadius: '3px',
                          cursor: 'pointer',
                          fontSize: '10px'
                        }}
                      >
                        👁️
                      </button>
                      <button
                        onClick={() => updateUserPermissions(user.id, ['view', 'edit'])}
                        style={{
                          padding: '4px 8px',
                          background: '#f5f5f5',
                          border: '1px solid #ddd',
                          borderRadius: '3px',
                          cursor: 'pointer',
                          fontSize: '10px'
                        }}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => removeUser(user.id)}
                        style={{
                          padding: '4px 8px',
                          background: '#ffebee',
                          border: '1px solid #ffcdd2',
                          borderRadius: '3px',
                          cursor: 'pointer',
                          fontSize: '10px',
                          color: '#f44336'
                        }}
                      >
                        ❌
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div>
            <h4 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Projetos Compartilhados</h4>
            
            <div style={{ display: 'grid', gap: '12px' }}>
              {sharedProjects.map(project => (
                <div key={project.id} style={{ 
                  background: 'white', 
                  border: '1px solid #ddd', 
                  borderRadius: '8px',
                  padding: '16px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <h5 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1976d2' }}>
                        {project.name}
                      </h5>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
                        Por: {project.owner}
                      </div>
                      <div style={{ display: 'flex', gap: '16px', fontSize: '11px', color: '#999' }}>
                        <span>👥 {project.collaborators} colaboradores</span>
                        <span>📅 Compartilhado {formatTimestamp(project.sharedDate)}</span>
                        <span>✏️ Modificado {formatTimestamp(project.lastModified)}</span>
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ 
                        padding: '4px 8px',
                        background: project.status === 'active' ? '#e8f5e8' : '#f5f5f5',
                        color: project.status === 'active' ? '#2e7d32' : '#666',
                        borderRadius: '3px',
                        fontSize: '10px',
                        marginBottom: '8px'
                      }}>
                        {project.status === 'active' ? 'Ativo' : 'Arquivado'}
                      </div>
                      
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          style={{
                            padding: '6px 10px',
                            background: '#1976d2',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          Abrir
                        </button>
                        <button
                          style={{
                            padding: '6px 10px',
                            background: '#f5f5f5',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          Sair
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Permissions Badge */}
                  <div style={{ marginTop: '12px' }}>
                    <span style={{
                      padding: '2px 6px',
                      background: project.permissions === 'edit' ? '#e8f5e8' : '#fff3e0',
                      color: project.permissions === 'edit' ? '#2e7d32' : '#f57c00',
                      borderRadius: '3px',
                      fontSize: '10px'
                    }}>
                      {project.permissions === 'edit' ? '✏️ Pode editar' : '👁️ Apenas visualizar'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div>
            <h4 style={{ margin: '0 0 20px 0', fontSize: '18px' }}>Histórico de Atividades</h4>
            
            <div style={{ display: 'grid', gap: '8px' }}>
              {collaborationHistory.map(activity => (
                <div key={activity.id} style={{ 
                  background: 'white', 
                  border: '1px solid #eee', 
                  borderRadius: '6px',
                  padding: '12px',
                  fontSize: '13px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: activity.type === 'user_joined' ? '#4caf50' :
                                 activity.type === 'comment_added' ? '#2196f3' :
                                 activity.type === 'point_modified' ? '#ff9800' :
                                 activity.type === 'document_generated' ? '#9c27b0' : '#666'
                    }}></div>
                    
                    <div style={{ flex: 1 }}>
                      <strong>{activity.user}</strong> {activity.action}
                      <span style={{ color: '#666', marginLeft: '4px' }}>
                        {activity.details}
                      </span>
                    </div>
                    
                    <div style={{ fontSize: '11px', color: '#999' }}>
                      {formatTimestamp(activity.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
