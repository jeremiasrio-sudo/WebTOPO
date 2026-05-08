import { useState } from 'react';
import { Database, Table, Search, Download, BarChart3, Layers, Upload } from 'lucide-react';

export default function DatabaseAnalyzer() {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dbName, setDbName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Demo data representing a typical Métrica TOPO database structure
  const loadDemoDb = () => {
    setDbName('metrica_topo.db');
    setLoading(true);
    setTimeout(() => {
      const demoTables = [
        { name: 'projetos', rows: 12, columns: ['id','nome','descricao','data_criacao','municipio','uf','datum','fuso','responsavel','status'] },
        { name: 'pontos', rows: 847, columns: ['id','projeto_id','nome','x','y','z','codigo','tipo','precisao_hz','precisao_vt','data_coleta'] },
        { name: 'estacoes', rows: 24, columns: ['id','projeto_id','nome','x','y','z','altura_instrumento','tipo','data'] },
        { name: 'poligonais', rows: 6, columns: ['id','projeto_id','nome','tipo','classe','num_estacoes','erro_angular','erro_linear','precisao','status'] },
        { name: 'memoriais', rows: 8, columns: ['id','projeto_id','template','area','perimetro','num_vertices','data_geracao','arquivo'] },
        { name: 'coordenadas_sistemas', rows: 4, columns: ['id','nome','datum','elipsoide','epsg','semi_eixo_maior','achatamento'] },
      ];
      setTables(demoTables);
      setStats({
        totalTables: demoTables.length,
        totalRecords: demoTables.reduce((s,t) => s + t.rows, 0),
        dbSize: '2.4 MB',
        lastModified: new Date().toLocaleDateString('pt-BR')
      });
      setLoading(false);
    }, 800);
  };

  const selectTable = (table) => {
    setSelectedTable(table);
    // Generate demo records
    const demoRecords = [];
    const n = Math.min(table.rows, 15);
    for (let i = 0; i < n; i++) {
      const record = {};
      table.columns.forEach(col => {
        if (col === 'id') record[col] = i + 1;
        else if (col === 'nome') record[col] = `${table.name.slice(0,-1)}_${String(i+1).padStart(3,'0')}`;
        else if (col === 'x') record[col] = (500000 + Math.random() * 1000).toFixed(4);
        else if (col === 'y') record[col] = (7500000 + Math.random() * 1000).toFixed(4);
        else if (col === 'z') record[col] = (100 + Math.random() * 50).toFixed(3);
        else if (col === 'area') record[col] = (Math.random() * 100000).toFixed(2);
        else if (col === 'perimetro') record[col] = (Math.random() * 2000).toFixed(2);
        else if (col === 'precisao') record[col] = `1:${Math.floor(5000 + Math.random() * 15000)}`;
        else if (col === 'status') record[col] = ['Aprovado','Pendente','Em análise'][i % 3];
        else if (col === 'tipo') record[col] = ['M','P','V','GPS'][i % 4];
        else if (col === 'datum') record[col] = 'SIRGAS 2000';
        else if (col.includes('data')) record[col] = new Date(Date.now() - Math.random()*86400000*30).toLocaleDateString('pt-BR');
        else record[col] = '—';
      });
      demoRecords.push(record);
    }
    setRecords(demoRecords);
  };

  const filteredRecords = searchTerm
    ? records.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(searchTerm.toLowerCase())))
    : records;

  const exportTable = () => {
    if (!selectedTable || !records.length) return;
    const csv = [selectedTable.columns.join(','), ...records.map(r => selectedTable.columns.map(c => r[c] || '').join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${selectedTable.name}.csv`; a.click();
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
          <Database size={28} /> Analisador de Banco de Dados
        </h1>
        <p>Explore e analise bancos SQLite e MDB — dados de projetos topográficos</p>
      </div>

      {/* Conexão */}
      {tables.length === 0 && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Conectar ao Banco de Dados</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div onClick={loadDemoDb}
              style={{ padding: '2rem', borderRadius: '0.75rem', cursor: 'pointer', textAlign: 'center', border: '2px dashed var(--border-color)', transition: 'all 0.3s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}>
              <Database size={40} color="var(--primary)" style={{ margin: '0 auto 0.75rem' }} />
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Carregar Demo</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Banco de demonstração com dados topográficos</div>
            </div>
            <div style={{ padding: '2rem', borderRadius: '0.75rem', textAlign: 'center', border: '2px dashed var(--border-color)', opacity: 0.6 }}>
              <Upload size={40} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Upload de Arquivo</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>SQLite (.db, .sqlite) ou Access (.mdb)</div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Tabelas', value: stats.totalTables, icon: Layers, color: 'var(--primary)' },
            { label: 'Registros', value: stats.totalRecords, icon: BarChart3, color: 'var(--accent)' },
            { label: 'Tamanho', value: stats.dbSize, icon: Database, color: 'var(--secondary)' },
            { label: 'Modificado', value: stats.lastModified, icon: Table, color: '#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="card glass-panel" style={{ textAlign: 'center' }}>
              <s.icon size={24} color={s.color} style={{ margin: '0 auto 0.5rem' }} />
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tables + Data */}
      {tables.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem' }}>
          {/* Table list */}
          <div className="card">
            <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>Tabelas ({tables.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {tables.map(t => (
                <div key={t.name} onClick={() => selectTable(t)}
                  style={{
                    padding: '0.75rem', borderRadius: '0.5rem', cursor: 'pointer', transition: 'all 0.2s',
                    background: selectedTable?.name === t.name ? 'rgba(59,130,246,0.15)' : 'transparent',
                    borderLeft: selectedTable?.name === t.name ? '3px solid var(--primary)' : '3px solid transparent'
                  }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.rows} registros • {t.columns.length} colunas</div>
                </div>
              ))}
            </div>
          </div>

          {/* Data viewer */}
          <div className="card">
            {selectedTable ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3>{selectedTable.name} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 400 }}>({selectedTable.rows} registros)</span></h3>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={16} style={{ position: 'absolute', left: '0.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input style={{ ...inputStyle, width: '200px', paddingLeft: '2rem' }} placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <button className="btn-outline" onClick={exportTable} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
                      <Download size={14} /> CSV
                    </button>
                  </div>
                </div>
                <div style={{ overflow: 'auto', maxHeight: '500px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid var(--border-color)', position: 'sticky', top: 0, background: 'var(--bg-card)', zIndex: 1 }}>
                        {selectedTable.columns.map(c => (
                          <th key={c} style={{ padding: '0.5rem 0.75rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRecords.map((r, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          {selectedTable.columns.map(c => (
                            <td key={c} style={{ padding: '0.5rem 0.75rem', whiteSpace: 'nowrap', fontFamily: ['x','y','z','area','perimetro'].includes(c) ? 'monospace' : 'inherit' }}>
                              {c === 'status' ? (
                                <span style={{ padding: '0.15rem 0.5rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
                                  background: r[c] === 'Aprovado' ? 'rgba(16,185,129,0.15)' : r[c] === 'Pendente' ? 'rgba(245,158,11,0.15)' : 'rgba(59,130,246,0.15)',
                                  color: r[c] === 'Aprovado' ? 'var(--accent)' : r[c] === 'Pendente' ? '#f59e0b' : 'var(--primary)' }}>
                                  {r[c]}
                                </span>
                              ) : r[c]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
                <Table size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                <p>Selecione uma tabela para visualizar os dados</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
