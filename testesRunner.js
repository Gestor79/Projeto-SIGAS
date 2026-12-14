//===TESTESRUNNER.GS - INICIO ===================================================================//
/**
 * SIGAS — RUNNER FATIADO DO AMBIENTE DE TESTES (Fase 2) — v1.5 (14/12/2026)
 *
 * v1.5 — Processos (2º lote): `_testesFontesFrontend_` passa a expor também
 *        `_procEhFinalizado_`, `_procParseOF_` e `_procUltimaOF_` de
 *        moduloLicitados.html, para o caso NAV-12 avaliar o código REAL do
 *        card Finalizados (col. 49) e do card Última OF. Sem mudança de contrato.
 *
 * v1.4 — Processos: `_testesFontesFrontend_` passa a expor também
 *        `_procRegistroOculto` de moduloLicitados.html, para o caso NAV-11
 *        (testesNavegador.html v1.4) avaliar o código REAL das caixas de
 *        ocultação da aba Processos. Nenhum contrato do runner mudou.
 *
 * v1.3 — C30 (P1-1): `_testesFontesFrontend_` passa a expor também
 *        `_dataFiltroCliente` e `filtrarPorDataCliente` de
 *        moduloLicitados.html, para o caso NAV-10 (testesNavegador.html v1.3)
 *        avaliar o código REAL do filtro de data no cliente. Nenhum contrato
 *        do runner mudou (mesmas chaves do boot/histórico).
 *
 * v1.2 — ISOLAMENTO SEM CÓPIA ANINHADA (correção do RUN-01). Quando o runner
 *        roda DENTRO da suíte, o SPREADSHEET_ID já é uma cópia descartável
 *        (SIGAS_TESTE_*, C48): copiar a cópia era isolamento duplo — lento,
 *        sujeito a cota/rate limit do Drive e causa provável da falha do run
 *        no fim da suíte (foi o ÚLTIMO caso do catálogo v1.16). Agora, se
 *        _MODO_PLANILHA_TEMPORARIA já é true, o run REUTILIZA a cópia
 *        vigente (copiaReutilizada:true) e nem testesFinalizar nem
 *        testesForcarLimpeza a mandam para a lixeira (quem descarta é o
 *        finally da suíte). Em produção (Web App) a cópia isolada continua
 *        sendo criada por makeCopy — C48 preservado.
 *
 * v1.1 — testarAmbiente() deixou de ser stub: devolve o contrato REAL do boot
 *        da tela (versão, usuário/permissão, planilha, abas do contrato +
 *        TESTES/TESTES_DETALHES, estado ativo, catálogo + cobertura, mapa de
 *        erros, histórico das últimas execuções, detalhes por runId e as
 *        fontes canônicas do frontend). O stub anterior devolvia
 *        versao:'TESTE-RAPIDO' e nunca chamava exigirLeitura — por isso o
 *        C04 acusava leit_guard e a tela abria vazia.
 *        Coberto pelo caso RUN-01 de testeSistema.js v1.18.
 *
 * Origem: documentacao/prompts/PROMPT_AMBIENTE_TESTES.md (§2 runner, §4 abas de histórico,
 * §5 testes de navegador, §6 tela, §7 integração) — Fase 2 aprovada.
 * A Fase 1 (testeSistema.js) mantém CATÁLOGO, MAPA DE ERROS e COBERTURA;
 * este arquivo só acrescenta o runner que executa o MESMO catálogo uma
 * fatia por chamada do navegador (evita o limite de 6 min do Apps Script)
 * e o histórico persistente TESTES/TESTES_DETALHES.
 *
 * FUNÇÕES PÚBLICAS (contratadas no _dgContratoFuncoes, grupo 'testes'):
 *   testarAmbiente(filtros, token)               — boot da tela (leitura C04).
 *   testesIniciar(modo, filtros, token)          — cria cópia isolada (C48) + estado.
 *   testesStatus(token, chave)                   — estado da execução ativa.
 *   testesExecutarProximo(runId, token, chave)   — executa UM caso do catálogo.
 *   testesFinalizar(runId, token, chave)         — consolida histórico e descarta a cópia.
 *   testesForcarLimpeza(token, chave)            — descarta cópia órfã + estado.
 *   testesRegistrarResultadosNavegador(runId, token, resultados, chave).
 *
 * REGRAS DE OURO (spec §9 / C48 / C02):
 *   1. Testes NUNCA alteram a planilha original: cada fatia roda com
 *      SPREADSHEET_ID apontando para a CÓPIA e é restaurado no finally;
 *      o histórico TESTES/TESTES_DETALHES e o LOG são gravados em
 *      estado.planilhaOriginal (aberto por ID — nunca pelo global).
 *      Se a execução já está numa cópia descartável da suíte
 *      (_MODO_PLANILHA_TEMPORARIA), essa cópia É a isolada: o run a
 *      reutiliza e quem a descarta é o finally do wrapper (v1.2).
 *   2. Toda função pública exige sessão ANTES de qualquer efeito:
 *      escritas com exigirSessao(token, PERMISSAO_ADMIN) (C02 — sem bypass
 *      do editor: quem testa via tela tem sessão ADMIN) e testarAmbiente
 *      com exigirLeitura(token) (C04 — no editor vale o proprietário).
 *   3. `chave` é parâmetro INTERNO dos testes: o RUN-01 roda um run
 *      ANINHADO com chave 'SIGAS_TESTES_ATIVO_TESTE' para nunca derrubar
 *      um run externo em andamento. O navegador não envia chave (default).
 *   4. Estado em Script Properties (SIGAS_TESTES_ATIVO), JSON compacto
 *      (limite de 9KB/valor): evidência detalhada vai para TESTES_DETALHES
 *      via appendRow, não para a propriedade.
 *   5. O lock (C12) protege só a troca de estado — NUNCA segura o lock
 *      durante a execução de um caso (o lock é do SCRIPT inteiro; segurá-lo
 *      por minutos bloquearia gravações de produção de outros usuários).
 */
var TESTES_RUNNER_VERSAO = 'v1.5';
// Chave padrão do estado ativo (ver _testesChaveEstado_ para o parâmetro interno).
var PROP_TESTES_ATIVO = 'SIGAS_TESTES_ATIVO';
var TESTES_MODO_PADRAO = 'rapido';
var TESTES_MAX_RESULTADOS_NAVEGADOR = 100;  // trava de payload do navegador
var TESTES_EVIDENCIA_MAX_CHARS = 600;       // truncagem da coluna EVIDENCIA
var TESTES_HISTORICO_MAX_LINHAS = 10;       // execuções devolvidas em testarAmbiente
var TESTES_DETALHES_MAX_LINHAS = 200;       // linhas de detalhe por runId no testarAmbiente

// ############ HELPERS DE ESTADO (Script Properties) ############

/**
 * Valida a chave interna de estado. Default = SIGAS_TESTES_ATIVO; o RUN-01
 * usa SIGAS_TESTES_ATIVO_TESTE. Qualquer outro valor é recusado (fail-closed)
 * para impedir escrita arbitrária em propriedades do script.
 */
function _testesChaveEstado_(chave) {
  var k = String(chave == null ? '' : chave).trim() || PROP_TESTES_ATIVO;
  return /^SIGAS_TESTES_ATIVO[a-zA-Z0-9_]*$/.test(k) ? k : null;
}
function _testesLerEstado_(chave) {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(chave);
    if (!raw) return null;
    var e = JSON.parse(raw);
    return (e && typeof e === 'object') ? e : null;
  } catch (err) { return null; }
}
function _testesGravarEstado_(estado, chave) {
  PropertiesService.getScriptProperties().setProperty(chave, JSON.stringify(estado));
}
function _testesLimparEstado_(chave) {
  try { PropertiesService.getScriptProperties().deleteProperty(chave); } catch (e) { }
}
/** Resposta padrão de negação (todas as funções públicas do runner). */
function _testesNegado_(g) {
  return { sucesso: false, negado: true, mensagem: (g && g.mensagem) || MSG_SESSAO_INVALIDA };
}
/** Resumo de um run a partir dos resultados acumulados. */
function _testesResumo_(e) {
  var res = { total: 0, passou: 0, falhou: 0, xfail: 0, xpasso: 0, ignorado: 0, duracaoSeg: 0, agendados: e.total, parcial: false };
  (e.resultados || []).forEach(function (r) {
    res.total++;
    if (r.status === 'PASSOU') res.passou++;
    else if (r.status === 'FALHOU') res.falhou++;
    else if (r.status === 'FALHA_CONHECIDA') res.xfail++;
    else if (r.status === 'XPASSO') res.xpasso++;
    else if (r.status === 'IGNORADO') res.ignorado++;
  });
  try { res.duracaoSeg = Math.round((new Date().getTime() - new Date(e.inicio).getTime()) / 100) / 10; } catch (err) { res.duracaoSeg = 0; }
  res.parcial = res.total < e.total;
  return res;
}

// ############ HELPERS DE HISTÓRICO (TESTES / TESTES_DETALHES) ############

/**
 * Cria TESTES e TESTES_DETALHES (com cabeçalho) se a planilha ainda não as
 * tem. São abas de HISTÓRIO criadas sob demanda — por isso fora do
 * _dgContratoAbas (o diag não pode reprovar antes do primeiro run).
 * Retorna a lista das abas recém-criadas.
 */
function _testesGarantirAbas_(planilha) {
  var criadas = [];
  var defs = [
    {
      nome: ABA_TESTES,
      cab: ['DATA', 'HORA', 'USUARIO', 'MODO', 'FILTRO', 'TOTAL', 'PASSOU', 'FALHOU',
        'XFAIL', 'XPASSO', 'IGNORADO', 'DURACAO_SEG', 'RUN_ID', 'OBSERVACAO']
    },
    {
      nome: ABA_TESTES_DETALHES,
      cab: ['RUN_ID', 'DATA', 'HORA', 'ORIGEM', 'CASE_ID', 'MODULO', 'NOME', 'STATUS',
        'SEVERIDADE', 'DURACAO_SEG', 'TOTAL', 'APROVADOS', 'CODIGO_ERRO', 'EVIDENCIA']
    }
  ];
  defs.forEach(function (d) {
    var sh = planilha.getSheetByName(d.nome);
    if (!sh) {
      planilha.insertSheet(d.nome);
      criadas.push(d.nome);
      // Aba nova: descarta o handle cacheado da planilha (28/10/2026).
      if (typeof _esquecerSsSigas === 'function') _esquecerSsSigas();
      sh = _ssSigas().getSheetByName(d.nome);
    }
    if (sh && sh.getLastRow() === 0) sh.appendRow(d.cab);
  });
  return criadas;
}
/** Grava UMA linha de caso na TESTES_DETALHES da planilhaOriginal do run. */
function _testesGravarDetalhe_(estado, l) {
  var tz = Session.getScriptTimeZone();
  var plan = SpreadsheetApp.openById(estado.planilhaOriginal);
  var sh = plan.getSheetByName(ABA_TESTES_DETALHES);
  if (!sh) { _testesGarantirAbas_(plan); sh = plan.getSheetByName(ABA_TESTES_DETALHES); }
  if (!sh) throw new Error('aba ' + ABA_TESTES_DETALHES + ' indisponível');
  var linha = [];
  linha[COL_TSTDET_RUNID] = estado.runId;
  linha[COL_TSTDET_DATA] = Utilities.formatDate(l.data, tz, 'dd/MM/yyyy');
  linha[COL_TSTDET_HORA] = Utilities.formatDate(l.data, tz, 'HH:mm:ss');
  linha[COL_TSTDET_ORIGEM] = l.origem;
  linha[COL_TSTDET_CASEID] = l.caseId;
  linha[COL_TSTDET_MODULO] = l.modulo;
  linha[COL_TSTDET_NOME] = l.nome;
  linha[COL_TSTDET_STATUS] = l.status;
  linha[COL_TSTDET_SEVERIDADE] = l.severidade;
  linha[COL_TSTDET_DURACAO] = l.duracao;
  linha[COL_TSTDET_TOTAL] = l.total;
  linha[COL_TSTDET_APROVADOS] = l.aprovados;
  linha[COL_TSTDET_CODIGO] = l.codigoErro;
  linha[COL_TSTDET_EVIDENCIA] = l.evidencia;
  sh.appendRow(linha);
}
/** Log de auditoria (C08) do ciclo do runner — vai para o LOGS vigente. */
function _testesLogRunner_(acao, email, status, detalhes) {
  registrarLog(acao, email, 'runner', status, detalhes);
}
/** Data do histórico em dd/MM/yyyy (aceita Date da planilha ou texto já formatado). */
function _testesDataBR_(v) {
  if (v == null || v === '') return '';
  if (Object.prototype.toString.call(v) === '[object Date]') {
    try { return Utilities.formatDate(v, Session.getScriptTimeZone(), 'dd/MM/yyyy'); } catch (e) { return String(v); }
  }
  return String(v);
}
/**
 * Últimas execuções da aba TESTES (mais recente primeiro). Somente LEITURA:
 * devolve [] quando a aba ainda não existe (primeiro run da planilha).
 */
function _testesLerHistorico_(planilha, max) {
  var out = [];
  if (!planilha) return out;
  var sh = null;
  try { sh = planilha.getSheetByName(ABA_TESTES); } catch (e) { sh = null; }
  if (!sh) return out;
  var d = sh.getDataRange().getValues();
  if (!d || d.length < 2) return out;
  var limite = Math.max(1, d.length - Math.max(1, Number(max) || 1));
  for (var i = d.length - 1; i >= limite; i--) {
    var r = d[i] || [];
    var runId = String(r[COL_TESTES_RUNID] || '').trim();
    if (!runId) continue;
    out.push({
      runId: runId,
      data: _testesDataBR_(r[COL_TESTES_DATA]),
      hora: String(r[COL_TESTES_HORA] || ''),
      usuario: String(r[COL_TESTES_USUARIO] || ''),
      modo: String(r[COL_TESTES_MODO] || ''),
      filtro: String(r[COL_TESTES_FILTRO] || ''),
      total: Number(r[COL_TESTES_TOTAL]) || 0,
      passou: Number(r[COL_TESTES_PASSOU]) || 0,
      falhou: Number(r[COL_TESTES_FALHOU]) || 0,
      xfail: Number(r[COL_TESTES_XFAIL]) || 0,
      xpasso: Number(r[COL_TESTES_XPASSO]) || 0,
      ignorado: Number(r[COL_TESTES_IGNORADO]) || 0,
      duracao: Number(r[COL_TESTES_DURACAO]) || 0,
      observacao: String(r[COL_TESTES_OBS] || '')
    });
  }
  return out;
}
/** Detalhes (TESTES_DETALHES) de UM runId, na ordem em que foram gravados. */
function _testesLerDetalhes_(planilha, runId, max) {
  var out = [];
  if (!planilha || !runId) return out;
  var limite = Math.max(1, Number(max) || 1);
  var sh = null;
  try { sh = planilha.getSheetByName(ABA_TESTES_DETALHES); } catch (e) { sh = null; }
  if (!sh) return out;
  var d = sh.getDataRange().getValues();
  for (var i = 1; i < d.length && out.length < limite; i++) {
    var r = d[i] || [];
    if (String(r[COL_TSTDET_RUNID] || '').trim() !== String(runId).trim()) continue;
    out.push({
      runId: String(r[COL_TSTDET_RUNID] || ''),
      caseId: String(r[COL_TSTDET_CASEID] || ''),
      modulo: String(r[COL_TSTDET_MODULO] || ''),
      nome: String(r[COL_TSTDET_NOME] || ''),
      status: String(r[COL_TSTDET_STATUS] || ''),
      severidade: String(r[COL_TSTDET_SEVERIDADE] || ''),
      duracao: Number(r[COL_TSTDET_DURACAO]) || 0,
      total: Number(r[COL_TSTDET_TOTAL]) || 0,
      aprovados: Number(r[COL_TSTDET_APROVADOS]) || 0,
      codigoErro: String(r[COL_TSTDET_CODIGO] || ''),
      origem: String(r[COL_TSTDET_ORIGEM] || ''),
      data: _testesDataBR_(r[COL_TSTDET_DATA]),
      hora: String(r[COL_TSTDET_HORA] || ''),
      evidencia: String(r[COL_TSTDET_EVIDENCIA] || '')
    });
  }
  return out;
}

// ############ FONTES DO FRONTEND (paridade com o navegador) ############

/**
 * Extrai o corpo de UMA função definida no coluna 0 de um HTML do projeto
 * (padrão dos módulos: `function nome(...) {` em linha própria). Usado para
 * mandar ao navegador a fonte CANÔNICA das funções puras de
 * moduloLicitados.html, permitindo o teste de paridade (NAV-07): se alguém
 * mudar a função no módulo, o navegador acusa a divergência em vez de
 * testar uma cópia velha. Sem extração => '' (o caso de navegador falha
 * com mensagem clara, forçando a manutenção).
 */
function _testesExtrairFuncaoHtml_(nomeArquivo, nomeFuncao) {
  try {
    var src = String(HtmlService.createTemplateFromFile(nomeArquivo).getRawContent() || '');
    var linhas = src.split('\n');
    var ini = -1, i;
    for (i = 0; i < linhas.length; i++) {
      if (linhas[i].replace(/^\s+/, '').indexOf('function ' + nomeFuncao + '(') === 0) { ini = i; break; }
    }
    if (ini === -1) return '';
    var out = [linhas[ini]];
    for (var j = ini + 1; j < linhas.length && j < ini + 120; j++) {
      if (/^function [A-Za-z0-9_]+\(/.test(linhas[j])) break;   // próxima função no coluna 0
      if (/^document\.addEventListener/.test(linhas[j])) break; // fim do bloco de funções
      out.push(linhas[j]);
    }
    return out.join('\n');
  } catch (e) { return ''; }
}
/** Fontes canônicas para o teste de paridade do navegador (NAV-07). */
function _testesFontesFrontend_() {
  // P0-6: a fonte do carregador de avatar entra no contrato de paridade
  // (o caso NAV-09 avalia o codigo REAL que vai para producao).
  // C30: os helpers do filtro de data do cliente entram no mesmo contrato
  // (o caso NAV-10 avalia o codigo REAL de moduloLicitados.html).
  // Processos: _procRegistroOculto entra no mesmo contrato
  // (o caso NAV-11 avalia o codigo REAL das caixas de ocultação).
  // Processos 2º lote: _procEhFinalizado_/_procParseOF_/_procUltimaOF_
  // (o caso NAV-12 avalia o codigo REAL dos cards Finalizados/Última OF).
  var alvos = ['esc', 'escJs', 'parseNumero', 'formatarMoedaBR', 'verificarPendEntregue', 'formatarDataDisplay', 'sigasCarregarAvatarTopo', '_dataFiltroCliente', 'filtrarPorDataCliente', '_procRegistroOculto', '_procEhFinalizado_', '_procParseOF_', '_procUltimaOF_'];
  var out = {};
  alvos.forEach(function (n) { out[n] = _testesExtrairFuncaoHtml_('moduloLicitados', n); });
  return out;
}

// ############ FUNÇÕES PÚBLICAS DO RUNNER ############

/**
 * ✅ Fase 2 — boot da tela de testes (§6/§7 da spec). Lê: versão, usuário,
 * abas (negócio do contrato + TESTES/TESTES_DETALHES), estado ativo,
 * catálogo + cobertura, mapa de erros, histórico das últimas execuções,
 * detalhes de um runId específico (filtros.runId) e as fontes canônicas do
 * frontend para o teste de paridade. Fail-closed sem sessão (C04).
 */
function testarAmbiente(filtros, token) {
  var g = exigirLeitura(token); // C04 — fail-closed ANTES de qualquer leitura
  if (!g || !g.ok) return _testesNegado_(g);

  var f = (filtros && typeof filtros === 'object') ? filtros : {};
  var runId = String(f.runId || '').trim();
  var cat = testesCatalogo_() || [];
  var cov = _testesCobertura_(cat);

  // Mapa de erros em formato de tabela (a tela não conhece as chaves internas).
  var mapaErros = [];
  var chaves = Object.keys(TESTES_MAPA_ERROS || {}).sort();
  for (var m = 0; m < chaves.length; m++) {
    var e = TESTES_MAPA_ERROS[chaves[m]] || {};
    mapaErros.push({ codigo: chaves[m], causa: e.causa || '', correcao: e.correcao || '', arquivo: e.arquivo || '' });
  }

  var versao = '';
  try { versao = (typeof obterConstanteGlobal === 'function') ? String(obterConstanteGlobal() || '') : ''; } catch (eVer) { versao = ''; }

  var planilha = { id: String(SPREADSHEET_ID || ''), nome: '' };
  var plan = null;
  try {
    plan = _ssSigas();
    planilha.nome = plan.getName();
  } catch (ePlan) {
    planilha.nome = '(planilha indisponível: ' + ePlan.message + ')';
  }

  // Abas: contrato de negócio (C40) + as duas de histórico do runner.
  var nomes = [];
  try { (_dgContratoAbas() || []).forEach(function (c) { nomes.push(c.nome); }); } catch (eAb) { }
  nomes.push(ABA_TESTES);
  nomes.push(ABA_TESTES_DETALHES);
  var abas = nomes.map(function (nome) {
    var presente = !!(plan && plan.getSheetByName(nome));
    return { nome: nome, presente: presente, historico: (nome === ABA_TESTES || nome === ABA_TESTES_DETALHES) };
  });

  // Estado ativo (Properties) — só o resumo; o detalhe sai de TESTES_DETALHES.
  var chave = _testesChaveEstado_(f.chave);
  var estado = chave ? _testesLerEstado_(chave) : null;
  var estadoAtivo = null;
  if (estado && estado.status === 'ATIVO') {
    estadoAtivo = {
      runId: estado.runId, modo: estado.modo, filtroModulo: estado.filtroModulo,
      usuario: estado.usuario, inicio: estado.inicio, indice: estado.indice,
      total: estado.total, nomeCopia: estado.nomeCopia, resumo: _testesResumo_(estado)
    };
  }

  var resp = {
    sucesso: true,
    versao: versao,
    versaoSuite: (typeof TESTES_VERSAO !== 'undefined') ? TESTES_VERSAO : '',
    versaoRunner: (typeof TESTES_RUNNER_VERSAO !== 'undefined') ? TESTES_RUNNER_VERSAO : '',
    usuario: g.email || '',
    permissao: g.permissao || '',
    via: g.via || '',
    planilha: planilha,
    abas: abas,
    estadoAtivo: estadoAtivo,
    catalogo: {
      total: cat.length,
      cobertura: { total: cov.total, pct: cov.pct, faltam: cov.faltam, cobertas: cov.cobertas },
      casos: cat.map(function (c) {
        return { id: c.id, modulo: c.modulo, nome: c.nome, severidade: c.severidade, modo: c.modo, codigoErro: c.codigoErro };
      })
    },
    mapaErros: mapaErros,
    historico: _testesLerHistorico_(plan, TESTES_HISTORICO_MAX_LINHAS),
    fontesFrontend: _testesFontesFrontend_()
  };
  if (runId) resp.historicoDetalhes = _testesLerDetalhes_(plan, runId, TESTES_DETALHES_MAX_LINHAS);
  return resp;
}

/**
 * ✅ Fase 2 (§2) — inicia uma execução FATIADA: valida permissão, recusa se
 * já houver execução ativa, cria a CÓPIA isolada da planilha (C48), garante
 * as abas de histórico na ORIGINAL e registra o estado em Properties.
 * filtros: { modulo?: 'MODULO', chave?: 'SIGAS_TESTES_ATIVO*' (interno) }.
 */
function testesIniciar(modo, filtros, token) {
  var g = exigirSessao(token, PERMISSAO_ADMIN); // C02 — antes de QUALQUER efeito
  if (!g.ok) return _testesNegado_(g);
  var m = (String(modo || TESTES_MODO_PADRAO).trim().toLowerCase() === 'completo') ? 'completo' : 'rapido';
  var f = (filtros && typeof filtros === 'object') ? filtros : {};
  var k = _testesChaveEstado_(f.chave);
  if (!k) return { sucesso: false, mensagem: 'Chave interna de estado inválida.' };
  var filtroModulo = String(f.modulo || '').trim();
  return _executarComLock(function () {
    var ativo = _testesLerEstado_(k);
    if (ativo && ativo.status === 'ATIVO') {
      return {
        sucesso: false, execucaoAtiva: true, runId: ativo.runId, indice: ativo.indice, total: ativo.total,
        mensagem: 'Já existe uma execução ativa (' + ativo.runId + ', ' + ativo.indice + '/' + ativo.total +
          '). Conclua-a na tela ou use "Forçar limpeza".'
      };
    }
    var cat = testesCatalogo_() || [];
    if (!cat || !cat.length) { return { sucesso: false, mensagem: 'Catálogo vazio.' }; }
    if (m === 'rapido') cat = cat.filter(function (c) { return c.modo === 'rapido'; });
    if (filtroModulo) cat = cat.filter(function (c) { return c.modulo === filtroModulo; });
    if (!cat.length) {
      return { sucesso: false, mensagem: 'Nenhum caso do catálogo para o modo "' + m + '"' + (filtroModulo ? ' e módulo "' + filtroModulo + '"' : '') + '.' };
    }
    var agora = new Date();
    var tz = Session.getScriptTimeZone();
    var runId = 'RUN-' + Utilities.formatDate(agora, tz, 'yyyyMMdd-HHmmss') +
      '-' + String(Math.floor(Math.random() * 9000) + 1000);
    var nomeCopia = 'SIGAS_TESTE_RUN_' + runId;
    // v1.2: dentro da suíte a planilha vigente JÁ é uma cópia descartável
    // (SIGAS_TESTE_*, C48). Copiar de novo é isolamento duplo — custa tempo,
    // consome cota do Drive e foi o que derrubou o RUN-01 ao fim da suíte.
    var jaIsolado = (typeof _MODO_PLANILHA_TEMPORARIA !== 'undefined') && _MODO_PLANILHA_TEMPORARIA === true;
    var copiaId = '';
    var copiaReutilizada = false;
    if (jaIsolado) {
      copiaId = String(SPREADSHEET_ID);
      copiaReutilizada = true;
      nomeCopia = 'SIGAS_TESTE_SUITE_' + runId;
    } else {
      try {
        copiaId = DriveApp.getFileById(SPREADSHEET_ID).makeCopy(nomeCopia).getId();
      } catch (eCopia) {
        return { sucesso: false, mensagem: 'Falha ao criar a cópia isolada: ' + eCopia.message };
      }
    }
    var criadas = [];
    try {
      // Histórico do run vai para a ORIGINAL vigente (na suíte isso é a cópia
      // da suíte — a planilha de produção jamais recebe histórico de teste).
      criadas = _testesGarantirAbas_(_ssSigas());
    } catch (eAbas) {
      if (!copiaReutilizada) { try { DriveApp.getFileById(copiaId).setTrashed(true); } catch (e2) { } }
      return { sucesso: false, mensagem: 'Falha ao preparar as abas de histórico: ' + eAbas.message };
    }
    var estado = {
      runId: runId, usuario: g.email, permissao: g.permissao,
      inicio: agora.toISOString(), modo: m, filtroModulo: filtroModulo,
      planilhaOriginal: SPREADSHEET_ID, planilhaTeste: copiaId, nomeCopia: nomeCopia,
      copiaReutilizada: copiaReutilizada,
      ids: cat.map(function (c) { return c.id; }),
      indice: 0, total: cat.length, status: 'ATIVO', resultados: [], navegadorGravados: 0
    };
    _testesGravarEstado_(estado, k);
    _testesLogRunner_('TESTES_INICIAR', g.email, 'SUCESSO',
      'runId=' + runId + ' modo=' + m + ' filtro=' + (filtroModulo || '-') +
      ' total=' + cat.length + ' copia=' + nomeCopia + (copiaReutilizada ? ' (reutilizada da suite)' : ''));
    return {
      sucesso: true, runId: runId, total: cat.length, modo: m, copiaId: copiaId,
      copiaReutilizada: copiaReutilizada,
      casos: cat.map(function (c) { return { id: c.id, modulo: c.modulo, nome: c.nome }; }),
      abasCriadas: criadas
    };
  });
}

/**
 * ✅ Fase 2 — estado da execução ativa (botão "Retomar" da tela quando a
 * aba fechou no meio da suíte). Exige ADMIN (o estado contém e-mails e IDs).
 */
function testesStatus(token, chave) {
  var g = exigirSessao(token, PERMISSAO_ADMIN); // C02
  if (!g.ok) return _testesNegado_(g);
  var k = _testesChaveEstado_(chave);
  if (!k) return { sucesso: false, mensagem: 'Chave interna de estado inválida.' };
  var e = _testesLerEstado_(k);
  if (!e) return { sucesso: true, execucaoAtiva: false };
  return {
    sucesso: true, execucaoAtiva: e.status === 'ATIVO', runId: e.runId, modo: e.modo,
    filtroModulo: e.filtroModulo, usuario: e.usuario, inicio: e.inicio,
    indice: e.indice, total: e.total, status: e.status, nomeCopia: e.nomeCopia,
    ultimo: (e.resultados && e.resultados.length) ? e.resultados[e.resultados.length - 1] : null
  };
}

/**
 * ✅ Fase 2 (§2) — executa UM caso do catálogo (a próxima fatia) na cópia
 * isolada, grava a linha de resultado em TESTES_DETALHES (na ORIGINAL do
 * run) e avança o índice. Se a gravação do detalhe falhar, o índice NÃO
 * avança (repetir a chamada é seguro).
 */
function testesExecutarProximo(runId, token, chave) {
  var g = exigirSessao(token, PERMISSAO_ADMIN); // C02
  if (!g.ok) return _testesNegado_(g);
  var k = _testesChaveEstado_(chave);
  if (!k) return { sucesso: false, mensagem: 'Chave interna de estado inválida.' };
  var e = _testesLerEstado_(k);
  if (!e || String(e.runId) !== String(runId)) {
    return { sucesso: false, mensagem: 'Execução "' + runId + '" não encontrada. Use testesStatus ou "Forçar limpeza".' };
  }
  if (e.status !== 'ATIVO') return { sucesso: false, mensagem: 'Execução já finalizada (' + e.status + ').' };
  if (e.indice >= e.total) return { sucesso: true, concluido: true, indice: e.indice, total: e.total, resultado: null };
  var id = e.ids[e.indice];
  var def = null;
  var cat = testesCatalogo_();
  for (var i = 0; i < cat.length; i++) { if (cat[i].id === id) { def = cat[i]; break; } }
  if (!def) {
    return { sucesso: false, mensagem: 'Caso "' + id + '" não está mais no catálogo — finalize a execução e corrija o catálogo.' };
  }

  // Execução da fatia com a CÓPIA vigente; restaura SPREADSHEET_ID e os
  // marcadores C48 SEMPRE no finally (regra de ouro da spec §9).
  var rel = _novoRelatorioTeste();
  var iniMs = new Date().getTime();
  var snapshotId = SPREADSHEET_ID;
  var modoAntes = _MODO_PLANILHA_TEMPORARIA;
  var origemAntes = _PLANILHA_TESTE_ORIGINAL_ID;
  try {
    SPREADSHEET_ID = e.planilhaTeste;
    _MODO_PLANILHA_TEMPORARIA = true;
    _PLANILHA_TESTE_ORIGINAL_ID = e.planilhaOriginal;
    _testesRodarCaso_(def, rel);
  } finally {
    SPREADSHEET_ID = snapshotId;
    _MODO_PLANILHA_TEMPORARIA = modoAntes;
    _PLANILHA_TESTE_ORIGINAL_ID = origemAntes;
  }
  var dur = Math.round((new Date().getTime() - iniMs) / 100) / 10;
  var registro = rel.casos.length ? rel.casos[rel.casos.length - 1] : {
    id: def.id, modulo: def.modulo, nome: def.nome, status: 'FALHOU', severidade: def.severidade,
    duracao: dur, total: 0, aprovados: 0, codigoErro: def.codigoErro
  };
  var evidencia = rel.detalhes.filter(function (d) { return d.status !== 'OK'; })
    .map(function (d) { return '[' + d.status + '] ' + d.desc; }).join(' | ');
  if (evidencia.length > TESTES_EVIDENCIA_MAX_CHARS) evidencia = evidencia.substring(0, TESTES_EVIDENCIA_MAX_CHARS) + '…';

  try {
    _testesGravarDetalhe_(e, {
      origem: 'CATALOGO', caseId: registro.id, modulo: registro.modulo, nome: registro.nome,
      status: registro.status, severidade: registro.severidade, duracao: registro.duracao,
      total: registro.total, aprovados: registro.aprovados, codigoErro: registro.codigoErro,
      evidencia: evidencia, data: new Date()
    });
  } catch (eDet) {
    return {
      sucesso: false, falhaGravacao: true,
      mensagem: 'Caso "' + registro.id + '" executado, mas a gravação em ' + ABA_TESTES_DETALHES +
        ' falhou: ' + eDet.message + ' (o índice NÃO avançou — repetir a chamada é seguro).'
    };
  }
  e.resultados.push({ id: registro.id, status: registro.status, duracao: registro.duracao, total: registro.total, aprovados: registro.aprovados });
  e.indice++;
  _testesGravarEstado_(e, k);
  return {
    sucesso: true, resultado: registro, evidencia: evidencia,
    indice: e.indice, total: e.total, concluido: (e.indice >= e.total)
  };
}

/**
 * ✅ Fase 2 (§2/§4) — consolida o run: grava a linha resumo na TESTES da
 * ORIGINAL do run, descarta a cópia (C48; exceto quando ela é a cópia
 * reutilizada da suíte, que pertence ao wrapper) e remove o estado ativo.
 * Aceita run parcial (execução interrompida) — a observação marca PARCIAL.
 */
function testesFinalizar(runId, token, chave) {
  var g = exigirSessao(token, PERMISSAO_ADMIN); // C02
  if (!g.ok) return _testesNegado_(g);
  var k = _testesChaveEstado_(chave);
  if (!k) return { sucesso: false, mensagem: 'Chave interna de estado inválida.' };
  var e = _testesLerEstado_(k);
  if (!e || String(e.runId) !== String(runId)) {
    return { sucesso: false, mensagem: 'Execução "' + runId + '" não encontrada. Use testesForcarLimpeza.' };
  }
  var resumo = _testesResumo_(e);
  var tz = Session.getScriptTimeZone();
  var agora = new Date();
  var obs = [];
  if (resumo.parcial) obs.push('PARCIAL (' + resumo.total + '/' + resumo.agendados + ')');
  try {
    var cov = _testesCobertura_(testesCatalogo_());
    obs.push('cobertura ' + (cov.total - cov.faltam.length) + '/' + cov.total + ' (' + cov.pct + '%)');
  } catch (eCov) { }
  if (e.navegadorGravados) obs.push('navegador=' + e.navegadorGravados);
  var erroGravacao = '';
  try {
    var plan = SpreadsheetApp.openById(e.planilhaOriginal);
    _testesGarantirAbas_(plan);
    var sh = plan.getSheetByName(ABA_TESTES);
    var linha = [];
    linha[COL_TESTES_DATA] = Utilities.formatDate(agora, tz, 'dd/MM/yyyy');
    linha[COL_TESTES_HORA] = Utilities.formatDate(agora, tz, 'HH:mm:ss');
    linha[COL_TESTES_USUARIO] = e.usuario;
    linha[COL_TESTES_MODO] = e.modo;
    linha[COL_TESTES_FILTRO] = e.filtroModulo || '-';
    linha[COL_TESTES_TOTAL] = resumo.agendados;
    linha[COL_TESTES_PASSOU] = resumo.passou;
    linha[COL_TESTES_FALHOU] = resumo.falhou;
    linha[COL_TESTES_XFAIL] = resumo.xfail;
    linha[COL_TESTES_XPASSO] = resumo.xpasso;
    linha[COL_TESTES_IGNORADO] = resumo.ignorado;
    linha[COL_TESTES_DURACAO] = resumo.duracaoSeg;
    linha[COL_TESTES_RUNID] = e.runId;
    linha[COL_TESTES_OBS] = obs.join('; ');
    sh.appendRow(linha);
  } catch (eHist) { erroGravacao = eHist.message; }
  var copiaDescartada = false;
  // v1.2: cópia reutilizada da suíte (C48) pertence ao wrapper — descartá-la
  // aqui mataria a planilha temporária no meio da execução.
  if (!e.copiaReutilizada) {
    try { DriveApp.getFileById(e.planilhaTeste).setTrashed(true); copiaDescartada = true; } catch (eLix) { }
  }
  _testesLimparEstado_(k);
  _testesLogRunner_('TESTES_FINALIZAR', g.email, (resumo.falhou ? 'FALHA' : 'SUCESSO'),
    'runId=' + e.runId + ' passou=' + resumo.passou + ' falhou=' + resumo.falhou +
    ' copia=' + (e.copiaReutilizada ? 'reutilizada (suite)' : (copiaDescartada ? 'lixeira' : 'descarte falhou')));
  return {
    sucesso: !erroGravacao, runId: e.runId, resumo: resumo,
    copiaDescartada: copiaDescartada, copiaReutilizada: !!e.copiaReutilizada,
    copiaId: e.planilhaTeste,
    aviso: erroGravacao ? 'Cópia descartada, mas a linha de histórico TESTES falhou: ' + erroGravacao : ''
  };
}

/**
 * ✅ Fase 2 (§1 item 8) — descarta cópia órfã + estado ativo (o "botão de
 * emergência" quando o navegador fechou no meio da execução). Sem estado =>
 * NADA_ATIVO (não varre o Drive: limparia apenas o que o próprio runner criou).
 */
function testesForcarLimpeza(token, chave) {
  var g = exigirSessao(token, PERMISSAO_ADMIN); // C02
  if (!g.ok) return _testesNegado_(g);
  var k = _testesChaveEstado_(chave);
  if (!k) return { sucesso: false, mensagem: 'Chave interna de estado inválida.' };
  var e = _testesLerEstado_(k);
  if (!e) return { sucesso: true, acao: 'NADA_ATIVO' };
  var copiaDescartada = false;
  // v1.2: mesma regra do finalizar — a cópia da suíte não é nossa para trashar.
  if (!e.copiaReutilizada) {
    try { DriveApp.getFileById(e.planilhaTeste).setTrashed(true); copiaDescartada = true; } catch (eLix) { }
  }
  _testesLimparEstado_(k);
  _testesLogRunner_('TESTES_LIMPEZA', g.email, 'SUCESSO',
    'runId=' + e.runId + ' copia=' + (e.copiaReutilizada ? 'reutilizada (suite)' : (copiaDescartada ? 'lixeira' : 'já inexistente')));
  return {
    sucesso: true, acao: 'DESCARTADA', runId: e.runId, copiaDescartada: copiaDescartada,
    copiaReutilizada: !!e.copiaReutilizada
  };
}

/**
 * ✅ Fase 2 (§5) — recebe os resultados dos casos de NAVEGADOR executados no
 * cliente (testesNavegador.html) e grava cada um em TESTES_DETALHES com
 * ORIGEM=NAVEGADOR. Com runId de um run ATIVO, anexa ao run; com runId
 * vazio, cria um run avulso "NAV-..." com sua linha na TESTES. Os testes de
 * navegador não tocam dados de negócio (só funções puras do cliente), por
 * isso o registro avulso é seguro na própria planilha vigente.
 */
function testesRegistrarResultadosNavegador(runId, token, resultados, chave) {
  var g = exigirSessao(token, PERMISSAO_ADMIN); // C02
  if (!g.ok) return _testesNegado_(g);
  if (!Array.isArray(resultados) || !resultados.length) {
    return { sucesso: false, mensagem: 'Sem resultados de navegador para registrar.' };
  }
  if (resultados.length > TESTES_MAX_RESULTADOS_NAVEGADOR) {
    return { sucesso: false, mensagem: 'Limite de ' + TESTES_MAX_RESULTADOS_NAVEGADOR + ' resultados por chamada.' };
  }
  var k = _testesChaveEstado_(chave);
  if (!k) return { sucesso: false, mensagem: 'Chave interna de estado inválida.' };
  var e = _testesLerEstado_(k);
  var runAlvo = String(runId || '').trim();
  var avulso = false;
  if (e && e.status === 'ATIVO' && String(e.runId) === runAlvo) {
    // anexa ao run ativo — nada a preparar
  } else if (!runAlvo) {
    avulso = true;
    var agoraIso = new Date();
    e = {
      runId: 'NAV-' + Utilities.formatDate(agoraIso, Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss'),
      usuario: g.email, permissao: g.permissao, inicio: agoraIso.toISOString(),
      modo: 'navegador', filtroModulo: '',
      planilhaOriginal: SPREADSHEET_ID, planilhaTeste: '', nomeCopia: '',
      ids: [], indice: 0, total: resultados.length, status: 'CONCLUIDO', resultados: [], navegadorGravados: 0
    };
  } else {
    return {
      sucesso: false,
      mensagem: 'Execução "' + runAlvo + '" não está ativa — envie runId vazio para registrar um run de navegador avulso.'
    };
  }
  var statusValidos = ['PASSOU', 'FALHOU', 'FALHA_CONHECIDA', 'XPASSO', 'IGNORADO'];
  var gravados = 0, agora = new Date();
  for (var i = 0; i < resultados.length; i++) {
    var r = resultados[i] || {};
    var id = String(r.id || '').trim().substring(0, 60);
    if (!id) continue;
    var status = String(r.status || 'FALHOU').trim().toUpperCase();
    if (statusValidos.indexOf(status) === -1) status = 'FALHOU';
    _testesGravarDetalhe_(e, {
      origem: 'NAVEGADOR', caseId: id,
      modulo: String(r.modulo || 'NAVEGADOR').substring(0, 60),
      nome: String(r.nome || id).substring(0, 120),
      status: status,
      severidade: String(r.severidade || 'media').substring(0, 10),
      duracao: Number(r.duracao) || 0,
      total: Number(r.total) || 0,
      aprovados: Number(r.aprovados) || 0,
      codigoErro: 'NAVEGADOR',
      evidencia: String(r.evidencia || '').substring(0, TESTES_EVIDENCIA_MAX_CHARS),
      data: agora
    });
    gravados++;
  }
  if (avulso) {
    // Run avulso do navegador: resumo também na TESTES (aparece no histórico).
    try {
      var tz = Session.getScriptTimeZone();
      var plan = _ssSigas();
      _testesGarantirAbas_(plan);
      var sh = plan.getSheetByName(ABA_TESTES);
      var passou = 0, falhou = 0, xfail = 0, xpasso = 0, ignorado = 0;
      for (var j = 0; j < resultados.length; j++) {
        var st = String((resultados[j] && resultados[j].status) || '').toUpperCase();
        if (st === 'PASSOU') passou++;
        else if (st === 'FALHA_CONHECIDA') xfail++;
        else if (st === 'XPASSO') xpasso++;
        else if (st === 'IGNORADO') ignorado++;
        else falhou++;
      }
      var linha = [];
      linha[COL_TESTES_DATA] = Utilities.formatDate(agora, tz, 'dd/MM/yyyy');
      linha[COL_TESTES_HORA] = Utilities.formatDate(agora, tz, 'HH:mm:ss');
      linha[COL_TESTES_USUARIO] = e.usuario;
      linha[COL_TESTES_MODO] = 'navegador';
      linha[COL_TESTES_FILTRO] = '-';
      linha[COL_TESTES_TOTAL] = resultados.length;
      linha[COL_TESTES_PASSOU] = passou;
      linha[COL_TESTES_FALHOU] = falhou;
      linha[COL_TESTES_XFAIL] = xfail;
      linha[COL_TESTES_XPASSO] = xpasso;
      linha[COL_TESTES_IGNORADO] = ignorado;
      linha[COL_TESTES_DURACAO] = 0;
      linha[COL_TESTES_RUNID] = e.runId;
      linha[COL_TESTES_OBS] = 'run avulso de testes de navegador';
      sh.appendRow(linha);
    } catch (eHist) { Logger.log('Runner: histórico do run avulso falhou: ' + eHist.message); }
    _testesLogRunner_('TESTES_NAVEGADOR', g.email, 'SUCESSO', 'runId=' + e.runId + ' casos=' + gravados + ' (avulso)');
  } else {
    e.navegadorGravados = (e.navegadorGravados || 0) + gravados;
    _testesGravarEstado_(e, k);
    _testesLogRunner_('TESTES_NAVEGADOR', g.email, 'SUCESSO', 'runId=' + e.runId + ' casos=' + gravados + ' (anexado)');
  }
  return { sucesso: true, gravados: gravados, runId: e.runId, avulso: avulso };
}

//===TESTESRUNNER.GS - FINAL ===================================================================//
