import { useState } from 'react';
import { FileText, Plus, Trash2, Download, Eye, Copy, CheckCircle } from 'lucide-react';

const TEMPLATES = [
  { id: 'incra_3ed', label: 'INCRA 3ª Edição (NTGIR/SIGEF)', desc: 'Memorial completo para certificação' },
  { id: 'tabular', label: 'Tabular', desc: 'Formato tabela com coordenadas' },
  { id: 'descritivo', label: 'Descritivo', desc: 'Texto corrido padrão' },
  { id: 'utm', label: 'Quadro UTM', desc: 'Apenas coordenadas e precisões' }
];

const TIPOS_VERTICE = ['M', 'P', 'V'];
const TIPOS_DIVISA = [
  'Cerca de arame liso', 'Cerca de arame farpado', 'Muro de alvenaria',
  'Rio', 'Córrego', 'Estrada municipal', 'Estrada vicinal', 'Rodovia',
  'Linha seca', 'Vala', 'Cerca de madeira', 'Limite natural'
];

export default function MemorialDescritivo() {
  const [template, setTemplate] = useState('descritivo');
  const [imovel, setImovel] = useState({ nome: '', matricula: '', comarca: '', municipio: '', uf: '', cartorio: '' });
  const [proprietario, setProprietario] = useState({ nome: '', cpf: '', rg: '' });
  const [responsavel, setResponsavel] = useState({ nome: '', crea: '', art: '' });
  const [opcoes, setOpcoes] = useState({ datum: 'SIRGAS 2000', fuso: '22S' });
  const [vertices, setVertices] = useState([
    { nome: 'V01', x: '', y: '', tipo: 'M', confrontante: '', tipoDivisa: 'Linha seca' },
    { nome: 'V02', x: '', y: '', tipo: 'M', confrontante: '', tipoDivisa: 'Linha seca' },
    { nome: 'V03', x: '', y: '', tipo: 'M', confrontante: '', tipoDivisa: 'Linha seca' }
  ]);
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(false);

  const addVertice = () => {
    const num = String(vertices.length + 1).padStart(2, '0');
    setVertices([...vertices, { nome: `V${num}`, x: '', y: '', tipo: 'M', confrontante: '', tipoDivisa: 'Linha seca' }]);
  };

  const removeVertice = (idx) => {
    if (vertices.length <= 3) return;
    setVertices(vertices.filter((_, i) => i !== idx));
  };

  const updateVertice = (idx, field, value) => {
    const upd = [...vertices];
    upd[idx][field] = value;
    setVertices(upd);
  };

  const gerar = async () => {
    setLoading(true);
    setErro('');
    setResultado(null);
    try {
      const body = {
        template, imovel, proprietario, responsavel, opcoes,
        vertices: vertices.map(v => ({ ...v, x: parseFloat(v.x) || 0, y: parseFloat(v.y) || 0 }))
      };
      const res = await fetch('http://localhost:3001/api/memorial/gerar', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) { setResultado(data.data); }
      else { setErro(data.error || 'Erro ao gerar memorial'); }
    } catch (error) {
      setErro('Erro de conexão com o servidor.');
    } finally { setLoading(false); }
  };

  const copiar = () => {
    if (!resultado?.texto) return;
    navigator.clipboard.writeText(resultado.texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const exportar = () => {
    if (!resultado?.texto) return;
    const blob = new Blob([resultado.texto], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `memorial_${template}_${new Date().toISOString().slice(0,10)}.txt`;
    a.click();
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
          <FileText size={28} /> Memorial Descritivo
        </h1>
        <p>Geração de memoriais descritivos profissionais — INCRA/SIGEF</p>
      </div>

      {/* Template */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Template</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {TEMPLATES.map(t => (
            <div key={t.id} onClick={() => setTemplate(t.id)}
              style={{ padding: '1rem', borderRadius: '0.75rem', cursor: 'pointer', transition: 'all 0.2s',
                border: template === t.id ? '2px solid var(--primary)' : '2px solid var(--border-color)',
                background: template === t.id ? 'rgba(59,130,246,0.1)' : 'var(--bg-card)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.label}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{t.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dados do Imóvel e Proprietário */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Dados do Imóvel</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[['nome','Denominação'],['matricula','Matrícula'],['comarca','Comarca'],['municipio','Município'],['uf','UF'],['cartorio','Cartório']].map(([k,l]) => (
              <div key={k}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l}</label>
                <input style={inputStyle} value={imovel[k]} onChange={e => setImovel({...imovel, [k]: e.target.value})} />
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Proprietário e RT</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[['nome','Nome Proprietário','proprietario'],['cpf','CPF','proprietario'],['rg','RG','proprietario']].map(([k,l,g]) => (
              <div key={k+g}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l}</label>
                <input style={inputStyle} value={proprietario[k]} onChange={e => setProprietario({...proprietario, [k]: e.target.value})} />
              </div>
            ))}
            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }} />
            {[['nome','Nome RT'],['crea','CREA/CAU'],['art','ART/RRT']].map(([k,l]) => (
              <div key={k+'rt'}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l}</label>
                <input style={inputStyle} value={responsavel[k]} onChange={e => setResponsavel({...responsavel, [k]: e.target.value})} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Vértices */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>Vértices ({vertices.length})</h3>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Datum:</label>
            <select style={{ ...inputStyle, width: '150px' }} value={opcoes.datum} onChange={e => setOpcoes({...opcoes, datum: e.target.value})}>
              <option>SIRGAS 2000</option><option>SAD 69</option><option>WGS 84</option>
            </select>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>Fuso:</label>
            <select style={{ ...inputStyle, width: '80px' }} value={opcoes.fuso} onChange={e => setOpcoes({...opcoes, fuso: e.target.value})}>
              {['18S','19S','20S','21S','22S','23S','24S','25S'].map(f => <option key={f}>{f}</option>)}
            </select>
            <button className="btn-primary" onClick={addVertice} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 1rem', fontSize: '0.85rem', marginLeft: '0.5rem' }}>
              <Plus size={16} /> Vértice
            </button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '0.5rem', textAlign: 'left', color: 'var(--text-muted)' }}>Nome</th>
                <th style={{ padding: '0.5rem', textAlign: 'right', color: 'var(--text-muted)' }}>E (m)</th>
                <th style={{ padding: '0.5rem', textAlign: 'right', color: 'var(--text-muted)' }}>N (m)</th>
                <th style={{ padding: '0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>Tipo</th>
                <th style={{ padding: '0.5rem', textAlign: 'left', color: 'var(--text-muted)' }}>Confrontante</th>
                <th style={{ padding: '0.5rem', textAlign: 'left', color: 'var(--text-muted)' }}>Tipo Divisa</th>
                <th style={{ padding: '0.5rem', width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {vertices.map((v, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.3rem' }}><input style={{ ...inputStyle, width: '70px' }} value={v.nome} onChange={e => updateVertice(i, 'nome', e.target.value)} /></td>
                  <td style={{ padding: '0.3rem' }}><input style={{ ...inputStyle, textAlign: 'right' }} type="number" step="0.0001" placeholder="E" value={v.x} onChange={e => updateVertice(i, 'x', e.target.value)} /></td>
                  <td style={{ padding: '0.3rem' }}><input style={{ ...inputStyle, textAlign: 'right' }} type="number" step="0.0001" placeholder="N" value={v.y} onChange={e => updateVertice(i, 'y', e.target.value)} /></td>
                  <td style={{ padding: '0.3rem' }}><select style={{ ...inputStyle, width: '55px' }} value={v.tipo} onChange={e => updateVertice(i, 'tipo', e.target.value)}>{TIPOS_VERTICE.map(t => <option key={t}>{t}</option>)}</select></td>
                  <td style={{ padding: '0.3rem' }}><input style={inputStyle} placeholder="Nome confrontante" value={v.confrontante} onChange={e => updateVertice(i, 'confrontante', e.target.value)} /></td>
                  <td style={{ padding: '0.3rem' }}><select style={{ ...inputStyle, fontSize: '0.8rem' }} value={v.tipoDivisa} onChange={e => updateVertice(i, 'tipoDivisa', e.target.value)}>{TIPOS_DIVISA.map(t => <option key={t}>{t}</option>)}</select></td>
                  <td style={{ padding: '0.3rem' }}><button onClick={() => removeVertice(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Botões */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="btn-primary" onClick={gerar} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem', fontSize: '1rem', fontWeight: 600 }}>
          <Eye size={20} /> {loading ? 'Gerando...' : 'Gerar Memorial'}
        </button>
        {resultado && (
          <>
            <button className="btn-outline" onClick={copiar} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {copiado ? <><CheckCircle size={16} /> Copiado!</> : <><Copy size={16} /> Copiar</>}
            </button>
            <button className="btn-outline" onClick={exportar} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Download size={16} /> Exportar TXT
            </button>
          </>
        )}
      </div>

      {erro && (
        <div className="card" style={{ borderLeft: '4px solid #ef4444', marginBottom: '1.5rem', background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
          <strong>{erro}</strong>
        </div>
      )}

      {/* Resultado */}
      {resultado && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Memorial Gerado — {TEMPLATES.find(t => t.id === template)?.label}</h3>
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--accent)' }}>Área: {resultado.geometria?.areaStr}</span>
              <span style={{ color: 'var(--primary)' }}>Perímetro: {resultado.geometria?.perimetro?.toFixed(2)} m</span>
              <span style={{ color: 'var(--secondary)' }}>{resultado.geometria?.numVertices} vértices</span>
            </div>
          </div>
          <pre style={{ background: 'var(--bg-input)', padding: '1.5rem', borderRadius: '0.5rem', overflow: 'auto', fontSize: '0.8rem', lineHeight: 1.6, fontFamily: '"Cascadia Code", "Fira Code", monospace', whiteSpace: 'pre-wrap' }}>
            {resultado.texto}
          </pre>
        </div>
      )}
    </div>
  );
}
