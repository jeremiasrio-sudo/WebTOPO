import { useState, useRef } from 'react';
import { UploadCloud, FileText, MapPin, Layers, BarChart3, Download, Eye, X } from 'lucide-react';

const FILE_TYPES = {
  '.dxf': { label: 'DXF (AutoCAD)', color: '#f59e0b', category: 'CAD' },
  '.dwg': { label: 'DWG (AutoCAD)', color: '#f59e0b', category: 'CAD' },
  '.gsi': { label: 'GSI (Leica)', color: '#10b981', category: 'Coletor' },
  '.dat': { label: 'DAT (Stonex)', color: '#10b981', category: 'Coletor' },
  '.sdr': { label: 'SDR (Topcon)', color: '#10b981', category: 'Coletor' },
  '.csv': { label: 'CSV', color: '#3b82f6', category: 'Dados' },
  '.txt': { label: 'TXT', color: '#3b82f6', category: 'Dados' },
  '.xlsx': { label: 'Excel', color: '#10b981', category: 'Dados' },
  '.xls': { label: 'Excel', color: '#10b981', category: 'Dados' },
  '.json': { label: 'JSON', color: '#8b5cf6', category: 'Dados' },
  '.xml': { label: 'XML', color: '#8b5cf6', category: 'Dados' },
  '.kml': { label: 'KML', color: '#ef4444', category: 'GIS' },
  '.shp': { label: 'Shapefile', color: '#ef4444', category: 'GIS' },
  '.geojson': { label: 'GeoJSON', color: '#ef4444', category: 'GIS' },
  '.ini': { label: 'INI', color: '#64748b', category: 'Config' },
  '.prj': { label: 'PRJ (Projeção)', color: '#64748b', category: 'Config' },
};

export default function FileAnalyzer() {
  const [files, setFiles] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).map(f => {
      const ext = '.' + f.name.split('.').pop().toLowerCase();
      const info = FILE_TYPES[ext] || { label: ext, color: '#64748b', category: 'Outro' };
      return { file: f, name: f.name, size: f.size, ext, ...info, lastModified: new Date(f.lastModified) };
    });
    setFiles(prev => [...prev, ...newFiles]);
    analyzeFiles([...files, ...newFiles]);
  };

  const analyzeFiles = (allFiles) => {
    const categories = {};
    let totalSize = 0;
    allFiles.forEach(f => {
      categories[f.category] = (categories[f.category] || 0) + 1;
      totalSize += f.size;
    });
    
    const hasCAD = allFiles.some(f => f.category === 'CAD');
    const hasColetor = allFiles.some(f => f.category === 'Coletor');
    const hasGIS = allFiles.some(f => f.category === 'GIS');
    const hasDados = allFiles.some(f => f.category === 'Dados');

    setAnalysis({
      total: allFiles.length, totalSize, categories,
      capabilities: { cad: hasCAD, coletor: hasColetor, gis: hasGIS, dados: hasDados },
      recommendations: [
        ...(hasColetor ? ['✅ Dados de coletor detectados — use Importar Coletor para processar'] : []),
        ...(hasCAD ? ['✅ Desenhos CAD encontrados — abra no Visualizador CAD'] : []),
        ...(hasGIS ? ['✅ Arquivos GIS encontrados — prontos para exportação/conversão'] : []),
        ...(!hasColetor && !hasCAD ? ['⚠️ Nenhum arquivo topográfico específico detectado'] : []),
      ]
    });
  };

  const previewFile = async (fileInfo) => {
    setSelectedFile(fileInfo);
    try {
      const text = await fileInfo.file.text();
      setPreview(text.substring(0, 5000));
    } catch(e) {
      setPreview('(Não foi possível visualizar este arquivo)');
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const removeFile = (idx) => {
    const updated = files.filter((_, i) => i !== idx);
    setFiles(updated);
    if (updated.length > 0) analyzeFiles(updated);
    else { setAnalysis(null); setSelectedFile(null); setPreview(''); }
  };

  const onDrag = (e) => { e.preventDefault(); e.stopPropagation(); };
  const onDragIn = (e) => { e.preventDefault(); setDragActive(true); };
  const onDragOut = (e) => { e.preventDefault(); setDragActive(false); };
  const onDrop = (e) => { e.preventDefault(); setDragActive(false); if (e.dataTransfer.files) handleFiles(e.dataTransfer.files); };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><UploadCloud size={28} /> Analisador de Arquivos</h1>
        <p>Analise qualquer arquivo topográfico — DXF, GSI, CSV, Shapefile e mais</p>
      </div>

      {/* Drop Zone */}
      <div
        className="card"
        onDragEnter={onDragIn} onDragLeave={onDragOut} onDragOver={onDrag} onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          textAlign: 'center', padding: '3rem 2rem', marginBottom: '1.5rem', cursor: 'pointer',
          borderStyle: 'dashed', borderWidth: '2px',
          borderColor: dragActive ? 'var(--primary)' : 'var(--border-color)',
          background: dragActive ? 'rgba(59,130,246,0.1)' : 'transparent',
          transition: 'all 0.3s'
        }}
      >
        <input ref={inputRef} type="file" multiple hidden onChange={e => handleFiles(e.target.files)} />
        <UploadCloud size={48} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
        <h3 style={{ marginBottom: '0.5rem' }}>Arraste arquivos aqui ou clique para selecionar</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>DXF, GSI, DAT, SDR, CSV, TXT, XLSX, KML, SHP, GeoJSON, JSON, XML, INI, PRJ</p>
      </div>

      {/* Lista de arquivos */}
      {files.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>{files.length} arquivo(s) carregado(s)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {files.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderRadius: '0.5rem', background: selectedFile === f ? 'rgba(59,130,246,0.15)' : 'var(--bg-input)', cursor: 'pointer', transition: 'all 0.2s' }}
                onClick={() => previewFile(f)}>
                <div style={{ width: 40, height: 40, borderRadius: '0.5rem', background: f.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={20} color={f.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.label} • {formatSize(f.size)} • {f.category}</div>
                </div>
                <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '999px', background: f.color + '22', color: f.color, fontWeight: 600 }}>{f.ext}</span>
                <button onClick={(e) => { e.stopPropagation(); removeFile(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '0.25rem' }}><X size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Análise */}
      {analysis && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><BarChart3 size={20} /> Resumo da Análise</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{analysis.total}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Arquivos</div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{formatSize(analysis.totalSize)}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tamanho Total</div>
              </div>
            </div>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Por Categoria</h4>
            {Object.entries(analysis.categories).map(([cat, count]) => (
              <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <span>{cat}</span><span style={{ fontWeight: 600 }}>{count}</span>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Layers size={20} /> Recomendações</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analysis.recommendations.map((rec, i) => (
                <div key={i} style={{ padding: '0.75rem', background: 'var(--bg-input)', borderRadius: '0.5rem', fontSize: '0.85rem' }}>{rec}</div>
              ))}
            </div>
            <div style={{ marginTop: '1.5rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Capacidades Detectadas</h4>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {Object.entries(analysis.capabilities).filter(([,v]) => v).map(([k]) => (
                  <span key={k} style={{ padding: '0.25rem 0.75rem', borderRadius: '999px', background: 'rgba(59,130,246,0.15)', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600 }}>
                    {k.toUpperCase()}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview */}
      {selectedFile && preview && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Eye size={20} /> Preview: {selectedFile.name}</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formatSize(selectedFile.size)}</span>
          </div>
          <pre style={{ background: 'var(--bg-input)', padding: '1.5rem', borderRadius: '0.5rem', overflow: 'auto', maxHeight: '400px', fontSize: '0.8rem', lineHeight: 1.5, fontFamily: '"Cascadia Code", "Fira Code", monospace', whiteSpace: 'pre-wrap' }}>
            {preview}
          </pre>
        </div>
      )}
    </div>
  );
}
