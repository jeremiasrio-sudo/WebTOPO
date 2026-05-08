# 🔧 WebTOPO Analysis Tools - Documentação Completa

## 📋 Visão Geral

Este projeto contém um conjunto completo de ferramentas para análise e manipulação dos arquivos do projeto WebTOPO, incluindo frontend React, aplicação desktop Métrica TOPO e diversos formatos de dados.

### 🎯 Objetivo Principal

Facilitar a leitura, análise, visualização e exportação de dados em múltiplos formatos encontrados no projeto WebTOPO, fornecendo tanto interfaces de linha de comando quanto uma interface web amigável.

---

## 📁 Estrutura do Projeto

```
WebTOPO/
├── frontend/                    # Aplicação React + Vite
├── Métrica TOPO/               # Aplicação desktop Windows
├── file-analyzer.js            # Analisador de arquivos genéricos
├── database-analyzer.js         # Analisador de bancos de dados
├── cad-viewer.js              # Visualizador de arquivos CAD
├── data-exporter.js           # Exportador de dados
├── log-analyzer.js            # Analisador de logs e relatórios
├── webtopo-analyzer.js       # Analisador especializado WebTOPO
├── webtopo-orchestrator.js   # Orquestrador principal
├── web-interface.js           # Interface web completa
└── exports/                  # Diretório de exportações
```

---

## 🛠️ Ferramentas Disponíveis

### 1. 📄 File Analyzer (`file-analyzer.js`)

**Função:** Análise de diversos formatos de arquivos

**Formatos Suportados:**
- Excel (.xlsx, .xls)
- Imagens (.png, .jpg, .jpeg, .svg)
- Texto e configuração (.txt, .ini, .dat)
- JSON (.json)
- CAD (.dxf)

**Uso:**
```bash
node file-analyzer.js <caminho_arquivo>
```

**Exemplo:**
```bash
node file-analyzer.js "frontend/src/App.jsx"
node file-analyzer.js "Métrica TOPO/BkColor.ini"
```

---

### 2. 💾 Database Analyzer (`database-analyzer.js`)

**Função:** Análise de bancos de dados e planilhas

**Formatos Suportados:**
- Microsoft Access (.mdb, .accdb)
- SQLite (.db, .sqlite, .sqlite3)
- Excel (.xlsx, .xls)

**Recursos:**
- Extração de estrutura de tabelas
- Análise de metadados
- Amostragem de dados
- Exportação para múltiplos formatos

**Uso:**
```bash
node database-analyzer.js <arquivo_banco> [analyze|export-json|export-csv|report]
```

**Exemplo:**
```bash
node database-analyzer.js "Métrica TOPO/Cadastro.mdb" analyze
node database-analyzer.js "Métrica TOPO/BASE.XLS" export-json
```

---

### 3. 📐 CAD Viewer (`cad-viewer.js`)

**Função:** Visualização e análise de arquivos CAD

**Formatos Suportados:**
- DXF (AutoCAD Drawing Exchange Format)
- DWG (AutoCAD Drawing - análise limitada)
- SVG (Scalable Vector Graphics)

**Recursos:**
- Análise de entidades geométricas
- Extração de layers e blocos
- Cálculo de estatísticas
- Detecção de complexidade

**Uso:**
```bash
node cad-viewer.js <arquivo_cad> [analyze|export|report]
```

**Exemplo:**
```bash
node cad-viewer.js "Métrica TOPO/desenhos/planta.dxf" analyze
```

---

### 4. 📤 Data Exporter (`data-exporter.js`)

**Função:** Exportação de dados para múltiplos formatos

**Formatos de Exportação:**
- JSON
- CSV
- Excel (XLSX)
- XML
- PDF
- TXT

**Recursos:**
- Exportação em lote
- Metadados automáticos
- Opções de formatação
- Interface de linha de comando

**Uso:**
```bash
node data-exporter.js [test|list|clean]
```

**Exemplo:**
```bash
node data-exporter.js test                    # Testa com dados amostra
node data-exporter.js list                    # Lista arquivos exportados
node data-exporter.js clean 30                # Remove arquivos antigos (30 dias)
```

---

### 5. 📋 Log Analyzer (`log-analyzer.js`)

**Função:** Análise de arquivos de log e relatórios

**Formatos Suportados:**
- Arquivos de log (.log, .out, .err, .trace)
- Arquivos de texto (.txt)

**Recursos:**
- Detecção de padrões (erros, avisos, IPs)
- Análise temporal
- Geração de estatísticas
- Recomendações automáticas

**Uso:**
```bash
node log-analyzer.js <arquivo_log> [analyze|report|export]
```

**Exemplo:**
```bash
node log-analyzer.js "Métrica TOPO/Comandos.txt" analyze
node log-analyzer.js "logs/application.log" report
```

---

### 6. 🔍 WebTOPO Analyzer (`webtopo-analyzer.js`)

**Função:** Análise especializada do projeto WebTOPO

**Recursos:**
- Análise completa do frontend React
- Inventário da aplicação desktop
- Detecção de capacidades (CAD, GIS, Database)
- Geração de relatórios consolidados

**Uso:**
```bash
node webtopo-analyzer.js
```

---

### 7. 🎯 WebTOPO Orchestrator (`webtopo-orchestrator.js`)

**Função:** Orquestrador principal que integra todas as ferramentas

**Modos de Operação:**
- **quick:** Análise rápida do projeto
- **full:** Análise completa e detalhada
- **web:** Inicia interface web

**Uso:**
```bash
node webtopo-orchestrator.js [full|quick|web] [porta]
```

**Exemplo:**
```bash
node webtopo-orchestrator.js quick           # Análise rápida
node webtopo-orchestrator.js full            # Análise completa
node webtopo-orchestrator.js web 3001        # Interface web na porta 3001
```

---

### 8. 🌐 Web Interface (`web-interface.js`)

**Função:** Interface web completa para todas as ferramentas

**Recursos:**
- Dashboard interativo
- Upload de arquivos para análise
- Visualização de resultados
- Exportação de dados
- Status do sistema em tempo real

**Acesso:**
- Dashboard: http://localhost:3001/
- File Analyzer: http://localhost:3001/analyzer
- Database: http://localhost:3001/database
- CAD Viewer: http://localhost:3001/cad
- Data Exporter: http://localhost:3001/export

**Uso:**
```bash
node web-interface.js [porta]
```

---

## 🚀 Guia de Instalação

### Pré-requisitos

- Node.js 18.0 ou superior
- npm (Node Package Manager)

### Instalação das Dependências

```bash
# No diretório principal do projeto
npm install

# No diretório frontend (se necessário)
cd frontend
npm install
```

### Dependências Principais

- **xlsx:** Manipulação de arquivos Excel
- **better-sqlite3:** Banco de dados SQLite
- **sharp:** Processamento de imagens
- **dxf-parser:** Análise de arquivos DXF
- **express:** Servidor web
- **pdf-lib:** Geração de PDFs
- **multer:** Upload de arquivos
- **xml2js:** Processamento de XML
- **csv-writer:** Geração de CSV

---

## 📊 Exemplos de Uso

### Análise Rápida do Projeto

```bash
node webtopo-orchestrator.js quick
```

**Saída esperada:**
```json
{
  "timestamp": "2026-05-07T13:35:51.574Z",
  "project": {
    "capabilities": {
      "cad": true,
      "gis": true,
      "database": true,
      "imaging": true
    }
  },
  "fileCounts": {
    "total": 1491,
    "categories": {
      "executables": 6,
      "libraries": 67,
      "databases": 5,
      "cad": 20,
      "config": 47,
      "images": 3
    }
  },
  "summary": {
    "totalFiles": 1491,
    "mainCategories": 6,
    "estimatedComplexity": "Very Complex"
  }
}
```

### Análise Completa com Exportação

```bash
node webtopo-orchestrator.js full
```

Este comando irá:
1. Analisar todos os arquivos do projeto
2. Gerar relatórios detalhados
3. Exportar resultados em múltiplos formatos
4. Criar recomendações

### Interface Web

```bash
node webtopo-orchestrator.js web 3001
```

Acesse http://localhost:3001 para usar a interface web.

---

## 📈 Capacidades Detectadas no Projeto

### ✅ CAD (Computer-Aided Design)
- **Bibliotecas:** LiteCAD.dll (3.5 MB), Plugin_dwg.dll (10.9 MB)
- **Formatos:** DXF, DWG (limitado), SVG
- **Funcionalidades:** Análise de entidades, layers, blocos

### ✅ GIS (Geographic Information System)
- **Bibliotecas:** Garmin.dll para integração GPS
- **Dados:** Coordenadas, sistemas de referência
- **Funcionalidades:** Processamento de dados geoespaciais

### ✅ Database
- **Formatos:** MDB, XLS, SQLite
- **Bancos:** 5 bancos de dados identificados
- **Funcionalidades:** Análise de estrutura, extração de dados

### ✅ Imaging
- **Bibliotecas:** FreeImage.dll (5.7 MB)
- **Formatos:** PNG, JPG, SVG, TIFF
- **Funcionalidades:** Processamento e análise de imagens

---

## 🎯 Fluxos de Trabalho Recomendados

### 1. Análise Exploratória

```bash
# 1. Análise rápida para entender o projeto
node webtopo-orchestrator.js quick

# 2. Iniciar interface web para exploração interativa
node webtopo-orchestrator.js web

# 3. Acessar http://localhost:3001 para análises detalhadas
```

### 2. Análise Específica

```bash
# Análise de banco de dados específico
node database-analyzer.js "Métrica TOPO/Cadastro.mdb" report

# Análise de arquivo CAD
node cad-viewer.js "desenhos/planta.dxf" analyze

# Análise de logs
node log-analyzer.js "logs/application.log" report
```

### 3. Exportação e Relatórios

```bash
# Análise completa com exportação automática
node webtopo-orchestrator.js full

# Exportação manual de dados
node data-exporter.js test

# Limpeza de arquivos antigos
node data-exporter.js clean 30
```

---

## 🔧 Configuração e Personalização

### Variáveis de Ambiente

```bash
# Diretório do projeto (padrão: c:\Users\Jeremias\Documents\WebTOPO)
WEBTOPO_ROOT=/caminho/para/webtopo

# Porta da interface web (padrão: 3001)
WEBTOPO_PORT=3001

# Diretório de exportações (padrão: ./exports)
WEBTOPO_EXPORTS_DIR=./exports
```

### Personalização de Análises

Cada analisador pode ser personalizado através de opções:

```javascript
// Exemplo: personalizar exportador
const exporter = new DataExporter();
await exporter.exportData(data, 'json', 'custom_name', {
    metadata: {
        author: 'Seu Nome',
        version: '1.0.0'
    }
});
```

---

## 🐞 Solução de Problemas

### Problemas Comuns

1. **Módulos não encontrados**
   ```bash
   npm install
   ```

2. **Erro de permissão em arquivos**
   - Executar como administrador
   - Verificar permissões das pastas

3. **Arquivos muito grandes**
   - Aumentar limite de memória: `node --max-old-space-size=4096`
   - Usar análise em lotes

4. **Interface web não inicia**
   - Verificar se a porta está em uso
   - Tentar outra porta: `node web-interface.js 3002`

### Logs de Debug

```bash
# Habilitar logs detalhados
DEBUG=* node webtopo-orchestrator.js full
```

---

## 📝 Referência de API

### File Analyzer

```javascript
const analyzer = new FileAnalyzer();
const result = await analyzer.analyzeFile(filePath);
```

### Database Analyzer

```javascript
const dbAnalyzer = new DatabaseAnalyzer();
const result = await dbAnalyzer.analyzeDatabase(dbPath);
```

### CAD Viewer

```javascript
const cadViewer = new CADViewer();
const result = await cadViewer.analyzeCADFile(cadPath);
```

### Data Exporter

```javascript
const exporter = new DataExporter();
const result = await exporter.exportData(data, 'json', filename);
```

---

## 🔄 Atualizações e Manutenção

### Versão Atual: 1.0.0

### Changelog

- **v1.0.0:** Versão inicial com todas as ferramentas básicas
- Implementação de análise de arquivos múltiplos
- Interface web completa
- Sistema de exportação

### Roadmap Futuro

- [ ] Suporte a mais formatos CAD
- [ ] Integração com bancos de dados na nuvem
- [ ] Visualização 3D de arquivos CAD
- [ ] Sistema de agendamento de análises
- [ ] API REST completa

---

## 📞 Suporte e Contato

### Documentação Adicional

- `README-FERRAMENTAS.md`: Guia de ferramentas instaladas
- `package.json`: Dependências e scripts
- Comentários nos arquivos fonte

### Comandos Úteis

```bash
# Verificar dependências
npm list

# Limpar cache
npm cache clean --force

# Atualizar dependências
npm update

# Executar testes
npm test
```

---

## 📜 Licença

Este projeto foi desenvolvido para análise do projeto WebTOPO e está disponível para uso interno.

---

**Status do Projeto:** ✅ Completo e Funcional

**Última Atualização:** 7 de Maio de 2026

**Versão:** 1.0.0
