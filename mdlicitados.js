//===MDLICITADOS.GS - INICIO ===================================================================//
/**
 * MÓDULO GESTÃO DE LICITADOS - BACKEND
 * v3.2 - 28/10/2026: BLOCO 8 — CRUD completo da aba BDLICITAÇÕES (21 colunas),
 *        incluindo cadastro em lote, prorrogação, exclusão por item/ATA,
 *        recálculo de saldo e propagação de BDPROCESSOS.CODLIC.
 * v3.1 - 27/10/2026: cabeçalho alinhado à regra REAL do código (C49). O texto
 *        anterior ainda documentava a regra v2.9 (cancelamento derivado da
 *        coluna SALDO_CANCELADO), que foi REVOGADA pela decisão do proprietário
 *        de 25/10/2026: quem decide CANCELADO/SALDO CANCELADO é o STATUS
 *        EMPENHO (col. 18, COL_PA_STATUSEMP). Ver o bloco C49 em
 *        _pendStatusSaldo (a régua são os 4 exemplos canônicos).
 * v3.0 - Lote A: C07 data local no filtro; C08 status SUCESSO nos logs de
 *        exclusao; C12 lock nas escritas com ID. C47 (v2.9): status SALDO
 *        CANCELADO + trava _statusTravado (CANCELADO/SALDO CANCELADO são
 *        pegajosos) + reparo C42 com descoberta automática.
 * v2.5 - Regra unificada de SALDO CANCELADO + reparos em lote + parser robusto pt-BR
 *
 * REGRA VIGENTE DE PENDÊNCIA/STATUS (C49) — aplicada em TODOS os cálculos:
 *   saldoEfetivo   = clamp(SALDO_CANCELADO, 0, QTD)  (documental; NÃO decide status)
 *   pedidoEfetivo  = QTD - saldoEfetivo
 *   pendencia      = pedidoEfetivo - QTD_RECEBIDA    (zerada se empenho CANCELADO)
 *   status:
 *     empenho CANCELADO e recebida >  0 → SALDO CANCELADO
 *     empenho CANCELADO e recebida == 0 → CANCELADO (cancelamento total)
 *     empenho VALIDO (ou coluna vazia, empenho ainda não existe):
 *       pend == 0 → ENTREGUE   (mesmo com saldo cancelado > 0)
 *       pend >  0 → PENDENTE
 *       pend <  0 → EXCEDENTE  (só por recebimento a mais — C47)
 *
 * ⚠️ A trava pegajosa (_statusTravado) continua valendo: CANCELADO e SALDO
 * CANCELADO nunca são sobrescritos por recálculo/reparo; se um lançamento
 * futuro tornar a pendência negativa numa linha travada, ela mantém o status e
 * o diagnóstico (proc_regras) emite WARN para revisão manual.
 */

// ##############################################################################################
// ############ BLOCO 1: HELPERS GLOBAIS (PARSE / FORMATACAO / REGRA UNIFICADA) - INICIO ########
// ##############################################################################################
/**
 * Converte qualquer valor para string segura.
 */
function _str(v) {
  return v == null ? '' : String(v);
}
/**
 * Formata datas para o padrão brasileiro (dd/MM/yyyy).
 */
function _fmtDataBR(v) {
  if (v === null || v === undefined || v === '') return '';
  if (v instanceof Date) {
    return Utilities.formatDate(v, Session.getScriptTimeZone(), 'dd/MM/yyyy');
  }
  var s = String(v).trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return s;
  var d = new Date(s);
  if (!isNaN(d.getTime())) {
    return Utilities.formatDate(d, Session.getScriptTimeZone(), 'dd/MM/yyyy');
  }
  return s;
}
/**
 * ✅ Parser robusto pt-BR para valores monetários e quantidades decimais.
 * "1.129,50" → 1129.5 | "129,50" → 129.5 | 100 → 100
 */
function _numBR(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'number') return isNaN(v) ? 0 : v;
  var s = String(v).trim();
  if (s === '') return 0;
  s = s.replace(/[^\d.,-]/g, '');
  if (s === '' || s === '-' || s === '.' || s === ',') return 0;
  if (s.indexOf('.') !== -1 && s.indexOf(',') !== -1) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (s.indexOf(',') !== -1) {
    s = s.replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    // ✅ P1-8: "12.731" é MILHAR (12731), não decimal. Quantidades gravadas
    // como texto com ponto milhar eram lidas como 12,731 e geravam saldos
    // errados (ex.: 100.121 − 12,731 = 100.108,269 em vez de 87.390).
    s = s.replace(/\./g, '');
  }
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
/**
 * ✅ Parser seguro p/ quantidades pt-BR (inteiras ou com milhar).
 * "1.100" (texto c/ milhar) → 1100 | "1.129,50" → 1129.5 | 100 (número) → 100
 */
function _parseQtdSeguro(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'number') return isNaN(v) ? 0 : v;
  var s = String(v).trim().replace(/[^\d.,-]/g, '');
  if (s === '' || s === '-' || s === '.' || s === ',') return 0;
  if (s.indexOf(',') !== -1) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  }
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
/**
 * ✅ C49 (25/10/2026) — REGRA UNIFICADA PENDÊNCIA/STATUS com o STATUS DO
 * EMPENHO (coluna 18, COL_PA_STATUSEMP) como fator decisivo de
 * CANCELADO/SALDO CANCELADO. Decisão do proprietário (4 exemplos canônicos):
 *   1) empenho VALIDO, saldo cancelado 20, recebida 80, pend 0  → ENTREGUE
 *   2) empenho CANCELADO, recebida 80, pend zera               → SALDO CANCELADO
 *   3) empenho VALIDO, recebida 100, pend 0                    → ENTREGUE
 *   4) empenho VALIDO, recebida 80, pend 20                    → PENDENTE
 * A v2.9 derivava o cancelamento da coluna SALDO CANCELADO e classificava
 * errado ~499 linhas históricas ENTREGUE (proc_agreg ❌) — corrigido aqui.
 *   saldoEfetivo  = clamp(saldo, 0, qtd)   (documental; não decide status)
 *   pedidoEfetivo = qtd − saldoEfetivo
 *   pend          = pedidoEfetivo − recebida  (zerada se empenho CANCELADO)
 *   STATUS:
 *     empenho CANCELADO E recebida > 0 → SALDO CANCELADO (pendência zera)
 *     empenho CANCELADO E recebida == 0 → CANCELADO (cancelamento total)
 *     demais (VALIDO ou coluna vazia = empenho ainda não existe):
 *       pend == 0 → ENTREGUE   (mesmo com saldo cancelado > 0 — ex. 1)
 *       pend >  0 → PENDENTE
 *       pend <  0 → EXCEDENTE
 * ⚠️ A trava "CANCELADO/SALDO CANCELADO é pegajoso" é aplicada no BLOCO 3 e no
 * diagnóstico via _statusTravado (recalcs/reparo nunca sobrescrevem).
 */
function _statusEmpenhoCancelado(statusEmp) {
  var v = String(statusEmp == null ? '' : statusEmp).trim().toUpperCase();
  if (v.normalize) v = v.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // aceita CANCELADO/CANCELÁDO sem depender de acento
  return v === 'CANCELADO';
}
function _pendStatusSaldo(qtdOrig, recebida, saldoCancelado, statusEmpenho) {
  var qtd = _parseQtdSeguro(qtdOrig);
  var rec = _parseQtdSeguro(recebida);
  var saldo = _parseQtdSeguro(saldoCancelado);
  if (saldo < 0) saldo = 0;
  if (saldo > qtd) saldo = qtd;
  var pedidoEfetivo = qtd - saldo;
  var pend = pedidoEfetivo - rec;
  var status;
  if (_statusEmpenhoCancelado(statusEmpenho)) {
    pend = 0; // empenho cancelado: nada mais a cobrar (o saldo restante morre com o empenho)
    status = (rec > 0) ? 'SALDO CANCELADO' : 'CANCELADO';
  } else {
    status = (pend === 0) ? 'ENTREGUE' : (pend > 0 ? 'PENDENTE' : 'EXCEDENTE');
  }
  return { pend: pend, status: status, pedidoEfetivo: pedidoEfetivo, saldoEfetivo: saldo };
}
/**
 * ✅ C47 — TRAVA PEGAJOSA (regra R9 estendida): CANCELADO e SALDO CANCELADO são
 * finais; recalcs/reparo/diagnóstico nunca os sobrescrevem. Se um lançamento
 * futuro tornar a pendência negativa numa linha travada, ela mantém o status e
 * o diagnóstico (proc_regras) emite WARN para revisão manual.
 */
function _statusTravado(curSt, novoSt) {
  var st = String(curSt == null ? '' : curSt).trim().toUpperCase();
  if (st === 'CANCELADO' || st === 'SALDO CANCELADO') return st;
  return novoSt;
}
// ##############################################################################################
// ############ BLOCO 1: HELPERS GLOBAIS (PARSE / FORMATACAO / REGRA UNIFICADA) - FINAL ########
// ##############################################################################################


// ####################################################################################
// ############ BLOCO 2: RECEBIDOS (BACKEND) - CRUD / LEITURA #########################
// ####################################################################################

/**
 * ✅ C04 — LEITURA PROTEGIDA: exige sessão válida (ou execução no editor pelo
 * proprietário). Sem autorização devolve lista vazia, nunca dados.
 */
function listarRegistrosLicitados(token) {
  try {
    if (!exigirLeitura(token).ok) return [];
    Logger.log('🔍 [listarRegistrosLicitados] Iniciando...');
    var sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    if (!sh) {
      Logger.log('❌ ERRO: Aba "' + ABA_BDCAD_REC + '" não encontrada!');
      return [];
    }

    var d = sh.getDataRange().getValues();
    if (d.length < 2) return [];

    // Cache BDPROCESSOS (codUnico → {consumidor, codLic})
    // ⚡ P1-1 / A1 — LEITURA POR FAIXA (modo conservador): a aba tem 59 colunas
    // e aqui só 3 importam (CODLIC, CODUNICO, CCUSTO). Faixa iniciada na COLUNA 1
    // ⇒ os índices dProc[i][COL_PA_*] seguem válidos (R7, intocados).
    var cacheProc = {};
    try {
      var shProc = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
      if (shProc) {
        var ultimaProc = shProc.getLastRow();
        if (ultimaProc < 2) {
          // aba vazia → nada a carregar
        } else {
          var larguraProc = Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1;
          var dProc = null;
          var offProc = 0;
          if (shProc.getMaxColumns() < larguraProc) {
            // Aba mais estreita que o contrato: leitura completa (fallback).
            dProc = shProc.getDataRange().getValues();
            offProc = 1; // inclui o cabeçalho
          } else {
            dProc = shProc.getRange(2, 1, ultimaProc - 1, larguraProc).getValues();
            offProc = 0; // a faixa já começa na 1ª linha de dados
          }
          for (var i = offProc; i < dProc.length; i++) {
            var codUnico = _str(dProc[i][COL_PA_CODUNICO]).trim().toUpperCase();
            if (codUnico && !cacheProc[codUnico]) {
              cacheProc[codUnico] = {
                consumidor: _str(dProc[i][COL_PA_CCUSTO]),
                codLic: _str(dProc[i][COL_PA_CODLIC]).trim().toUpperCase()
              };
            }
          }
        }
      }
    } catch (eProc) { Logger.log('❌ ERRO ao carregar BDPROCESSOS: ' + eProc.message); }

    // Cache BDLICITAÇÕES (codLic → classificacao)
    // ⚡ P1-1 / A1 — LEITURA POR FAIXA (modo conservador): a aba tem 21 colunas
    // e aqui só 2 importam (CODIGO e CLASSIFICACAO). Faixa iniciada na COLUNA 1
    // ⇒ os índices dLic[i][COL_LIC_*] seguem válidos (R7, intocados).
    var cacheLic = {};
    try {
      var shLic = _ssSigas().getSheetByName(ABA_BDLICITACOES);
      if (shLic) {
        var ultimaLic = shLic.getLastRow();
        if (ultimaLic < 2) {
          // aba vazia → nada a carregar
        } else {
          var larguraLic = COL_LIC_CLASSIFICACAO + 1;
          var dLic = null;
          var offLic = 0;
          if (shLic.getMaxColumns() < larguraLic) {
            // Aba mais estreita que o contrato: leitura completa (fallback).
            dLic = shLic.getDataRange().getValues();
            offLic = 1; // inclui o cabeçalho
          } else {
            dLic = shLic.getRange(2, 1, ultimaLic - 1, larguraLic).getValues();
            offLic = 0; // a faixa já começa na 1ª linha de dados
          }
          for (var i = offLic; i < dLic.length; i++) {
            var codLic = _str(dLic[i][COL_LIC_CODIGO]).trim().toUpperCase();
            if (codLic && !cacheLic[codLic]) {
              cacheLic[codLic] = { classificacao: _str(dLic[i][COL_LIC_CLASSIFICACAO]) };
            }
          }
        }
      }
    } catch (eLic) { Logger.log('❌ ERRO ao carregar BDLICITAÇÕES: ' + eLic.message); }

    var out = [];
    for (var i = 1; i < d.length; i++) {
      if (!d[i][COL_REC_ID] || String(d[i][COL_REC_ID]).trim() === '') continue;

      var codUnico = _str(d[i][COL_REC_CODIGO]).trim().toUpperCase();
      var procInfo = cacheProc[codUnico] || {};
      var licInfo  = procInfo.codLic ? (cacheLic[procInfo.codLic] || {}) : {};

      out.push({
        id: _str(d[i][COL_REC_ID]),
        linhaIndex: i + 1,
        codigo: _str(d[i][COL_REC_CODIGO]),
        of: _str(d[i][COL_REC_OF]),
        fornecedor: _str(d[i][COL_REC_FORNECEDOR]),
        empenho: _str(d[i][COL_REC_EMPENHO]),
        item: _str(d[i][COL_REC_ITEM]),
        fEmb: _str(d[i][COL_REC_FEMB]),
        qtd: _str(d[i][COL_REC_QTD]),
        nf: _str(d[i][COL_REC_NF]),
        valorNf: _str(d[i][COL_REC_VALOR_NF]),
        recebEm: _fmtDataBR(d[i][COL_REC_RECEB_EM]),
        ano: _str(d[i][COL_REC_ANO]),
        pendencia: _str(d[i][COL_REC_PENDENCIA]),
        armazenado: _str(d[i][COL_REC_ARMAZENADO]),
        consumidor: procInfo.consumidor || '',
        classificacao: licInfo.classificacao || ''
      });
    }
    return out;
  } catch (e) {
    Logger.log('❌ ERRO FATAL em listarRegistrosLicitados: ' + e.message);
    return [];
  }
}

function buscarRegistroLicitadoPorId(id, token) {
  try {
    if (!exigirLeitura(token).ok) return null;
    const sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    if (!sh) return null;
    const d = sh.getDataRange().getValues();
    for (let i = 1; i < d.length; i++) {
      if (String(d[i][COL_REC_ID]) === String(id)) {
        return {
          id: d[i][COL_REC_ID] != null ? String(d[i][COL_REC_ID]) : '',
          codigo: d[i][COL_REC_CODIGO] != null ? String(d[i][COL_REC_CODIGO]) : '',
          fornecedor: d[i][COL_REC_FORNECEDOR] != null ? String(d[i][COL_REC_FORNECEDOR]) : '',
          empenho: d[i][COL_REC_EMPENHO] != null ? String(d[i][COL_REC_EMPENHO]) : '',
          of: d[i][COL_REC_OF] != null ? String(d[i][COL_REC_OF]) : '',
          item: d[i][COL_REC_ITEM] != null ? String(d[i][COL_REC_ITEM]) : '',
          fEmb: d[i][COL_REC_FEMB] != null ? String(d[i][COL_REC_FEMB]) : '',
          qtd: d[i][COL_REC_QTD] != null ? String(d[i][COL_REC_QTD]) : '',
          nf: d[i][COL_REC_NF] != null ? String(d[i][COL_REC_NF]) : '',
          valorNf: d[i][COL_REC_VALOR_NF] != null ? String(d[i][COL_REC_VALOR_NF]) : '',
          recebEm: _fmtDataBR(d[i][COL_REC_RECEB_EM]),
          pendencia: d[i][COL_REC_PENDENCIA] != null ? String(d[i][COL_REC_PENDENCIA]) : '',
          ano: d[i][COL_REC_ANO] != null ? String(d[i][COL_REC_ANO]) : '',
          armazenado: d[i][COL_REC_ARMAZENADO] != null ? String(d[i][COL_REC_ARMAZENADO]) : '',
          linhaIndex: i + 1
        };
      }
    }
    return null;
  } catch (e) { return null; }
}

function atualizarRegistroLicitado(dados, token) {
  const sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  const ator = sessao.email;
  try {
    const sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    if (!sh) return { sucesso: false, mensagem: 'Aba não encontrada' };
    const linha = parseInt(dados.linhaIndex);
    if (isNaN(linha) || linha < 2) return { sucesso: false, mensagem: 'Linha inválida' };
    
    const d = sh.getRange(linha, 1, 1, 14).getValues()[0];
    const codAntigo = String(d[COL_REC_CODIGO] || '').trim();
    
    // ✅ CORREÇÃO: Inclusão do campo NF e outros dados relevantes
    const estadoAntes = 'Fornecedor: ' + d[COL_REC_FORNECEDOR] + ' | Item: ' + d[COL_REC_ITEM] + ' | Qtd: ' + d[COL_REC_QTD] + ' | NF: ' + d[COL_REC_NF] + ' | Valor NF: ' + d[COL_REC_VALOR_NF] + ' | Armazenado: ' + (d[COL_REC_ARMAZENADO] || 'NÃO');

    sh.getRange(linha, COL_REC_CODIGO + 1).setValue(dados.codigo || '');
    sh.getRange(linha, COL_REC_FORNECEDOR + 1).setValue(dados.fornecedor || '');
    sh.getRange(linha, COL_REC_EMPENHO + 1).setValue(dados.empenho || '');
    sh.getRange(linha, COL_REC_OF + 1).setValue(dados.of || '');
    sh.getRange(linha, COL_REC_ITEM + 1).setValue(dados.item || '');
    sh.getRange(linha, COL_REC_FEMB + 1).setValue(dados.fEmb || '');
    sh.getRange(linha, COL_REC_QTD + 1).setValue(parseFloat(dados.qtd) || 0);
    sh.getRange(linha, COL_REC_NF + 1).setValue(dados.nf || '');
    sh.getRange(linha, COL_REC_VALOR_NF + 1).setValue(parseFloat(dados.valorNf) || 0);
    sh.getRange(linha, COL_REC_RECEB_EM + 1).setValue(dados.recebEm || '');
    sh.getRange(linha, COL_REC_PENDENCIA + 1).setValue(dados.pendencia || '');
    sh.getRange(linha, COL_REC_ANO + 1).setValue(dados.ano || '');
    sh.getRange(linha, COL_REC_ARMAZENADO + 1).setValue(dados.armazenado || '');

    const alvoDesc = dados.fornecedor + ' - ' + dados.item + ' (ID:' + dados.id + ')';
    
    // ✅ CORREÇÃO: Inclusão do campo NF no estado DEPOIS
    const estadoDepois = 'Fornecedor: ' + dados.fornecedor + ' | Item: ' + dados.item + ' | Qtd: ' + dados.qtd + ' | NF: ' + dados.nf + ' | Valor NF: ' + dados.valorNf + ' | Armazenado: ' + (dados.armazenado || 'NÃO');
    registrarLog('EDICAO_RECEBIDO', ator, 'SISTEMA', 'SUCESSO', estadoAntes, estadoDepois);

    if (codAntigo) recalcularAgregadosCodigoUnico(codAntigo, token);
    var codNovo = String(dados.codigo || '').trim();
    if (codNovo && codNovo !== codAntigo) recalcularAgregadosCodigoUnico(codNovo, token);

    return { sucesso: true, mensagem: 'Registro atualizado com sucesso!' };
  } catch (e) {
    registrarLog('ERRO', ator, 'atualizarRegistroLicitado', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro: ' + e.message };
  }
}

function excluirRegistroLicitado(id, token) {
  const sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  const ator = sessao.email;
  try {
    const sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    if (!sh) return { sucesso: false, mensagem: 'Aba não encontrada' };
    const d = sh.getDataRange().getValues();
    for (let i = 1; i < d.length; i++) {
      if (String(d[i][COL_REC_ID]) === String(id)) {
        const alvo = d[i][COL_REC_FORNECEDOR] + ' - ' + d[i][COL_REC_ITEM] + ' (ID:' + id + ')';
        const codExcl = String(d[i][COL_REC_CODIGO] || '').trim();
        sh.deleteRow(i + 1);
        registrarLog('EXCLUSAO_RECEBIDO', ator, 'SISTEMA', 'SUCESSO', 'Excluído: ' + alvo, '');
        if (codExcl) recalcularAgregadosCodigoUnico(codExcl, token);
        return { sucesso: true, mensagem: 'Registro excluído!' };
      }
    }
    return { sucesso: false, mensagem: 'Registro não encontrado' };
  } catch (e) {
    registrarLog('ERRO', ator, 'excluirRegistroLicitado', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro: ' + e.message };
  }
}

function armazenarItemLicitado(id, token) {
  const sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  const ator = sessao.email;
  try {
    const sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    if (!sh) return { sucesso: false, mensagem: 'Aba não encontrada' };
    const d = sh.getDataRange().getValues();
    for (let i = 1; i < d.length; i++) {
      if (String(d[i][COL_REC_ID]) === String(id)) {
        const alvo = d[i][COL_REC_FORNECEDOR] + ' - ' + d[i][COL_REC_ITEM] + ' (ID:' + id + ')';
        sh.getRange(i + 1, COL_REC_ARMAZENADO + 1).setValue('ARMAZENADO');
        registrarLog('ARMAZENAR_RECEBIDO', ator, 'SISTEMA', 'SUCESSO', 'Armazenado: ' + alvo, '');
        return { sucesso: true, mensagem: 'Item marcado como ARMAZENADO!' };
      }
    }
    return { sucesso: false, mensagem: 'Registro não encontrado' };
  } catch (e) {
    registrarLog('ERRO', ator, 'armazenarItemLicitado', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro: ' + e.message };
  }
}

function obterAnosLicitados(token) {
  try {
    if (!exigirLeitura(token).ok) return [];
    const sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    if (!sh) return [];
    const d = sh.getDataRange().getValues();
    const anos = new Set();
    for (let i = 1; i < d.length; i++) {
      if (d[i][COL_REC_ANO] && String(d[i][COL_REC_ANO]).trim() !== '') {
        anos.add(String(d[i][COL_REC_ANO]).trim());
      }
    }
    return Array.from(anos).sort().reverse();
  } catch (e) { return []; }
}

function _converterDataBRParaDate(dataStr) {
  if (!dataStr) return null;
  const s = String(dataStr).trim();
  if (s.includes('/')) {
    const p = s.split(' ')[0].split('/');
    if (p.length === 3) return new Date(+p[2], +p[1] - 1, +p[0]);
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}
/**
 * C07 - Parse local de data de filtro.
 * new Date('AAAA-MM-DD') e UTC; em America/Sao_Paulo cai no dia anterior.
 * Aceita AAAA-MM-DD (input date) e DD/MM/AAAA (legado), sem UTC.
 */
function _parseDataFiltroLocal(dataStr) {
  if (!dataStr) return null;
  var s = String(dataStr).trim();
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  return _converterDataBRParaDate(s);
}

function filtrarRegistrosLicitados(filtros, token) {
  try {
    if (!exigirLeitura(token).ok) return [];
    const dados = listarRegistrosLicitados(token);
    let resultados = dados;
    if (filtros.of) {
      const b = filtros.of.toUpperCase();
      resultados = resultados.filter(r => (r.of || '').toUpperCase().indexOf(b) !== -1);
    }
    if (filtros.fornecedor) {
      const b = filtros.fornecedor.toUpperCase();
      resultados = resultados.filter(r => (r.fornecedor || '').toUpperCase().indexOf(b) !== -1);
    }
    if (filtros.nf) {
      const b = filtros.nf;
      resultados = resultados.filter(r => (r.nf || '').indexOf(b) !== -1);
    }
    if (filtros.empenho) {
      const b = filtros.empenho.toUpperCase();
      resultados = resultados.filter(r => (r.empenho || '').toUpperCase().indexOf(b) !== -1);
    }
    if (filtros.item) {
      const b = filtros.item.toUpperCase();
      resultados = resultados.filter(r => (r.item || '').toUpperCase().indexOf(b) !== -1);
    }
    if (filtros.ano) {
      resultados = resultados.filter(r => String(r.ano).trim() === filtros.ano);
    }
    if (filtros.dataInicio) {
      const di = _parseDataFiltroLocal(filtros.dataInicio);
      if (di) {
        di.setHours(0, 0, 0, 0);
        resultados = resultados.filter(r => {
          const d = _converterDataBRParaDate(r.recebEm);
          return d && d >= di;
        });
      }
    }
    if (filtros.dataFim) {
      const df = _parseDataFiltroLocal(filtros.dataFim);
      if (df) {
        df.setHours(23, 59, 59, 999);
        resultados = resultados.filter(r => {
          const d = _converterDataBRParaDate(r.recebEm);
          return d && d <= df;
        });
      }
    }
    return resultados;
  } catch (e) {
    Logger.log('Erro em filtrarRegistrosLicitados: ' + e.message);
    return [];
  }
}

// ##############################################################################################
// ############ BLOCO 3: RECALCULAR AGREGADOS E REPAROS (COM SALDO CANCELADO) - INICIO #########
// #############################################################################################
/**
 * ✅ v2.6 — CHAVE DO CÓDIGO ÚNICO: comparação EXATA (somente trim).
 * ⚠️ NUNCA remover zeros à esquerda: o código é estruturado como
 * OF (4 dígitos com zeros) + lote/item + ano. "0009272024" ≠ "009272024".
 */
function _codKey(v) {
  return String(v == null ? '' : v).trim();
}
/**
 * ✅ v2.7: recalcula UM código único (comparação exata) pela soma de BDCAD-REC,
 * respeitando SALDO CANCELADO via _pendStatusSaldo + TRAVA de CANCELADO.
 */
function recalcularAgregadosCodigoUnico(codigo, token) {
  var cod = _codKey(codigo);
  if (!cod) return;
  // ✅ C03 — chamada interna (a partir de uma escrita já autorizada) ou
  // execução no editor pelo proprietário. Chamada externa sem token: negada.
  var g = exigirNivel(token || null, PERMISSAO_COLAB);
  if (!g.ok) { Logger.log('recalcularAgregadosCodigoUnico bloqueado: ' + g.mensagem); return; }
  try {
    var shRec = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    var shProc = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!shRec || !shProc) return;
    var dRec = shRec.getDataRange().getValues();
    var soma = 0;
    for (var i = 1; i < dRec.length; i++) {
      if (_codKey(dRec[i][COL_REC_CODIGO]) === cod) {
        soma += _numBR(dRec[i][COL_REC_QTD]);
      }
    }
    var dProc = shProc.getDataRange().getValues();
    // ⚡ P1-2 — recálculo em lote: antes eram 3 setValue por linha; agora 3 setValues
    // cobrindo todas as linhas do código (valores das linhas não tocadas preservados).
    var linhasAlt = [], mapaAlt = {};
    for (var k = 1; k < dProc.length; k++) {
      if (_codKey(dProc[k][COL_PA_CODUNICO]) === cod) {
        var r = _pendStatusSaldo(dProc[k][COL_PA_QTD], soma, dProc[k][COL_PA_SALDOCANCELADO], dProc[k][COL_PA_STATUSEMP]);
        var curSt = String(dProc[k][COL_PA_STATUSENTREGA] || '').trim().toUpperCase();
        var stFin = _statusTravado(curSt, r.status);   // ✅ C47 trava (CANCELADO/SALDO CANCELADO)
        linhasAlt.push(k + 1);
        mapaAlt[k + 1] = [soma, r.pend, stFin];
      }
    }
    if (linhasAlt.length) {
      var primeiro = linhasAlt[0], ultimo = linhasAlt[linhasAlt.length - 1];
      var COLS = [COL_PA_QTDRECEBIDA, COL_PA_QTDPENDENCIA, COL_PA_STATUSENTREGA];
      for (var ci = 0; ci < COLS.length; ci++) {
        var col = COLS[ci], valores = [];
        for (var rr = primeiro; rr <= ultimo; rr++) {
          var v = mapaAlt[rr];
          valores.push([v ? v[ci] : dProc[rr - 1][col]]);
        }
        shProc.getRange(primeiro, col + 1, valores.length, 1).setValues(valores);
      }
    }
  } catch (e) { Logger.log('recalcularAgregadosCodigoUnico: ' + e.message); }
}
/**
 * ✅ v2.7 — REPARO EM LOTE (passada única, chaves exatas + trava CANCELADO):
 * processa linhas com recebimento em BDCAD-REC OU SALDO CANCELADO > 0;
 * linhas sem recebimento e sem cancelamento são preservadas intactas.
 */
function recalcularAgregadosTodos(token) {
  // ✅ C03 — manutenção destrutiva: exige ADMIN (token) ou editor/proprietário.
  var g = exigirAdminManutencao(token || null);
  if (!g.ok) return { sucesso: false, mensagem: g.mensagem };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) {
    return { sucesso: false, mensagem: 'Já existe um processo em execução. Aguarde e tente novamente.' };
  }
  try {
    var t0 = new Date().getTime();
    var ss = _ssSigas();
    var shRec = ss.getSheetByName(ABA_BDCAD_REC);
    var shProc = ss.getSheetByName(ABA_BDPROCESSOS);
    if (!shRec || !shProc) return { sucesso: false, mensagem: 'Abas não encontradas.' };
    var dRec = shRec.getDataRange().getValues();
    var somas = {};
    for (var i = 1; i < dRec.length; i++) {
      var codRec = _codKey(dRec[i][COL_REC_CODIGO]);
      if (!codRec) continue;
      somas[codRec] = (somas[codRec] || 0) + _numBR(dRec[i][COL_REC_QTD]);
    }
    var dProc = shProc.getDataRange().getValues();
    var out = [];
    var alterados = 0;
    for (var j = 1; j < dProc.length; j++) {
      var row = dProc[j];
      var saldo = _numBR(row[COL_PA_SALDOCANCELADO]);
      var codProc = _codKey(row[COL_PA_CODUNICO]);
      var temRec = (codProc && (codProc in somas));
      if (!temRec && saldo <= 0) {
        out.push([row[COL_PA_QTDRECEBIDA], row[COL_PA_SALDOCANCELADO], row[COL_PA_QTDPENDENCIA], row[COL_PA_STATUSENTREGA]]);
        continue;
      }
      var recebida = temRec ? somas[codProc] : _numBR(row[COL_PA_QTDRECEBIDA]);
      var r = _pendStatusSaldo(row[COL_PA_QTD], recebida, saldo, row[COL_PA_STATUSEMP]);
      var curSt = String(row[COL_PA_STATUSENTREGA] || '').trim().toUpperCase();
      var stFin = _statusTravado(curSt, r.status);   // ✅ C47 trava (CANCELADO/SALDO CANCELADO)
      if (_numBR(row[COL_PA_QTDRECEBIDA]) !== recebida ||
          _numBR(row[COL_PA_QTDPENDENCIA]) !== r.pend ||
          curSt !== stFin) alterados++;
      out.push([recebida, row[COL_PA_SALDOCANCELADO], r.pend, stFin]);
    }
    if (out.length) {
      shProc.getRange(2, COL_PA_QTDRECEBIDA + 1, out.length, 4).setValues(out);
    }
    var msg = '✅ Reparo concluído em ' + ((new Date().getTime() - t0) / 1000).toFixed(1) +
              's | linhas processadas: ' + out.length + ' | linhas alteradas: ' + alterados + '.';
    Logger.log(msg);
    return { sucesso: true, mensagem: msg };
  } catch (e) {
    Logger.log('recalcularAgregadosTodos: ' + e.message);
    return { sucesso: false, mensagem: 'Erro: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}
/**
 * ✅ v2.6: repara VALOR NF = 0 em BDCAD-REC (V. Un. da BDLICITAÇÕES × QTD), chaves exatas.
 */
function repararValoresNfZerados(token) {
  // ✅ C03 — manutenção destrutiva: exige ADMIN (token) ou editor/proprietário.
  var g = exigirAdminManutencao(token || null);
  if (!g.ok) return '❌ ' + g.mensagem;
  try {
    var shRec = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    var shLic = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    var shProc = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!shRec || !shLic || !shProc) return '❌ Abas não encontradas';
    var dLic = shLic.getDataRange().getValues();
    var cacheLic = {};
    for (var i = 1; i < dLic.length; i++) {
      var codLic = String(dLic[i][COL_LIC_CODIGO] || '').trim().toUpperCase();
      if (codLic) cacheLic[codLic] = _numBR(dLic[i][COL_LIC_VALORUNITARIO]);
    }
    var dProc = shProc.getDataRange().getValues();
    var cacheProc = {};
    for (var j = 1; j < dProc.length; j++) {
      var codUnico = _codKey(dProc[j][COL_PA_CODUNICO]);
      var codLicProc = String(dProc[j][COL_PA_CODLIC] || '').trim().toUpperCase();
      if (codUnico) cacheProc[codUnico] = codLicProc;
    }
    var dRec = shRec.getDataRange().getValues();
    var reparados = 0;
    for (var k = 1; k < dRec.length; k++) {
      var valorNf = _numBR(dRec[k][COL_REC_VALOR_NF]);
      if (valorNf === 0) {
        var codUnicoRec = _codKey(dRec[k][COL_REC_CODIGO]);
        var qtdRec = _numBR(dRec[k][COL_REC_QTD]);
        var codLic = cacheProc[codUnicoRec];
        if (codLic && cacheLic[codLic] && qtdRec > 0) {
          var vUn = cacheLic[codLic];
          var novoValor = vUn * qtdRec;
          shRec.getRange(k + 1, COL_REC_VALOR_NF + 1).setValue(novoValor);
          reparados++;
        }
      }
    }
    return '✅ Reparados ' + reparados + ' valores de NF zerados.';
  } catch (e) {
    return '❌ Erro: ' + e.message;
  }
}
/**
 * ✅ 25/11 — Núcleo ÚNICO do recálculo de agregados de BDPROCESSOS.
 * Extraído de reparoGeralBdProcessosV2 para que o reparo e a correção
 * pós-importação usem exatamente a mesma regra (sem duplicar lógica).
 * Não grava nada: devolve as 4 colunas prontas (rec/saldo/pend/status).
 *
 * @param {Array<Array>} dProc valores de BDPROCESSOS (inclui cabeçalho)
 * @param {Object} somas soma de BDCAD-REC por Código Único
 * @param {Object|null} alvo mapa de códigos a reparar (null = todos)
 */
function _reparoAgregadosLinhas(dProc, somas, alvo) {
  var out = [];
  var totalMud = 0;
  var amostra = [];
  var encontrados = {};
  for (var j = 1; j < dProc.length; j++) {
    var row = dProc[j];
    var codProc = _codKey(row[COL_PA_CODUNICO]);
    if (alvo && !alvo[codProc]) {
      out.push([row[COL_PA_QTDRECEBIDA], row[COL_PA_SALDOCANCELADO], row[COL_PA_QTDPENDENCIA], row[COL_PA_STATUSENTREGA]]);
      continue;
    }
    if (alvo) encontrados[codProc] = true;
    var saldo = _parseQtdSeguro(row[COL_PA_SALDOCANCELADO]);
    var temRec = (codProc && (codProc in somas));
    if (!temRec && saldo <= 0) {
      out.push([row[COL_PA_QTDRECEBIDA], row[COL_PA_SALDOCANCELADO], row[COL_PA_QTDPENDENCIA], row[COL_PA_STATUSENTREGA]]);
      continue;
    }
    var recebida = temRec ? somas[codProc] : _parseQtdSeguro(row[COL_PA_QTDRECEBIDA]);
    var r = _pendStatusSaldo(row[COL_PA_QTD], recebida, saldo, row[COL_PA_STATUSEMP]);
    var curRec = _parseQtdSeguro(row[COL_PA_QTDRECEBIDA]);
    var curPend = _parseQtdSeguro(row[COL_PA_QTDPENDENCIA]);
    var curStatus = String(row[COL_PA_STATUSENTREGA] || '').trim();
    var stFin = _statusTravado(curStatus, r.status);   // ✅ C47 trava (CANCELADO/SALDO CANCELADO)
    if (curRec !== recebida || curPend !== r.pend || curStatus !== stFin) {
      totalMud++;
      if (amostra.length < 30) {
        amostra.push('linha ' + (j + 1) + ' | cod "' + codProc + '" | ATUAL: ' + curRec + ' / ' + curPend + ' / ' + curStatus + '  →  NOVO: ' + recebida + ' / ' + r.pend + ' / ' + stFin + ' (saldo: ' + saldo + ')');
      }
    }
    out.push([recebida, row[COL_PA_SALDOCANCELADO], r.pend, stFin]);
  }
  return { out: out, totalMud: totalMud, amostra: amostra, encontrados: encontrados };
}

/**
 * ✅ v2.7 — Reparo autocontido (SIMULA por padrão; aplique com false),
 * chaves exatas + trava CANCELADO.
 * ✅ v2.8 — 3º parâmetro opcional `codigos`: array de Código Único para reparar
 * APENAS essas linhas (as demais são preservadas). Sem ele, repara todas.
 * Use em correções aprovadas linha a linha (ex.: C42) para não alterar
 * CANCELADO com saldo 0, cuja semântica ainda depende do módulo de cancelamento.
 */
function reparoGeralBdProcessosV2(somenteSimular, token, codigos) {
  // ✅ C03 — manutenção destrutiva: exige ADMIN (token) ou editor/proprietário.
  var g = exigirAdminManutencao(token || null);
  if (!g.ok) return '❌ ' + g.mensagem;
  var simular = (somenteSimular !== false);
  var alvo = null;
  if (codigos != null) {
    if (!Array.isArray(codigos) || !codigos.length) return '❌ Lista de Códigos Únicos vazia. Use null para reparar todas as linhas.';
    alvo = {};
    for (var c0 = 0; c0 < codigos.length; c0++) {
      var k0 = _codKey(codigos[c0]);
      if (k0) alvo[k0] = true;
    }
    if (!Object.keys(alvo).length) return '❌ Lista de Códigos Únicos inválida.';
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(120000)) return '❌ Outro processo em execução. Tente novamente.';
  try {
    var ss = _ssSigas();
    var shRec = ss.getSheetByName(ABA_BDCAD_REC);
    var shProc = ss.getSheetByName(ABA_BDPROCESSOS);
    if (!shRec || !shProc) return '❌ Abas não encontradas.';
    var dRec = shRec.getDataRange().getValues();
    var somas = {};
    for (var i = 1; i < dRec.length; i++) {
      var codRec = _codKey(dRec[i][COL_REC_CODIGO]);
      if (!codRec) continue;
      somas[codRec] = (somas[codRec] || 0) + _parseQtdSeguro(dRec[i][COL_REC_QTD]);
    }
    var dProc = shProc.getDataRange().getValues();
    var resRep = _reparoAgregadosLinhas(dProc, somas, alvo);
    var out = resRep.out;
    var totalMud = resRep.totalMud;
    var amostra = resRep.amostra;
    var encontrados = resRep.encontrados;
    var modo = '';
    if (alvo) {
      var faltando = Object.keys(alvo).filter(function (k) { return !encontrados[k]; });
      if (faltando.length) Logger.log('⚠️ Códigos não encontrados em BDPROCESSOS: ' + faltando.join(', '));
      if (!Object.keys(encontrados).length) return '❌ Nenhum Código Único da lista foi encontrado em BDPROCESSOS. Nada foi gravado.';
      modo = ' | modo selecionado: ' + Object.keys(encontrados).length + ' código(s)';
    }
    if (!simular && out.length) {
      shProc.getRange(2, COL_PA_QTDRECEBIDA + 1, out.length, 4).setValues(out);
    }
    for (var a = 0; a < amostra.length; a++) Logger.log((simular ? '[SIM] ' : '[OK] ') + amostra[a]);
    var aplicarTxt = alvo ? 'reparoGeralBdProcessosV2(false, null, [mesmos códigos])' : 'reparoGeralBdProcessosV2(false)';
    return (simular ? '✅ SIMULAÇÃO: ' : '✅ APLICADO: ') + totalMud + ' linha(s) afetada(s)' + modo + '. Veja detalhes no Logger. Para aplicar de verdade rode: ' + aplicarTxt;
  } catch (e) {
    Logger.log('reparoGeralBdProcessosV2: ' + e.message);
    return '❌ Erro: ' + e.message;
  } finally {
    lock.releaseLock();
  }
}
/**
 * ✅ C47/P2 (v2.9) — Registra o cancelamento do saldo remanescente em BDPROCESSOS.
 * REGRA (semântica confirmada pelo proprietário em 21/10/2026; status novo em 22/10):
 *   entrega parcial seguida de cancelamento (fornecedor faliu/desistiu etc.):
 *     SALDO CANCELADO = QTD − QTD RECEBIDA (soma real dos lançamentos)
 *     QTD PENDÊNCIA   = 0
 *     STATUS          = SALDO CANCELADO  (novo status; CANCELADO puro fica para
 *                      cancelamento total, sem nenhum recebimento)
 * Também padroniza linhas já CANCELADO que já têm saldo > 0 e recebimento > 0
 * (nesses, só o STATUS muda para SALDO CANCELADO).
 * ✅ C49 (25/10/2026): ao padronizar, também grava STATUS EMPENHO = CANCELADO
 * (coluna 18) — com a regra corrigida, CANCELADO/SALDO CANCELADO só se derivam
 * do status do empenho; sem essa marcação a régua calcula ENTREGUE/PENDENTE.
 * Só atua em linhas com STATUS=CANCELADO e apenas nos Códigos Únicos informados
 * (lista obrigatória — evita cancelamento em massa). Simula por padrão;
 * aplique com somenteSimular=false.
 */
function cancelarSaldoPendenteBdProcessos(somenteSimular, token, codigos) {
  var g = exigirAdminManutencao(token || null);
  if (!g.ok) return '❌ ' + g.mensagem;
  if (!Array.isArray(codigos) || !codigos.length) return '❌ Informe a lista de Códigos Únicos (obrigatória).';
  var alvo = {};
  for (var c0 = 0; c0 < codigos.length; c0++) {
    var k0 = _codKey(codigos[c0]);
    if (k0) alvo[k0] = true;
  }
  if (!Object.keys(alvo).length) return '❌ Lista de Códigos Únicos inválida.';
  var simular = (somenteSimular !== false);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(120000)) return '❌ Outro processo em execução. Tente novamente.';
  try {
    var ss = _ssSigas();
    var shR = ss.getSheetByName(ABA_BDCAD_REC);
    var shP = ss.getSheetByName(ABA_BDPROCESSOS);
    if (!shR || !shP) return '❌ Aba BDCAD-REC e/ou BDPROCESSOS não encontrada.';
    var dR = shR.getDataRange().getValues();
    var dP = shP.getDataRange().getValues();
    var somas = {};
    for (var i = 1; i < dR.length; i++) {
      var c = _codKey(dR[i][COL_REC_CODIGO]);
      if (c) somas[c] = (somas[c] || 0) + _parseQtdSeguro(dR[i][COL_REC_QTD]);
    }
    var achados = {}, mud = 0, amostra = [];
    for (var j = 1; j < dP.length; j++) {
      var row = dP[j];
      var cod = _codKey(row[COL_PA_CODUNICO]);
      if (!alvo[cod]) continue;
      achados[cod] = true;
      var st = String(row[COL_PA_STATUSENTREGA] || '').trim().toUpperCase();
      if (st !== 'CANCELADO') {
        amostra.push('⏭️ linha ' + (j + 1) + ' | cod "' + cod + '" | status "' + (st || 'vazio') + '" ≠ CANCELADO — ignorada.');
        continue;
      }
      var saldo = _parseQtdSeguro(row[COL_PA_SALDOCANCELADO]);
      var qtd = _parseQtdSeguro(row[COL_PA_QTD]);
      var colRec = _parseQtdSeguro(row[COL_PA_QTDRECEBIDA]);
      var temRec = (cod in somas);
      var recebida = temRec ? somas[cod] : colRec;
      if (!temRec && colRec > 0) {
        amostra.push('⚠️ linha ' + (j + 1) + ' | cod "' + cod + '" | col.QTD RECEBIDA=' + colRec + ' mas SEM lançamentos em BDCAD-REC — divergência; revisar manualmente; ignorada.');
        continue;
      }
      if (recebida === 0) {
        amostra.push('⏭️ linha ' + (j + 1) + ' | cod "' + cod + '" | sem recebimento — cancelamento total legítimo; STATUS CANCELADO mantido.');
        continue;
      }
      if (recebida > qtd) {
        amostra.push('⚠️ linha ' + (j + 1) + ' | cod "' + cod + '" | recebida ' + recebida + ' > QTD ' + qtd + ' — revisar manualmente; ignorada.');
        continue;
      }
      var novoSaldo = qtd - recebida;
      var pendAtual = _parseQtdSeguro(row[COL_PA_QTDPENDENCIA]);
      if (saldo === novoSaldo && pendAtual === 0) {
        if (!simular) {
          shP.getRange(j + 1, COL_PA_STATUSENTREGA + 1).setValue('SALDO CANCELADO');
          shP.getRange(j + 1, COL_PA_STATUSEMP + 1).setValue('CANCELADO'); // ✅ C49
        }
        amostra.push((simular ? '[SIM] ' : '[OK] ') + 'linha ' + (j + 1) + ' | cod "' + cod + '" | saldo já correto (' + saldo + ') e pendência 0 | STATUS: CANCELADO → SALDO CANCELADO (padronização) | STATUS EMPENHO → CANCELADO');
        mud++;
        continue;
      }
      amostra.push((simular ? '[SIM] ' : '[OK] ') + 'linha ' + (j + 1) + ' | cod "' + cod + '" | QTD=' + qtd + ' | recebida=' + recebida + ' | SALDO: ' + saldo + ' → ' + novoSaldo + ' | PEND: ' + pendAtual + ' → 0 | STATUS: CANCELADO → SALDO CANCELADO | STATUS EMPENHO → CANCELADO');
      if (!simular) {
        shP.getRange(j + 1, COL_PA_SALDOCANCELADO + 1).setValue(novoSaldo);
        shP.getRange(j + 1, COL_PA_QTDPENDENCIA + 1).setValue(0);
        shP.getRange(j + 1, COL_PA_STATUSENTREGA + 1).setValue('SALDO CANCELADO');
        shP.getRange(j + 1, COL_PA_STATUSEMP + 1).setValue('CANCELADO'); // ✅ C49
      }
      mud++;
    }
    for (var a = 0; a < amostra.length; a++) Logger.log(amostra[a]);
    var faltando = Object.keys(alvo).filter(function (k) { return !achados[k]; });
    if (faltando.length) Logger.log('⚠️ Códigos não encontrados em BDPROCESSOS: ' + faltando.join(', '));
    if (!Object.keys(achados).length) return '❌ Nenhum Código Único da lista foi encontrado. Nada foi gravado.';
    // C11/validação remota: devolve o detalhe no RETORNO (o Logger não volta
    // pela Apps Script API). O texto é o mesmo que vai para o log.
    var detalhe = '';
    if (amostra.length) detalhe = '\n' + amostra.join('\n');
    if (faltando.length) detalhe += '\n⚠️ Códigos não encontrados em BDPROCESSOS: ' + faltando.join(', ');
    return (simular ? '✅ SIMULAÇÃO: ' : '✅ APLICADO: ') + mud + ' linha(s) padronizada(s) com SALDO CANCELADO' + (simular ? '' : ' gravada(s)') + '.' + detalhe;
  } catch (e) {
    Logger.log('cancelarSaldoPendenteBdProcessos: ' + e.message);
    return '❌ Erro: ' + e.message;
  } finally {
    lock.releaseLock();
  }
}
// ##############################################################################################
// ############ BLOCO 3: RECALCULAR AGREGADOS E REPAROS (COM SALDO CANCELADO) - FINAL #########
// #############################################################################################

// #############################################################################################
// ############ BLOCO 4: CACHE + OF COMPLETA (BACKEND) - INICIO ################################
// #############################################################################################

function _cacheGet(key) {
  try {
    var raw = CacheService.getScriptCache().get(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) { return null; }
}

function _cacheSet(key, obj, ttl) {
  try {
    var raw = JSON.stringify(obj);
    if (raw.length > 100000) return;
    CacheService.getScriptCache().put(key, raw, ttl || 300);
  } catch (e) { /* ignora */ }
}

function _mapLicitacoes() {
  var cached = _cacheGet('mapLic_v1');
  if (cached) return cached;
  var map = {};
  var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
  if (!sh) return map;
  // ⚡ P1-1 / A3 — LEITURA POR FAIXA: BDLICITAÇÕES tem 21 colunas e aqui só 5
  // importam (CODIGO, PREGAO, VALORUNITARIO, ANVISA, MARCA). Faixa iniciada na
  // COLUNA 1 ⇒ índices intactos; leitura completa só se a aba for mais estreita.
  var ultima = sh.getLastRow();
  if (ultima < 2) return map;
  var largura = Math.max(COL_LIC_CODIGO, COL_LIC_PREGAO, COL_LIC_VALORUNITARIO, COL_LIC_ANVISA, COL_LIC_MARCA) + 1;
  var d = null;
  var off = 0;
  if (sh.getMaxColumns() < largura) {
    d = sh.getDataRange().getValues();
    off = 1;
  } else {
    d = sh.getRange(2, 1, ultima - 1, largura).getValues();
  }
  for (var i = off; i < d.length; i++) {
    var code = _str(d[i][COL_LIC_CODIGO]).trim().toUpperCase();
    if (!code) continue;
    if (!map[code]) map[code] = { pregao: '', vUn: '', anvisa: '', marca: '' };
    var m = map[code];
    if (!m.pregao) m.pregao = _str(d[i][COL_LIC_PREGAO]).trim();
    if (!m.vUn)    m.vUn    = _str(d[i][COL_LIC_VALORUNITARIO]).trim();
    if (!m.anvisa) m.anvisa = _str(d[i][COL_LIC_ANVISA]).trim();
    if (!m.marca)  m.marca  = _str(d[i][COL_LIC_MARCA]).trim();
  }
  _cacheSet('mapLic_v1', map, 300);
  return map;
}

function _mapaFornecedores() {
  var cached = _cacheGet('mapForn_v1');
  if (cached) return cached;
  var map = {};
  var fs = _ssSigas().getSheetByName(ABA_BDFORNECEDORES);
  if (fs) {
    var fd = fs.getDataRange().getValues();
    for (var j = 1; j < fd.length; j++) {
      var ref = _str(fd[j][COL_FORN_REFERENCIA]).trim().toUpperCase();
      if (ref && !map[ref]) {
        map[ref] = {
          referencia: _str(fd[j][COL_FORN_REFERENCIA]),
          nome: _str(fd[j][COL_FORN_NOME])
        };
      }
    }
  }
  _cacheSet('mapForn_v1', map, 300);
  return map;
}

function getOfRecebimentoCompleta(numOF, token) {
  try {
    if (!exigirLeitura(token).ok) return { of: null, itens: [] };
    var rows = listarRecebimentos(token).filter(function(r) { return r.numOF === numOF; });
    if (!rows.length) return { of: null, itens: [] };
    var r0 = rows[0];
    var lic = _mapLicitacoes();
    var pregao = '';
    for (var i = 0; i < rows.length; i++) {
      var m = lic[rows[i].codLicitacoes];
      if (m && m.pregao) { pregao = m.pregao; break; }
    }
    var empresaRef = r0.fornecedor, fornecedorNome = r0.fornecedor;
    var fmap = _mapaFornecedores();
    var key = _str(r0.fornecedor).trim().toUpperCase();
    if (fmap[key]) { empresaRef = fmap[key].referencia; fornecedorNome = fmap[key].nome; }
    var itens = rows.map(function(r) {
      var mm = lic[r.codLicitacoes] || {};
      r.vUn    = mm.vUn    || '';
      r.anvisa = mm.anvisa || '';
      r.marca  = mm.marca  || '';
      return r;
    });
    return {
      of: {
        numOF: numOF,
        fornecedor: r0.fornecedor,
        empresaRef: empresaRef,
        fornecedorNome: fornecedorNome,
        processo: r0.processo,
        empenho: r0.empenho,
        ataContrato: r0.ataContrato,
        pregao: pregao,
        codigoUnico: r0.codigoUnico
      },
      itens: itens
    };
  } catch (e) {
    Logger.log('getOfRecebimentoCompleta: ' + e.message);
    return { of: null, itens: [] };
  }
}
// #############################################################################################
// ############ BLOCO 4: CACHE + OF COMPLETA (BACKEND) - FINAL ################################
// #############################################################################################

// ##############################################################################################
// ############ BLOCO 5: RECEBIMENTO (BACKEND) - FLUXO DE ENTRADA  - INICIO #####################
// ##############################################################################################
/**
 * ✅ C04 — LEITURA PROTEGIDA: exige sessão válida (ou execução no editor pelo
 * proprietário). Sem autorização devolve lista vazia, nunca dados.
 */
function listarRecebimentos(token) {
  try {
    if (!exigirLeitura(token).ok) return [];
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return [];
    var d = sh.getDataRange().getValues();
    var out = [];
    for (var i = 1; i < d.length; i++) {
      var numOF = _str(d[i][COL_PA_NUMOF]).trim();
      if (!numOF) continue;
      out.push({
        linha: i + 1,
        id: _str(d[i][COL_PA_ID]),
        numOF: numOF,
        codLicitacoes: _str(d[i][COL_PA_CODLIC]).trim().toUpperCase(),
        codigoUnico: _str(d[i][COL_PA_CODUNICO]),
        fornecedor: _str(d[i][COL_PA_FORNECEDOR]),
        consumidor: _str(d[i][COL_PA_CCUSTO]),
        empenho: _str(d[i][COL_PA_EMPENHO]),
        descricao: _str(d[i][COL_PA_DESCRICAO]),
        item: _str(d[i][COL_PA_ITEM]),
        codBR: _str(d[i][COL_PA_CODBR]),
        qtd: _str(d[i][COL_PA_QTD]),
        qtdPendencia: _str(d[i][COL_PA_QTDPENDENCIA]),
        statusEntrega: _str(d[i][COL_PA_STATUSENTREGA]).trim(),
        anoProcesso: _str(d[i][COL_PA_ANOPROCESSO]).trim(),
        processo: _str(d[i][COL_PA_NPROCESSO]),
        ataContrato: _str(d[i][COL_PA_ATACONTRATO]),
        trocaMarca: _str(d[i][COL_PA_TROCMARC]),
        cartaTroca: _str(d[i][COL_PA_CARTTROCA]),
        emBreve1: _str(d[i][COL_PA_EMBREVE1]),
        emBreve2: _str(d[i][COL_PA_EMBREVE2]),
        emBreve3: _str(d[i][COL_PA_EMBREVE3])
      });
    }
    return out;
  } catch (e) {
    Logger.log('listarRecebimentos: ' + e.message);
    return [];
  }
}

/**
 * ✅ 25/11 — leitura SOMENTE-LEITURA de BDCAD-REC por Código Único.
 * NÃO grava nada (sem setValues/appendRow/deleteRow). Serve para inspecionar
 * os lançamentos e confirmar se há deslocamento de Código Único.
 * Colunas conforme config.js (COL_REC_*).
 */
function _linhaBdcadRec(row, i) {
  return {
    linha: i + 1,
    id: row[COL_REC_ID],
    codigoUnico: _str(row[COL_REC_CODIGO]),
    fornecedor: _str(row[COL_REC_FORNECEDOR]),
    empenho: _str(row[COL_REC_EMPENHO]),
    numOF: _str(row[COL_REC_OF]),
    item: _str(row[COL_REC_ITEM]),
    fEmpenho: _str(row[COL_REC_FEMB]),
    qtd: row[COL_REC_QTD],
    nf: _str(row[COL_REC_NF]),
    valorNf: row[COL_REC_VALOR_NF],
    recebEm: _str(row[COL_REC_RECEB_EM]),
    pendencia: _str(row[COL_REC_PENDENCIA]),
    ano: row[COL_REC_ANO],
    armazenado: _str(row[COL_REC_ARMAZENADO])
  };
}

/**
 * Lista os lançamentos de BDCAD-REC de um Código Único.
 * @param {string} codigo Código Único (zeros à esquerda preservados)
 * @param {string} token Token de sessão
 * @return {Array<Object>} lançamentos (vazio se nenhum)
 */
function listarLancamentosBDCAD(codigo, token) {
  if (!exigirLeitura(token).ok) return [];
  var alvo = _codKey(codigo);
  if (!alvo) return [];
  var sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
  if (!sh) return [];
  var data = sh.getDataRange().getValues();
  var out = [];
  for (var i = 1; i < data.length; i++) {
    if (_codKey(data[i][COL_REC_CODIGO]) !== alvo) continue;
    out.push(_linhaBdcadRec(data[i], i));
  }
  return out;
}

/**
 * Janela de contexto de BDCAD-REC em volta da 1ª ocorrência do Código Único.
 * Usada só para detectar deslocamento de coluna/código entre linhas vizinhas.
 * @return {Object} { cabecalho, achou, primeiraLinha, linhas:[...] }
 */
function listarContextoBDCAD(codigo, token, antes, depois) {
  if (!exigirLeitura(token).ok) return { erro: 'sem permissão' };
  var sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
  if (!sh) return { erro: 'aba BDCAD-REC não encontrada' };
  var data = sh.getDataRange().getValues();
  var alvo = _codKey(codigo);
  var achou = -1;
  for (var i = 1; i < data.length; i++) {
    if (_codKey(data[i][COL_REC_CODIGO]) === alvo) { achou = i; break; }
  }
  if (achou < 0) return { cabecalho: data[0], achou: false, primeiraLinha: null, linhas: [] };
  var nAntes = isNaN(Number(antes)) ? 3 : Number(antes);
  var nDepois = isNaN(Number(depois)) ? 3 : Number(depois);
  var ini = Math.max(1, achou - nAntes);
  var fim = Math.min(data.length - 1, achou + nDepois);
  var linhas = [];
  for (var j = ini; j <= fim; j++) linhas.push(_linhaBdcadRec(data[j], j));
  return { cabecalho: data[0], achou: true, primeiraLinha: achou + 1, linhas: linhas };
}

/**
 * ✅ 25/11 — leitura SOMENTE-LEITURA: o Código Único codifica a OF
 * (4 primeiros dígitos) + lote/item + ano (4 últimos). Compara a OF
 * gravada em BDPROCESSOS e em BDCAD-REC com a OF esperada do código.
 * NÃO grava nada. Serve para medir deslocamento de OF entre linhas.
 */
function _ofEsperadaDoCodigo(cod) {
  var dg = String(cod == null ? '' : cod).replace(/\D/g, '');
  if (dg.length < 8) return '';
  return dg.slice(0, 4) + dg.slice(-4);
}
function _ofNormalizada(of) {
  return String(of == null ? '' : of).replace(/\D/g, '');
}
/**
 * ✅ 25/11 — leitura SOMENTE-LEITURA de linhas específicas de BDPROCESSOS.
 * Serve para inspecionar visualmente se outras colunas também estão deslocadas.
 * @param {Array<number>} linhas números de linha da planilha (1 = cabeçalho)
 */
function lerLinhasBdProcessos(linhas, token) {
  if (!exigirLeitura(token).ok) return [];
  var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
  if (!sh) return [];
  var d = sh.getDataRange().getValues();
  var out = [];
  var lista = Array.isArray(linhas) ? linhas : [];
  for (var i = 0; i < lista.length; i++) {
    var n = Number(lista[i]);
    if (!(n >= 2 && n <= d.length)) continue;
    var r = d[n - 1];
    out.push({
      linha: n,
      codLic: _str(r[COL_PA_CODLIC]),
      codigoUnico: _str(r[COL_PA_CODUNICO]),
      ccusto: _str(r[COL_PA_CCUSTO]),
      nProcesso: _str(r[COL_PA_NPROCESSO]),
      fornecedor: _str(r[COL_PA_FORNECEDOR]),
      item: _str(r[COL_PA_ITEM]),
      descricao: _str(r[COL_PA_DESCRICAO]).slice(0, 45),
      qtdSolicitada: r[COL_PA_QTD],
      statusGeral: _str(r[COL_PA_STATUSGERAL]),
      empenho: _str(r[COL_PA_EMPENHO]),
      statusEmpenho: _str(r[COL_PA_STATUSEMP]),
      numOF: _str(r[COL_PA_NUMOF]),
      anoProcesso: _str(r[COL_PA_ANOPROCESSO]),
      statusOF: _str(r[COL_PA_STATUSOF]),
      qtdRecebida: r[COL_PA_QTDRECEBIDA],
      saldoCancelado: r[COL_PA_SALDOCANCELADO],
      qtdPendencia: r[COL_PA_QTDPENDENCIA],
      statusEntrega: _str(r[COL_PA_STATUSENTREGA])
    });
  }
  return out;
}

/**
 * ✅ 25/11 — leitura SOMENTE-LEITURA: snapshot das colunas que o reparo altera.
 * Usado para backup/rollback antes de aplicar reparo em massa.
 */
function snapshotProcessos(inicio, fim, token) {
  if (!exigirLeitura(token).ok) return { erro: 'sem permissão' };
  var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
  if (!sh) return { erro: 'aba BDPROCESSOS não encontrada' };
  var d = sh.getDataRange().getValues();
  var ini = Math.max(2, Number(inicio) || 2);
  var f = Math.min(d.length, Number(fim) || d.length);
  var out = [];
  for (var i = ini; i <= f; i++) {
    var r = d[i - 1];
    out.push([
      i,
      _str(r[COL_PA_CODUNICO]),
      r[COL_PA_QTDRECEBIDA],
      r[COL_PA_SALDOCANCELADO],
      r[COL_PA_QTDPENDENCIA],
      _str(r[COL_PA_STATUSENTREGA]),
      _str(r[COL_PA_NUMOF])
    ]);
  }
  return { inicio: ini, fim: f, totalLinhas: d.length, linhas: out };
}

/**
 * ✅ 25/11 — leitura SOMENTE-LEITURA: testa se a coluna SALDO CANCELADO está
 * alinhada ao próprio código. Para linhas com saldo > 0 e status ENTREGUE a
 * identidade é saldo = QTD solicitada − recebido real (soma de BDCAD-REC).
 * Compara também com a identidade da LINHA SEGUINTE (hipótese de deslocamento).
 */
function diagnosticoSaldoProcessos(token) {
  if (!exigirLeitura(token).ok) return { erro: 'sem permissão' };
  var shR = _ssSigas().getSheetByName(ABA_BDCAD_REC);
  var shP = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
  if (!shR || !shP) return { erro: 'abas não encontradas' };
  var somas = {};
  var dR = shR.getDataRange().getValues();
  for (var i = 1; i < dR.length; i++) {
    var c = _codKey(dR[i][COL_REC_CODIGO]);
    if (c) somas[c] = (somas[c] || 0) + _parseQtdSeguro(dR[i][COL_REC_QTD]);
  }
  var d = shP.getDataRange().getValues();
  var res = {
    comSaldo: 0, bateProprio: 0, bateProxima: 0, bateNenhum: 0,
    dentroFaixa: 0, dentroBateProprio: 0, dentroBateProxima: 0, dentroBateNenhum: 0,
    amostras: []
  };
  for (var j = 1; j < d.length; j++) {
    var row = d[j];
    var saldo = _parseQtdSeguro(row[COL_PA_SALDOCANCELADO]);
    if (saldo <= 0) continue;
    var cod = _codKey(row[COL_PA_CODUNICO]);
    if (!cod) continue;
    var qtd = _parseQtdSeguro(row[COL_PA_QTD]);
    var recProprio = (cod in somas) ? somas[cod] : null;
    var esperadoProprio = (recProprio === null) ? null : qtd - recProprio;
    var proxCod = '';
    var proxIdx = -1;
    for (var k = j + 1; k < d.length; k++) {
      var ck = _codKey(d[k][COL_PA_CODUNICO]);
      if (ck) { proxCod = ck; proxIdx = k; break; }
    }
    var esperadoProx = null;
    if (proxIdx >= 0 && (proxCod in somas)) {
      var qtdProx = _parseQtdSeguro(d[proxIdx][COL_PA_QTD]);
      esperadoProx = qtdProx - somas[proxCod];
    }
    res.comSaldo++;
    var dentro = (j + 1) >= 1764 && (j + 1) <= 3190;
    if (dentro) res.dentroFaixa++;
    var bateP = (esperadoProprio !== null && saldo === esperadoProprio);
    var bateX = (esperadoProx !== null && saldo === esperadoProx);
    if (bateP) { res.bateProprio++; if (dentro) res.dentroBateProprio++; }
    else if (bateX) { res.bateProxima++; if (dentro) res.dentroBateProxima++; }
    else { res.bateNenhum++; if (dentro) res.dentroBateNenhum++; }
    if (res.amostras.length < 25) {
      res.amostras.push({
        linha: j + 1, codigo: cod, saldo: saldo, qtd: qtd,
        recProprio: recProprio, esperadoProprio: esperadoProprio,
        codProximo: proxCod, esperadoProximo: esperadoProx,
        status: _str(row[COL_PA_STATUSENTREGA]), dentro: dentro
      });
    }
  }
  return res;
}

/**
 * ✅ 25/11 — REALINHAMENTO do bloco de recebimento de BDPROCESSOS.
 *
 * O bloco NUM OF / QTD RECEBIDA / SALDO CANCELADO / QTD PENDÊNCIA / STATUS
 * ENTREGA ficou uma linha ACIMA do Código Único (valores pertencem ao código da
 * linha seguinte). Esta função desloca os valores UMA linha para baixo:
 *   valor da linha N  →  linha N+1     (N de `inicio` até `fim`)
 * As colunas alinhadas (código, codLic, item, descrição, QTD solicitada,
 * fornecedor, processo, empenho) NÃO são tocadas.
 *
 * Simula por padrão (`somenteSimular !== false`). Devolve objeto com resumo e
 * amostras antes/depois para revisão.
 *
 * @param {boolean} somenteSimular false para gravar de verdade
 * @param {string} token token de sessão ADMIN
 * @param {number} inicio linha de ORIGEM inicial (ex.: 1763)
 * @param {number} fim linha de ORIGEM final (ex.: 3190) — grava até fim+1
 */
function realinharRecebimentosBdProcessos(somenteSimular, token, inicio, fim) {
  var g = exigirAdminManutencao(token || null);
  if (!g.ok) return { erro: g.mensagem };
  var simular = (somenteSimular !== false);
  var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
  if (!sh) return { erro: 'Aba BDPROCESSOS não encontrada.' };
  var ini = Number(inicio);
  var f = Number(fim);
  if (!(ini >= 2) || !(f > ini)) return { erro: 'Informe inicio/fim válidos (linhas de origem).' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(120000)) return { erro: 'Outro processo em execução. Tente novamente.' };
  try {
    var d = sh.getDataRange().getValues();
    if (f > d.length - 1) return { erro: 'fim além da última linha da aba (' + d.length + ').' };
    var colOf = [];
    var colRec = [];
    var mudou = 0;
    var comCodigo = 0;
    var marcos = {};
    marcos[ini + 1] = true;
    marcos[ini + 2] = true;
    marcos[Math.round((ini + f) / 2)] = true;
    marcos[f] = true;
    marcos[f + 1] = true;
    var amostras = [];
    for (var n = ini; n <= f; n++) {
      var src = d[n - 1];      // linha n
      var tgt = d[n];          // linha n + 1
      var vOf = src[COL_PA_NUMOF];
      var vRec = src[COL_PA_QTDRECEBIDA];
      var vSal = src[COL_PA_SALDOCANCELADO];
      var vPend = src[COL_PA_QTDPENDENCIA];
      var vSt = src[COL_PA_STATUSENTREGA];
      colOf.push([vOf]);
      colRec.push([vRec, vSal, vPend, vSt]);
      if (_codKey(tgt[COL_PA_CODUNICO])) comCodigo++;
      var mud = _str(tgt[COL_PA_NUMOF]) !== _str(vOf) ||
        _str(tgt[COL_PA_QTDRECEBIDA]) !== _str(vRec) ||
        _str(tgt[COL_PA_SALDOCANCELADO]) !== _str(vSal) ||
        _str(tgt[COL_PA_QTDPENDENCIA]) !== _str(vPend) ||
        _str(tgt[COL_PA_STATUSENTREGA]) !== _str(vSt);
      if (mud) mudou++;
      if (marcos[n + 1] && amostras.length < 14) {
        amostras.push({
          linha: n + 1,
          codigo: _codKey(tgt[COL_PA_CODUNICO]),
          qtdSolicitada: tgt[COL_PA_QTD],
          antes: {
            of: _str(tgt[COL_PA_NUMOF]),
            rec: _str(tgt[COL_PA_QTDRECEBIDA]),
            saldo: _str(tgt[COL_PA_SALDOCANCELADO]),
            pend: _str(tgt[COL_PA_QTDPENDENCIA]),
            status: _str(tgt[COL_PA_STATUSENTREGA])
          },
          depois: {
            of: _str(vOf),
            rec: _str(vRec),
            saldo: _str(vSal),
            pend: _str(vPend),
            status: _str(vSt)
          }
        });
      }
    }
    if (!simular) {
      var qtd = f - ini + 1;
      sh.getRange(ini + 1, COL_PA_NUMOF + 1, qtd, 1).setValues(colOf);
      sh.getRange(ini + 1, COL_PA_QTDRECEBIDA + 1, qtd, 4).setValues(colRec);
    }
    return {
      simulado: simular,
      inicioOrigem: ini,
      fimOrigem: f,
      gravadoEm: simular ? null : new Date().toISOString(),
      linhasDeslocadas: f - ini + 1,
      linhasComCodigoNoDestino: comCodigo,
      linhasQueMudam: mudou,
      amostras: amostras
    };
  } catch (e) {
    return { erro: 'Falha: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

/**
 * ✅ 25/11 — BACKUP antes de qualquer gravação em BDPROCESSOS.
 * Cria a aba `BKP_BDPROCESSOS_<data_hora>` com as 8 colunas envolvidas na
 * correção (linha, código, OF, recebida, saldo, pendência, status, empenho) e
 * mantém somente os 3 backups mais recentes. Rollback = copiar de volta.
 */
function _backupBdProcessos(shP, dP) {
  var ss = _ssSigas();
  var ts = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
  var nome = 'BKP_BDPROCESSOS_' + ts;
  if (ss.getSheetByName(nome)) nome += '_' + Math.floor(Math.random() * 1000);
  var sh = ss.insertSheet(nome);
  var out = [['linha', 'codigoUnico', 'numOF', 'qtdRecebida', 'saldoCancelado', 'qtdPendencia', 'statusEntrega', 'statusEmpenho']];
  for (var i = 1; i < dP.length; i++) {
    out.push([
      i + 1,
      _str(dP[i][COL_PA_CODUNICO]),
      _str(dP[i][COL_PA_NUMOF]),
      dP[i][COL_PA_QTDRECEBIDA],
      dP[i][COL_PA_SALDOCANCELADO],
      dP[i][COL_PA_QTDPENDENCIA],
      _str(dP[i][COL_PA_STATUSENTREGA]),
      _str(dP[i][COL_PA_STATUSEMP])
    ]);
  }
  if (sh.getMaxRows() < out.length) sh.insertRowsAfter(sh.getMaxRows(), out.length - sh.getMaxRows());
  sh.getRange(1, 1, out.length, 8).setValues(out);
  try { sh.setTabColor('#9e9e9e'); } catch (e0) { }
  var bks = ss.getSheets().filter(function (s) { return /^BKP_BDPROCESSOS_/.test(s.getName()); });
  bks.sort(function (a, b) { return a.getName() < b.getName() ? -1 : 1; });
  while (bks.length > 3) { ss.deleteSheet(bks.shift()); }
  return { nome: nome, linhas: out.length - 1 };
}

/**
 * ✅ 26/11 (P1-7) — detecta CANCELADO com entrega parcial cujo EMPENHO ainda
 * não está marcado. Regra confirmada pelo proprietário: nesses casos o saldo
 * restante é cancelado, a pendência é ZERO e o status vira SALDO CANCELADO
 * (C47/C49), com STATUS EMPENHO = CANCELADO.
 * Só atua com evidência: status CANCELADO + recebimento real > 0 e <= QTD.
 * Nunca converte cancelamento total (sem recebimento).
 */
function _detectarCancelamentosParciais(dP, somas) {
  var out = [];
  var ignorados = [];
  for (var j = 1; j < dP.length; j++) {
    var row = dP[j];
    var st = String(row[COL_PA_STATUSENTREGA] || '').trim().toUpperCase();
    if (st !== 'CANCELADO') continue;
    var cod = _codKey(row[COL_PA_CODUNICO]);
    if (_statusEmpenhoCancelado(row[COL_PA_STATUSEMP])) continue; // já consistente
    var qtd = _parseQtdSeguro(row[COL_PA_QTD]);
    var colRec = _parseQtdSeguro(row[COL_PA_QTDRECEBIDA]);
    var temRec = !!(cod && (cod in somas));
    var recebida = temRec ? somas[cod] : colRec;
    if (recebida <= 0) continue; // cancelamento total — legítimo
    if (!temRec && colRec > 0) {
      ignorados.push('linha ' + (j + 1) + ' (' + cod + '): recebido na célula sem lançamento em BDCAD-REC — revisar manualmente.');
      continue;
    }
    if (recebida > qtd) {
      ignorados.push('linha ' + (j + 1) + ' (' + cod + '): recebido ' + recebida + ' > QTD ' + qtd + ' — revisar manualmente.');
      continue;
    }
    var novoSaldo = qtd - recebida;
    var pendAtual = _parseQtdSeguro(row[COL_PA_QTDPENDENCIA]);
    var saldoAtual = _parseQtdSeguro(row[COL_PA_SALDOCANCELADO]);
    if (saldoAtual === novoSaldo && pendAtual === 0) {
      // só falta padronizar status/empenho
    }
    out.push({
      idx: j,
      linha: j + 1,
      codigo: cod,
      qtd: qtd,
      recebida: recebida,
      antes: {
        saldo: saldoAtual, pend: pendAtual, status: st,
        empenho: _str(row[COL_PA_STATUSEMP])
      },
      depois: {
        saldo: novoSaldo, pend: 0, status: 'SALDO CANCELADO', empenho: 'CANCELADO'
      }
    });
  }
  return { itens: out, ignorados: ignorados };
}

/**
 * ✅ 25/11 — CORREÇÃO PÓS-IMPORTAÇÃO: repetível, automática e idempotente.
 *
 * Uma reimportação traz de volta o deslocamento de UMA linha no bloco
 * NUM OF / QTD RECEBIDA / SALDO CANCELADO / QTD PENDÊNCIA / STATUS ENTREGA
 * de BDPROCESSOS (os valores pertencem ao Código Único da linha de baixo).
 * A faixa NÃO é digitada à mão — é detectada pela OF embutida no código.
 *
 * Etapas:
 *   1. classifica cada linha comparando a OF gravada com a OF esperada do
 *      próprio código (4 primeiros + 4 últimos dígitos) e do código seguinte;
 *   2. agrupa linhas deslocadas em blocos, emendando só vãos neutros (sem OF
 *      ou sem código) e rejeitando blocos com evidência fraca;
 *   3. SIMULA o deslocamento e só prossegue se ele aumentar o alinhamento e
 *      zerar as linhas deslocadas — nunca "corrige" no escuro;
 *   4. faz BACKUP automático em aba BKP_BDPROCESSOS_<data_hora>;
 *   5. desloca o bloco uma linha para baixo;
 *   6. recalcula rec/pend/status com a regra única (_reparoAgregadosLinhas).
 *
 * IDEMPOTENTE: com os dados já alinhados, detecta 0 blocos e não grava nada.
 * SEGURA: se o padrão for diferente do conhecido, ABORTA e devolve o motivo.
 * SIMULA por padrão. Aplique de verdade com somenteSimular = false.
 *
 * @param {boolean} somenteSimular false para gravar
 * @param {string} token token ADMIN
 * @return {Object} relatório { ok, blocos, antes, depois, reparo, backup, amostras }
 */
function corrigirDadosImportados(somenteSimular, token) {
  var g = exigirAdminManutencao(token || null);
  if (!g.ok) return { ok: false, erro: g.mensagem };
  var simular = (somenteSimular !== false);
  var GAP_SPLIT = 25;      // distância entre âncoras que separa regiões distintas
  var FORRO = 4;           // linhas-testes antes/depois da região para achar a envelope
  var MIN_DESLOCADAS = 3;  // evidência mínima por região
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(180000)) return { ok: false, erro: 'Outro processo em execução. Tente novamente.' };
  try {
    var ss = _ssSigas();
    var shP = ss.getSheetByName(ABA_BDPROCESSOS);
    var shR = ss.getSheetByName(ABA_BDCAD_REC);
    if (!shP || !shR) return { ok: false, erro: 'Abas BDPROCESSOS/BDCAD-REC não encontradas.' };
    var dP = shP.getDataRange().getValues();
    var dR = shR.getDataRange().getValues();
    var somas = {};
    for (var i = 1; i < dR.length; i++) {
      var cr = _codKey(dR[i][COL_REC_CODIGO]);
      if (cr) somas[cr] = (somas[cr] || 0) + _parseQtdSeguro(dR[i][COL_REC_QTD]);
    }

    // ---- 1. classificação: A=alinhada, D=deslocada, V=sem OF,
    //                       X=divergente, S=sem código ----
    var cls = [];
    for (var j = 1; j < dP.length; j++) {
      var cod = _codKey(dP[j][COL_PA_CODUNICO]);
      if (!cod) { cls[j] = 'S'; continue; }
      var esp = _ofEsperadaDoCodigo(cod);
      var ofn = _ofNormalizada(dP[j][COL_PA_NUMOF]);
      if (!esp) { cls[j] = 'X'; continue; }
      if (!ofn) { cls[j] = 'V'; continue; }
      if (ofn === esp) { cls[j] = 'A'; continue; }
      var pe = '';
      for (var k = j + 1; k < dP.length && k <= j + 3; k++) {
        var cn = _codKey(dP[k][COL_PA_CODUNICO]);
        if (cn) { pe = _ofEsperadaDoCodigo(cn); break; }
      }
      cls[j] = (pe && ofn === pe) ? 'D' : 'X';
    }

    // ---- 2. encontrar as REGIÕES deslocadas ----
    // Linhas "D" são âncoras. Dentro da região deslocada pode haver linhas
    // que parecem alinhadas (coincidência de OF), por isso NÃO usamos "A" como
    // fronteira: agrupamos por distância entre âncoras e depois procuramos a
    // envelope exata que maximize o alinhamento.
    var Ds = [];
    for (var j2 = 1; j2 < dP.length; j2++) if (cls[j2] === 'D') Ds.push(j2);
    // Se não há deslocamento, ainda assim seguimos: pode haver cancelamento
    // parcial para padronizar (P1-7). "nadaFazer" é calculado no final.
    var grupos = [];
    if (Ds.length) {
      var atual = [Ds[0]];
      for (var g1 = 1; g1 < Ds.length; g1++) {
        if (Ds[g1] - Ds[g1 - 1] > GAP_SPLIT) { grupos.push(atual); atual = []; }
        atual.push(Ds[g1]);
      }
      grupos.push(atual);
    }

    function contarAlinhamento(cols) {
      var r = { alinhadas: 0, deslocadas: 0, divergentes: 0, semOF: 0 };
      for (var t = 1; t < dP.length; t++) {
        var c = _codKey(dP[t][COL_PA_CODUNICO]);
        if (!c) continue;
        var e = _ofEsperadaDoCodigo(c);
        if (!e) { r.divergentes++; continue; }
        var o = _ofNormalizada(cols && cols[t] ? cols[t][0] : dP[t][COL_PA_NUMOF]);
        if (!o) { r.semOF++; continue; }
        if (o === e) { r.alinhadas++; continue; }
        var p2 = '';
        for (var k2 = t + 1; k2 < dP.length && k2 <= t + 3; k2++) {
          var c2 = _codKey(dP[k2][COL_PA_CODUNICO]);
          if (c2) { p2 = _ofEsperadaDoCodigo(c2); break; }
        }
        if (p2 && o === p2) r.deslocadas++; else r.divergentes++;
      }
      return r;
    }

    // Para cada região, testa envelopes (algumas linhas antes da 1ª âncora e
    // algumas depois da última) e escolhe a que mais aumenta o alinhamento;
    // empate => a menor faixa (menos linhas mexidas).
    var blocos = [];
    var invalidos = [];
    var linhaBase = contarAlinhamento(null);
    for (var gi = 0; gi < grupos.length; gi++) {
      var grp = grupos[gi];
      var primeiroD = grp[0];
      var ultimoD = grp[grp.length - 1];
      if (grp.length < MIN_DESLOCADAS) {
        invalidos.push({ motivo: 'evidência insuficiente (' + grp.length + ' linha(s))', linhaInicio: primeiroD + 1, linhaFim: ultimoD + 1 });
        continue;
      }
      var melhor = null;
      for (var s = Math.max(1, primeiroD - FORRO); s <= primeiroD; s++) {
        for (var e2 = ultimoD; e2 <= Math.min(dP.length - 2, ultimoD + FORRO); e2++) {
          var colsG = [];
          for (var nx = e2; nx >= s; nx--) colsG[nx + 1] = [dP[nx][COL_PA_NUMOF]];
          var depG = contarAlinhamento(colsG);
          var ganho = depG.alinhadas - linhaBase.alinhadas;
          var tam = e2 - s + 1;
          if (!melhor || ganho > melhor.ganho || (ganho === melhor.ganho && tam < melhor.tam)) {
            melhor = { ini: s, fim: e2, ganho: ganho, tam: tam };
          }
        }
      }
      if (!melhor || melhor.ganho <= 0) {
        invalidos.push({ motivo: 'nenhuma envelope melhorou o alinhamento', linhaInicio: primeiroD + 1, linhaFim: ultimoD + 1 });
        continue;
      }
      var nD = 0, nA = 0;
      for (var t0 = melhor.ini; t0 <= melhor.fim; t0++) {
        if (cls[t0] === 'D') nD++; else if (cls[t0] === 'A') nA++;
      }
      blocos.push({
        ini: melhor.ini, fim: melhor.fim,
        linhaInicio: melhor.ini + 1, linhaFim: melhor.fim + 2,
        linhas: melhor.tam, deslocadas: nD, alinhadas: nA,
        taxa: nD / melhor.tam, ganho: melhor.ganho
      });
    }
    if (invalidos.length) {
      return {
        ok: false, abortado: true,
        erro: 'Padrão de deslocamento não confirmado em ' + invalidos.length +
          ' região(ões). Nada foi gravado. Revise manualmente antes de tentar de novo.',
        regioesRejeitadas: invalidos
      };
    }

    // ---- 3. simular TODOS os blocos juntos e validar o resultado global ----
    var sim = [];
    for (var s0 = 0; s0 < dP.length; s0++) sim.push(null);
    for (var b1 = 0; b1 < blocos.length; b1++) {
      var bl1 = blocos[b1];
      for (var n1 = bl1.fim; n1 >= bl1.ini; n1--) {
        sim[n1 + 1] = [
          dP[n1][COL_PA_NUMOF], dP[n1][COL_PA_QTDRECEBIDA], dP[n1][COL_PA_SALDOCANCELADO],
          dP[n1][COL_PA_QTDPENDENCIA], dP[n1][COL_PA_STATUSENTREGA]
        ];
      }
    }
    var antes = linhaBase;
    var depois = contarAlinhamento(sim);
    if (blocos.length && (depois.alinhadas <= antes.alinhadas || depois.deslocadas !== 0 || depois.divergentes > antes.divergentes)) {
      return {
        ok: false, abortado: true,
        erro: 'A simulação não zerou o deslocamento ou não melhorou o alinhamento. Nada foi gravado.',
        antes: antes, depois: depois, blocos: blocos
      };
    }

    // ---- amostras antes/depois para revisão ----
    function amostraDe(idx) {
      var o = sim[idx];
      var antesObj = {
        of: _str(dP[idx][COL_PA_NUMOF]), rec: _str(dP[idx][COL_PA_QTDRECEBIDA]),
        saldo: _str(dP[idx][COL_PA_SALDOCANCELADO]), pend: _str(dP[idx][COL_PA_QTDPENDENCIA]),
        status: _str(dP[idx][COL_PA_STATUSENTREGA])
      };
      var depoisObj = o ? {
        of: _str(o[0]), rec: _str(o[1]), saldo: _str(o[2]), pend: _str(o[3]), status: _str(o[4])
      } : antesObj;
      return {
        linha: idx + 1, codigo: _codKey(dP[idx][COL_PA_CODUNICO]), qtdSolicitada: dP[idx][COL_PA_QTD],
        antes: antesObj, depois: depoisObj
      };
    }
    var amostras = [];
    for (var b2 = 0; b2 < blocos.length && amostras.length < 12; b2++) {
      var i0 = blocos[b2].ini + 1;
      var f0 = blocos[b2].fim + 1;
      [i0, Math.round((i0 + f0) / 2), f0].forEach(function (idx) {
        if (amostras.length < 12 && idx >= 1 && idx < dP.length) amostras.push(amostraDe(idx));
      });
    }

    // ---- 4/5/6. gravar: backup → realinhamento → reparo ----
    var backup = null;
    var reparo = null;
    var cancelamentos = { itens: [], ignorados: [] };
    if (!simular) {
      backup = _backupBdProcessos(shP, dP);
      for (var b3 = 0; b3 < blocos.length; b3++) {
        var bl3 = blocos[b3];
        var valsOf = [], valsRec = [];
        for (var n3 = bl3.ini; n3 <= bl3.fim; n3++) {
          var src = dP[n3];
          valsOf.push([src[COL_PA_NUMOF]]);
          valsRec.push([src[COL_PA_QTDRECEBIDA], src[COL_PA_SALDOCANCELADO], src[COL_PA_QTDPENDENCIA], src[COL_PA_STATUSENTREGA]]);
        }
        shP.getRange(bl3.ini + 2, COL_PA_NUMOF + 1, valsOf.length, 1).setValues(valsOf);
        shP.getRange(bl3.ini + 2, COL_PA_QTDRECEBIDA + 1, valsRec.length, 4).setValues(valsRec);
      }
      var dP2 = shP.getDataRange().getValues();
      // ✅ P1-7: cancelamento parcial (CANCELADO + entrega) → SALDO CANCELADO.
      cancelamentos = _detectarCancelamentosParciais(dP2, somas);
      for (var c1 = 0; c1 < cancelamentos.itens.length; c1++) {
        var it = cancelamentos.itens[c1];
        var lr = it.linha;
        shP.getRange(lr, COL_PA_SALDOCANCELADO + 1).setValue(it.depois.saldo);
        shP.getRange(lr, COL_PA_QTDPENDENCIA + 1).setValue(0);
        shP.getRange(lr, COL_PA_STATUSENTREGA + 1).setValue('SALDO CANCELADO');
        shP.getRange(lr, COL_PA_STATUSEMP + 1).setValue('CANCELADO');
      }
      // Relê depois de cancelar: a régua já vê o empenho marcado.
      var dP3 = shP.getDataRange().getValues();
      var rep2 = _reparoAgregadosLinhas(dP3, somas, null);
      if (rep2.out.length) shP.getRange(2, COL_PA_QTDRECEBIDA + 1, rep2.out.length, 4).setValues(rep2.out);
      reparo = { linhasAfetadas: rep2.totalMud, amostra: rep2.amostra };
    } else {
      var simRows = [];
      for (var s2 = 0; s2 < dP.length; s2++) {
        var rowS = dP[s2].slice(0);
        if (s2 >= 1 && sim[s2]) {
          rowS[COL_PA_NUMOF] = sim[s2][0];
          rowS[COL_PA_QTDRECEBIDA] = sim[s2][1];
          rowS[COL_PA_SALDOCANCELADO] = sim[s2][2];
          rowS[COL_PA_QTDPENDENCIA] = sim[s2][3];
          rowS[COL_PA_STATUSENTREGA] = sim[s2][4];
        }
        simRows.push(rowS);
      }
      // ✅ P1-7: aplica os cancelamentos em memória ANTES do reparo.
      cancelamentos = _detectarCancelamentosParciais(simRows, somas);
      for (var c2 = 0; c2 < cancelamentos.itens.length; c2++) {
        var it2 = cancelamentos.itens[c2];
        var sr = simRows[it2.idx];
        sr[COL_PA_SALDOCANCELADO] = it2.depois.saldo;
        sr[COL_PA_QTDPENDENCIA] = 0;
        sr[COL_PA_STATUSENTREGA] = 'SALDO CANCELADO';
        sr[COL_PA_STATUSEMP] = 'CANCELADO';
      }
      var repSim = _reparoAgregadosLinhas(simRows, somas, null);
      reparo = { linhasAfetadas: repSim.totalMud, amostra: repSim.amostra };
    }

    return {
      ok: true,
      nadaFazer: (!blocos.length && !cancelamentos.itens.length),
      simulado: simular,
      gravadoEm: simular ? null : new Date().toISOString(),
      blocos: blocos,
      antes: antes,
      depois: depois,
      reparo: reparo,
      cancelamentos: cancelamentos,
      backup: backup,
      amostras: amostras,
      avisos: [
        'A detecção cobre deslocamento de UMA linha. Outros padrões abortam (sem gravar).',
        'CANCELADO com entrega parcial e empenho não marcado é padronizado para SALDO CANCELADO (P1-7).'
      ]
    };
  } catch (e) {
    return { ok: false, erro: 'Falha: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

function diagnosticoOfAbas(token) {
  if (!exigirLeitura(token).ok) return { erro: 'sem permissão' };
  var out = {
    geradoEm: new Date().toISOString(),
    processos: { totalLinhas: 0, comCodigo: 0, comOF: 0, semOF: 0, casam: 0, divergem: 0, deslocadaProximaLinha: 0, codigoInvalido: 0, faixasDeslocadas: [], amostras: [] },
    bdcad: { totalLinhas: 0, comOF: 0, semOF: 0, casam: 0, divergem: 0, codigoInvalido: 0, amostras: [] },
    qtdProcessos: { igualProprio: 0, igualProxima: 0, igualNenhum: 0, semRecebimento: 0 }
  };

  // ---- BDCAD-REC: soma por código + checagem da OF ----
  var somas = {};
  var shR = _ssSigas().getSheetByName(ABA_BDCAD_REC);
  if (shR) {
    var dR = shR.getDataRange().getValues();
    var B = out.bdcad;
    B.totalLinhas = Math.max(0, dR.length - 1);
    for (var m = 1; m < dR.length; m++) {
      var codR = _codKey(dR[m][COL_REC_CODIGO]);
      if (codR) somas[codR] = (somas[codR] || 0) + _parseQtdSeguro(dR[m][COL_REC_QTD]);
      var espR = _ofEsperadaDoCodigo(codR);
      if (!espR) { if (codR) B.codigoInvalido++; continue; }
      var ofR = _ofNormalizada(dR[m][COL_REC_OF]);
      if (!ofR) { B.semOF++; continue; }
      B.comOF++;
      if (ofR === espR) { B.casam++; continue; }
      B.divergem++;
      if (B.amostras.length < 30) {
        B.amostras.push({ linha: m + 1, codigo: codR, ofGravada: _str(dR[m][COL_REC_OF]), ofEsperada: espR, qtd: dR[m][COL_REC_QTD] });
      }
    }
  }

  // ---- BDPROCESSOS: OF esperada × OF gravada + deslocamento de QTD ----
  var shP = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
  if (shP) {
    var dP = shP.getDataRange().getValues();
    var P = out.processos, Q = out.qtdProcessos;
    P.totalLinhas = Math.max(0, dP.length - 1);
    var faixas = [];
    var faixaAberta = null;
    for (var i = 1; i < dP.length; i++) {
      var cod = _codKey(dP[i][COL_PA_CODUNICO]);
      // comparação de QTD: valor da linha × soma do próprio código × soma do próximo código
      if (cod) {
        var qtdCur = _parseQtdSeguro(dP[i][COL_PA_QTDRECEBIDA]);
        var somaProp = (cod in somas) ? somas[cod] : null;
        var codProxQ = '';
        for (var kq = i + 1; kq < dP.length; kq++) {
          var cq = _codKey(dP[kq][COL_PA_CODUNICO]);
          if (cq) { codProxQ = cq; break; }
        }
        var somaProx = codProxQ && (codProxQ in somas) ? somas[codProxQ] : null;
        if (somaProp === null && somaProx === null) Q.semRecebimento++;
        else if (somaProp !== null && qtdCur === somaProp) Q.igualProprio++;
        else if (somaProx !== null && qtdCur === somaProx) Q.igualProxima++;
        else Q.igualNenhum++;
      }
      if (!cod) continue;
      P.comCodigo++;
      var esp = _ofEsperadaDoCodigo(cod);
      if (!esp) { P.codigoInvalido++; continue; }
      var ofn = _ofNormalizada(dP[i][COL_PA_NUMOF]);
      if (!ofn) { P.semOF++; continue; }
      P.comOF++;
      if (ofn === esp) { P.casam++; continue; }
      P.divergem++;
      var proxEsp = '';
      for (var k = i + 1; k < dP.length && k <= i + 3; k++) {
        var cNext = _codKey(dP[k][COL_PA_CODUNICO]);
        if (cNext) { proxEsp = _ofEsperadaDoCodigo(cNext); break; }
      }
      var deslocada = !!(proxEsp && ofn === proxEsp);
      if (!deslocada) continue;
      P.deslocadaProximaLinha++;
      if (faixaAberta && i + 1 - faixaAberta[1] <= 2) faixaAberta[1] = i + 1;
      else { faixaAberta = [i + 1, i + 1]; faixas.push(faixaAberta); }
      if (P.amostras.length < 25) {
        P.amostras.push({
          linha: i + 1, codigo: cod,
          ofGravada: _str(dP[i][COL_PA_NUMOF]),
          ofEsperada: esp,
          ofProximaEsperada: proxEsp,
          qtdRecebida: dP[i][COL_PA_QTDRECEBIDA]
        });
      }
    }
    P.faixasDeslocadas = faixas;
  }
  return out;
}

function getDadosOfRecebimento(numOF, token) {
  if (!exigirLeitura(token).ok) return null;
  var rows = listarRecebimentos(token).filter(function(r) { return r.numOF === numOF; });
  if (!rows.length) return null;
  var r0 = rows[0];
  var lic = _mapLicitacoes();
  var pregao = '';
  for (var i = 0; i < rows.length; i++) {
    var m = lic[rows[i].codLicitacoes];
    if (m && m.pregao) { pregao = m.pregao; break; }
  }
  var empresaRef = r0.fornecedor, fornecedorNome = r0.fornecedor;
  var fs = _ssSigas().getSheetByName(ABA_BDFORNECEDORES);
  if (fs) {
    var fd = fs.getDataRange().getValues();
    for (var j = 1; j < fd.length; j++) {
      if (_str(fd[j][COL_FORN_REFERENCIA]).trim().toUpperCase() === r0.fornecedor.trim().toUpperCase()) {
        empresaRef = _str(fd[j][COL_FORN_REFERENCIA]);
        fornecedorNome = _str(fd[j][COL_FORN_NOME]);
        break;
      }
    }
  }
  return {
    numOF: numOF,
    fornecedor: r0.fornecedor,
    empresaRef: empresaRef,
    fornecedorNome: fornecedorNome,
    processo: r0.processo,
    empenho: r0.empenho,
    ataContrato: r0.ataContrato,
    pregao: pregao,
    codigoUnico: r0.codigoUnico
  };
}
function getItensOfRecebimento(numOF, token) {
  if (!exigirLeitura(token).ok) return [];
  var rows = listarRecebimentos(token).filter(function(r) { return r.numOF === numOF; });
  var lic = _mapLicitacoes();
  return rows.map(function(r) {
    var m = lic[r.codLicitacoes] || {};
    r.vUn = m.vUn || '';
    r.anvisa = m.anvisa || '';
    r.marca = m.marca || '';
    return r;
  });
}
/**
 * ✅ v2.6: grava BDCAD-REC e atualiza BDPROCESSOS com:
 *  - REGRA UNIFICADA de SALDO CANCELADO (_pendStatusSaldo);
 *  - COMPARAÇÃO EXATA do Código Único (_codKey) — zeros à esquerda preservados.
 */
function confirmarRecebimento(dados, token) {
  return _executarComLock(function () {
    return _confirmarRecebimentoSemLock(dados, token);
  }, 120000);
}
function _confirmarRecebimentoSemLock(dados, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var shRec = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    var shProc = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!shRec) return { sucesso: false, mensagem: 'Aba BDCAD-REC não encontrada' };
    if (!shProc) return { sucesso: false, mensagem: 'Aba BDPROCESSOS não encontrada' };
    var itens = dados.itens || [];
    if (!itens.length) return { sucesso: false, mensagem: 'Nenhum item para receber.' };

    // ⚡ P1-2 (1/4) — validar TODO o lote ANTES de qualquer escrita.
    // Um item inválido no meio do lote aborta a operação inteira (sem gravação parcial).
    for (var v = 0; v < itens.length; v++) {
      var iv = itens[v];
      if (!_codKey(iv.codigoUnico) || _numBR(iv.recebido) <= 0) {
        var msgInv = 'Item ' + (v + 1) + ' inválido (código único ou quantidade). Nenhum registro foi gravado.';
        registrarLog('ERRO', ator, 'confirmarRecebimento', 'ERRO', msgInv, '');
        return { sucesso: false, mensagem: msgInv };
      }
    }

    // ⚡ P1-2 (2/4) — calcular TODAS as linhas de BDCAD-REC em memória.
    var dRec = shRec.getDataRange().getValues();
    var maxId = 0;
    for (var i = 1; i < dRec.length; i++) {
      var n = Number(dRec[i][COL_REC_ID]);
      if (!isNaN(n) && n > maxId) maxId = n;
    }
    var hoje = new Date();
    var recebEm = Utilities.formatDate(hoje, Session.getScriptTimeZone(), 'dd/MM/yyyy');
    var ano = hoje.getFullYear();
    var nid = maxId;
    var resumo = [];
    var linhasRec = [];
    for (var k = 0; k < itens.length; k++) {
      var it = itens[k];
      nid++;
      linhasRec.push([
        nid,
        it.codigoUnico || '',
        dados.fornecedor || '',
        dados.empenho || '',
        dados.numOF || '',
        it.descricao || '',
        it.fEmb || '',
        _numBR(it.recebido),
        dados.nf || '',
        _numBR(it.total),
        recebEm,
        (it.pendencia != null ? it.pendencia : ''),
        ano,
        ''
      ]);
      resumo.push(it.descricao + ' (QTD ' + it.recebido + ')');
    }

    // ⚡ P1-2 (3/4) — calcular TODAS as atualizações de BDPROCESSOS em memória.
    // C49/R9 preservados: STATUS EMPENHO + _statusTravado (trava pegajosa).
    var dProc = shProc.getDataRange().getValues();
    var atualProc = {};
    for (var j = 0; j < itens.length; j++) {
      var itAtual = itens[j];
      var codUnicoExato = _codKey(itAtual.codigoUnico);
      var qtdRecebidaAgora = _numBR(itAtual.recebido);
      if (!codUnicoExato || qtdRecebidaAgora <= 0) continue;
      for (var p = 1; p < dProc.length; p++) {
        if (_codKey(dProc[p][COL_PA_CODUNICO]) === codUnicoExato) {
          var qtdPedido = _numBR(dProc[p][COL_PA_QTD]);
          var recebidaAteAgora = _numBR(dProc[p][COL_PA_QTDRECEBIDA]);
          var saldoCanc = _numBR(dProc[p][COL_PA_SALDOCANCELADO]);
          var novaRecebida = recebidaAteAgora + qtdRecebidaAgora;
          var rPS = _pendStatusSaldo(qtdPedido, novaRecebida, saldoCanc, dProc[p][COL_PA_STATUSEMP]);
          atualProc[p + 1] = [
            novaRecebida,
            rPS.pend,
            _statusTravado(String(dProc[p][COL_PA_STATUSENTREGA] || '').trim(), rPS.status)
          ];
          break;
        }
      }
    }

    // ⚡ P1-2 (4/4) — gravar em lote: 1 setValues em BDCAD-REC e 3 em BDPROCESSOS,
    // independentemente da quantidade de itens (antes: ~3 chamadas por item).
    var linhaInicial = shRec.getLastRow() + 1;
    shRec.getRange(linhaInicial, COL_REC_CODIGO + 1, linhasRec.length, 1).setNumberFormat('@');
    shRec.getRange(linhaInicial, 1, linhasRec.length, 14).setValues(linhasRec);

    var chaves = Object.keys(atualProc);
    if (chaves.length) {
      var linhas = [];
      for (var c = 0; c < chaves.length; c++) linhas.push(Number(chaves[c]));
      linhas.sort(function (a, b) { return a - b; });
      var primeiro = linhas[0], ultimo = linhas[linhas.length - 1];
      var COLS = [COL_PA_QTDRECEBIDA, COL_PA_QTDPENDENCIA, COL_PA_STATUSENTREGA];
      for (var ci = 0; ci < COLS.length; ci++) {
        var col = COLS[ci];
        var valores = [];
        for (var r = primeiro; r <= ultimo; r++) {
          var tri = atualProc[r];
          valores.push([tri ? tri[ci] : dProc[r - 1][col]]);
        }
        shProc.getRange(primeiro, col + 1, valores.length, 1).setValues(valores);
      }
    }

    registrarLog('RECEBIMENTO_CONFIRMADO', ator, 'SISTEMA', 'SUCESSO', 'OF: ' + dados.numOF + ' | NF: ' + dados.nf + ' | Itens: ' + itens.length, resumo.join(' | '));
    return {
      sucesso: true,
      mensagem: itens.length + ' item(ns) recebido(s) com sucesso e planilha BDPROCESSOS atualizada (regra SALDO CANCELADO + código exato)!'
    };
  } catch (e) {
    registrarLog('ERRO', ator, 'confirmarRecebimento', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro: ' + e.message };
  }
}
function obterAnosRecebimento(token) {
  try {
    if (!exigirLeitura(token).ok) return [];
    // ⚡ P1-1 / A2 — LEITURA POR FAIXA (modo conservador): BDPROCESSOS tem 59
    // colunas e aqui só 2 importam (NUMOF para o filtro que listarRecebimentos
    // aplica e ANOPROCESSO que é o dado). Faixa iniciada na COLUNA 1 ⇒ os
    // índices d[i][COL_PA_*] seguem válidos (R7, intocados). Resultado
    // idêntico ao de listarRecebimentos (mesmo filtro de NUMOF vazio).
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return [];
    var ultima = sh.getLastRow();
    if (ultima < 2) return [];
    var largura = Math.max(COL_PA_NUMOF, COL_PA_ANOPROCESSO) + 1;
    var d = null;
    var off = 0;
    if (sh.getMaxColumns() < largura) {
      d = sh.getDataRange().getValues(); // aba mais estreita: leitura completa
      off = 1;
    } else {
      d = sh.getRange(2, 1, ultima - 1, largura).getValues();
    }
    var set = {};
    for (var i = off; i < d.length; i++) {
      var numOF = _str(d[i][COL_PA_NUMOF]).trim();
      if (!numOF) continue;
      var ano = _str(d[i][COL_PA_ANOPROCESSO]).trim();
      if (ano) set[ano] = 1;
    }
    return Object.keys(set).sort().reverse();
  } catch (e) {
    return [];
  }
}
// ##############################################################################################
// ############ BLOCO 5: RECEBIMENTO (BACKEND) - FLUXO DE ENTRADA  - FINAL #####################
// ##############################################################################################

// ####################################################################
// ############ BLOCO 6: ITENS BR (BDBR) - CRUD #######################
// ####################################################################
/**
 * ✅ v2.8 — CRUD da aba BDBR (Catálogo de Itens de Saúde).
 * Permite: listar, buscar por ID, salvar (criar/editar) e excluir itens.
 * Regra: CODIGO BR pode ser duplicado (com aviso), mas ITEM é obrigatório.
 * Exclusão: física (apaga linha da planilha).
 */

/**
 * Lista todos os itens da aba BDBR.
 * @returns {Array} Array de objetos com os dados dos itens.
 */
function listarItensBR(token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: [] };
    var sh = _ssSigas().getSheetByName(ABA_BDBR);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDBR não encontrada.' };
    var d = sh.getDataRange().getValues();
    var itens = [];
    for (var i = 1; i < d.length; i++) {
      var row = d[i];
      if (_str(row[COL_BR_ID]).trim() === '' && _str(row[COL_BR_CODIGO]).trim() === '') continue;
      itens.push({
        id: _str(row[COL_BR_ID]),
        codigoBR: _str(row[COL_BR_CODIGO]),
        item: _str(row[COL_BR_ITEM]),
        apresentacao: _str(row[COL_BR_APRESENTACAO]),
        classificacao: _str(row[COL_BR_CLASSIFICACAO]),
        programa: _str(row[COL_BR_PROGRAMA]),
        padronizacao: _str(row[COL_BR_PADRONIZACAO]),
        brAnterior: _str(row[COL_BR_BR_ANTERIOR])
      });
    }
    return { sucesso: true, dados: itens };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao listar itens: ' + e.message };
  }
}

/**
 * Busca um item por ID.
 * @param {string|number} id - ID do item.
 * @returns {Object} Dados do item ou null se não encontrado.
 */
function buscarItemBRPorId(id, token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: null };
    var sh = _ssSigas().getSheetByName(ABA_BDBR);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDBR não encontrada.' };
    var d = sh.getDataRange().getValues();
    for (var i = 1; i < d.length; i++) {
      if (String(d[i][COL_BR_ID]) === String(id)) {
        return {
          sucesso: true,
          dados: {
            id: _str(d[i][COL_BR_ID]),
            codigoBR: _str(d[i][COL_BR_CODIGO]),
            item: _str(d[i][COL_BR_ITEM]),
            apresentacao: _str(d[i][COL_BR_APRESENTACAO]),
            classificacao: _str(d[i][COL_BR_CLASSIFICACAO]),
            programa: _str(d[i][COL_BR_PROGRAMA]),
            padronizacao: _str(d[i][COL_BR_PADRONIZACAO]),
            brAnterior: _str(d[i][COL_BR_BR_ANTERIOR])
          }
        };
      }
    }
    return { sucesso: false, mensagem: 'Item não encontrado.' };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao buscar item: ' + e.message };
  }
}

/**
 * Salva um item (cria ou edita).
 * @param {string} id - ID do item (vazio para novo).
 * @param {string} codigoBR - Código BR.
 * @param {string} item - Nome do item (obrigatório).
 * @param {string} apresentacao - Apresentação.
 * @param {string} classificacao - Classificação.
 * @param {string} programa - Programa de Saúde.
 * @param {string} padronizacao - Padronização.
 * @param {string} brAnterior - BR Anterior.
 * @param {string} token - Token de sessão.
 * @returns {Object} Resultado da operação.
 */
/**
 * Salva um item (cria ou edita).
 */
function salvarItemBR(id, codigoBR, item, apresentacao, classificacao, programa, padronizacao, brAnterior, token) {
  return _executarComLock(function () {
    return _salvarItemBRSemLock(id, codigoBR, item, apresentacao, classificacao, programa, padronizacao, brAnterior, token);
  }, 30000);
}
function _salvarItemBRSemLock(id, codigoBR, item, apresentacao, classificacao, programa, padronizacao, brAnterior, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    if (!_str(item).trim()) {
      return { sucesso: false, mensagem: 'O campo ITEM é obrigatório.' };
    }
    
    var sh = _ssSigas().getSheetByName(ABA_BDBR);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDBR não encontrada.' };
    
    var d = sh.getDataRange().getValues();
    var linha = -1;
    var ehNovo = (id === '' || id == null);
    
    var duplicatas = 0;
    for (var i = 1; i < d.length; i++) {
      var existingId = String(d[i][COL_BR_ID]);
      var existingCodigo = _str(d[i][COL_BR_CODIGO]).toUpperCase();
      
      if (!ehNovo && existingId === String(id)) {
        linha = i; // ✅ CORREÇÃO: Salva o índice do array (i), não a linha da planilha (i+1)
      }
      
      if (_str(codigoBR).trim() !== '' && existingCodigo === _str(codigoBR).toUpperCase()) {
        if (ehNovo || existingId !== String(id)) {
          duplicatas++;
        }
      }
    }
    
    var aviso = '';
    if (duplicatas > 0) {
      aviso = '⚠️ CODIGO BR "' + codigoBR + '" já existe em ' + duplicatas + ' registro(s). ';
    }
    
    var novoId = ehNovo ? _gerarProximoId(sh, COL_BR_ID) : id;
    var dados = [novoId, _str(codigoBR), _str(item), _str(apresentacao), _str(classificacao), _str(programa), _str(padronizacao), _str(brAnterior)];
    
    if (ehNovo) {
      sh.appendRow(dados);
      var estadoDepois = 'ID: ' + novoId + ' | CODIGO BR: ' + codigoBR + ' | ITEM: ' + item + ' | APRESENTAÇÃO: ' + apresentacao + ' | CLASSIFICAÇÃO: ' + classificacao + ' | PROGRAMA: ' + programa + ' | PADRONIZAÇÃO: ' + padronizacao + ' | BR ANTERIOR: ' + brAnterior;
      registrarLog('CRIAR_ITEM_BR', ator, 'salvarItemBR', 'SUCESSO', 'NOVO REGISTRO', estadoDepois);
    } else {
      if (linha === -1) return { sucesso: false, mensagem: 'Item não encontrado para edição.' };
      
      // ✅ CORREÇÃO: Usa d[linha] (que é o índice i correto) para pegar os dados ANTES
      var estadoAntes = 'ID: ' + d[linha][COL_BR_ID] + ' | CODIGO BR: ' + d[linha][COL_BR_CODIGO] + ' | ITEM: ' + d[linha][COL_BR_ITEM] + ' | APRESENTAÇÃO: ' + d[linha][COL_BR_APRESENTACAO] + ' | CLASSIFICAÇÃO: ' + d[linha][COL_BR_CLASSIFICACAO] + ' | PROGRAMA: ' + d[linha][COL_BR_PROGRAMA] + ' | PADRONIZAÇÃO: ' + d[linha][COL_BR_PADRONIZACAO] + ' | BR ANTERIOR: ' + d[linha][COL_BR_BR_ANTERIOR];
      
      sh.getRange(linha + 1, 1, 1, 8).setValues([dados]);
      
      var estadoDepois = 'ID: ' + novoId + ' | CODIGO BR: ' + codigoBR + ' | ITEM: ' + item + ' | APRESENTAÇÃO: ' + apresentacao + ' | CLASSIFICAÇÃO: ' + classificacao + ' | PROGRAMA: ' + programa + ' | PADRONIZAÇÃO: ' + padronizacao + ' | BR ANTERIOR: ' + brAnterior;
      registrarLog('EDITAR_ITEM_BR', ator, 'salvarItemBR', 'SUCESSO', estadoAntes, estadoDepois);
    }
    
    return { sucesso: true, mensagem: (aviso ? aviso : '') + 'Item salvo com sucesso.', id: novoId };
  } catch (e) {
    registrarLog('ERRO', ator, 'salvarItemBR', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao salvar item: ' + e.message };
  }
}

/**
 * Exclui um item (exclusão física).
 * @param {string|number} id - ID do item.
 * @param {string} token - Token de sessão.
 * @returns {Object} Resultado da operação.
 */
function excluirItemBR(id, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDBR);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDBR não encontrada.' };
    
    var d = sh.getDataRange().getValues();
    var linha = -1;
    var itemNome = '';
    
    for (var i = 1; i < d.length; i++) {
      if (String(d[i][COL_BR_ID]) === String(id)) {
        linha = i + 1;
        itemNome = _str(d[i][COL_BR_ITEM]);
        break;
      }
    }
    
    if (linha === -1) return { sucesso: false, mensagem: 'Item não encontrado.' };
    
    // Exclusão física
    sh.deleteRow(linha);
    registrarLog('EXCLUIR_ITEM_BR', ator, 'excluirItemBR', 'SUCESSO', id, 'ITEM: ' + itemNome);
    
    return { sucesso: true, mensagem: 'Item excluído com sucesso.' };
    
  } catch (e) {
    registrarLog('ERRO', ator, 'excluirItemBR', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao excluir item: ' + e.message };
  }
}

/**
 * Gera o próximo ID automático.
 * @param {Sheet} sh - Planilha.
 * @param {number} colIndex - Índice da coluna ID.
 * @returns {number} Próximo ID.
 */
/**
 * C12 - Gera o proximo ID numerico. Deve ser chamada dentro de
 * _executarComLock (salvarItemBR/salvarItemBDBRList) para que leitura e
 * append sejam atomicos.
 */
function _gerarProximoId(sh, colIndex) {
  var d = sh.getDataRange().getValues();
  var maxId = 0;
  for (var i = 1; i < d.length; i++) {
    var id = Number(d[i][colIndex]);
    if (!isNaN(id) && id > maxId) maxId = id;
  }
  return maxId + 1;
}
// #####################################################################
// ############ BLOCO 6: ITENS BR (BDBR) - FINAL #######################
// #####################################################################

// #####################################################################
// ############ BLOCO 7: LISTAS BDBR (BDBRList) - CRUD #################
// #####################################################################
/**
 * ✅ v2.8 — CRUD da aba BDBRList (Listas suspensas para CLASSIFICAÇÃO,
 * PROGRAMA DE SAÚDE e PADRONIZAÇÃO).
 * Regras:
 * - TIPO-LISTA pode se repetir (ex.: "CLASSIFICAÇÃO" aparece 9x);
 * - ITEM-LISTA NÃO pode se repetir dentro do mesmo TIPO-LISTA;
 * - Exclusão física (apaga linha);
 * - Ordem por ID (coluna A).
 */

/**
 * Lista todos os itens da BDBRList agrupados por TIPO-LISTA.
 * @returns {Object} {sucesso, dados:{CLASSIFICACAO:[], PROGRAMA:[], PADRONIZACAO:[]}}
 */
function listarBDBRList(token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: { CLASSIFICACAO: [], PROGRAMA: [], PADRONIZACAO: [] } };
    var sh = _ssSigas().getSheetByName(ABA_BDBR_LIST);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDBRList não encontrada.' };
    var d = sh.getDataRange().getValues();
    var grupos = { CLASSIFICACAO: [], PROGRAMA: [], PADRONIZACAO: [] };
    for (var i = 1; i < d.length; i++) {
      var tipo = _str(d[i][COL_BRL_TIPO]).trim().toUpperCase();
      var item = _str(d[i][COL_BRL_ITEM]).trim();
      if (!item) continue;
      if (tipo === 'CLASSIFICAÇÃO') grupos.CLASSIFICACAO.push({ id: _str(d[i][COL_BRL_ID]), item: item });
      else if (tipo === 'PROGRAMA DE SAÚDE') grupos.PROGRAMA.push({ id: _str(d[i][COL_BRL_ID]), item: item });
      else if (tipo === 'PADRONIZAÇÃO') grupos.PADRONIZACAO.push({ id: _str(d[i][COL_BRL_ID]), item: item });
    }
    // Ordena por ID (coluna A) — regra D4
    var porId = function (a, b) { return Number(a.id) - Number(b.id); };
    grupos.CLASSIFICACAO.sort(porId);
    grupos.PROGRAMA.sort(porId);
    grupos.PADRONIZACAO.sort(porId);
    return { sucesso: true, dados: grupos };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao listar BDBRList: ' + e.message };
  }
}

/**
 * Salva um item na BDBRList (cria ou edita).
 * Valida: ITEM-LISTA não pode duplicar dentro do mesmo TIPO-LISTA.
 */
/**
 * Salva um item na BDBRList (cria ou edita).
 */
/**
 * Salva um item na BDBRList (cria ou edita).
 */
function salvarItemBDBRList(id, tipo, item, token) {
  return _executarComLock(function () {
    return _salvarItemBDBRListSemLock(id, tipo, item, token);
  }, 30000);
}
function _salvarItemBDBRListSemLock(id, tipo, item, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    if (!_str(tipo).trim()) return { sucesso: false, mensagem: 'Tipo da lista é obrigatório.' };
    if (!_str(item).trim()) return { sucesso: false, mensagem: 'Item da lista é obrigatório.' };

    var sh = _ssSigas().getSheetByName(ABA_BDBR_LIST);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDBRList não encontrada.' };

    var d = sh.getDataRange().getValues();
    var linha = -1;
    var ehNovo = (id === '' || id == null);
    var tipoNorm = _str(tipo).trim().toUpperCase();
    var itemNorm = _str(item).trim().toUpperCase();

    var duplicatas = 0;
    for (var i = 1; i < d.length; i++) {
      var existingId = String(d[i][COL_BRL_ID]);
      var existingTipo = _str(d[i][COL_BRL_TIPO]).trim().toUpperCase();
      var existingItem = _str(d[i][COL_BRL_ITEM]).trim().toUpperCase();

      if (!ehNovo && existingId === String(id)) {
        linha = i; // ✅ CORREÇÃO: Salva o índice do array
      }

      if (existingTipo === tipoNorm && existingItem === itemNorm) {
        if (ehNovo || existingId !== String(id)) {
          duplicatas++;
        }
      }
    }

    if (duplicatas > 0) {
      return { sucesso: false, mensagem: 'ITEM-LISTA "' + item + '" já existe em ' + tipo + '.' };
    }

    var novoId = ehNovo ? _gerarProximoId(sh, COL_BRL_ID) : id;
    var dados = [novoId, _str(tipo), _str(item)];

    if (ehNovo) {
      sh.appendRow(dados);
      var estadoDepois = 'ID: ' + novoId + ' | TIPO: ' + tipo + ' | ITEM: ' + item;
      registrarLog('CRIAR_ITEM_BDBR_LIST', ator, 'salvarItemBDBRList', 'SUCESSO', 'NOVO REGISTRO', estadoDepois);
    } else {
      if (linha === -1) return { sucesso: false, mensagem: 'Item não encontrado para edição.' };
      
      // ✅ CORREÇÃO: Usa d[linha] (índice i correto)
      var estadoAntes = 'ID: ' + d[linha][COL_BRL_ID] + ' | TIPO: ' + d[linha][COL_BRL_TIPO] + ' | ITEM: ' + d[linha][COL_BRL_ITEM];
      
      sh.getRange(linha + 1, 1, 1, 3).setValues([dados]);
      
      var estadoDepois = 'ID: ' + novoId + ' | TIPO: ' + tipo + ' | ITEM: ' + item;
      registrarLog('EDITAR_ITEM_BDBR_LIST', ator, 'salvarItemBDBRList', 'SUCESSO', estadoAntes, estadoDepois);
    }

    return { sucesso: true, mensagem: 'Item salvo com sucesso.', id: novoId };
  } catch (e) {
    registrarLog('ERRO', ator, 'salvarItemBDBRList', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao salvar item: ' + e.message };
  }
}

/**
 * Exclui um item da BDBRList (exclusão física).
 */
function excluirItemBDBRList(id, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDBR_LIST);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDBRList não encontrada.' };

    var d = sh.getDataRange().getValues();
    var linha = -1;
    var itemTipo = '';
    var itemNome = '';

    for (var i = 1; i < d.length; i++) {
      if (String(d[i][COL_BRL_ID]) === String(id)) {
        linha = i + 1;
        itemTipo = _str(d[i][COL_BRL_TIPO]);
        itemNome = _str(d[i][COL_BRL_ITEM]);
        break;
      }
    }

    if (linha === -1) return { sucesso: false, mensagem: 'Item não encontrado.' };

    sh.deleteRow(linha);
    registrarLog('EXCLUIR_ITEM_BDBR_LIST', ator, 'excluirItemBDBRList', 'SUCESSO', id, 'TIPO: ' + itemTipo + ' | ITEM: ' + itemNome);

    return { sucesso: true, mensagem: 'Item excluído com sucesso.' };
  } catch (e) {
    registrarLog('ERRO', ator, 'excluirItemBDBRList', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao excluir item: ' + e.message };
  }
}
// #####################################################################
// ############ BLOCO 7: LISTAS BDBR (BDBRList) - FINAL ################
// #####################################################################

// #####################################################################
// ############ BLOCO 8: LICITAÇÕES (BDLICITAÇÕES) - INÍCIO ############
// #####################################################################
/**
 * CRUD da aba BDLICITAÇÕES (21 colunas).
 *
 * Regras de negócio:
 * - CODIGO = ATA + LOTEITEM (item normal) ou ATA + LOTEITEM + ID (prorrogado);
 * - DIASVENCER é numérico (dias até a validade); a tela exibe "VENCIDO" <= 0;
 * - SALDODEATA = QTDLICITADA − Σ(QTD dos BDPROCESSOS com o mesmo CODLIC);
 * - SITUACAO: VÁLIDA (padrão), CANCELADA e VALIDA(P) (prorrogada);
 * - a prorrogação copia os itens VÁLIDOS da ata, mantém o número da ATA,
 *   gera novo CODIGO com o ID e grava SITUACAO = VALIDA(P);
 * - exclusão por item ou por ATA; bloqueia quando há processo vinculado;
 * - ao editar ATA/LOTEITEM, o CODIGO é recalculado e o CODLIC dos processos
 *   vinculados é atualizado (antigo → novo) no mesmo lock, com log.
 */
var LIC_SITUACAO_VALIDA = 'VÁLIDA';
var LIC_SITUACAO_CANCELADA = 'CANCELADA';
var LIC_SITUACAO_PRORROGADA = 'VALIDA(P)';
var LIC_PRAZO_PADRAO = 15;
var LIC_CONSUMIDORES_PADRAO = ['CTSMC', 'S. BUCAL'];
var LIC_COTAS_PADRAO = ['PRINCIPAL', 'EXCLUSIVA', 'RESERVADA'];

/** Normaliza texto para comparação (sem acento, maiúsculo). */
function _normLic(v) {
  var s = String(v == null ? '' : v).trim().toUpperCase();
  if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return s;
}

/** Data (Date ou texto) → yyyy-MM-dd; '' quando inválida. */
function _fmtDataISO(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date && !isNaN(v.getTime())) {
    return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  var s = String(v).trim();
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  var d = _parseDataFiltroLocal(s);
  return d ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd') : '';
}

/** Data local (meia-noite) a partir de Date/texto; null quando inválida. */
function _dataLicitacao(v) {
  if (v instanceof Date && !isNaN(v.getTime())) {
    return new Date(v.getFullYear(), v.getMonth(), v.getDate());
  }
  var d = _parseDataFiltroLocal(v);
  return d ? new Date(d.getFullYear(), d.getMonth(), d.getDate()) : null;
}

/** Dias entre hoje e a validade (negativo = vencido); null sem data. */
function _calcDiasVencer(validade) {
  var d = _dataLicitacao(validade);
  if (!d) return null;
  var h = new Date();
  var hoje = new Date(h.getFullYear(), h.getMonth(), h.getDate());
  return Math.round((d.getTime() - hoje.getTime()) / 86400000);
}

/** PRAZOENTREGA: só número, normalizado para "N DIAS" (padrão 15). */
function _normalizarPrazoEntrega(v) {
  var n = parseInt(String(v == null ? '' : v).replace(/[^\d]/g, ''), 10);
  if (!isFinite(n) || n <= 0) n = LIC_PRAZO_PADRAO;
  return n + ' DIAS';
}

/** Valida o link da ata (somente http/https). */
function _validarLinkLicitacao(v) {
  var s = String(v == null ? '' : v).trim();
  if (!s) return { ok: true, valor: '' };
  if (!/^https?:\/\//i.test(s)) {
    return { ok: false, mensagem: 'O link da ata deve começar com http:// ou https://.' };
  }
  return { ok: true, valor: s };
}

/** CODIGO sem separador: ATA + LOTEITEM (+ ID quando prorrogado). */
function _gerarCodigoLicitacao(ata, loteItem, id, prorrogada) {
  var base = String(ata == null ? '' : ata).trim() + String(loteItem == null ? '' : loteItem).trim();
  if (!base) return '';
  return prorrogada ? (base + String(id == null ? '' : id).trim()) : base;
}

/**
 * Cache POR EXECUÇÃO da BDPROCESSOS. A aba tem 59 colunas e quase toda operação
 * da Licitações precisa da soma/lista de processos por CODLIC; sem cache, um
 * único request (ex.: o ciclo da suíte) fazia ~20 leituras completas da aba e
 * estourava o tempo máximo do Apps Script (6 min). Qualquer escrita que altere
 * BDPROCESSOS.CODLIC precisa chamar _invalidarCacheProcessosLicitacao().
 */
var _LIC_CACHE_PROCESSOS = null;

/** Mapa CODLIC (maiúsculo) → { soma, linhas:[{linha,id,processo}] } — 1 leitura. */
function _mapaProcessosPorCodLic() {
  if (_LIC_CACHE_PROCESSOS) return _LIC_CACHE_PROCESSOS;
  var mapa = {};
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return mapa;
    var ultima = sh.getLastRow();
    if (ultima < 2) return mapa;
    // Lê só o bloco necessário (ID..QTD): a aba tem 59 colunas e a leitura
    // completa é o gargalo. Só estas 4 colunas importam para o saldo/vínculo.
    var largura = Math.max(COL_PA_ID, COL_PA_CODLIC, COL_PA_NPROCESSO, COL_PA_QTD) + 1;
    var d = sh.getRange(2, 1, ultima - 1, largura).getValues();
    for (var i = 0; i < d.length; i++) {
      var cod = _str(d[i][COL_PA_CODLIC]).trim().toUpperCase();
      if (!cod) continue;
      if (!mapa[cod]) mapa[cod] = { soma: 0, linhas: [] };
      mapa[cod].soma += _numBR(d[i][COL_PA_QTD]);
      mapa[cod].linhas.push({ linha: i + 2, id: _str(d[i][COL_PA_ID]), processo: _str(d[i][COL_PA_NPROCESSO]) });
    }
  } catch (e) {
    // Falha de leitura não fica cacheada: a próxima chamada tenta de novo.
    Logger.log('_mapaProcessosPorCodLic: ' + e.message);
    return mapa;
  }
  _LIC_CACHE_PROCESSOS = mapa;
  return mapa;
}

/** Descarta o cache de processos (após escrita que altere BDPROCESSOS.CODLIC). */
function _invalidarCacheProcessosLicitacao() {
  _LIC_CACHE_PROCESSOS = null;
}

/** Mapa CODLIC (maiúsculo) → soma de QTD em BDPROCESSOS. */
function _somaProcessosPorCodLic() {
  var mapa = _mapaProcessosPorCodLic();
  var out = {};
  for (var k in mapa) {
    if (Object.prototype.hasOwnProperty.call(mapa, k)) out[k] = mapa[k].soma;
  }
  return out;
}

/** SALDODEATA = QTDLICITADA − soma dos processos (4 casas). */
function _calcSaldoAta(qtdLicitada, somaProcessos) {
  var saldo = _numBR(qtdLicitada) - _numBR(somaProcessos);
  return Math.round(saldo * 10000) / 10000;
}

/**
 * ⚡ L1 — processos vinculados a um item da ata (expansão da linha).
 * Lê SOMENTE 2 faixas de BDPROCESSOS (colunas 1–20 e 26–40) e monta uma matriz
 * esparsa para manter os índices d[i][COL_PA_*] literais (R7). É uma função
 * NOVA e separada: NÃO altera listarLicitacoes, prorrogarAta, saldos nem abas.
 */
function obterProcessosDaAta(codigo, token) {
  try {
    var g = exigirLeitura(token);
    if (!g.ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: [] };
    var alvo = _normLic(codigo);
    if (!alvo) return { sucesso: true, dados: [] };
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDPROCESSOS não encontrada.', dados: [] };
    var ultima = sh.getLastRow();
    if (ultima < 2) return { sucesso: true, dados: [] };
    var largura = Math.max(COL_PA_CODLIC, COL_PA_NPROCESSO, COL_PA_STATUSGERAL,
      COL_PA_STATUSTRAM, COL_PA_NUMOF, COL_PA_QTDRECEBIDA, COL_PA_QTDPENDENCIA,
      COL_PA_HISTCOBR) + 1;
    var d = null;
    if (sh.getMaxColumns() < largura) {
      d = sh.getDataRange().getValues(); // fallback conservador
    } else {
      d = [];
      for (var r = 0; r < ultima; r++) d.push(new Array(largura).fill(''));
      var faixas = [
        { ini: 0, fim: 19 },                 // A..T: CODLIC, NPROCESSO, QTD, STATUSGERAL, STATUSTRAM, NUMOF
        { ini: 25, fim: COL_PA_HISTCOBR }    // Z..AM: QTDRECEBIDA, QTDPENDENCIA, HISTCOBR
      ];
      for (var f = 0; f < faixas.length; f++) {
        var fx = faixas[f];
        var vals = sh.getRange(2, fx.ini + 1, ultima - 1, fx.fim - fx.ini + 1).getValues();
        for (var r2 = 0; r2 < vals.length; r2++) {
          for (var c = fx.ini; c <= fx.fim; c++) d[r2 + 1][c] = vals[r2][c - fx.ini];
        }
      }
    }
    var out = [];
    for (var i = 1; i < d.length; i++) {
      if (_normLic(d[i][COL_PA_CODLIC]) !== alvo) continue;
      if (_normLic(d[i][COL_PA_STATUSGERAL]) === 'CANCELADO') continue;
      if (_normLic(d[i][COL_PA_STATUSTRAM]) !== 'TRAMITADO') continue;
      out.push({
        numeroProcesso: _str(d[i][COL_PA_NPROCESSO]),
        quantidade: _numBR(d[i][COL_PA_QTD]),
        numeroOF: _str(d[i][COL_PA_NUMOF]),
        entregue: _numBR(d[i][COL_PA_QTDRECEBIDA]),
        pendente: _numBR(d[i][COL_PA_QTDPENDENCIA]),
        historico: _str(d[i][COL_PA_HISTCOBR])
      });
    }
    return { sucesso: true, dados: _ordenarProcessosPorPendencia(out) };
  } catch (e) {
    Logger.log('obterProcessosDaAta: ' + e.message);
    return { sucesso: false, mensagem: 'Erro ao ler processos: ' + e.message, dados: [] };
  }
}

// === L2 — CONTROLE PARALELO DE VALIDADE DA ATA (BdProrrogAta) ===
var PR_LIMITE_DIAS = 90;
var PR_STATUS_VALIDA = 'VALIDA';
var PR_STATUS_SOLICITAR = 'Solicitar Prorrogação';
var PR_STATUS_SOLICITADA = 'Prorrogação solicitada';
var PR_STATUS_ACEITA = 'Prorrogação Aceita';
var PR_STATUS_REJEITADA = 'Prorrogação Rejeitada';
var PR_RETORNO_PADRAO = 'Aguardando retorno do Fornecedor';

/** Data (Date do Sheets ou texto) → dd/MM/yyyy para exibição. */
function _prDataBR(v) {
  if (v instanceof Date && !isNaN(v.getTime())) {
    return Utilities.formatDate(v, Session.getScriptTimeZone(), 'dd/MM/yyyy');
  }
  var s = String(v == null ? '' : v).trim();
  var m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return m[1] + '/' + m[2] + '/' + m[3];
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return m[3] + '/' + m[2] + '/' + m[1];
  return s;
}
/** Dias corridos desde a data da solicitação (contagem dinâmica). */
function _prDiasDesde(dataBR) {
  var m = String(dataBR || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return 0;
  var d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  var h = new Date();
  h = new Date(h.getFullYear(), h.getMonth(), h.getDate());
  return Math.max(0, Math.round((h.getTime() - d.getTime()) / 86400000));
}
/**
 * ⚡ L2 — lê o controle de validade da ata para um código.
 * `diasVencer` vem da própria linha da tela (já calculada em listarLicitacoes),
 * então NÃO relê BDLICITAÇÕES. Nunca altera prorrogarAta nem saldos.
 */
function listarControleProrrogacao(codigo, diasVencer, token) {
  try {
    var g = exigirLeitura(token);
    if (!g.ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, status: '', registros: [], podeSolicitar: false };
    var alvo = _codKey(codigo); // exato, preserva zeros à esquerda (R8)
    if (!alvo) return { sucesso: true, status: '', registros: [], podeSolicitar: false };
    var sugerido = (diasVencer != null && Number(diasVencer) > PR_LIMITE_DIAS)
      ? PR_STATUS_VALIDA : PR_STATUS_SOLICITAR;
    var registros = [], status = sugerido;
    var sh = _ssSigas().getSheetByName(ABA_BDPRORROGATA);
    if (sh && sh.getLastRow() >= 2) {
      var d = sh.getRange(2, 1, sh.getLastRow() - 1, COL_PR_STATUS + 1).getValues();
      for (var i = 0; i < d.length; i++) {
        if (_codKey(d[i][COL_PR_CODIGO]) !== alvo) continue;
        var st = String(d[i][COL_PR_STATUS] || '').trim();
        if (!st) st = sugerido;
        var terminal = (st === PR_STATUS_ACEITA || st === PR_STATUS_REJEITADA);
        var dataBR = _prDataBR(d[i][COL_PR_DATA_SOLICITACAO]);
        registros.push({
          id: _str(d[i][COL_PR_ID]),
          dataSolicitacao: dataBR,
          dias: terminal ? _numBR(d[i][COL_PR_DIAS]) : _prDiasDesde(dataBR),
          retorno: _str(d[i][COL_PR_RETORNO]),
          status: st
        });
      }
      if (registros.length) status = registros[registros.length - 1].status; // mais recente
    }
    return {
      sucesso: true,
      status: status,
      registros: registros,
      podeSolicitar: (status === PR_STATUS_SOLICITAR)
    };
  } catch (e) {
    Logger.log('listarControleProrrogacao: ' + e.message);
    return { sucesso: false, mensagem: 'Erro ao ler controle de prorrogação: ' + e.message, status: '', registros: [], podeSolicitar: false };
  }
}

/** ⚡ UX — ordem por estado do cartão: vermelho (OF + pendência) → azul (sem OF) → verde (OF sem pendência); desempate por Nº Processo. */
function _ordenarProcessosPorPendencia(lista) {
  if (!Array.isArray(lista)) return lista;
  function nivel(p) {
    var temOF = !!String(p.numeroOF || '').trim();
    if (!temOF) return 1;                       // azul
    return (Number(p.pendente) > 0) ? 0 : 2;    // vermelho : verde
  }
  return lista.sort(function (a, b) {
    var la = nivel(a), lb = nivel(b);
    if (la !== lb) return la - lb;
    var na = String(a.numeroProcesso || ''), nb = String(b.numeroProcesso || '');
    return na < nb ? -1 : (na > nb ? 1 : 0);
  });
}

/**
 * ⚡ L3 (pré-carga) — detalhes de TODAS as licitações numa única chamada.
 * Evita 2 chamadas por clique: lê BDPROCESSOS e BdProrrogAta UMA vez cada e
 * devolve um mapa por código. Os índices COL_PA_* continuam literais (R7).
 */
function obterDetalhesLicacoes(codigos, diasPorCodigo, token) {
  try {
    var g = exigirLeitura(token);
    if (!g.ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, detalhes: {} };
    var lista = codigos || [];
    if (!lista.length) return { sucesso: true, detalhes: {} };
    var alvos = {};
    for (var a = 0; a < lista.length; a++) {
      var ka = _codKey(lista[a]);
      if (ka) alvos[ka] = 1;
    }
    var detalhes = {}, mapaProc = {}, mapaCtl = {};

    // 1) processos — 2 faixas de BDPROCESSOS (mesmo padrão do L1)
    var shP = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (shP && shP.getLastRow() >= 2) {
      var ultima = shP.getLastRow();
      var largura = Math.max(COL_PA_CODLIC, COL_PA_NPROCESSO, COL_PA_STATUSGERAL,
        COL_PA_STATUSTRAM, COL_PA_NUMOF, COL_PA_QTD, COL_PA_QTDRECEBIDA,
        COL_PA_QTDPENDENCIA, COL_PA_HISTCOBR) + 1;
      var d = null;
      if (shP.getMaxColumns() < largura) {
        d = shP.getDataRange().getValues();
      } else {
        d = [];
        for (var r = 0; r < ultima; r++) d.push(new Array(largura).fill(''));
        var faixas = [{ ini: 0, fim: 19 }, { ini: 25, fim: COL_PA_HISTCOBR }];
        for (var f = 0; f < faixas.length; f++) {
          var fx = faixas[f];
          var vals = shP.getRange(2, fx.ini + 1, ultima - 1, fx.fim - fx.ini + 1).getValues();
          for (var r2 = 0; r2 < vals.length; r2++) {
            for (var c = fx.ini; c <= fx.fim; c++) d[r2 + 1][c] = vals[r2][c - fx.ini];
          }
        }
      }
      for (var i = 1; i < d.length; i++) {
        var cod = _codKey(d[i][COL_PA_CODLIC]);
        if (!alvos[cod]) continue;
        if (_normLic(d[i][COL_PA_STATUSGERAL]) === 'CANCELADO') continue;
        if (_normLic(d[i][COL_PA_STATUSTRAM]) !== 'TRAMITADO') continue;
        if (!mapaProc[cod]) mapaProc[cod] = [];
        mapaProc[cod].push({
          numeroProcesso: _str(d[i][COL_PA_NPROCESSO]),
          quantidade: _numBR(d[i][COL_PA_QTD]),
          numeroOF: _str(d[i][COL_PA_NUMOF]),
          entregue: _numBR(d[i][COL_PA_QTDRECEBIDA]),
          pendente: _numBR(d[i][COL_PA_QTDPENDENCIA]),
          historico: _str(d[i][COL_PA_HISTCOBR])
        });
      }
    }

    // 2) controle de validade — 1 leitura de BdProrrogAta
    var shC = _ssSigas().getSheetByName(ABA_BDPRORROGATA);
    if (shC && shC.getLastRow() >= 2) {
      var dc = shC.getRange(2, 1, shC.getLastRow() - 1, COL_PR_STATUS + 1).getValues();
      for (var j = 0; j < dc.length; j++) {
        var cod2 = _codKey(dc[j][COL_PR_CODIGO]);
        if (!alvos[cod2]) continue;
        var st = String(dc[j][COL_PR_STATUS] || '').trim();
        var terminal = (st === PR_STATUS_ACEITA || st === PR_STATUS_REJEITADA);
        if (!mapaCtl[cod2]) mapaCtl[cod2] = [];
        mapaCtl[cod2].push({
          id: _str(dc[j][COL_PR_ID]),
          dataSolicitacao: _prDataBR(dc[j][COL_PR_DATA_SOLICITACAO]),
          dias: terminal ? _numBR(dc[j][COL_PR_DIAS]) : _prDiasDesde(_prDataBR(dc[j][COL_PR_DATA_SOLICITACAO])),
          retorno: _str(dc[j][COL_PR_RETORNO]),
          status: st
        });
      }
    }

    for (var k in alvos) {
      if (!Object.prototype.hasOwnProperty.call(alvos, k)) continue;
      var dias = (diasPorCodigo && Number(diasPorCodigo[k])) || 0;
      var sugerido = dias > PR_LIMITE_DIAS ? PR_STATUS_VALIDA : PR_STATUS_SOLICITAR;
      var regs = mapaCtl[k] || [];
      var status = regs.length ? regs[regs.length - 1].status : sugerido;
      detalhes[k] = {
        processos: _ordenarProcessosPorPendencia(mapaProc[k] || []),
        controle: { status: status, registros: regs, podeSolicitar: (status === PR_STATUS_SOLICITAR) }
      };
    }
    return { sucesso: true, detalhes: detalhes };
  } catch (e) {
    Logger.log('obterDetalhesLicacoes: ' + e.message);
    return { sucesso: false, mensagem: 'Erro: ' + e.message, detalhes: {} };
  }
}

/**
 * ⚡ L4 — gravar/editar o controle de validade da ata. SOMENTE BdProrrogAta:
 * nunca cria linha em BDLICITAÇÕES nem chama prorrogarAta.
 * dados = { codigo, id ('' = novo), status, retorno }
 */
function salvarControleProrrogacao(dados, token) {
  return _executarComLock(function () {
    return _salvarControleProrrogacaoSemLock(dados, token);
  }, 60000);
}
function _salvarControleProrrogacaoSemLock(dados, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var codigo = _codKey(dados && dados.codigo);
    if (!codigo) return { sucesso: false, mensagem: 'Código da licitação não informado.' };
    var id = _str(dados && dados.id).trim();
    var acao = _str(dados && dados.status).trim();
    var retorno = _str(dados && dados.retorno).trim();
    var sh = _ssSigas().getSheetByName(ABA_BDPRORROGATA);
    if (!sh) return { sucesso: false, mensagem: 'Aba BdProrrogAta não encontrada.' };
    var d = sh.getDataRange().getValues();
    var linhaAlt = -1;
    for (var i = 1; i < d.length; i++) {
      if (id && _str(d[i][COL_PR_ID]).trim() === id) { linhaAlt = i + 1; break; }
    }
    var hoje = new Date();
    if (linhaAlt === -1) {
      // Nova solicitação: status passa a "Prorrogação solicitada" e retorno padrão.
      if (acao !== PR_STATUS_SOLICITAR) {
        return { sucesso: false, mensagem: 'Só é possível solicitar quando o status é "Solicitar Prorrogação".' };
      }
      var novoId = _proximoIdDeValores(d, COL_PR_ID);
      var novaLinha = new Array(COL_PR_STATUS + 1).fill('');
      novaLinha[COL_PR_ID] = novoId;
      novaLinha[COL_PR_CODIGO] = codigo;
      novaLinha[COL_PR_DATA_SOLICITACAO] = hoje;
      novaLinha[COL_PR_DIAS] = 0;
      novaLinha[COL_PR_RETORNO] = PR_RETORNO_PADRAO;
      novaLinha[COL_PR_STATUS] = PR_STATUS_SOLICITADA;
      sh.appendRow(novaLinha);
      sh.getRange(sh.getLastRow(), COL_PR_DATA_SOLICITACAO + 1).setNumberFormat('dd/mm/yyyy');
      registrarLog('CONTROLE_PR_SOLICITADO', ator, 'salvarControleProrrogacao', 'SUCESSO',
        'Código: ' + codigo + ' | ID: ' + novoId, 'Status: ' + PR_STATUS_SOLICITADA);
      return { sucesso: true, mensagem: 'Solicitação registrada. Aguardando retorno do fornecedor.', id: novoId };
    }
    // Edição do retorno: aceita/rejeita congela DIAS; demais mantêm o status.
    if (acao !== PR_STATUS_ACEITA && acao !== PR_STATUS_REJEITADA && acao !== PR_STATUS_SOLICITADA) {
      return { sucesso: false, mensagem: 'Na edição, o status deve ser "Prorrogação Aceita" ou "Prorrogação Rejeitada".' };
    }
    if (!retorno) return { sucesso: false, mensagem: 'Informe o retorno do fornecedor.' };
    var dataSol = _prDataBR(d[linhaAlt - 1][COL_PR_DATA_SOLICITACAO]);
    var diasCongelados = (acao === PR_STATUS_ACEITA || acao === PR_STATUS_REJEITADA)
      ? _prDiasDesde(dataSol) : _numBR(d[linhaAlt - 1][COL_PR_DIAS]);
    sh.getRange(linhaAlt, COL_PR_DIAS + 1, 1, 3).setValues([[
      diasCongelados, retorno, acao
    ]]);
    registrarLog('CONTROLE_PR_EDITADO', ator, 'salvarControleProrrogacao', 'SUCESSO',
      'Código: ' + codigo + ' | ID: ' + id, 'Status: ' + acao + ' | Retorno: ' + retorno.substring(0, 120));
    return { sucesso: true, mensagem: 'Controle atualizado com sucesso.' };
  } catch (e) {
    registrarLog('ERRO', ator, 'salvarControleProrrogacao', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro: ' + e.message };
  }
}
/** ⚡ L4 — excluir um registro do controle (somente BdProrrogAta). */
function excluirControleProrrogacao(id, token) {
  return _executarComLock(function () {
    return _excluirControleProrrogacaoSemLock(id, token);
  }, 60000);
}
function _excluirControleProrrogacaoSemLock(id, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var alvo = _str(id).trim();
    if (!alvo) return { sucesso: false, mensagem: 'ID do controle não informado.' };
    var sh = _ssSigas().getSheetByName(ABA_BDPRORROGATA);
    if (!sh) return { sucesso: false, mensagem: 'Aba BdProrrogAta não encontrada.' };
    var d = sh.getDataRange().getValues();
    for (var i = 1; i < d.length; i++) {
      if (_str(d[i][COL_PR_ID]).trim() === alvo) {
        sh.deleteRow(i + 1);
        registrarLog('CONTROLE_PR_EXCLUIDO', ator, 'excluirControleProrrogacao', 'SUCESSO',
          'ID: ' + alvo + ' | Código: ' + _str(d[i][COL_PR_CODIGO]), '');
        return { sucesso: true, mensagem: 'Registro removido.' };
      }
    }
    return { sucesso: false, mensagem: 'Registro não encontrado.' };
  } catch (e) {
    registrarLog('ERRO', ator, 'excluirControleProrrogacao', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro: ' + e.message };
  }
}

/** Linhas de BDPROCESSOS vinculadas a um CODLIC. */
function _processosDoCodLic(codigo) {
  var alvo = String(codigo == null ? '' : codigo).trim().toUpperCase();
  if (!alvo) return [];
  var mapa = _mapaProcessosPorCodLic();
  var item = mapa[alvo];
  return (item && item.linhas) ? item.linhas.slice() : [];
}

/** Valida os campos de um item da ata. Retorna '' quando ok. */
function _validarItemLicitacao(it) {
  if (!_str(it.loteItem).trim()) return 'LOTE/ITEM é obrigatório.';
  if (!_str(it.descricao).trim()) return 'DESCRIÇÃO é obrigatória.';
  if (_numBR(it.qtdLicitada) <= 0) return 'QTD LICITADA deve ser maior que zero.';
  if (_numBR(it.valorUnitario) < 0) return 'VALOR UNITÁRIO inválido.';
  return '';
}

/** Próximo ID a partir de uma matriz já lida (evita reler a aba). */
function _proximoIdDeValores(d, colIndex) {
  var maxId = 0;
  for (var i = 1; i < d.length; i++) {
    var id = Number(d[i][colIndex]);
    if (!isNaN(id) && id > maxId) maxId = id;
  }
  return maxId + 1;
}

/** Monta a linha (21 colunas) da BDLICITAÇÕES. */
function _montarLinhaLicitacao(base, id, codigo, somas) {
  var vu = _numBR(base.valorUnitario);
  var qtd = _numBR(base.qtdLicitada);
  // ✅ P1-9: TOTAL é valor financeiro → 2 casas. V. UNIT. mantém 4 casas.
  var total = Math.round(vu * qtd * 100) / 100;
  var validade = _dataLicitacao(base.validade);
  var dias = _calcDiasVencer(validade);
  var situacao = _str(base.situacao).trim() || LIC_SITUACAO_VALIDA;
  var soma = (somas || {})[String(codigo == null ? '' : codigo).trim().toUpperCase()] || 0;
  return [
    id,
    codigo,
    validade,
    (dias == null ? '' : dias),
    _str(base.pregao).trim(),
    _normalizarPrazoEntrega(base.prazoEntrega),
    _str(base.ata).trim(),
    situacao,
    (_str(base.cota).trim() || 'PRINCIPAL'),
    _str(base.loteItem).trim(),
    _str(base.descricao).trim(),
    _str(base.classificacao).trim(),
    _str(base.anvisa).trim(),
    _str(base.marca).trim(),
    vu,
    qtd,
    total,
    _str(base.fornecedor).trim(),
    _str(base.consumidor).trim(),
    _calcSaldoAta(qtd, soma),
    _str(base.link).trim()
  ];
}

/** Lista os itens da BDLICITAÇÕES com dias e saldo calculados na leitura. */
function listarLicitacoes(token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: [] };
    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.', dados: [] };
    var d = sh.getDataRange().getValues();
    var somas = _somaProcessosPorCodLic();
    var out = [];
    for (var i = 1; i < d.length; i++) {
      var row = d[i];
      if (_str(row[COL_LIC_ID]).trim() === '' && _str(row[COL_LIC_CODIGO]).trim() === '') continue;
      var codigo = _str(row[COL_LIC_CODIGO]).trim();
      var qtd = _numBR(row[COL_LIC_QTDLICITADA]);
      var vu = _numBR(row[COL_LIC_VALORUNITARIO]);
      var soma = somas[codigo.toUpperCase()] || 0;
      out.push({
        id: _str(row[COL_LIC_ID]),
        linhaIndex: i + 1,
        codigo: codigo,
        validade: _fmtDataISO(row[COL_LIC_VALIDADE]),
        validadeBR: _fmtDataBR(row[COL_LIC_VALIDADE]),
        diasVencer: _calcDiasVencer(row[COL_LIC_VALIDADE]),
        pregao: _str(row[COL_LIC_PREGAO]),
        prazoEntrega: _str(row[COL_LIC_PRAZOENTREGA]),
        ata: _str(row[COL_LIC_ATA]),
        situacao: _str(row[COL_LIC_SITUACAO]),
        cota: _str(row[COL_LIC_COTA]),
        loteItem: _str(row[COL_LIC_LOTEITEM]),
        descricao: _str(row[COL_LIC_DESCRICAO]),
        classificacao: _str(row[COL_LIC_CLASSIFICACAO]),
        anvisa: _str(row[COL_LIC_ANVISA]),
        marca: _str(row[COL_LIC_MARCA]),
        valorUnitario: vu,
        qtdLicitada: qtd,
        valorTotal: Math.round(vu * qtd * 100) / 100,
        fornecedor: _str(row[COL_LIC_FORNECEDOR]),
        consumidor: _str(row[COL_LIC_CONSUMIDOR]),
        saldoAta: _calcSaldoAta(qtd, soma),
        link: _str(row[COL_LIC_LINK_ATA])
      });
    }
    return { sucesso: true, dados: out };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao listar licitações: ' + e.message, dados: [] };
  }
}

/**
 * ⚡ P0-2C — soma de QTD em BDPROCESSOS para UM único CODLIC.
 * Lê só 2 colunas (CODLIC e QTD) em vez do mapa completo de 9 colunas usado
 * por `listarLicitacoes`. Usado apenas pela busca de 1 item (modal de edição).
 */
function _somaProcessosPorCodLicUnico(codigo) {
  var alvo = String(codigo == null ? '' : codigo).trim().toUpperCase();
  if (!alvo) return 0;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return 0;
    var ultima = sh.getLastRow();
    if (ultima < 2) return 0;
    var n = ultima - 1;
    var cods = sh.getRange(2, COL_PA_CODLIC + 1, n, 1).getValues();
    var qtds = sh.getRange(2, COL_PA_QTD + 1, n, 1).getValues();
    var soma = 0;
    for (var i = 0; i < n; i++) {
      if (String(cods[i][0] == null ? '' : cods[i][0]).trim().toUpperCase() === alvo) soma += _parseQtdSeguro(qtds[i][0]);
    }
    return soma;
  } catch (e) {
    return 0;
  }
}

/** Busca um item da BDLICITAÇÕES por ID. ⚡ P0-2C: leitura estreita (ID → linha → 21 células). */
function buscarLicitacaoPorId(id, token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: null };
    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.', dados: null };
    var ultima = sh.getLastRow();
    if (ultima < 2) return { sucesso: false, mensagem: 'Item de licitação não encontrado.', dados: null };
    // Antes: getDataRange().getValues() lia ~53 mil células para achar 1 ID.
    var ids = sh.getRange(2, 1, ultima - 1, 1).getValues();
    var pos = -1;
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === String(id)) { pos = i + 2; break; }
    }
    if (pos < 0) return { sucesso: false, mensagem: 'Item de licitação não encontrado.', dados: null };
    var row = sh.getRange(pos, 1, 1, COL_LIC_LINK_ATA + 1).getValues()[0];
    var codigo = _str(row[COL_LIC_CODIGO]).trim();
    var qtd = _numBR(row[COL_LIC_QTDLICITADA]);
    var vu = _numBR(row[COL_LIC_VALORUNITARIO]);
    return {
      sucesso: true,
      dados: {
        id: _str(row[COL_LIC_ID]),
        linhaIndex: pos,
        codigo: codigo,
        validade: _fmtDataISO(row[COL_LIC_VALIDADE]),
        validadeBR: _fmtDataBR(row[COL_LIC_VALIDADE]),
        diasVencer: _calcDiasVencer(row[COL_LIC_VALIDADE]),
        pregao: _str(row[COL_LIC_PREGAO]),
        prazoEntrega: _str(row[COL_LIC_PRAZOENTREGA]),
        ata: _str(row[COL_LIC_ATA]),
        situacao: _str(row[COL_LIC_SITUACAO]),
        cota: _str(row[COL_LIC_COTA]),
        loteItem: _str(row[COL_LIC_LOTEITEM]),
        descricao: _str(row[COL_LIC_DESCRICAO]),
        classificacao: _str(row[COL_LIC_CLASSIFICACAO]),
        anvisa: _str(row[COL_LIC_ANVISA]),
        marca: _str(row[COL_LIC_MARCA]),
        valorUnitario: vu,
        qtdLicitada: qtd,
        valorTotal: Math.round(vu * qtd * 100) / 100,
        fornecedor: _str(row[COL_LIC_FORNECEDOR]),
        consumidor: _str(row[COL_LIC_CONSUMIDOR]),
        saldoAta: _calcSaldoAta(qtd, _somaProcessosPorCodLicUnico(codigo)),
        link: _str(row[COL_LIC_LINK_ATA])
      }
    };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao buscar item de licitação: ' + e.message, dados: null };
  }
}

/** ATAs distintas para o Select2 de prorrogação (somente com item válido). */
function obterAtasLicitacoes(token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: [] };
    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.', dados: [] };
    // ⚡ P1-1 / A3 — LEITURA POR FAIXA: 3 colunas importam (ATA, SITUACAO,
    // VALIDADE). Como ATA/SITUACAO estão à direita de VALIDADE, a largura é
    // max(SITUACAO)+1 = 8 de 21 ⇒ ~62% menos células lidas.
    var ultima = sh.getLastRow();
    if (ultima < 2) return { sucesso: true, dados: [] };
    var largura = Math.max(COL_LIC_ATA, COL_LIC_SITUACAO, COL_LIC_VALIDADE) + 1;
    var d = null;
    var off = 0;
    if (sh.getMaxColumns() < largura) {
      d = sh.getDataRange().getValues();
      off = 1;
    } else {
      d = sh.getRange(2, 1, ultima - 1, largura).getValues();
    }
    var mapa = {};
    for (var i = off; i < d.length; i++) {
      var ata = _str(d[i][COL_LIC_ATA]).trim();
      if (!ata) continue;
      var sit = _normLic(d[i][COL_LIC_SITUACAO]);
      if (sit === 'CANCELADA' || sit === 'VALIDA(P)') continue;
      if (!mapa[ata]) mapa[ata] = { ata: ata, total: 0, validade: '', validadeBR: '', temProrrogada: false };
      mapa[ata].total++;
      var iso = _fmtDataISO(d[i][COL_LIC_VALIDADE]);
      if (iso && iso > mapa[ata].validade) {
        mapa[ata].validade = iso;
        mapa[ata].validadeBR = _fmtDataBR(d[i][COL_LIC_VALIDADE]);
      }
    }
    var out = Object.keys(mapa).map(function (k) { return mapa[k]; });
    out.sort(function (a, b) { return a.ata.localeCompare(b.ata); });
    return { sucesso: true, dados: out };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao listar atas: ' + e.message, dados: [] };
  }
}

/** Opções de tela: LISTA ITEMS, fornecedores e domínios fixos. */
function obterOpcoesLicitacoes(token) {
  var vazio = { listaItens: [], fornecedores: [], consumidores: LIC_CONSUMIDORES_PADRAO.slice(), cotas: LIC_COTAS_PADRAO.slice(), situacoes: [LIC_SITUACAO_VALIDA, LIC_SITUACAO_CANCELADA, LIC_SITUACAO_PRORROGADA] };
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: vazio };
    var ss = _ssSigas();

    // LISTA ITEMS: CÓDIGO BR | ITEM/DESCRIÇÃO | CLASSIFICAÇÃO | PADRONIZAÇÃO
    var listaItens = [];
    var shLi = ss.getSheetByName(ABA_LISTA_ITEMS);
    if (shLi) {
      // ⚡ P1-1 / A4 — LEITURA POR FAIXA (4 colunas usadas).
      var uLi = shLi.getLastRow();
      var dLi = [];
      var offLi = 1;
      if (uLi >= 2) {
        var largLi = Math.max(COL_LI_CODIGO_BR, COL_LI_DESCRICAO, COL_LI_CLASSIFICACAO, COL_LI_PADRONIZACAO) + 1;
        if (shLi.getMaxColumns() < largLi) {
          dLi = shLi.getDataRange().getValues();
        } else {
          dLi = shLi.getRange(2, 1, uLi - 1, largLi).getValues();
          offLi = 0;
        }
      }
      for (var i = offLi; i < dLi.length; i++) {
        var desc = _str(dLi[i][COL_LI_DESCRICAO]).trim();
        if (!desc) continue;
        listaItens.push({
          codigoBR: _str(dLi[i][COL_LI_CODIGO_BR]).trim(),
          descricao: desc,
          classificacao: _str(dLi[i][COL_LI_CLASSIFICACAO]).trim(),
          padronizacao: _str(dLi[i][COL_LI_PADRONIZACAO]).trim()
        });
      }
      listaItens.sort(function (a, b) { return a.descricao.localeCompare(b.descricao); });
    }

    // Fornecedores por REFERENCIA.
    var fornecedores = {};
    var shF = ss.getSheetByName(ABA_BDFORNECEDORES);
    if (shF) {
      // ⚡ P1-1 / A4 — LEITURA POR FAIXA: só REFERENCIA (3 de 11 colunas).
      var uF = shF.getLastRow();
      var dF = [];
      var offF = 1;
      if (uF >= 2) {
        var largF = COL_FORN_REFERENCIA + 1;
        if (shF.getMaxColumns() < largF) {
          dF = shF.getDataRange().getValues();
        } else {
          dF = shF.getRange(2, 1, uF - 1, largF).getValues();
          offF = 0;
        }
      }
      for (var k = offF; k < dF.length; k++) {
        var ref = _str(dF[k][COL_FORN_REFERENCIA]).trim();
        if (ref) fornecedores[ref] = 1;
      }
    }

    // Consumidores/cotas: padrão + o que já existe na aba.
    var consumidores = {}, cotas = {};
    LIC_CONSUMIDORES_PADRAO.forEach(function (c) { consumidores[c] = 1; });
    LIC_COTAS_PADRAO.forEach(function (c) { cotas[c] = 1; });
    var shL = ss.getSheetByName(ABA_BDLICITACOES);
    if (shL) {
      // ⚡ P1-1 / A4 — LEITURA POR FAIXA: COTA e CONSUMIDOR (19 de 21 colunas).
      var uL = shL.getLastRow();
      var dL = [];
      var offL = 1;
      if (uL >= 2) {
        var largL = Math.max(COL_LIC_COTA, COL_LIC_CONSUMIDOR) + 1;
        if (shL.getMaxColumns() < largL) {
          dL = shL.getDataRange().getValues();
        } else {
          dL = shL.getRange(2, 1, uL - 1, largL).getValues();
          offL = 0;
        }
      }
      for (var j = offL; j < dL.length; j++) {
        var cons = _str(dL[j][COL_LIC_CONSUMIDOR]).trim();
        var cota = _str(dL[j][COL_LIC_COTA]).trim();
        if (cons) consumidores[cons] = 1;
        if (cota) cotas[cota] = 1;
      }
    }

    return {
      sucesso: true,
      dados: {
        listaItens: listaItens,
        fornecedores: Object.keys(fornecedores).sort(),
        consumidores: Object.keys(consumidores).sort(),
        cotas: Object.keys(cotas).sort(),
        situacoes: [LIC_SITUACAO_VALIDA, LIC_SITUACAO_CANCELADA, LIC_SITUACAO_PRORROGADA]
      }
    };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao carregar opções: ' + e.message, dados: vazio };
  }
}

/** Cria uma ata com vários itens (workspace "Nova Ata"). */
function salvarLicitacaoLote(dadosAta, itens, token) {
  return _executarComLock(function () {
    return _salvarLicitacaoLoteSemLock(dadosAta, itens, token);
  }, 60000);
}
function _salvarLicitacaoLoteSemLock(dadosAta, itens, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    dadosAta = dadosAta || {};
    var ata = _str(dadosAta.ata).trim();
    if (!ata) return { sucesso: false, mensagem: 'O número da ATA é obrigatório.' };
    var validade = _dataLicitacao(dadosAta.validade);
    if (!validade) return { sucesso: false, mensagem: 'Informe uma VALIDADE válida.' };
    var link = _validarLinkLicitacao(dadosAta.link);
    if (!link.ok) return { sucesso: false, mensagem: link.mensagem };
    var lista = itens || [];
    if (!lista.length) return { sucesso: false, mensagem: 'Adicione ao menos 1 item à ata.' };
    // Valida antes de abrir as abas: entrada inválida não paga leitura de planilha.
    for (var v = 0; v < lista.length; v++) {
      var erroV = _validarItemLicitacao(lista[v] || {});
      if (erroV) return { sucesso: false, mensagem: 'Item ' + (v + 1) + ': ' + erroV };
    }

    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.' };
    var d = sh.getDataRange().getValues();
    var existentes = {};
    for (var i = 1; i < d.length; i++) {
      var cod = _str(d[i][COL_LIC_CODIGO]).trim().toUpperCase();
      if (cod) existentes[cod] = true;
    }

    var proximo = _proximoIdDeValores(d, COL_LIC_ID);
    var somas = _somaProcessosPorCodLic();
    var usados = {};
    var linhas = [];
    var codigos = [];
    var prazo = _normalizarPrazoEntrega(dadosAta.prazoEntrega);

    for (var k = 0; k < lista.length; k++) {
      var it = lista[k] || {};
      var lote = _str(it.loteItem).trim();
      var novoId = proximo + k;
      var codigo = _gerarCodigoLicitacao(ata, lote, novoId, false);
      var chave = codigo.toUpperCase();
      if (existentes[chave] || usados[chave]) {
        return { sucesso: false, mensagem: 'Já existe um item com o código ' + codigo + ' nesta ata.' };
      }
      usados[chave] = true;
      linhas.push(_montarLinhaLicitacao({
        validade: validade,
        pregao: dadosAta.pregao,
        prazoEntrega: prazo,
        ata: ata,
        situacao: LIC_SITUACAO_VALIDA,
        cota: it.cota,
        loteItem: lote,
        descricao: it.descricao,
        classificacao: it.classificacao,
        anvisa: it.anvisa,
        marca: it.marca,
        valorUnitario: it.valorUnitario,
        qtdLicitada: it.qtdLicitada,
        fornecedor: it.fornecedor,
        consumidor: it.consumidor,
        link: link.valor
      }, novoId, codigo, somas));
      codigos.push(codigo);
    }

    for (var j = 0; j < linhas.length; j++) sh.appendRow(linhas[j]);
    registrarLog('CRIAR_LICITACAO_LOTE', ator, 'salvarLicitacaoLote', 'SUCESSO',
      'ATA: ' + ata + ' | ITENS: ' + linhas.length,
      'VALIDADE: ' + _fmtDataBR(validade) + ' | CÓDIGOS: ' + codigos.join(', '));
    return { sucesso: true, mensagem: linhas.length + ' item(ns) da ata ' + ata + ' cadastrado(s).', codigos: codigos };
  } catch (e) {
    registrarLog('ERRO', ator, 'salvarLicitacaoLote', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao salvar ata: ' + e.message };
  }
}

/** Cria/edita um item individual da BDLICITAÇÕES. */
function salvarLicitacao(dados, token) {
  return _executarComLock(function () {
    return _salvarLicitacaoSemLock(dados, token);
  }, 60000);
}
function _salvarLicitacaoSemLock(dados, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    dados = dados || {};
    var id = _str(dados.id).trim();
    var ehNovo = !id;
    var ata = _str(dados.ata).trim();
    if (!ata) return { sucesso: false, mensagem: 'O número da ATA é obrigatório.' };
    var validade = _dataLicitacao(dados.validade);
    if (!validade) return { sucesso: false, mensagem: 'Informe uma VALIDADE válida.' };
    var link = _validarLinkLicitacao(dados.link);
    if (!link.ok) return { sucesso: false, mensagem: link.mensagem };
    var erroItem = _validarItemLicitacao(dados);
    if (erroItem) return { sucesso: false, mensagem: erroItem };

    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.' };
    var d = sh.getDataRange().getValues();

    var linha = -1;
    var codAntigo = '';
    var situacaoAntiga = '';
    if (!ehNovo) {
      for (var i = 1; i < d.length; i++) {
        if (String(d[i][COL_LIC_ID]) === String(id)) {
          linha = i + 1;
          codAntigo = _str(d[i][COL_LIC_CODIGO]).trim();
          situacaoAntiga = _str(d[i][COL_LIC_SITUACAO]).trim();
          break;
        }
      }
      if (linha === -1) return { sucesso: false, mensagem: 'Item de licitação não encontrado para edição.' };
    }

    var idFinal = ehNovo ? _proximoIdDeValores(d, COL_LIC_ID) : id;
    var eraProrrogada = _normLic(situacaoAntiga) === 'VALIDA(P)';
    var situacaoNova = _str(dados.situacao).trim() || (eraProrrogada ? LIC_SITUACAO_PRORROGADA : LIC_SITUACAO_VALIDA);
    var ehProrrogada = eraProrrogada || _normLic(situacaoNova) === 'VALIDA(P)';
    var lote = _str(dados.loteItem).trim();
    var codNovo = _gerarCodigoLicitacao(ata, lote, idFinal, ehProrrogada);

    // Duplicidade por CODIGO (ignora a própria linha).
    for (var j = 1; j < d.length; j++) {
      if (!ehNovo && String(d[j][COL_LIC_ID]) === String(id)) continue;
      if (_str(d[j][COL_LIC_CODIGO]).trim().toUpperCase() === codNovo.toUpperCase()) {
        return { sucesso: false, mensagem: 'Já existe um item com o código ' + codNovo + '.' };
      }
    }

    // Edição de ATA/LOTEITEM: propaga o novo CODLIC para os processos vinculados.
    var processosCorrigidos = [];
    if (!ehNovo && codAntigo && codNovo && codAntigo.toUpperCase() !== codNovo.toUpperCase()) {
      var procs = _processosDoCodLic(codAntigo);
      if (procs.length) {
        var shProc = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
        if (!shProc) return { sucesso: false, mensagem: 'Aba BDPROCESSOS não encontrada para corrigir os vínculos.' };
        for (var p = 0; p < procs.length; p++) {
          shProc.getRange(procs[p].linha, COL_PA_CODLIC + 1).setValue(codNovo);
          processosCorrigidos.push(procs[p].processo || procs[p].id);
        }
        // BDPROCESSOS mudou: o cache por execução não vale mais.
        _invalidarCacheProcessosLicitacao();
      }
    }

    var somas = _somaProcessosPorCodLic();
    var linhaDados = _montarLinhaLicitacao({
      validade: validade,
      pregao: dados.pregao,
      prazoEntrega: dados.prazoEntrega,
      ata: ata,
      situacao: situacaoNova,
      cota: dados.cota,
      loteItem: lote,
      descricao: dados.descricao,
      classificacao: dados.classificacao,
      anvisa: dados.anvisa,
      marca: dados.marca,
      valorUnitario: dados.valorUnitario,
      qtdLicitada: dados.qtdLicitada,
      fornecedor: dados.fornecedor,
      consumidor: dados.consumidor,
      link: link.valor
    }, idFinal, codNovo, somas);

    if (ehNovo) {
      sh.appendRow(linhaDados);
      registrarLog('CRIAR_LICITACAO', ator, 'salvarLicitacao', 'SUCESSO', 'NOVO REGISTRO',
        'CÓDIGO: ' + codNovo + ' | ATA: ' + ata + ' | LOTE/ITEM: ' + lote);
    } else {
      sh.getRange(linha, 1, 1, COL_LIC_LINK_ATA + 1).setValues([linhaDados]);
      registrarLog('EDITAR_LICITACAO', ator, 'salvarLicitacao', 'SUCESSO',
        'CÓDIGO: ' + codAntigo + ' | ATA: ' + ata + ' | LOTE/ITEM: ' + lote,
        'CÓDIGO: ' + codNovo +
        (processosCorrigidos.length ? ' | PROCESSOS CORRIGIDOS: ' + processosCorrigidos.join(', ') : ''));
    }
    return { sucesso: true, mensagem: 'Item da ata salvo com sucesso.', id: idFinal, codigo: codNovo, processosCorrigidos: processosCorrigidos };
  } catch (e) {
    registrarLog('ERRO', ator, 'salvarLicitacao', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao salvar item da ata: ' + e.message };
  }
}

/** Exclui um item individual; bloqueia se houver processo vinculado. */
function excluirLicitacao(id, token) {
  return _executarComLock(function () {
    return _excluirLicitacaoSemLock(id, token);
  }, 60000);
}
function _excluirLicitacaoSemLock(id, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.' };
    var d = sh.getDataRange().getValues();
    for (var i = 1; i < d.length; i++) {
      if (String(d[i][COL_LIC_ID]) !== String(id)) continue;
      var codigo = _str(d[i][COL_LIC_CODIGO]).trim();
      var procs = _processosDoCodLic(codigo);
      if (procs.length) {
        return { sucesso: false, mensagem: 'Não é possível excluir: o código ' + codigo + ' está vinculado a ' + procs.length + ' processo(s).' };
      }
      var alvo = 'CÓDIGO: ' + codigo + ' | ATA: ' + _str(d[i][COL_LIC_ATA]).trim() + ' | LOTE/ITEM: ' + _str(d[i][COL_LIC_LOTEITEM]).trim();
      sh.deleteRow(i + 1);
      registrarLog('EXCLUIR_LICITACAO', ator, 'excluirLicitacao', 'SUCESSO', 'Excluído: ' + alvo, '');
      return { sucesso: true, mensagem: 'Item da ata excluído.' };
    }
    return { sucesso: false, mensagem: 'Item de licitação não encontrado.' };
  } catch (e) {
    registrarLog('ERRO', ator, 'excluirLicitacao', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao excluir item da ata: ' + e.message };
  }
}

/** Exclui TODAS as linhas de uma ATA; bloqueia se qualquer código tiver processo. */
function excluirAtaLicitacao(ata, token) {
  return _executarComLock(function () {
    return _excluirAtaLicitacaoSemLock(ata, token);
  }, 60000);
}
function _excluirAtaLicitacaoSemLock(ata, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var alvoAta = _normLic(ata);
    if (!alvoAta) return { sucesso: false, mensagem: 'Informe a ATA a excluir.' };
    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.' };
    var d = sh.getDataRange().getValues();
    var linhas = [], codigos = [], vinculados = [];
    for (var i = 1; i < d.length; i++) {
      if (_normLic(d[i][COL_LIC_ATA]) !== alvoAta) continue;
      var codigo = _str(d[i][COL_LIC_CODIGO]).trim();
      linhas.push(i + 1);
      codigos.push(codigo);
      var procs = _processosDoCodLic(codigo);
      if (procs.length) vinculados.push(codigo + ' (' + procs.length + ')');
    }
    if (!linhas.length) return { sucesso: false, mensagem: 'Nenhum item encontrado para a ATA ' + ata + '.' };
    if (vinculados.length) {
      return { sucesso: false, mensagem: 'Não é possível excluir a ATA: código(s) com processo vinculado: ' + vinculados.join(', ') + '.' };
    }
    for (var j = linhas.length - 1; j >= 0; j--) sh.deleteRow(linhas[j]);
    registrarLog('EXCLUIR_ATA_LICITACAO', ator, 'excluirAtaLicitacao', 'SUCESSO',
      'ATA: ' + ata + ' | LINHAS: ' + linhas.length, 'CÓDIGOS: ' + codigos.join(', '));
    return { sucesso: true, mensagem: 'ATA ' + ata + ' excluída (' + linhas.length + ' item(ns)).' };
  } catch (e) {
    registrarLog('ERRO', ator, 'excluirAtaLicitacao', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao excluir ATA: ' + e.message };
  }
}

/** Prorroga uma ATA: copia os itens VÁLIDOS com novo CODIGO e VALIDA(P). */
function prorrogarAta(ata, novaValidade, token) {
  return _executarComLock(function () {
    return _prorrogarAtaSemLock(ata, novaValidade, token);
  }, 60000);
}
function _prorrogarAtaSemLock(ata, novaValidade, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var alvoAta = _normLic(ata);
    if (!alvoAta) return { sucesso: false, mensagem: 'Selecione a ATA a prorrogar.' };
    var validade = _dataLicitacao(novaValidade);
    if (!validade) return { sucesso: false, mensagem: 'Informe a NOVA VALIDADE.' };
    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.' };
    var d = sh.getDataRange().getValues();

    var origens = [];
    for (var i = 1; i < d.length; i++) {
      if (_normLic(d[i][COL_LIC_ATA]) !== alvoAta) continue;
      var sit = _normLic(d[i][COL_LIC_SITUACAO]);
      if (sit === 'CANCELADA' || sit === 'VALIDA(P)') continue;
      origens.push(d[i]);
    }
    if (!origens.length) return { sucesso: false, mensagem: 'A ATA ' + ata + ' não possui itens válidos para prorrogar.' };

    var proximo = _proximoIdDeValores(d, COL_LIC_ID);
    var somas = _somaProcessosPorCodLic();
    var linhas = [], codigos = [];
    for (var k = 0; k < origens.length; k++) {
      var o = origens[k];
      var lote = _str(o[COL_LIC_LOTEITEM]).trim();
      var novoId = proximo + k;
      var codigo = _gerarCodigoLicitacao(_str(o[COL_LIC_ATA]).trim(), lote, novoId, true);
      linhas.push(_montarLinhaLicitacao({
        validade: validade,
        pregao: o[COL_LIC_PREGAO],
        prazoEntrega: o[COL_LIC_PRAZOENTREGA],
        ata: o[COL_LIC_ATA],
        situacao: LIC_SITUACAO_PRORROGADA,
        cota: o[COL_LIC_COTA],
        loteItem: lote,
        descricao: o[COL_LIC_DESCRICAO],
        classificacao: o[COL_LIC_CLASSIFICACAO],
        anvisa: o[COL_LIC_ANVISA],
        marca: o[COL_LIC_MARCA],
        valorUnitario: o[COL_LIC_VALORUNITARIO],
        qtdLicitada: o[COL_LIC_QTDLICITADA],
        fornecedor: o[COL_LIC_FORNECEDOR],
        consumidor: o[COL_LIC_CONSUMIDOR],
        link: o[COL_LIC_LINK_ATA]
      }, novoId, codigo, somas));
      codigos.push(codigo);
    }
    for (var j = 0; j < linhas.length; j++) sh.appendRow(linhas[j]);
    registrarLog('PRORROGAR_ATA', ator, 'prorrogarAta', 'SUCESSO',
      'ATA: ' + ata + ' | ITENS: ' + linhas.length,
      'NOVA VALIDADE: ' + _fmtDataBR(validade) + ' | CÓDIGOS: ' + codigos.join(', '));
    return { sucesso: true, mensagem: 'ATA ' + ata + ' prorrogada: ' + linhas.length + ' item(ns) copiado(s).', codigos: codigos };
  } catch (e) {
    registrarLog('ERRO', ator, 'prorrogarAta', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao prorrogar ATA: ' + e.message };
  }
}

/** Recalcula e regrava o SALDODEATA de todas as linhas da BDLICITAÇÕES. */
function recalcularSaldosAtas(token) {
  return _executarComLock(function () {
    return _recalcularSaldosAtasSemLock(token);
  }, 60000);
}
function _recalcularSaldosAtasSemLock(token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDLICITAÇÕES não encontrada.' };
    var d = sh.getDataRange().getValues();
    // Operação de manutenção: grava saldo em toda a aba, então lê a BDPROCESSOS
    // fresca (descarta o cache por execução).
    _invalidarCacheProcessosLicitacao();
    var somas = _somaProcessosPorCodLic();
    var alterados = 0;
    for (var i = 1; i < d.length; i++) {
      var codigo = _str(d[i][COL_LIC_CODIGO]).trim();
      if (!codigo) continue;
      var qtd = _numBR(d[i][COL_LIC_QTDLICITADA]);
      var saldo = _calcSaldoAta(qtd, somas[codigo.toUpperCase()] || 0);
      if (_numBR(d[i][COL_LIC_SALDODEATA]) !== saldo) {
        sh.getRange(i + 1, COL_LIC_SALDODEATA + 1).setValue(saldo);
        alterados++;
      }
    }
    registrarLog('RECALCULAR_SALDOS_ATAS', ator, 'recalcularSaldosAtas', 'SUCESSO', 'LINHAS: ' + (d.length - 1), 'ALTERADAS: ' + alterados);
    return { sucesso: true, mensagem: 'Saldos recalculados (' + alterados + ' linha(s) atualizada(s)).', alterados: alterados };
  } catch (e) {
    registrarLog('ERRO', ator, 'recalcularSaldosAtas', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao recalcular saldos: ' + e.message };
  }
}
// #####################################################################
// ############ BLOCO 8: LICITAÇÕES (BDLICITAÇÕES) - FINAL #############
// #####################################################################

// #####################################################################
// ############ BLOCO 9: PROCESSOS (BDPROCESSOS DE AQUISIÇÃO) - INÍCIO ##
// #####################################################################
// Aba Processos do módulo Licitações. Lê/grava SOMENTE as 22 colunas
// COL_PA_ID..COL_PA_ANOEMPENHO; as demais colunas da aba (OF/entrega/etc.)
// são tratadas pelas abas OFS/Recebimento e não são tocadas aqui.
// Padrão idêntico ao CRUD de BDLICITAÇÕES: exigirLeitura/exigirSessao,
// leitura a partir da coluna 1, _gerarProximoId, _executarComLock, registrarLog.

/** Colunas que a aba Processos lê/grava (0..22, inclui STATUS OF para exibição). */
function _procLargura_() { return COL_PA_STATUSOF + 1; }

/**
 * STATUS FINAL (col. 58) em faixa esparsa de 1 coluna — NÃO alargar a leitura
 * principal (0..22): a largura de escrita `_procLargura_()` continua 23 e as
 * colunas 22..58 são preservadas na edição (nunca lidas para reescrever aqui).
 */
function _procStatusFinalPorLinha_(sh, ultima, larguraTotal) {
  var out = [];
  try {
    if (ultima >= 2 && larguraTotal > COL_PA_STATUSFINAL) {
      var d = sh.getRange(2, COL_PA_STATUSFINAL + 1, ultima - 1, 1).getValues();
      for (var i = 0; i < d.length; i++) out.push(_str(d[i][0]).trim());
    }
  } catch (e) { out = []; }
  return out;
}

/**
 * Leitura esparsa de UMA coluna qualquer (valores crus, linhas 2..ultima).
 * Usada para DATA DE FINALIZAÇÃO (col. 49) sem alargar a leitura principal
 * 0..22 nem a largura de escrita (23) — colunas 23..58 nunca são reescritas.
 */
function _procLeColuna_(sh, ultima, colIdx) {
  var out = [];
  try {
    if (ultima >= 2 && sh.getMaxColumns() > colIdx) {
      var d = sh.getRange(2, colIdx + 1, ultima - 1, 1).getValues();
      for (var i = 0; i < d.length; i++) out.push(d[i][0]);
    }
  } catch (e) { out = []; }
  return out;
}

/**
 * CÓDIGO ÚNICO do servidor (itens NOVOS): OF com 4 dígitos COM ZEROS à
 * esquerda + item (dígitos) + ano — mesmo formato histórico das linhas
 * (`0042462024` = OF 0042 + item 46 + 2024; ver regra do `_codKey`).
 * Nunca converter para número (removeria os zeros). '' se faltar parte.
 */
function _procCodUnicoServidor_(numOF, itemStr, ano) {
  // Sequência = PRIMEIRO grupo numérico (a OF gravada pode ser "0526/2026" —
  // concatenar todos os dígitos misturaria o ano na sequência).
  var mOf = _str(numOF).match(/\d+/);
  var of = mOf ? mOf[0].slice(-4) : '';
  if (of) of = ('0000' + of).slice(-4);
  var item = _str(itemStr).replace(/\D/g, '').slice(-4);
  var anoDig = _str(ano).replace(/\D/g, '').slice(-4);
  return (of && item && anoDig) ? (of + item + anoDig) : '';
}

/**
 * Mapas de AUTONOMIA (14/12/2026): descrição (LISTA ITEMS) → Código BR
 * (LISTA ITEMS col. 0) → AUTONOMIA (CMM col. 26, chave Código BR na col. 1).
 * Índices 0-based (`COL_LI_*`/`COL_CMM_*`). Código BR é texto (zeros
 * preservados — comparação só com trim/caixa/acento via `_normLic`).
 * Sem correspondência nos mapas ⇒ valor NÃO inventado (mapas vazios/parciais).
 */
function _procMapasAutonomia_() {
  var porDescricao = {}, porBR = {};
  try {
    var ss = _ssSigas();
    var shLista = ss.getSheetByName(ABA_LISTA_ITEMS);
    if (shLista) {
      var dl = shLista.getDataRange().getValues();
      for (var i = 1; i < dl.length; i++) {
        var br = _str(dl[i][COL_LI_CODIGO_BR]).trim();
        var desc = _normLic(dl[i][COL_LI_DESCRICAO]);
        if (br && desc && !porDescricao[desc]) porDescricao[desc] = br;
      }
    }
  } catch (e) { }
  try {
    var shCmm = _ssSigas().getSheetByName(ABA_CMM);
    if (shCmm) {
      var ultima = shCmm.getLastRow();
      if (ultima >= 2 && shCmm.getMaxColumns() > COL_CMM_AUTONOMIA) {
        var codigos = shCmm.getRange(2, COL_CMM_CODBR + 1, ultima - 1, 1).getValues();
        var autos = shCmm.getRange(2, COL_CMM_AUTONOMIA + 1, ultima - 1, 1).getValues();
        for (var j = 0; j < codigos.length; j++) {
          var brC = _str(codigos[j][0]).trim();
          var autoC = _str(autos[j] && autos[j][0]).trim();
          if (brC && autoC && !porBR[_normLic(brC)]) porBR[_normLic(brC)] = autoC;
        }
      }
    }
  } catch (e) { }
  return { porDescricao: porDescricao, porBR: porBR };
}

/**
 * Resolve {autonomia, codBR} de um item: tenta o Código BR informado na CMM;
 * se não casar, resolve o BR pela descrição na LISTA ITEMS e tenta de novo.
 * Sem correspondência ⇒ autonomia '' (quem chama preserva codBR/prioridade
 * enviados — nunca grava valor inventado).
 */
function _procAutonomiaDoItem_(mapas, codBR, descricao) {
  var br = _str(codBR).trim();
  var auto = br ? (mapas.porBR[_normLic(br)] || '') : '';
  if (!auto) {
    var brLista = mapas.porDescricao[_normLic(descricao)] || '';
    if (brLista) {
      auto = mapas.porBR[_normLic(brLista)] || '';
      if (auto) br = brLista;
    }
  }
  return { autonomia: auto, codBR: br };
}

/**
 * Lista todos os processos de aquisição para a aba Processos.
 * Leitura fail-closed: sem sessão válida devolve [].
 */
function listarProcessosAquisicao(token) {
  try {
    if (!exigirLeitura(token).ok) return [];
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return [];
    var ultima = sh.getLastRow();
    if (ultima < 2) return [];
    var largura = _procLargura_();
    var d = null;
    var off = 0;
    if (sh.getMaxColumns() < largura) {
      d = sh.getDataRange().getValues();
      off = 1;
    } else {
      d = sh.getRange(2, 1, ultima - 1, largura).getValues();
    }
    var statusFinalPorLinha = (off === 0)
      ? _procStatusFinalPorLinha_(sh, ultima, sh.getMaxColumns())
      : null;
    var dataFinPorLinha = (off === 0)
      ? _procLeColuna_(sh, ultima, COL_PA_DATAFINENT)
      : null;
    var out = [];
    for (var i = 0; i < d.length; i++) {
      var r = d[i];
      var nproc = _str(r[COL_PA_NPROCESSO - off]).trim();
      var id = _str(r[COL_PA_ID - off]).trim();
      if (!nproc && !id) continue;
      out.push({
        linha: i + 2,
        id: id,
        codLic: _str(r[COL_PA_CODLIC - off]).trim(),
        codUnico: _str(r[COL_PA_CODUNICO - off]).trim(),
        ccusto: _str(r[COL_PA_CCUSTO - off]).trim(),
        nProcesso: nproc,
        ataContrato: _str(r[COL_PA_ATACONTRATO - off]).trim(),
        validadeAta: _fmtDataBR(r[COL_PA_VALIDADEATA - off]),
        fornecedor: _str(r[COL_PA_FORNECEDOR - off]).trim(),
        codBR: _str(r[COL_PA_CODBR - off]).trim(),
        item: _str(r[COL_PA_ITEM - off]).trim(),
        descricao: _str(r[COL_PA_DESCRICAO - off]).trim(),
        qtd: _str(r[COL_PA_QTD - off]).trim(),
        statusGeral: _str(r[COL_PA_STATUSGERAL - off]).trim(),
        prioridade: _str(r[COL_PA_PRIORIDADE - off]).trim(),
        statusTram: _str(r[COL_PA_STATUSTRAM - off]).trim(),
        dataTram: _fmtDataBR(r[COL_PA_DATATRAM - off]),
        dataRet: _fmtDataBR(r[COL_PA_DATARET - off]),
        empenho: _str(r[COL_PA_EMPENHO - off]).trim(),
        statusEmp: _str(r[COL_PA_STATUSEMP - off]).trim(),
        numOF: _str(r[COL_PA_NUMOF - off]).trim(),
        anoProcesso: _str(r[COL_PA_ANOPROCESSO - off]).trim(),
        anoEmpenho: _str(r[COL_PA_ANOEMPENHO - off]).trim(),
        statusOF: _str(r[COL_PA_STATUSOF - off]).trim(),
        statusFinal: off === 1
          ? _str(r[COL_PA_STATUSFINAL - off]).trim()
          : _str(statusFinalPorLinha[i] || '').trim(),
        dataFinEnt: off === 1
          ? _fmtDataBR(r[COL_PA_DATAFINENT - off])
          : _fmtDataBR(dataFinPorLinha[i])
      });
    }
    return out;
  } catch (e) {
    Logger.log('listarProcessosAquisicao: ' + e.message);
    return [];
  }
}

/**
 * Opções para o formulário de Processos: itens da ATA (BDLICITAÇÕES) e anos
 * distintos de BDPROCESSOS.COL_PA_ANOPROCESSO.
 */
function obterOpcoesProcessos(token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, itens: [], anos: [] };
    var itens = [];
    // AUTONOMIA por item: descrição da ATA → Código BR na LISTA ITEMS (col. 0)
    // → CMM (Código BR col. 1 → autonomia col. 26). Sem correspondência:
    // codigoBR/autonomia vazios (nada inventado — NÃO usar o CODIGO da ata
    // como se fosse Código BR).
    var mapasAuto = _procMapasAutonomia_();
    var shLic = _ssSigas().getSheetByName(ABA_BDLICITACOES);
    if (shLic) {
      var dl = shLic.getDataRange().getValues();
      var larguraLic = COL_LIC_LINK_ATA + 1;
      for (var i = 1; i < dl.length; i++) {
        var codigo = _str(dl[i][COL_LIC_CODIGO]).trim();
        if (!codigo) continue;
        var descLic = _str(dl[i][COL_LIC_DESCRICAO]).trim();
        var resolvido = _procAutonomiaDoItem_(mapasAuto, '', descLic);
        itens.push({
          codigo: codigo,
          codigoBR: resolvido.codBR,
          autonomia: resolvido.autonomia,
          item: _str(dl[i][COL_LIC_LOTEITEM]).trim(),
          descricao: descLic,
          ata: _str(dl[i][COL_LIC_ATA]).trim(),
          validade: _fmtDataBR(dl[i][COL_LIC_VALIDADE]),
          fornecedor: _str(dl[i][COL_LIC_FORNECEDOR]).trim(),
          qtd: _str(dl[i][COL_LIC_QTDLICITADA]).trim()
        });
      }
    }
    var anos = [];
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (sh) {
      var ultima = sh.getLastRow();
      if (ultima >= 2) {
        var largura = COL_PA_ANOPROCESSO + 1;
        var d = sh.getMaxColumns() < largura
          ? sh.getDataRange().getValues()
          : sh.getRange(2, 1, ultima - 1, largura).getValues();
        var vistos = {};
        for (var j = 0; j < d.length; j++) {
          var a = _str(d[j][COL_PA_ANOPROCESSO]).trim();
          if (a && !vistos[a]) { vistos[a] = true; anos.push(a); }
        }
      }
    }
    anos.sort();
    return { sucesso: true, itens: itens, anos: anos };
  } catch (e) {
    Logger.log('obterOpcoesProcessos: ' + e.message);
    return { sucesso: false, mensagem: e.message, itens: [], anos: [] };
  }
}

/**
 * Busca um processo por ID para edição.
 * Devolve a linha clicada EM `dados` e TODOS os itens do mesmo processo em
 * `itens`. A chave de agrupamento é APENAS nProcesso (trim + upper): o Nº do
 * Processo do SIGAS já embute o ano no formato `5800.0000.2026` (ver
 * `atualizarAnoProc`, que extrai os 4 dígitos finais), portanto distingue
 * processos diferentes. Se nProcesso estiver VAZIO, não agrupa nada — devolve
 * só a linha clicada, para nunca misturar registros sem chave.
 */
function buscarProcessoAquisicaoPorId(id, token) {
  try {
    if (!exigirLeitura(token).ok) return { sucesso: false, mensagem: MSG_LEITURA_NEGADA, dados: null, itens: [] };
    var lista = listarProcessosAquisicao(token);
    var alvo = null;
    var i = -1;
    for (i = 0; i < lista.length; i++) {
      if (String(lista[i].id) === String(id)) { alvo = lista[i]; break; }
    }
    if (!alvo) return { sucesso: false, mensagem: 'Processo não encontrado.', dados: null, itens: [] };
    var chave = _str(alvo.nProcesso).trim().toUpperCase();
    var itens = [alvo]; // item clicado primeiro = "item atual" do workspace
    if (chave) {
      for (var j = 0; j < lista.length; j++) {
        if (j === i) continue;
        if (_str(lista[j].nProcesso).trim().toUpperCase() === chave) itens.push(lista[j]);
      }
    }
    // AUTONOMIA da CMM na edição: se houver correspondência pelo Código BR
    // (ou pela descrição na LISTA), o valor da CMM prevalece no retorno —
    // a gravação em lote reaplica a mesma regra no servidor.
    try {
      var mapasEd = _procMapasAutonomia_();
      itens.forEach(function (x) {
        if (!x) return;
        var resolvidoEd = _procAutonomiaDoItem_(mapasEd, x.codBR, x.descricao);
        if (resolvidoEd.autonomia) x.prioridade = resolvidoEd.autonomia;
        if (resolvidoEd.codBR) x.codBR = resolvidoEd.codBR;
      });
    } catch (eAuto) { }
    return { sucesso: true, dados: alvo, itens: itens, nProcesso: chave, totalItens: itens.length };
  } catch (e) {
    return { sucesso: false, mensagem: e.message, dados: null, itens: [] };
  }
}

/**
 * Cria/edita um processo de aquisição. Escreve SOMENTE colunas 0..21.
 */
function salvarProcessoAquisicao(dados, token) {
  return _executarComLock(function () {
    return _salvarProcessoAquisicaoSemLock(dados, token);
  }, 60000);
}
function _salvarProcessoAquisicaoSemLock(dados, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDPROCESSOS DE AQUISIÇÃO não encontrada.' };
    var d = sh.getDataRange().getValues();
    var id = Number(dados && dados.id) || 0;
    var ehNovo = !id;
    var linha = -1;
    for (var i = 1; i < d.length; i++) {
      if (Number(d[i][COL_PA_ID]) === id) { linha = i; break; }
    }
    if (!ehNovo && linha === -1) return { sucesso: false, mensagem: 'Processo não encontrado para edição.' };
    var novoId = ehNovo ? _gerarProximoId(sh, COL_PA_ID) : id;
    // AUTONOMIA da CMM pelo Código BR (sem correspondência: mantém a enviada).
    // Item NOVO: Código Único recalculado no servidor com OF de 4 dígitos
    // com zeros (edicao preserva o código gravado — vínculo OF/Recebimento).
    var resolvidoAuto = _procAutonomiaDoItem_(_procMapasAutonomia_(), dados && dados.codBR, dados && dados.descricao);
    var codUnicoFinal = _str(dados.codUnico);
    if (ehNovo) {
      var codSrv1 = _procCodUnicoServidor_(dados.numOF, dados.item, dados.anoEmpenho || dados.anoProcesso);
      if (codSrv1) codUnicoFinal = codSrv1;
    }
    var largura = _procLargura_();
    var linhaDados = new Array(largura);
    for (var c = 0; c < largura; c++) linhaDados[c] = '';
    linhaDados[COL_PA_ID] = novoId;
    linhaDados[COL_PA_CODLIC] = _str(dados.codLic);
    linhaDados[COL_PA_CODUNICO] = codUnicoFinal;
    linhaDados[COL_PA_CCUSTO] = _str(dados.ccusto);
    linhaDados[COL_PA_NPROCESSO] = _str(dados.nProcesso);
    linhaDados[COL_PA_ATACONTRATO] = _str(dados.ataContrato);
    linhaDados[COL_PA_VALIDADEATA] = _str(dados.validadeAta);
    linhaDados[COL_PA_FORNECEDOR] = _str(dados.fornecedor);
    linhaDados[COL_PA_CODBR] = _str(resolvidoAuto.codBR || dados.codBR);
    linhaDados[COL_PA_ITEM] = _str(dados.item);
    linhaDados[COL_PA_DESCRICAO] = _str(dados.descricao);
    linhaDados[COL_PA_QTD] = _numBR(dados.qtd);
    linhaDados[COL_PA_STATUSGERAL] = _str(dados.statusGeral);
    linhaDados[COL_PA_PRIORIDADE] = resolvidoAuto.autonomia || _str(dados.prioridade);
    linhaDados[COL_PA_STATUSTRAM] = _str(dados.statusTram);
    linhaDados[COL_PA_DATATRAM] = _str(dados.dataTram);
    linhaDados[COL_PA_DATARET] = _str(dados.dataRet);
    linhaDados[COL_PA_EMPENHO] = _str(dados.empenho);
    linhaDados[COL_PA_STATUSEMP] = _str(dados.statusEmp);
    linhaDados[COL_PA_NUMOF] = _str(dados.numOF);
    linhaDados[COL_PA_ANOPROCESSO] = _str(dados.anoProcesso);
    linhaDados[COL_PA_ANOEMPENHO] = _str(dados.anoEmpenho);

    if (ehNovo) {
      sh.appendRow(linhaDados);
      registrarLog('CRIAR_PROCESSO', ator, 'salvarProcessoAquisicao', 'SUCESSO', 'NOVO REGISTRO', 'PROCESSO: ' + _str(dados.nProcesso));
    } else {
      // Preserva STATUS OF (col 22, tratado pela aba OFS) e colunas 23..58.
      linhaDados[COL_PA_STATUSOF] = d[linha][COL_PA_STATUSOF];
      for (var k = largura; k < d[linha].length; k++) linhaDados[k] = d[linha][k];
      sh.getRange(linha + 1, 1, 1, linhaDados.length).setValues([linhaDados]);
      registrarLog('EDITAR_PROCESSO', ator, 'salvarProcessoAquisicao', 'SUCESSO', 'ID: ' + id, 'PROCESSO: ' + _str(dados.nProcesso));
    }
    return { sucesso: true, mensagem: 'Processo salvo com sucesso.', id: novoId };
  } catch (e) {
    registrarLog('ERRO', ator, 'salvarProcessoAquisicao', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao salvar processo: ' + e.message };
  }
}

/**
 * Salva processo com vários itens (workspace Novo/Editar da aba Processos).
 * Modelo REAL de BDPROCESSOS: 1 linha por item (ITEM/DESCRICAO/QTD/CODUNICO
 * por linha) — itens novos viram linhas novas com o mesmo cabeçalho; o item
 * com id>0 atualiza SÓ a própria linha. Valida TODOS os itens antes de gravar
 * e preserva STATUS OF (22) e 23..58. NÃO é transação atômica (o Apps Script
 * não oferece): em falha parcial, restaura as edições já feitas e remove as
 * linhas novas (rollback best-effort por snapshot — ver
 * `_gravarProcessoLoteComRollback`).
 */
function salvarProcessoAquisicaoLote(dados, itens, token) {
  return _executarComLock(function () {
    return _salvarProcessoAquisicaoLoteSemLock(dados, itens, token);
  }, 60000);
}
function _salvarProcessoAquisicaoLoteSemLock(dados, itens, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    dados = dados || {};
    itens = itens || [];
    if (!_str(dados.nProcesso).trim()) return { sucesso: false, mensagem: 'Informe o Nº do Processo.' };
    if (!itens.length) return { sucesso: false, mensagem: 'Adicione ao menos 1 item ao processo.' };
    // Validação de TODOS os itens antes de qualquer escrita.
    var idsVistos = {}, chavesVistas = {};
    for (var v = 0; v < itens.length; v++) {
      var itV = itens[v] || {};
      var idV = Number(itV.id) || 0;
      if (idV && idsVistos[idV]) return { sucesso: false, mensagem: 'Item ' + (v + 1) + ' duplicado na lista (processo em edição repetido).' };
      if (idV) idsVistos[idV] = true;
      if (!idV && !_str(itV.item).trim() && !_str(itV.codLic).trim()) {
        return { sucesso: false, mensagem: 'Item ' + (v + 1) + ': selecione um item da ata. Nenhum registro foi gravado.' };
      }
      var chave = (_str(itV.codLic).trim().toUpperCase() + '|' + _str(itV.item).trim().toUpperCase());
      if (chave !== '|') {
        if (chavesVistas[chave]) return { sucesso: false, mensagem: 'Item ' + (v + 1) + ' duplicado na lista. Nenhum registro foi gravado.' };
        chavesVistas[chave] = true;
      }
    }

    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDPROCESSOS DE AQUISIÇÃO não encontrada.' };
    var d = sh.getDataRange().getValues();
    var linhaPorId = {};
    for (var i = 1; i < d.length; i++) {
      var idLin = Number(d[i][COL_PA_ID]);
      if (!isNaN(idLin) && idLin) linhaPorId[idLin] = i;
    }
    for (var e1 = 0; e1 < itens.length; e1++) {
      var idE = Number((itens[e1] || {}).id) || 0;
      if (idE && linhaPorId[idE] === undefined) {
        return { sucesso: false, mensagem: 'Processo não encontrado para edição (ID ' + idE + '). Nenhum registro foi gravado.' };
      }
    }

    var largura = _procLargura_();
    var proximo = _proximoIdDeValores(d, COL_PA_ID);
    // AUTONOMIA por item (não mais cabeçalho único): mapas lidos 1 vez;
    // precedência = CMM → prioridade do item → prioridade do cabeçalho.
    var mapasAutoLote = _procMapasAutonomia_();
    var novos = [], edicoes = [], ids = [];
    for (var k = 0; k < itens.length; k++) {
      var it = itens[k] || {};
      var idItem = Number(it.id) || 0;
      var ehNovo = !idItem;
      var idFinal = ehNovo ? proximo++ : idItem;
      ids.push(idFinal);
      var linhaDados = new Array(largura);
      for (var c = 0; c < largura; c++) linhaDados[c] = '';
      var resolvidoIt = _procAutonomiaDoItem_(mapasAutoLote, it.codBR, it.descricao);
      var codUnicoIt = _str(it.codUnico);
      if (ehNovo) {
        var codSrvIt = _procCodUnicoServidor_(dados.numOF, it.item, dados.anoEmpenho || dados.anoProcesso);
        if (codSrvIt) codUnicoIt = codSrvIt;
      }
      linhaDados[COL_PA_ID] = idFinal;
      linhaDados[COL_PA_CODLIC] = _str(it.codLic);
      linhaDados[COL_PA_CODUNICO] = codUnicoIt;
      linhaDados[COL_PA_CCUSTO] = _str(dados.ccusto);
      linhaDados[COL_PA_NPROCESSO] = _str(dados.nProcesso);
      linhaDados[COL_PA_ATACONTRATO] = _str(it.ataContrato);
      linhaDados[COL_PA_VALIDADEATA] = _str(it.validadeAta);
      linhaDados[COL_PA_FORNECEDOR] = _str(it.fornecedor);
      linhaDados[COL_PA_CODBR] = _str(resolvidoIt.codBR || it.codBR);
      linhaDados[COL_PA_ITEM] = _str(it.item);
      linhaDados[COL_PA_DESCRICAO] = _str(it.descricao);
      linhaDados[COL_PA_QTD] = _numBR(it.qtd);
      linhaDados[COL_PA_STATUSGERAL] = _str(dados.statusGeral);
      linhaDados[COL_PA_PRIORIDADE] = resolvidoIt.autonomia || _str(it.prioridade) || _str(dados.prioridade);
      linhaDados[COL_PA_STATUSTRAM] = _str(dados.statusTram);
      linhaDados[COL_PA_DATATRAM] = _str(dados.dataTram);
      linhaDados[COL_PA_DATARET] = _str(dados.dataRet);
      linhaDados[COL_PA_EMPENHO] = _str(dados.empenho);
      linhaDados[COL_PA_STATUSEMP] = _str(dados.statusEmp);
      linhaDados[COL_PA_NUMOF] = _str(dados.numOF);
      linhaDados[COL_PA_ANOPROCESSO] = _str(dados.anoProcesso);
      linhaDados[COL_PA_ANOEMPENHO] = _str(dados.anoEmpenho);
      if (ehNovo) {
        novos.push(linhaDados);
      } else {
        // Preserva STATUS OF (col 22) e TODAS as colunas 23..58 da linha
        // original — OFs/Recebimento intocados, inclusive COL_PA_STATUSFINAL.
        var lin = linhaPorId[idFinal];
        linhaDados[COL_PA_STATUSOF] = d[lin][COL_PA_STATUSOF];
        for (var kk = largura; kk < d[lin].length; kk++) linhaDados[kk] = d[lin][kk];
        edicoes.push({ linha: lin + 1, linhaDados: linhaDados });
      }
    }

    // Snapshot das linhas editadas (inclui STATUS OF 22 e 23..58) e da última
    // linha com dados ANTES dos appendRow — onde as linhas novas serão gravadas.
    var snapshot = edicoes.map(function (ed) { return (d[ed.linha - 1] || []).slice(); });
    var res = _gravarProcessoLoteComRollback(sh, novos, edicoes, snapshot, d.length, ator);
    if (res.erro) {
      return {
        sucesso: false,
        mensagem: 'Erro ao salvar processo (alterações revertidas): ' + res.erro.message,
        rollback: { revertidos: res.revertidos, removidos: res.removidos }
      };
    }
    registrarLog('SALVAR_PROCESSO_LOTE', ator, 'salvarProcessoAquisicaoLote', 'SUCESSO',
      'PROCESSO: ' + _str(dados.nProcesso),
      'ITENS: ' + itens.length + ' | NOVOS: ' + novos.length + ' | EDITADOS: ' + edicoes.length);
    return {
      sucesso: true,
      mensagem: itens.length + ' item(ns) do processo ' + _str(dados.nProcesso) + ' salvo(s).',
      ids: ids,
      total: itens.length
    };
  } catch (e) {
    registrarLog('ERRO', ator, 'salvarProcessoAquisicaoLote', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao salvar processo: ' + e.message };
  }
}

/**
 * GARANTIA DE FALHA PARCIAL do lote de Processos (retomada 14/12/2026).
 * Escreve novos + edições; se QUALQUER escrita falhar, restaura as edições já
 * feitas a partir do snapshot (linha original completa, com STATUS OF 22 e
 * 23..58 intactos) e remove as linhas appendadas. NÃO é transação atômica:
 * o Apps Script não oferece rollback; a garantia é best-effort e auditada.
 * `sh` é parâmetro para permitir teste com planilha falsa (PROC-02); `logFn`
 * permite suprimir o log no teste (produção usa `registrarLog`).
 * Retorna { erro, revertidos, removidos }.
 */
function _gravarProcessoLoteComRollback(sh, novos, edicoes, snapshot, linhaOriginalFim, ator, logFn) {
  var log = (typeof logFn === 'function') ? logFn : registrarLog;
  var nAppended = 0, nEdited = 0, erro = null;
  try {
    for (var i = 0; i < novos.length; i++) { sh.appendRow(novos[i]); nAppended++; }
    for (var j = 0; j < edicoes.length; j++) {
      sh.getRange(edicoes[j].linha, 1, 1, edicoes[j].linhaDados.length).setValues([edicoes[j].linhaDados]);
      nEdited++;
    }
  } catch (e) {
    erro = e;
  }
  if (!erro) return { erro: null, revertidos: 0, removidos: 0 };

  var revertidos = 0, removidos = 0;
  try {
    for (var r = 0; r < nEdited; r++) {
      var snap = snapshot[r];
      if (snap && snap.length) {
        sh.getRange(edicoes[r].linha, 1, 1, snap.length).setValues([snap]);
        revertidos++;
      }
    }
    if (nAppended > 0 && linhaOriginalFim + 1 <= sh.getMaxRows()) {
      sh.deleteRows(linhaOriginalFim + 1, nAppended);
      removidos = nAppended;
    }
    log('ERRO', ator, 'salvarProcessoAquisicaoLote', 'ROLLBACK_OK',
      'Falha: ' + erro.message, 'EDITADOS_REVERTIDOS: ' + revertidos + ' | NOVOS_REMOVIDOS: ' + removidos);
  } catch (e2) {
    log('ERRO', ator, 'salvarProcessoAquisicaoLote', 'ROLLBACK_FALHA',
      'Falha: ' + erro.message, 'Rollback: ' + e2.message + ' | EDITADOS: ' + nEdited + ' | NOVOS: ' + nAppended);
  }
  return { erro: erro, revertidos: revertidos, removidos: removidos };
}

/**
 * Exclui um processo de aquisição (exclusão física da linha).
 */
function excluirProcessoAquisicao(id, token) {
  return _executarComLock(function () {
    return _excluirProcessoAquisicaoSemLock(id, token);
  }, 60000);
}
function _excluirProcessoAquisicaoSemLock(id, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDPROCESSOS DE AQUISIÇÃO não encontrada.' };
    var d = sh.getDataRange().getValues();
    var linha = -1;
    for (var i = 1; i < d.length; i++) {
      if (Number(d[i][COL_PA_ID]) === Number(id)) { linha = i + 1; break; }
    }
    if (linha === -1) return { sucesso: false, mensagem: 'Processo não encontrado.' };
    sh.deleteRow(linha);
    registrarLog('EXCLUIR_PROCESSO', ator, 'excluirProcessoAquisicao', 'SUCESSO', String(id), 'LINHA: ' + linha);
    return { sucesso: true, mensagem: 'Processo excluído com sucesso.' };
  } catch (e) {
    registrarLog('ERRO', ator, 'excluirProcessoAquisicao', 'ERRO', e.message, '');
    return { sucesso: false, mensagem: 'Erro ao excluir processo: ' + e.message };
  }
}

// #####################################################################
// ############ BLOCO 9: PROCESSOS (BDPROCESSOS DE AQUISIÇÃO) - FINAL ###
// #####################################################################

//===MDLICITADOS.GS - FINAL ===================================================================//



