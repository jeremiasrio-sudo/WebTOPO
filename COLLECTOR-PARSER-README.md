# 📡 WebTOPO - Parser de Coletores

Sistema de importação de dados de coletores topográficos (GPS, Estação Total) para o WebTOPO.

## ✅ Funcionalidades Implementadas

### Formatos Suportados

| Formato | Extensão | Equipamentos | Status |
|---------|----------|--------------|--------|
| **GSI** | .gsi | GEOMax, Leica, Sanding | ✅ Completo |
| **DAT** | .dat | Stonex | ✅ Completo |
| **SDR** | .sdr | Topcon | ✅ Completo |
| **CSV** | .csv | Genérico | ✅ Completo |
| **INCRA** | .csv | INCRA/SIGTAP | ✅ Completo (DMS→Decimal) |
| **ASCII** | .txt | Métrica TOPO | ✅ Completo |

### Recursos

- ✅ Detecção automática de formato
- ✅ Parse de coordenadas (X, Y, Z)
- ✅ Identificação de estações ocupadas
- ✅ Extração de códigos/descrições
- ✅ Conversão DMS → Graus Decimais (INCRA)
- ✅ **Visualizador CAD interativo** (zoom, pan, seleção)
- ✅ Exportação para GeoJSON
- ✅ Exportação para CSV
- ✅ Estatísticas (extensão, bounds, códigos)
- ✅ API REST para importação
- ✅ Interface web para upload

## 🗺️ Visualizador CAD

### Recursos do Visualizador

- **Navegação**: Zoom com scroll, Pan com drag do mouse
- **Visualização**: Pontos coloridos por categoria (GPS/Base, Viga/Muro, Asfalto, VT/Ref)
- **Interatividade**: Hover mostra tooltip, Click seleciona ponto
- **Elementos**: Grid configurável, Eixos X/Y, Labels
- **Reset**: Botão para voltar à visualização inicial

### Cores por Tipo

| Cor | Significado |
|-----|-------------|
| 🟢 Verde | GPS / Base / Estação |
| 🔵 Azul | Ponto padrão |
| 🟠 Laranja | Viga / Muro |
| ⚪ Cinza | Asfalto |
| 🔴 Vermelho | VT / Referência |

## 🚀 Como Usar

### 1. Iniciar API Backend

```bash
cd c:\Users\Jeremias\Documents\WebTOPO
node api-server.js
```

Servidor iniciará em `http://localhost:3001`

Endpoints:
- `POST /api/import/coletor` - Importar arquivo
- `GET /api/formats` - Listar formatos suportados
- `GET /api/health` - Health check

### 2. Iniciar Frontend

```bash
cd c:\Users\Jeremias\Documents\WebTOPO\frontend
npm run dev
```

Acesse: `http://localhost:5173`

### 3. Testar via CLI

```bash
node test-collector-parser.js
```

## 📊 Exemplo de Resposta da API

```json
{
  "success": true,
  "filename": "dados.gsi",
  "format": "GSI",
  "metadata": {
    "equipment": "GEOMax ZTS",
    "station": "LC1"
  },
  "summary": {
    "totalPoints": 28,
    "totalStations": 5,
    "bounds": {
      "x": { "min": 18737.030, "max": 32432.470 },
      "y": { "min": 8451.540, "max": 8753.180 }
    },
    "extent": { "width": 30067.11, "height": 1769.20 },
    "uniqueCodes": 3
  },
  "points": [
    {
      "id": 1,
      "name": "LC1",
      "x": 18737.030,
      "y": 8451.540,
      "z": 57.723,
      "code": "VT",
      "type": "coordinate"
    }
  ],
  "geojson": { /* FeatureCollection */ }
}
```

## 📁 Arquivos Criados

```
WebTOPO/
├── collector-parser.js          # Parser principal (6 formatos)
├── api-server.js                # API REST
├── test-collector-parser.js     # Testes
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── CollectorImport.jsx  # Interface de upload
│       │   └── CADViewer.jsx        # Visualizador CAD
│       └── App.jsx              # App principal
└── COLLECTOR-PARSER-README.md   # Este arquivo
```

## 🎯 Próximos Passos para Alcançar Métrica TOPO

### ✅ Completado
- [x] **Parser de Coletores** (GSI, DAT, SDR, CSV, INCRA, ASCII)
- [x] **Visualizador CAD** com renderização de pontos, zoom, pan, seleção

### Prioridade Alta
- [ ] Cálculos topográficos (azimutes, distâncias, áreas poligonais)
- [ ] Geração de memoriais descritivos
- [ ] Exportação para DXF/DWG

### Prioridade Média
- [ ] Suporte a mais formatos (M21, M60, MES, MMK)
- [ ] Processamento de dados brutos (ângulos, distâncias, azimutes)
- [ ] Cálculo de coordenadas a partir de poligonais
- [ ] Sistema de coordenadas (SIRGAS, SAD69, projeções UTM)

### Prioridade Baixa
- [ ] Integração com Google Maps/OpenStreetMap
- [ ] Visualização 3D de terreno
- [ ] Geração de curvas de nível
- [ ] Relatórios técnicos completos

## 🔧 Estrutura do Parser

```javascript
const CollectorParser = require('./collector-parser');
const parser = new CollectorParser();

// Parse arquivo
const result = await parser.parse('caminho/arquivo.gsi');

// Acessar dados
console.log(result.points);      // Array de pontos
console.log(result.stations);    // Estações ocupadas
console.log(result.statistics);  // Estatísticas

// Exportar
const geojson = parser.toGeoJSON(result);
const csv = parser.toCSV(result);
```

## 📝 Formato de Ponto

```typescript
interface Point {
  id: number;
  name: string;
  x: number;           // Coordenada X / Longitude
  y: number;           // Coordenada Y / Latitude
  z: number;           // Coordenada Z / Altura
  code?: string;       // Código/descrição
  type?: string;       // Tipo (coordinate, measurement, fixed)
  station?: Station;   // Estação ocupada (se aplicável)
  // Campos específicos por formato
  longitude_dms?: string;  // Para INCRA
  latitude_dms?: string;
  horizontalAngle?: number;  // Para GSI
  verticalAngle?: number;
  slopeDistance?: number;
}
```

---

**Status**: ✅ Parser de coletores implementado e testado!
