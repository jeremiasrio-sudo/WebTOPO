import { useState, useCallback } from 'react';
import CADViewer from './CADViewer';
import { useProject } from '../contexts/ProjectContext';

export default function CollectorImport() {
  const { setPoints, setProjectData } = useProject();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setError(null);
      setResult(null);
    }
  };

  const handleUpload = useCallback(async () => {
    if (!file) {
      setError('Selecione um arquivo primeiro');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`/api/import/coletor`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Erro desconhecido');
      }

      setResult(data);
      if (data.points) {
        setPoints(data.points);
      }
      if (data.metadata) {
        setProjectData(prev => ({
          ...prev,
          codigoImovel: data.metadata.obra || '',
          municipio: data.metadata.operador || '', // Simplification
          summary: { ...prev.summary, vertexCount: data.points.length }
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [file]);

  const downloadGeoJSON = () => {
    if (!result?.geojson) return;
    
    const blob = new Blob([JSON.stringify(result.geojson, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pontos_${result.filename}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h2>📡 Importação de Coletor Topográfico</h2>
      
      {/* Upload Area */}
      <div style={{ 
        border: '2px dashed #ccc', 
        borderRadius: '8px', 
        padding: '30px',
        textAlign: 'center',
        marginBottom: '20px'
      }}>
        <input 
          type="file" 
          accept=".gsi,.dat,.sdr,.csv,.txt,.GSI,.DAT,.SDR,.CSV,.TXT"
          onChange={handleFileChange}
          style={{ marginBottom: '15px' }}
        />
        
        <div style={{ fontSize: '12px', color: '#666', marginTop: '10px' }}>
          Formatos suportados: GSI (GEOMax/Leica), DAT (Stonex), SDR (Topcon), CSV, TXT
        </div>
        
        {file && (
          <div style={{ marginTop: '15px', padding: '10px', background: '#f0f0f0', borderRadius: '4px' }}>
            <strong>Arquivo:</strong> {file.name} ({(file.size / 1024).toFixed(1)} KB)
          </div>
        )}
        
        <button 
          onClick={handleUpload}
          disabled={!file || loading}
          style={{
            marginTop: '15px',
            padding: '10px 25px',
            background: loading ? '#999' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '16px'
          }}
        >
          {loading ? '⏳ Importando...' : '📥 Importar Arquivo'}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ 
          padding: '15px', 
          background: '#ffebee', 
          color: '#c62828',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          ❌ {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div style={{ 
          padding: '20px', 
          background: '#e8f5e9', 
          borderRadius: '8px',
          border: '1px solid #4caf50'
        }}>
          <h3 style={{ marginTop: 0, color: '#2e7d32' }}>
            ✅ Importação Concluída
          </h3>
          
          {/* Visualizador CAD */}
          <div style={{ marginBottom: '20px' }}>
            <h4>🗺️ Visualização</h4>
            <CADViewer 
              points={result.points || []} 
              width={860}
              height={500}
            />
          </div>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '20px'
          }}>
            <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
              <strong>Formato:</strong><br/>{result.format}
            </div>
            <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
              <strong>Pontos:</strong><br/>{result.summary?.totalPoints || 0}
            </div>
            <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
              <strong>Estações:</strong><br/>{result.summary?.totalStations || 0}
            </div>
            {result.summary?.extent && (
              <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
                <strong>Extensão:</strong><br/>
                {result.summary.extent.width?.toFixed(1)}m × {result.summary.extent.height?.toFixed(1)}m
              </div>
            )}
          </div>

          {/* Tabela de pontos */}
          <h4>Primeiros Pontos:</h4>
          <div style={{ 
            overflowX: 'auto',
            background: 'white',
            borderRadius: '4px',
            marginBottom: '20px'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>ID</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Nome</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>X / Lon</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Y / Lat</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Z</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Código</th>
                </tr>
              </thead>
              <tbody>
                {result.points?.slice(0, 10).map((point, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{point.id}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{point.name || '-'}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                      {(point.x || point.longitude)?.toFixed(4)}
                    </td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                      {(point.y || point.latitude)?.toFixed(4)}
                    </td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                      {point.z?.toFixed(3) || '-'}
                    </td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{point.code || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {result.points?.length > 10 && (
              <div style={{ padding: '10px', textAlign: 'center', color: '#666', fontSize: '12px' }}>
                ... e mais {result.points.length - 10} pontos
              </div>
            )}
          </div>

          {/* Ações */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button 
              onClick={downloadGeoJSON}
              style={{
                padding: '10px 20px',
                background: '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              ⬇️ Baixar GeoJSON
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
