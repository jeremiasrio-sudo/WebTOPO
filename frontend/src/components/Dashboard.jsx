import { useState, useEffect } from 'react';
import { Activity, HardDrive, Cpu, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function Dashboard() {
  const [health, setHealth] = useState(null);
  const [projectInfo, setProjectInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [healthRes, projectRes] = await Promise.all([
          fetch('/api/health'),
          fetch('/api/project/analyze')
        ]);
        
        const healthData = await healthRes.json();
        const projectData = await projectRes.json();
        
        setHealth(healthData);
        setProjectInfo(projectData.data);
      } catch (error) {
        console.error("Erro ao buscar dados do dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>Carregando métricas...</div>;
  }

  const isHealthy = health?.status === 'healthy';

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Principal</h1>
        <p>Visão geral do sistema e do projeto WebTOPO em execução.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Status Card */}
        <div className="card glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: isHealthy ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '50%' }}>
            {isHealthy ? <CheckCircle color="var(--accent)" size={28} /> : <XCircle color="#ef4444" size={28} />}
          </div>
          <div>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Status do Motor</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 600, color: isHealthy ? 'var(--accent)' : '#ef4444' }}>
              {isHealthy ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>

        {/* Files Card */}
        <div className="card glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '1rem', borderRadius: '50%' }}>
            <HardDrive color="var(--primary)" size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Arquivos no Projeto</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>
              {projectInfo?.fileCounts?.total || '---'}
            </p>
          </div>
        </div>

        {/* Complexity Card */}
        <div className="card glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.2)', padding: '1rem', borderRadius: '50%' }}>
            <Cpu color="var(--secondary)" size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Capacidades Detectadas</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>
              {projectInfo?.capabilities ? Object.values(projectInfo.capabilities).filter(v => v).length : '---'}
            </p>
          </div>
        </div>

        {/* Uptime Card */}
        <div className="card glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.2)', padding: '1rem', borderRadius: '50%' }}>
            <Clock color="#f59e0b" size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Última Verificação</h3>
            <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>
              {health?.timestamp ? new Date(health.timestamp).toLocaleTimeString() : '---'}
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={20} /> Resumo do Projeto
          </h3>
          {projectInfo ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Caminho Base</span>
                <span style={{ fontFamily: 'monospace' }}>{projectInfo.summary?.basePath || 'Não detectado'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Complexidade Estimada</span>
                <span style={{ color: 'var(--primary)' }}>{projectInfo.summary?.estimatedComplexity || 'Não avaliado'}</span>
              </div>
              <div>
                <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', marginTop: '1rem' }}>Capacidades do Projeto</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {Object.entries(projectInfo.capabilities || {}).map(([key, value]) => (
                    value && (
                      <span key={key} style={{ background: 'var(--bg-input)', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.875rem' }}>
                        {key.toUpperCase()}
                      </span>
                    )
                  ))}
                </div>
              </div>
            </div>
          ) : (
             <p style={{ color: 'var(--text-muted)' }}>Informações do projeto não disponíveis.</p>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Distribuição de Arquivos</h3>
          {projectInfo?.fileCounts?.categories ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Object.entries(projectInfo.fileCounts.categories).map(([category, count]) => {
                const total = projectInfo.fileCounts.total;
                const percentage = total ? Math.round((count / total) * 100) : 0;
                
                return (
                  <div key={category}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                      <span style={{ textTransform: 'capitalize' }}>{category}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{count} ({percentage}%)</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--bg-input)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: 'var(--primary)', width: `${percentage}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Dados de distribuição não disponíveis.</p>
          )}
        </div>
      </div>
    </div>
  );
}
