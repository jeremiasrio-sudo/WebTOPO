const FileAnalyzer = require('./file-analyzer');
const path = require('path');

async function testFiles() {
    const analyzer = new FileAnalyzer();
    
    console.log('🧪 TESTANDO FERRAMENTAS DE ANÁLISE DE ARQUIVOS\n');
    
    // Testar arquivo de configuração INI
    console.log('📄 Testando arquivo INI...');
    try {
        const iniResult = await analyzer.analyzeFile('c:\\Users\\Jeremias\\Documents\\WebTOPO\\Métrica TOPO\\BkColor.ini');
        console.log('✅ INI:', JSON.stringify(iniResult, null, 2));
    } catch (error) {
        console.log('❌ Erro INI:', error.message);
    }
    
    // Testar arquivo de texto
    console.log('\n📄 Testando arquivo TXT...');
    try {
        const txtResult = await analyzer.analyzeFile('c:\\Users\\Jeremias\\Documents\\WebTOPO\\Métrica TOPO\\Google_Maps.txt');
        console.log('✅ TXT:', JSON.stringify(txtResult, null, 2));
    } catch (error) {
        console.log('❌ Erro TXT:', error.message);
    }
    
    // Testar arquivo Excel
    console.log('\n📊 Testando arquivo Excel...');
    try {
        const excelResult = await analyzer.analyzeFile('c:\\Users\\Jeremias\\Documents\\WebTOPO\\Métrica TOPO\\limites.txt');
        console.log('✅ Excel/Text:', JSON.stringify(excelResult, null, 2));
    } catch (error) {
        console.log('❌ Erro Excel:', error.message);
    }
    
    // Testar imagem
    console.log('\n🖼️ Testando arquivo de imagem...');
    try {
        const imgResult = await analyzer.analyzeFile('c:\\Users\\Jeremias\\Documents\\WebTOPO\\frontend\\src\\assets\\hero.png');
        console.log('✅ Imagem:', JSON.stringify(imgResult, null, 2));
    } catch (error) {
        console.log('❌ Erro Imagem:', error.message);
    }
    
    // Procurar arquivos DXF para testar
    console.log('\n🔍 Procurando arquivos DXF...');
    const fs = require('fs');
    const metricaPath = 'c:\\Users\\Jeremias\\Documents\\WebTOPO\\Métrica TOPO';
    
    function findDxfFiles(dir) {
        const files = [];
        try {
            const items = fs.readdirSync(dir);
            for (const item of items) {
                const fullPath = path.join(dir, item);
                const stat = fs.statSync(fullPath);
                if (stat.isDirectory()) {
                    files.push(...findDxfFiles(fullPath));
                } else if (item.toLowerCase().endsWith('.dxf')) {
                    files.push(fullPath);
                }
            }
        } catch (error) {
            // Ignorar erros de permissão
        }
        return files;
    }
    
    const dxfFiles = findDxfFiles(metricaPath);
    if (dxfFiles.length > 0) {
        console.log(`📐 Encontrados ${dxfFiles.length} arquivos DXF. Testando o primeiro...`);
        try {
            const dxfResult = await analyzer.analyzeFile(dxfFiles[0]);
            console.log('✅ DXF:', JSON.stringify(dxfResult, null, 2));
        } catch (error) {
            console.log('❌ Erro DXF:', error.message);
        }
    } else {
        console.log('ℹ️ Nenhum arquivo DXF encontrado para teste');
    }
    
    console.log('\n🎯 Testes concluídos!');
}

testFiles().catch(console.error);
