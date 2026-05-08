import { useState } from 'react';
import { DownloadCloud, FileText, Table, Globe, Upload, CheckCircle } from 'lucide-react';

const FORMATS = [
  { id: 'csv', label: 'CSV', icon: '📊', desc: 'Planilha separada por vírgulas' },
  { id: 'geojson', label: 'GeoJSON', icon: '🌍', desc: 'Formato geoespacial padrão' },
  { id: 'txt', label: 'TXT', icon: '📄', desc: 'Texto tabulado' },
  { id: 'kml', label: 'KML', icon: '🗺️', desc: 'Google Earth' }
];

export default function DataExporter() {
  const [pontos, setPontos] = useState([]);
  const [formato, setFormato] = useState('csv');
  const [manualInput, setManualInput] = useState('');
  const [exportado, setExportado] = useState(false);

  const parseManual = () => {
    try {
      const lines = manualInput.trim().split('\n').filter(l => l.trim());
      const pts = lines.map((line, i) => {
        const parts = line.split(/[,;\t\s]+/).filter(p => p);
        if (parts.length >= 3) {
          return { nome: parts[0], x: parseFloat(parts[1]), y: parseFloat(parts[2]), z: parts[3] ? parseFloat(parts[3]) : 0, code: parts[4] || '' };
        } else if (parts.length === 2) {
          return { nome: `P${i+1}`, x: parseFloat(parts[0]), y: parseFloat(parts[1]), z: 0 };
        }
        return null;
      }).filter(p => p && !isNaN(p.x) && !isNaN(p.y));
      setPontos(pts);
    } catch(e) {
      console.error(e);
    }
  };

  const exportar = async () => {
    if (!pontos.length) return;
    
    if (formato === 'csv') {
      const header = 'Nome,E,N,Z,Código';
      const rows = pontos.map(p => `${p.nome},${p.x},${p.y},${p.z},${p.code || ''}`);
      download([header, ...rows].join('\n'), 'pontos.csv', 'text/csv');
    } else if (formato === 'geojson') {
      const geojson = {
        type: 'FeatureCollection',
        features: pontos.map(p => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [p.x, p.y, p.z || 0] },
          properties: { nome: p.nome, code: p.code || '' }
        }))
      };
      download(JSON.stringify(geojson, null, 2), 'pontos.geojson', 'application/json');
    } else if (formato === 'kml') {
      const placemarks = pontos.map(p => 
        `  <Placemark><name>${p.nome}</name><Point><coordinates>${p.x},${p.y},${p.z||0}</coordinates></Point></Placemark>`
      ).join('\n');
      const kml = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>WebTOPO Export</name>\n${placemarks}\n</Document></kml>`;
      download(kml, 'pontos.kml', 'application/vnd.google-earth.kml+xml');
    } else {
      const header = `${'Nome'.padEnd(10)} ${'E (m)'.padStart(14)} ${'N (m)'.padStart(14)} ${'Z (m)'.padStart(10)}`;
      const sep = '─'.repeat(header.length);
      const rows = pontos.map(p => `${(p.nome||'').padEnd(10)} ${p.x.toFixed(4).padStart(14)} ${p.y.toFixed(4).padStart(14)} ${(p.z||0).toFixed(3).padStart(10)}`);
      download([header, sep, ...rows].join('\n'), 'pontos.txt', 'text/plain');
    }
    setExportado(true);
    setTimeout(() => setExportado(false), 2000);
  };

  const download = (content, filename, type) => {
    const blob = new Blob([content], { type: type + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const inputStyle = {
    width: '100%', padding: '0.5rem 0.75rem',
    background: 'var(--bg-input)', border: '1px solid var(--border-color)',
    borderRadius: '0.5rem', color: 'var(--text-main)', fontSize: '0.875rem'
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <DownloadCloud size={28} /> Exportação de Dados
        </h1>
        <p>Exporte pontos para CSV, GeoJSON, KML ou TXT</p>
      </div>

      {/* Entrada de dados */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.5rem' }}>Entrada de Pontos</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
          Cole seus pontos (formato: Nome, E, N, Z, Código — separados por vírgula, tab ou espaço)
        </p>
        <textarea
          style={{ ...inputStyle, minHeight: '150px', fontFamily: 'monospace', resize: 'vertical' }}
          placeholder={"P1, 500000.0000, 7500000.0000, 100.500, CERCA\nP2, 500050.1234, 7500025.5678, 101.200, MURO\nP3, 500100.0000, 7500050.0000, 99.800, VT"}
          value={manualInput}
          onChange={e => setManualInput(e.target.value)}
        />
        <button className="btn-outline" onClick={parseManual} style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Upload size={16} /> Processar Dados ({manualInput.split('\n').filter(l => l.trim()).length} linhas)
        </button>
      </div>

      {/* Pontos carregados */}
      {pontos.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '0.75rem' }}>{pontos.length} pontos carregados</h3>
          <div style={{ maxHeight: '300px', overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '0.4rem', textAlign: 'left' }}>Nome</th>
                  <th style={{ padding: '0.4rem', textAlign: 'right' }}>E (m)</th>
                  <th style={{ padding: '0.4rem', textAlign: 'right' }}>N (m)</th>
                  <th style={{ padding: '0.4rem', textAlign: 'right' }}>Z (m)</th>
                  <th style={{ padding: '0.4rem', textAlign: 'left' }}>Código</th>
                </tr>
              </thead>
              <tbody>
                {pontos.map((p, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.4rem', fontWeight: 600 }}>{p.nome}</td>
                    <td style={{ padding: '0.4rem', textAlign: 'right', fontFamily: 'monospace' }}>{p.x?.toFixed(4)}</td>
                    <td style={{ padding: '0.4rem', textAlign: 'right', fontFamily: 'monospace' }}>{p.y?.toFixed(4)}</td>
                    <td style={{ padding: '0.4rem', textAlign: 'right', fontFamily: 'monospace' }}>{p.z?.toFixed(3)}</td>
                    <td style={{ padding: '0.4rem' }}>{p.code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Formato */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.75rem' }}>Formato de Exportação</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
          {FORMATS.map(f => (
            <div key={f.id} onClick={() => setFormato(f.id)}
              style={{ padding: '1rem', borderRadius: '0.75rem', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
                border: formato === f.id ? '2px solid var(--primary)' : '2px solid var(--border-color)',
                background: formato === f.id ? 'rgba(59,130,246,0.1)' : 'transparent' }}>
              <div style={{ fontSize: '1.5rem' }}>{f.icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.label}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Exportar */}
      <button className="btn-primary" onClick={exportar} disabled={!pontos.length}
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem', fontSize: '1rem', fontWeight: 600, opacity: pontos.length ? 1 : 0.5 }}>
        {exportado ? <><CheckCircle size={20} /> Exportado!</> : <><DownloadCloud size={20} /> Exportar {pontos.length} pontos como {formato.toUpperCase()}</>}
      </button>
    </div>
  );
}
