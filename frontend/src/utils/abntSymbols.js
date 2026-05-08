export const ABNT_SYMBOLS = [
  // Vértices Geodésicos
  {
    id: 'vertice_geodesico_1a',
    name: 'Vértice Geodésico 1ª Ordem',
    category: 'Vertices_Geodesicos',
    type: 'geodesic',
    svg: `<circle cx="16" cy="16" r="12" fill="none" stroke="red" stroke-width="2"/>
          <circle cx="16" cy="16" r="8" fill="none" stroke="red" stroke-width="1"/>
          <circle cx="16" cy="16" r="3" fill="red"/>`
  },
  {
    id: 'vertice_geodesico_2a',
    name: 'Vértice Geodésico 2ª Ordem',
    category: 'Vertices_Geodesicos',
    type: 'geodesic',
    svg: `<circle cx="16" cy="16" r="12" fill="none" stroke="blue" stroke-width="2"/>
          <circle cx="16" cy="16" r="8" fill="none" stroke="blue" stroke-width="1"/>
          <circle cx="16" cy="16" r="3" fill="blue"/>`
  },
  {
    id: 'vertice_geodesico_3a',
    name: 'Vértice Geodésico 3ª Ordem',
    category: 'Vertices_Geodesicos',
    type: 'geodesic',
    svg: `<circle cx="16" cy="16" r="12" fill="none" stroke="green" stroke-width="2"/>
          <circle cx="16" cy="16" r="8" fill="none" stroke="green" stroke-width="1"/>
          <circle cx="16" cy="16" r="3" fill="green"/>`
  },

  // Vértices Topográficos
  {
    id: 'vertice_topografico_principal',
    name: 'Vértice Topográfico Principal',
    category: 'Vertices_Topograficos',
    type: 'topographic',
    svg: `<circle cx="16" cy="16" r="10" fill="none" stroke="black" stroke-width="2"/>
          <circle cx="16" cy="16" r="6" fill="none" stroke="black" stroke-width="1"/>
          <circle cx="16" cy="16" r="2" fill="black"/>`
  },
  {
    id: 'vertice_topografico_secundario',
    name: 'Vértice Topográfico Secundário',
    category: 'Vertices_Topograficos',
    type: 'topographic',
    svg: `<circle cx="16" cy="16" r="10" fill="none" stroke="black" stroke-width="1.5"/>
          <circle cx="16" cy="16" r="6" fill="none" stroke="black" stroke-width="1"/>
          <circle cx="16" cy="16" r="2" fill="black"/>`
  },
  {
    id: 'vertice_topografico_auxiliar',
    name: 'Vértice Topográfico Auxiliar',
    category: 'Vertices_Topograficos',
    type: 'topographic',
    svg: `<circle cx="16" cy="16" r="10" fill="none" stroke="black" stroke-width="1"/>
          <circle cx="16" cy="16" r="6" fill="none" stroke="black" stroke-width="0.5"/>
          <circle cx="16" cy="16" r="2" fill="black"/>`
  },

  // Referências de Nível
  {
    id: 'rn_oficial_1a',
    name: 'RN Oficial 1ª Ordem',
    category: 'Referencias_Nivel',
    type: 'benchmark',
    svg: `<rect x="8" y="12" width="16" height="8" fill="none" stroke="red" stroke-width="2"/>
          <circle cx="16" cy="16" r="2" fill="red"/>`
  },
  {
    id: 'rn_oficial_2a',
    name: 'RN Oficial 2ª Ordem',
    category: 'Referencias_Nivel',
    type: 'benchmark',
    svg: `<rect x="8" y="12" width="16" height="8" fill="none" stroke="blue" stroke-width="2"/>
          <circle cx="16" cy="16" r="2" fill="blue"/>`
  },
  {
    id: 'rn_oficial_3a',
    name: 'RN Oficial 3ª Ordem',
    category: 'Referencias_Nivel',
    type: 'benchmark',
    svg: `<rect x="8" y="12" width="16" height="8" fill="none" stroke="green" stroke-width="2"/>
          <circle cx="16" cy="16" r="2" fill="green"/>`
  },

  // Infraestrutura Elétrica
  {
    id: 'poste',
    name: 'Poste',
    category: 'Infraestrutura_Eletrica',
    type: 'utility',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="black" stroke-width="2"/>
          <circle cx="16" cy="8" r="2" fill="black"/>
          <circle cx="16" cy="24" r="2" fill="black"/>`
  },
  {
    id: 'poste_luminaria',
    name: 'Poste com Luminária',
    category: 'Infraestrutura_Eletrica',
    type: 'utility',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="black" stroke-width="2"/>
          <circle cx="16" cy="8" r="2" fill="black"/>
          <path d="M12 8 L20 8 L18 4 L14 4 Z" fill="yellow" stroke="black" stroke-width="1"/>`
  },
  {
    id: 'torre_alta_tensao',
    name: 'Torre de Alta Tensão',
    category: 'Infraestrutura_Eletrica',
    type: 'utility',
    svg: `<rect x="12" y="8" width="8" height="16" fill="none" stroke="black" stroke-width="2"/>
          <line x1="10" y1="8" x2="22" y2="8" stroke="black" stroke-width="1"/>
          <line x1="10" y1="24" x2="22" y2="24" stroke="black" stroke-width="1"/>`
  },

  // Saneamento
  {
    id: 'poco_visita_aguas_pluviais',
    name: 'Poço de Visita - Águas Pluviais',
    category: 'Saneamento',
    type: 'utility',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="blue" stroke-width="2"/>
          <circle cx="16" cy="16" r="4" fill="none" stroke="blue" stroke-width="1"/>
          <text x="16" y="20" text-anchor="middle" font-size="8" fill="blue">AP</text>`
  },
  {
    id: 'poco_visita_esgoto',
    name: 'Poço de Visita - Esgoto',
    category: 'Saneamento',
    type: 'utility',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="green" stroke-width="2"/>
          <circle cx="16" cy="16" r="4" fill="none" stroke="green" stroke-width="1"/>
          <text x="16" y="20" text-anchor="middle" font-size="8" fill="green">ES</text>`
  },
  {
    id: 'registro_agua',
    name: 'Registro de Água',
    category: 'Saneamento',
    type: 'utility',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="blue" stroke-width="2"/>
          <rect x="12" y="12" width="8" height="8" fill="blue"/>`
  },

  // Elementos Naturais
  {
    id: 'arvore_isolada',
    name: 'Árvore Isolada',
    category: 'Elementos_Naturais',
    type: 'natural',
    svg: `<circle cx="16" cy="12" r="8" fill="none" stroke="green" stroke-width="2"/>
          <line x1="16" y1="20" x2="16" y2="26" stroke="brown" stroke-width="2"/>
          <circle cx="16" cy="12" r="4" fill="green" opacity="0.5"/>`
  },
  {
    id: 'arbusto',
    name: 'Arbusto',
    category: 'Elementos_Naturais',
    type: 'natural',
    svg: `<circle cx="16" cy="16" r="6" fill="none" stroke="green" stroke-width="2"/>
          <circle cx="16" cy="16" r="3" fill="green" opacity="0.5"/>`
  },
  {
    id: 'nascente',
    name: 'Nascente',
    category: 'Elementos_Naturais',
    type: 'natural',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="blue" stroke-width="2"/>
          <path d="M16 8 Q12 12 16 16 Q20 12 16 8" fill="blue" opacity="0.5"/>`
  },

  // Comunicação
  {
    id: 'telefone',
    name: 'Telefone',
    category: 'Comunicacao',
    type: 'utility',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="orange" stroke-width="2"/>
          <rect x="12" y="12" width="8" height="8" fill="orange"/>`
  },
  {
    id: 'caixa_inspecao_telefone',
    name: 'Caixa de Inspeção - Telefone',
    category: 'Comunicacao',
    type: 'utility',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="orange" stroke-width="2"/>
          <circle cx="16" cy="16" r="4" fill="none" stroke="orange" stroke-width="1"/>
          <text x="16" y="20" text-anchor="middle" font-size="6" fill="orange">TEL</text>`
  },

  // Sinalização
  {
    id: 'sinalizacao_placa',
    name: 'Sinalização - Placa',
    category: 'Sinalizacao',
    type: 'traffic',
    svg: `<rect x="8" y="8" width="16" height="16" fill="none" stroke="black" stroke-width="2"/>
          <rect x="10" y="10" width="12" height="12" fill="yellow" stroke="black" stroke-width="1"/>`
  },
  {
    id: 'sinalizacao_semaforo',
    name: 'Sinalização - Semáforo',
    category: 'Sinalizacao',
    type: 'traffic',
    svg: `<rect x="12" y="8" width="8" height="16" fill="none" stroke="black" stroke-width="2"/>
          <circle cx="16" cy="12" r="2" fill="red"/>
          <circle cx="16" cy="16" r="2" fill="yellow"/>
          <circle cx="16" cy="20" r="2" fill="green"/>`
  },

  // Pontos de Divisa
  {
    id: 'ponto_divisa_nao_materializado',
    name: 'Ponto de Divisa Não Materializado',
    category: 'Pontos_Divisa',
    type: 'boundary',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="red" stroke-width="2" stroke-dasharray="2,2"/>
          <circle cx="16" cy="16" r="2" fill="red"/>`
  },

  // Pontos Cotados
  {
    id: 'ponto_cotado',
    name: 'Ponto Cotado',
    category: 'Pontos_Cotados',
    type: 'elevation',
    svg: `<circle cx="16" cy="16" r="6" fill="none" stroke="black" stroke-width="2"/>
          <circle cx="16" cy="16" r="2" fill="black"/>
          <text x="24" y="16" font-size="8" fill="black">Z</text>`
  },

  // Rosa dos Ventos
  {
    id: 'rosa_ventos_1',
    name: 'Rosa dos Ventos - Tipo 1',
    category: 'Orientacao',
    type: 'orientation',
    svg: `<circle cx="16" cy="16" r="12" fill="none" stroke="black" stroke-width="1"/>
          <path d="M16 4 L20 16 L16 28 L12 16 Z" fill="black"/>
          <path d="M16 4 L18 16 L16 28 L14 16 Z" fill="white"/>
          <text x="16" y="2" text-anchor="middle" font-size="6" fill="black">N</text>`
  },

  // Estações
  {
    id: 'estacao_marco',
    name: 'Estação Marco',
    category: 'Estacoes',
    type: 'station',
    svg: `<rect x="8" y="8" width="16" height="16" fill="none" stroke="black" stroke-width="2"/>
          <rect x="12" y="12" width="8" height="8" fill="black"/>`
  },
  {
    id: 'estacao_pino',
    name: 'Estação Pino',
    category: 'Estacoes',
    type: 'station',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="black" stroke-width="2"/>
          <circle cx="16" cy="16" r="4" fill="black"/>`
  },
  {
    id: 'estacao_piquete',
    name: 'Estação Piquete',
    category: 'Estacoes',
    type: 'station',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="black" stroke-width="2"/>
          <circle cx="16" cy="16" r="2" fill="black"/>`
  },

  // Pontos de Controle
  {
    id: 'ponto_controle_1',
    name: 'Ponto de Controle 1',
    category: 'Pontos_Controle',
    type: 'control',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="red" stroke-width="2"/>
          <circle cx="16" cy="16" r="4" fill="red"/>
          <text x="16" y="20" text-anchor="middle" font-size="6" fill="white">1</text>`
  },
  {
    id: 'ponto_controle_2',
    name: 'Ponto de Controle 2',
    category: 'Pontos_Controle',
    type: 'control',
    svg: `<circle cx="16" cy="16" r="8" fill="none" stroke="blue" stroke-width="2"/>
          <circle cx="16" cy="16" r="4" fill="blue"/>
          <text x="16" y="20" text-anchor="middle" font-size="6" fill="white">2</text>`
  }
];
