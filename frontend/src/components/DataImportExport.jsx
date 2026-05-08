import { useState, useCallback, useRef } from 'react';
import { Upload, Download, FileText, Database, Map, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * Sistema Avançado de Importação/Exportação de Dados
 * Suporta múltiplos formatos e validação automática
 */
export default function DataImportExport({ 
  onDataImported = null,
  onProjectSaved = null 
}) {
  const [importMode, setImportMode] = useState('file');
  const [exportFormat, setExportFormat] = useState('json');
  const [isProcessing, setIsProcessing] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const [validationResults, setValidationResults] = useState(null);
  const fileInputRef = useRef(null);

  // Formatos suportados
  const SUPPORTED_FORMATS = {
    import: {
      'csv': { label: 'CSV (Pontos)', icon: FileText, description: 'Arquivo CSV com coordenadas' },
      'excel': { label: 'Excel (.xlsx)', icon: FileText, description: 'Planilha Excel estruturada' },
      'dxf': { label: 'DXF AutoCAD', icon: Map, description: 'Desenho técnico DXF' },
      'geojson': { label: 'GeoJSON', icon: Map, description: 'Formato geoespacial' },
      'kml': { label: 'KML Google Earth', icon: Map, description: 'Google Earth KML' },
      'shapefile': { label: 'Shapefile', icon: Database, description: 'ESRI Shapefile' },
      'gpx': { label: 'GPX GPS', icon: Map, description: 'Dados GPS/GPX' },
      'txt': { label: 'Texto Delimitado', icon: FileText, description: 'Arquivo texto customizado' }
    },
    export: {
      'json': { label: 'JSON WebTOPO', icon: Database, description: 'Formato nativo' },
      'csv': { label: 'CSV', icon: FileText, description: 'Planilha compatível' },
      'excel': { label: 'Excel', icon: FileText, description: 'Relatório completo' },
      'dxf': { label: 'DXF', icon: Map, description: 'AutoCAD compatível' },
      'geojson': { label: 'GeoJSON', icon: Map, description: 'GIS/QGIS' },
      'kml': { label: 'KML', icon: Map, description: 'Google Earth' },
      'pdf': { label: 'PDF Relatório', icon: FileText, description: 'Relatório técnico' },
      'memorial': { label: 'Memorial TXT', icon: FileText, description: 'Memorial descritivo' }
    }
  };

  // Validação de dados importados
  const validateImportedData = useCallback((data, format) => {
    const results = {
      valid: true,
      errors: [],
      warnings: [],
      stats: {
        totalPoints: 0,
        validPoints: 0,
        invalidPoints: 0,
        duplicates: 0
      }
    };

    if (!data || !Array.isArray(data)) {
      results.valid = false;
      results.errors.push('Dados inválidos: formato não reconhecido');
      return results;
    }

    results.stats.totalPoints = data.length;

    // Validação de cada ponto
    const seenCoordinates = new Set();
    
    data.forEach((point, index) => {
      let isValid = true;
      const pointErrors = [];

      // Verifica coordenadas obrigatórias
      const x = parseFloat(point.x || point.longitude || point.easting || 0);
      const y = parseFloat(point.y || point.latitude || point.northing || 0);

      if (isNaN(x) || isNaN(y)) {
        isValid = false;
        pointErrors.push('Coordenadas X/Y inválidas');
      }

      // Verifica duplicatas
      const coordKey = `${x.toFixed(6)},${y.toFixed(6)}`;
      if (seenCoordinates.has(coordKey)) {
        results.stats.duplicates++;
        results.warnings.push(`Ponto ${index + 1}: coordenada duplicada`);
      }
      seenCoordinates.add(coordKey);

      // Verifica ID único
      if (!point.id && !point.name) {
        pointErrors.push('ID ou nome não fornecido');
        isValid = false;
      }

      // Verifica código/simbolo
      if (!point.code && !point.symbolId) {
        results.warnings.push(`Ponto ${index + 1}: sem código ou símbolo definido`);
      }

      // Validação de elevação
      if (point.z !== undefined && isNaN(parseFloat(point.z))) {
        pointErrors.push('Elevação (Z) inválida');
        isValid = false;
      }

      if (isValid) {
        results.stats.validPoints++;
      } else {
        results.stats.invalidPoints++;
        results.errors.push(`Ponto ${index + 1}: ${pointErrors.join(', ')}`);
      }
    });

    // Validação geral
    if (results.stats.invalidPoints > 0) {
      results.valid = false;
    }

    if (results.stats.duplicates > results.stats.totalPoints * 0.1) {
      results.warnings.push('Muitas coordenadas duplicadas detectadas');
    }

    if (results.stats.validPoints < 3) {
      results.valid = false;
      results.errors.push('Pelo menos 3 pontos válidos são necessários');
    }

    return results;
  }, []);

  // Processamento de importação
  const processImport = useCallback(async (file, format) => {
    setIsProcessing(true);
    setImportStatus({ type: 'processing', message: 'Processando arquivo...' });

    try {
      let data = null;

      // Simulação de processamento baseado no formato
      await new Promise(resolve => setTimeout(resolve, 1500));

      switch (format) {
        case 'csv':
          data = await processCSVFile(file);
          break;
        case 'excel':
          data = await processExcelFile(file);
          break;
        case 'dxf':
          data = await processDXFFile(file);
          break;
        case 'geojson':
          data = await processGeoJSONFile(file);
          break;
        case 'kml':
          data = await processKMLFile(file);
          break;
        case 'shapefile':
          data = await processShapefileFile(file);
          break;
        case 'gpx':
          data = await processGPXFile(file);
          break;
        case 'txt':
          data = await processTextFile(file);
          break;
        default:
          throw new Error('Formato não suportado');
      }

      // Validação dos dados
      const validation = validateImportedData(data, format);
      setValidationResults(validation);

      if (validation.valid) {
        setImportStatus({ 
          type: 'success', 
          message: `Importação concluída: ${validation.stats.validPoints} pontos válidos` 
        });
        
        if (onDataImported) {
          onDataImported(data, format);
        }
      } else {
        setImportStatus({ 
          type: 'error', 
          message: `Erros encontrados: ${validation.errors.length}` 
        });
      }

    } catch (error) {
      setImportStatus({ 
        type: 'error', 
        message: `Erro na importação: ${error.message}` 
      });
    } finally {
      setIsProcessing(false);
    }
  }, [validateImportedData, onDataImported]);

  // Simuladores de processamento (em implementação real usariam bibliotecas específicas)
  const processCSVFile = async (file) => {
    // Simulação - na implementação real usaría papaparse ou similar
    return [
      { id: 1, name: 'P1', x: 100, y: 200, z: 750.5, code: 'VT_PRINCIPAL' },
      { id: 2, name: 'P2', x: 150, y: 200, z: 751.2, code: 'VT_SECUNDARIO' },
      { id: 3, name: 'P3', x: 150, y: 250, z: 750.8, code: 'VT_AUXILIAR' }
    ];
  };

  const processExcelFile = async (file) => {
    // Simulação - na implementação real usaría xlsx ou exceljs
    return [
      { id: 1, name: 'GPS-01', x: 100, y: 100, z: 750.123, code: 'GPS_1A' },
      { id: 2, name: 'GPS-02', x: 200, y: 100, z: 751.456, code: 'GPS_2A' }
    ];
  };

  const processDXFFile = async (file) => {
    // Simulação - na implementação real usaría dxf-parser
    return [
      { id: 1, name: 'DXF-01', x: 0, y: 0, z: 0, code: 'POSTE' },
      { id: 2, name: 'DXF-02', x: 50, y: 50, z: 0, code: 'ARVORE' }
    ];
  };

  const processGeoJSONFile = async (file) => {
    // Simulação - implementação real com geojson library
    return [
      { id: 1, name: 'GEO-01', x: -46.6333, y: -23.5505, z: 750, code: 'VERTICE_GEODESICO' }
    ];
  };

  const processKMLFile = async (file) => {
    // Simulação - implementação real com xml2js
    return [
      { id: 1, name: 'KML-01', x: -46.6333, y: -23.5505, z: 750, code: 'PONTO_TURISTICO' }
    ];
  };

  const processShapefileFile = async (file) => {
    // Simulação - implementação real com shapefile library
    return [
      { id: 1, name: 'SHP-01', x: 300000, y: 7500000, z: 750, code: 'LIMITE_MUNICIPAL' }
    ];
  };

  const processGPXFile = async (file) => {
    // Simulação - implementação real com gpx-parser-builder
    return [
      { id: 1, name: 'GPX-01', x: -46.6333, y: -23.5505, z: 750, code: 'WAYPOINT' }
    ];
  };

  const processTextFile = async (file) => {
    // Simulação - implementação real com parsing customizado
    return [
      { id: 1, name: 'TXT-01', x: 100, y: 100, z: 750, code: 'REFERENCIA' }
    ];
  };

  // Exportação de dados
  const exportData = useCallback(async (format, data) => {
    setIsProcessing(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      let content = '';
      let filename = '';
      let mimeType = '';

      switch (format) {
        case 'json':
          content = JSON.stringify(data, null, 2);
          filename = 'webtopo_export.json';
          mimeType = 'application/json';
          break;
        case 'csv':
          content = convertToCSV(data);
          filename = 'webtopo_export.csv';
          mimeType = 'text/csv';
          break;
        case 'excel':
          // Simulação - implementação real com xlsx library
          content = 'Simulação de arquivo Excel';
          filename = 'webtopo_export.xlsx';
          mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
          break;
        case 'dxf':
          content = convertToDXF(data);
          filename = 'webtopo_export.dxf';
          mimeType = 'application/dxf';
          break;
        case 'geojson':
          content = convertToGeoJSON(data);
          filename = 'webtopo_export.geojson';
          mimeType = 'application/geo+json';
          break;
        case 'kml':
          content = convertToKML(data);
          filename = 'webtopo_export.kml';
          mimeType = 'application/vnd.google-earth.kml+xml';
          break;
        case 'pdf':
          content = 'Simulação de PDF';
          filename = 'webtopo_export.pdf';
          mimeType = 'application/pdf';
          break;
        case 'memorial':
          content = convertToMemorial(data);
          filename = 'memorial_descritivo.txt';
          mimeType = 'text/plain';
          break;
        default:
          throw new Error('Formato de exportação não suportado');
      }

      // Download do arquivo
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      if (onProjectSaved) {
        onProjectSaved({ format, filename, data });
      }

    } catch (error) {
      console.error('Erro na exportação:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [onProjectSaved]);

  // Conversores (implementações simuladas)
  const convertToCSV = (data) => {
    const headers = ['id', 'name', 'x', 'y', 'z', 'code', 'symbolId'];
    const csv = [
      headers.join(','),
      ...data.map(point => 
        headers.map(h => point[h] || '').join(',')
      )
    ].join('\n');
    return csv;
  };

  const convertToDXF = (data) => {
    // Simulação de DXF
    return `0
SECTION
2
ENTITIES
${data.map(point => `
0
POINT
8
${point.code || 'DEFAULT'}
10
${point.x || 0}
20
${point.y || 0}
30
${point.z || 0}
`).join('')}
0
ENDSEC
0
EOF`;
  };

  const convertToGeoJSON = (data) => {
    return JSON.stringify({
      type: 'FeatureCollection',
      features: data.map(point => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [point.x || 0, point.y || 0, point.z || 0]
        },
        properties: {
          id: point.id,
          name: point.name,
          code: point.code,
          symbolId: point.symbolId
        }
      }))
    }, null, 2);
  };

  const convertToKML = (data) => {
    return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>WebTOPO Export</name>
    ${data.map(point => `
    <Placemark>
      <name>${point.name || point.id}</name>
      <Point>
        <coordinates>${point.x || 0},${point.y || 0},${point.z || 0}</coordinates>
      </Point>
    </Placemark>`).join('')}
  </Document>
</kml>`;
  };

  const convertToMemorial = (data) => {
    return `MEMORIAL DESCRITIVO - GERADO AUTOMATICAMENTE
============================================

Data: ${new Date().toLocaleDateString('pt-BR')}
Total de Pontos: ${data.length}

COORDENADAS DOS VÉRTICES:
-------------------------
${data.map((point, index) => 
  `${index + 1}. ${point.name || point.id} - X: ${point.x || 0}, Y: ${point.y || 0}, Z: ${point.z || 0}`
).join('\n')}

FIM DO MEMORIAL`;
  };

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const format = file.name.split('.').pop().toLowerCase();
    if (!SUPPORTED_FORMATS.import[format]) {
      setImportStatus({ 
        type: 'error', 
        message: 'Formato de arquivo não suportado' 
      });
      return;
    }

    processImport(file, format);
  };

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ 
        padding: '16px', 
        background: '#f8f9fa',
        borderBottom: '1px solid #ddd',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>📁 Importação/Exportação de Dados</h3>
        <div style={{ fontSize: '12px', color: '#666' }}>
          {Object.keys(SUPPORTED_FORMATS.import).length} formatos suportados
        </div>
      </div>

      <div style={{ display: 'flex', height: '600px' }}>
        {/* Import Section */}
        <div style={{ flex: 1, padding: '20px', borderRight: '1px solid #ddd' }}>
          <h4 style={{ margin: '0 0 16px 0', color: '#1976d2' }}>📥 Importar Dados</h4>
          
          <div style={{ marginBottom: '20px' }}>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".csv,.xlsx,.dxf,.geojson,.kml,.shp,.gpx,.txt"
              style={{ display: 'none' }}
            />
            
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              style={{
                width: '100%',
                padding: '12px',
                background: isProcessing ? '#ccc' : '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Upload size={20} />
              {isProcessing ? 'Processando...' : 'Selecionar Arquivo'}
            </button>
          </div>

          {/* Formatos Suportados */}
          <div style={{ marginBottom: '20px' }}>
            <h5 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Formatos Suportados:</h5>
            <div style={{ display: 'grid', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
              {Object.entries(SUPPORTED_FORMATS.import).map(([format, info]) => {
                const Icon = info.icon;
                return (
                  <div key={format} style={{ 
                    padding: '10px', 
                    background: '#f8f9fa', 
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Icon size={16} />
                      <span style={{ fontWeight: 'bold' }}>{info.label}</span>
                    </div>
                    <div style={{ color: '#666', marginTop: '4px' }}>{info.description}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status */}
          {importStatus && (
            <div style={{
              padding: '12px',
              borderRadius: '6px',
              background: importStatus.type === 'success' ? '#e8f5e8' : 
                         importStatus.type === 'error' ? '#ffebee' : '#fff3e0',
              border: `1px solid ${importStatus.type === 'success' ? '#4caf50' : 
                                   importStatus.type === 'error' ? '#f44336' : '#ff9800'}`
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {importStatus.type === 'success' && <CheckCircle size={16} color="#4caf50" />}
                {importStatus.type === 'error' && <AlertCircle size={16} color="#f44336" />}
                {importStatus.type === 'processing' && <AlertCircle size={16} color="#ff9800" />}
                <span style={{ fontSize: '13px' }}>{importStatus.message}</span>
              </div>
            </div>
          )}

          {/* Validation Results */}
          {validationResults && (
            <div style={{ marginTop: '20px' }}>
              <h5 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Resultados da Validação:</h5>
              <div style={{ 
                padding: '12px', 
                background: '#f8f9fa', 
                borderRadius: '4px',
                fontSize: '12px'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>Total de Pontos: <strong>{validationResults.stats.totalPoints}</strong></div>
                  <div>Válidos: <strong style={{ color: '#4caf50' }}>{validationResults.stats.validPoints}</strong></div>
                  <div>Inválidos: <strong style={{ color: '#f44336' }}>{validationResults.stats.invalidPoints}</strong></div>
                  <div>Duplicados: <strong style={{ color: '#ff9800' }}>{validationResults.stats.duplicates}</strong></div>
                </div>
                
                {validationResults.errors.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <strong style={{ color: '#f44336' }}>Erros:</strong>
                    <ul style={{ margin: '4px 0', paddingLeft: '16px' }}>
                      {validationResults.errors.slice(0, 3).map((error, i) => (
                        <li key={i} style={{ fontSize: '11px' }}>{error}</li>
                      ))}
                      {validationResults.errors.length > 3 && (
                        <li style={{ fontSize: '11px' }}>...e mais {validationResults.errors.length - 3} erros</li>
                      )}
                    </ul>
                  </div>
                )}
                
                {validationResults.warnings.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <strong style={{ color: '#ff9800' }}>Avisos:</strong>
                    <ul style={{ margin: '4px 0', paddingLeft: '16px' }}>
                      {validationResults.warnings.slice(0, 3).map((warning, i) => (
                        <li key={i} style={{ fontSize: '11px' }}>{warning}</li>
                      ))}
                      {validationResults.warnings.length > 3 && (
                        <li style={{ fontSize: '11px' }}>...e mais {validationResults.warnings.length - 3} avisos</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Export Section */}
        <div style={{ flex: 1, padding: '20px' }}>
          <h4 style={{ margin: '0 0 16px 0', color: '#1976d2' }}>📤 Exportar Dados</h4>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
              Formato de Exportação:
            </label>
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              {Object.entries(SUPPORTED_FORMATS.export).map(([format, info]) => (
                <option key={format} value={format}>{info.label}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ 
              padding: '12px', 
              background: '#f8f9fa', 
              borderRadius: '4px',
              fontSize: '12px'
            }}>
              <strong>{SUPPORTED_FORMATS.export[exportFormat].label}</strong>
              <div style={{ color: '#666', marginTop: '4px' }}>
                {SUPPORTED_FORMATS.export[exportFormat].description}
              </div>
            </div>
          </div>

          <button
            onClick={() => exportData(exportFormat, [])}
            disabled={isProcessing}
            style={{
              width: '100%',
              padding: '12px',
              background: isProcessing ? '#ccc' : '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Download size={20} />
            {isProcessing ? 'Exportando...' : 'Exportar Dados'}
          </button>

          {/* Export Options */}
          <div style={{ marginTop: '20px' }}>
            <h5 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Opções de Exportação:</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <input type="checkbox" defaultChecked />
                Incluir coordenadas completas
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <input type="checkbox" defaultChecked />
                Incluir metadados do projeto
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <input type="checkbox" />
                Comprimir arquivo (ZIP)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <input type="checkbox" defaultChecked />
                Validar antes de exportar
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
