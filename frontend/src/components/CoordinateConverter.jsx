import { useState } from 'react';
import { ArrowLeftRight, Copy, CheckCircle, RotateCcw, Globe } from 'lucide-react';

const FUSOS = ['18S','19S','20S','21S','22S','23S','24S','25S'];
const DATUMS = ['SIRGAS2000', 'WGS84', 'SAD69'];

export default function CoordinateConverter() {
  const [direction, setDirection] = useState('geo2utm');
  const [fuso, setFuso] = useState('22S');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [easting, setEasting] = useState('');
  const [northing, setNorthing] = useState('');
  const [resultado, setResultado] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [loading, setLoading] = useState(false);

  const converter = async () => {
    setLoading(true);
    try {
      const body = { direction, zone: fuso };
      if (direction === 'geo2utm') {
        body.lat = parseFloat(lat);
        body.lon = parseFloat(lon);
      } else {
        body.easting = parseFloat(easting);
        body.northing = parseFloat(northing);
      }
      const res = await fetch('http://localhost:3001/api/coordenadas/converter', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) setResultado(data.data);
    } catch(e) {
      console.error(e);
    } finally { setLoading(false); }
  };

  const copiar = (text) => {
    navigator.clipboard.writeText(text);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  };

  const inputStyle = {
    width: '100%', padding: '0.75rem',
    background: 'var(--bg-input)', border: '1px solid var(--border-color)',
    borderRadius: '0.5rem', color: 'var(--text-main)', fontSize: '1rem'
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Globe size={28} /> Conversão de Coordenadas
        </h1>
        <p>Conversão entre sistemas UTM e Geográfico — SIRGAS 2000</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Entrada */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>{direction === 'geo2utm' ? 'Geográficas (Lat/Lon)' : 'UTM (E/N)'}</h3>
          {direction === 'geo2utm' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Latitude (graus decimais)</label>
                <input style={inputStyle} type="number" step="0.000001" placeholder="-23.550520" value={lat} onChange={e => setLat(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Longitude (graus decimais)</label>
                <input style={inputStyle} type="number" step="0.000001" placeholder="-46.633309" value={lon} onChange={e => setLon(e.target.value)} />
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Easting (m)</label>
                <input style={inputStyle} type="number" step="0.0001" placeholder="500000.0000" value={easting} onChange={e => setEasting(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Northing (m)</label>
                <input style={inputStyle} type="number" step="0.0001" placeholder="7500000.0000" value={northing} onChange={e => setNorthing(e.target.value)} />
              </div>
            </div>
          )}
          <div style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' }}>Fuso UTM</label>
            <select style={inputStyle} value={fuso} onChange={e => setFuso(e.target.value)}>
              {FUSOS.map(f => <option key={f}>{f}</option>)}
            </select>
          </div>
        </div>

        {/* Botão trocar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '3rem' }}>
          <button className="btn-primary" onClick={converter} disabled={loading}
            style={{ padding: '1rem 1.5rem', fontSize: '1rem', fontWeight: 600 }}>
            {loading ? '...' : 'Converter'}
          </button>
          <button className="btn-outline" onClick={() => { setDirection(d => d === 'geo2utm' ? 'utm2geo' : 'geo2utm'); setResultado(null); }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
            <ArrowLeftRight size={18} /> Inverter
          </button>
        </div>

        {/* Resultado */}
        <div className="card" style={{ background: resultado ? 'rgba(16,185,129,0.05)' : undefined }}>
          <h3 style={{ marginBottom: '1rem' }}>{direction === 'geo2utm' ? 'UTM (E/N)' : 'Geográficas (Lat/Lon)'}</h3>
          {resultado ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {direction === 'geo2utm' ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Easting</div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'monospace' }}>{resultado.easting?.toFixed(4)} m</div>
                    </div>
                    <button onClick={() => copiar(resultado.easting?.toFixed(4))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}>
                      {copiado ? <CheckCircle size={18} /> : <Copy size={18} />}
                    </button>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Northing</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'monospace' }}>{resultado.northing?.toFixed(4)} m</div>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fuso: {resultado.zone} | Hemisfério: {resultado.hemisphere}</div>
                </>
              ) : (
                <>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Latitude</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'monospace' }}>{resultado.latitude?.toFixed(8)}°</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Longitude</div>
                    <div style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'monospace' }}>{resultado.longitude?.toFixed(8)}°</div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              Resultado aparecerá aqui
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
