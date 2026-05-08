import { useState, useEffect, useCallback } from 'react';
import { jsPDF } from "jspdf";

/**
 * Módulo de Documentação Legal e Workflow de Regularização Fundiária
 * Sistema completo para gerenciar processos de documentação legal
 */
export default function LegalWorkflow({ 
  projectData = null,
  onWorkflowComplete = null,
  onDocumentGenerated = null 
}) {
  const [workflowSteps, setWorkflowSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [documents, setDocuments] = useState([]);
  const [confrontantes, setConfrontantes] = useState([]);
  const [workflowStatus, setWorkflowStatus] = useState('pending'); // pending, in_progress, completed, error
  
  // Etapas do workflow de regularização
  const WORKFLOW_STEPS = [
    {
      id: 'project_analysis',
      name: 'Análise do Projeto',
      description: 'Verificação dos dados do levantamento topográfico',
      type: 'analysis',
      required: true,
      documents: ['memorial_descritivo', 'planta_topografica']
    },
    {
      id: 'confrontantes_registration',
      name: 'Cadastro de Confrontantes',
      description: 'Identificação e registro dos proprietários confrontantes',
      type: 'registration',
      required: true,
      documents: []
    },
    {
      id: 'anuencia_collection',
      name: 'Coleta de Anuências',
      description: 'Obtenção das anuências dos confrontantes',
      type: 'collection',
      required: true,
      documents: ['anuencia_norte', 'anuencia_sul', 'anuencia_leste', 'anuencia_oeste']
    },
    {
      id: 'document_preparation',
      name: 'Preparação de Documentos',
      description: 'Geração dos documentos legais completos',
      type: 'preparation',
      required: true,
      documents: ['memorial_final', 'relatorio_tecnico', 'art_crea']
    },
    {
      id: 'legal_validation',
      name: 'Validação Legal',
      description: 'Verificação da conformidade legal dos documentos',
      type: 'validation',
      required: true,
      documents: []
    },
    {
      id: 'submission',
      name: 'Envio para Registro',
      description: 'Preparação para envio ao cartório ou órgão competente',
      type: 'submission',
      required: true,
      documents: ['pacote_registro']
    }
  ];

  // Inicializa workflow
  useEffect(() => {
    setWorkflowSteps(WORKFLOW_STEPS);
  }, []);

  // Adiciona confrontante
  const addConfrontante = useCallback((confrontante) => {
    const newConfrontante = {
      id: Date.now(),
      ...confrontante,
      status: 'pending', // pending, contacted, anuencia_signed, anuencia_refused
      documents: [],
      created_at: new Date().toISOString()
    };
    
    setConfrontantes(prev => [...prev, newConfrontante]);
    return newConfrontante;
  }, []);

  // Atualiza status do confrontante
  const updateConfrontanteStatus = useCallback((id, status, documents = []) => {
    setConfrontantes(prev => prev.map(c => 
      c.id === id 
        ? { ...c, status, documents, updated_at: new Date().toISOString() }
        : c
    ));
  }, []);

  // Gera documento para confrontante
  const generateConfrontanteDocument = useCallback((confrontanteId, documentType) => {
    const confrontante = confrontantes.find(c => c.id === confrontanteId);
    if (!confrontante) return null;

    const document = {
      id: Date.now(),
      type: documentType,
      confrontante_id: confrontanteId,
      status: 'draft',
      content: generateDocumentContent(documentType, confrontante, projectData),
      created_at: new Date().toISOString()
    };

    setDocuments(prev => [...prev, document]);
    
    if (onDocumentGenerated) {
      onDocumentGenerated(document);
    }

    return document;
  }, [confrontantes, projectData, onDocumentGenerated]);

  // Gera conteúdo do documento
  const generateDocumentContent = useCallback((type, confrontante, project) => {
    const templates = {
      anuencia_norte: `ANUÊNCIA DE CONFRONTANTE - DIVISA NORTE
===============================================

Eu, ${confrontante.nome}, portador(a) do CPF ${confrontante.cpf}, 
residente e domiciliado(a) à ${confrontante.endereco}, 
venho por meio desta DECLARAR que concordo com a descrição do imóvel 
confrontante pela divisa NORTE, conforme memorial descritivo apresentado.

Imóvel: ${project?.codigoImovel || 'N/D'}
Município: ${project?.municipio || 'N/D'}
Área: ${project?.area?.area || 'N/D'} m²

Por ser expressão da verdade, firmo a presente declaração.

${project?.municipio || 'Local'}, ${new Date().toLocaleDateString('pt-BR')}

_________________________
${confrontante.nome}
CPF: ${confrontante.cpf}`,

      anuencia_sul: `ANUÊNCIA DE CONFRONTANTE - DIVISA SUL
=============================================

Eu, ${confrontante.nome}, portador(a) do CPF ${confrontante.cpf}, 
residente e domiciliado(a) à ${confrontante.endereco}, 
venho por meio desta DECLARAR que concordo com a descrição do imóvel 
confrontante pela divisa SUL, conforme memorial descritivo apresentado.

Imóvel: ${project?.codigoImovel || 'N/D'}
Município: ${project?.municipio || 'N/D'}
Área: ${project?.area?.area || 'N/D'} m²

Por ser expressão da verdade, firmo a presente declaração.

${project?.municipio || 'Local'}, ${new Date().toLocaleDateString('pt-BR')}

_________________________
${confrontante.nome}
CPF: ${confrontante.cpf}`,

      anuencia_leste: `ANUÊNCIA DE CONFRONTANTE - DIVISA LESTE
==============================================

Eu, ${confrontante.nome}, portador(a) do CPF ${confrontante.cpf}, 
residente e domiciliado(a) à ${confrontante.endereco}, 
venho por meio desta DECLARAR que concordo com a descrição do imóvel 
confrontante pela divisa LESTE, conforme memorial descritivo apresentado.

Imóvel: ${project?.codigoImovel || 'N/D'}
Município: ${project?.municipio || 'N/D'}
Área: ${project?.area?.area || 'N/D'} m²

Por ser expressão da verdade, firmo a presente declaração.

${project?.municipio || 'Local'}, ${new Date().toLocaleDateString('pt-BR')}

_________________________
${confrontante.nome}
CPF: ${confrontante.cpf}`,

      anuencia_oeste: `ANUÊNCIA DE CONFRONTANTE - DIVISA OESTE
===============================================

Eu, ${confrontante.nome}, portador(a) do CPF ${confrontante.cpf}, 
residente e domiciliado(a) à ${confrontante.endereco}, 
venho por meio desta DECLARAR que concordo com a descrição do imóvel 
confrontante pela divisa OESTE, conforme memorial descritivo apresentado.

Imóvel: ${project?.codigoImovel || 'N/D'}
Município: ${project?.municipio || 'N/D'}
Área: ${project?.area?.area || 'N/D'} m²

Por ser expressão da verdade, firmo a presente declaração.

${project?.municipio || 'Local'}, ${new Date().toLocaleDateString('pt-BR')}

_________________________
${confrontante.nome}
CPF: ${confrontante.cpf}`
    };

    return templates[type] || 'Template não encontrado';
  }, []);

  // Avança para próxima etapa
  const nextStep = useCallback(() => {
    if (currentStep < workflowSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
      setWorkflowStatus('in_progress');
    } else {
      setWorkflowStatus('completed');
      if (onWorkflowComplete) {
        onWorkflowComplete({
          status: 'completed',
          steps: workflowSteps,
          documents: documents,
          confrontantes: confrontantes
        });
      }
    }
  }, [currentStep, workflowSteps, documents, confrontantes, onWorkflowComplete]);

  // Verifica se etapa pode ser concluída
  const canCompleteStep = useCallback((step) => {
    switch (step.type) {
      case 'analysis':
        return projectData && projectData.area;
      case 'registration':
        return confrontantes.length >= 4; // Norte, Sul, Leste, Oeste
      case 'collection':
        return confrontantes.every(c => c.status === 'anuencia_signed');
      case 'preparation':
        return documents.length >= step.documents.length;
      case 'validation':
        return documents.every(d => d.status === 'validated');
      case 'submission':
        return documents.some(d => d.type === 'pacote_registro');
      default:
        return false;
    }
  }, [projectData, confrontantes, documents]);

  // Gera pacote de registro
  const generateRegistrationPackage = useCallback(() => {
    const packageDocs = documents.filter(d => 
      ['memorial_final', 'relatorio_tecnico', 'art_crea', 'anuencia_norte', 'anuencia_sul', 'anuencia_leste', 'anuencia_oeste'].includes(d.type)
    );

    const packageDocument = {
      id: Date.now(),
      type: 'pacote_registro',
      status: 'ready',
      documents: packageDocs,
      metadata: {
        project: projectData,
        confrontantes: confrontantes,
        generated_at: new Date().toISOString()
      },
      created_at: new Date().toISOString()
    };

    setDocuments(prev => [...prev, packageDocument]);
    
    if (onDocumentGenerated) {
      onDocumentGenerated(packageDocument);
    }

    return packageDocument;
  }, [documents, projectData, confrontantes, onDocumentGenerated]);

  const exportDocumentAsPDF = useCallback((doc) => {
    const pdf = new jsPDF();
    const splitText = pdf.splitTextToSize(doc.content || '', 180);
    pdf.setFontSize(16);
    pdf.text(doc.type.replace('_', ' ').toUpperCase(), 105, 20, { align: 'center' });
    pdf.setFontSize(12);
    pdf.text(splitText, 15, 40);
    pdf.save(`${doc.type}_${Date.now()}.pdf`);
  }, []);

  const exportToSIGEF = useCallback(() => {
    if (!projectData || !projectData.points) {
      alert("Nenhum dado de ponto encontrado no projeto.");
      return;
    }
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Vértice;Longitude;Latitude;Altitude;Sigma Longitude;Sigma Latitude;Sigma Altitude;Método Posicionamento\n";
    
    projectData.points.forEach(p => {
      const lon = p.longitude || p.x || '';
      const lat = p.latitude || p.y || '';
      const alt = p.z || '';
      csvContent += `${p.name || p.id};${lon};${lat};${alt};0.01;0.01;0.02;RTK\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Planilha_SIGEF_${projectData.codigoImovel || 'projeto'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [projectData]);

  const currentStepData = workflowSteps[currentStep];

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ 
        padding: '12px', 
        background: '#f8f9fa',
        borderBottom: '1px solid #ddd',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>⚖️ Workflow Legal</h3>
        <div style={{ 
          padding: '4px 8px', 
          fontSize: '12px', 
          background: workflowStatus === 'completed' ? '#4caf50' : 
                     workflowStatus === 'in_progress' ? '#ff9800' : '#9e9e9e',
          color: 'white',
          borderRadius: '4px'
        }}>
          {workflowStatus === 'completed' ? 'Concluído' : 
           workflowStatus === 'in_progress' ? 'Em Progresso' : 'Pendente'}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ padding: '12px', background: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '12px', color: '#666' }}>
            Etapa {currentStep + 1} de {workflowSteps.length}
          </span>
          <span style={{ fontSize: '12px', color: '#666' }}>
            {Math.round(((currentStep + 1) / workflowSteps.length) * 100)}%
          </span>
        </div>
        <div style={{ 
          height: '8px', 
          background: '#e0e0e0', 
          borderRadius: '4px', 
          overflow: 'hidden' 
        }}>
          <div style={{ 
            height: '100%', 
            background: '#1976d2', 
            width: `${((currentStep + 1) / workflowSteps.length) * 100}%`,
            transition: 'width 0.3s ease'
          }}></div>
        </div>
      </div>

      {/* Current Step */}
      {currentStepData && (
        <div style={{ padding: '16px', background: '#fff' }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#1976d2' }}>
            {currentStepData.name}
          </h4>
          <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: '#666' }}>
            {currentStepData.description}
          </p>

          {/* Step-specific content */}
          {currentStepData.type === 'analysis' && (
            <div style={{ fontSize: '12px' }}>
              {projectData ? (
                <div style={{ display: 'grid', gap: '8px' }}>
                  <div><strong>Código:</strong> {projectData.codigoImovel || 'N/D'}</div>
                  <div><strong>Município:</strong> {projectData.municipio || 'N/D'}</div>
                  <div><strong>Área:</strong> {projectData.area?.area || 'N/D'} m²</div>
                  <div><strong>Vértices:</strong> {projectData.summary?.vertexCount || (projectData.points ? projectData.points.length : 'N/D')}</div>
                  <div style={{ marginTop: '10px' }}>
                    <button
                      onClick={exportToSIGEF}
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        background: '#4caf50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      📊 Exportar Planilha SIGEF
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ color: '#f44336' }}>
                  ⚠️ Dados do projeto não disponíveis
                </div>
              )}
            </div>
          )}

          {currentStepData.type === 'registration' && (
            <div>
              <div style={{ marginBottom: '12px' }}>
                <button
                  onClick={() => addConfrontante({
                    nome: '',
                    cpf: '',
                    endereco: '',
                    divisa: 'Norte'
                  })}
                  style={{
                    padding: '6px 12px',
                    fontSize: '12px',
                    background: '#1976d2',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  + Adicionar Confrontante
                </button>
              </div>
              
              <div style={{ display: 'grid', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                {confrontantes.map(confrontante => (
                  <div key={confrontante.id} style={{ 
                    padding: '8px', 
                    border: '1px solid #ddd', 
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span><strong>{confrontante.nome || 'Sem nome'}</strong></span>
                      <span style={{ 
                        padding: '2px 6px', 
                        fontSize: '10px',
                        background: confrontante.status === 'anuencia_signed' ? '#4caf50' : '#9e9e9e',
                        color: 'white',
                        borderRadius: '3px'
                      }}>
                        {confrontante.status}
                      </span>
                    </div>
                    <div>CPF: {confrontante.cpf || 'N/D'}</div>
                    <div>Divisa: {confrontante.divisa || 'N/D'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStepData.type === 'collection' && (
            <div>
              <div style={{ marginBottom: '12px', fontSize: '12px' }}>
                <strong>Anuências necessárias:</strong> Norte, Sul, Leste, Oeste
              </div>
              
              <div style={{ display: 'grid', gap: '8px' }}>
                {confrontantes.map(confrontante => (
                  <div key={confrontante.id} style={{ 
                    padding: '8px', 
                    border: '1px solid #ddd', 
                    borderRadius: '4px',
                    fontSize: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{confrontante.nome} ({confrontante.divisa})</span>
                      <button
                        onClick={() => generateConfrontanteDocument(confrontante.id, `anuencia_${confrontante.divisa.toLowerCase()}`)}
                        style={{
                          padding: '4px 8px',
                          fontSize: '10px',
                          background: '#1976d2',
                          color: 'white',
                          border: 'none',
                          borderRadius: '3px',
                          cursor: 'pointer'
                        }}
                      >
                        Gerar Anuência
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStepData.type === 'preparation' && (
            <div>
              <div style={{ marginBottom: '12px' }}>
                <button
                  onClick={generateRegistrationPackage}
                  style={{
                    padding: '6px 12px',
                    fontSize: '12px',
                    background: '#1976d2',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  📦 Gerar Pacote de Registro
                </button>
              </div>
              
              <div style={{ fontSize: '12px' }}>
                <strong>Documentos gerados ({documents.length}):</strong>
                <div style={{ marginTop: '8px', maxHeight: '150px', overflowY: 'auto' }}>
                  {documents.map(doc => (
                    <div key={doc.id} style={{ 
                      padding: '4px 8px', 
                      background: '#f5f5f5', 
                      borderRadius: '3px',
                      marginBottom: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span>{doc.type.replace('_', ' ').toUpperCase()}</span>
                      {doc.type !== 'pacote_registro' && (
                        <button
                          onClick={() => exportDocumentAsPDF(doc)}
                          style={{
                            padding: '2px 6px',
                            fontSize: '10px',
                            background: '#ff5722',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer'
                          }}
                        >
                          📄 PDF
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div style={{ 
            marginTop: '20px', 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <button
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                background: currentStep === 0 ? '#ccc' : '#666',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: currentStep === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              ← Anterior
            </button>
            
            <div style={{ fontSize: '12px', color: '#666' }}>
              {canCompleteStep(currentStepData) ? '✅ Etapa completa' : '⏳ Etapa em andamento'}
            </div>
            
            <button
              onClick={nextStep}
              disabled={!canCompleteStep(currentStepData)}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                background: canCompleteStep(currentStepData) ? '#4caf50' : '#ccc',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: canCompleteStep(currentStepData) ? 'pointer' : 'not-allowed'
              }}
            >
              {currentStep === workflowSteps.length - 1 ? '🎉 Concluir' : 'Próximo →'}
            </button>
          </div>
        </div>
      )}

      {/* Documents Summary */}
      {documents.length > 0 && (
        <div style={{ 
          padding: '12px', 
          background: '#f8f9fa',
          borderTop: '1px solid #ddd',
          fontSize: '12px'
        }}>
          <strong>Resumo de Documentos:</strong> {documents.length} gerados
        </div>
      )}
    </div>
  );
}
