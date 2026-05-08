/**
 * PolygonalCalculator - Motor de Cálculo de Poligonal Topográfica
 * 
 * Suporta:
 * - Poligonal Fechada
 * - Poligonal Aberta (Enquadrada e Não-enquadrada)
 * - Ajustamento Angular (distribuição proporcional)
 * - Ajustamento Linear (Bowditch / Trânsito)
 * - Tolerâncias NBR 13133
 * - Relatório completo de ajustamento
 */

class PolygonalCalculator {

    constructor() {
        // Tolerâncias NBR 13133
        this.tolerances = {
            'classe_I': { angular: 3, linear: 1/20000, description: 'Classe I - Alta Precisão' },
            'classe_II': { angular: 5, linear: 1/10000, description: 'Classe II - Média Precisão' },
            'classe_III': { angular: 10, linear: 1/5000, description: 'Classe III - Baixa Precisão' },
            'rural_sigef': { angular: 15, linear: 1/2000, description: 'Rural/SIGEF' }
        };
    }

    // ========== UTILIDADES ==========

    toRad(deg) { return deg * Math.PI / 180; }
    toDeg(rad) { return rad * 180 / Math.PI; }

    /** Converte graus decimais para GMS */
    toGMS(dd) {
        const neg = dd < 0;
        dd = Math.abs(dd);
        const g = Math.floor(dd);
        const mFull = (dd - g) * 60;
        const m = Math.floor(mFull);
        const s = ((mFull - m) * 60);
        return { graus: neg ? -g : g, minutos: m, segundos: parseFloat(s.toFixed(2)), 
                 str: `${neg ? '-' : ''}${g}° ${String(m).padStart(2,'0')}' ${s.toFixed(2)}"` };
    }

    /** Converte GMS para graus decimais */
    fromGMS(g, m, s) {
        const sign = g < 0 ? -1 : 1;
        return sign * (Math.abs(g) + m / 60 + s / 3600);
    }

    /** Normaliza azimute para 0-360 */
    normalizeAz(az) {
        az = az % 360;
        return az < 0 ? az + 360 : az;
    }

    // ========== CÁLCULO PRINCIPAL ==========

    /**
     * Calcula poligonal completa com ajustamento
     * @param {Object} config Configuração da poligonal
     * @param {string} config.tipo 'fechada' | 'enquadrada' | 'aberta'
     * @param {string} config.metodoAjuste 'bowditch' | 'transito'
     * @param {string} config.classe 'classe_I' | 'classe_II' | 'classe_III' | 'rural_sigef'
     * @param {Object} config.pontoInicial { nome, x, y, z? }
     * @param {Object} config.pontoFinal { nome, x, y, z? } (para enquadrada)
     * @param {number} config.azInicialConhecido Azimute de partida (graus decimais)
     * @param {number} config.azFinalConhecido Azimute de chegada (para enquadrada)
     * @param {Array} config.estacoes Array de { nome, anguloHz, distHorizontal, distInclinada?, anguloZenital?, altInstrumento?, altPrisma? }
     */
    calcular(config) {
        const { tipo = 'fechada', metodoAjuste = 'bowditch', classe = 'classe_II',
                pontoInicial, pontoFinal, azInicialConhecido, azFinalConhecido, estacoes } = config;

        if (!estacoes || estacoes.length < 2) {
            return { erro: 'Mínimo 2 estações necessárias' };
        }
        if (!pontoInicial) {
            return { erro: 'Ponto inicial com coordenadas é obrigatório' };
        }

        const n = estacoes.length;
        const tol = this.tolerances[classe] || this.tolerances['classe_II'];
        const result = {
            tipo, metodoAjuste, classe: tol.description,
            numEstacoes: n,
            pontoInicial, pontoFinal
        };

        // 1. Calcular azimutes provisórios
        const azimutes = this._calcularAzimutes(azInicialConhecido, estacoes);

        // 2. Verificar fechamento angular
        const angular = this._fechamentoAngular(tipo, azimutes, estacoes, azInicialConhecido, azFinalConhecido, n, tol);
        result.angular = angular;

        if (!angular.aprovado) {
            result.erro = `Erro angular (${angular.erroStr}) excede tolerância (${angular.toleranciaStr})`;
            result.azimutes = azimutes;
            return result;
        }

        // 3. Aplicar correção angular
        const azCorrigidos = this._corrigirAngulos(azimutes, angular.correcaoPorEstacao, estacoes, azInicialConhecido);
        result.azimutesCorrigidos = azCorrigidos;

        // 4. Calcular coordenadas parciais (deltas)
        const deltas = this._calcularDeltas(azCorrigidos, estacoes);
        result.deltas = deltas;

        // 5. Verificar fechamento linear
        const linear = this._fechamentoLinear(tipo, deltas, pontoInicial, pontoFinal, tol);
        result.linear = linear;

        // 6. Ajustamento linear
        const ajuste = this._ajustarLinear(metodoAjuste, deltas, linear, estacoes);
        result.deltasAjustados = ajuste;

        // 7. Calcular coordenadas finais
        const coordenadas = this._calcularCoordenadas(pontoInicial, ajuste, estacoes);
        result.coordenadas = coordenadas;

        // 8. Relatório resumo
        result.resumo = {
            comprimentoTotal: deltas.reduce((s, d) => s + d.distancia, 0),
            erroAngular: angular.erroStr,
            erroLinear: linear.erroLinearStr,
            precisao: linear.precisaoStr,
            aprovadoAngular: angular.aprovado,
            aprovadoLinear: linear.aprovado,
            aprovadoGeral: angular.aprovado && linear.aprovado,
            metodoAjuste: metodoAjuste === 'bowditch' ? 'Bowditch (proporcional às distâncias)' : 'Trânsito (proporcional às projeções)',
            classe: tol.description
        };

        return result;
    }

    // ========== ETAPAS INTERNAS ==========

    _calcularAzimutes(azInicial, estacoes) {
        const azimutes = [];
        let azAnterior = azInicial;
        
        for (let i = 0; i < estacoes.length; i++) {
            const angHz = estacoes[i].anguloHz;
            // Az(i) = Az(i-1) + ângulo(i) ± 180
            let az = azAnterior + angHz - 180;
            az = this.normalizeAz(az);
            azimutes.push(az);
            azAnterior = az;
        }
        return azimutes;
    }

    _fechamentoAngular(tipo, azimutes, estacoes, azInicial, azFinal, n, tol) {
        let somaAngulos = estacoes.reduce((s, e) => s + e.anguloHz, 0);
        let somaTeoricoInt, erroAngular;

        if (tipo === 'fechada') {
            // Soma dos ângulos internos = (n - 2) * 180 para polígono de n lados
            // Mas aqui 'n' é o número de estações/vértices.
            somaTeoricoInt = (n - 2) * 180;

            // Alternativamente, se usarmos azimutes, o azimute final deve ser igual ao inicial
            const azFinalCalc = azimutes[azimutes.length - 1];
            erroAngular = azFinalCalc - azInicial;
        } else if (tipo === 'enquadrada') {
            // Az final calculado vs Az final conhecido
            const azFinalCalc = azimutes[azimutes.length - 1];
            erroAngular = azFinalCalc - (azFinal || azInicial);
            // Normalizar erro para -180..+180
            if (erroAngular > 180) erroAngular -= 360;
            if (erroAngular < -180) erroAngular += 360;
            somaTeoricoInt = somaAngulos - erroAngular;
        } else {
            // Aberta: sem verificação angular possível
            erroAngular = 0;
            somaTeoricoInt = somaAngulos;
        }

        // Tolerância: tol.angular * sqrt(n) em segundos
        const toleranciaSeg = tol.angular * Math.sqrt(n);
        const erroSeg = Math.abs(erroAngular) * 3600;
        const aprovado = tipo === 'aberta' || erroSeg <= toleranciaSeg;
        const correcaoPorEstacao = aprovado ? -erroAngular / n : 0;

        return {
            somaAngulos,
            somaTeoricoInt,
            erroAngular: parseFloat(erroAngular.toFixed(6)),
            erroStr: this.toGMS(erroAngular).str,
            erroSegundos: parseFloat(erroSeg.toFixed(2)),
            toleranciaSegundos: parseFloat(toleranciaSeg.toFixed(2)),
            toleranciaStr: this.toGMS(toleranciaSeg / 3600).str,
            aprovado,
            correcaoPorEstacao: parseFloat(correcaoPorEstacao.toFixed(8))
        };
    }

    _corrigirAngulos(azimutes, correcaoPorEst, estacoes, azInicial) {
        const azCorr = [];
        let azAnt = azInicial;
        for (let i = 0; i < estacoes.length; i++) {
            const angCorrigido = estacoes[i].anguloHz + correcaoPorEst * (i + 1);
            let az = azAnt + angCorrigido - 180;
            az = this.normalizeAz(az);
            azCorr.push({
                estacao: estacoes[i].nome,
                anguloOriginal: estacoes[i].anguloHz,
                anguloCorrigido: parseFloat(angCorrigido.toFixed(6)),
                azimute: parseFloat(az.toFixed(6)),
                azimuteStr: this.toGMS(az).str
            });
            azAnt = az;
        }
        return azCorr;
    }

    _calcularDeltas(azCorrigidos, estacoes) {
        return azCorrigidos.map((ac, i) => {
            const dist = estacoes[i].distHorizontal;
            const azRad = this.toRad(ac.azimute);
            const dx = dist * Math.sin(azRad); // Delta E (Leste)
            const dy = dist * Math.cos(azRad); // Delta N (Norte)
            return {
                estacao: ac.estacao,
                azimute: ac.azimute,
                distancia: dist,
                deltaE: parseFloat(dx.toFixed(4)),
                deltaN: parseFloat(dy.toFixed(4))
            };
        });
    }

    _fechamentoLinear(tipo, deltas, pontoIni, pontoFin, tol) {
        const somaDE = deltas.reduce((s, d) => s + d.deltaE, 0);
        const somaDN = deltas.reduce((s, d) => s + d.deltaN, 0);
        const compTotal = deltas.reduce((s, d) => s + d.distancia, 0);

        let erroE, erroN;
        if (tipo === 'fechada') {
            // Deve fechar no ponto inicial → soma = 0
            erroE = somaDE;
            erroN = somaDN;
        } else if (tipo === 'enquadrada' && pontoFin) {
            // Deve chegar ao ponto final conhecido
            const dETotal = pontoFin.x - pontoIni.x;
            const dNTotal = pontoFin.y - pontoIni.y;
            erroE = somaDE - dETotal;
            erroN = somaDN - dNTotal;
        } else {
            erroE = 0;
            erroN = 0;
        }

        const erroLinear = Math.sqrt(erroE * erroE + erroN * erroN);
        const precisao = compTotal > 0 ? compTotal / erroLinear : Infinity;
        const precisaoTol = 1 / tol.linear;
        const aprovado = tipo === 'aberta' || precisao >= precisaoTol;

        return {
            somaDE: parseFloat(somaDE.toFixed(4)),
            somaDN: parseFloat(somaDN.toFixed(4)),
            erroE: parseFloat(erroE.toFixed(4)),
            erroN: parseFloat(erroN.toFixed(4)),
            erroLinear: parseFloat(erroLinear.toFixed(4)),
            erroLinearStr: `${erroLinear.toFixed(4)} m`,
            comprimentoTotal: parseFloat(compTotal.toFixed(4)),
            precisao: parseFloat(precisao.toFixed(0)),
            precisaoStr: `1:${Math.floor(precisao)}`,
            precisaoTol: precisaoTol,
            precisaoTolStr: `1:${precisaoTol}`,
            aprovado
        };
    }

    _ajustarLinear(metodo, deltas, linear, estacoes) {
        const { erroE, erroN, comprimentoTotal } = linear;
        const somaDEAbs = deltas.reduce((s, d) => s + Math.abs(d.deltaE), 0);
        const somaDNAbs = deltas.reduce((s, d) => s + Math.abs(d.deltaN), 0);

        return deltas.map(d => {
            let corrE, corrN;
            if (metodo === 'bowditch') {
                // Proporcionais à distância
                corrE = -erroE * (d.distancia / comprimentoTotal);
                corrN = -erroN * (d.distancia / comprimentoTotal);
            } else {
                // Trânsito: proporcionais às projeções absolutas
                corrE = somaDEAbs > 0 ? -erroE * (Math.abs(d.deltaE) / somaDEAbs) : 0;
                corrN = somaDNAbs > 0 ? -erroN * (Math.abs(d.deltaN) / somaDNAbs) : 0;
            }
            return {
                estacao: d.estacao,
                azimute: d.azimute,
                distancia: d.distancia,
                deltaE: parseFloat((d.deltaE + corrE).toFixed(4)),
                deltaN: parseFloat((d.deltaN + corrN).toFixed(4)),
                correcaoE: parseFloat(corrE.toFixed(4)),
                correcaoN: parseFloat(corrN.toFixed(4))
            };
        });
    }

    _calcularCoordenadas(pontoIni, deltasAjust, estacoes) {
        const coords = [{ nome: pontoIni.nome, x: pontoIni.x, y: pontoIni.y, z: pontoIni.z || 0 }];
        let cx = pontoIni.x;
        let cy = pontoIni.y;

        for (let i = 0; i < deltasAjust.length; i++) {
            cx += deltasAjust[i].deltaE;
            cy += deltasAjust[i].deltaN;
            coords.push({
                nome: estacoes[i].nome,
                x: parseFloat(cx.toFixed(4)),
                y: parseFloat(cy.toFixed(4)),
                z: estacoes[i].z || 0,
                azimuteChegada: deltasAjust[i].azimute,
                azimuteChegadaStr: this.toGMS(deltasAjust[i].azimute).str,
                distancia: deltasAjust[i].distancia
            });
        }
        return coords;
    }

    // ========== GERAÇÃO DE RELATÓRIO TEXTO ==========

    gerarRelatorio(resultado) {
        if (!resultado || resultado.erro) {
            return `ERRO: ${resultado?.erro || 'Resultado inválido'}`;
        }
        const r = resultado;
        const lines = [];
        lines.push('═══════════════════════════════════════════════════════════════');
        lines.push('           RELATÓRIO DE CÁLCULO DE POLIGONAL TOPOGRÁFICA');
        lines.push('═══════════════════════════════════════════════════════════════');
        lines.push(`Tipo: ${r.tipo.toUpperCase()}`);
        lines.push(`Método de Ajuste: ${r.resumo.metodoAjuste}`);
        lines.push(`Classe: ${r.resumo.classe}`);
        lines.push(`Nº Estações: ${r.numEstacoes}`);
        lines.push(`Comprimento Total: ${r.resumo.comprimentoTotal.toFixed(3)} m`);
        lines.push('');
        lines.push('── FECHAMENTO ANGULAR ──────────────────────────────────────');
        lines.push(`Erro Angular: ${r.angular.erroStr} (${r.angular.erroSegundos.toFixed(2)}")`);
        lines.push(`Tolerância: ${r.angular.toleranciaStr} (${r.angular.toleranciaSegundos.toFixed(2)}")`);
        lines.push(`Status: ${r.angular.aprovado ? '✅ APROVADO' : '❌ REPROVADO'}`);
        lines.push('');
        lines.push('── FECHAMENTO LINEAR ───────────────────────────────────────');
        lines.push(`Erro E: ${r.linear.erroE.toFixed(4)} m | Erro N: ${r.linear.erroN.toFixed(4)} m`);
        lines.push(`Erro Linear: ${r.linear.erroLinearStr}`);
        lines.push(`Precisão: ${r.linear.precisaoStr} (tolerância: ${r.linear.precisaoTolStr})`);
        lines.push(`Status: ${r.linear.aprovado ? '✅ APROVADO' : '❌ REPROVADO'}`);
        lines.push('');
        lines.push('── COORDENADAS AJUSTADAS ────────────────────────────────────');
        lines.push(`${'Estação'.padEnd(12)} ${'E (m)'.padStart(14)} ${'N (m)'.padStart(14)}`);
        lines.push('─'.repeat(42));
        for (const c of r.coordenadas) {
            lines.push(`${(c.nome||'').padEnd(12)} ${c.x.toFixed(4).padStart(14)} ${c.y.toFixed(4).padStart(14)}`);
        }
        lines.push('');
        lines.push(`RESULTADO GERAL: ${r.resumo.aprovadoGeral ? '✅ POLIGONAL APROVADA' : '❌ POLIGONAL REPROVADA'}`);
        lines.push('═══════════════════════════════════════════════════════════════');
        return lines.join('\n');
    }
}

module.exports = PolygonalCalculator;
