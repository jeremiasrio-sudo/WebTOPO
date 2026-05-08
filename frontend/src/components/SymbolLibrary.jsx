import { useEffect, useRef, useState, useCallback } from 'react';
import { ABNT_SYMBOLS } from '../utils/abntSymbols';

/**
 * Biblioteca de Símbolos ABNT para Topografia
 * Renderização profissional de símbolos topográficos padronizados
 */
export default function SymbolLibrary({ 
  selectedSymbol = null, 
  onSymbolSelect = null,
  showCategories = true,
  size = 32 
}) {
  const canvasRef = useRef(null);
  const [symbols, setSymbols] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [hoveredSymbol, setHoveredSymbol] = useState(null);

  // Símbolos carregados do utils

  // Inicializa símbolos e categorias
  useEffect(() => {
    setSymbols(ABNT_SYMBOLS);
    
    // Extrai categorias únicas
    const uniqueCategories = ['Todos', ...new Set(ABNT_SYMBOLS.map(s => s.category))];
    setCategories(uniqueCategories);
  }, []);

  // Filtra símbolos por categoria
  const filteredSymbols = selectedCategory === 'Todos' 
    ? symbols 
    : symbols.filter(s => s.category === selectedCategory);

  // Renderiza símbolo SVG no canvas
  const renderSymbol = useCallback((svgString, canvas, x, y, scale = 1) => {
    const ctx = canvas.getContext('2d');
    
    // Cria elemento SVG temporário
    const svg = new DOMParser().parseFromString(svgString, 'image/svg+xml');
    const svgElement = svg.querySelector('svg');
    
    if (!svgElement) return;
    
    // Converte SVG para imagem
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const img = new Image();
    
    img.onload = () => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.drawImage(img, -size/2, -size/2, size, size);
      ctx.restore();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  }, [size]);

  // Renderiza grade de símbolos
  const renderSymbolGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Fundo
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Grid de símbolos
    const cols = 6;
    const spacing = 60;
    let x = 30;
    let y = 30;
    
    filteredSymbols.forEach((symbol, index) => {
      if (index > 0 && index % cols === 0) {
        x = 30;
        y += spacing;
      }
      
      // Destaque se selecionado
      if (selectedSymbol?.id === symbol.id) {
        ctx.fillStyle = 'rgba(25, 118, 210, 0.1)';
        ctx.fillRect(x - 20, y - 20, 40, 40);
      }
      
      // Hover
      if (hoveredSymbol?.id === symbol.id) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(x - 20, y - 20, 40, 40);
      }
      
      // Renderiza símbolo
      renderSymbol(symbol.svg, canvas, x, y, 0.8);
      
      // Label
      ctx.fillStyle = '#333';
      ctx.font = '9px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(symbol.name.substring(0, 15), x, y + 25);
      
      x += spacing;
    });
  }, [filteredSymbols, selectedSymbol, hoveredSymbol, renderSymbol]);

  useEffect(() => {
    renderSymbolGrid();
  }, [renderSymbolGrid]);

  // Handle click no canvas
  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calcula qual símbolo foi clicado
    const cols = 6;
    const spacing = 60;
    const startX = 30;
    const startY = 30;
    
    const col = Math.floor((x - startX) / spacing);
    const row = Math.floor((y - startY) / spacing);
    const index = row * cols + col;
    
    if (index >= 0 && index < filteredSymbols.length) {
      const symbol = filteredSymbols[index];
      if (onSymbolSelect) {
        onSymbolSelect(symbol);
      }
    }
  };

  // Handle hover
  const handleCanvasMove = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calcula qual símbolo está em hover
    const cols = 6;
    const spacing = 60;
    const startX = 30;
    const startY = 30;
    
    const col = Math.floor((x - startX) / spacing);
    const row = Math.floor((y - startY) / spacing);
    const index = row * cols + col;
    
    if (index >= 0 && index < filteredSymbols.length) {
      setHoveredSymbol(filteredSymbols[index]);
    } else {
      setHoveredSymbol(null);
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
        <h3 style={{ margin: 0, fontSize: '16px' }}>📐 Biblioteca ABNT</h3>
        <span style={{ fontSize: '12px', color: '#666' }}>
          {filteredSymbols.length} símbolos
        </span>
      </div>

      {/* Categorias */}
      {showCategories && (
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
                {category.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Canvas de símbolos */}
      <div style={{ position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width={400}
          height={300}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          onMouseLeave={() => setHoveredSymbol(null)}
          style={{ 
            cursor: hoveredSymbol ? 'pointer' : 'default',
            display: 'block'
          }}
        />
        
        {/* Tooltip */}
        {hoveredSymbol && (
          <div style={{
            position: 'absolute',
            left: hoveredSymbol ? 10 : 0,
            top: 10,
            background: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '11px',
            pointerEvents: 'none',
            zIndex: 100
          }}>
            <strong>{hoveredSymbol.name}</strong>
            <br />
            Categoria: {hoveredSymbol.category.replace('_', ' ')}
            <br />
            Tipo: {hoveredSymbol.type}
          </div>
        )}
      </div>

      {/* Info do símbolo selecionado */}
      {selectedSymbol && (
        <div style={{ 
          padding: '12px', 
          background: '#e3f2fd',
          borderTop: '1px solid #ddd'
        }}>
          <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>
            Símbolo Selecionado
          </h4>
          <div style={{ fontSize: '12px', display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 12px' }}>
            <span><strong>ID:</strong></span>
            <span>{selectedSymbol.id}</span>
            <span><strong>Nome:</strong></span>
            <span>{selectedSymbol.name}</span>
            <span><strong>Categoria:</strong></span>
            <span>{selectedSymbol.category.replace('_', ' ')}</span>
            <span><strong>Tipo:</strong></span>
            <span>{selectedSymbol.type}</span>
          </div>
        </div>
      )}
    </div>
  );
}
