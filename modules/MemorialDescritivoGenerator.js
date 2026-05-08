/**
 * MemorialDescritivoGenerator v2
 * Gera memoriais descritivos profissionais nos padrões INCRA/SIGEF
 * 
 * Templates: INCRA 3ª Edição, Tabular, Geográfico, UTM
 */

class MemorialDescritivoGenerator {

    constructor() {
        this.tiposDivisa = [
            'Cerca de arame liso', 'Cerca de arame farpado', 'Muro de alvenaria',
            'Rio', 'Córrego', 'Estrada municipal', 'Estrada vicinal', 'Rodovia',
            'Linha seca', 'Vala', 'Cerca de madeira', 'Limite natural'
        ];
    }

    toGMS(dd) {
        const neg = dd < 0;
        dd = Math.abs(dd);
        const g = Math.floor(dd);
        const mFull = (dd - g) * 60;
        const m = Math.floor(mFull);
        const s = ((mFull - m) * 60);
        return `${neg ? '-' : ''}${g}°${String(m).padStart(2,'0')}'${s.toFixed(2)}"`;
    }

    normalizeAz(az) { az = az % 360; return az < 0 ? az + 360 : az; }

    calcAzimute(p1, p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        let az = Math.atan2(dx, dy) * 180 / Math.PI;
        return this.normalizeAz(az);
    }

    calcDistancia(p1, p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    azToGMS(az) {
        const g = Math.floor(az);
        const mFull = (az - g) * 60;
        const m = Math.floor(mFull);
        const s = ((mFull - m) * 60);
        return `${g}°${String(m).padStart(2,'0')}'${s.toFixed(2)}"`;
    }

    /**
     * Gera memorial descritivo completo
     * @param {Object} config
     * @param {string} config.template 'incra_3ed' | 'tabular' | 'descritivo' | 'utm'
     * @param {Object} config.imovel { nome, matricula, comarca, municipio, uf, cartorio }
     * @param {Object} config.proprietario { nome, cpf, rg }
     * @param {Object} config.responsavel { nome, crea, art, empresa }
     * @param {Array} config.vertices Array de { nome, x, y, tipo?, confrontante?, tipoDivisa? }
     * @param {Object} config.opcoes { datum?, fuso?, data? }
     */
    gerar(config) {
        const { template = 'descritivo', imovel, proprietario, vertices, responsavel, opcoes = {} } = config;

        if (!vertices || vertices.length < 3) {
            return { erro: 'Mínimo 3 vértices necessários' };
        }

        // Calcula área e perímetro
        const geometria = this._calcularGeometria(vertices);

        const dados = { imovel, proprietario, responsavel, vertices, geometria, opcoes,
            datum: opcoes.datum || 'SIRGAS 2000', fuso: opcoes.fuso || '22S',
            data: opcoes.data || new Date().toLocaleDateString('pt-BR') };

        switch (template) {
            case 'incra_3ed': return this._gerarINCRA3ed(dados);
            case 'tabular': return this._gerarTabular(dados);
            case 'utm': return this._gerarUTM(dados);
            default: return this._gerarDescritivo(dados);
        }
    }

    _calcularGeometria(vertices) {
        let area = 0, perimetro = 0;
        const n = vertices.length;
        const lados = [];

        for (let i = 0; i < n; i++) {
            const curr = vertices[i];
            const next = vertices[(i + 1) % n];
            area += curr.x * next.y - next.x * curr.y;
            const dist = this.calcDistancia(curr, next);
            const az = this.calcAzimute(curr, next);
            perimetro += dist;
            lados.push({
                de: curr.nome, para: next.nome,
                azimute: az, azimuteStr: this.azToGMS(az),
                distancia: parseFloat(dist.toFixed(3)),
                confrontante: next.confrontante || 'Não informado',
                tipoDivisa: next.tipoDivisa || 'Linha seca'
            });
        }

        area = Math.abs(area) / 2;
        return {
            area, areaHa: area / 10000,
            areaStr: area > 10000 ? `${(area/10000).toFixed(4)} ha` : `${area.toFixed(2)} m²`,
            perimetro: parseFloat(perimetro.toFixed(3)),
            lados, numVertices: n
        };
    }

    _gerarDescritivo(d) {
        const { imovel: im, proprietario: pr, geometria: g, vertices: v, datum, fuso, data, responsavel: rt } = d;
        const lines = [];
        
        lines.push('MEMORIAL DESCRITIVO');
        lines.push('═'.repeat(60));
        lines.push('');
        lines.push(`IMÓVEL: ${im?.nome || 'Não informado'}`);
        lines.push(`MATRÍCULA: ${im?.matricula || 'Não informada'}`);
        lines.push(`PROPRIETÁRIO: ${pr?.nome || 'Não informado'} - CPF: ${pr?.cpf || 'Não informado'}`);
        lines.push(`MUNICÍPIO/UF: ${im?.municipio || ''}/${im?.uf || ''}`);
        lines.push(`COMARCA: ${im?.comarca || 'Não informada'}`);
        lines.push(`CARTÓRIO: ${im?.cartorio || 'Não informado'}`);
        lines.push(`DATUM: ${datum} | FUSO UTM: ${fuso}`);
        lines.push('');
        lines.push(`ÁREA TOTAL: ${g.areaStr}`);
        lines.push(`PERÍMETRO: ${g.perimetro.toFixed(2)} m`);
        lines.push('');
        lines.push('DESCRIÇÃO DO PERÍMETRO');
        lines.push('─'.repeat(60));
        lines.push('');
        
        lines.push(`Inicia-se a descrição deste perímetro no vértice ${v[0].nome}, de coordenadas N ${v[0].y.toFixed(4)} m e E ${v[0].x.toFixed(4)} m;`);
        
        for (let i = 0; i < g.lados.length; i++) {
            const lado = g.lados[i];
            const nextV = v[(i + 1) % v.length];
            const confrontante = lado.confrontante;
            const tipoDivisa = lado.tipoDivisa;
            
            lines.push(`deste, segue com azimute de ${lado.azimuteStr}, por uma distância de ${lado.distancia.toFixed(2)} m, confrontando com ${confrontante} (${tipoDivisa}), até o vértice ${lado.para}, de coordenadas N ${nextV.y.toFixed(4)} m e E ${nextV.x.toFixed(4)} m;`);
        }
        
        lines.push('');
        lines.push('encerrando assim a descrição do perímetro desta propriedade.');
        lines.push('');
        lines.push('─'.repeat(60));
        if (rt) {
            lines.push(`RESPONSÁVEL TÉCNICO: ${rt.nome || ''}`);
            lines.push(`CREA/CAU: ${rt.crea || ''} | ART/RRT: ${rt.art || ''}`);
        }
        lines.push(`DATA: ${data}`);
        lines.push('');
        lines.push('___________________________________');
        lines.push(pr?.nome || 'Proprietário');
        lines.push(`CPF: ${pr?.cpf || ''}`);
        lines.push('');
        lines.push('___________________________________');
        lines.push(rt?.nome || 'Responsável Técnico');
        lines.push(`CREA: ${rt?.crea || ''}`);

        return {
            template: 'descritivo',
            texto: lines.join('\n'),
            geometria: g,
            dados: d
        };
    }

    _gerarTabular(d) {
        const { imovel: im, proprietario: pr, geometria: g, vertices: v, datum, fuso, data } = d;
        const lines = [];

        lines.push('MEMORIAL DESCRITIVO TABULAR');
        lines.push('═'.repeat(80));
        lines.push(`IMÓVEL: ${im?.nome || ''} | PROPRIETÁRIO: ${pr?.nome || ''}`);
        lines.push(`MUNICÍPIO/UF: ${im?.municipio || ''}/${im?.uf || ''} | DATUM: ${datum} | FUSO: ${fuso}`);
        lines.push(`ÁREA: ${g.areaStr} | PERÍMETRO: ${g.perimetro.toFixed(2)} m`);
        lines.push('');
        
        // Header
        const h = `${'Vértice'.padEnd(10)} ${'E (m)'.padStart(14)} ${'N (m)'.padStart(14)} ${'Azimute'.padStart(14)} ${'Dist (m)'.padStart(10)} ${'Confrontante'.padEnd(20)}`;
        lines.push(h);
        lines.push('─'.repeat(h.length));

        for (let i = 0; i < v.length; i++) {
            const vert = v[i];
            const lado = g.lados[i];
            lines.push(
                `${(vert.nome||'').padEnd(10)} ${vert.x.toFixed(4).padStart(14)} ${vert.y.toFixed(4).padStart(14)} ${lado.azimuteStr.padStart(14)} ${lado.distancia.toFixed(3).padStart(10)} ${(lado.confrontante||'').padEnd(20)}`
            );
        }
        lines.push('─'.repeat(h.length));
        lines.push(`DATA: ${data}`);

        return { template: 'tabular', texto: lines.join('\n'), geometria: g, dados: d };
    }

    _gerarINCRA3ed(d) {
        const { imovel: im, proprietario: pr, geometria: g, vertices: v, datum, fuso, data, responsavel: rt } = d;
        const lines = [];

        lines.push('╔══════════════════════════════════════════════════════════════╗');
        lines.push('║     MEMORIAL DESCRITIVO - NTGIR 3ª EDIÇÃO (INCRA/SIGEF)     ║');
        lines.push('╚══════════════════════════════════════════════════════════════╝');
        lines.push('');
        lines.push('1. IDENTIFICAÇÃO DO IMÓVEL');
        lines.push(`   Denominação: ${im?.nome || ''}`);
        lines.push(`   Código SNCR: _______________`);
        lines.push(`   Matrícula: ${im?.matricula || ''}`);
        lines.push(`   Cartório: ${im?.cartorio || ''}`);
        lines.push(`   Município/UF: ${im?.municipio || ''}/${im?.uf || ''}`);
        lines.push(`   Comarca: ${im?.comarca || ''}`);
        lines.push('');
        lines.push('2. PROPRIETÁRIO/REQUERENTE');
        lines.push(`   Nome: ${pr?.nome || ''}`);
        lines.push(`   CPF: ${pr?.cpf || ''}`);
        lines.push(`   RG: ${pr?.rg || ''}`);
        lines.push('');
        lines.push('3. RESPONSÁVEL TÉCNICO');
        lines.push(`   Nome: ${rt?.nome || ''}`);
        lines.push(`   CREA/CAU: ${rt?.crea || ''}`);
        lines.push(`   ART/RRT: ${rt?.art || ''}`);
        lines.push('');
        lines.push('4. INFORMAÇÕES TÉCNICAS');
        lines.push(`   Datum: ${datum}`);
        lines.push(`   Meridiano Central / Fuso: MC ${fuso.replace('S','').replace('N','')} / ${fuso}`);
        lines.push(`   Área Total: ${g.areaStr}`);
        lines.push(`   Perímetro: ${g.perimetro.toFixed(2)} m`);
        lines.push(`   Nº de Vértices: ${g.numVertices}`);
        lines.push('');
        lines.push('5. DESCRIÇÃO DO PERÍMETRO');
        lines.push('─'.repeat(64));
        lines.push('');

        lines.push(`Inicia-se a descrição deste perímetro no vértice ${v[0].nome},`);
        lines.push(`de coordenadas N ${v[0].y.toFixed(4)} m e E ${v[0].x.toFixed(4)} m,`);
        lines.push(`situado no limite da propriedade;`);

        for (let i = 0; i < g.lados.length; i++) {
            const lado = g.lados[i];
            const nextV = v[(i + 1) % v.length];
            lines.push(`deste, segue confrontando com ${lado.confrontante},`);
            lines.push(`com azimute de ${lado.azimuteStr} e distância de ${lado.distancia.toFixed(2)} m,`);
            lines.push(`até o vértice ${lado.para}, de coordenadas N ${nextV.y.toFixed(4)} m e E ${nextV.x.toFixed(4)} m;`);
        }

        lines.push('');
        lines.push('6. QUADRO DE COORDENADAS DOS VÉRTICES');
        lines.push('');
        const hdr = `${'Vértice'.padEnd(8)} ${'Tipo'.padEnd(4)} ${'E (m)'.padStart(14)} ${'N (m)'.padStart(14)} ${'Az→Próx'.padStart(14)} ${'Dist(m)'.padStart(10)}`;
        lines.push(hdr);
        lines.push('─'.repeat(hdr.length));
        for (let i = 0; i < v.length; i++) {
            const tipo = v[i].tipo || 'M';
            const lado = g.lados[i];
            lines.push(`${(v[i].nome||'').padEnd(8)} ${tipo.padEnd(4)} ${v[i].x.toFixed(4).padStart(14)} ${v[i].y.toFixed(4).padStart(14)} ${lado.azimuteStr.padStart(14)} ${lado.distancia.toFixed(3).padStart(10)}`);
        }
        lines.push('');
        lines.push(`${im?.municipio || ''}, ${data}`);
        lines.push('');
        lines.push('___________________________________     ___________________________________');
        lines.push(`${(pr?.nome || 'Proprietário').padEnd(35)}     ${(rt?.nome || 'Resp. Técnico')}`);
        lines.push(`CPF: ${(pr?.cpf || '').padEnd(30)}     CREA: ${rt?.crea || ''}`);

        return { template: 'incra_3ed', texto: lines.join('\n'), geometria: g, dados: d };
    }

    _gerarUTM(d) {
        const { geometria: g, vertices: v, datum, fuso, data } = d;
        const lines = [];
        lines.push('QUADRO DE COORDENADAS UTM');
        lines.push(`Datum: ${datum} | Fuso: ${fuso} | Data: ${data}`);
        lines.push('');
        const hdr = `${'Vértice'.padEnd(10)} ${'E (m)'.padStart(14)} ${'N (m)'.padStart(14)} ${'σE'.padStart(8)} ${'σN'.padStart(8)} ${'Tipo'.padEnd(4)}`;
        lines.push(hdr);
        lines.push('─'.repeat(hdr.length));
        for (const vert of v) {
            const tipo = vert.tipo || 'M';
            const sigE = vert.sigmaE || '0.050';
            const sigN = vert.sigmaN || '0.050';
            lines.push(`${(vert.nome||'').padEnd(10)} ${vert.x.toFixed(4).padStart(14)} ${vert.y.toFixed(4).padStart(14)} ${String(sigE).padStart(8)} ${String(sigN).padStart(8)} ${tipo.padEnd(4)}`);
        }
        lines.push('');
        lines.push(`Área: ${g.areaStr} | Perímetro: ${g.perimetro.toFixed(2)} m`);
        return { template: 'utm', texto: lines.join('\n'), geometria: g, dados: d };
    }
}

module.exports = MemorialDescritivoGenerator;
