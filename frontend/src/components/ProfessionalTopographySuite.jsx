import { useState, useCallback } from 'react';
import AdvancedCADViewer from './AdvancedCADViewer';
import SymbolLibrary from './SymbolLibrary';
import TemplateManager from './TemplateManager';
import ABNTFrame from './ABNTFrame';
import LegalWorkflow from './LegalWorkflow';

/**
 * Suite Profissional de Topografia - WebTOPO 3.0
 * Integra todas as melhorias profissionais implementadas
 */
export default function ProfessionalTopographySuite() {
  // Dados de exemplo
  const [projectData, setProjectData] = useState({
    codigoImovel: '2024-001',
    municipio: 'São Paulo',
    uf: 'SP',
    comarca: 'São Paulo',
    cartorio: '1º Cartório de Registro de Imóveis',
    matricula: '12345',
    proprietario: 'João Silva',
    cpf_cnpj: '123.456.789-00',
    area: {
      area: 1250.50,
      areaHa: 0.12505,
      perimeter: 145.20
    },
    summary: {
      vertexCount: 4,
      centroid: { x: 500000, y: 7500000 }
    },
    fuso: '23',
    datum: 'SIRGAS2000',
    precisao: '0.05',
    responsavel: {
      nome: 'Eng. Carlos Alberto',
      crea: 'SP-123456',
      art: { numero: '2024001234', ano: '2024' }
    }
  });

  const [points, setPoints] = useState([
    // Vértices Geodésicos
    { id: 1, name: 'GPS-01', x: 100, y: 100, z: 750.123, code: 'GPS_1A', symbolId: 'vertice_geodesico_1a' },
    { id: 2, name: 'GPS-02', x: 200, y: 100, z: 751.456, code: 'GPS_2A', symbolId: 'vertice_geodesico_2a' },
    
    // Vértices Topográficos
    { id: 3, name: 'VT-P1', x: 100, y: 200, z: 749.789, code: 'VT_PRINCIPAL', symbolId: 'vertice_topografico_principal' },
    { id: 4, name: 'VT-P2', x: 200, y: 200, z: 750.234, code: 'VT_SECUNDARIO', symbolId: 'vertice_topografico_secundario' },
    { id: 5, name: 'VT-A1', x: 150, y: 150, z: 750.567, code: 'VT_AUXILIAR', symbolId: 'vertice_topografico_auxiliar' },
    
    // Referências de Nível
    { id: 6, name: 'RN-01', x: 50, y: 50, z: 750.000, code: 'RN_1A', symbolId: 'rn_oficial_1a' },
    { id: 7, name: 'RN-02', x: 250, y: 50, z: 750.100, code: 'RN_2A', symbolId: 'rn_oficial_2a' },
    
    // Infraestrutura
    { id: 8, name: 'POSTE-01', x: 75, y: 125, z: 0, code: 'POSTE', symbolId: 'poste' },
    { id: 9, name: 'POSTE-LUZ', x: 225, y: 125, z: 0, code: 'POSTE_LUMINARIA', symbolId: 'poste_luminaria' },
    
    // Saneamento
    { id: 10, name: 'PV-AP-01', x: 125, y: 75, z: 0, code: 'PV_AGUAS_PLUVIAIS', symbolId: 'poco_visita_aguas_pluviais' },
    { id: 11, name: 'PV-ES-01', x: 175, y: 75, z: 0, code: 'PV_ESGOTO', symbolId: 'poco_visita_esgoto' },
    { id: 12, name: 'REG-AG-01', x: 150, y: 175, z: 0, code: 'REGISTRO_AGUA', symbolId: 'registro_agua' },
    
    // Elementos Naturais
    { id: 13, name: 'ARV-01', x: 80, y: 180, z: 0, code: 'ARVORE', symbolId: 'arvore_isolada' },
    { id: 14, name: 'ARB-01', x: 220, y: 180, z: 0, code: 'ARBUSTO', symbolId: 'arbusto' },
    { id: 15, name: 'NAS-01', x: 150, y: 50, z: 0, code: 'NASCENTE', symbolId: 'nascente' },
    
    // Comunicação
    { id: 16, name: 'TEL-01', x: 100, y: 250, z: 0, code: 'TELEFONE', symbolId: 'telefone' },
    
    // Pontos de Divisa
    { id: 17, name: 'DIV-N', x: 150, y: 25, z: 0, code: 'DIVISA_NAO_MATERIALIZADO', symbolId: 'ponto_divisa_nao_materializado' },
    
    // Pontos Cotados
    { id: 18, name: 'COTA-01', x: 125, y: 225, z: 751.123, code: 'PONTO_COTADO', symbolId: 'ponto_cotado' }
  ]);

  const [activeTab, setActiveTab] = useState('viewer');
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [generatedDocuments, setGeneratedDocuments] = useState([]);

  // Handlers
  const handlePointSelect = useCallback((point) => {
    console.log('Ponto selecionado:', point);
  }, []);

  const handleSymbolSelect = useCallback((symbol) => {
    setSelectedSymbol(symbol);
    console.log('Símbolo selecionado:', symbol);
  }, []);

  const handleTemplateSelect = useCallback((template) => {
    setSelectedTemplate(template);
    console.log('Template selecionado:', template);
  }, []);

  const handleDocumentGenerated = useCallback((document) => {
    setGeneratedDocuments(prev => [...prev, document]);
    console.log('Documento gerado:', document);
  }, []);

  const handleWorkflowComplete = useCallback((result) => {
    console.log('Workflow completo:', result);
    alert('Workflow de regularização concluído com sucesso!');
  }, []);

  const handleLayerChange = useCallback((layers) => {
    console.log('Camadas atualizadas:', layers);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1976d2, #42a5f5)',
        color: 'white',
        padding: '20px',
        textAlign: 'center'
      }}>
        <h1 style={{ margin: '0 0 10px 0', fontSize: '28px' }}>
          🛠️ WebTOPO 3.0 - Suite Profissional
        </h1>
        <p style={{ margin: 0, fontSize: '16px', opacity: 0.9 }}>
          Sistema Completo de Topografia Digital com Padrões ABNT
        </p>
      </div>

      {/* Tabs */}
      <div style={{ 
        background: 'white', 
        borderBottom: '2px solid #1976d2',
        display: 'flex',
        justifyContent: 'center',
        padding: '0 20px'
      }}>
        {[
          { id: 'viewer', name: '🗺️ Visualizador Avançado', description: 'CAD com camadas profissionais' },
          { id: 'symbols', name: '📐 Biblioteca ABNT', description: 'Símbolos topográficos' },
          { id: 'templates', name: '📋 Templates', description: 'Documentos legais' },
          { id: 'frame', name: '📄 Molduras ABNT', description: 'Desenho técnico' },
          { id: 'workflow', name: '⚖️ Workflow Legal', description: 'Regularização fundiária' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '15px 20px',
              background: activeTab === tab.id ? '#1976d2' : 'transparent',
              color: activeTab === tab.id ? 'white' : '#666',
              border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid #1976d2' : '3px solid transparent',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              fontSize: '14px'
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab.id) {
                e.target.style.background = '#f5f5f5';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab.id) {
                e.target.style.background = 'transparent';
              }
            }}
          >
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{tab.name}</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>{tab.description}</div>
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: '20px' }}>
        {/* Visualizador Avançado */}
        {activeTab === 'viewer' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
            <div>
              <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
                Visualizador CAD com Camadas Técnicas
              </h3>
              <AdvancedCADViewer
                points={points}
                width={800}
                height={600}
                onPointSelect={handlePointSelect}
                onLayerChange={handleLayerChange}
              />
            </div>
            
            <div>
              <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
                Informações do Projeto
              </h3>
              <div style={{ 
                background: 'white', 
                padding: '15px', 
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}>
                <div style={{ fontSize: '13px', lineHeight: '1.6' }}>
                  <div><strong>Código:</strong> {projectData.codigoImovel}</div>
                  <div><strong>Município:</strong> {projectData.municipio} - {projectData.uf}</div>
                  <div><strong>Área:</strong> {projectData.area.area} m² ({projectData.area.areaHa} ha)</div>
                  <div><strong>Perímetro:</strong> {projectData.area.perimeter} m</div>
                  <div><strong>Vértices:</strong> {projectData.summary.vertexCount}</div>
                  <div><strong>Proprietário:</strong> {projectData.proprietario}</div>
                  <div><strong>Responsável:</strong> {projectData.responsavel.nome}</div>
                  <div><strong>CREA:</strong> {projectData.responsavel.crea}</div>
                </div>
              </div>
              
              <h4 style={{ margin: '20px 0 10px 0', color: '#1976d2' }}>
                Pontos por Categoria
              </h4>
              <div style={{ 
                background: 'white', 
                padding: '15px', 
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}>
                {[
                  { category: 'Vértices Geodésicos', count: points.filter(p => p.code.includes('GPS')).length, color: 'red' },
                  { category: 'Vértices Topográficos', count: points.filter(p => p.code.includes('VT')).length, color: 'blue' },
                  { category: 'Referências de Nível', count: points.filter(p => p.code.includes('RN')).length, color: 'green' },
                  { category: 'Infraestrutura', count: points.filter(p => p.code.includes('POSTE')).length, color: 'black' },
                  { category: 'Saneamento', count: points.filter(p => p.code.includes('PV') || p.code.includes('REG')).length, color: '#0066cc' },
                  { category: 'Elementos Naturais', count: points.filter(p => p.code.includes('ARV') || p.code.includes('NAS')).length, color: '#228b22' }
                ].map(item => (
                  <div key={item.category} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    padding: '5px 0',
                    fontSize: '12px'
                  }}>
                    <span>{item.category}:</span>
                    <span style={{ 
                      background: item.color, 
                      color: 'white', 
                      padding: '2px 8px', 
                      borderRadius: '12px',
                      fontSize: '11px'
                    }}>
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Biblioteca de Símbolos */}
        {activeTab === 'symbols' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
            <div>
              <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
                Biblioteca de Símbolos ABNT
              </h3>
              <SymbolLibrary
                selectedSymbol={selectedSymbol}
                onSymbolSelect={handleSymbolSelect}
                showCategories={true}
              />
            </div>
            
            <div>
              <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
                Símbolos no Projeto
              </h3>
              <div style={{ 
                background: 'white', 
                padding: '15px', 
                borderRadius: '8px',
                border: '1px solid #ddd',
                maxHeight: '600px',
                overflowY: 'auto'
              }}>
                {points.map(point => (
                  <div key={point.id} style={{ 
                    padding: '8px', 
                    borderBottom: '1px solid #eee',
                    fontSize: '12px'
                  }}>
                    <div style={{ fontWeight: 'bold', color: '#1976d2' }}>
                      {point.name}
                    </div>
                    <div>Código: {point.code}</div>
                    <div>Símbolo: {point.symbolId || 'Padrão'}</div>
                    <div>Coordenadas: ({point.x}, {point.y}, {point.z})</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Templates */}
        {activeTab === 'templates' && (
          <div>
            <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
              Sistema de Templates Dinâmicos
            </h3>
            <TemplateManager
              selectedTemplate={selectedTemplate}
              onTemplateSelect={handleTemplateSelect}
              projectData={projectData}
              onGenerateDocument={handleDocumentGenerated}
            />
          </div>
        )}

        {/* Molduras ABNT */}
        {activeTab === 'frame' && (
          <div>
            <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
              Molduras ABNT - Desenho Técnico Profissional
            </h3>
            <ABNTFrame
              width={800}
              height={600}
              format="A4"
              orientation="landscape"
              projectInfo={{
                title: 'PLANTA TOPOGRÁFICA',
                project: projectData.codigoImovel,
                location: `${projectData.municipio} - ${projectData.uf}`,
                scale: '1:1000',
                date: new Date().toLocaleDateString('pt-BR'),
                responsible: projectData.responsavel.nome,
                engineer: projectData.responsavel.nome,
                crea: projectData.responsavel.crea,
                art: projectData.responsavel.art.numero,
                client: projectData.proprietario,
                revision: '0'
              }}
              showGrid={true}
              scale={1}
            />
          </div>
        )}

        {/* Workflow Legal */}
        {activeTab === 'workflow' && (
          <div>
            <h3 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>
              Workflow de Regularização Fundiária
            </h3>
            <LegalWorkflow
              projectData={projectData}
              onWorkflowComplete={handleWorkflowComplete}
              onDocumentGenerated={handleDocumentGenerated}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ 
        background: '#263238', 
        color: 'white', 
        padding: '20px', 
        textAlign: 'center',
        marginTop: '40px'
      }}>
        <h3 style={{ margin: '0 0 10px 0' }}>WebTOPO 3.0 - Suite Profissional</h3>
        <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
          Elevando a topografia digital ao nível profissional com padrões ABNT completos
        </p>
        <div style={{ marginTop: '15px', fontSize: '12px', opacity: 0.6 }}>
          ✅ Biblioteca ABNT • ✅ Templates Profissionais • ✅ Molduras Técnicas • ✅ Workflow Legal • ✅ CAD Avançado
        </div>
      </div>
    </div>
  );
}
