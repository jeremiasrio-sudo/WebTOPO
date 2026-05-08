import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Biblioteca de símbolos ABNT
 */
const ABNT_SYMBOLS = {
  // Vértices Geodésicos
  'vertice_geodesico_1a': {
    name: 'Vértice Geodésico 1ª Ordem',
    type: 'geodesic',
    color: 'red',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 12 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'vertice_geodesico_2a': {
    name: 'Vértice Geodésico 2ª Ordem',
    type: 'geodesic',
    color: 'blue',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'blue';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 12 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'blue';
      ctx.beginPath();
      ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'vertice_geodesico_3a': {
    name: 'Vértice Geodésico 3ª Ordem',
    type: 'geodesic',
    color: 'green',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'green';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 12 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'green';
      ctx.beginPath();
      ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  // Vértices Topográficos
  'vertice_topografico_principal': {
    name: 'Vértice Topográfico Principal',
    type: 'topographic',
    color: 'black',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 10 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'vertice_topografico_secundario': {
    name: 'Vértice Topográfico Secundário',
    type: 'topographic',
    color: 'black',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 10 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'vertice_topografico_auxiliar': {
    name: 'Vértice Topográfico Auxiliar',
    type: 'topographic',
    color: 'black',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 1 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 10 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  // Referências de Nível
  'rn_oficial_1a': {
    name: 'RN Oficial 1ª Ordem',
    type: 'benchmark',
    color: 'red',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 2 * scale;
      ctx.strokeRect(x - 8 * scale, y - 4 * scale, 16 * scale, 8 * scale);
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'rn_oficial_2a': {
    name: 'RN Oficial 2ª Ordem',
    type: 'benchmark',
    color: 'blue',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'blue';
      ctx.lineWidth = 2 * scale;
      ctx.strokeRect(x - 8 * scale, y - 4 * scale, 16 * scale, 8 * scale);
      ctx.fillStyle = 'blue';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'rn_oficial_3a': {
    name: 'RN Oficial 3ª Ordem',
    type: 'benchmark',
    color: 'green',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'green';
      ctx.lineWidth = 2 * scale;
      ctx.strokeRect(x - 8 * scale, y - 4 * scale, 16 * scale, 8 * scale);
      ctx.fillStyle = 'green';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  // Infraestrutura Elétrica
  'poste': {
    name: 'Poste',
    type: 'utility',
    color: 'black',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(x, y - 8 * scale, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + 8 * scale, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  'poste_luminaria': {
    name: 'Poste com Luminária',
    type: 'utility',
    color: 'black',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(x, y - 8 * scale, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
      // Luminária
      ctx.fillStyle = 'yellow';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 1 * scale;
      ctx.beginPath();
      ctx.moveTo(x - 4 * scale, y - 8 * scale);
      ctx.lineTo(x + 4 * scale, y - 8 * scale);
      ctx.lineTo(x + 2 * scale, y - 12 * scale);
      ctx.lineTo(x - 2 * scale, y - 12 * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  },
  // Saneamento
  'poco_visita_aguas_pluviais': {
    name: 'Poço de Visita - Águas Pluviais',
    type: 'utility',
    color: 'blue',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'blue';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 4 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'blue';
      ctx.font = `${8 * scale}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AP', x, y);
    }
  },
  'poco_visita_esgoto': {
    name: 'Poço de Visita - Esgoto',
    type: 'utility',
    color: 'green',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'green';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 4 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'green';
      ctx.font = `${8 * scale}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ES', x, y);
    }
  },
  'registro_agua': {
    name: 'Registro de Água',
    type: 'utility',
    color: 'blue',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'blue';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'blue';
      ctx.fillRect(x - 4 * scale, y - 4 * scale, 8 * scale, 8 * scale);
    }
  },
  // Elementos Naturais
  'arvore_isolada': {
    name: 'Árvore Isolada',
    type: 'natural',
    color: 'green',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'green';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y - 4 * scale, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'green';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(x, y - 4 * scale, 4 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
      ctx.strokeStyle = 'brown';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(x, y + 4 * scale);
      ctx.lineTo(x, y + 10 * scale);
      ctx.stroke();
    }
  },
  'arbusto': {
    name: 'Arbusto',
    type: 'natural',
    color: 'green',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'green';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'green';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(x, y, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }
  },
  'nascente': {
    name: 'Nascente',
    type: 'natural',
    color: 'blue',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'blue';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'blue';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(x, y - 8 * scale);
      ctx.quadraticCurveTo(x - 4 * scale, y - 4 * scale, x, y);
      ctx.quadraticCurveTo(x + 4 * scale, y - 4 * scale, x, y - 8 * scale);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }
  },
  // Comunicação
  'telefone': {
    name: 'Telefone',
    type: 'utility',
    color: 'orange',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'orange';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'orange';
      ctx.fillRect(x - 4 * scale, y - 4 * scale, 8 * scale, 8 * scale);
    }
  },
  // Pontos de Divisa
  'ponto_divisa_nao_materializado': {
    name: 'Ponto de Divisa Não Materializado',
    type: 'boundary',
    color: 'red',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'red';
      ctx.lineWidth = 2 * scale;
      ctx.setLineDash([2 * scale, 2 * scale]);
      ctx.beginPath();
      ctx.arc(x, y, 8 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'red';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  // Pontos Cotados
  'ponto_cotado': {
    name: 'Ponto Cotado',
    type: 'elevation',
    color: 'black',
    render: (ctx, x, y, scale) => {
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `${8 * scale}px Arial`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Z', x + 8 * scale, y);
    }
  }
};

/**
 * Visualizador CAD interativo para pontos topográficos
 * Suporta: zoom, pan, seleção, tooltips, análise de polígonos, símbolos ABNT
 */
export default function CADViewer({ 
  points = [], 
  width = 800, 
  height = 600,
  onPointSelect = null 
}) {
  const canvasRef = useRef(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  
  // Estados para análise de polígono
  const [polygonMode, setPolygonMode] = useState(false);
  const [selectedVertices, setSelectedVertices] = useState([]);
  const [polygonAnalysis, setPolygonAnalysis] = useState(null);

  // Calcula bounds dos pontos
  const bounds = useCallback(() => {
    if (points.length === 0) return null;
    
    const xs = points.map(p => p.x || p.longitude || 0).filter(x => !isNaN(x));
    const ys = points.map(p => p.y || p.latitude || 0).filter(y => !isNaN(y));
    
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys)
    };
  }, [points]);

  // Inicializa view para mostrar todos os pontos
  const resetView = useCallback(() => {
    const b = bounds();
    if (!b) return;
    
    const centerX = (b.minX + b.maxX) / 2;
    const centerY = (b.minY + b.maxY) / 2;
    
    // Calcula escala para caber no canvas com margem
    const margin = 50;
    const availableWidth = width - margin * 2;
    const availableHeight = height - margin * 2;
    
    const dataWidth = b.maxX - b.minX || 1;
    const dataHeight = b.maxY - b.minY || 1;
    
    const scaleX = availableWidth / dataWidth;
    const scaleY = availableHeight / dataHeight;
    const scale = Math.min(scaleX, scaleY) * 0.9;
    
    // Inverte Y porque canvas cresce para baixo
    setTransform({
      x: width / 2 - centerX * scale,
      y: height / 2 + centerY * scale, // Invertido
      scale: scale
    });
  }, [bounds, width, height]);

  // Converte coordenadas do mundo para canvas
  const worldToCanvas = useCallback((x, y) => {
    return {
      x: transform.x + x * transform.scale,
      y: transform.y - y * transform.scale // Invertido
    };
  }, [transform]);

  // Converte coordenadas do canvas para mundo
  const canvasToWorld = useCallback((canvasX, canvasY) => {
    return {
      x: (canvasX - transform.x) / transform.scale,
      y: (transform.y - canvasY) / transform.scale // Invertido
    };
  }, [transform]);

  // Encontra ponto próximo ao mouse
  const findPointAt = useCallback((canvasX, canvasY) => {
    const threshold = 10; // pixels
    
    for (const point of points) {
      const pos = worldToCanvas(
        point.x || point.longitude || 0,
        point.y || point.latitude || 0
      );
      
      const dx = pos.x - canvasX;
      const dy = pos.y - canvasY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < threshold) {
        return point;
      }
    }
    return null;
  }, [points, worldToCanvas]);

  // Desenha grid
  const drawGrid = useCallback((ctx) => {
    if (!showGrid) return;
    
    const gridSize = 10 * Math.pow(10, Math.floor(Math.log10(50 / transform.scale)));
    const b = bounds();
    if (!b) return;
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    // Linhas verticais
    for (let x = Math.floor(b.minX / gridSize) * gridSize; x <= b.maxX; x += gridSize) {
      const start = worldToCanvas(x, b.minY);
      const end = worldToCanvas(x, b.maxY);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
    
    // Linhas horizontais
    for (let y = Math.floor(b.minY / gridSize) * gridSize; y <= b.maxY; y += gridSize) {
      const start = worldToCanvas(b.minX, y);
      const end = worldToCanvas(b.maxX, y);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
  }, [showGrid, bounds, worldToCanvas, transform.scale]);

  // Desenha eixos
  const drawAxes = useCallback((ctx) => {
    const origin = worldToCanvas(0, 0);
    
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    
    // Eixo X
    ctx.beginPath();
    ctx.moveTo(0, origin.y);
    ctx.lineTo(width, origin.y);
    ctx.stroke();
    
    // Eixo Y
    ctx.beginPath();
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, height);
    ctx.stroke();
    
    // Labels
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.fillText('X', width - 20, origin.y - 5);
    ctx.fillText('Y', origin.x + 5, 20);
  }, [worldToCanvas, width, height]);

  // Desenha polígono selecionado
  const drawPolygon = useCallback((ctx) => {
    if (selectedVertices.length < 2) return;
    
    ctx.strokeStyle = '#1976d2';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    // Desenha linhas conectando vértices
    ctx.beginPath();
    for (let i = 0; i < selectedVertices.length; i++) {
      const point = selectedVertices[i];
      const pos = worldToCanvas(
        point.x || point.longitude || 0,
        point.y || point.latitude || 0
      );
      
      if (i === 0) {
        ctx.moveTo(pos.x, pos.y);
      } else {
        ctx.lineTo(pos.x, pos.y);
      }
    }
    
    // Fecha polígono se tiver 3+ vértices
    if (selectedVertices.length >= 3) {
      const first = selectedVertices[0];
      const firstPos = worldToCanvas(
        first.x || first.longitude || 0,
        first.y || first.latitude || 0
      );
      ctx.lineTo(firstPos.x, firstPos.y);
    }
    
    ctx.stroke();
    ctx.setLineDash([]);
  }, [selectedVertices, worldToCanvas]);

  // Desenha pontos com símbolos ABNT
  const drawPoints = useCallback((ctx) => {
    for (const point of points) {
      const x = point.x || point.longitude || 0;
      const y = point.y || point.latitude || 0;
      
      if (isNaN(x) || isNaN(y)) continue;
      
      const pos = worldToCanvas(x, y);
      
      // Verifica se está selecionado ou em hover
      const isSelected = selectedPoint?.id === point.id;
      const isHovered = hoveredPoint?.id === point.id;
      const isVertex = selectedVertices.find(v => v.id === point.id);
      
      // Determina símbolo ABNT baseado no tipo/código
      let symbolId = null;
      let symbolScale = 1;
      
      if (point.symbolId && ABNT_SYMBOLS[point.symbolId]) {
        // Símbolo explicitamente definido
        symbolId = point.symbolId;
      } else if (point.code) {
        // Mapeamento automático baseado no código
        const code = point.code.toUpperCase();
        
        // Vértices Geodésicos
        if (code.includes('GPS') || code.includes('BASE') || code.includes('GEODESICO')) {
          if (code.includes('1A') || code.includes('PRIMEIRA')) symbolId = 'vertice_geodesico_1a';
          else if (code.includes('2A') || code.includes('SEGUNDA')) symbolId = 'vertice_geodesico_2a';
          else if (code.includes('3A') || code.includes('TERCEIRA')) symbolId = 'vertice_geodesico_3a';
        }
        // Vértices Topográficos
        else if (code.includes('VT') || code.includes('VERTICE') || code.includes('TOPO')) {
          if (code.includes('PRINCIPAL') || code.includes('P')) symbolId = 'vertice_topografico_principal';
          else if (code.includes('SECUNDARIO') || code.includes('S')) symbolId = 'vertice_topografico_secundario';
          else if (code.includes('AUXILIAR') || code.includes('A')) symbolId = 'vertice_topografico_auxiliar';
        }
        // Referências de Nível
        else if (code.includes('RN') || code.includes('REFERENCIA') || code.includes('NIVEL')) {
          if (code.includes('1A') || code.includes('PRIMEIRA')) symbolId = 'rn_oficial_1a';
          else if (code.includes('2A') || code.includes('SEGUNDA')) symbolId = 'rn_oficial_2a';
          else if (code.includes('3A') || code.includes('TERCEIRA')) symbolId = 'rn_oficial_3a';
        }
        // Infraestrutura Elétrica
        else if (code.includes('POSTE')) {
          if (code.includes('LUMINARIA') || code.includes('LUZ')) symbolId = 'poste_luminaria';
          else symbolId = 'poste';
        }
        // Saneamento
        else if (code.includes('PV') || code.includes('POCO') || code.includes('VISITA')) {
          if (code.includes('AP') || code.includes('PLUVIAL')) symbolId = 'poco_visita_aguas_pluviais';
          else if (code.includes('ES') || code.includes('ESGOTO')) symbolId = 'poco_visita_esgoto';
        }
        else if (code.includes('REGISTRO') && code.includes('AGUA')) {
          symbolId = 'registro_agua';
        }
        // Elementos Naturais
        else if (code.includes('ARVORE') || code.includes('ÁRVORE')) {
          symbolId = 'arvore_isolada';
        }
        else if (code.includes('ARBUSTO')) {
          symbolId = 'arbusto';
        }
        else if (code.includes('NASCENTE') || code.includes('FONTE')) {
          symbolId = 'nascente';
        }
        // Comunicação
        else if (code.includes('TELEFONE') || code.includes('TEL')) {
          symbolId = 'telefone';
        }
        // Pontos de Divisa
        else if (code.includes('DIVISA') && (code.includes('NAO') || code.includes('NÃO'))) {
          symbolId = 'ponto_divisa_nao_materializado';
        }
        // Pontos Cotados
        else if (code.includes('COTA') || code.includes('COTADO')) {
          symbolId = 'ponto_cotado';
        }
      }
      
      // Destaca vértice do polígono
      if (isVertex) {
        ctx.strokeStyle = '#1976d2';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // Destaca selecionado/hover
      if (isSelected) {
        ctx.strokeStyle = '#f44336';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // Renderiza símbolo ABNT ou ponto padrão
      if (symbolId && ABNT_SYMBOLS[symbolId]) {
        const symbol = ABNT_SYMBOLS[symbolId];
        const scale = (isHovered ? 1.2 : 1.0) * Math.min(transform.scale / 10, 2);
        symbol.render(ctx, pos.x, pos.y, scale);
      } else {
        // Ponto padrão (fallback)
        let color = '#2196f3'; // Azul padrão
        if (point.code) {
          if (point.code.includes('GPS') || point.code.includes('BASE')) color = '#4caf50';
          else if (point.code.includes('VIGA') || point.code.includes('MURO')) color = '#ff9800';
          else if (point.code.includes('ASFALTO')) color = '#9e9e9e';
          else if (point.code.includes('VT') || point.code.includes('REF')) color = '#f44336';
        }
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, isHovered ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Label
      if (showLabels && (isSelected || isHovered || isVertex || transform.scale > 2)) {
        ctx.fillStyle = '#333';
        ctx.font = '11px Arial';
        ctx.fillText(
          point.name || point.id,
          pos.x + 8,
          pos.y - 8
        );
      }
    }
  }, [points, worldToCanvas, selectedPoint, hoveredPoint, selectedVertices, showLabels, transform.scale]);

  // Renderização principal
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Limpa canvas
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, width, height);
    
    // Desenha elementos
    drawGrid(ctx);
    drawAxes(ctx);
    drawPolygon(ctx);
    drawPoints(ctx);
  }, [drawGrid, drawAxes, drawPoints, drawPolygon, width, height]);

  // Inicializa view quando pontos mudam
  useEffect(() => {
    if (points.length > 0) {
      resetView();
    }
  }, [points, resetView]);

  // Event handlers
  const handleMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Verifica se clicou em um ponto
    const point = findPointAt(x, y);
    if (point) {
      if (polygonMode) {
        // Modo polígono: adiciona/remove vértice
        const exists = selectedVertices.find(v => v.id === point.id);
        if (exists) {
          setSelectedVertices(prev => prev.filter(v => v.id !== point.id));
        } else {
          setSelectedVertices(prev => [...prev, point]);
        }
      } else {
        // Modo normal: seleciona ponto
        setSelectedPoint(point);
        if (onPointSelect) onPointSelect(point);
      }
      return;
    }
    
    setIsDragging(true);
    setDragStart({ x, y });
  };
  
  // Funções de análise
  const analyzePolygon = () => {
    if (selectedVertices.length < 3) {
      alert('Selecione pelo menos 3 vértices para formar um polígono');
      return;
    }
    
    // Importa TopoCalculations dinamicamente
    import('../../../topo-calculations').then(TopoCalculations => {
      const analysis = TopoCalculations.polygonAnalysis(selectedVertices);
      setPolygonAnalysis(analysis);
    }).catch(err => {
      console.error('Erro ao importar cálculos:', err);
      alert('Erro ao analisar polígono');
    });
  };
  
  const clearPolygonSelection = () => {
    setSelectedVertices([]);
    setPolygonAnalysis(null);
  };
  
  // Gera memorial descritivo
  const generateMemorial = async (analysis) => {
    try {
      // Importa MemorialGenerator dinamicamente
      const MemorialGenerator = (await import('../../../memorial-generator')).default;
      const generator = new MemorialGenerator();
      
      // Gera memorial formato INCRA
      const memorial = generator.generateINCRA(analysis, {
        codigoImovel: 'CÓDIGO_EXEMPLO',
        municipio: 'MUNICÍPIO_EXEMPLO',
        uf: 'UF',
        comarca: 'COMARCA_EXEMPLO',
        cartorio: 'CARTÓRIO_EXEMPLO',
        matricula: 'MATRÍCULA_EXEMPLO'
      });
      
      // Cria e baixa arquivo
      const blob = new Blob([memorial], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'memorial_descritivo.txt';
      a.click();
      URL.revokeObjectURL(url);
      
      alert('Memorial descritivo gerado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar memorial:', error);
      alert('Erro ao gerar memorial. Verifique o console.');
    }
  };
  
  // Exporta DXF
  const exportDXF = async (analysis) => {
    try {
      // Importa DXFExporter dinamicamente
      const DXFExporter = (await import('../../../dxf-exporter')).default;
      const exporter = new DXFExporter();
      
      // Prepara vértices para exportação
      const vertices = analysis.sides.map(side => ({
        ...side.fromPoint,
        name: side.from
      }));
      
      // Exporta polígono completo
      const dxfContent = exporter.exportAnalysis(analysis, {
        includePoints: true,
        includePolygon: true,
        includeLabels: true,
        includeDimensions: true
      });
      
      // Cria e baixa arquivo
      const blob = new Blob([dxfContent], { type: 'application/dxf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'poligono.dxf';
      a.click();
      URL.revokeObjectURL(url);
      
      alert('Arquivo DXF exportado com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar DXF:', error);
      alert('Erro ao exportar DXF. Verifique o console.');
    }
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Hover
    const point = findPointAt(x, y);
    setHoveredPoint(point);
    
    // Pan
    if (isDragging) {
      const dx = x - dragStart.x;
      const dy = y - dragStart.y;
      
      setTransform(prev => ({
        ...prev,
        x: prev.x + dx,
        y: prev.y + dy
      }));
      
      setDragStart({ x, y });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const worldPos = canvasToWorld(mouseX, mouseY);
    
    // Calcula novo scale
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(0.001, Math.min(1000, transform.scale * delta));
    
    // Ajusta transform para zoom no mouse
    setTransform({
      x: mouseX - worldPos.x * newScale,
      y: mouseY + worldPos.y * newScale, // Invertido
      scale: newScale
    });
  };

  // Tools
  const zoomIn = () => {
    setTransform(prev => ({
      ...prev,
      scale: prev.scale * 1.5
    }));
  };

  const zoomOut = () => {
    setTransform(prev => ({
      ...prev,
      scale: Math.max(0.001, prev.scale / 1.5)
    }));
  };

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{ 
        padding: '10px', 
        background: '#f0f0f0',
        borderBottom: '1px solid #ddd',
        display: 'flex',
        gap: '10px',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <button onClick={resetView} style={buttonStyle}>🏠 Reset</button>
        <button onClick={zoomIn} style={buttonStyle}>🔍+</button>
        <button onClick={zoomOut} style={buttonStyle}>🔍-</button>
        
        <button 
          onClick={() => setPolygonMode(!polygonMode)} 
          style={{ 
            ...buttonStyle, 
            background: polygonMode ? '#1976d2' : 'white',
            color: polygonMode ? 'white' : '#333'
          }}
        >
          📐 {polygonMode ? 'Sair Polígono' : 'Modo Polígono'}
        </button>
        
        {polygonMode && (
          <>
            <button onClick={analyzePolygon} style={buttonStyle} disabled={selectedVertices.length < 3}>
              📊 Analisar ({selectedVertices.length} vértices)
            </button>
            <button onClick={clearPolygonSelection} style={buttonStyle}>
              🗑️ Limpar
            </button>
            {polygonAnalysis && (
              <>
                <button onClick={() => generateMemorial(polygonAnalysis)} style={buttonStyle}>
                  📄 Memorial
                </button>
                <button onClick={() => exportDXF(polygonAnalysis)} style={buttonStyle}>
                  📐 Exportar DXF
                </button>
              </>
            )}
          </>
        )}
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <input 
            type="checkbox" 
            checked={showGrid} 
            onChange={(e) => setShowGrid(e.target.checked)}
          />
          Grid
        </label>
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <input 
            type="checkbox" 
            checked={showLabels} 
            onChange={(e) => setShowLabels(e.target.checked)}
          />
          Labels
        </label>
        
        <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#666' }}>
          {points.length} pontos | Escala: {(transform.scale * 100).toFixed(1)}%
        </span>
      </div>

      {/* Canvas */}
      <div style={{ position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          style={{ 
            cursor: isDragging ? 'grabbing' : hoveredPoint ? 'pointer' : 'grab',
            display: 'block'
          }}
        />
        
        {/* Tooltip */}
        {hoveredPoint && (
          <div style={{
            position: 'absolute',
            left: worldToCanvas(
              hoveredPoint.x || hoveredPoint.longitude || 0,
              hoveredPoint.y || hoveredPoint.latitude || 0
            ).x + 15,
            top: worldToCanvas(
              hoveredPoint.x || hoveredPoint.longitude || 0,
              hoveredPoint.y || hoveredPoint.latitude || 0
            ).y - 50,
            background: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '12px',
            pointerEvents: 'none',
            zIndex: 100,
            whiteSpace: 'nowrap'
          }}>
            <strong>{hoveredPoint.name || `P${hoveredPoint.id}`}</strong>
            <br />
            X: {(hoveredPoint.x || hoveredPoint.longitude)?.toFixed(3)}
            <br />
            Y: {(hoveredPoint.y || hoveredPoint.latitude)?.toFixed(3)}
            {hoveredPoint.z !== undefined && (
              <><br />Z: {hoveredPoint.z.toFixed(3)}</>
            )}
            {hoveredPoint.code && (
              <><br />Código: {hoveredPoint.code}</>
            )}
          </div>
        )}
      </div>

      {/* Info panel */}
      {selectedPoint && !polygonMode && (
        <div style={{ 
          padding: '15px', 
          background: '#e3f2fd',
          borderTop: '1px solid #ddd'
        }}>
          <h4 style={{ margin: '0 0 10px 0' }}>Ponto Selecionado</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '5px 15px', fontSize: '13px' }}>
            <span><strong>ID:</strong></span>
            <span>{selectedPoint.id}</span>
            
            <span><strong>Nome:</strong></span>
            <span>{selectedPoint.name || '-'}</span>
            
            <span><strong>X/Lon:</strong></span>
            <span>{(selectedPoint.x || selectedPoint.longitude)?.toFixed(6)}</span>
            
            <span><strong>Y/Lat:</strong></span>
            <span>{(selectedPoint.y || selectedPoint.latitude)?.toFixed(6)}</span>
            
            <span><strong>Z:</strong></span>
            <span>{selectedPoint.z?.toFixed(3) || '-'}</span>
            
            <span><strong>Código:</strong></span>
            <span>{selectedPoint.code || '-'}</span>
            
            {selectedPoint.type && (
              <>
                <span><strong>Tipo:</strong></span>
                <span>{selectedPoint.type}</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Análise de Polígono */}
      {polygonAnalysis && (
        <div style={{ 
          padding: '20px', 
          background: '#f3e5f5',
          borderTop: '1px solid #ddd'
        }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#7b1fa2' }}>
            📊 Análise do Polígono
          </h4>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '20px'
          }}>
            <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
              <strong>Área:</strong><br/>
              {polygonAnalysis.area?.area?.toFixed(2)} m²<br/>
              <small>({polygonAnalysis.area?.areaHa?.toFixed(4)} ha)</small>
            </div>
            <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
              <strong>Perímetro:</strong><br/>
              {polygonAnalysis.area?.perimeter?.toFixed(2)} m
            </div>
            <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
              <strong>Vértices:</strong><br/>
              {polygonAnalysis.summary?.vertexCount}
            </div>
            <div style={{ padding: '10px', background: 'white', borderRadius: '4px' }}>
              <strong>Centroide:</strong><br/>
              X: {polygonAnalysis.summary?.centroid?.x?.toFixed(2)}<br/>
              Y: {polygonAnalysis.summary?.centroid?.y?.toFixed(2)}
            </div>
          </div>

          {/* Tabela de lados */}
          <h5 style={{ margin: '15px 0 10px 0' }}>Lados e Azimutes</h5>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ background: '#f5f5f5' }}>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>De</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Para</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Distância</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Azimute</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Rumo</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd' }}>Ângulo Interno</th>
                </tr>
              </thead>
              <tbody>
                {polygonAnalysis.sides?.map((side, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{side.from}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{side.to}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                      {side.distance.horizontal.toFixed(2)} m
                    </td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                      {side.azimuth.dms}
                    </td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                      {side.azimuth.bearing}
                    </td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                      {side.interiorAngle?.dms || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Erro angular */}
          {polygonAnalysis.interiorAngles && (
            <div style={{ marginTop: '15px', padding: '10px', background: '#fff3e0', borderRadius: '4px' }}>
              <strong>Fechamento Angular:</strong><br/>
              Soma: {polygonAnalysis.interiorAngles.sum?.toFixed(2)}°<br/>
              Teórico: {polygonAnalysis.interiorAngles.theoretical}°<br/>
              Erro: <span style={{ color: Math.abs(polygonAnalysis.interiorAngles.error) > 0.01 ? 'red' : 'green' }}>
                {polygonAnalysis.interiorAngles.errorString}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const buttonStyle = {
  padding: '6px 12px',
  background: 'white',
  border: '1px solid #ccc',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '13px'
};
