import { useState } from 'react';
import { Ruler, Plus, Trash2, Play, Download, CheckCircle, AlertTriangle, ArrowDown } from 'lucide-react';

export default function NivelamentoCalculator() {
  const [tipo, setTipo] = useState('geometrico');
  const [rnInicial, setRnInicial] = useState({ nome: 'RN1', cota: '' });
  const [rnFinal, setRnFinal] = useState({ nome: '', cota: '' });
  const [leituras, setLeituras] = useState([
    { estacao: '1', re: '', vante: '', pi: '' },
    { estacao: '2', re: '', vante: '', pi: '' },
    { estacao: '3', re: '', vante: '', pi: '' }
  ]);
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState('');

  const addLeitura = () => {
    const n = leituras.length + 1;
    setLeituras([...leituras, { estacao: String(n), re: '', vante: '', pi: '' }]);
  };

  const removeLeitura = (i) => {
    if (leituras.length <= 2) return;
    setLeituras(leituras.filter((_, idx) => idx !== i));
  };

  const update = (i, field, value) => {
    const u = [...leituras];
    u[i][field] = value;
    setLeituras(u);
  };

  const calcular = () => {
    setErro('');
    setResultado(null);

    const cotaIni = parseFloat(rnInicial.cota);
    if (isNaN(cotaIni)) { setErro('Cota inicial obrigatória'); return; }

    const dados = leituras.map(l => ({
      estacao: l.estacao,
      re: parseFloat(l.re) || 0,
      vante: parseFloat(l.vante) || 0,
      pi: l.pi || ''
    }));

    // Cálculo de nivelamento geométrico
    const pontos = [];
    let cotaAtual = cotaIni;
    let somaRe = 0, somaVante = 0;
    let AI = cotaAtual + dados[0].re; // Altura do Instrumento

    pontos.push({
      estacao: rnInicial.nome,
      re: dados[0].re,
      vante: null,
      AI: parseFloat(AI.toFixed(4)),
      cota: cotaAtual,
      dn: null
    });

    somaRe += dados[0].re;

    for (let i = 1; i < dados.length; i++) {
      const d = dados[i];
      
      // Cota do ponto = AI anterior - leitura de vante
      const cotaPonto = AI - d.vante;
      const dn = cotaPonto - cotaAtual;
      
      somaVante += d.vante;

      const ponto = {
        estacao: d.estacao,
        re: d.re || null,
        vante: d.vante,
        AI: null,
        cota: parseFloat(cotaPonto.toFixed(4)),
        dn: parseFloat(dn.toFixed(4))
      };

      // Se tem ré, é ponto de mudança (recalcula AI)
      if (d.re > 0) {
        AI = cotaPonto + d.re;
        ponto.AI = parseFloat(AI.toFixed(4));
        somaRe += d.re;
      }

      cotaAtual = cotaPonto;
      pontos.push(ponto);
    }

    // Verificação de fechamento
    const cotaFinal = rnFinal.cota ? parseFloat(rnFinal.cota) : null;
    const dnTotal = cotaAtual - cotaIni;
    let erroFechamento = null;
    let tolerancia = null;
    let aprovado = true;

    if (cotaFinal !== null && !isNaN(cotaFinal)) {
      erroFechamento = cotaAtual - cotaFinal;
      // Tolerância: 12mm√K (onde K = distância em km, estimada pelo nº de estações * 50m)
      const distKm = (leituras.length * 50) / 1000;
      tolerancia = 0.012 * Math.sqrt(distKm);
      aprovado = Math.abs(erroFechamento) <= tolerancia;
    }

    setResultado({
      pontos,
      somaRe: parseFloat(somaRe.toFixed(4)),
      somaVante: parseFloat(somaVante.toFixed(4)),
      dnTotal: parseFloat(dnTotal.toFixed(4)),
      erroFechamento: erroFechamento !== null ? parseFloat(erroFechamento.toFixed(4)) : null,
      tolerancia: tolerancia !== null ? parseFloat(tolerancia.toFixed(4)) : null,
      aprovado,
      cotaFinal: cotaAtual
    });
  };

  const exportar = () => {
    if (!resultado) return;
    const lines = ['CADERNETA DE NIVELAMENTO GEOMÉTRICO', '═'.repeat(60), ''];
    lines.push(`RN Inicial: ${rnInicial.nome} — Cota: ${rnInicial.cota} m`);
    if (rnFinal.cota) lines.push(`RN Final: ${rnFinal.nome} — Cota: ${rnFinal.cota} m`);
    lines.push('');
    const hdr = `${'Estação'.padEnd(10)} ${'Ré'.padStart(8)} ${'Vante'.padStart(8)} ${'AI'.padStart(10)} ${'Cota'.padStart(12)} ${'DN'.padStart(8)}`;
    lines.push(hdr);
    lines.push('─'.repeat(hdr.length));
    resultado.pontos.forEach(p => {
      lines.push(`${(p.estacao||'').padEnd(10)} ${(p.re !== null ? p.re.toFixed(3) : '').padStart(8)} ${(p.vante !== null ? p.vante.toFixed(3) : '').padStart(8)} ${(p.AI !== null ? p.AI.toFixed(4) : '').padStart(10)} ${p.cota.toFixed(4).padStart(12)} ${(p.dn !== null ? p.dn.toFixed(4) : '').padStart(8)}`);
    });
    lines.push('─'.repeat(hdr.length));
    lines.push(`Σ Ré = ${resultado.somaRe.toFixed(3)} | Σ Vante = ${resultado.somaVante.toFixed(3)} | DN Total = ${resultado.dnTotal.toFixed(4)} m`);
    if (resultado.erroFechamento !== null) {
      lines.push(`Erro de Fechamento: ${resultado.erroFechamento.toFixed(4)} m | Tolerância: ±${resultado.tolerancia.toFixed(4)} m`);
      lines.push(`Status: ${resultado.aprovado ? 'APROVADO' : 'REPROVADO'}`);
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'nivelamento.txt'; a.click();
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
          <ArrowDown size={28} /> Nivelamento Geométrico
        </h1>
        <p>Caderneta de nivelamento com verificação de fechamento</p>
      </div>

      {/* RNs */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Referências de Nível</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>RN de Partida *</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Nome</label>
                <input style={inputStyle} value={rnInicial.nome} onChange={e => setRnInicial({...rnInicial, nome: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cota (m)</label>
                <input style={inputStyle} type="number" step="0.0001" placeholder="100.0000" value={rnInicial.cota} onChange={e => setRnInicial({...rnInicial, cota: e.target.value})} />
              </div>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', marginBottom: '0.5rem' }}>RN de Chegada (opcional)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Nome</label>
                <input style={inputStyle} value={rnFinal.nome} onChange={e => setRnFinal({...rnFinal, nome: e.target.value})} placeholder="RN2" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cota conhecida (m)</label>
                <input style={inputStyle} type="number" step="0.0001" placeholder="Para verificação" value={rnFinal.cota} onChange={e => setRnFinal({...rnFinal, cota: e.target.value})} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leituras */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>Caderneta ({leituras.length} leituras)</h3>
          <button className="btn-primary" onClick={addLeitura} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            <Plus size={16} /> Leitura
          </button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
              <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>#</th>
              <th style={{ padding: '0.5rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Estação / PI</th>
              <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Ré (m)</th>
              <th style={{ padding: '0.5rem', textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Vante (m)</th>
              <th style={{ padding: '0.5rem', width: '40px' }}></th>
            </tr>
          </thead>
          <tbody>
            {leituras.map((l, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.4rem', color: 'var(--text-muted)' }}>{i + 1}</td>
                <td style={{ padding: '0.4rem' }}><input style={{ ...inputStyle, width: '120px' }} value={l.estacao} onChange={e => update(i, 'estacao', e.target.value)} /></td>
                <td style={{ padding: '0.4rem' }}><input style={{ ...inputStyle, textAlign: 'right' }} type="number" step="0.001" placeholder={i === 0 ? 'Obrigatório' : 'Se mudança'} value={l.re} onChange={e => update(i, 're', e.target.value)} /></td>
                <td style={{ padding: '0.4rem' }}><input style={{ ...inputStyle, textAlign: 'right' }} type="number" step="0.001" placeholder={i === 0 ? '—' : 'Obrigatório'} value={l.vante} disabled={i === 0} onChange={e => update(i, 'vante', e.target.value)} /></td>
                <td style={{ padding: '0.4rem' }}><button onClick={() => removeLeitura(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><Trash2 size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Botões */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="btn-primary" onClick={calcular} style={{ padding: '0.75rem 2rem', fontSize: '1rem', fontWeight: 600 }}>
          <Play size={20} /> Calcular Nivelamento
        </button>
        {resultado && (
          <button className="btn-outline" onClick={exportar}><Download size={16} /> Exportar</button>
        )}
      </div>

      {erro && (
        <div className="card" style={{ borderLeft: '4px solid #ef4444', marginBottom: '1.5rem', background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
          <strong>{erro}</strong>
        </div>
      )}

      {/* Resultado */}
      {resultado && (
        <>
          {/* Cards resumo */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="card glass-panel" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>DN Total</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{resultado.dnTotal.toFixed(4)} m</div>
            </div>
            <div className="card glass-panel" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cota Final</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{resultado.cotaFinal.toFixed(4)} m</div>
            </div>
            <div className="card glass-panel" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Σ Ré / Σ Vante</div>
              <div style={{ fontSize: '1rem', fontWeight: 600 }}>{resultado.somaRe.toFixed(3)} / {resultado.somaVante.toFixed(3)}</div>
            </div>
            {resultado.erroFechamento !== null && (
              <div className="card glass-panel" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fechamento</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem',
                  color: resultado.aprovado ? 'var(--accent)' : '#ef4444' }}>
                  {resultado.aprovado ? <CheckCircle size={18}/> : <AlertTriangle size={18}/>}
                  {resultado.erroFechamento.toFixed(4)} m
                </div>
              </div>
            )}
          </div>

          {/* Tabela resultado */}
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Caderneta Calculada</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                    <th style={{ padding: '0.5rem', textAlign: 'left' }}>Estação</th>
                    <th style={{ padding: '0.5rem', textAlign: 'right' }}>Ré</th>
                    <th style={{ padding: '0.5rem', textAlign: 'right' }}>Vante</th>
                    <th style={{ padding: '0.5rem', textAlign: 'right' }}>AI</th>
                    <th style={{ padding: '0.5rem', textAlign: 'right' }}>Cota (m)</th>
                    <th style={{ padding: '0.5rem', textAlign: 'right' }}>DN (m)</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.pontos.map((p, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.5rem', fontWeight: 600 }}>{p.estacao}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>{p.re !== null ? p.re.toFixed(3) : ''}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace' }}>{p.vante !== null ? p.vante.toFixed(3) : ''}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace', color: 'var(--primary)' }}>{p.AI !== null ? p.AI.toFixed(4) : ''}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>{p.cota.toFixed(4)}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'right', fontFamily: 'monospace', color: p.dn > 0 ? 'var(--accent)' : p.dn < 0 ? '#ef4444' : '' }}>{p.dn !== null ? (p.dn > 0 ? '+' : '') + p.dn.toFixed(4) : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
