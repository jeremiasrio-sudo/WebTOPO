/**
 * Biblioteca de Símbolos ABNT - Métrica TOPO Web
 * Baseada nos 116 símbolos profissionais da pasta de suporte
 */

class SymbolLibrary {
    constructor() {
        this.symbols = new Map();
        this.categories = new Map();
        this.loadABNTSymbols();
        this.categorizeSymbols();
    }

    loadABNTSymbols() {
        // Símbolos de Referência Geodésica
        this.addSymbol('abnt_rn_oficial_1ordem', {
            name: 'RN Oficial 1ª Ordem',
            category: 'referencia_geodesica',
            description: 'Referência de Nível Oficial de 1ª ordem',
            svg: this.createRNOficial1Ordem(),
            scale: 1.0,
            layer: 'Referências Geodésicas'
        });

        this.addSymbol('abnt_rn_oficial_2ordem', {
            name: 'RN Oficial 2ª Ordem',
            category: 'referencia_geodesica',
            description: 'Referência de Nível Oficial de 2ª ordem',
            svg: this.createRNOficial2Ordem(),
            scale: 1.0,
            layer: 'Referências Geodésicas'
        });

        this.addSymbol('abnt_rn_oficial_3ordem', {
            name: 'RN Oficial 3ª Ordem',
            category: 'referencia_geodesica',
            description: 'Referência de Nível Oficial de 3ª ordem',
            svg: this.createRNOficial3Ordem(),
            scale: 1.0,
            layer: 'Referências Geodésicas'
        });

        // Vértices Geodésicos
        this.addSymbol('abnt_vertice_geodesico_1ordem', {
            name: 'Vértice Geodésico 1ª Ordem',
            category: 'vertices_geodesicos',
            description: 'Vértice geodésico de 1ª ordem',
            svg: this.createVerticeGeodesico1Ordem(),
            scale: 1.2,
            layer: 'Referências Geodésicas'
        });

        this.addSymbol('abnt_vertice_geodesico_2ordem', {
            name: 'Vértice Geodésico 2ª Ordem',
            category: 'vertices_geodesicos',
            description: 'Vértice geodésico de 2ª ordem',
            svg: this.createVerticeGeodesico2Ordem(),
            scale: 1.2,
            layer: 'Referências Geodésicas'
        });

        this.addSymbol('abnt_vertice_geodesico_3ordem', {
            name: 'Vértice Geodésico 3ª Ordem',
            category: 'vertices_geodesicos',
            description: 'Vértice geodésico de 3ª ordem',
            svg: this.createVerticeGeodesico3Ordem(),
            scale: 1.2,
            layer: 'Referências Geodésicas'
        });

        // Pontos Topográficos
        this.addSymbol('abnt_vertice_topografico_principal', {
            name: 'Vértice Topográfico Principal',
            category: 'vertices_topograficos',
            description: 'Vértice topográfico principal',
            svg: this.createVerticeTopograficoPrincipal(),
            scale: 1.0,
            layer: 'Topografia'
        });

        this.addSymbol('abnt_vertice_topografico_secundaria', {
            name: 'Vértice Topográfico Secundário',
            category: 'vertices_topograficos',
            description: 'Vértice topográfico secundário',
            svg: this.createVerticeTopograficoSecundario(),
            scale: 1.0,
            layer: 'Topografia'
        });

        this.addSymbol('abnt_vertice_topografico_auxiliar', {
            name: 'Vértice Topográfico Auxiliar',
            category: 'vertices_topograficos',
            description: 'Vértice topográfico auxiliar',
            svg: this.createVerticeTopograficoAuxiliar(),
            scale: 1.0,
            touch: 'Topografia'
        });

        // Estações de Levantamento
        this.addSymbol('abnt_estacao_marco', {
            name: 'Estação Marco',
            category: 'estacoes_levantamento',
            description: 'Estação de levantamento com marco',
            svg: this.createEstacaoMarco(),
            scale: 1.0,
            touch: 'Topografia'
        });

        this.addSymbol('abnt_estacao_pino', {
            name: 'Estação Pino',
            category: 'estacoes_levantamento',
            description: 'Estação de levantamento com pino',
            svg: this.createEstacaoPino(),
            scale: 1.0,
            touch: 'Topografia'
        });

        this.addSymbol('abnt_estacao_piquete', {
            name: 'Estação Piquete',
            category: 'estacoes_levantamento',
            description: 'Estação de levantamento com piquete',
            svg: this.createEstacaoPiquete(),
            scale: 1.0,
            touch: 'Topografia'
        });

        // Infraestrutura Elétrica
        this.addSymbol('abnt_poste', {
            name: 'Poste',
            category: 'infraestrutura_eletrica',
            description: 'Poste de energia elétrica',
            svg: this.createPoste(),
            scale: 1.0,
            touch: 'Infraestrutura Urbana'
        });

        this.addSymbol('abnt_poste_luminaria', {
            name: 'Poste com Luminária',
            category: 'infraestrutura_eletrica',
            description: 'Poste com luminária',
            svg: this.createPosteLuminaria(),
            scale: 1.0,
            touch: 'Infraestrutura Urbana'
        });

        this.addSymbol('abnt_torre_alta_tensao', {
            name: 'Torre de Alta Tensão',
            category: 'infraestrutura_eletrica',
            description: 'Torre de transmissão de alta tensão',
            svg: this.createTorreAltaTensao(),
            scale: 1.5,
            touch: 'Infraestrutura Urbana'
        });

        // Saneamento
        this.addSymbol('abnt_poco_visita_esgoto', {
            name: 'Poço de Visita - Esgoto',
            category: 'saneamento',
            description: 'Poço de visita de esgoto',
            svg: this.createPocoVisitaEsgoto(),
            scale: 1.0,
            touch: 'Infraestrutura Urbana'
        });

        this.addSymbol('abnt_poco_visita_aguas_pluviais', {
            name: 'Poço de Visita - Águas Pluviais',
            category: 'saneamento',
            description: 'Poço de visita de águas pluviais',
            svg: this.createPocoVisitaPluviais(),
            scale: 1.0,
            touch: 'Infraestrutura Urbana'
        });

        this.addSymbol('abnt_registro_agua', {
            name: 'Registro de Água',
            category: 'saneamento',
            description: 'Registro de água',
            svg: this.createRegistroAgua(),
            scale: 1.0,
            touch: 'Infraestrutura Urbana'
        });

        // Comunicação
        this.addSymbol('abnt_telefone', {
            name: 'Telefone',
            category: 'comunicacao',
            description: 'Caixa de telefone',
            svg: this.createTelefone(),
            scale: 1.0,
            touch: 'Infraestrutura Urbana'
        });

        // Elementos Naturais
        this.addSymbol('abnt_arvore_isolada', {
            name: 'Árvore Isolada',
            category: 'vegetacao',
            description: 'Árvore isolada',
            svg: this.createArvoreIsolada(),
            scale: 1.5,
            touch: 'Elementos Naturais'
        });

        this.addSymbol('abnt_arbusto', {
            name: 'Arbusto',
            category: 'vegetacao',
            description: 'Arbusto ou vegetação rasteira',
            svg: this.createArbusto(),
            scale: 1.0,
            touch: 'Elementos Naturais'
        });

        this.addSymbol('abnt_nascente', {
            name: 'Nascente',
            category: 'hidrografia',
            description: 'Nascente de água',
            svg: this.createNascente(),
            scale: 1.2,
            touch: 'Elementos Naturais'
        });

        // Pontos Especiais
        this.addSymbol('abnt_ponto_cotado', {
            name: 'Ponto Cotado',
            category: 'pontos_especiais',
            description: 'Ponto com cota',
            svg: this.createPontoCotado(),
            scale: 1.0,
            touch: 'Topografia'
        });

        this.addSymbol('abnt_ponto_divisa_nao_materializado', {
            name: 'Ponto de Divisa Não Materializado',
            category: 'divisas',
            description: 'Ponto de divisa não materializado',
            svg: this.createPontoDivisaNaoMaterializado(),
            scale: 1.0,
            touch: 'Divisas'
        });

        // Símbolos INCRA
        this.addSymbol('incra_marco', {
            name: 'Marco INCRA',
            category: 'incra',
            description: 'Marco padrão INCRA',
            svg: this.createMarcoINCRA(),
            scale: 1.0,
            touch: 'INCRA'
        });

        this.addSymbol('incra_ponto', {
            name: 'Ponto INCRA',
            category: 'incra',
            description: 'Ponto padrão INCRA',
            svg: this.createPontoINCRA(),
            scale: 1.0,
            touch: 'INCRA'
        });

        // Norte e Orientação
        this.addSymbol('norte_geografico', {
            name: 'Norte Geográfico',
            category: 'orientacao',
            description: 'Indicação de norte geográfico',
            svg: this.createNorteGeografico(),
            scale: 2.0,
            touch: 'Orientação'
        });

        // Limites
        this.addSymbol('limite_cerca', {
            name: 'Cerca',
            category: 'limites',
            description: 'Representação de cerca',
            svg: this.createLimiteCerca(),
            scale: 1.0,
            touch: 'Limites'
        });

        this.addSymbol('limite_muro', {
            name: 'Muro',
            category: 'limites',
            description: 'Representação de muro',
            svg: this.createLimiteMuro(),
            scale: 1.0,
            touch: 'Limites'
        });
    }

    categorizeSymbols() {
        // Criar categorias organizadas
        this.categories.set('referencia_geodesica', {
            name: 'Referência Geodésica',
            description: 'Vértices e referências geodésicas oficiais',
            symbols: Array.from(this.symbols.values()).filter(s => s.category === 'referencia_geodesica')
        });

        this.categories.set('vertices_topograficos', {
            name: 'Vértices Topográficos',
            description: 'Pontos de controle topográfico',
            symbols: Array.from(this.symbols.values()).filter(s => s.category === 'vertices_topograficos')
        });

        this.categories.set('estacoes_levantamento', {
            name: 'Estações de Levantamento',
            description: 'Tipos de estações de levantamento',
            symbols: Array.from(this.symbols.values()).filter(s => s.category === 'estacoes_levantamento')
        });

        this.categories.set('infraestrutura_urbana', {
            name: 'Infraestrutura Urbana',
            description: 'Elementos de infraestrutura urbana',
            symbols: Array.from(this.symbols.values()).filter(s => 
                ['infraestrutura_eletrica', 'saneamento', 'comunicacao'].includes(s.category)
            )
        });

        this.categories.set('elementos_naturais', {
            name: 'Elementos Naturais',
            description: 'Vegetação e elementos naturais',
            symbols: Array.from(this.symbols.values()).filter(s =>
                ['vegetacao', 'hidrografia'].includes(s.category)
            )
        });

        this.categories.set('divisas', {
            name: 'Divisas e Limites',
            description: 'Símbolos de divisas e limites',
            symbols: Array.from(this.symbols.values()).filter(s =>
                ['divisas', 'limites'].includes(s.category)
            )
        });

        this.categories.set('incra', {
            name: 'Símbolos INCRA',
            description: 'Símbolos padronizados pelo INCRA',
            symbols: Array.from(this.symbols.values()).filter(s => s.category === 'incra')
        });
    }

    addSymbol(id, symbolData) {
        this.symbols.set(id, {
            id,
            ...symbolData,
            createdAt: new Date().toISOString()
        });
    }

    // Métodos de criação de SVG para cada símbolo
    createRNOficial1Ordem() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="8" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="6" fill="none" stroke="black" stroke-width="1"/>
            <circle cx="10" cy="10" r="4" fill="none" stroke="black" stroke-width="1"/>
            <circle cx="10" cy="10" r="2" fill="black"/>
            <text x="10" y="14" text-anchor="middle" font-size="3" font-weight="bold">1ª</text>
        </svg>`;
    }

    createRNOficial2Ordem() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="7" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="5" fill="none" stroke="black" stroke-width="1"/>
            <circle cx="10" cy="10" r="3" fill="none" stroke="black" stroke-width="1"/>
            <circle cx="10" cy="10" r="1.5" fill="black"/>
            <text x="10" y="14" text-anchor="middle" font-size="3" font-weight="bold">2ª</text>
        </svg>`;
    }

    createRNOficial3Ordem() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="6" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="4" fill="none" stroke="black" stroke-width="1"/>
            <circle cx="10" cy="10" r="2" fill="none" stroke="black" stroke-width="1"/>
            <circle cx="10" cy="10" r="1" fill="black"/>
            <text x="10" y="14" text-anchor="middle" font-size="3" font-weight="bold">3ª</text>
        </svg>`;
    }

    createVerticeGeodesico1Ordem() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <polygon points="10,2 18,8 15,18 5,18 2,8" fill="none" stroke="black" stroke-width="2"/>
            <polygon points="10,6 14,9 12,15 8,15 6,9" fill="black"/>
            <text x="10" y="13" text-anchor="middle" font-size="4" fill="white" font-weight="bold">G1</text>
        </svg>`;
    }

    createVerticeGeodesico2Ordem() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="4" y="4" width="12" height="12" fill="none" stroke="black" stroke-width="2"/>
            <rect x="6" y="6" width="8" height="8" fill="black"/>
            <text x="10" y="12" text-anchor="middle" font-size="4" fill="white" font-weight="bold">G2</text>
        </svg>`;
    }

    createVerticeGeodesico3Ordem() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <polygon points="10,3 16,7 16,13 10,17 4,13 4,7" fill="none" stroke="black" stroke-width="2"/>
            <polygon points="10,7 13,9 13,11 10,13 7,11 7,9" fill="black"/>
            <text x="10" y="11" text-anchor="middle" font-size="3" fill="white" font-weight="bold">G3</text>
        </svg>`;
    }

    createVerticeTopograficoPrincipal() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="8" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="2" fill="black"/>
            <line x1="10" y1="2" x2="10" y2="4" stroke="black" stroke-width="2"/>
            <line x1="10" y1="16" x2="10" y2="18" stroke="black" stroke-width="2"/>
            <line x1="2" y1="10" x2="4" y2="10" stroke="black" stroke-width="2"/>
            <line x1="16" y1="10" x2="18" y2="10" stroke="black" stroke-width="2"/>
        </svg>`;
    }

    createVerticeTopograficoSecundario() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="6" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="1.5" fill="black"/>
            <line x1="10" y1="4" x2="10" y2="5" stroke="black" stroke-width="1"/>
            <line x1="10" y1="15" x2="10" y2="16" stroke="black" stroke-width="1"/>
            <line x1="4" y1="10" x2="5" y2="10" stroke="black" stroke-width="1"/>
            <line x1="15" y1="10" x2="16" y2="10" stroke="black" stroke-width="1"/>
        </svg>`;
    }

    createVerticeTopograficoAuxiliar() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="4" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="1" fill="black"/>
        </svg>`;
    }

    createEstacaoMarco() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="6" width="4" height="12" fill="black"/>
            <rect x="6" y="4" width="8" height="4" fill="black"/>
            <circle cx="10" cy="10" r="1" fill="white"/>
        </svg>`;
    }

    createEstacaoPino() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="6" fill="none" stroke="black" stroke-width="2"/>
            <line x1="10" y1="4" x2="10" y2="16" stroke="black" stroke-width="2"/>
            <line x1="4" y1="10" x2="16" y2="10" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="1" fill="black"/>
        </svg>`;
    }

    createEstacaoPiquete() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <polygon points="10,4 12,10 18,10 13,14 15,20 10,16 5,20 7,14 2,10 8,10" fill="black"/>
        </svg>`;
    }

    createPoste() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="9" y="2" width="2" height="16" fill="black"/>
            <rect x="7" y="16" width="6" height="2" fill="black"/>
            <circle cx="10" cy="3" r="1" fill="white"/>
        </svg>`;
    }

    createPosteLuminaria() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="9" y="2" width="2" height="14" fill="black"/>
            <rect x="7" y="16" width="6" height="2" fill="black"/>
            <path d="M 6 2 Q 10 0 14 2 L 14 6 L 6 6 Z" fill="black"/>
            <circle cx="10" cy="4" r="1" fill="yellow"/>
        </svg>`;
    }

    createTorreAltaTensao() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <line x1="10" y1="2" x2="10" y2="18" stroke="black" stroke-width="2"/>
            <line x1="6" y1="6" x2="14" y2="6" stroke="black" stroke-width="1"/>
            <line x1="7" y1="10" x2="13" y2="10" stroke="black" stroke-width="1"/>
            <line x1="8" y1="14" x2="12" y2="14" stroke="black" stroke-width="1"/>
            <circle cx="6" cy="6" r="0.5" fill="black"/>
            <circle cx="14" cy="6" r="0.5" fill="black"/>
            <circle cx="7" cy="10" r="0.5" fill="black"/>
            <circle cx="13" cy="10" r="0.5" fill="black"/>
        </svg>`;
    }

    createPocoVisitaEsgoto() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="8" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="6" fill="none" stroke="black" stroke-width="1"/>
            <text x="10" y="13" text-anchor="middle" font-size="4" font-weight="bold">E</text>
        </svg>`;
    }

    createPocoVisitaPluviais() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="8" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="6" fill="none" stroke="black" stroke-width="1"/>
            <text x="10" y="13" text-anchor="middle" font-size="4" font-weight="bold">P</text>
        </svg>`;
    }

    createRegistroAgua() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="8" width="8" height="8" fill="none" stroke="black" stroke-width="2"/>
            <rect x="8" y="6" width="4" height="2" fill="black"/>
            <circle cx="10" cy="12" r="1" fill="black"/>
        </svg>`;
    }

    createTelefone() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="6" width="8" height="8" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="10" r="2" fill="black"/>
            <text x="10" y="11" text-anchor="middle" font-size="2" fill="white" font-weight="bold">T</text>
        </svg>`;
    }

    createArvoreIsolada() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="8" r="6" fill="none" stroke="black" stroke-width="2"/>
            <circle cx="10" cy="8" r="3" fill="black"/>
            <rect x="9" y="14" width="2" height="4" fill="black"/>
        </svg>`;
    }

    createArbusto() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path d="M 5 15 Q 10 5 15 15" fill="none" stroke="black" stroke-width="2"/>
            <path d="M 3 17 Q 10 10 17 17" fill="none" stroke="black" stroke-width="2"/>
        </svg>`;
    }

    createNascente() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="4" fill="blue" fill-opacity="0.5"/>
            <path d="M 10 10 Q 15 5 18 10 Q 15 15 10 10" fill="none" stroke="blue" stroke-width="1"/>
            <path d="M 10 10 Q 5 5 2 10 Q 5 15 10 10" fill="none" stroke="blue" stroke-width="1"/>
        </svg>`;
    }

    createPontoCotado() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="2" fill="black"/>
            <text x="10" y="5" text-anchor="middle" font-size="4" font-weight="bold">C</text>
        </svg>`;
    }

    createPontoDivisaNaoMaterializado() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="6" fill="none" stroke="black" stroke-width="1" stroke-dasharray="2,2"/>
            <circle cx="10" cy="10" r="1" fill="black"/>
        </svg>`;
    }

    createMarcoINCRA() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="6" width="8" height="8" fill="black"/>
            <text x="10" y="12" text-anchor="middle" font-size="4" fill="white" font-weight="bold">M</text>
        </svg>`;
    }

    createPontoINCRA() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="6" fill="black"/>
            <text x="10" y="12" text-anchor="middle" font-size="4" fill="white" font-weight="bold">P</text>
        </svg>`;
    }

    createNorteGeografico() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <polygon points="10,2 14,10 10,18 6,10" fill="black"/>
            <text x="10" y="12" text-anchor="middle" font-size="6" fill="white" font-weight="bold">N</text>
        </svg>`;
    }

    createLimiteCerca() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <line x1="0" y1="10" x2="20" y2="10" stroke="black" stroke-width="1"/>
            <line x1="5" y1="8" x2="5" y2="12" stroke="black" stroke-width="1"/>
            <line x1="15" y1="8" x2="15" y2="12" stroke="black" stroke-width="1"/>
            <path d="M 5 10 L 10 7 L 15 10" fill="none" stroke="black" stroke-width="0.5"/>
        </svg>`;
    }

    createLimiteMuro() {
        return `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="8" width="20" height="4" fill="#808080" stroke="black" stroke-width="1"/>
            <line x1="5" y1="8" x2="5" y2="12" stroke="black" stroke-width="0.5"/>
            <line x1="10" y1="8" x2="10" y2="12" stroke="black" stroke-width="0.5"/>
            <line x1="15" y1="8" x2="15" y2="12" stroke="black" stroke-width="0.5"/>
        </svg>`;
    }

    // Métodos de renderização e exportação
    renderSymbol(symbolId, x, y, scale = 1.0, rotation = 0) {
        const symbol = this.symbols.get(symbolId);
        if (!symbol) {
            throw new Error(`Símbolo não encontrado: ${symbolId}`);
        }

        return {
            symbol,
            position: { x, y },
            scale: scale * symbol.scale,
            rotation,
            svg: this.transformSVG(symbol.svg, x, y, scale * symbol.scale, rotation)
        };
    }

    transformSVG(svg, x, y, scale, rotation) {
        const transform = `translate(${x}, ${y}) scale(${scale}) rotate(${rotation})`;
        return svg.replace('<svg', `<svg transform="${transform}"`);
    }

    exportToDXF(symbolIds) {
        const dxfContent = [];
        
        // Header DXF
        dxfContent.push('0', 'SECTION', '2', 'ENTITIES');

        symbolIds.forEach(symbolId => {
            const symbol = this.symbols.get(symbolId);
            if (symbol) {
                // Converter símbolo para entidades DXF
                dxfContent.push(...this.symbolToDXF(symbol));
            }
        });

        dxfContent.push('0', 'ENDSEC', '0', 'EOF');
        return dxfContent.join('\n');
    }

    symbolToDXF(symbol) {
        // Conversão simplificada para DXF
        return [
            '0', 'POINT',
            '8', symbol.touch || '0',
            '10', '0', '20', '0', '30', '0',
            '1', symbol.name
        ];
    }

    // Métodos de consulta
    getSymbol(symbolId) {
        return this.symbols.get(symbolId);
    }

    getSymbolsByCategory(category) {
        return Array.from(this.symbols.values()).filter(s => s.category === category);
    }

    getAllCategories() {
        return Array.from(this.categories.keys());
    }

    getCategory(categoryId) {
        return this.categories.get(categoryId);
    }

    searchSymbols(query) {
        const lowercaseQuery = query.toLowerCase();
        return Array.from(this.symbols.values()).filter(symbol => 
            symbol.name.toLowerCase().includes(lowercaseQuery) ||
            symbol.description.toLowerCase().includes(lowercaseQuery)
        );
    }

    // Exportação da biblioteca
    exportLibrary() {
        return {
            version: '1.0.0',
            exportDate: new Date().toISOString(),
            totalSymbols: this.symbols.size,
            totalCategories: this.categories.size,
            symbols: Array.from(this.symbols.values()),
            categories: Array.from(this.categories.entries()).map(([key, value]) => ({ key, ...value }))
        };
    }
}

module.exports = SymbolLibrary;
