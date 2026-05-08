# 🚀 Sistema Métrica TOPO - Versão Web 2.0.0

## 📋 Visão Geral

Sistema completo de topografia baseado no Métrica TOPO original, agora disponível como aplicação web moderna com funcionalidades expandidas.

### 🎯 Características Principais

- **✅ CAD (Computer-Aided Design)** - Desenhos técnicos em DXF/DWG
- **✅ GIS (Sistema de Informações Geográficas)** - Processamento de dados geoespaciais
- **✅ Dados de Campo** - Suporte a múltiplos coletores e estações totais
- **✅ Banco de Dados** - SQLite com estrutura completa para projetos topográficos
- **✅ Relatórios** - Geração em PDF, Excel, HTML e JSON
- **✅ Exportação** - Múltiplos formatos (DXF, KML, GeoJSON, CSV, etc.)

---

## 🛠️ Instalação e Configuração

### Pré-requisitos

- Node.js 18.0 ou superior
- npm (Node Package Manager)

### Instalação

```bash
# Clonar ou navegar para o diretório do projeto
cd WebTOPO

# Instalar dependências
npm install

# Verificar instalação
npm list
```

### Dependências Principais

- **express**: Servidor web
- **better-sqlite3**: Banco de dados SQLite
- **xlsx**: Manipulação de arquivos Excel
- **exceljs**: Planilhas avançadas
- **sharp**: Processamento de imagens
- **dxf-parser**: Análise de arquivos DXF
- **pdf-lib**: Geração de PDFs
- **multer**: Upload de arquivos
- **xml2js**: Processamento de XML

---

## 🚀 Iniciando o Sistema

### Modo Web (Recomendado)

```bash
# Iniciar servidor web na porta padrão (3000)
node start-metrica-topo.js web

# Ou especificar porta personalizada
node start-metrica-topo.js web 3001
```

Acesse: http://localhost:3000

### Outros Comandos

```bash
# Analisar arquivo específico
node start-metrica-topo.js analyze "caminho/do/arquivo.xlsx"

# Executar testes do sistema
node start-metrica-topo.js test

# Mostrar ajuda
node start-metrica-topo.js help
```

---

## 📁 Estrutura do Projeto

```
WebTOPO/
├── start-metrica-topo.js          # Script principal de inicialização
├── metrica-topo-system.js         # Sistema principal
├── modules/                        # Módulos especializados
│   ├── FieldDataProcessor.js      # Processamento de dados de campo
│   ├── CADProcessor.js            # Processamento CAD
│   ├── GISProcessor.js            # Processamento GIS
│   ├── DataExporter.js              # Exportação de dados
│   └── ReportGenerator.js         # Geração de relatórios
├── public/                        # Interface web
│   ├── index.html                 # Página principal
│   ├── style.css                  # Estilos
│   └── app.js                     # JavaScript frontend
├── uploads/                       # Arquivos enviados
├── exports/                       # Arquivos exportados
├── reports/                       # Relatórios gerados
├── metrica_topo.db               # Banco de dados SQLite
└── package.json                   # Dependências do projeto
```

---

## 🌐 Interface Web

### Dashboard

- **Status do Sistema**: Indicadores em tempo real
- **Estatísticas**: Projetos, pontos, desenhos, medições
- **Capacidades**: CAD, GIS, Banco de Dados, Relatórios
- **Projetos Recentes**: Acesso rápido aos projetos mais recentes

### Gestão de Projetos

- **Criar Projetos**: Novos projetos com nome e descrição
- **Visualizar**: Detalhes completos com pontos e estatísticas
- **Editar**: Atualizar informações do projeto
- **Excluir**: Remover projetos com confirmação

### Upload de Arquivos

**Formatos Suportados:**

#### Dados de Campo
- Excel (.xlsx, .xls)
- CSV
- TXT (formato SIGMAS)
- GSI (Leica)
- SDR (Topcon)
- IDX, DAT, M21, MMK

#### Desenhos CAD
- DXF (AutoCAD Drawing Exchange)
- DWG (análise limitada)
- Imagens (PNG, JPG, SVG)

#### Dados GIS
- Shapefile (.shp, .dbf, .shx, .prj)
- GeoJSON
- KML

### Visualização CAD

- **Canvas Interativo**: Visualização de desenhos DXF
- **Controle de Camadas**: Ativar/desativar camadas
- **Propriedades**: Informações detalhadas do desenho
- **Entidades**: Linhas, círculos, arcos, textos, polilinhas

### Sistema GIS

- **Mapa Interativo**: Visualização de dados geoespaciais
- **Sistemas de Coordenadas**: WGS84, UTM SIRGAS2000, SAD69
- **Transformações**: Conversão entre sistemas de coordenadas
- **Exportação**: GeoJSON, KML

### Relatórios

**Formatos Disponíveis:**
- PDF (com gráficos e estatísticas)
- Excel (múltiplas planilhas)
- HTML (interativo)
- JSON (dados estruturados)

**Conteúdo dos Relatórios:**
- Informações do projeto
- Estatísticas detalhadas
- Análise de qualidade dos dados
- Recomendações automáticas
- Lista de pontos e medições

---

## 🔧 API REST

### Endpoints Principais

#### Gestão de Projetos
```http
GET    /api/projects              # Listar projetos
POST   /api/projects              # Criar projeto
GET    /api/projects/:id          # Detalhes do projeto
PUT    /api/projects/:id          # Atualizar projeto
DELETE /api/projects/:id          # Excluir projeto
```

#### Upload e Processamento
```http
POST   /api/upload                 # Upload de arquivo
POST   /api/process/field-data    # Processar dados de campo
POST   /api/process/cad           # Processar arquivos CAD
POST   /api/process/gis           # Processar dados GIS
```

#### Exportação e Relatórios
```http
GET    /api/export/:id/:format      # Exportar projeto
GET    /api/reports/:id           # Gerar relatório
POST   /api/reports/:id/:format   # Relatório em formato específico
```

#### Sistema
```http
GET    /api/status                # Status do sistema
```

### Exemplos de Uso

#### Criar Projeto
```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "Levantamento Topográfico", "description": "Projeto de exemplo"}'
```

#### Upload de Arquivo
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@dados.xlsx" \
  -F "projectId=1" \
  -F "dataType=field-data"
```

#### Exportar Projeto
```bash
curl http://localhost:3000/api/export/1/dxf -o projeto.dxf
```

---

## 📊 Formatos de Dados Suportados

### Dados de Campo

#### Formato SIGMAS
```
Nome    Malha Norte (m)    Malha Este (m)    Elevação (m)    SigmaX (m)    SigmaY (m)    SigmaZ (m)    Descrição
P1      7562513.79        262287.408        550.819        0.006          0.006          0.003          Vértice
```

#### Coordenadas Geográficas
```
Coordenada X,Coordenada Y
49 10 42.862 W,24 18 6.039 S
49 10 43.171 W,24 18 6.198 S
```

#### Formato GSI (Leica)
```
41....P1
85....7562513790
86....2622874080
87....5508190
```

### Desenhos CAD

#### DXF
- Entidades: LINE, CIRCLE, ARC, TEXT, POLYLINE
- Camadas com cores e propriedades
- Blocos e atributos

#### DWG
- Análise limitada (formato proprietário)
- Metadados básicos
- Estimativa de complexidade

### Dados GIS

#### Shapefile
- Pontos, linhas e polígonos
- Sistema de coordenadas WKT/PRJ
- Atributos DBF

#### GeoJSON
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [x, y]
      },
      "properties": {
        "name": "P1",
        "elevation": 550.819
      }
    }
  ]
}
```

---

## 🎯 Casos de Uso

### Topografia Tradicional
1. **Levantamento de Campo**: Importar dados de estação total
2. **Processamento**: Calcular coordenadas e ajustes
3. **Desenho Técnico**: Criar plantas em DXF
4. **Relatório Final**: PDF com memorial descritivo

### GIS Geoprocessamento
1. **Dados Espaciais**: Importar shapefiles
2. **Transformação**: Converter sistemas de coordenadas
3. **Análise**: Sobrepor camadas temáticas
4. **Exportação**: Gerar KML para Google Earth

### Cadastro Territorial
1. **Dados de Campo**: Medir limites e vértices
2. **Banco de Dados**: Organizar informações cadastrais
3. **Relatórios**: Gerar documentos legais
4. **Exportação**: Múltiplos formatos para instituições

---

## 🔧 Configuração Avançada

### Variáveis de Ambiente
```bash
# Porta do servidor (padrão: 3000)
METRICA_PORT=3001

# Ambiente (development/production)
NODE_ENV=production
```

### Personalização

#### Tipos de Pontos
```sql
INSERT INTO point_types (code, description, symbol, layer, color) 
VALUES ('PV1', 'Vértice', 'vertex', 'Vértices', '#FF0000');
```

#### Sistemas de Coordenadas
```sql
INSERT INTO coordinate_systems (name, description, epsg_code, parameters)
VALUES ('Local', 'Sistema local', 0, '{"projection": "local"}');
```

---

## 🐞 Solução de Problemas

### Erros Comuns

1. **Porta em uso**
   ```bash
   # Usar outra porta
   node start-metrica-topo.js web 3001
   ```

2. **Módulos não encontrados**
   ```bash
   # Reinstalar dependências
   npm install
   ```

3. **Arquivo muito grande**
   ```bash
   # Aumentar limite de memória
   node --max-old-space-size=4096 start-metrica-topo.js web
   ```

4. **Permissões negadas**
   - Executar como administrador (Windows)
   - Verificar permissões das pastas

### Logs de Debug
```bash
# Habilitar logs detalhados
DEBUG=* node start-metrica-topo.js web
```

---

## 📈 Desempenho e Limitações

### Capacidades
- **Pontos por projeto**: Ilimitado
- **Tamanho de arquivos**: Até 100MB
- **Projetos simultâneos**: Ilimitado
- **Usuários concorrentes**: Limitado pelo servidor

### Limitações Conhecidas
- **DWG**: Análise limitada (formato proprietário)
- **Transformações de coordenadas**: Simplificadas
- **Visualização 3D**: Não implementada
- **Colaboração em tempo real**: Não disponível

---

## 🔄 Atualizações e Manutenção

### Versão 2.0.0
- ✅ Interface web completa
- ✅ Suporte a múltiplos formatos
- ✅ Sistema de projetos
- ✅ Relatórios avançados
- ✅ Exportação em lote

### Roadmap Futuro
- [ ] Visualização 3D de arquivos CAD
- [ ] Integração com serviços de mapas online
- [ ] Sistema de usuários e permissões
- [ ] API REST completa
- [ ] Aplicação mobile

---

## 📞 Suporte

### Documentação
- `README-FERRAMENTAS.md`: Ferramentas instaladas
- `WEBTOPO-TOOLS-README.md`: Documentação técnica
- Comentários nos arquivos fonte

### Comandos Úteis
```bash
# Verificar dependências
npm list

# Limpar cache
npm cache clean --force

# Atualizar dependências
npm update

# Verificar banco de dados
sqlite3 metrica_topo.db ".tables"
```

---

## 📜 Licença

Este sistema foi desenvolvido como sucessor do Métrica TOPO original, mantendo compatibilidade com seus formatos de dados e expandindo suas funcionalidades para a web.

**Status**: ✅ Completo e Funcional  
**Versão**: 2.0.0  
**Última Atualização**: 7 de Maio de 2026

---

**Inicie o sistema com:**
```bash
node start-metrica-topo.js web
```

**Acesse em:** http://localhost:3000
