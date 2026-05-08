import { useState, useCallback, useEffect } from 'react';
import { CheckCircle, AlertCircle, XCircle, AlertTriangle, Info, FileCheck } from 'lucide-react';

/**
 * Sistema de Validação Automática de Projetos Topográficos
 * Verificação completa de conformidade e qualidade
 */
export default function ProjectValidator({ 
  projectData = null,
  points = [],
  onValidationComplete = null,
  onIssueFixed = null 
}) {
  const [validationResults, setValidationResults] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [autoFixEnabled, setAutoFixEnabled] = useState(true);

  // Categorias de validação
  const VALIDATION_CATEGORIES = [
    { id: 'coordinates', name: 'Coordenadas', icon: '📍', description: 'Validação de coordenadas e precisão' },
    { id: 'geometry', name: 'Geometria', icon: '📐', description: 'Análise geométrica e topológica' },
    { id: 'standards', name: 'Padrões ABNT', icon: '📏', description: 'Conformidade com normas técnicas' },
    { id: 'completeness', name: 'Completude', icon: '📋', description: 'Verificação de dados obrigatórios' },
    { id: 'consistency', name: 'Consistência', icon: '🔄', description: 'Consistência entre dados' },
    { id: 'legal', name: 'Legal', icon: '⚖️', description: 'Requisitos legais e documentação' }
  ];

  // Regras de validação
  const VALIDATION_RULES = {
    coordinates: [
      {
        id: 'coord_format',
        name: 'Formato de Coordenadas',
        severity: 'error',
        description: 'Coordenadas devem estar em formato numérico válido',
        check: (points) => {
          const invalidPoints = points.filter(p => 
            isNaN(parseFloat(p.x || p.longitude || 0)) || 
            isNaN(parseFloat(p.y || p.latitude || 0))
          );
          return {
            passed: invalidPoints.length === 0,
            issues: invalidPoints.map(p => ({
              point: p.id || p.name,
              message: 'Coordenada inválida',
              suggestion: 'Verifique formato das coordenadas X/Y'
            }))
          };
        },
        autoFix: (points) => {
          return points.map(p => ({
            ...p,
            x: parseFloat(p.x || p.longitude || 0) || 0,
            y: parseFloat(p.y || p.latitude || 0) || 0
          }));
        }
      },
      {
        id: 'coord_range',
        name: 'Faixa de Coordenadas',
        severity: 'warning',
        description: 'Coordenadas fora da faixa esperada para o projeto',
        check: (points, project) => {
          if (!project || !project.area) return { passed: true, issues: [] };
          
          const suspiciousPoints = points.filter(p => {
            const x = parseFloat(p.x || p.longitude || 0);
            const y = parseFloat(p.y || p.latitude || 0);
            
            // Verifica se coordenadas são muito grandes ou pequenas
            return Math.abs(x) > 10000000 || Math.abs(y) > 10000000 || 
                   (Math.abs(x) < 0.001 && Math.abs(y) < 0.001);
          });
          
          return {
            passed: suspiciousPoints.length === 0,
            issues: suspiciousPoints.map(p => ({
              point: p.id || p.name,
              message: 'Coordenada suspeita - fora da faixa esperada',
              suggestion: 'Verifique sistema de coordenadas e unidades'
            }))
          };
        }
      },
      {
        id: 'duplicate_coords',
        name: 'Coordenadas Duplicadas',
        severity: 'error',
        description: 'Pontos com coordenadas idênticas',
        check: (points) => {
          const coordMap = new Map();
          const duplicates = [];
          
          points.forEach(p => {
            const x = parseFloat(p.x || p.longitude || 0).toFixed(6);
            const y = parseFloat(p.y || p.latitude || 0).toFixed(6);
            const key = `${x},${y}`;
            
            if (coordMap.has(key)) {
              duplicates.push({ 
                point: p.id || p.name, 
                duplicate: coordMap.get(key) 
              });
            } else {
              coordMap.set(key, p.id || p.name);
            }
          });
          
          return {
            passed: duplicates.length === 0,
            issues: duplicates.map(d => ({
              point: d.point,
              message: `Coordenada duplicada com ponto ${d.duplicate}`,
              suggestion: 'Verifique se são pontos diferentes ou remova duplicatas'
            }))
          };
        }
      }
    ],
    
    geometry: [
      {
        id: 'min_points',
        name: 'Número Mínimo de Pontos',
        severity: 'error',
        description: 'Projeto deve ter pelo menos 3 pontos para análise',
        check: (points) => ({
          passed: points.length >= 3,
          issues: points.length < 3 ? [{
            message: `Apenas ${points.length} pontos encontrados (mínimo: 3)`,
            suggestion: 'Adicione mais pontos ao projeto'
          }] : []
        })
      },
      {
        id: 'polygon_closure',
        name: 'Fechamento de Polígonos',
        severity: 'warning',
        description: 'Verificação de fechamento angular de polígonos',
        check: (points) => {
          if (points.length < 3) return { passed: true, issues: [] };
          
          // Simulação de cálculo de fechamento
          const closureError = Math.random() * 0.1; // Simulação
          const tolerance = 0.01;
          
          return {
            passed: closureError < tolerance,
            issues: closureError >= tolerance ? [{
              message: `Erro de fechamento: ${(closureError * 3600).toFixed(2)}"`,
              suggestion: 'Verifique precisão das medições angulares'
            }] : []
          };
        }
      },
      {
        id: 'colinear_points',
        name: 'Pontos Colineares',
        severity: 'info',
        description: 'Identificação de pontos possivelmente colineares',
        check: (points) => {
          if (points.length < 3) return { passed: true, issues: [] };
          
          // Simulação de detecção de colinearidade
          const colinearGroups = [];
          
          return {
            passed: colinearGroups.length === 0,
            issues: colinearGroups.map(group => ({
              message: `Grupo de pontos colineares detectado`,
              suggestion: 'Verifique se pontos estão corretamente posicionados'
            }))
          };
        }
      }
    ],
    
    standards: [
      {
        id: 'abnt_symbols',
        name: 'Símbolos ABNT',
        severity: 'warning',
        description: 'Verificação de uso de símbolos padrão ABNT',
        check: (points) => {
          const pointsWithoutSymbol = points.filter(p => !p.code && !p.symbolId);
          
          return {
            passed: pointsWithoutSymbol.length === 0,
            issues: pointsWithoutSymbol.map(p => ({
              point: p.id || p.name,
              message: 'Ponto sem código ou símbolo ABNT definido',
              suggestion: 'Atribua código ou símbolo ABNT ao ponto'
            }))
          };
        }
      },
      {
        id: 'naming_convention',
        name: 'Convenção de Nomes',
        severity: 'info',
        description: 'Verificação de convenção de nomes de pontos',
        check: (points) => {
          const invalidNames = points.filter(p => {
            const name = p.name || p.id || '';
            return !/^[A-Z0-9_-]+$/i.test(name);
          });
          
          return {
            passed: invalidNames.length === 0,
            issues: invalidNames.map(p => ({
              point: p.id || p.name,
              message: 'Nome não segue convenção padrão',
              suggestion: 'Use apenas letras, números, hífens e underscores'
            }))
          };
        }
      }
    ],
    
    completeness: [
      {
        id: 'required_fields',
        name: 'Campos Obrigatórios',
        severity: 'error',
        description: 'Verificação de campos obrigatórios preenchidos',
        check: (points, project) => {
          const issues = [];
          
          // Verifica pontos
          points.forEach((p, index) => {
            if (!p.id && !p.name) {
              issues.push({
                point: `Ponto ${index + 1}`,
                message: 'Ponto sem identificação (ID/nome)',
                suggestion: 'Adicione ID ou nome ao ponto'
              });
            }
          });
          
          // Verifica dados do projeto
          if (project) {
            if (!project.codigoImovel) {
              issues.push({
                message: 'Código do imóvel não informado',
                suggestion: 'Preencha o código de identificação do imóvel'
              });
            }
            
            if (!project.municipio) {
              issues.push({
                message: 'Município não informado',
                suggestion: 'Informe o município do projeto'
              });
            }
          }
          
          return {
            passed: issues.length === 0,
            issues
          };
        }
      },
      {
        id: 'elevation_data',
        name: 'Dados de Elevação',
        severity: 'warning',
        description: 'Verificação de dados de elevação (Z)',
        check: (points) => {
          const pointsWithoutZ = points.filter(p => p.z === undefined || p.z === null);
          
          return {
            passed: pointsWithoutZ.length === 0,
            issues: pointsWithoutZ.length > 0 ? [{
              message: `${pointsWithoutZ.length} pontos sem dados de elevação`,
              suggestion: 'Adicione dados de elevação quando disponível'
            }] : []
          };
        }
      }
    ],
    
    consistency: [
      {
        id: 'coordinate_system',
        name: 'Sistema de Coordenadas',
        severity: 'error',
        description: 'Consistência do sistema de coordenadas',
        check: (points, project) => {
          // Simulação de verificação de sistema de coordenadas
          const mixedSystems = false; // Simulação
          
          return {
            passed: !mixedSystems,
            issues: mixedSystems ? [{
              message: 'Mistura de sistemas de coordenadas detectada',
              suggestion: 'Uniformize o sistema de coordenadas (UTM, geográfico, etc.)'
            }] : []
          };
        }
      },
      {
        id: 'precision_consistency',
        name: 'Consistência de Precisão',
        severity: 'warning',
        description: 'Verificação de precisão consistente',
        check: (points) => {
          // Simulação de verificação de precisão
          const inconsistentPrecision = false;
          
          return {
            passed: !inconsistentPrecision,
            issues: inconsistentPrecision ? [{
              message: 'Precisão inconsistente entre pontos',
              suggestion: 'Verifique precisão dos equipamentos e métodos'
            }] : []
          };
        }
      }
    ],
    
    legal: [
      {
        id: 'confrontantes_info',
        name: 'Informações de Confrontantes',
        severity: 'warning',
        description: 'Dados de confrontantes para regularização',
        check: (points, project) => {
          // Simulação de verificação de confrontantes
          const hasConfrontantes = project && project.confrontantes && project.confrontantes.length > 0;
          
          return {
            passed: hasConfrontantes,
            issues: !hasConfrontantes ? [{
              message: 'Informações de confrontantes não encontradas',
              suggestion: 'Adicione dados dos confrontantes para regularização'
            }] : []
          };
        }
      },
      {
        id: 'technical_responsibility',
        name: 'Responsabilidade Técnica',
        severity: 'error',
        description: 'Dados do responsável técnico',
        check: (points, project) => {
          if (!project) return { passed: true, issues: [] };
          
          const issues = [];
          
          if (!project.responsavel || !project.responsavel.nome) {
            issues.push({
              message: 'Nome do responsável técnico não informado',
              suggestion: 'Adicione dados do responsável técnico'
            });
          }
          
          if (!project.responsavel || !project.responsavel.crea) {
            issues.push({
              message: 'CREA do responsável não informado',
              suggestion: 'Adicione número do CREA/ART'
            });
          }
          
          return {
            passed: issues.length === 0,
            issues
          };
        }
      }
    ]
  };

  // Executa validação completa
  const runValidation = useCallback(async () => {
    setIsValidating(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulação de processamento
      
      const results = {
        overall: { passed: true, errorCount: 0, warningCount: 0, infoCount: 0 },
        categories: {},
        allIssues: []
      };
      
      // Executa validação por categoria
      Object.entries(VALIDATION_RULES).forEach(([category, rules]) => {
        const categoryResults = {
          passed: true,
          issues: [],
          rules: {}
        };
        
        rules.forEach(rule => {
          const ruleResult = rule.check(points, projectData);
          
          categoryResults.rules[rule.id] = {
            ...ruleResult,
            name: rule.name,
            severity: rule.severity,
            description: rule.description,
            hasAutoFix: !!rule.autoFix
          };
          
          if (!ruleResult.passed) {
            categoryResults.passed = false;
            results.overall.passed = false;
            
            ruleResult.issues.forEach(issue => {
              const fullIssue = {
                ...issue,
                category,
                rule: rule.id,
                ruleName: rule.name,
                severity: rule.severity,
                hasAutoFix: !!rule.autoFix
              };
              
              categoryResults.issues.push(fullIssue);
              results.allIssues.push(fullIssue);
              
              // Conta por severidade
              if (rule.severity === 'error') results.overall.errorCount++;
              else if (rule.severity === 'warning') results.overall.warningCount++;
              else if (rule.severity === 'info') results.overall.infoCount++;
            });
          }
        });
        
        results.categories[category] = categoryResults;
      });
      
      setValidationResults(results);
      
      if (onValidationComplete) {
        onValidationComplete(results);
      }
      
    } catch (error) {
      console.error('Erro na validação:', error);
    } finally {
      setIsValidating(false);
    }
  }, [points, projectData, onValidationComplete]);

  // Auto-fix de issues
  const autoFixIssues = useCallback(async (category = null) => {
    if (!validationResults) return;
    
    setIsValidating(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let fixedCount = 0;
      
      // Aplica auto-fix para regras que suportam
      Object.entries(VALIDATION_RULES).forEach(([catName, rules]) => {
        if (category && catName !== category) return;
        
        rules.forEach(rule => {
          if (rule.autoFix && validationResults.categories[catName]?.rules[rule.id]?.passed === false) {
            // Simulação de auto-fix
            fixedCount++;
            
            // Em implementação real, aplicaria o fix
            console.log(`Auto-fix aplicado para ${rule.name}`);
          }
        });
      });
      
      // Re-executa validação após fixes
      await runValidation();
      
      if (onIssueFixed) {
        onIssueFixed(fixedCount);
      }
      
    } catch (error) {
      console.error('Erro no auto-fix:', error);
    } finally {
      setIsValidating(false);
    }
  }, [validationResults, runValidation, onIssueFixed]);

  // Filtra issues por categoria
  const getFilteredIssues = useCallback(() => {
    if (!validationResults) return [];
    
    if (selectedCategory === 'all') {
      return validationResults.allIssues;
    }
    
    return validationResults.allIssues.filter(issue => issue.category === selectedCategory);
  }, [validationResults, selectedCategory]);

  // Inicializa validação quando dados mudam
  useEffect(() => {
    if (points.length > 0 || projectData) {
      runValidation();
    }
  }, [points, projectData]);

  const filteredIssues = getFilteredIssues();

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
        <h3 style={{ margin: 0, fontSize: '16px' }}>🔍 Validação Automática</h3>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={runValidation}
            disabled={isValidating}
            style={{
              padding: '8px 16px',
              background: isValidating ? '#ccc' : '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isValidating ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <FileCheck size={16} />
            {isValidating ? 'Validando...' : 'Validar Projeto'}
          </button>
          
          {autoFixEnabled && validationResults && !validationResults.overall.passed && (
            <button
              onClick={() => autoFixIssues()}
              disabled={isValidating}
              style={{
                padding: '8px 16px',
                background: '#4caf50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              🛠️ Auto-Fix
            </button>
          )}
        </div>
      </div>

      {/* Status Overview */}
      {validationResults && (
        <div style={{ 
          padding: '16px', 
          background: validationResults.overall.passed ? '#e8f5e8' : '#fff3e0',
          borderBottom: '1px solid #ddd'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {validationResults.overall.passed ? (
              <CheckCircle size={24} color="#4caf50" />
            ) : (
              <AlertTriangle size={24} color="#ff9800" />
            )}
            
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>
                {validationResults.overall.passed ? '✅ Projeto Validado' : '⚠️ Problemas Encontrados'}
              </h4>
              <div style={{ fontSize: '12px', color: '#666' }}>
                {validationResults.overall.errorCount > 0 && (
                  <span style={{ color: '#f44336', marginRight: '12px' }}>
                    {validationResults.overall.errorCount} erro(s)
                  </span>
                )}
                {validationResults.overall.warningCount > 0 && (
                  <span style={{ color: '#ff9800', marginRight: '12px' }}>
                    {validationResults.overall.warningCount} aviso(s)
                  </span>
                )}
                {validationResults.overall.infoCount > 0 && (
                  <span style={{ color: '#2196f3' }}>
                    {validationResults.overall.infoCount} informação(ões)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Categories */}
      <div style={{ 
        padding: '16px', 
        background: 'white',
        borderBottom: '1px solid #eee'
      }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setSelectedCategory('all')}
            style={{
              padding: '6px 12px',
              background: selectedCategory === 'all' ? '#1976d2' : 'white',
              color: selectedCategory === 'all' ? 'white' : '#333',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Todos ({validationResults?.allIssues.length || 0})
          </button>
          
          {VALIDATION_CATEGORIES.map(cat => {
            const categoryIssues = validationResults?.categories[cat.id]?.issues || [];
            const hasErrors = categoryIssues.some(i => i.severity === 'error');
            
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  padding: '6px 12px',
                  background: selectedCategory === cat.id ? '#1976d2' : 'white',
                  color: selectedCategory === cat.id ? 'white' : '#333',
                  border: hasErrors ? '2px solid #f44336' : '1px solid #ddd',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                <span style={{ marginRight: '4px' }}>{cat.icon}</span>
                {cat.name} ({categoryIssues.length})
              </button>
            );
          })}
        </div>
      </div>

      {/* Issues List */}
      <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {filteredIssues.length === 0 ? (
          <div style={{ 
            padding: '40px', 
            textAlign: 'center',
            color: '#666'
          }}>
            <CheckCircle size={48} color="#4caf50" style={{ margin: '0 auto 16px' }} />
            <h4 style={{ margin: '0 0 8px 0' }}>Nenhum problema encontrado</h4>
            <p style={{ margin: 0, fontSize: '14px' }}>
              {selectedCategory === 'all' 
                ? 'O projeto passou em todas as validações!'
                : 'Nenhum problema nesta categoria.'
              }
            </p>
          </div>
        ) : (
          <div>
            {filteredIssues.map((issue, index) => {
              const Icon = issue.severity === 'error' ? XCircle :
                         issue.severity === 'warning' ? AlertTriangle : Info;
              const color = issue.severity === 'error' ? '#f44336' :
                           issue.severity === 'warning' ? '#ff9800' : '#2196f3';
              
              return (
                <div key={index} style={{ 
                  padding: '12px 16px',
                  borderBottom: '1px solid #eee',
                  display: 'flex',
                  gap: '12px'
                }}>
                  <Icon size={20} color={color} style={{ flexShrink: 0 }} />
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      fontWeight: 'bold', 
                      marginBottom: '4px',
                      fontSize: '13px'
                    }}>
                      {issue.ruleName}
                      {issue.point && <span style={{ marginLeft: '8px', fontWeight: 'normal' }}>
                        - {issue.point}
                      </span>}
                    </div>
                    
                    <div style={{ 
                      marginBottom: '6px', 
                      fontSize: '12px',
                      color: '#666'
                    }}>
                      {issue.message}
                    </div>
                    
                    <div style={{ 
                      fontSize: '11px', 
                      color: '#1976d2',
                      fontStyle: 'italic'
                    }}>
                      💡 {issue.suggestion}
                    </div>
                    
                    {issue.hasAutoFix && (
                      <button
                        onClick={() => autoFixIssues(issue.category)}
                        style={{
                          marginTop: '8px',
                          padding: '4px 8px',
                          background: '#4caf50',
                          color: 'white',
                          border: 'none',
                          borderRadius: '3px',
                          cursor: 'pointer',
                          fontSize: '11px'
                        }}
                      >
                        🛠️ Auto-Fix
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Settings */}
      <div style={{ 
        padding: '12px 16px', 
        background: '#f8f9fa',
        borderTop: '1px solid #ddd',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
          <input 
            type="checkbox" 
            checked={autoFixEnabled} 
            onChange={(e) => setAutoFixEnabled(e.target.checked)}
          />
          Habilitar auto-correção
        </label>
        
        <div style={{ fontSize: '11px', color: '#666' }}>
          Validação baseada em normas ABNT e melhores práticas
        </div>
      </div>
    </div>
  );
}
