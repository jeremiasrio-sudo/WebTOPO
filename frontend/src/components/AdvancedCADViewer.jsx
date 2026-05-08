import { useEffect, useRef, useState, useCallback } from 'react';
import { ABNT_SYMBOLS } from '../utils/abntSymbols';

/**
 * Visualizador CAD Avançado com Sistema de Camadas Técnicas
 * Baseado em profissionais CAD com suporte a múltiplas camadas
 */
export default function AdvancedCADViewer({ 
  points = [], 
  width = 800, 
  height = 600,
  onPointSelect = null,
  onLayerChange = null 
}) {
  const canvasRef = useRef(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const svgCache = useRef({});
  
  // Cache de imagens SVG dos símbolos
  useEffect(() => {
    const defaultSymbols = {
      'geodesic': 'vertice_geodesico_1a',
      'topographic': 'vertice_topografico_principal',
      'benchmark': 'rn_oficial_1a',
      'natural': 'arvore_isolada',
      'utility': 'poste'
    };

    Object.entries(defaultSymbols).forEach(([type, id]) => {
      const symbol = ABNT_SYMBOLS.find(s => s.id === id);
      if (symbol) {
        const svg = new DOMParser().parseFromString(symbol.svg, 'image/svg+xml');
        const svgElement = svg.querySelector('svg');
        if (svgElement) {
          const svgData = new XMLSerializer().serializeToString(svgElement);
          const img = new Image();
          img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
          svgCache.current[type] = img;
        }
      }
    });
  }, []);
  
  // Sistema de camadas
  const [layers, setLayers] = useState([
    {
      id: 'vertices_geodesicos',
      name: 'Vértices Geodésicos',
      visible: true,
      locked: false,
      color: 'red',
      opacity: 1.0,
      points: [],
      type: 'geodesic'
    },
    {
      id: 'vertices_topograficos',
      name: 'Vértices Topográficos',
      visible: true,
      locked: false,
      color: 'blue',
      opacity: 1.0,
      points: [],
      type: 'topographic'
    },
    {
      id: 'referencias_nivel',
      name: 'Referências de Nível',
      visible: true,
      locked: false,
      color: 'green',
      opacity: 1.0,
      points: [],
      type: 'benchmark'
    },
    {
      id: 'infraestrutura',
      name: 'Infraestrutura',
      visible: true,
      locked: false,
      color: 'black',
      opacity: 1.0,
      points: [],
      type: 'utility'
    },
    {
      id: 'saneamento',
      name: 'Saneamento',
      visible: true,
      locked: false,
      color: '#0066cc',
      opacity: 1.0,
      points: [],
      type: 'sanitary'
    },
    {
      id: 'elementos_naturais',
      name: 'Elementos Naturais',
      visible: true,
      locked: false,
      color: '#228b22',
      opacity: 1.0,
      points: [],
      type: 'natural'
    },
    {
      id: 'comunicacao',
      name: 'Comunicação',
      visible: true,
      locked: false,
      color: 'orange',
      opacity: 1.0,
      points: [],
      type: 'communication'
    },
    {
      id: 'divisas',
      name: 'Pontos de Divisa',
      visible: true,
      locked: false,
      color: '#8b0000',
      opacity: 1.0,
      points: [],
      type: 'boundary'
    },
    {
      id: 'cotados',
      name: 'Pontos Cotados',
      visible: true,
      locked: false,
      color: '#4b0082',
      opacity: 1.0,
      points: [],
      type: 'elevation'
    },
    {
      id: 'poligonos',
      name: 'Polígonos',
      visible: true,
      locked: false,
      color: '#1976d2',
      opacity: 0.7,
      polygons: [],
      type: 'polygon'
    }
  ]);
  
  const [selectedLayer, setSelectedLayer] = useState('vertices_topograficos');
  const [showGrid, setShowGrid] = useState(true);
  const [showCoordinates, setShowCoordinates] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [gridSize] = useState(10);

  // Classifica pontos em camadas
  const classifyPointsToLayers = useCallback((points) => {
    const newLayers = layers.map(layer => ({ ...layer, points: [] }));
    
    points.forEach(point => {
      const code = (point.code || '').toUpperCase();
      let assignedLayer = null;
      
      // Vértices Geodésicos
      if (code.includes('GPS') || code.includes('BASE') || code.includes('GEODESICO')) {
        assignedLayer = 'vertices_geodesicos';
      }
      // Vértices Topográficos
      else if (code.includes('VT') || code.includes('VERTICE') || code.includes('TOPO')) {
        assignedLayer = 'vertices_topograficos';
      }
      // Referências de Nível
      else if (code.includes('RN') || code.includes('REFERENCIA') || code.includes('NIVEL')) {
        assignedLayer = 'referencias_nivel';
      }
      // Infraestrutura Elétrica
      else if (code.includes('POSTE') || code.includes('TORRE') || code.includes('ENERGIA')) {
        assignedLayer = 'infraestrutura';
      }
      // Saneamento
      else if (code.includes('PV') || code.includes('POCO') || code.includes('REGISTRO') || 
               code.includes('ESGOTO') || code.includes('AGUA') || code.includes('SANEA')) {
        assignedLayer = 'saneamento';
      }
      // Elementos Naturais
      else if (code.includes('ARVORE') || code.includes('ARBUSTO') || code.includes('NASCENTE') || 
               code.includes('VEGETACAO') || code.includes('NATURAL')) {
        assignedLayer = 'elementos_naturais';
      }
      // Comunicação
      else if (code.includes('TELEFONE') || code.includes('TEL') || code.includes('COMUNICACAO')) {
        assignedLayer = 'comunicacao';
      }
      // Pontos de Divisa
      else if (code.includes('DIVISA') || code.includes('CONFRONTANTE') || code.includes('LIMITE')) {
        assignedLayer = 'divisas';
      }
      // Pontos Cotados
      else if (code.includes('COTA') || code.includes('COTADO') || code.includes('ALTITUDE')) {
        assignedLayer = 'cotados';
      }
      // Default para topográficos
      else {
        assignedLayer = 'vertices_topograficos';
      }
      
      const layerIndex = newLayers.findIndex(l => l.id === assignedLayer);
      if (layerIndex !== -1) {
        newLayers[layerIndex].points.push(point);
      }
    });
    
    return newLayers;
  }, [layers]);

  // Atualiza camadas quando pontos mudam
  useEffect(() => {
    setLayers(classifyPointsToLayers(points));
  }, [points, classifyPointsToLayers]);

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

  // Inicializa view
  const resetView = useCallback(() => {
    const b = bounds();
    if (!b) return;
    
    const centerX = (b.minX + b.maxX) / 2;
    const centerY = (b.minY + b.maxY) / 2;
    
    const margin = 50;
    const availableWidth = width - margin * 2;
    const availableHeight = height - margin * 2;
    
    const dataWidth = b.maxX - b.minX || 1;
    const dataHeight = b.maxY - b.minY || 1;
    
    const scaleX = availableWidth / dataWidth;
    const scaleY = availableHeight / dataHeight;
    const scale = Math.min(scaleX, scaleY) * 0.9;
    
    setTransform({
      x: width / 2 - centerX * scale,
      y: height / 2 + centerY * scale,
      scale: scale
    });
  }, [bounds, width, height]);

  // Converte coordenadas
  const worldToCanvas = useCallback((x, y) => {
    return {
      x: transform.x + x * transform.scale,
      y: transform.y - y * transform.scale
    };
  }, [transform]);

  const canvasToWorld = useCallback((canvasX, canvasY) => {
    return {
      x: (canvasX - transform.x) / transform.scale,
      y: (transform.y - canvasY) / transform.scale
    };
  }, [transform]);

  // Snap to grid
  const snapToGridPoint = useCallback((point) => {
    if (!snapToGrid) return point;
    
    return {
      x: Math.round(point.x / gridSize) * gridSize,
      y: Math.round(point.y / gridSize) * gridSize
    };
  }, [snapToGrid, gridSize]);

  // Desenha grade
  const drawGrid = useCallback((ctx) => {
    if (!showGrid) return;
    
    const b = bounds();
    if (!b) return;
    
    const gridSpacing = gridSize * Math.pow(10, Math.floor(Math.log10(50 / transform.scale)));
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    // Linhas verticais
    for (let x = Math.floor(b.minX / gridSpacing) * gridSpacing; x <= b.maxX; x += gridSpacing) {
      const start = worldToCanvas(x, b.minY);
      const end = worldToCanvas(x, b.maxY);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
    
    // Linhas horizontais
    for (let y = Math.floor(b.minY / gridSpacing) * gridSpacing; y <= b.maxY; y += gridSpacing) {
      const start = worldToCanvas(b.minX, y);
      const end = worldToCanvas(b.maxX, y);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }
  }, [showGrid, bounds, worldToCanvas, transform.scale, gridSize]);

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

  // Desenha pontos de uma camada
  const drawLayerPoints = useCallback((ctx, layer) => {
    if (!layer.visible || layer.points.length === 0) return;
    
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    
    layer.points.forEach(point => {
      const x = point.x || point.longitude || 0;
      const y = point.y || point.latitude || 0;
      
      if (isNaN(x) || isNaN(y)) return;
      
      const pos = worldToCanvas(x, y);
      const isSelected = selectedPoint?.id === point.id;
      const isHovered = hoveredPoint?.id === point.id;
      
      // Destaque
      if (isSelected) {
        ctx.strokeStyle = '#f44336';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // Ponto ou Símbolo
      const img = svgCache.current[layer.type];
      if (img && img.complete) {
        const size = isHovered ? 24 : 16;
        ctx.drawImage(img, pos.x - size/2, pos.y - size/2, size, size);
      } else {
        ctx.fillStyle = layer.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, isHovered ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Label
      if (isSelected || isHovered || transform.scale > 2) {
        ctx.fillStyle = '#333';
        ctx.font = '11px Arial';
        ctx.fillText(
          point.name || point.id,
          pos.x + 8,
          pos.y - 8
        );
      }
      
      // Coordenadas (se habilitado)
      if (showCoordinates && (isSelected || isHovered)) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.font = '10px Arial';
        ctx.fillText(
          `(${x.toFixed(2)}, ${y.toFixed(2)})`,
          pos.x + 8,
          pos.y + 20
        );
      }
    });
    
    ctx.restore();
  }, [worldToCanvas, selectedPoint, hoveredPoint, transform.scale, showCoordinates]);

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
    
    // Desenha camadas em ordem
    layers.forEach(layer => {
      drawLayerPoints(ctx, layer);
    });
    
  }, [drawGrid, drawAxes, drawLayerPoints, layers, width, height]);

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
    
    // Encontra ponto
    const worldPos = canvasToWorld(x, y);
    const snappedPos = snapToGridPoint(worldPos);
    
    const point = points.find(p => {
      const px = p.x || p.longitude || 0;
      const py = p.y || p.latitude || 0;
      const distance = Math.sqrt(Math.pow(px - snappedPos.x, 2) + Math.pow(py - snappedPos.y, 2));
      return distance < 5 / transform.scale;
    });
    
    if (point) {
      setSelectedPoint(point);
      if (onPointSelect) onPointSelect(point);
    } else {
      setIsDragging(true);
      setDragStart({ x, y });
    }
  };

  const handleMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Hover
    const worldPos = canvasToWorld(x, y);
    const snappedPos = snapToGridPoint(worldPos);
    
    const point = points.find(p => {
      const px = p.x || p.longitude || 0;
      const py = p.y || p.latitude || 0;
      const distance = Math.sqrt(Math.pow(px - snappedPos.x, 2) + Math.pow(py - snappedPos.y, 2));
      return distance < 5 / transform.scale;
    });
    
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
    
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.max(0.001, Math.min(1000, transform.scale * delta));
    
    setTransform({
      x: mouseX - worldPos.x * newScale,
      y: mouseY + worldPos.y * newScale,
      scale: newScale
    });
  };

  // Controles de camada
  const toggleLayerVisibility = (layerId) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, visible: !layer.visible }
        : layer
    ));
    
    if (onLayerChange) {
      onLayerChange(layers);
    }
  };

  const toggleLayerLock = (layerId) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, locked: !layer.locked }
        : layer
    ));
  };

  const updateLayerOpacity = (layerId, opacity) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, opacity }
        : layer
    ));
  };

  const updateLayerColor = (layerId, color) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, color }
        : layer
    ));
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
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
          <input 
            type="checkbox" 
            checked={showGrid} 
            onChange={(e) => setShowGrid(e.target.checked)}
          />
          Grade
        </label>
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
          <input 
            type="checkbox" 
            checked={showCoordinates} 
            onChange={(e) => setShowCoordinates(e.target.checked)}
          />
          Coordenadas
        </label>
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
          <input 
            type="checkbox" 
            checked={snapToGrid} 
            onChange={(e) => setSnapToGrid(e.target.checked)}
          />
          Snap Grid
        </label>
        
        <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#666' }}>
          {points.length} pontos | Escala: {(transform.scale * 100).toFixed(1)}%
        </span>
      </div>

      <div style={{ display: 'flex' }}>
        {/* Painel de Camadas */}
        <div style={{ 
          width: '200px', 
          background: '#f8f9fa',
          borderRight: '1px solid #ddd',
          maxHeight: '500px',
          overflowY: 'auto'
        }}>
          <div style={{ 
            padding: '10px', 
            borderBottom: '1px solid #ddd',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            📚 Camadas
          </div>
          
          {layers.map(layer => (
            <div
              key={layer.id}
              style={{
                padding: '8px 10px',
                borderBottom: '1px solid #eee',
                background: selectedLayer === layer.id ? '#e3f2fd' : 'transparent'
              }}
              onClick={() => setSelectedLayer(layer.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLayerVisibility(layer.id);
                  }}
                  style={{
                    width: '20px',
                    height: '20px',
                    background: layer.visible ? layer.color : '#ccc',
                    border: '1px solid #999',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    opacity: layer.visible ? layer.opacity : 0.5
                  }}
                />
                
                <span style={{ 
                  fontSize: '12px', 
                  flex: 1,
                  textDecoration: layer.locked ? 'line-through' : 'none'
                }}>
                  {layer.name}
                </span>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLayerLock(layer.id);
                  }}
                  style={{
                    width: '16px',
                    height: '16px',
                    background: layer.locked ? '#f44336' : '#4caf50',
                    border: 'none',
                    borderRadius: '2px',
                    cursor: 'pointer',
                    fontSize: '10px',
                    color: 'white'
                  }}
                >
                  {layer.locked ? '🔒' : '🔓'}
                </button>
              </div>
              
              <div style={{ fontSize: '10px', color: '#666', marginLeft: '28px' }}>
                {layer.points.length} pontos
              </div>
              
              {selectedLayer === layer.id && (
                <div style={{ marginTop: '8px', paddingLeft: '28px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '10px' }}>Cor:</span>
                    <input
                      type="color"
                      value={layer.color}
                      onChange={(e) => updateLayerColor(layer.id, e.target.value)}
                      style={{ width: '30px', height: '16px', border: '1px solid #ddd' }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ fontSize: '10px' }}>Opacidade:</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={layer.opacity}
                      onChange={(e) => updateLayerOpacity(layer.id, parseFloat(e.target.value))}
                      style={{ width: '60px' }}
                    />
                    <span style={{ fontSize: '10px' }}>{(layer.opacity * 100).toFixed(0)}%</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Canvas */}
        <div style={{ flex: 1, position: 'relative' }}>
          <canvas
            ref={canvasRef}
            width={width - 200}
            height={height - 60}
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
      </div>

      {/* Info panel */}
      {selectedPoint && (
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
          </div>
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
