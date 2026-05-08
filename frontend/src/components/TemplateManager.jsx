import { useState, useEffect, useCallback } from 'react';

/**
 * Sistema de Templates Dinâmicos para Documentos Topográficos
 * Baseado nos 42 templates de memoriais + 26 anuências do Métrica TOPO
 */
export default function TemplateManager({ 
  selectedTemplate = null,
  onTemplateSelect = null,
  projectData = null,
  onGenerateDocument = null 
}) {
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [preview, setPreview] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Templates baseados no Métrica TOPO
  const MEMORIAL_TEMPLATES = [
    // INCRA 2ª Edição
    {
      id: 'memorial_incra_2ed',
      name: 'Memorial Descritivo - INCRA 2ª Edição',
      category: 'INCRA',
      type: 'memorial',
      description: 'Formato padrão INCRA 2ª edição para certificação de imóveis rurais',
      fields: [
        { key: 'codigoImovel', label: 'Código do Imóvel', type: 'text', required: true },
        { key: 'municipio', label: 'Município', type: 'text', required: true },
        { key: 'uf', label: 'UF', type: 'select', options: ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'], required: true },
        { key: 'comarca', label: 'Comarca', type: 'text', required: true },
        { key: 'cartorio', label: 'Cartório', type: 'text', required: true },
        { key: 'matricula', label: 'Matrícula', type: 'text', required: true },
        { key: 'proprietario', label: 'Proprietário', type: 'text', required: true }
      ],
      template: `MEMORIAL DESCRITIVO - INCRA 2ª EDIÇÃO
==========================================

1. IDENTIFICAÇÃO DO IMÓVEL
--------------------------
Código do Imóvel: {{codigoImovel}}
Município: {{municipio}} - {{uf}}
Comarca: {{comarca}}
Cartório: {{cartorio}}
Matricula: {{matricula}}
Proprietário: {{proprietario}}

2. DESCRIÇÃO GEOMÉTRICA
-----------------------
Área Total: {{area.area}} m² ({{area.areaHa}} ha)
Perímetro: {{area.perimeter}} m
Número de Vértices: {{summary.vertexCount}}

3. ALINHAMENTOS
---------------
{{#each sides}}
{{@index}}. Partindo do vértice {{from}}, segue com:
   - Azimute: {{azimuth.dms}}
   - Rumo: {{azimuth.bearing}}
   - Distância: {{distance.horizontal}} m
   - Até o vértice {{to}}

{{/each}}

4. CONFRONTAÇÕES
---------------
Norte: {{confrontacoes.norte}}
Sul: {{confrontacoes.sul}}
Leste: {{confrontacoes.leste}}
Oeste: {{confrontacoes.oeste}}

5. RESPONSÁVEL TÉCNICO
----------------------
{{responsavel.nome}}
{{responsavel.crea}}
Data: {{data}}`
    },

    // INCRA 3ª Edição
    {
      id: 'memorial_incra_3ed',
      name: 'Memorial Descritivo - INCRA 3ª Edição',
      category: 'INCRA',
      type: 'memorial',
      description: 'Formato atualizado INCRA 3ª edição com novas exigências',
      fields: [
        { key: 'codigoImovel', label: 'Código do Imóvel', type: 'text', required: true },
        { key: 'municipio', label: 'Município', type: 'text', required: true },
        { key: 'uf', label: 'UF', type: 'select', options: ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'], required: true },
        { key: 'comarca', label: 'Comarca', type: 'text', required: true },
        { key: 'cartorio', label: 'Cartório de Registro', type: 'text', required: true },
        { key: 'matricula', label: 'Matrícula', type: 'text', required: true },
        { key: 'proprietario', label: 'Proprietário', type: 'text', required: true },
        { key: 'cpf_cnpj', label: 'CPF/CNPJ', type: 'text', required: true }
      ],
      template: `MEMORIAL DESCRITIVO - INCRA 3ª EDIÇÃO
===========================================

IDENTIFICAÇÃO DO IMÓVEL
-----------------------
Código do Imóvel: {{codigoImovel}}
Município: {{municipio}} - {{uf}}
Comarca: {{comarca}}
Cartório de Registro de Imóveis: {{cartorio}}
Matrícula: {{matricula}}
Proprietário: {{proprietario}}
CPF/CNPJ: {{cpf_cnpj}}

DESCRIÇÃO GEOMÉTRICA
-------------------
Área Total: {{area.area}} m² ({{area.areaHa}} ha)
Perímetro: {{area.perimeter}} m
Número de Vértices: {{summary.vertexCount}}
Centroide: X={{summary.centroid.x}}, Y={{summary.centroid.y}}

COORDENADAS DOS VÉRTICES
------------------------
{{#each vertices}}
{{@index}}. {{name}} - X: {{x}}, Y: {{y}}
{{/each}}

ALINHAMENTOS E DISTÂNCIAS
------------------------
{{#each sides}}
{{@index}}. Vértice {{from}} ao vértice {{to}}
    Distância: {{distance.horizontal}} m
    Azimute: {{azimuth.dms}} ({{azimuth.bearing}})
    Ângulo Interno: {{interiorAngle.dms}}

{{/each}}

CONFRONTAÇÕES
-------------
Norte: {{confrontacoes.norte}}
Sul: {{confrontacoes.sul}}
Leste: {{confrontacoes.leste}}
Oeste: {{confrontacoes.oeste}}

INFORMAÇÕES COMPLEMENTARES
--------------------------
Sistema de Coordenadas: UTM
Fuso: {{fuso}}
Datum: SIRGAS2000
Precisão: {{precisao}} m

RESPONSÁVEL TÉCNICO
-------------------
{{responsavel.nome}}
CREA: {{responsavel.crea}}
Art. Técnico: {{art.numero}}/{{art.ano}}
Data: {{data}}`
    },

    // Memorial Georreferenciado UTM
    {
      id: 'memorial_utm',
      name: 'Memorial Descritivo Georreferenciado UTM',
      category: 'Georreferenciado',
      type: 'memorial',
      description: 'Memorial com coordenadas UTM para processos georreferenciados',
      fields: [
        { key: 'municipio', label: 'Município', type: 'text', required: true },
        { key: 'uf', label: 'UF', type: 'select', options: ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'], required: true },
        { key: 'fuso', label: 'Fuso UTM', type: 'select', options: ['18','19','20','21','22','23','24','25'], required: true },
        { key: 'datum', label: 'Datum', type: 'select', options: ['SAD69','SIRGAS2000','WGS84'], required: true },
        { key: 'proprietario', label: 'Proprietário', type: 'text', required: true }
      ],
      template: `MEMORIAL DESCRITIVO GEORREFERENCIADO UTM
=======================================

IDENTIFICAÇÃO
-------------
Município: {{municipio}} - {{uf}}
Fuso UTM: {{fuso}}
Datum: {{datum}}
Proprietário: {{proprietario}}

DESCRIÇÃO GEOMÉTRICA
-------------------
Área Total: {{area.area}} m² ({{area.areaHa}} ha)
Perímetro: {{area.perimeter}} m
Centroide (UTM): E={{summary.centroid.x}} m, N={{summary.centroid.y}} m

COORDENADAS UTM DOS VÉRTICES
----------------------------
{{#each vertices}}
{{@index}}. {{name}} - E: {{x}} m, N: {{y}} m
{{/each}}

ALINHAMENTOS
------------
{{#each sides}}
{{@index}}. {{from}} → {{to}}
    Distância: {{distance.horizontal}} m
    Azimute: {{azimuth.dms}}
    Coordenada inicial: E{{from.x}} N{{from.y}}
    Coordenada final: E{{to.x}} N{{to.y}}

{{/each}}

Fechamento Angular: {{interiorAngles.errorString}}
Fechamento Linear: {{fechamentoLinear}} m

DATA E ASSINATURA
-----------------
{{data}}`
    },

    // Memorial Tabular
    {
      id: 'memorial_tabular',
      name: 'Memorial Tabular',
      category: 'Tabular',
      type: 'memorial',
      description: 'Formato tabular para processos judiciais e cartórios',
      fields: [
        { key: 'processo', label: 'Número do Processo', type: 'text', required: true },
        { key: 'requerente', label: 'Requerente', type: 'text', required: true },
        { key: 'municipio', label: 'Município', type: 'text', required: true },
        { key: 'matricula', label: 'Matrícula', type: 'text', required: true }
      ],
      template: `MEMORIAL DESCRITIVO TABULAR
=============================

PROCESSO: {{processo}}
REQUERENTE: {{requerente}}
MUNICÍPIO: {{municipio}}
MATRÍCULA: {{matricula}}

QUADRO DE ALINHAMENTOS
======================

| No | Vértice | Coordenada E | Coordenada N | Azimute | Distância (m) | Ângulo Interno |
|----|---------|--------------|--------------|---------|---------------|----------------|
{{#each vertices}}
| {{@index}} | {{name}} | {{x}} | {{y}} | {{azimuth.dms}} | {{distance}} | {{interiorAngle.dms}} |
{{/each}}

RESUMO
------
Área Total: {{area.area}} m²
Perímetro: {{area.perimeter}} m
Número de Vértices: {{summary.vertexCount}}

CONFRONTAÇÕES
-------------
Norte: {{confrontacoes.norte}}
Sul: {{confrontacoes.sul}}
Leste: {{confrontacoes.leste}}
Oeste: {{confrontacoes.oeste}}`
    },

    // Memorial Prefeitura
    {
      id: 'memorial_prefeitura',
      name: 'Memorial Descritivo - Prefeitura',
      category: 'Municipal',
      type: 'memorial',
      description: 'Formato para prefeituras e órgãos municipais',
      fields: [
        { key: 'endereco', label: 'Endereço', type: 'text', required: true },
        { key: 'lote', label: 'Lote', type: 'text', required: true },
        { key: 'quadra', label: 'Quadra', type: 'text', required: true },
        { key: 'loteamento', label: 'Loteamento', type: 'text', required: true },
        { key: 'proprietario', label: 'Proprietário', type: 'text', required: true }
      ],
      template: `MEMORIAL DESCRITIVO - PREFEITURA MUNICIPAL
==========================================

IDENTIFICAÇÃO
-------------
Endereço: {{endereco}}
Lote: {{lote}}
Quadra: {{quadra}}
Loteamento: {{loteamento}}
Proprietário: {{proprietario}}

DESCRIÇÃO
---------
O imóvel apresenta forma poligonal irregular com {{summary.vertexCount}} vértices,
área total de {{area.area}} m² e perímetro de {{area.perimeter}} m.

ALINHAMENTOS
------------
{{#each sides}}
{{@index}}. Do vértice {{from}} ao vértice {{to}}:
    Distância: {{distance.horizontal}} m
    Azimute: {{azimuth.dms}} ({{azimuth.bearing}})

{{/each}}

ÁREA: {{area.area}} m²
DATA: {{data}}`
    }
  ];

  const ANUENCIA_TEMPLATES = [
    // Anuência Simples
    {
      id: 'anuencia_simples',
      name: 'Anuência de Confrontante',
      category: 'Anuências',
      type: 'anuencia',
      description: 'Anuência básica para confrontantes',
      fields: [
        { key: 'confrontante', label: 'Nome do Confrontante', type: 'text', required: true },
        { key: 'cpf', label: 'CPF', type: 'text', required: true },
        { key: 'endereco', label: 'Endereço', type: 'text', required: true },
        { key: 'divisa', label: 'Divisa', type: 'select', options: ['Norte','Sul','Leste','Oeste'], required: true }
      ],
      template: `ANUÊNCIA DE CONFRONTANTE
=========================

Eu, {{confrontante}}, portador(a) do CPF {{cpf}}, residente e domiciliado(a) à {{endereco}}, 
venho por meio desta DECLARAR que concordo com a descrição do imóvel confrontante 
pela divisa {{divisa}}, conforme memorial descritivo apresentado.

Por ser expressão da verdade, firmo a presente declaração.

{{local}}, {{data}}

_________________________
{{confrontante}}
CPF: {{cpf}}`
    },

    // Anuência com Testemunhas
    {
      id: 'anuencia_testemunhas',
      name: 'Anuência com Testemunhas',
      category: 'Anuências',
      type: 'anuencia',
      description: 'Anuência com assinaturas de testemunhas',
      fields: [
        { key: 'confrontante', label: 'Nome do Confrontante', type: 'text', required: true },
        { key: 'cpf', label: 'CPF', type: 'text', required: true },
        { key: 'endereco', label: 'Endereço', type: 'text', required: true },
        { key: 'divisa', label: 'Divisa', type: 'select', options: ['Norte','Sul','Leste','Oeste'], required: true },
        { key: 'testemunha1', label: 'Testemunha 1', type: 'text', required: true },
        { key: 'testemunha2', label: 'Testemunha 2', type: 'text', required: true }
      ],
      template: `ANUÊNCIA DE CONFRONTANTE COM TESTEMUNHAS
==========================================

Eu, {{confrontante}}, portador(a) do CPF {{cpf}}, residente e domiciliado(a) à {{endereco}}, 
na qualidade de proprietário/confrontante pela divisa {{divisa}}, venho DECLARAR que 
concordo com a descrição do imóvel vizinho, conforme memorial descritivo e planta apresentados.

Declaro ainda que não há qualquer pendência ou disputa sobre a divisa mencionada, 
estando de pleno acordo com o levantamento topográfico realizado.

Por ser expressão da verdade, firmo a presente declaração na presença das testemunhas abaixo.

{{local}}, {{data}}

_________________________
{{confrontante}}
CPF: {{cpf}}

Testemunhas:
_________________________
{{testemunha1}}

_________________________
{{testemunha2}}`
    }
  ];

  // Inicializa templates
  useEffect(() => {
    const allTemplates = [...MEMORIAL_TEMPLATES, ...ANUENCIA_TEMPLATES];
    setTemplates(allTemplates);
    
    // Extrai categorias únicas
    const uniqueCategories = ['Todos', ...new Set(allTemplates.map(t => t.category))];
    setCategories(uniqueCategories);
  }, []);

  // Filtra templates por categoria
  const filteredTemplates = selectedCategory === 'Todos' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  // Gera preview do template
  const generatePreview = useCallback((template, data = {}) => {
    if (!template) return '';
    
    let content = template.template;
    
    // Substituição simples de variáveis
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      content = content.replace(regex, data[key] || `[${key}]`);
    });
    
    // Substituições padrão
    content = content.replace(/{{data}}/g, new Date().toLocaleDateString('pt-BR'));
    content = content.replace(/{{local}}/g, data.local || '[Local]');
    
    return content;
  }, []);

  // Gera documento completo
  const generateDocument = useCallback(async (template, data) => {
    setIsGenerating(true);
    
    try {
      // Simula processamento
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const content = generatePreview(template, data);
      
      if (onGenerateDocument) {
        onGenerateDocument({
          template: template,
          content: content,
          data: data,
          filename: `${template.id}_${Date.now()}.txt`
        });
      }
      
      return content;
    } catch (error) {
      console.error('Erro ao gerar documento:', error);
      return '';
    } finally {
      setIsGenerating(false);
    }
  }, [generatePreview, onGenerateDocument]);

  // Handle seleção de template
  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    setPreview(generatePreview(template, projectData || {}));
    
    if (onTemplateSelect) {
      onTemplateSelect(template);
    }
  };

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
        <h3 style={{ margin: 0, fontSize: '16px' }}>📋 Templates Profissionais</h3>
        <span style={{ fontSize: '12px', color: '#666' }}>
          {filteredTemplates.length} templates
        </span>
      </div>

      {/* Categorias */}
      <div style={{ 
        padding: '10px',
        background: '#fff',
        borderBottom: '1px solid #eee'
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: '4px 8px',
                fontSize: '11px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                background: selectedCategory === category ? '#1976d2' : 'white',
                color: selectedCategory === category ? 'white' : '#333',
                cursor: 'pointer'
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Templates */}
      <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
        {filteredTemplates.map(template => (
          <div
            key={template.id}
            onClick={() => handleTemplateSelect(template)}
            style={{
              padding: '12px',
              borderBottom: '1px solid #eee',
              cursor: 'pointer',
              background: selectedTemplate?.id === template.id ? '#e3f2fd' : 'white',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => {
              if (selectedTemplate?.id !== template.id) {
                e.currentTarget.style.background = '#f5f5f5';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedTemplate?.id !== template.id) {
                e.currentTarget.style.background = 'white';
              }
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#1976d2' }}>
                  {template.name}
                </h4>
                <p style={{ margin: '0', fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
                  {template.description}
                </p>
                <div style={{ marginTop: '6px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ 
                    fontSize: '10px', 
                    background: '#e3f2fd', 
                    color: '#1976d2', 
                    padding: '2px 6px', 
                    borderRadius: '3px' 
                  }}>
                    {template.category}
                  </span>
                  <span style={{ 
                    fontSize: '10px', 
                    background: '#f3e5f5', 
                    color: '#7b1fa2', 
                    padding: '2px 6px', 
                    borderRadius: '3px' 
                  }}>
                    {template.type}
                  </span>
                  <span style={{ 
                    fontSize: '10px', 
                    background: '#e8f5e8', 
                    color: '#2e7d32', 
                    padding: '2px 6px', 
                    borderRadius: '3px' 
                  }}>
                    {template.fields.length} campos
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview */}
      {selectedTemplate && (
        <div style={{ 
          borderTop: '1px solid #ddd',
          background: '#fafafa'
        }}>
          <div style={{ 
            padding: '12px', 
            borderBottom: '1px solid #eee',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h4 style={{ margin: 0, fontSize: '14px' }}>📄 Preview</h4>
            <button
              onClick={() => generateDocument(selectedTemplate, projectData || {})}
              disabled={isGenerating}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                background: isGenerating ? '#ccc' : '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isGenerating ? 'not-allowed' : 'pointer'
              }}
            >
              {isGenerating ? 'Gerando...' : '🚀 Gerar Documento'}
            </button>
          </div>
          <div style={{ 
            padding: '16px',
            maxHeight: '300px',
            overflowY: 'auto',
            background: 'white',
            fontSize: '12px',
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6'
          }}>
            {preview}
          </div>
        </div>
      )}
    </div>
  );
}
