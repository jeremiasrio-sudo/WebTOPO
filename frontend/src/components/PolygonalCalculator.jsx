import { useState } from 'react';
import { Calculator, Plus, Trash2, Play, FileText, Download, AlertTriangle, CheckCircle } from 'lucide-react';

const CLASSES = [
  { id: 'classe_I', label: 'Classe I - Alta Precisão (3"√n)' },
  { id: 'classe_II', label: 'Classe II - Média Precisão (5"√n)' },
  { id: 'classe_III', label: 'Classe III - Baixa Precisão (10"√n)' },
  { id: 'rural_sigef', label: 'Rural/SIGEF (15"√n)' }
];

const TIPOS = [
  { id: 'fechada', label: 'Fechada' },
  { id: 'enquadrada', label: 'Enquadrada (Aberta orientada)' },
  { id: 'aberta', label: 'Aberta (Sem controle)' }
];

export default function PolygonalCalculator() {
  const [tipo, setTipo] = useState('fechada');
  const [classe, setClasse] = useState('classe_II');
  const [metodo, setMetodo] = useState('bowditch');
  const [pontoInicial, setPontoInicial] = useState({ nome: 'E1', x: '', y: '' });
  const [pontoFinal, setPontoFinal] = useState({ nome: '', x: '', y: '' });
  const [azInicialGMS, setAzInicialGMS] = useState({ g: '', m: '', s: '' });
  const [azFinalGMS, setAzFinalGMS] = useState({ g: '', m: '', s: '' });
  const [estacoes, setEstacoes] = useState([
    { nome: 'E2', anguloHz: '', distHorizontal: '' },
    { nome: 'E3', anguloHz: '', distHorizontal: '' },
    { nome: 'E4', anguloHz: '', distHorizontal: '' }
  ]);
  const [resultado, setResultado] = useState(null);
  const [relatorio, setRelatorio] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const addEstacao = () => {
    const num = estacoes.length + 2;
    setEstacoes([...estacoes, { nome: `E${num}`, anguloHz: '', distHorizontal: '' }]);
  };

  const removeEstacao = (idx) => {
    if (estacoes.length <= 2) return;
    setEstacoes(estacoes.filter((_, i) => i !== idx));
  };

  const updateEstacao = (idx, field, value) => {
    const updated = [...estacoes];
    updated[idx][field] = value;
    setEstacoes(updated);
  };

  const gmsToDecimal = (gms) => {
    const g = parseFloat(gms.g) || 0;
    const m = parseFloat(gms.m) || 0;
    const s = parseFloat(gms.s) || 0;
    return g + m / 60 + s / 3600;
  };

  const calcular = async () => {
    setLoading(true);
    setErro('');
    setResultado(null);
    setRelatorio('');

    try {
      const body = {
        tipo, metodoAjuste: metodo, classe,
        pontoInicial: { nome: pontoInicial.nome, x: parseFloat(pontoInicial.x), y: parseFloat(pontoInicial.y) },
        azInicialConhecido: gmsToDecimal(azInicialGMS),
        estacoes: estacoes.map(e => ({
          nome: e.nome,
          anguloHz: parseFloat(e.anguloHz) || 0,
          distHorizontal: parseFloat(e.distHorizontal) || 0
        }))
      };

      if (tipo === 'enquadrada') {
        body.pontoFinal = { nome: pontoFinal.nome, x: parseFloat(pontoFinal.x), y: parseFloat(pontoFinal.y) };
        body.azFinalConhecido = gmsToDecimal(azFinalGMS);
      }

      const res = await fetch('http://localhost:3001/api/poligonal/calcular', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (data.success) {
        setResultado(data.data);
        setRelatorio(data.relatorio);
      } else {
        setErro(data.error || 'Erro no cálculo');
        if (data.data) setResultado(data.data);
      }
    } catch (error) {
      setErro('Erro de conexão com o servidor. Verifique se a API está rodando.');
    } finally {
      setLoading(false);
    }
  };

  const exportarRelatorio = () => {
    if (!relatorio) return;
    const blob = new Blob([relatorio], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poligonal_${new Date().toISOString().slice(0,10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputStyle = {
    width: '100%', padding: '0.5rem 0.75rem',
    background: 'var(--bg-input)', border: '1px solid var(--border-color)',
    borderRadius: '0.5rem', color: 'var(--text-main)', fontSize: '0.875rem'
  };

  const smallInputStyle = { ...inputStyle, width: '80px', textAlign: 'center' };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calculator size={28} /> Cálculo de Poligonal
        </h1>
        <p>Cálculo e ajustamento de poligonais topográficas — NBR 13133</p>
      </div>

      {/* Config */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Configuração</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Tipo</label>
            <select style={inputStyle} value={tipo} onChange={e => setTipo(e.target.value)}>
              {TIPOS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Classe / Tolerância</label>
            <select style={inputStyle} value={classe} onChange={e => setClasse(e.target.value)}>
              {CLASSES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Método de Ajuste</label>
            <select style={inputStyle} value={metodo} onChange={e => setMetodo(e.target.value)}>
              <option value="bowditch">Bowditch (proporcional distâncias)</option>
              <option value="transito">Trânsito (proporcional projeções)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Pontos de Referência */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Pontos de Referência</h3>
        <div style={{ display: 'grid', gridTemplateColumns: tipo === 'enquadrada' ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
          <div>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>Ponto Inicial</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Nome</label>
                <input style={inputStyle} value={pontoInicial.nome} onChange={e => setPontoInicial({...pontoInicial, nome: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>E (m)</label>
                <input style={inputStyle} type="number" step="0.0001" value={pontoInicial.x} onChange={e => setPontoInicial({...pontoInicial, x: e.target.value})} placeholder="500000.0000" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>N (m)</label>
                <input style={inputStyle} type="number" step="0.0001" value={pontoInicial.y} onChange={e => setPontoInicial({...pontoInicial, y: e.target.value})} placeholder="7500000.0000" />
              </div>
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Azimute Inicial (G° M' S")</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input style={smallInputStyle} type="number" placeholder="G" value={azInicialGMS.g} onChange={e => setAzInicialGMS({...azInicialGMS, g: e.target.value})} />
                <span>°</span>
                <input style={smallInputStyle} type="number" placeholder="M" value={azInicialGMS.m} onChange={e => setAzInicialGMS({...azInicialGMS, m: e.target.value})} />
                <span>'</span>
                <input style={smallInputStyle} type="number" step="0.01" placeholder="S" value={azInicialGMS.s} onChange={e => setAzInicialGMS({...azInicialGMS, s: e.target.value})} />
                <span>"</span>
              </div>
            </div>
          </div>

          {tipo === 'enquadrada' && (
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--secondary)' }}>Ponto Final</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Nome</label>
                  <input style={inputStyle} value={pontoFinal.nome} onChange={e => setPontoFinal({...pontoFinal, nome: e.target.value})} />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>E (m)</label>
                  <input style={inputStyle} type="number" step="0.0001" value={pontoFinal.x} onChange={e => setPontoFinal({...pontoFinal, x: e.target.value})} />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>N (m)</label>
                  <input style={inputStyle} type="number" step="0.0001" value={pontoFinal.y} onChange={e => setPontoFinal({...pontoFinal, y: e.target.value})} />
                </div>
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Azimute Final (G° M' S")</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input style={smallInputStyle} type="number" placeholder="G" value={azFinalGMS.g} onChange={e => setAzFinalGMS({...azFinalGMS, g: e.target.value})} />
                  <span>°</span>
                  <input style={smallInputStyle} type="number" placeholder="M" value={azFinalGMS.m} onChange={e => setAzFinalGMS({...azFinalGMS, m: e.target.value})} />
                  <span>'</span>
                  <input style={smallInputStyle} type="number" step="0.01" placeholder="S" value={azFinalGMS.s} onChange={e => setAzFinalGMS({...azFinalGMS, s: e.target.value})} />
                  <span>"</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Estações */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>Estações ({estacoes.length})</h3>
          <button className="btn-primary" onClick={addEstacao} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            <Plus size={16} /> Adicionar
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>#</th>
                <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Nome</th>
                <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ângulo Hz (graus dec.)</th>
                <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dist. Horizontal (m)</th>
                <th style={{ padding: '0.5rem', width: '40px' }}></th>
              </tr>
            </thead>
            <tbody>
              {estacoes.map((est, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{i + 1}</td>
                  <td style={{ padding: '0.4rem' }}>
                    <input style={{ ...inputStyle, width: '100px' }} value={est.nome} onChange={e => updateEstacao(i, 'nome', e.target.value)} />
                  </td>
                  <td style={{ padding: '0.4rem' }}>
                    <input style={{ ...inputStyle, textAlign: 'right' }} type="number" step="0.0001" placeholder="180.0000" value={est.anguloHz} onChange={e => updateEstacao(i, 'anguloHz', e.target.value)} />
                  </td>
                  <td style={{ padding: '0.4rem' }}>
                    <input style={{ ...inputStyle, textAlign: 'right' }} type="number" step="0.001" placeholder="0.000" value={est.distHorizontal} onChange={e => updateEstacao(i, 'distHorizontal', e.target.value)} />
                  </td>
                  <td style={{ padding: '0.4rem' }}>
                    <button onClick={() => removeEstacao(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '0.25rem' }}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Botões */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="btn-primary" onClick={calcular} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem', fontSize: '1rem', fontWeight: 600 }}>
          <Play size={20} /> {loading ? 'Calculando...' : 'Calcular Poligonal'}
        </button>
        {relatorio && (
          <button className="btn-outline" onClick={exportarRelatorio} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={18} /> Exportar Relatório
          </button>
        )}
      </div>

      {/* Erro */}
      {erro && (
        <div className="card" style={{ borderLeft: '4px solid #ef4444', marginBottom: '1.5rem', background: 'rgba(239,68,68,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
            <AlertTriangle size={20} /> <strong>{erro}</strong>
          </div>
        </div>
      )}

      {/* Resultado */}
      {resultado && resultado.resumo && (
        <>
          {/* Cards resumo */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="card glass-panel" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Comprimento</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{resultado.resumo.comprimentoTotal?.toFixed(3)} m</div>
            </div>
            <div className="card glass-panel" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Erro Angular</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: resultado.angular?.aprovado ? 'var(--accent)' : '#ef4444' }}>
                {resultado.resumo.erroAngular}
              </div>
            </div>
            <div className="card glass-panel" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Precisão Linear</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: resultado.linear?.aprovado ? 'var(--accent)' : '#ef4444' }}>
                {resultado.resumo.precisao}
              </div>
            </div>
            <div className="card glass-panel" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Resultado</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: resultado.resumo.aprovadoGeral ? 'var(--accent)' : '#ef4444' }}>
                {resultado.resumo.aprovadoGeral ? <><CheckCircle size={20}/> APROVADA</> : <><AlertTriangle size={20}/> REPROVADA</>}
              </div>
            </div>
          </div>

          {/* Tabela de coordenadas */}
          {resultado.coordenadas && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={20} /> Coordenadas Ajustadas
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                      <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem' }}>Estação</th>
                      <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem' }}>E (m)</th>
                      <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem' }}>N (m)</th>
                      <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem' }}>Azimute</th>
                      <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem' }}>Dist. (m)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.coordenadas.map((c, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '0.5rem', fontWeight: 600 }}>{c.nome}</td>
                        <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>{c.x?.toFixed(4)}</td>
                        <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>{c.y?.toFixed(4)}</td>
                        <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace', fontSize: '0.85rem' }}>{c.azimuteChegadaStr || '—'}</td>
                        <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>{c.distancia?.toFixed(3) || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Relatório texto */}
          {relatorio && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Relatório Completo</h3>
              <pre style={{ background: 'var(--bg-input)', padding: '1.5rem', borderRadius: '0.5rem', overflow: 'auto', fontSize: '0.8rem', lineHeight: 1.6, fontFamily: '"Cascadia Code", "Fira Code", monospace', whiteSpace: 'pre-wrap' }}>
                {relatorio}
              </pre>
            </div>
          )}
        </>
      )}
    </div>
  );
}
