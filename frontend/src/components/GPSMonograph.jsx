import { useState, useCallback, useRef } from 'react';
import { jsPDF } from "jspdf";
import { Download, Camera, MapPin, Target, Activity, FileText } from 'lucide-react';

export default function GPSMonograph() {
  const [monographData, setMonographData] = useState({
    verticeId: '',
    dataOcupacao: new Date().toISOString().split('T')[0],
    metodo: 'Estático Rápido',
    responsavel: '',
    crea: '',
    
    // Coordenadas
    latitude: '',
    longitude: '',
    altitudeOrtometrica: '',
    altitudeGeometrica: '',
    
    // Sigmas
    sigmaLat: '0.005',
    sigmaLon: '0.005',
    sigmaAlt: '0.015',
    
    // Configurações Receptor
    receptor: 'Leica GS15',
    antena: 'LEIGS15',
    alturaAntena: '2.000',
    pdop: '1.5',
    epocas: '1800',
    
    // Imagens
    fotoLocal: null,
    croqui: null
  });

  const exportPDF = useCallback(() => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    // Cabeçalho
    pdf.setFillColor(25, 118, 210);
    pdf.rect(0, 0, 210, 30, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(22);
    pdf.text('MONOGRAFIA DE VÉRTICE GPS', 105, 20, { align: 'center' });
    
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(14);
    
    let y = 45;
    
    // Identificação
    pdf.setFont(undefined, 'bold');
    pdf.text('1. IDENTIFICAÇÃO DO VÉRTICE', 15, y);
    pdf.setFont(undefined, 'normal');
    pdf.setFontSize(12);
    y += 10;
    pdf.text(`Nome/Código: ${monographData.verticeId}`, 15, y);
    pdf.text(`Data da Ocupação: ${new Date(monographData.dataOcupacao).toLocaleDateString('pt-BR')}`, 110, y);
    y += 8;
    pdf.text(`Método de Posicionamento: ${monographData.metodo}`, 15, y);
    
    y += 15;
    
    // Coordenadas
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('2. COORDENADAS GEODÉSICAS (SIRGAS 2000)', 15, y);
    pdf.setFont(undefined, 'normal');
    pdf.setFontSize(12);
    y += 10;
    pdf.text(`Latitude: ${monographData.latitude}`, 15, y);
    pdf.text(`± ${monographData.sigmaLat} m`, 110, y);
    y += 8;
    pdf.text(`Longitude: ${monographData.longitude}`, 15, y);
    pdf.text(`± ${monographData.sigmaLon} m`, 110, y);
    y += 8;
    pdf.text(`Altitude Ortométrica: ${monographData.altitudeOrtometrica} m`, 15, y);
    pdf.text(`± ${monographData.sigmaAlt} m`, 110, y);
    
    y += 15;
    
    // Rastreio
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('3. INFORMAÇÕES DE RASTREIO', 15, y);
    pdf.setFont(undefined, 'normal');
    pdf.setFontSize(12);
    y += 10;
    pdf.text(`Receptor: ${monographData.receptor}`, 15, y);
    pdf.text(`Antena: ${monographData.antena}`, 110, y);
    y += 8;
    pdf.text(`Altura da Antena: ${monographData.alturaAntena} m`, 15, y);
    pdf.text(`PDOP: ${monographData.pdop}`, 110, y);
    
    y += 15;
    
    // Responsável
    pdf.setFontSize(14);
    pdf.setFont(undefined, 'bold');
    pdf.text('4. RESPONSABILIDADE TÉCNICA', 15, y);
    pdf.setFont(undefined, 'normal');
    pdf.setFontSize(12);
    y += 10;
    pdf.text(`Profissional: ${monographData.responsavel}`, 15, y);
    y += 8;
    pdf.text(`CREA: ${monographData.crea}`, 15, y);
    
    y += 20;
    
    // Placeholder para assinatura
    pdf.line(65, y, 145, y);
    y += 5;
    pdf.setFontSize(10);
    pdf.text(monographData.responsavel || 'Assinatura do Profissional', 105, y, { align: 'center' });
    
    pdf.save(`Monografia_GPS_${monographData.verticeId || 'Vertice'}.pdf`);
  }, [monographData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMonographData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Target className="text-blue-600" />
          Gerador de Monografias GPS
        </h3>
        <button 
          onClick={exportPDF}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
        >
          <Download size={18} />
          Exportar PDF A4
        </button>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Identificação */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-700 flex items-center gap-2 border-b pb-2">
            <FileText size={18} /> Identificação do Vértice
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nome/Código</label>
              <input type="text" name="verticeId" value={monographData.verticeId} onChange={handleChange} className="w-full p-2 border rounded" placeholder="Ex: M-01" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Data</label>
              <input type="date" name="dataOcupacao" value={monographData.dataOcupacao} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Método</label>
            <select name="metodo" value={monographData.metodo} onChange={handleChange} className="w-full p-2 border rounded">
              <option value="Estático">Estático</option>
              <option value="Estático Rápido">Estático Rápido</option>
              <option value="Cinemático (RTK)">Cinemático (RTK)</option>
              <option value="NTRIP">NTRIP</option>
            </select>
          </div>
        </div>

        {/* Coordenadas */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-700 flex items-center gap-2 border-b pb-2">
            <MapPin size={18} /> Coordenadas e Precisões
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Latitude</label>
              <input type="text" name="latitude" value={monographData.latitude} onChange={handleChange} className="w-full p-2 border rounded" placeholder={'-23°30\'15.12345"'} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Sigma Lat (m)</label>
              <input type="text" name="sigmaLat" value={monographData.sigmaLat} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Longitude</label>
              <input type="text" name="longitude" value={monographData.longitude} onChange={handleChange} className="w-full p-2 border rounded" placeholder={'-46°15\'30.54321"'} />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Sigma Lon (m)</label>
              <input type="text" name="sigmaLon" value={monographData.sigmaLon} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Alt. Ortométrica (m)</label>
              <input type="text" name="altitudeOrtometrica" value={monographData.altitudeOrtometrica} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Sigma Alt (m)</label>
              <input type="text" name="sigmaAlt" value={monographData.sigmaAlt} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
          </div>
        </div>

        {/* Equipamento */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-700 flex items-center gap-2 border-b pb-2">
            <Activity size={18} /> Informações de Rastreio
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Receptor GNSS</label>
              <input type="text" name="receptor" value={monographData.receptor} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Modelo Antena</label>
              <input type="text" name="antena" value={monographData.antena} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Altura Antena (m)</label>
              <input type="text" name="alturaAntena" value={monographData.alturaAntena} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">PDOP Médio</label>
              <input type="text" name="pdop" value={monographData.pdop} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
          </div>
        </div>

        {/* Responsável */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-700 flex items-center gap-2 border-b pb-2">
            <Camera size={18} /> Responsabilidade Técnica
          </h4>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nome do Profissional</label>
              <input type="text" name="responsavel" value={monographData.responsavel} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">CREA / Registro</label>
              <input type="text" name="crea" value={monographData.crea} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
