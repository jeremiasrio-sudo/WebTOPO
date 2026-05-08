import { useState } from 'react';

/**
 * Formulário de Dados do Imóvel
 * Coleta informações essenciais para memoriais e documentos legais
 */
export default function PropertyForm({ 
  propertyData = {}, 
  onChange = null,
  showValidation = true 
}) {
  const [formData, setFormData] = useState({
    // Dados do proprietário
    proprietario: propertyData.proprietario || '',
    cpf_cnpj: propertyData.cpf_cnpj || '',
    
    // Dados do imóvel
    nomeImovel: propertyData.nomeImovel || '',
    codigoIncra: propertyData.codigoIncra || '',
    matricula: propertyData.matricula || '',
    registro: propertyData.registro || '',
    inscricaoMunicipal: propertyData.inscricaoMunicipal || '',
    cartorio: propertyData.cartorio || '',
    comarca: propertyData.comarca || '',
    
    // Localização
    municipio: propertyData.municipio || '',
    uf: propertyData.uf || '',
    endereco: propertyData.endereco || '',
    lote: propertyData.lote || '',
    quadra: propertyData.quadra || '',
    loteamento: propertyData.loteamento || '',
    bairro: propertyData.bairro || '',
    cep: propertyData.cep || '',
    
    // Confrontações
    confrontacaoNorte: propertyData.confrontacaoNorte || '',
    confrontacaoSul: propertyData.confrontacaoSul || '',
    confrontacaoLeste: propertyData.confrontacaoLeste || '',
    confrontacaoOeste: propertyData.confrontacaoOeste || '',
    
    // Sistema de coordenadas
    sistemaCoordenadas: propertyData.sistemaCoordenadas || 'SIRGAS2000',
    datum: propertyData.datum || 'SAD69',
    fuso: propertyData.fuso || '23S',
    hemisferio: propertyData.hemisferio || 'Sul',
    
    // Responsável técnico
    responsavelTecnico: propertyData.responsavelTecnico || '',
    crea: propertyData.crea || '',
    formacao: propertyData.formacao || '',
    telefone: propertyData.telefone || '',
    email: propertyData.email || '',
    
    // Dados do levantamento
    dataLevantamento: propertyData.dataLevantamento || new Date().toISOString().split('T')[0],
    equipamento: propertyData.equipamento || '',
    metodo: propertyData.metodo || 'Estação Total',
    precisao: propertyData.precisao || '1:5000',
    ...propertyData
  });

  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState('dados');

  // Estados brasileiros para dropdown
  const estados = [
    { sigla: 'AC', nome: 'Acre' }, { sigla: 'AL', nome: 'Alagoas' },
    { sigla: 'AP', nome: 'Amapá' }, { sigla: 'AM', nome: 'Amazonas' },
    { sigla: 'BA', nome: 'Bahia' }, { sigla: 'CE', nome: 'Ceará' },
    { sigla: 'DF', nome: 'Distrito Federal' }, { sigla: 'ES', nome: 'Espírito Santo' },
    { sigla: 'GO', nome: 'Goiás' }, { sigla: 'MA', nome: 'Maranhão' },
    { sigla: 'MT', nome: 'Mato Grosso' }, { sigla: 'MS', nome: 'Mato Grosso do Sul' },
    { sigla: 'MG', nome: 'Minas Gerais' }, { sigla: 'PA', nome: 'Pará' },
    { sigla: 'PB', nome: 'Paraíba' }, { sigla: 'PR', nome: 'Paraná' },
    { sigla: 'PE', nome: 'Pernambuco' }, { sigla: 'PI', nome: 'Piauí' },
    { sigla: 'RJ', nome: 'Rio de Janeiro' }, { sigla: 'RN', nome: 'Rio Grande do Norte' },
    { sigla: 'RS', nome: 'Rio Grande do Sul' }, { sigla: 'RO', nome: 'Rondônia' },
    { sigla: 'RR', nome: 'Roraima' }, { sigla: 'SC', nome: 'Santa Catarina' },
    { sigla: 'SP', nome: 'São Paulo' }, { sigla: 'SE', nome: 'Sergipe' },
    { sigla: 'TO', nome: 'Tocantins' }
  ];

  // Sistemas de coordenadas
  const sistemasCoordenadas = [
    'SIRGAS2000', 'SAD69', 'WGS84', 'Córego Alegre', 'SAD69/UTM'
  ];

  // DATUMs disponíveis
  const datums = ['SAD69', 'WGS84', 'SAD69/96', 'Córego Alegre'];

  // Fusos UTM do Brasil
  const fusosUTM = ['18S', '19S', '20S', '21S', '22S', '23S', '24S', '25S'];

  const handleInputChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    
    if (onChange) {
      onChange(newFormData);
    }
    
    // Validação em tempo real
    if (showValidation) {
      validateField(field, value);
    }
  };

  const validateField = (field, value) => {
    const newErrors = { ...errors };
    
    switch (field) {
      case 'proprietario':
        if (!value || value.trim().length < 3) {
          newErrors[field] = 'Nome do proprietário é obrigatório';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'matricula':
        if (!value || value.trim().length < 1) {
          newErrors[field] = 'Matrícula é obrigatória';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'codigoIncra':
        if (!value || value.trim().length < 3) {
          newErrors[field] = 'Código INCRA é obrigatório';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'municipio':
        if (!value || value.trim().length < 3) {
          newErrors[field] = 'Município é obrigatório';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'uf':
        if (!value) {
          newErrors[field] = 'UF é obrigatória';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'crea':
        if (!value || !/^\d+\/[A-Z]{2}\s*\d+$/.test(value)) {
          newErrors[field] = 'CREA inválido (formato: XXXXX/UF NNNNN)';
        } else {
          delete newErrors[field];
        }
        break;
    }
    
    setErrors(newErrors);
  };

  const renderField = (label, field, type = 'text', required = false, options = null) => {
    const value = formData[field] || '';
    const error = errors[field];
    
    return (
      <div style={{ marginBottom: '15px' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '5px', 
          fontWeight: 'bold',
          color: error ? 'red' : '#333'
        }}>
          {label} {required && <span style={{ color: 'red' }}> *</span>}
        </label>
        
        {type === 'select' ? (
          <select
            value={value}
            onChange={(e) => handleInputChange(field, e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: error ? '1px solid red' : '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            <option value="">Selecione...</option>
            {options?.map(opt => (
              <option key={opt.value || opt.sigla} value={opt.value || opt.sigla}>
                {opt.label || opt.nome}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => handleInputChange(field, e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: error ? '1px solid red' : '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
            placeholder={required ? `Digite ${label.toLowerCase()}...` : ''}
          />
        )}
        
        {error && (
          <div style={{ 
            color: 'red', 
            fontSize: '12px', 
            marginTop: '5px' 
          }}>
            {error}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ 
      padding: '20px', 
      background: '#f9f9f9', 
      borderRadius: '8px',
      border: '1px solid #ddd'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#1976d2' }}>
        🏠 Dados do Imóvel
      </h3>

      {/* Abas */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('dados')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'dados' ? '#1976d2' : '#e0e0e0',
            color: activeTab === 'dados' ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer',
            marginRight: '5px'
          }}
        >
          📋 Dados Gerais
        </button>
        
        <button
          onClick={() => setActiveTab('localizacao')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'localizacao' ? '#1976d2' : '#e0e0e0',
            color: activeTab === 'localizacao' ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer',
            marginRight: '5px'
          }}
        >
          📍 Localização
        </button>
        
        <button
          onClick={() => setActiveTab('coordenadas')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'coordenadas' ? '#1976d2' : '#e0e0e0',
            color: activeTab === 'coordenadas' ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer',
            marginRight: '5px'
          }}
        >
          🌍 Coordenadas
        </button>
        
        <button
          onClick={() => setActiveTab('responsavel')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'responsavel' ? '#1976d2' : '#e0e0e0',
            color: activeTab === 'responsavel' ? 'white' : '#333',
            border: 'none',
            borderRadius: '4px 4px 0 0',
            cursor: 'pointer'
          }}
        >
          👤 Responsável
        </button>
      </div>

      {/* Conteúdo das abas */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '4px' }}>
        
        {/* Aba Dados Gerais */}
        {activeTab === 'dados' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              {renderField('Nome do Proprietário', 'proprietario', 'text', true)}
              {renderField('CPF/CNPJ', 'cpf_cnpj', 'text')}
              {renderField('Nome do Imóvel', 'nomeImovel', 'text')}
              {renderField('Código INCRA', 'codigoIncra', 'text', true)}
              {renderField('Matrícula', 'matricula', 'text', true)}
              {renderField('Registro', 'registro', 'text')}
            </div>
            
            <div>
              {renderField('Inscrição Municipal', 'inscricaoMunicipal', 'text')}
              {renderField('Cartório', 'cartorio', 'text')}
              {renderField('Comarca', 'comarca', 'text')}
              {renderField('Data do Levantamento', 'dataLevantamento', 'date')}
              {renderField('Equipamento', 'equipamento', 'text')}
              {renderField('Método', 'metodo', 'text')}
              {renderField('Precisão', 'precisao', 'text')}
            </div>
          </div>
        )}

        {/* Aba Localização */}
        {activeTab === 'localizacao' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              {renderField('Município', 'municipio', 'text', true)}
              {renderField('UF', 'uf', 'select', true, estados)}
              {renderField('Endereço', 'endereco', 'text')}
              {renderField('Bairro', 'bairro', 'text')}
              {renderField('CEP', 'cep', 'text')}
            </div>
            
            <div>
              {renderField('Lote', 'lote', 'text')}
              {renderField('Quadra', 'quadra', 'text')}
              {renderField('Loteamento', 'loteamento', 'text')}
              {renderField('Telefone', 'telefone', 'text')}
              {renderField('Email', 'email', 'text')}
            </div>
          </div>
        )}

        {/* Aba Coordenadas */}
        {activeTab === 'coordenadas' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              {renderField('Sistema de Coordenadas', 'sistemaCoordenadas', 'select', true, 
                sistemasCoordenadas.map(s => ({ value: s, label: s })))}
              {renderField('DATUM', 'datum', 'select', true,
                datums.map(d => ({ value: d, label: d })))}
              {renderField('Fuso UTM', 'fuso', 'select', true,
                fusosUTM.map(f => ({ value: f, label: f })))}
              {renderField('Hemisfério', 'hemisferio', 'select', true,
                [{ value: 'Norte', label: 'Norte' }, { value: 'Sul', label: 'Sul' }])}
            </div>
            
            <div>
              <h4 style={{ marginTop: 0, marginBottom: '15px', color: '#666' }}>
                🧭 Confrontações
              </h4>
              {renderField('Confrontação Norte', 'confrontacaoNorte', 'text')}
              {renderField('Confrontação Sul', 'confrontacaoSul', 'text')}
              {renderField('Confrontação Leste', 'confrontacaoLeste', 'text')}
              {renderField('Confrontação Oeste', 'confrontacaoOeste', 'text')}
            </div>
          </div>
        )}

        {/* Aba Responsável Técnico */}
        {activeTab === 'responsavel' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              {renderField('Responsável Técnico', 'responsavelTecnico', 'text', true)}
              {renderField('CREA', 'crea', 'text', true)}
              {renderField('Formação', 'formacao', 'text')}
              {renderField('Telefone', 'telefone', 'text')}
              {renderField('Email', 'email', 'text')}
            </div>
            
            <div>
              <div style={{ 
                padding: '15px', 
                background: '#e3f2fd', 
                borderRadius: '4px',
                marginTop: '20px'
              }}>
                <h4 style={{ marginTop: 0, marginBottom: '10px', color: '#1976d2' }}>
                  📋 Resumo do Projeto
                </h4>
                <div style={{ fontSize: '13px', lineHeight: '1.6' }}>
                  <strong>Imóvel:</strong> {formData.nomeImovel || 'Não informado'}<br />
                  <strong>Proprietário:</strong> {formData.proprietario || 'Não informado'}<br />
                  <strong>Local:</strong> {formData.municipio || ''} - {formData.uf || ''}<br />
                  <strong>Matrícula:</strong> {formData.matricula || 'Não informada'}<br />
                  <strong>Código INCRA:</strong> {formData.codigoIncra || 'Não informado'}<br />
                  <strong>Coordenadas:</strong> {formData.sistemaCoordenadas || ''} / {formData.datum || ''}<br />
                  <strong>Responsável:</strong> {formData.responsavelTecnico || 'Não informado'} ({formData.crea || ''})
                </div>
              </div>
            </div>
        )}
      </div>

      {/* Barra de ações */}
      <div style={{ 
        marginTop: '20px', 
        padding: '15px 0', 
        borderTop: '1px solid #ddd',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '12px', color: '#666' }}>
          {Object.keys(errors).length === 0 ? (
            <span style={{ color: 'green' }}>✅ Todos os campos obrigatórios preenchidos</span>
          ) : (
            <span style={{ color: 'red' }}>
              ❌ {Object.keys(errors).length} erro(s) encontrado(s)
            </span>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => {
              const dataStr = JSON.stringify(formData, null, 2);
              const blob = new Blob([dataStr], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'dados_imovel.json';
              a.click();
              URL.revokeObjectURL(url);
            }}
            style={{
              padding: '8px 16px',
              background: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            💾 Salvar Dados
          </button>
          
          <button
            onClick={() => {
              if (Object.keys(errors).length === 0) {
                alert('Dados do imóvel validados com sucesso!');
              } else {
                alert('Corrija os erros antes de continuar.');
              }
            }}
            style={{
              padding: '8px 16px',
              background: '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            ✅ Validar
          </button>
        </div>
      </div>
    </div>
  );
}
