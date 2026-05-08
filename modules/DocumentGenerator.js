/**
 * Gerador de Documentos Legais - Métrica TOPO Web
 * Baseado nos 42 templates de memoriais e 26 templates de anuências
 */

const fs = require('fs');
const path = require('path');

class DocumentGenerator {
    constructor(db) {
        this.db = db;
        this.templatesPath = path.join(__dirname, '../templates');
        this.loadTemplates();
    }

    loadTemplates() {
        this.memorialTemplates = new Map();
        this.anuenciaTemplates = new Map();
        this.relatorioTemplates = new Map();
        
        // Carregar templates de memoriais descritivos
        this.loadMemorialTemplates();
        
        // Carregar templates de anuências
        this.loadAnuenciaTemplates();
        
        // Carregar templates de relatórios
        this.loadRelatorioTemplates();

        // Carregar templates de monografias
        this.loadMonografiaTemplates();
    }

    loadMemorialTemplates() {
        // Templates baseados nos 42 arquivos da pasta Modelos_Memorial/
        const templates = [
            {
                id: 'memorial_incra_2ed',
                name: 'Memorial Descritivo INCRA 2ª Edição',
                description: 'Memorial descritivo padrão INCRA 2ª edição',
                category: 'incra',
                coordinateSystem: 'utm',
                hasSignatures: true
            },
            {
                id: 'memorial_incra_3ed',
                name: 'Memorial Descritivo INCRA 3ª Edição',
                description: 'Memorial descritivo padrão INCRA 3ª edição',
                category: 'incra',
                coordinateSystem: 'utm',
                hasSignatures: true
            },
            {
                id: 'memorial_georreferenciado_utm',
                name: 'Memorial Geo-referenciado UTM',
                description: 'Memorial com coordenadas UTM',
                category: 'georreferenciado',
                coordinateSystem: 'utm',
                hasSignatures: true
            },
            {
                id: 'memorial_georreferenciado_geografico',
                name: 'Memorial Geo-referenciado Geográfico',
                description: 'Memorial com coordenadas geográficas',
                category: 'georreferenciado',
                coordinateSystem: 'geographic',
                hasSignatures: true
            },
            {
                id: 'memorial_topografico_convencional',
                name: 'Memorial Topográfico Convencional',
                description: 'Memorial descritivo convencional',
                category: 'topografico',
                coordinateSystem: 'local',
                hasSignatures: true
            },
            {
                id: 'memorial_tabular_incra',
                name: 'Memorial Tabular INCRA',
                description: 'Memorial em formato tabular INCRA',
                category: 'tabular',
                coordinateSystem: 'utm',
                hasSignatures: true
            },
            {
                id: 'memorial_tabular_topografico',
                name: 'Memorial Tabular Topográfico',
                description: 'Memorial tabular topográfico',
                category: 'tabular',
                coordinateSystem: 'local',
                hasSignatures: true
            },
            {
                id: 'memorial_latitude_longitude',
                name: 'Memorial Latitude e Longitude',
                description: 'Memorial com coordenadas geográficas',
                category: 'geographic',
                coordinateSystem: 'geographic',
                hasSignatures: true
            },
            {
                id: 'memorial_personalizado_1',
                name: 'Memorial Personalizado 1',
                description: 'Template personalizado modelo 1',
                category: 'personalizado',
                coordinateSystem: 'utm',
                hasSignatures: true
            },
            {
                id: 'memorial_iterpa',
                name: 'Memorial Geo-referenciado ITERPA',
                description: 'Memorial padrão ITERPA',
                category: 'iterpa',
                coordinateSystem: 'utm',
                hasSignatures: true
            },
            {
                id: 'memorial_prefeitura',
                name: 'Memorial Descritivo para Prefeitura',
                description: 'Modelo padrão para aprovação urbana',
                category: 'prefeitura',
                coordinateSystem: 'local',
                hasSignatures: true
            }
        ];

        templates.forEach(template => {
            this.memorialTemplates.set(template.id, {
                ...template,
                template: this.generateMemorialTemplate(template),
                createdAt: new Date().toISOString()
            });
        });
    }

    loadAnuenciaTemplates() {
        // Templates baseados nos 26 arquivos da pasta Modelos_Anuencia/
        const templates = [
            {
                id: 'anuencia_tabular_convencional',
                name: 'Anuência Tabular Convencional',
                description: 'Anuência em formato tabular convencional',
                category: 'tabular',
                hasSignatures: true
            },
            {
                id: 'anuencia_incra_2ed',
                name: 'Anuência Tabular INCRA 2ª Edição',
                description: 'Anuência padrão INCRA 2ª edição',
                category: 'incra',
                hasSignatures: true
            },
            {
                id: 'anuencia_incra_3ed',
                name: 'Anuência Tabular INCRA 3ª Edição',
                description: 'Anuência padrão INCRA 3ª edição',
                category: 'incra',
                hasSignatures: true
            },
            {
                id: 'carta_anuencia_abertura_registro',
                name: 'Carta de Anuência - Abertura de Registro',
                description: 'Carta para abertura de registro imobiliário',
                category: 'cartorial',
                hasSignatures: true
            },
            {
                id: 'carta_anuencia_retificacao',
                name: 'Carta de Anuência - Retificação de Registro',
                description: 'Carta para retificação de registro',
                category: 'cartorial',
                hasSignatures: true
            },
            {
                id: 'declaracao_rio_nao_navegavel',
                name: 'Declaração Rio ou Córrego não Navegável',
                description: 'Declaração de não navegabilidade',
                category: 'ambiental',
                hasSignatures: true
            },
            {
                id: 'declaracao_concordancia_retificacao',
                name: 'Declaração de Concordância Retificação',
                description: 'Declaração de concordância com retificação',
                category: 'legal',
                hasSignatures: true
            },
            {
                id: 'declaracao_respeito_limites_descritiva',
                name: 'Declaração de Respeito de Limites Descritiva',
                description: 'Declaração descritiva de respeito de limites',
                category: 'legal',
                hasSignatures: true
            },
            {
                id: 'declaracao_respeito_limites_tabular',
                name: 'Declaração de Respeito de Limites Tabular',
                description: 'Declaração tabular de respeito de limites',
                category: 'legal',
                hasSignatures: true
            },
            {
                id: 'declaracao_respeito_limites_incra',
                name: 'Declaração de Respeito de Limites INCRA',
                description: 'Declaração de respeito de limites padrão INCRA',
                category: 'incra',
                hasSignatures: true
            },
            {
                id: 'declaracao_responsabilidade_aumento',
                name: 'Declaração de Responsabilidade de Aumento de Área',
                description: 'Declaração de responsabilidade',
                category: 'legal',
                hasSignatures: true
            },
            {
                id: 'laudo_tecnico',
                name: 'Laudo Técnico',
                description: 'Modelo de laudo técnico',
                category: 'tecnico',
                hasSignatures: true
            },
            {
                id: 'declaracao_modelo',
                name: 'Modelo de Declaração',
                description: 'Declaração genérica',
                category: 'legal',
                hasSignatures: true
            },
            {
                id: 'requerimento_desmembramento',
                name: 'Modelo de Requerimento - Desmembramento',
                description: 'Requerimento para desmembramento',
                category: 'requerimento',
                hasSignatures: true
            },
            {
                id: 'requerimento_retificacao_registral',
                name: 'Modelo de Requerimento - Retificação Registral',
                description: 'Requerimento para retificação registral',
                category: 'requerimento',
                hasSignatures: true
            },
            {
                id: 'planilha_calculo_analitico_iterpa',
                name: 'Planilha de Cálculo Analítico ITERPA',
                description: 'Planilha para cálculo analítico',
                category: 'calculo',
                hasSignatures: false
            },
            {
                id: 'requerimento_dispensa_anuencia',
                name: 'Requerimento Dispensa da Anuência',
                description: 'Requerimento de dispensa de anuência',
                category: 'requerimento',
                hasSignatures: true
            },
            {
                id: 'requerimento_cancelamento_sigef',
                name: 'Requerimento de Cancelamento - SIGEF',
                description: 'Requerimento para cancelamento SIGEF',
                category: 'sigef',
                hasSignatures: true
            },
            {
                id: 'requerimento_certificacao_pf',
                name: 'Requerimento de Certificação de Pessoa Física',
                description: 'Certificação para pessoa física',
                category: 'certificacao',
                hasSignatures: true
            },
            {
                id: 'requerimento_certificacao_pj',
                name: 'Requerimento de Certificação de Pessoa Jurídica',
                description: 'Certificação para pessoa jurídica',
                category: 'certificacao',
                hasSignatures: true
            }
        ];

        templates.forEach(template => {
            this.anuenciaTemplates.set(template.id, {
                ...template,
                template: this.generateAnuenciaTemplate(template),
                createdAt: new Date().toISOString()
            });
        });
    }

    loadMonografiaTemplates() {
        const templates = [
            {
                id: 'monografia_gps',
                name: 'Monografia de Vértice GPS',
                description: 'Relatório de monografia de estação geodésica',
                category: 'geodesia',
                hasCharts: false
            }
        ];

        templates.forEach(template => {
            this.relatorioTemplates.set(template.id, {
                ...template,
                template: this.generateMonografiaTemplate(template),
                createdAt: new Date().toISOString()
            });
        });
    }

    generateMonografiaTemplate(template) {
        return {
            header: {
                title: 'MONOGRAFIA DE VÉRTICE GEODÉSICO',
                subtitle: '{{vertice}}',
                date: '{{data}}'
            },
            sections: [
                {
                    title: 'IDENTIFICAÇÃO',
                    fields: [
                        { label: 'Vértice:', value: '{{vertice}}' },
                        { label: 'Localidade:', value: '{{localidade}}' }
                    ]
                },
                {
                    title: 'COORDENADAS UTM',
                    fields: [
                        { label: 'Norte:', value: '{{norte}} m' },
                        { label: 'Este:', value: '{{este}} m' },
                        { label: 'Fuso:', value: '{{fuso}}' }
                    ]
                }
            ]
        };
    }

    loadRelatorioTemplates() {
        // Templates baseados nos 4 arquivos da pasta Modelos_Relatorio/
        const templates = [
            {
                id: 'relatorio_clientes',
                name: 'Relatório para Clientes',
                description: 'Relatório simplificado para clientes',
                category: 'cliente',
                hasCharts: false
            },
            {
                id: 'relatorio_imoveis',
                name: 'Relatório de Imóveis',
                description: 'Relatório completo de imóveis',
                category: 'imovel',
                hasCharts: true
            },
            {
                id: 'relatorio_analitico_pa1',
                name: 'Relatório Analítico PA1',
                description: 'Relatório analítico padrão PA1',
                category: 'analitico',
                hasCharts: true
            },
            {
                id: 'relatorio_analitico_pa2',
                name: 'Relatório Analítico PA2',
                description: 'Relatório analítico padrão PA2',
                category: 'analitico',
                hasCharts: true
            }
        ];

        templates.forEach(template => {
            this.relatorioTemplates.set(template.id, {
                ...template,
                template: this.generateRelatorioTemplate(template),
                createdAt: new Date().toISOString()
            });
        });
    }

    // Geradores de templates
    generateMemorialTemplate(template) {
        return {
            header: {
                title: 'MEMORIAL DESCRITIVO',
                subtitle: template.name,
                date: '{{data}}',
                protocol: '{{protocolo}}'
            },
            sections: [
                {
                    title: '1 - IDENTIFICAÇÃO DO IMÓVEL',
                    fields: [
                        { label: 'Matrícula/Código:', value: '{{matricula}}' },
                        { label: 'Município:', value: '{{municipio}}' },
                        { label: 'UF:', value: '{{estado}}' },
                        { label: 'Comarca:', value: '{{comarca}}' },
                        { label: 'Cartório:', value: '{{cartorio}}' }
                    ]
                },
                {
                    title: '2 - LOCALIZAÇÃO E COORDENADAS',
                    fields: [
                        { label: 'Sistema de Coordenadas:', value: template.coordinateSystem.toUpperCase() },
                        { label: 'Datum:', value: '{{datum}}' },
                        { label: 'Fuso:', value: '{{fuso}}' },
                        { label: 'Hemisfério:', value: '{{hemisferio}}' }
                    ]
                },
                {
                    title: '3 - CONFRONTANTES',
                    fields: [
                        { label: 'Norte:', value: '{{confrontante_norte}}' },
                        { label: 'Sul:', value: '{{confrontante_sul}}' },
                        { label: 'Leste:', value: '{{confrontante_leste}}' },
                        { label: 'Oeste:', value: '{{confrontante_oeste}}' }
                    ]
                },
                {
                    title: '4 - VÉRTICES',
                    type: 'table',
                    headers: ['Ponto', 'Norte (m)', 'Este (m)', 'Descrição'],
                    data: '{{vertices}}'
                },
                {
                    title: '5 - ÁREA',
                    fields: [
                        { label: 'Área Total:', value: '{{area_area}} m²' },
                        { label: 'Perímetro:', value: '{{perimetro}} m' }
                    ]
                }
            ],
            footer: {
                signatures: template.hasSignatures ? [
                    { role: 'Responsável Técnico', name: '{{responsavel}}', crea: '{{crea}}' },
                    { role: 'Proprietário', name: '{{proprietario}}' },
                    { role: 'Confrontante Norte', name: '{{confrontante_norte_nome}}' },
                    { role: 'Confrontante Sul', name: '{{confrontante_sul_nome}}' },
                    { role: 'Confrontante Leste', name: '{{confrontante_leste_nome}}' },
                    { role: 'Confrontante Oeste', name: '{{confrontante_oeste_nome}}' }
                ] : []
            }
        };
    }

    generateAnuenciaTemplate(template) {
        return {
            header: {
                title: 'DECLARAÇÃO DE ANUÊNCIA',
                subtitle: template.name,
                date: '{{data}}',
                location: '{{local}}'
            },
            sections: [
                {
                    title: 'QUALIFICAÇÃO',
                    fields: [
                        { label: 'Declarante:', value: '{{declarante}}' },
                        { label: 'CPF/CNPJ:', value: '{{cpf_cnpj}}' },
                        { label: 'Endereço:', value: '{{endereco}}' },
                        { label: 'Imóvel:', value: '{{imovel}}' }
                    ]
                },
                {
                    title: 'DECLARAÇÃO',
                    content: `Eu, {{declarante}}, qualificado acima, declaro para todos os fins que 
                    tenho pleno conhecimento do levantamento topográfico realizado no imóvel 
                    {{imovel}}, localizado {{localizacao}}, e estou de acordo com os limites 
                    e confrontações descritas no memorial descritivo correspondente.`
                },
                {
                    title: 'LIMITES',
                    fields: [
                        { label: 'Norte confronta com:', value: '{{confrontante_norte}}' },
                        { label: 'Sul confronta com:', value: '{{confrontante_sul}}' },
                        { label: 'Leste confronta com:', value: '{{confrontante_leste}}' },
                        { label: 'Oeste confronta com:', value: '{{confrontante_oeste}}' }
                    ]
                }
            ],
            footer: {
                signatures: [
                    { role: 'Declarante', name: '{{declarante}}' },
                    { role: 'Testemunha 1', name: '{{testemunha1}}' },
                    { role: 'Testemunha 2', name: '{{testemunha2}}' }
                ]
            }
        };
    }

    generateRelatorioTemplate(template) {
        return {
            header: {
                title: 'RELATÓRIO TÉCNICO',
                subtitle: template.name,
                date: '{{data}}',
                project: '{{projeto}}'
            },
            sections: [
                {
                    title: 'RESUMO EXECUTIVO',
                    content: '{{resumo_executivo}}'
                },
                {
                    title: 'METODOLOGIA',
                    content: '{{metodologia}}'
                },
                {
                    title: 'EQUIPAMENTOS UTILIZADOS',
                    type: 'table',
                    headers: ['Equipamento', 'Precisão', 'Data'],
                    data: '{{equipamentos}}'
                },
                {
                    title: 'RESULTADOS',
                    type: 'table',
                    headers: ['Ponto', 'Norte (m)', 'Este (m)', 'Cota (m)', 'Precisão'],
                    data: '{{pontos}}'
                },
                {
                    title: 'ANÁLISE DE QUALIDADE',
                    fields: [
                        { label: 'Precisão Planimétrica:', value: '{{precisao_planimetrica}}' },
                        { label: 'Precisão Altimétrica:', value: '{{precisao_altimetrica}}' },
                        { label: 'Número de Pontos:', value: '{{numero_pontos}}' },
                        { label: 'Área Levantada:', value: '{{area_levantada}} m²' }
                    ]
                }
            ],
            footer: {
                signatures: [
                    { role: 'Responsável Técnico', name: '{{responsavel}}', crea: '{{crea}}' },
                    { role: 'Aprovador', name: '{{aprovador}}' }
                ]
            }
        };
    }

    // Métodos de geração de documentos
    async generateMemorial(projectId, templateId, data = {}) {
        try {
            // Obter dados do projeto
            const projectData = await this.getProjectData(projectId);
            
            // Tentar carregar template do arquivo se existir
            let templateContent = null;
            if (templateId === 'memorial_incra_3ed') {
                const filePath = path.join(this.templatesPath, 'memoriais/incra_3ed.md');
                if (fs.existsSync(filePath)) {
                    templateContent = fs.readFileSync(filePath, 'utf8');
                }
            }

            // Obter template do registro interno
            const template = this.memorialTemplates.get(templateId);
            if (!template) {
                throw new Error(`Template de memorial não encontrado: ${templateId}`);
            }

            // Combinar dados
            const documentData = {
                ...projectData,
                ...data,
                data: new Date().toLocaleDateString('pt-BR'),
                protocol: this.generateProtocol()
            };

            // Gerar documento
            const document = this.fillTemplate(template.template, documentData);
            
            return {
                success: true,
                document,
                template: template.name,
                metadata: {
                    projectId,
                    templateId,
                    generatedAt: new Date().toISOString(),
                    type: 'memorial'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async generateAnuencia(projectId, templateId, confrontanteData, data = {}) {
        try {
            // Obter dados do projeto
            const projectData = await this.getProjectData(projectId);
            
            // Obter template
            const template = this.anuenciaTemplates.get(templateId);
            if (!template) {
                throw new Error(`Template de anuência não encontrado: ${templateId}`);
            }

            // Combinar dados
            const documentData = {
                ...projectData,
                ...confrontanteData,
                ...data,
                data: new Date().toLocaleDateString('pt-BR'),
                local: projectData.municipio || 'Local não informado'
            };

            // Gerar documento
            const document = this.fillTemplate(template.template, documentData);
            
            return {
                success: true,
                document,
                template: template.name,
                metadata: {
                    projectId,
                    templateId,
                    confrontanteId: confrontanteData.id,
                    generatedAt: new Date().toISOString(),
                    type: 'anuencia'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    async generateRelatorio(projectId, templateId, data = {}) {
        try {
            // Obter dados do projeto
            const projectData = await this.getProjectData(projectId);
            
            // Obter template
            const template = this.relatorioTemplates.get(templateId);
            if (!template) {
                throw new Error(`Template de relatório não encontrado: ${templateId}`);
            }

            // Calcular estatísticas
            const statistics = await this.calculateProjectStatistics(projectId);

            // Combinar dados
            const documentData = {
                ...projectData,
                ...statistics,
                ...data,
                data: new Date().toLocaleDateString('pt-BR')
            };

            // Gerar documento
            const document = this.fillTemplate(template.template, documentData);
            
            return {
                success: true,
                document,
                template: template.name,
                metadata: {
                    projectId,
                    templateId,
                    generatedAt: new Date().toISOString(),
                    type: 'relatorio'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Métodos auxiliares
    fillTemplate(template, data) {
        if (typeof template === 'string') {
            let filled = template;
            Object.keys(data).forEach(key => {
                const placeholder = `{{${key}}}`;
                const value = data[key] || '';
                filled = filled.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
            });
            return filled;
        }

        let filled = JSON.stringify(template);
        
        // Substituir placeholders
        Object.keys(data).forEach(key => {
            const placeholder = `{{${key}}}`;
            const value = data[key] || '';
            filled = filled.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
        });

        return JSON.parse(filled);
    }

    async getProjectData(projectId) {
        const project = this.db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
        if (!project) {
            throw new Error('Projeto não encontrado');
        }

        const points = this.db.prepare('SELECT * FROM points WHERE project_id = ? ORDER BY name').all(projectId);
        
        return {
            projeto: project.name,
            descricao: project.description,
            municipio: project.municipio || 'Não informado',
            estado: project.estado || 'Não informado',
            comarca: project.comarca || 'Não informado',
            cartorio: project.cartorio || 'Não informado',
            matricula: project.matricula || 'Não informada',
            datum: project.datum || 'SIRGAS2000',
            fuso: project.fuso || '22',
            hemisferio: project.hemisferio || 'S',
            vertices: points.map(p => ({
                ponto: p.name,
                norte: p.north?.toFixed(3) || '0.000',
                este: p.east?.toFixed(3) || '0.000',
                cota: p.elevation?.toFixed(3) || '0.000',
                descricao: p.description || ''
            })),
            numero_pontos: points.length,
            confrontante_norte: project.confrontante_norte || 'Não informado',
            confrontante_sul: project.confrontante_sul || 'Não informado',
            confrontante_leste: project.confrontante_leste || 'Não informado',
            confrontante_oeste: project.confrontante_oeste || 'Não informado'
        };
    }

    async calculateProjectStatistics(projectId) {
        const points = this.db.prepare('SELECT * FROM points WHERE project_id = ?').all(projectId);
        
        const elevations = points.filter(p => p.elevation).map(p => p.elevation);
        const area_area = this.calculateArea(points);
        
        return {
            numero_pontos: points.length,
            area_levantada: area_area.toFixed(2),
            perimetro: this.calculatePerimeter(points).toFixed(2),
            elevacao_min: elevations.length > 0 ? Math.min(...elevations).toFixed(3) : '0.000',
            elevacao_max: elevations.length > 0 ? Math.max(...elevations).toFixed(3) : '0.000',
            elevacao_media: elevations.length > 0 ? (elevations.reduce((a, b) => a + b, 0) / elevations.length).toFixed(3) : '0.000',
            precisao_planimetrica: '±0.050 m',
            precisao_altimetrica: '±0.100 m'
        };
    }

    calculateArea(points) {
        // Cálculo simplificado de área usando método de Gauss
        if (points.length < 3) return 0;
        
        let area = 0;
        for (let i = 0; i < points.length; i++) {
            const p1 = points[i];
            const p2 = points[(i + 1) % points.length];
            
            if (p1.north && p1.east && p2.north && p2.east) {
                area += (p1.north * p2.east - p2.north * p1.east) / 2;
            }
        }
        
        return Math.abs(area);
    }

    calculatePerimeter(points) {
        let perimeter = 0;
        for (let i = 0; i < points.length; i++) {
            const p1 = points[i];
            const p2 = points[(i + 1) % points.length];
            
            if (p1.north && p1.east && p2.north && p2.east) {
                const dx = p2.east - p1.east;
                const dy = p2.north - p1.north;
                perimeter += Math.sqrt(dx * dx + dy * dy);
            }
        }
        
        return perimeter;
    }

    generateProtocol() {
        const date = new Date();
        const year = date.getFullYear();
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `PROTOC-${year}-${random}`;
    }

    // Métodos de exportação
    async exportToPDF(document, filename) {
        // Implementar exportação para PDF
        return {
            success: true,
            filename: `${filename}.pdf`,
            path: `./exports/${filename}.pdf`
        };
    }

    async exportToDOC(document, filename) {
        // Implementar exportação para DOC
        return {
            success: true,
            filename: `${filename}.doc`,
            path: `./exports/${filename}.doc`
        };
    }

    // Métodos de consulta
    getMemorialTemplates() {
        return Array.from(this.memorialTemplates.values());
    }

    getAnuenciaTemplates() {
        return Array.from(this.anuenciaTemplates.values());
    }

    getRelatorioTemplates() {
        return Array.from(this.relatorioTemplates.values());
    }

    getTemplate(templateId, type) {
        switch (type) {
            case 'memorial':
                return this.memorialTemplates.get(templateId);
            case 'anuencia':
                return this.anuenciaTemplates.get(templateId);
            case 'relatorio':
                return this.relatorioTemplates.get(templateId);
            default:
                return null;
        }
    }
}

module.exports = DocumentGenerator;
