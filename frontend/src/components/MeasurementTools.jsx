import { useState, useCallback, useRef, useEffect } from 'react';
import { Ruler, Move, Square, Circle, Triangle, Maximize2, Compass } from 'lucide-react';

/**
 * Ferramentas Avançadas de Medição e Anotação
 * Sistema completo para medições, anotações e análise geométrica
 */
export default function MeasurementTools({ 
  canvas,
  points = [],
  onMeasurementComplete = null,
  onAnnotationAdded = null 
}) {
  const [activeTool, setActiveTool] = useState('select');
  const [measurements, setMeasurements] = useState([]);
  const [annotations, setAnnotations] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentMeasurement, setCurrentMeasurement] = useState(null);
  const [showCoordinates, setShowCoordinates] = useState(true);
  const [measurementUnits, setMeasurementUnits] = useState('meters');
  const [precision, setPrecision] = useState(3);
  
  const measurementCanvasRef = useRef(null);
  const annotationCanvasRef = useRef(null);

  // Ferramentas disponíveis
  const MEASUREMENT_TOOLS = [
    { id: 'select', name: 'Selecionar', icon: Move, description: 'Selecionar e mover objetos' },
    { id: 'distance', name: 'Distância', icon: Ruler, description: 'Medir distância entre pontos' },
    { id: 'area', name: 'Área', icon: Square, description: 'Calcular área de polígono' },
    { id: 'circle', name: 'Círculo', icon: Circle, description: 'Medir círculo e raio' },
    { id: 'angle', name: 'Ângulo', icon: Triangle, description: 'Medir ângulo entre 3 pontos' },
    { id: 'bearing', name: 'Rumo/Azimute', icon: Compass, description: 'Calcular rumo e azimute' },
    { id: 'perimeter', name: 'Perímetro', icon: Maximize2, description: 'Medir perímetro' }
  ];

  // Inicializa canvases de medição
  useEffect(() => {
    if (!canvas) return;

    // Cria canvas overlay para medições
    const measurementCanvas = document.createElement('canvas');
    measurementCanvas.width = canvas.width;
    measurementCanvas.height = canvas.height;
    measurementCanvas.style.position = 'absolute';
    measurementCanvas.style.top = '0';
    measurementCanvas.style.left = '0';
    measurementCanvas.style.pointerEvents = 'none';
    measurementCanvas.style.zIndex = '10';
    
    const annotationCanvas = document.createElement('canvas');
    annotationCanvas.width = canvas.width;
    annotationCanvas.height = canvas.height;
    annotationCanvas.style.position = 'absolute';
    annotationCanvas.style.top = '0';
    annotationCanvas.style.left = '0';
    annotationCanvas.style.pointerEvents = 'none';
    annotationCanvas.style.zIndex = '11';

    canvas.parentElement.appendChild(measurementCanvas);
    canvas.parentElement.appendChild(annotationCanvas);

    measurementCanvasRef.current = measurementCanvas;
    annotationCanvasRef.current = annotationCanvas;

    return () => {
      measurementCanvas.remove();
      annotationCanvas.remove();
    };
  }, [canvas]);

  // Converte coordenadas do mundo para canvas
  const worldToCanvas = useCallback((x, y) => {
    if (!canvas) return { x: 0, y: 0 };
    
    // Simulação - na implementação real usaria transform do CADViewer
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + x,
      y: rect.top + y
    };
  }, [canvas]);

  // Converte canvas para mundo
  const canvasToWorld = useCallback((canvasX, canvasY) => {
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    return {
      x: canvasX - rect.left,
      y: canvasY - rect.top
    };
  }, [canvas]);

  // Calcula distância entre dois pontos
  const calculateDistance = useCallback((p1, p2) => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    // Conversão de unidades
    switch (measurementUnits) {
      case 'meters':
        return distance;
      case 'kilometers':
        return distance / 1000;
      case 'feet':
        return distance * 3.28084;
      case 'yards':
        return distance * 1.09361;
      default:
        return distance;
    }
  }, [measurementUnits]);

  // Calcula área de polígono
  const calculateArea = useCallback((vertices) => {
    if (vertices.length < 3) return 0;
    
    let area = 0;
    for (let i = 0; i < vertices.length; i++) {
      const j = (i + 1) % vertices.length;
      area += vertices[i].x * vertices[j].y;
      area -= vertices[j].x * vertices[i].y;
    }
    
    area = Math.abs(area) / 2;
    
    // Conversão de unidades
    switch (measurementUnits) {
      case 'meters':
        return area;
      case 'kilometers':
        return area / 1000000;
      case 'feet':
        return area * 10.7639;
      case 'yards':
        return area * 1.19599;
      default:
        return area;
    }
  }, [measurementUnits]);

  // Calcula ângulo entre três pontos
  const calculateAngle = useCallback((p1, p2, p3) => {
    const v1 = { x: p1.x - p2.x, y: p1.y - p2.y };
    const v2 = { x: p3.x - p2.x, y: p3.y - p2.y };
    
    const dot = v1.x * v2.x + v1.y * v2.y;
    const det = v1.x * v2.y - v1.y * v2.x;
    
    let angle = Math.atan2(det, dot) * (180 / Math.PI);
    if (angle < 0) angle += 360;
    
    return angle;
  }, []);

  // Calcula azimute e rumo
  const calculateBearing = useCallback((p1, p2) => {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    
    let azimuth = Math.atan2(dx, dy) * (180 / Math.PI);
    if (azimuth < 0) azimuth += 360;
    
    // Converte para rumo
    let bearing;
    if (azimuth >= 0 && azimuth < 90) {
      bearing = `N ${azimuth.toFixed(2)}° E`;
    } else if (azimuth >= 90 && azimuth < 180) {
      bearing = `S ${(180 - azimuth).toFixed(2)}° E`;
    } else if (azimuth >= 180 && azimuth < 270) {
      bearing = `S ${(azimuth - 180).toFixed(2)}° W`;
    } else {
      bearing = `N ${(360 - azimuth).toFixed(2)}° W`;
    }
    
    return { azimuth, bearing };
  }, []);

  // Desenha medições no canvas
  const drawMeasurements = useCallback(() => {
    const ctx = measurementCanvasRef.current;
    if (!ctx) return;
    
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    measurements.forEach(measurement => {
      ctx.strokeStyle = '#1976d2';
      ctx.fillStyle = '#1976d2';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      switch (measurement.type) {
        case 'distance':
          const distCanvas = worldToCanvas(measurement.start.x, measurement.start.y);
          const distCanvas2 = worldToCanvas(measurement.end.x, measurement.end.y);
          
          ctx.beginPath();
          ctx.moveTo(distCanvas.x, distCanvas.y);
          ctx.lineTo(distCanvas2.x, distCanvas2.y);
          ctx.stroke();
          
          // Label da distância
          const midX = (distCanvas.x + distCanvas2.x) / 2;
          const midY = (distCanvas.y + distCanvas2.y) / 2;
          
          ctx.setLineDash([]);
          ctx.font = '12px Arial';
          ctx.fillText(
            `${measurement.value.toFixed(precision)} ${measurementUnits}`,
            midX + 10,
            midY - 10
          );
          break;
          
        case 'area':
          ctx.setLineDash([]);
          ctx.beginPath();
          measurement.vertices.forEach((vertex, i) => {
            const vCanvas = worldToCanvas(vertex.x, vertex.y);
            if (i === 0) {
              ctx.moveTo(vCanvas.x, vCanvas.y);
            } else {
              ctx.lineTo(vCanvas.x, vCanvas.y);
            }
          });
          ctx.closePath();
          ctx.stroke();
          
          // Label da área
          if (measurement.vertices.length > 0) {
            const center = measurement.vertices.reduce((acc, v) => ({
              x: acc.x + v.x / measurement.vertices.length,
              y: acc.y + v.y / measurement.vertices.length
            }), { x: 0, y: 0 });
            
            const centerCanvas = worldToCanvas(center.x, center.y);
            ctx.fillStyle = 'rgba(25, 118, 210, 0.1)';
            ctx.fill();
            
            ctx.fillStyle = '#1976d2';
            ctx.font = 'bold 14px Arial';
            ctx.fillText(
              `${measurement.value.toFixed(precision)} ${measurementUnits}²`,
              centerCanvas.x - 30,
              centerCanvas.y
            );
          }
          break;
          
        case 'angle':
          const p1Canvas = worldToCanvas(measurement.p1.x, measurement.p1.y);
          const p2Canvas = worldToCanvas(measurement.p2.x, measurement.p2.y);
          const p3Canvas = worldToCanvas(measurement.p3.x, measurement.p3.y);
          
          // Desenha linhas
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(p1Canvas.x, p1Canvas.y);
          ctx.lineTo(p2Canvas.x, p2Canvas.y);
          ctx.lineTo(p3Canvas.x, p3Canvas.y);
          ctx.stroke();
          
          // Desenha arco do ângulo
          ctx.beginPath();
          const radius = 30;
          const startAngle = Math.atan2(p1Canvas.y - p2Canvas.y, p1Canvas.x - p2Canvas.x);
          const endAngle = Math.atan2(p3Canvas.y - p2Canvas.y, p3Canvas.x - p2Canvas.x);
          
          ctx.arc(p2Canvas.x, p2Canvas.y, radius, startAngle, endAngle);
          ctx.stroke();
          
          // Label do ângulo
          ctx.fillStyle = '#1976d2';
          ctx.font = 'bold 12px Arial';
          ctx.fillText(
            `${measurement.value.toFixed(precision)}°`,
            p2Canvas.x + 40,
            p2Canvas.y - 10
          );
          break;
      }
    });
  }, [measurements, worldToCanvas, measurementUnits, precision]);

  // Desenha anotações
  const drawAnnotations = useCallback(() => {
    const ctx = annotationCanvasRef.current;
    if (!ctx) return;
    
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    annotations.forEach(annotation => {
      const canvasPos = worldToCanvas(annotation.x, annotation.y);
      
      // Desenha pin
      ctx.fillStyle = '#f44336';
      ctx.beginPath();
      ctx.arc(canvasPos.x, canvasPos.y, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Desenha texto
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(canvasPos.x + 10, canvasPos.y - 20, annotation.text.length * 8 + 10, 25);
      
      ctx.fillStyle = 'white';
      ctx.font = '12px Arial';
      ctx.fillText(annotation.text, canvasPos.x + 15, canvasPos.y - 5);
    });
  }, [annotations, worldToCanvas]);

  // Atualiza desenho quando medições mudam
  useEffect(() => {
    drawMeasurements();
    drawAnnotations();
  }, [drawMeasurements, drawAnnotations]);

  // Handle mouse events para medições
  const handleCanvasClick = useCallback((event) => {
    if (!canvas || activeTool === 'select') return;
    
    const canvasRect = canvas.getBoundingClientRect();
    const canvasX = event.clientX - canvasRect.left;
    const canvasY = event.clientY - canvasRect;
    const worldPos = canvasToWorld(canvasX, canvasY);
    
    switch (activeTool) {
      case 'distance':
        if (!currentMeasurement) {
          setCurrentMeasurement({
            type: 'distance',
            start: worldPos,
            end: null
          });
          setIsDrawing(true);
        } else {
          const distance = calculateDistance(currentMeasurement.start, worldPos);
          const measurement = {
            ...currentMeasurement,
            end: worldPos,
            value: distance,
            timestamp: Date.now()
          };
          
          setMeasurements(prev => [...prev, measurement]);
          setCurrentMeasurement(null);
          setIsDrawing(false);
          
          if (onMeasurementComplete) {
            onMeasurementComplete(measurement);
          }
        }
        break;
        
      case 'area':
        if (!currentMeasurement) {
          setCurrentMeasurement({
            type: 'area',
            vertices: [worldPos]
          });
          setIsDrawing(true);
        } else {
          const vertices = [...currentMeasurement.vertices, worldPos];
          
          // Verifica se clicou perto do primeiro ponto para fechar
          if (vertices.length > 3) {
            const first = vertices[0];
            const dist = calculateDistance(first, worldPos);
            
            if (dist < 10) { // Fecha o polígono
              const area = calculateArea(vertices);
              const measurement = {
                type: 'area',
                vertices: vertices,
                value: area,
                timestamp: Date.now()
              };
              
              setMeasurements(prev => [...prev, measurement]);
              setCurrentMeasurement(null);
              setIsDrawing(false);
              
              if (onMeasurementComplete) {
                onMeasurementComplete(measurement);
              }
              return;
            }
          }
          
          setCurrentMeasurement(prev => ({ ...prev, vertices }));
        }
        break;
        
      case 'angle':
        if (!currentMeasurement) {
          setCurrentMeasurement({
            type: 'angle',
            p1: worldPos,
            p2: null,
            p3: null
          });
        } else if (!currentMeasurement.p2) {
          setCurrentMeasurement(prev => ({ ...prev, p2: worldPos }));
        } else {
          const angle = calculateAngle(currentMeasurement.p1, currentMeasurement.p2, worldPos);
          const measurement = {
            ...currentMeasurement,
            p3: worldPos,
            value: angle,
            timestamp: Date.now()
          };
          
          setMeasurements(prev => [...prev, measurement]);
          setCurrentMeasurement(null);
          setIsDrawing(false);
          
          if (onMeasurementComplete) {
            onMeasurementComplete(measurement);
          }
        }
        break;
        
      case 'bearing':
        if (!currentMeasurement) {
          setCurrentMeasurement({
            type: 'bearing',
            start: worldPos,
            end: null
          });
          setIsDrawing(true);
        } else {
          const bearing = calculateBearing(currentMeasurement.start, worldPos);
          const measurement = {
            ...currentMeasurement,
            end: worldPos,
            ...bearing,
            timestamp: Date.now()
          };
          
          setMeasurements(prev => [...prev, measurement]);
          setCurrentMeasurement(null);
          setIsDrawing(false);
          
          if (onMeasurementComplete) {
            onMeasurementComplete(measurement);
          }
        }
        break;
    }
  }, [activeTool, canvas, currentMeasurement, calculateDistance, calculateArea, calculateAngle, calculateBearing, canvasToWorld, onMeasurementComplete]);

  // Handle mouse move para preview
  const handleCanvasMouseMove = useCallback((event) => {
    if (!isDrawing || !currentMeasurement || !canvas) return;
    
    const canvasRect = canvas.getBoundingClientRect();
    const canvasX = event.clientX - canvasRect.left;
    const canvasY = event.clientY - canvasRect.top;
    const worldPos = canvasToWorld(canvasX, canvasY);
    
    // Atualiza medição atual com preview
    const ctx = measurementCanvasRef.current;
    if (!ctx) return;
    
    drawMeasurements(); // Redesenha medições existentes
    
    // Desenha preview
    ctx.strokeStyle = 'rgba(25, 118, 210, 0.5)';
    ctx.fillStyle = 'rgba(25, 118, 210, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    switch (currentMeasurement.type) {
      case 'distance':
        const startCanvas = worldToCanvas(currentMeasurement.start.x, currentMeasurement.start.y);
        const endCanvas = worldToCanvas(worldPos.x, worldPos.y);
        
        ctx.beginPath();
        ctx.moveTo(startCanvas.x, startCanvas.y);
        ctx.lineTo(endCanvas.x, endCanvas.y);
        ctx.stroke();
        
        // Preview da distância
        const distance = calculateDistance(currentMeasurement.start, worldPos);
        ctx.setLineDash([]);
        ctx.font = '12px Arial';
        ctx.fillText(
          `${distance.toFixed(precision)} ${measurementUnits}`,
          (startCanvas.x + endCanvas.x) / 2 + 10,
          (startCanvas.y + endCanvas.y) / 2 - 10
        );
        break;
        
      case 'area':
        ctx.setLineDash([]);
        ctx.beginPath();
        currentMeasurement.vertices.forEach((vertex, i) => {
          const vCanvas = worldToCanvas(vertex.x, vertex.y);
          if (i === 0) {
            ctx.moveTo(vCanvas.x, vCanvas.y);
          } else {
            ctx.lineTo(vCanvas.x, vCanvas.y);
          }
        });
        
        const currentCanvas = worldToCanvas(worldPos.x, worldPos.y);
        ctx.lineTo(currentCanvas.x, currentCanvas.y);
        
        // Fecha temporariamente para preview
        if (currentMeasurement.vertices.length > 2) {
          const firstCanvas = worldToCanvas(currentMeasurement.vertices[0].x, currentMeasurement.vertices[0].y);
          ctx.lineTo(firstCanvas.x, firstCanvas.y);
        }
        
        ctx.stroke();
        break;
    }
  }, [isDrawing, currentMeasurement, canvas, drawMeasurements, worldToCanvas, canvasToWorld, calculateDistance, measurementUnits, precision]);

  // Adiciona anotação
  const addAnnotation = useCallback((x, y, text) => {
    const annotation = {
      id: Date.now(),
      x: x,
      y: y,
      text: text,
      timestamp: Date.now()
    };
    
    setAnnotations(prev => [...prev, annotation]);
    
    if (onAnnotationAdded) {
      onAnnotationAdded(annotation);
    }
  }, [onAnnotationAdded]);

  // Limpa medições
  const clearMeasurements = useCallback(() => {
    setMeasurements([]);
    setCurrentMeasurement(null);
    setIsDrawing(false);
  }, []);

  // Limpa anotações
  const clearAnnotations = useCallback(() => {
    setAnnotations([]);
  }, []);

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
        <h3 style={{ margin: 0, fontSize: '16px' }}>📏 Ferramentas de Medição</h3>
        <div style={{ fontSize: '12px', color: '#666' }}>
          {measurements.length} medições, {annotations.length} anotações
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ 
        padding: '12px', 
        background: 'white',
        borderBottom: '1px solid #eee',
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap'
      }}>
        {MEASUREMENT_TOOLS.map(tool => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              style={{
                padding: '8px 12px',
                background: activeTool === tool.id ? '#1976d2' : 'white',
                color: activeTool === tool.id ? 'white' : '#333',
                border: '1px solid #ddd',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title={tool.description}
            >
              <Icon size={16} />
              {tool.name}
            </button>
          );
        })}
        
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button
            onClick={clearMeasurements}
            style={{
              padding: '6px 12px',
              background: '#ff5722',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Limpar Medições
          </button>
          
          <button
            onClick={clearAnnotations}
            style={{
              padding: '6px 12px',
              background: '#9e9e9e',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Limpar Anotações
          </button>
        </div>
      </div>

      {/* Settings */}
      <div style={{ 
        padding: '12px', 
        background: '#f8f9fa',
        borderBottom: '1px solid #eee',
        display: 'flex',
        gap: '20px',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '12px' }}>Unidades:</label>
          <select
            value={measurementUnits}
            onChange={(e) => setMeasurementUnits(e.target.value)}
            style={{ padding: '4px 8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '12px' }}
          >
            <option value="meters">Metros</option>
            <option value="kilometers">Quilômetros</option>
            <option value="feet">Pés</option>
            <option value="yards">Jardas</option>
          </select>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '12px' }}>Precisão:</label>
          <select
            value={precision}
            onChange={(e) => setPrecision(parseInt(e.target.value))}
            style={{ padding: '4px 8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '12px' }}
          >
            <option value="1">1 casa</option>
            <option value="2">2 casas</option>
            <option value="3">3 casas</option>
            <option value="4">4 casas</option>
          </select>
        </div>
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
          <input 
            type="checkbox" 
            checked={showCoordinates} 
            onChange={(e) => setShowCoordinates(e.target.checked)}
          />
          Coordenadas
        </label>
      </div>

      {/* Instructions */}
      <div style={{ padding: '16px', background: 'white' }}>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#1976d2' }}>
          Instruções de Uso
        </h4>
        
        <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
          {activeTool === 'select' && (
            <div>Selecione uma ferramenta de medição para começar.</div>
          )}
          
          {activeTool === 'distance' && (
            <div>
              <strong>Medir Distância:</strong><br/>
              1. Clique no ponto inicial<br/>
              2. Clique no ponto final para concluir
            </div>
          )}
          
          {activeTool === 'area' && (
            <div>
              <strong>Calcular Área:</strong><br/>
              1. Clique nos vértices do polígono<br/>
              2. Clique próximo ao primeiro ponto para fechar
            </div>
          )}
          
          {activeTool === 'angle' && (
            <div>
              <strong>Medir Ângulo:</strong><br/>
              1. Clique no primeiro ponto<br/>
              2. Clique no vértice do ângulo<br/>
              3. Clique no terceiro ponto
            </div>
          )}
          
          {activeTool === 'bearing' && (
            <div>
              <strong>Calcular Rumo/Azimute:</strong><br/>
              1. Clique no ponto inicial<br/>
              2. Clique no ponto final
            </div>
          )}
          
          {isDrawing && (
            <div style={{ marginTop: '12px', padding: '8px', background: '#fff3e0', borderRadius: '4px' }}>
              <strong>Status:</strong> Desenhando medição...
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {(measurements.length > 0 || annotations.length > 0) && (
        <div style={{ padding: '16px', background: '#f8f9fa', borderTop: '1px solid #ddd' }}>
          <h4 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Resultados</h4>
          
          {measurements.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <strong style={{ fontSize: '12px' }}>Medições ({measurements.length}):</strong>
              <div style={{ maxHeight: '150px', overflowY: 'auto', marginTop: '8px' }}>
                {measurements.map((measurement, index) => (
                  <div key={measurement.timestamp} style={{ 
                    padding: '6px 8px', 
                    background: 'white', 
                    borderRadius: '4px',
                    marginBottom: '4px',
                    fontSize: '11px'
                  }}>
                    <strong>{measurement.type.toUpperCase()}:</strong> {measurement.value.toFixed(precision)} {measurementUnits}
                    {measurement.type === 'bearing' && (
                      <span> | Azimute: {measurement.azimuth?.toFixed(2)}° | Rumo: {measurement.bearing}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {annotations.length > 0 && (
            <div>
              <strong style={{ fontSize: '12px' }}>Anotações ({annotations.length}):</strong>
              <div style={{ maxHeight: '100px', overflowY: 'auto', marginTop: '8px' }}>
                {annotations.map(annotation => (
                  <div key={annotation.id} style={{ 
                    padding: '4px 8px', 
                    background: 'white', 
                    borderRadius: '4px',
                    marginBottom: '4px',
                    fontSize: '11px'
                  }}>
                    "{annotation.text}" em ({annotation.x.toFixed(2)}, {annotation.y.toFixed(2)})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
