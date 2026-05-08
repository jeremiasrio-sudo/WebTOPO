import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Molduras ABNT para Desenho Técnico Topográfico
 * Baseado nos 82 templates de folhas do Métrica TOPO
 */
export default function ABNTFrame({ 
  width = 800, 
  height = 600,
  format = 'A4',
  orientation = 'landscape',
  projectInfo = {},
  showGrid = true,
  scale = 1,
  onFrameReady = null 
}) {
  const canvasRef = useRef(null);
  const [frameDimensions, setFrameDimensions] = useState({});

  // Dimensões padrão ABNT (em mm)
  const ABNT_FORMATS = {
    A0: { width: 1189, height: 841 },
    A1: { width: 841, height: 594 },
    A2: { width: 594, height: 420 },
    A3: { width: 420, height: 297 },
    A4: { width: 297, height: 210 }
  };

  // Margens padrão ABNT
  const ABNT_MARGINS = {
    A0: { left: 25, right: 15, top: 10, bottom: 10 },
    A1: { left: 25, right: 15, top: 10, bottom: 10 },
    A2: { left: 25, right: 15, top: 10, bottom: 10 },
    A3: { left: 25, right: 15, top: 10, bottom: 10 },
    A4: { left: 25, right: 15, top: 10, bottom: 10 }
  };

  // Dimensões da legenda (carimbo)
  const LEGEND_DIMENSIONS = {
    A0: { width: 175, height: 35 },
    A1: { width: 175, height: 35 },
    A2: { width: 175, height: 35 },
    A3: { width: 175, height: 35 },
    A4: { width: 120, height: 25 }
  };

  // Calcula dimensões da moldura
  const calculateFrameDimensions = useCallback(() => {
    const format = ABNT_FORMATS[format] || ABNT_FORMATS.A4;
    const margins = ABNT_MARGINS[format] || ABNT_MARGINS.A4;
    const legend = LEGEND_DIMENSIONS[format] || LEGEND_DIMENSIONS.A4;
    
    let frameWidth, frameHeight;
    
    if (orientation === 'landscape') {
      frameWidth = format.width;
      frameHeight = format.height;
    } else {
      frameWidth = format.height;
      frameHeight = format.width;
    }
    
    // Área útil (desconto margens e legenda)
    const usableWidth = frameWidth - margins.left - margins.right;
    const usableHeight = frameHeight - margins.top - margins.bottom - legend.height;
    
    return {
      outer: { width: frameWidth, height: frameHeight },
      margins: margins,
      usable: { width: usableWidth, height: usableHeight },
      legend: legend,
      scale: Math.min(width / frameWidth, height / frameHeight)
    };
  }, [format, orientation, width, height]);

  // Desenha grade ABNT
  const drawABNTGrid = useCallback((ctx, dimensions) => {
    if (!showGrid) return;
    
    const { usable, margins, scale: frameScale } = dimensions;
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 0.5;
    
    // Grade principal (10mm)
    const gridSize = 10;
    const startX = margins.left * frameScale;
    const startY = margins.top * frameScale;
    const endX = (margins.left + usable.width) * frameScale;
    const endY = (margins.top + usable.height) * frameScale;
    
    for (let x = startX; x <= endX; x += gridSize * frameScale) {
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
      ctx.stroke();
    }
    
    for (let y = startY; y <= endY; y += gridSize * frameScale) {
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
      ctx.stroke();
    }
    
    // Grade secundária (50mm - mais forte)
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 1;
    
    for (let x = startX; x <= endX; x += 50 * frameScale) {
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
      ctx.stroke();
    }
    
    for (let y = startY; y <= endY; y += 50 * frameScale) {
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
      ctx.stroke();
    }
  }, [showGrid]);

  // Desenha moldura ABNT
  const drawABNTFrame = useCallback((ctx, dimensions) => {
    const { outer, margins, usable, legend, scale: frameScale } = dimensions;
    
    // Moldura externa
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2 * frameScale;
    ctx.strokeRect(0, 0, outer.width * frameScale, outer.height * frameScale);
    
    // Linha interna (margem)
    ctx.lineWidth = 1 * frameScale;
    ctx.strokeRect(
      margins.left * frameScale, 
      margins.top * frameScale, 
      usable.width * frameScale, 
      usable.height * frameScale
    );
    
    // Legenda (carimbo)
    const legendX = (outer.width - legend.width) * frameScale;
    const legendY = (outer.height - legend.height) * frameScale;
    
    ctx.strokeRect(legendX, legendY, legend.width * frameScale, legend.height * frameScale);
    
    // Linhas internas da legenda
    ctx.lineWidth = 0.5 * frameScale;
    
    // Divisão principal (70% para informações, 30% para assinaturas)
    const mainDivX = legendX + (legend.width * 0.7) * frameScale;
    ctx.beginPath();
    ctx.moveTo(mainDivX, legendY);
    ctx.lineTo(mainDivX, legendY + legend.height * frameScale);
    ctx.stroke();
    
    // Divisões horizontais
    const h1 = legendY + (legend.height * 0.25) * frameScale;
    const h2 = legendY + (legend.height * 0.5) * frameScale;
    const h3 = legendY + (legend.height * 0.75) * frameScale;
    
    ctx.beginPath();
    ctx.moveTo(legendX, h1);
    ctx.lineTo(legendX + legend.width * frameScale, h1);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(legendX, h2);
    ctx.lineTo(legendX + legend.width * frameScale, h2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(legendX, h3);
    ctx.lineTo(legendX + legend.width * frameScale, h3);
    ctx.stroke();
    
    // Divisões verticais na parte de assinaturas
    const v1 = mainDivX + (legend.width * 0.1) * frameScale;
    const v2 = mainDivX + (legend.width * 0.2) * frameScale;
    
    ctx.beginPath();
    ctx.moveTo(v1, h2);
    ctx.lineTo(v1, legendY + legend.height * frameScale);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(v2, h2);
    ctx.lineTo(v2, legendY + legend.height * frameScale);
    ctx.stroke();
  }, []);

  // Preenche legenda
  const fillLegend = useCallback((ctx, dimensions, info) => {
    const { outer, legend, scale: frameScale } = dimensions;
    const legendX = (outer.width - legend.width) * frameScale;
    const legendY = (outer.height - legend.height) * frameScale;
    
    ctx.fillStyle = 'black';
    ctx.font = `${8 * frameScale}px Arial`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    
    // Informações principais
    const infoX = legendX + 5 * frameScale;
    const line1Y = legendY + (legend.height * 0.125) * frameScale;
    const line2Y = legendY + (legend.height * 0.375) * frameScale;
    const line3Y = legendY + (legend.height * 0.625) * frameScale;
    const line4Y = legendY + (legend.height * 0.875) * frameScale;
    
    // Linha 1: Título e Escala
    ctx.fillText(info.title || 'PLANTA TOPOGRÁFICA', infoX, line1Y);
    ctx.fillText(`Escala: ${info.scale || '1:1000'}`, legendX + (legend.width * 0.4) * frameScale, line1Y);
    
    // Linha 2: Projeto e Local
    ctx.fillText(`Projeto: ${info.project || 'N/D'}`, infoX, line2Y);
    ctx.fillText(`Local: ${info.location || 'N/D'}`, legendX + (legend.width * 0.4) * frameScale, line2Y);
    
    // Linha 3: Data e Responsável
    ctx.fillText(`Data: ${info.date || new Date().toLocaleDateString('pt-BR')}`, infoX, line3Y);
    ctx.fillText(`Resp: ${info.responsible || 'N/D'}`, legendX + (legend.width * 0.4) * frameScale, line3Y);
    
    // Linha 4: Formato e Revisão
    ctx.fillText(`Formato: ${format} ${orientation}`, infoX, line4Y);
    ctx.fillText(`Rev: ${info.revision || '0'}`, legendX + (legend.width * 0.4) * frameScale, line4Y);
    
    // Assinaturas
    const signX = legendX + (legend.width * 0.7) * frameScale + 5 * frameScale;
    
    ctx.font = `${6 * frameScale}px Arial`;
    ctx.textAlign = 'center';
    
    // Engenheiro
    ctx.fillText('ENGENHEIRO', signX + (legend.width * 0.05) * frameScale, line2Y);
    ctx.fillText(info.engineer || '___________________', signX + (legend.width * 0.05) * frameScale, line3Y);
    ctx.fillText(`CREA: ${info.crea || 'N/D'}`, signX + (legend.width * 0.05) * frameScale, line4Y);
    
    // Topógrafo
    ctx.fillText('TOPÓGRAFO', signX + (legend.width * 0.15) * frameScale, line2Y);
    ctx.fillText(info.surveyor || '___________________', signX + (legend.width * 0.15) * frameScale, line3Y);
    ctx.fillText(`ART: ${info.art || 'N/D'}`, signX + (legend.width * 0.15) * frameScale, line4Y);
    
    // Cliente
    ctx.fillText('CLIENTE', signX + (legend.width * 0.25) * frameScale, line2Y);
    ctx.fillText(info.client || '___________________', signX + (legend.width * 0.25) * frameScale, line3Y);
    ctx.fillText('', signX + (legend.width * 0.25) * frameScale, line4Y);
  }, [format, orientation]);

  // Renderização principal
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const dimensions = calculateFrameDimensions();
    
    // Limpa canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
    
    // Aplica escala
    ctx.save();
    ctx.scale(dimensions.scale, dimensions.scale);
    
    // Desenha elementos
    drawABNTFrame(ctx, dimensions);
    drawABNTGrid(ctx, dimensions);
    fillLegend(ctx, dimensions, projectInfo);
    
    ctx.restore();
    
    setFrameDimensions(dimensions);
    
    if (onFrameReady) {
      onFrameReady(dimensions);
    }
  }, [width, height, calculateFrameDimensions, drawABNTFrame, drawABNTGrid, fillLegend, projectInfo, onFrameReady]);

  useEffect(() => {
    renderFrame();
  }, [renderFrame]);

  // Função para converter coordenadas do mundo para canvas com moldura
  const worldToCanvasWithFrame = useCallback((x, y) => {
    if (!frameDimensions.scale) return { x: 0, y: 0 };
    
    const { margins, usable, scale: frameScale } = frameDimensions;
    
    // Converte coordenadas do mundo para espaço útil
    const canvasX = margins.left * frameScale + (x * scale * frameScale);
    const canvasY = margins.top * frameScale + (usable.height * frameScale) - (y * scale * frameScale);
    
    return { x: canvasX, y: canvasY };
  }, [frameDimensions, scale]);

  // Função para obter área útil para desenho
  const getUsableArea = useCallback(() => {
    if (!frameDimensions.usable) return { x: 0, y: 0, width: 0, height: 0 };
    
    const { margins, usable, scale: frameScale } = frameDimensions;
    
    return {
      x: margins.left * frameScale,
      y: margins.top * frameScale,
      width: usable.width * frameScale,
      height: usable.height * frameScale
    };
  }, [frameDimensions]);

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ 
        padding: '10px', 
        background: '#f8f9fa',
        borderBottom: '1px solid #ddd',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '14px' }}>📐 Moldura ABNT</h3>
        <div style={{ fontSize: '12px', color: '#666' }}>
          {format} {orientation} | Escala: 1:{Math.round(1/scale)}
        </div>
      </div>

      {/* Canvas */}
      <div style={{ position: 'relative', background: 'white' }}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          style={{ display: 'block' }}
        />
        
        {/* Info overlay */}
        {frameDimensions.usable && (
          <div style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '11px',
            pointerEvents: 'none'
          }}>
            <div>Formato: {format} {orientation}</div>
            <div>Área útil: {frameDimensions.usable.width} × {frameDimensions.usable.height} mm</div>
            <div>Escala renderização: {(frameDimensions.scale * 100).toFixed(1)}%</div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ 
        padding: '10px', 
        background: '#f8f9fa',
        borderTop: '1px solid #ddd',
        display: 'flex',
        gap: '10px',
        alignItems: 'center'
      }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}>
          <input 
            type="checkbox" 
            checked={showGrid} 
            onChange={(e) => setShowGrid(e.target.checked)}
          />
          Grade ABNT
        </label>
        
        <select 
          value={format} 
          onChange={(e) => {/* handled by props */}}
          style={{ fontSize: '12px', padding: '4px 8px', border: '1px solid #ddd', borderRadius: '4px' }}
        >
          {Object.keys(ABNT_FORMATS).map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        
        <select 
          value={orientation} 
          onChange={(e) => {/* handled by props */}}
          style={{ fontSize: '12px', padding: '4px 8px', border: '1px solid #ddd', borderRadius: '4px' }}
        >
          <option value="landscape">Paisagem</option>
          <option value="portrait">Retrato</option>
        </select>
        
        <div style={{ marginLeft: 'auto', fontSize: '11px', color: '#666' }}>
          Padrão ABNT NBR 13133
        </div>
      </div>
    </div>
  );
}
