import { useState, useEffect } from 'react';
import { Folder, File, ChevronRight, CornerDownRight, Play, Eye } from 'lucide-react';

export default function FileBrowser() {
  const [path, setPath] = useState('c:UsersJeremiasDocumentsWebTOPOarquivos_gerados');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const fetchFiles = async (targetPath) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/files/browse?path=${encodeURIComponent(targetPath)}`);
      const data = await response.json();
      if (data.success) {
        setFiles(data.data.files);
        setPath(data.data.path);
      }
    } catch (error) {
      console.error("Erro ao carregar arquivos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles(path);
  }, []);

  const handleGoUp = () => {
    const parts = path.split('');
    if (parts.length > 1) {
      parts.pop();
      fetchFiles(parts.join(''));
    }
  };

  const handleAnalyze = async (file) => {
    setAnalyzing(true);
    setAnalysisResult(null);
    setSelectedFile(file);
    try {
      let endpoint = 'http://localhost:3001/api/file/analyze';
      if (file.name.toLowerCase().endsWith('.dxf')) {
        endpoint = 'http://localhost:3001/api/cad/analyze';
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filepath: file.path })
      });
      const data = await response.json();
      setAnalysisResult(data);
    } catch (error) {
      setAnalysisResult({ success: false, error: error.message });
    } finally {
      setAnalyzing(false);
    }
  };

  const getFileIcon = (filename) => {
    if (filename.endsWith('.xls') || filename.endsWith('.csv')) return <span style={{ color: '#10b981' }}><File size={18} /></span>;
    if (filename.endsWith('.dxf')) return <span style={{ color: '#3b82f6' }}><PenTool size={18} /></span>;
    if (filename.endsWith('.gsi') || filename.endsWith('.rw5')) return <span style={{ color: '#8b5cf6' }}><File size={18} /></span>;
    return <span style={{ color: 'var(--text-muted)' }}><File size={18} /></span>;
  };

  return (
    <div style={{ display: 'flex', gap: '2rem', height: 'calc(100vh - 120px)' }}>
      {/* Esquerda: Navegador */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <h3 style={{ marginBottom: '1rem' }}>Explorador de Arquivos</h3>
        
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', padding: '0.5rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
          <button className="btn-outline" onClick={handleGoUp} style={{ padding: '0.25rem 0.5rem' }}>↑ Subir</button>
          <input 
            type="text" 
            value={path} 
            onChange={(e) => setPath(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchFiles(path)}
            style={{ flex: 1, background: 'transparent', border: 'none', color: 'white', padding: '0 0.5rem', outline: 'none' }}
          />
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Carregando...</div>
          ) : (
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {files.map((file, idx) => (
                <li key={idx}>
                  {file.isDirectory ? (
                    <button 
                      onClick={() => fetchFiles(file.path)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', padding: '0.5rem', background: 'transparent', border: 'none', color: 'var(--text-main)', borderRadius: '4px', textAlign: 'left' }}
                      onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <Folder size={18} color="#f59e0b" />
                      {file.name}
                    </button>
                  ) : (
                    <div 
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem', background: selectedFile?.path === file.path ? 'var(--bg-hover)' : 'transparent', borderRadius: '4px' }}
                      onMouseOver={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                      onMouseOut={(e) => e.currentTarget.style.background = selectedFile?.path === file.path ? 'var(--bg-hover)' : 'transparent'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {getFileIcon(file.name)}
                        <span style={{ fontSize: '0.9rem' }}>{file.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({(file.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <button className="btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleAnalyze(file)}>
                        <Play size={12} /> Analisar
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Direita: Resultados */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <h3 style={{ marginBottom: '1rem' }}>Visualização de Resultados</h3>
        
        <div style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-dark)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
          {analyzing ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <Activity size={32} style={{ marginBottom: '1rem', animation: 'spin 2s linear infinite' }} />
              Analisando {selectedFile?.name}...
            </div>
          ) : analysisResult ? (
            <div className="animate-fade-in">
              {analysisResult.success ? (
                <>
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle size={18} /> Análise concluída
                  </div>
                  <pre style={{ color: 'var(--text-muted)', fontSize: '0.85rem', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                    {JSON.stringify(analysisResult.data.analysis, null, 2)}
                  </pre>
                </>
              ) : (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  Erro: {analysisResult.error}
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <Eye size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
              <p>Selecione um arquivo para analisar.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
