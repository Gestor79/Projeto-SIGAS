//===DIAGNOSTICOS.GS - INICIO ====================================================================================//
/**
 * SIGAS DIAGNOSTIC SUITE - v4.25 (10/12/2026) - SOMENTE LEITURA (não grava nas abas)
 *
 * v4.25 - 10/12/2026: aba Processos — `salvarProcessoAquisicaoLote` entra no
 *        contrato (grupo `processos`) e os IDs novos da UI (fProcEmpenho,
 *        procExibirArqTram/ArqFinal/Cancelados, btnAddProcItem, procItensWrap)
 *        entram no `ui_contratos`. Total do contrato: 119 funções. 28 testes.
 *
 * v4.22 - 11/11/2026: P0-6 — AVATAR ADIADO. Nasce o teste `avatar_p06`,
 *        que confere nas 4 telas que exibem avatar (menuPrincipal,
 *        moduloUsuarios, moduloLicitados, moduloFornecedores): o carregador
 *        adiado existe e é agendado (tela pronta + idle do navegador), NUNCA
 *        há chamada sem token, NUNCA há chamada duplicada, a resposta de uma
 *        sessão antiga (logout) é ignorada, o fallback visual é preservado e
 *        o bloco é IDÊNTICO nas 4 telas (paridade). Nada mais mudou: 27 testes.
 *
 * v4.21 - 11/11/2026: P0-5 — CACHE DE VALIDAÇÃO DE SESSÃO. Os 8 helpers
 *        privados do cache (chave por token, leitura, gravação positiva,
 *        invalidação e validação local do payload) entram no contrato de
 *        funções (grupo `sessoes`) e nasce o teste `cache_sessao`, que
 *        confere: existência dos helpers, TTL máximo de 60s, chave por
 *        token, armazenamento só de validação POSITIVA, invalidação no
 *        logout e em `_encerrarSessoesAnteriores`, fallback para
 *        `validarTokenSessao` (autoridade final), ausência de senha/hash
 *        no cache e preservação dos contratos de leitura e escrita.
 *        Total do contrato: 101 funções. Nada mais mudou: 26 testes.
 * ARQUIVO ÚNICO: este conteúdo NÃO pode existir em outro .gs (busca global antes de colar).
 *
 * v4.20 - 09/11/2026: `_bootstrapApp(token)` entra no grupo `core/auth` do
 *        contrato de funções (P0-2). A tela inicial passou a fazer UMA chamada
 *        (sessão + usuário + versão) em vez de três. Total do contrato: 93
 *        funções. Coberto pelo caso CONS-01 da suíte (testeSistema v1.21, 11
 *        asserções novas). Nada mais mudou: 25 testes, mesmos contratos.
 *
 * v4.19 - 09/11/2026: `ui_contratos` deixa de exigir `#licItemFornecedor` em
 *        moduloLicitados.html. O campo foi removido do modal "Adicionar Item"
 *        por decisão funcional: o fornecedor do workspace da ATA é aplicado por
 *        `confirmarAtaFront` aos itens que ainda não têm fornecedor. Manter o ID
 *        no contrato acusava uma falha permanente que não representava defeito.
 *        Com isso o contrato fica em 68/68 IDs presentes. Nada mais mudou:
 *        25 testes, mesmos contratos.
 *
 * v4.17 - 27/10/2026: o include de testesNavegador.html em telaTestes.html passou
 *        a ser CONTRATO do infra_rotas: o diagnóstico exige o include ATIVO
 *        (`<?!= HtmlService.createHtmlOutputFromFile('testesNavegador')`), exige
 *        que o arquivo continue PARTIAL (sem DOCTYPE/<html>) e que exponha
 *        `testesExecutarNavegador()`. Motivo: o include ficou comentado por dias
 *        e o botão "Testes do Navegador" morria com "Módulo de navegador não
 *        carregado" sem nenhum teste acusar. Nada mais mudou: 25 testes.
 *
 * v4.16 - 27/10/2026: o Ambiente de Testes saiu do menu (cardTestes removido) e
 *        passou a ser aberto pelo botão `btnAbrirTestes` no dialog de
 *        Configuração (engrenagem) de moduloUsuarios.html, ao lado do PDF de
 *        diagnóstico — a engrenagem é a porta restrita de ADMIN. O ID entrou em
 *        ui_contratos (moduloUsuarios), então remover o botão passa a ser FALHA
 *        do diagnóstico. Nada mais mudou: 25 testes, mesmos contratos.
 *
 * v4.15 - 27/10/2026: cobertura da Fase 2 do Ambiente de Testes, depois da
 *        restauração da suíte real (testeSistema v1.16-v1.18):
 *        1) infra_rotas passa a exigir também o arquivo HTML testesNavegador
 *           (include do frontend; hoje o include em telaTestes.html segue
 *           comentado — pendência registrada na memória).
 *        2) ui_contratos deixou de ter `telaTestes: []`: os 21 IDs que a tela
 *           usa no boot/execução/histórico são contrato (antes o HTML novo
 *           podia perder qualquer elemento sem o diag acusar).
 *        3) o grupo 'testes' do _dgContratoFuncoes (7 funções do runner) é
 *           conferido por infra_funcoes, e as 6 escritas seguem em
 *           FUNCOES_ESCRITA_COM_GUARD (sess_guard) + testarAmbiente em
 *           FUNCOES_LEITURA_COM_GUARD (leit_guard).
 *        Suíte de diagnóstico continua com 25 testes.
 *
 * v4.13 - 25/10/2026: 2 FALSOS POSITIVOS corrigidos (R14, achados pelo
 *        diagnosticarSistema das 14:06):
 *        1) usr_integ marcava como ERRO o hash NOVO do C09 — o check só
 *           aceitava o legado 64 hex, mas o login valida e MIGRA o hash
 *           legado para 'sha256$sal$hash' (_migrarSenhaSeLegada); helper
 *           novo _dgHashLoginValido aceita os dois formatos (contrato do
 *           validarSenha). A antiga mensagem "use resetarSenhaUsuario"
 *           gerava outro hash salgado que continuaria "errado".
 *        2) fn_orfas não seguia a delegação C12: o chamador de
 *           _uploadFotoParaDrive está em _salvarUsuarioSemLock (helper fora
 *           do contrato) — agora anexa os corpos _...SemLock (padrão do
 *           sess_guard) e remove comentários antes de contar chamadas.
 *        (v4.11.1, lote anterior: scanner sess_guard segue a delegação
 *        _executarComLock → _...SemLock — fim do falso positivo das 4 escritas.)
 *
 * v4.12 - 25/10/2026: diagnosticarReferenciasDuplicadas deixa de depender do
 *        TEXTO do cabeçalho — normaliza acento ('REFERÊNCIA' → 'REFERENCIA',
 *        NFD) e cai no fallback das constantes COL_FORN_ID/NOME/REFERENCIA
 *        (mesmo contrato do resto do código). Antes, cabeçalho acentuado fazia
 *        a função devolver {erro} em vez do array (achado pelo MAN-01 da suíte,
 *        testeSistema v1.14 / R14).
 *
 * v4.11 — C49: STATUS EMPENHO (COL_PA_STATUSEMP, col. 18) vira o fator decisivo
 *        de CANCELADO/SALDO CANCELADO em proc_agreg (passa o 4º argumento para
 *        _pendStatusSaldo) e proc_regras é refeito: saem os avisos "CANCELADO
 *        sem saldo" e "SALDO CANCELADO sem saldo" (normais pela semântica nova)
 *        e entram "status cancelado sem empenho marcado" e "empenho cancelado
 *        com status comum". Corrige as ~499 divergências ENTREGUE × SALDO
 *        CANCELADO (regra v2.9 errada; dados intactos).
 *
 * v4.7 — leit_guard: o runtime fail-closed é skipado no editor, onde o
 *        proprietário é autorizado por design (_editorDoProprietario). Antes, o
 *        teste acusava falha falsa ao rodar diagnosticarSistema() no editor.
 *        O contrato estático (exigirLeitura presente) continua sendo checado e
 *        o fail-closed real segue coberto pelo testeSistema no Web App.
 *
 * v4.6 — C46: diagnosticarSistema, diagnosticarCardsRecebimento,
 *        listarLancamentosPorCodigo e diagnosticarReferenciasDuplicadas passaram a
 *        exigir exigirLeitura(token) antes de ler dados; teste diag_guard no suite
 *        (24 → 25 testes). A auditoria de cards chamada pelo suite usa a
 *        implementação interna _diagnosticarCardsRecebimentoImpl, já protegida
 *        pelo guard externo.
 *
 * v4.5 — C03/C04: guard de manutenção (manut_guard), guard de leitura (leit_guard),
 *        guard de HTML (html_guard) e suite 19 → 23 testes.
 *        `obterRelatorioDiagnostico` agora exige token (token, categoria).
 *
 * v4.4 — C02: sess_guard (token vazio/falso + contrato estático das 14 escritas).
 *
 * v4.0 — LEITURA DE SOURCE DOS HTMLs (requisito 08/10):
 *   • 3 testes novos que LEEM O SOURCE REAL dos HTMLs via
 *     HtmlService.createTemplateFromFile(nome).getRawContent() — zero configuração,
 *     SEM serviço avançado (Apps Script API), SEM gravação:
 *       ui_contratos   → IDs obrigatórios por tela (seção/modal removido = FALHA);
 *       chamadas_html  → toda chamada google.script.run.<fn> existe no server;
 *       fn_orfas       → funções contratadas sem chamador = AVISO (candidatas a lixo).
 *   • O incidente 07/10 (seção Recebimento sumida) seria FALHA imediata no ui_contratos.
 *   • Suite 16 → 19 testes.
 *   • BLOCO MANUTENÇÃO SOMENTE LEITURA (v4.0): listarLancamentosPorCodigo(cod) e
 *     diagnosticarReferenciasDuplicadas() — apoio às decisões P1/P2/REFERENCIAS.
 *
 * v3.9 — TABELAS ESTRUTURADAS GENÉRICAS (requisito 06/10 tarde):
 *   • Payload `tabela` = { titulo, notas[], head[], widths[], body[][] } construído NO SERVIDOR
 *     por proc_agreg, proc_regras e rec_integ; o client-side (moduloUsuarios, BLOCO RELATÓRIO PDF
 *     v3.9) apenas renderiza (cor por status + pdfTextoSeguro célula a célula).
 *   • proc_regras: tabela com cap de 40 linhas/grupo + linha "(+ N ocorrência(s) não listadas…)".
 *   • rec_integ: tabela de órfãos (somente quando existem).
 *   • Campo antigo `divergencias` REMOVIDO (substituído por `tabela`).
 *   • Absorve a cobertura v3.8 (não deployada): contrato BDFornecedores = 11 colunas (guarda
 *     typeof p/ CONFIG antigo), grupo 'fornecedores' no contrato de funções, testes novos
 *     infra_rotas e forn_integ, self_check confere COL_FORN_* ⇒ suite 14 → 16 testes.
 *
 * v3.7 — TABELA DE DIVERGÊNCIAS (histórico): proc_agreg passou a devolver dados estruturados p/ PDF.
 * v3.6 — MENSAGENS RICAS: apontamentos "📄 <ABA>, linha N | …" + exceções com arquivo/linha do stack.
 *
 * COMO RODAR (editor):
 *   diagPing() / diagConst()            → provas de vida
 *   diagnosticarSistema([cat], [token]) → relatório em texto + Logger
 *   obterRelatorioDiagnostico(token, [cat]) → JSON estruturado p/ o PDF client-side (jsPDF)
 *   diagnosticarCardsRecebimento([ano], [token]) → auditoria fina legacy (bloco marcado abaixo)
 *   listarLancamentosPorCodigo(cod, [token]) → apoio P1 (somente leitura)
 *   diagnosticarReferenciasDuplicadas([token]) → apoio REFERENCIAS (somente leitura)
 *
 * EXTENSÃO: aba nova → _dgContratoAbas; função nova → _dgContratoFuncoes;
 * regra nova → objeto novo em _dgSuite(); tabela nova no PDF → payload `tabela` no retorno do teste.
 */
// ############################# HELPERS #############################
function _dgLog(m) { Logger.log(m); }
function _dgSheet(nome) { return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(nome); }
function _dgOk(msg, det, extra) {
  var r = { status: 'ok', msg: msg || 'OK', detalhes: det || [] };
  if (extra) Object.keys(extra).forEach(function(k){ r[k] = extra[k]; });
  return r;
}
function _dgWarn(msg, det, extra) {
  var r = { status: 'warn', msg: msg, detalhes: det || [] };
  if (extra) Object.keys(extra).forEach(function(k){ r[k] = extra[k]; });
  return r;
}
function _dgFail(msg, det, extra) {
  var r = { status: 'fail', msg: msg, detalhes: det || [] };
  if (extra) Object.keys(extra).forEach(function(k){ r[k] = extra[k]; });
  return r;
}
function _dgParseData(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v === 'number') { var dn = new Date(v); return isNaN(dn.getTime()) ? null : dn; }
  var s = String(v).trim();
  var m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  var d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}
function _dgFnExiste(nome) {
  try {
    var g = (typeof globalThis !== 'undefined') ? globalThis : null;
    return !!g && typeof g[nome] === 'function';
  } catch (e) { return false; }
}
/**
 * ✅ v3.6 — Extrai ARQUIVO + LINHA do stack de uma exceção do Apps Script.
 * Retorna '' se não conseguir (nunca lança).
 */
function _dgLocalDoErro(e) {
  try {
    var s = String((e && e.stack) || '');
    var m = s.match(/at\s+[A-Za-z0-9_$.\s]*\(([^\s:()]+):(\d+):(\d+)\)/i) || s.match(/at\s+([^\s:()]+):(\d+):(\d+)/i);
    if (m) {
      var file = String(m[1]);
      if (file.toLowerCase().indexOf('.gs') === -1) file = file + '.GS';
      return 'Erro em: ' + file + ', linha ' + m[2];
    }
  } catch (ee) { }
  return '';
}
function _dgTsHumano() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss'); }
function _dgRotuloStatus(st) { return st === 'ok' ? 'OK' : (st === 'warn' ? 'AVISO' : 'FALHA'); }
// ############################# PROVAS DE VIDA #############################
function diagPing() {
  return '✅ DIAGNOSTICOS v4.7 carregou (' + new Date().toISOString() + ')';
}
function diagConst() {
  try {
    return 'timeout=' + TIMEOUT_INATIVIDADE_MINUTOS + 'min | aviso=' + AVISO_EXPIRACAO_SEGUNDOS + 's | validade=' + VALIDADE_MAXIMA_SESSAO_HORAS + 'h | retencao=' + RETENCAO_SESSOES_MORTAS_DIAS + 'd | suite=' + _dgSuite().length + ' testes';
  } catch (e) {
    return '❌ FALHA DE CONSTANTES: ' + (e && e.message ? e.message : String(e)) + ' | ' + _dgLocalDoErro(e);
  }
}
// ############################# CONTRATOS (LAZY) #############################
function _dgContratoAbas() {
  return [
    { nome: ABA_LOGIN, cols: COL_LOGIN_FOTO + 1, heads: [
      { col: COL_LOGIN_ID, termos: ['ID'] },
      { col: COL_LOGIN_EMAIL, termos: ['EMAIL'] },
      { col: COL_LOGIN_SENHA, termos: ['SENHA'] },
      { col: COL_LOGIN_PERMISSAO, termos: ['PERMISSAO'] }
    ] },
    { nome: ABA_LOGS, cols: COL_LOG_STATUS + 1, heads: [
      { col: COL_LOG_USUARIO, termos: ['USUARIO'] },
      { col: COL_LOG_ACAO, termos: ['ACAO'] },
      { col: COL_LOG_STATUS, termos: ['STATUS'] }
    ] },
    { nome: ABA_SESSOES, cols: COL_SESSAO_DISPOSITIVO + 1, heads: [
      { col: COL_SESSAO_EMAIL, termos: ['EMAIL'] },
      { col: COL_SESSAO_TOKEN, termos: ['TOKEN'] },
      { col: COL_SESSAO_STATUS, termos: ['STATUS'] }
    ] },
    { nome: ABA_BDCAD_REC, cols: COL_REC_ARMAZENADO + 1, heads: [
      { col: COL_REC_CODIGO, termos: ['CODIGO'] },
      { col: COL_REC_QTD, termos: ['QTD'] },
      { col: COL_REC_RECEB_EM, termos: ['RECEB'] }
    ] },
    { nome: ABA_BDPROCESSOS, cols: COL_PA_STATUSFINAL + 1, heads: [
      { col: COL_PA_CODUNICO, termos: ['CODUNICO', 'CODIGOUNICO'] },
      { col: COL_PA_QTDRECEBIDA, termos: ['QTDRECEBIDA'] },
      { col: COL_PA_SALDOCANCELADO, termos: ['SALDOCANCELADO'] },
      { col: COL_PA_QTDPENDENCIA, termos: ['QTDPENDENCIA', 'QUANTIDADEPENDENCIA', 'PENDENCIA'] },
      { col: COL_PA_STATUSENTREGA, termos: ['STATUSENTREGA', 'STATUSDAENTREGA', 'ENTREGA'] }
    ] },
    { nome: ABA_BDLICITACOES, cols: COL_LIC_LINK_ATA + 1, colsExtrasAceitos: 1, heads: [
      { col: COL_LIC_CODIGO, termos: ['CODIGO'] },
      { col: COL_LIC_DESCRICAO, termos: ['DESCRICAO', 'ITEM'] },
      { col: COL_LIC_SALDODEATA, termos: ['SALDO'] },
      { col: COL_LIC_LINK_ATA, termos: ['LINK'] }
    ] },
    { nome: ABA_BDPRORROGATA, cols: COL_PR_STATUS + 1, heads: [
      { col: COL_PR_ID, termos: ['ID'] },
      { col: COL_PR_CODIGO, termos: ['CODIGO', 'LICITACOES'] },
      { col: COL_PR_DATA_SOLICITACAO, termos: ['DATA', 'SOLICITACAO'] },
      { col: COL_PR_DIAS, termos: ['DIAS'] },
      { col: COL_PR_RETORNO, termos: ['RETORNO'] },
      { col: COL_PR_STATUS, termos: ['STATUS'] }
    ] },
    { nome: ABA_LISTA_ITEMS, cols: COL_LI_PADRONIZACAO + 1, heads: [
      { col: COL_LI_CODIGO_BR, termos: ['CODIGO'] },
      { col: COL_LI_DESCRICAO, termos: ['ITEM', 'DESCRICAO'] }
    ] },
    { nome: ABA_BDBR, cols: COL_BR_BR_ANTERIOR + 1, colsExtrasAceitos: 2, heads: [
      { col: COL_BR_CODIGO, termos: ['CODIGO'] },
      { col: COL_BR_ITEM, termos: ['ITEM'] }
    ] },
    { nome: ABA_BDBR_LIST, cols: COL_BRL_ITEM + 1, heads: [
      { col: COL_BRL_TIPO, termos: ['TIPO'] },
      { col: COL_BRL_ITEM, termos: ['ITEM'] }
    ] }
  ];
}
function _dgNormCabecalho(v) {
  var s = String(v == null ? '' : v).toUpperCase();
  s = s.replace(/[\u00c1\u00c0\u00c2\u00c3\u00c4]/g, 'A')
       .replace(/[\u00c9\u00c8\u00ca\u00cb]/g, 'E')
       .replace(/[\u00cd\u00cc\u00ce\u00cf]/g, 'I')
       .replace(/[\u00d3\u00d2\u00d4\u00d5\u00d6]/g, 'O')
       .replace(/[\u00da\u00d9\u00db\u00dc]/g, 'U')
       .replace(/\u00c7/g, 'C');
  return s.replace(/[^A-Z0-9]/g, '');
}
function _dgCabecalhoConfere(valor, termos) {
  var n = _dgNormCabecalho(valor);
  if (!n) return false;
  for (var i = 0; i < (termos || []).length; i++) {
    if (n.indexOf(_dgNormCabecalho(termos[i])) !== -1) return true;
  }
  return false;
}
function _dgContratoFuncoes() {
  return {
    'core/auth': ['getScriptUrl', 'obterConstanteGlobal', '_bootstrapApp', 'obterBootstrapTela', 'processarLogin', 'processarLoginForcado', 'validarToken', 'obterDadosUsuarioFromToken', 'exigirSessao', 'exigirLeitura', 'exigirAdminManutencao', 'exigirNivel', '_configurarEmailProprietario', '_tokenRotaValido', '_resolverSpreadsheetId', 'alterarSenhaUsuario', 'encerrarSessao', 'obterEmailSessao'],
    'sessoes': ['obterParametrosSessao', 'limparSessoesMortas', 'instalarTriggerLimpezaSessoes', 'desinstalarTriggerLimpezaSessoes', 'avaliarSessaoLinha', 'validarTokenSessao', '_verificarSessaoAtiva', '_chaveCacheSessao', '_lerCacheSessao', '_gravarCacheSessao', '_removerCacheSessao', '_cacheSessaoValido', '_backendCacheSessao', '_ttlCacheSessao', '_impressaoTokenSessao', '_atualizarCacheSessao', '_renovarAtividadeSessao'],
    'fotos': ['_extrairIdDriveDeUrl', '_fotoUrlServivel', '_uploadFotoParaDrive', '_deletarFotoAntigaDoDrive', '_fotoSniffMime', '_fotoBlobParaDataUrl', '_fotoBlobDoDrive', 'obterMinhaFotoDataUrl', 'obterFotoDataUrlPorId', 'obterFotosDataUrls', 'repararFotosUrl'],
    'usuarios': ['listarUsuarios', 'buscarUsuario', 'buscarUsuarioPorId', 'salvarUsuario', 'excluirUsuario', 'resetarSenhaUsuario', 'listarLogs', 'getLogOptions'],
    'licitados': ['listarRegistrosLicitados', 'buscarRegistroLicitadoPorId', 'atualizarRegistroLicitado', 'excluirRegistroLicitado', 'armazenarItemLicitado', 'obterAnosLicitados', 'filtrarRegistrosLicitados', 'listarRecebimentos', 'getOfRecebimentoCompleta', 'confirmarRecebimento', 'obterAnosRecebimento', 'listarItensBR', 'buscarItemBRPorId', 'salvarItemBR', 'excluirItemBR', 'listarBDBRList', 'salvarItemBDBRList', 'excluirItemBDBRList'],
    'licitacoes': ['listarLicitacoes', 'buscarLicitacaoPorId', 'obterAtasLicitacoes', 'obterOpcoesLicitacoes', 'obterProcessosDaAta', 'listarControleProrrogacao', 'obterDetalhesLicacoes', 'salvarControleProrrogacao', 'excluirControleProrrogacao', 'salvarLicitacao', 'salvarLicitacaoLote', 'excluirLicitacao', 'excluirAtaLicitacao', 'prorrogarAta', 'recalcularSaldosAtas'],
    'processos': ['listarProcessosAquisicao', 'obterOpcoesProcessos', 'buscarProcessoAquisicaoPorId', 'salvarProcessoAquisicao', 'salvarProcessoAquisicaoLote', 'excluirProcessoAquisicao'],
    'fornecedores': ['listarFornecedores', 'buscarFornecedorPorId', 'salvarFornecedor', 'excluirFornecedor'],
    'manutencao': ['recalcularAgregadosCodigoUnico', 'recalcularAgregadosTodos', 'repararValoresNfZerados', 'reparoGeralBdProcessosV2', 'cancelarSaldoPendenteBdProcessos', 'corrigirDadosImportados', 'realinharRecebimentosBdProcessos', 'listarLancamentosPorCodigo', 'diagnosticarReferenciasDuplicadas'],
    'diagnostico': ['diagnosticarSistema', 'obterRelatorioDiagnostico', 'diagnosticarCardsRecebimento', 'diagPing'],
    'anvisa': ['anvisaConsultarRegistros', 'anvisaStatusBase'],
    // ✅ v4.15 (Fase 2) — runner fatiado do Ambiente de Testes (testesRunner.js).
    // Coberto pelo caso RUN-01 da suíte (testeSistema v1.18); as 6 primeiras
    // estão em FUNCOES_ESCRITA_COM_GUARD e testarAmbiente em FUNCOES_LEITURA_COM_GUARD.
    'testes': ['testarAmbiente', 'testesIniciar', 'testesStatus', 'testesExecutarProximo', 'testesFinalizar', 'testesForcarLimpeza', 'testesRegistrarResultadosNavegador']
  };
}
// ############################# TESTES #############################
function _dtSelfCheck() {
  var probs = [];
  if (typeof SPREADSHEET_ID !== 'string' || !SPREADSHEET_ID) probs.push('📄 CONFIG.GS: constante SPREADSHEET_ID inválida ou inacessível.');
  if (typeof TIMEOUT_INATIVIDADE_MINUTOS !== 'number') probs.push('📄 CONFIG.GS: constante TIMEOUT_INATIVIDADE_MINUTOS inacessível (ordem de carga?).');
  if (typeof ABA_SESSOES !== 'string') probs.push('📄 CONFIG.GS: constante ABA_SESSOES inacessível.');
  if (typeof obterParametrosSessao !== 'function') probs.push('📄 UTEIS.GS / anexo CONFIG: função obterParametrosSessao() ausente.');
  // ✅ v3.9: constantes do módulo Fornecedores (CONFIG v1.9)
  if (typeof COL_FORN_OBS !== 'number' || typeof COL_FORN_EMAIL !== 'number') probs.push('📄 CONFIG.GS DESATUALIZADO: constantes de fornecedores (COL_FORN_EMAIL…COL_FORN_OBS, v1.9) ausentes — mdFornecedores.gs e o teste forn_integ dependem delas; colar CONFIG v1.9.');
  // ✅ C11 (23/10/2026): o ID da planilha não pode depender de planilha ativa.
  if (typeof SPREADSHEET_ID !== 'string' || !/^[a-zA-Z0-9_-]{20,}$/.test(SPREADSHEET_ID)) probs.push('📄 CONFIG.GS: SPREADSHEET_ID não resolvido (C11) — conferir _resolverSpreadsheetId()/Script Property SIGAS_SPREADSHEET_ID.');
  if (typeof _resolverSpreadsheetId !== 'function') probs.push('📄 CONFIG.GS / UTEIS.GS: _resolverSpreadsheetId() ausente (C11).');
  if (probs.length) return _dgFail('Self-check falhou em ' + probs.length + ' constante(s)/função(ões).', probs);
  return _dgOk('Self-check OK (consts + contrato de sessão acessíveis).', ['timeout=' + TIMEOUT_INATIVIDADE_MINUTOS + 'min']);
}
function _dtInfraAbas() {
  var probs = [], extras = [];
  _dgContratoAbas().forEach(function (c) {
    var sh = _dgSheet(c.nome);
    if (!sh) { probs.push('📄 Planilha (arquivo Sheets): aba "' + c.nome + '" AUSENTE — criar a aba ou corrigir o nome no CONFIG.GS.'); return; }
    var cols = sh.getDataRange().getNumColumns();
    var d = sh.getDataRange().getValues();
    if (cols < c.cols) probs.push('📄 Aba "' + c.nome + '": tem ' + cols + ' coluna(s), o contrato exige ' + c.cols + ' — faltam colunas; conferir COL_* no CONFIG.GS.');
    else if (cols > c.cols + (c.colsExtrasAceitos || 0)) extras.push('📄 Aba "' + c.nome + '": +' + (cols - c.cols) + ' coluna(s) além do contrato — se for permanente, atualizar CONFIG.GS e _dgContratoAbas().');
    // C40: a quantidade de colunas nao basta; confere os cabecalhos criticos.
    var header = d.length ? d[0] : [];
    (c.heads || []).forEach(function (h) {
      var val = header[h.col];
      if (val == null || String(val).trim() === '') {
        probs.push('📄 Aba "' + c.nome + '", coluna ' + (h.col + 1) + ': cabecalho vazio — contrato C40 exige ' + (h.termos || []).join('/') + '.');
      } else if (!_dgCabecalhoConfere(val, h.termos)) {
        extras.push('📄 Aba "' + c.nome + '", coluna ' + (h.col + 1) + ': cabecalho "' + String(val).trim() + '" nao contem ' + (h.termos || []).join('/') + ' (possivel deslocamento de coluna — C40).');
      }
    });
  });
  if (probs.length) return _dgFail('Contrato de abas violado (' + probs.length + ').', probs.concat(extras));
  if (extras.length) return _dgWarn('Abas presentes, com colunas/cabeçalhos fora do contrato.', extras);
  return _dgOk('Todas as ' + _dgContratoAbas().length + ' abas existem com o mínimo de colunas e cabeçalhos críticos do contrato.');
}
function _dtInfraFuncoes() {
  var faltas = [], total = 0;
  var cat = _dgContratoFuncoes();
  Object.keys(cat).forEach(function (mod) {
    cat[mod].forEach(function (f) { total++; if (!_dgFnExiste(f)) faltas.push('📄 Código .GS (módulo "' + mod + '"): função "' + f + '()" NÃO existe no projeto — telas que a chamam vão falhar em runtime.'); });
  });
  if (faltas.length) return _dgFail('Funções contratadas ausentes (' + faltas.length + ').', faltas);
  return _dgOk(total + ' funções contratadas presentes em todos os módulos.');
}
/**
 * ✅ v3.9 — ROTAS DO doGet + ARQUIVOS HTML EXISTENTES.
 * Inspeciona o source do doGet (toString) e cria template (sem avaliar) de cada HTML.
 * Somente leitura: createTemplateFromFile não grava nada.
 */
function _dtInfraRotas() {
  var pages = ['login', 'menu', 'usuarios', 'licitados', 'fornecedores', 'testes'];
  var files = ['index', 'menuPrincipal', 'moduloUsuarios', 'moduloLicitados', 'moduloFornecedores', 'telaTestes', 'testesNavegador'];
  var probs = [];
  try {
    var src = String(doGet.toString());
    pages.forEach(function (p) {
      if (src.indexOf("case '" + p + "'") === -1) probs.push('📄 CONFIG.GS: doGet SEM a rota "' + p + '" — a tela correspondente fica inalcançável via ?page=' + p + '.');
    });
    // ✅ C21 (23/10/2026): páginas internas exigem sessão validada no doGet.
    if (src.indexOf('_tokenRotaValido') === -1) probs.push('📄 CONFIG.GS: doGet SEM o gate _tokenRotaValido (C21) — as páginas internas ficariam acessíveis sem sessão.');
    // ✅ C18 (23/10/2026): o proxy ?page=foto foi descontinuado (exibição via Data URL).
    if (src.indexOf("page === 'foto'") !== -1) probs.push('📄 CONFIG.GS: doGet AINDA serve a rota proxy de foto (page === \'foto\') — removida pelo C18; usar Data URL (obterMinhaFotoDataUrl/obterFotosDataUrls).');
  } catch (e) {
    probs.push('📄 CONFIG.GS: não foi possível inspecionar o source de doGet (' + e.message + ').');
  }
  // ✅ v4.17 (27/10/2026) — o include de testesNavegador.html em telaTestes.html
  // precisa estar ATIVO: quando ficou comentado, o botão "Testes do Navegador"
  // respondia "Módulo de navegador não carregado" e nada acusava a regressão.
  try {
    var srcTela = _dgFonteHtml('telaTestes');
    if (srcTela == null) {
      probs.push('📄 telaTestes.html ilegível: não foi possível conferir o include de testesNavegador.');
    } else if (srcTela.indexOf("<?!= HtmlService.createHtmlOutputFromFile('testesNavegador')") === -1) {
      probs.push('📄 telaTestes.html: include de testesNavegador.html INATIVO (comentado ou ausente) — o botão "Testes do Navegador" fica sem módulo.');
    }
    var srcNav = _dgFonteHtml('testesNavegador');
    if (srcNav == null) {
      probs.push('📄 testesNavegador.html ilegível: o partial do navegador não pôde ser lido.');
    } else {
      if (/<!DOCTYPE\s+html/i.test(srcNav) || /<html[\s>]/i.test(srcNav)) {
        probs.push('📄 testesNavegador.html voltou a ser PÁGINA (DOCTYPE/<html>): como include, isso injeta um documento inteiro dentro de telaTestes.');
      }
      if (srcNav.indexOf('function testesExecutarNavegador(') === -1) {
        probs.push('📄 testesNavegador.html sem testesExecutarNavegador() — o botão do navegador não tem o que executar.');
      }
    }
  } catch (e) {
    probs.push('📄 Include do navegador: não foi possível conferir (' + e.message + ').');
  }
  files.forEach(function (f) {
    try {
      HtmlService.createTemplateFromFile(f);
    } catch (e) {
      probs.push('📄 Projeto (HTML): arquivo "' + f + '.html" AUSENTE ou ilegível (createTemplateFromFile falhou: ' + e.message + ').');
    }
  });
  if (probs.length) return _dgFail('Rotas/arquivos HTML com problema (' + probs.length + ').', probs);
  return _dgOk('Rotas doGet (' + pages.length + ' páginas com gate de sessão C21, sem proxy de foto) e ' + files.length + ' arquivos HTML OK.');
}
function _dtInfraCache() {
  try {
    var c = CacheService.getScriptCache();
    var k = 'diag_ping_' + Date.now();
    c.put(k, '1', 10);
    var v = c.get(k);
    c.remove(k);
    return (v === '1') ? _dgOk('CacheService com round-trip OK.') : _dgFail('CacheService não retornou o valor gravado (infra do Google).');
  } catch (e) { return _dgFail('CacheService erro: ' + e.message + ' | ' + _dgLocalDoErro(e)); }
}
function _dtVersao() {
  var v = String(obterConstanteGlobal() || '');
  return /SIGAS V\./.test(v) ? _dgOk('Versão divulgada às telas: ' + v.replace(/<[^>]*>/g, '')) : _dgWarn('📄 CONFIG.GS: VERSAO_SISTEMA fora do padrão "SIGAS V.x.y".', [v]);
}
function _dtSessoesParametros() {
  var p = obterParametrosSessao();
  if (!p || typeof p.timeoutMin !== 'number' || typeof p.avisoSeg !== 'number') return _dgFail('obterParametrosSessao() retornou formato inválido (esperado {timeoutMin, avisoSeg, validadeHoras}).');
  if (p.timeoutMin <= 0) return _dgFail('📄 CONFIG.GS: TIMEOUT_INATIVIDADE_MINUTOS <= 0 — sessão expiraria imediatamente.');
  if (p.avisoSeg >= p.timeoutMin * 60) return _dgWarn('📄 CONFIG.GS: AVISO_EXPIRACAO_SEGUNDOS (' + p.avisoSeg + 's) >= janela total (' + (p.timeoutMin * 60) + 's) — o modal de permanência nunca abriria.');
  return _dgOk('Contrato watchdog OK: timeout=' + p.timeoutMin + 'min | aviso=' + p.avisoSeg + 's | validade=' + p.validadeHoras + 'h.');
}
function _dtSessGuard() {
  var probs = [];
  var vazio = exigirSessao('', PERMISSAO_COLAB);
  if (!vazio || vazio.ok !== false) probs.push('exigirSessao com token vazio deveria retornar ok:false.');
  var falso = exigirSessao('TOKEN_FALSO_INEXISTENTE_C02', PERMISSAO_COLAB);
  if (!falso || falso.ok !== false) probs.push('exigirSessao com token inexistente deveria retornar ok:false.');
  if (!_permissaoSuficiente(PERMISSAO_ADMIN, PERMISSAO_COLAB)) probs.push('Hierarquia: ADMIN deveria satisfazer COLAB.');
  if (!_permissaoSuficiente(PERMISSAO_COLAB, PERMISSAO_COLAB)) probs.push('Hierarquia: COLAB deveria satisfazer COLAB.');
  if (_permissaoSuficiente(PERMISSAO_CONVIDADO, PERMISSAO_COLAB)) probs.push('Hierarquia: CONVIDADO NÃO deveria satisfazer COLAB.');
  var semGuard = [];
  var listaGuard = (typeof FUNCOES_ESCRITA_COM_GUARD === 'undefined') ? [] : FUNCOES_ESCRITA_COM_GUARD;
  if (!listaGuard.length) probs.push('FUNCOES_ESCRITA_COM_GUARD ausente ou vazia no CONFIG.');
  var gGuard = (typeof globalThis !== 'undefined') ? globalThis : this;
  listaGuard.forEach(function (nome) {
    var fn = null;
    try { fn = gGuard[nome]; } catch (e) {}
    if (typeof fn !== 'function') { semGuard.push(nome + ' (ausente)'); return; }
    var src = '';
    try { src = Function.prototype.toString.call(fn); } catch (e2) {}
    // ✅ 25/10/2026 — correção do FALSO POSITIVO: a guarda pode estar no helper
    // "_...SemLock" chamado via _executarComLock (delegação C12), como já faz o
    // teste AUTORIZACAO_SERVIDOR (_fonteFuncaoComDelegacao). O scanner anterior
    // olhava só o corpo público e acusava salvarUsuario, confirmarRecebimento,
    // salvarItemBR e salvarItemBDBRList sem motivo.
    var extra = '', helperAusente = [];
    var reSemLock = /(_[A-Za-z0-9_]+SemLock)\s*\(/g;
    var mSem;
    while ((mSem = reSemLock.exec(src)) !== null) {
      var alvo = null;
      try { alvo = gGuard[mSem[1]]; } catch (e3) {}
      if (typeof alvo !== 'function') { helperAusente.push(mSem[1]); continue; }
      try { extra += '\n' + Function.prototype.toString.call(alvo); } catch (e4) {}
    }
    if (helperAusente.length) {
      semGuard.push(nome + ' (delega via _executarComLock mas o helper ' + helperAusente.join(',') + ' não existe)');
      return;
    }
    // Remove comentários para não confundir menção em documentação com chamada.
    var codigo = (src + extra).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    if (codigo.indexOf('exigirSessao(') === -1) semGuard.push(nome);
  });
  if (semGuard.length) probs.push('📄 Escritas sem exigirSessao(): ' + semGuard.join(', '));
  if (probs.length) return _dgFail('Guard server-side com ' + probs.length + ' problema(s).', probs);
  return _dgOk('Guard OK: token vazio/falso rejeitado; ' + listaGuard.length + ' escrita(s) chamam exigirSessao() (delegação C12 → _...SemLock considerada).');
}
/**
 * ✅ C44 (21/10/2026) — CICLO DE AUTENTICAÇÃO.
 * obterDadosUsuarioFromToken() não pode chamar nenhuma leitura protegida:
 * o guard de leitura chama exigirSessao(), que chama obterDadosUsuarioFromToken().
 * A busca interna correta é _buscarUsuarioPorEmail().
 */
function _dtAuthCiclo() {
  var probs = [];
  var fn = (typeof obterDadosUsuarioFromToken === 'function') ? obterDadosUsuarioFromToken : null;
  if (!fn) return _dgFail('obterDadosUsuarioFromToken ausente.');
  var src = '';
  try { src = Function.prototype.toString.call(fn); } catch (e) {}
  // Remove comentários para não confundir menção em documentação com chamada real.
  var codigo = String(src || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  var lista = (typeof FUNCOES_LEITURA_COM_GUARD === 'undefined') ? [] : FUNCOES_LEITURA_COM_GUARD;
  lista.forEach(function (nome) {
    if (nome === 'obterDadosUsuarioFromToken') return;
    var re = new RegExp('\\b' + nome + '\\s*\\(');
    if (re.test(codigo)) probs.push('📄 obterDadosUsuarioFromToken chama ' + nome + '() — ciclo com exigirSessao().');
  });
  if (codigo.indexOf('_buscarUsuarioPorEmail(') === -1) {
    probs.push('📄 obterDadosUsuarioFromToken não usa _buscarUsuarioPorEmail() (busca interna).');
  }
  if (probs.length) return _dgFail('Ciclo de autenticação com ' + probs.length + ' problema(s).', probs);
  return _dgOk('Sem ciclo: obterDadosUsuarioFromToken usa busca interna e não chama leituras protegidas.');
}
/**
 * ✅ C04 (20/10/2026) — CONTRATO DAS LEITURAS.
 * 1) Toda função de FUNCOES_LEITURA_COM_GUARD chama exigirLeitura(token).
 * 2) Runtime: leitura com token vazio/falso devolve vazio (fail-closed).
 */
function _dtLeitGuard() {
  var probs = [];
  var lista = (typeof FUNCOES_LEITURA_COM_GUARD === 'undefined') ? [] : FUNCOES_LEITURA_COM_GUARD;
  if (!lista.length) probs.push('📄 CONFIG.GS: FUNCOES_LEITURA_COM_GUARD ausente ou vazia.');
  var semGuard = [];
  lista.forEach(function (nome) {
    var fn = null;
    try { fn = (typeof globalThis !== 'undefined' ? globalThis : this)[nome]; } catch (e) {}
    if (typeof fn !== 'function') { semGuard.push(nome + ' (ausente)'); return; }
    var src = '';
    try { src = Function.prototype.toString.call(fn); } catch (e) {}
    if (src.indexOf('exigirLeitura(') === -1) semGuard.push(nome);
  });
  if (semGuard.length) probs.push('📄 Leituras sem exigirLeitura(): ' + semGuard.join(', '));
  // v4.7 — No editor, _editorDoProprietario() autoriza o dono por design; logo,
  // uma leitura com token vazio devolve dados LEGITIMAMENTE e o teste de runtime
  // abaixo daria falso negativo. O fail-closed só é observável no Web App.
  var noEditor = false;
  try { var ed = _editorDoProprietario(); noEditor = !!(ed && ed.ok); } catch (e) {}
  if (noEditor) {
    if (probs.length) return _dgFail('Guard de leitura com ' + probs.length + ' problema(s).', probs);
    return _dgOk('Guard de leitura OK: ' + lista.length + ' leitura(s) com exigirLeitura(); runtime fail-closed skipado no editor.', [
      'Regra: no editor vale o proprietário; o fail-closed com token vazio/falso é validado no Web App e no testeSistema.'
    ]);
  }
  try {
    var vazio = listarUsuarios('');
    if (!Array.isArray(vazio) || vazio.length !== 0) probs.push('📄 listarUsuarios com token vazio deveria devolver lista vazia.');
  } catch (e) { probs.push('📄 listarUsuarios com token vazio lançou: ' + e.message); }
  try {
    var falso = listarFornecedores('TOKEN_FALSO_INEXISTENTE_C04');
    if (!Array.isArray(falso) || falso.length !== 0) probs.push('📄 listarFornecedores com token falso deveria devolver lista vazia.');
  } catch (e) { probs.push('📄 listarFornecedores com token falso lançou: ' + e.message); }
  if (probs.length) return _dgFail('Guard de leitura com ' + probs.length + ' problema(s).', probs);
  return _dgOk('Guard de leitura OK: ' + lista.length + ' leitura(s) com exigirLeitura(); fail-closed confirmado.');
}
/**
 * ✅ C03 (20/10/2026) — CONTRATO DA MANUTENÇÃO DESTRUTIVA.
 * Toda função de FUNCOES_MANUTENCAO_COM_GUARD precisa de exigirAdminManutencao(),
 * exigirNivel() ou da checagem de trigger (_ehInvocacaoDeTrigger).
 */
function _dtManutGuard() {
  var probs = [];
  var lista = (typeof FUNCOES_MANUTENCAO_COM_GUARD === 'undefined') ? [] : FUNCOES_MANUTENCAO_COM_GUARD;
  if (!lista.length) probs.push('📄 CONFIG.GS: FUNCOES_MANUTENCAO_COM_GUARD ausente ou vazia.');
  var semGuard = [];
  lista.forEach(function (nome) {
    var fn = null;
    try { fn = (typeof globalThis !== 'undefined' ? globalThis : this)[nome]; } catch (e) {}
    if (typeof fn !== 'function') { semGuard.push(nome + ' (ausente)'); return; }
    var src = '';
    try { src = Function.prototype.toString.call(fn); } catch (e) {}
    if (src.indexOf('exigirAdminManutencao(') === -1 && src.indexOf('exigirNivel(') === -1 && src.indexOf('_ehInvocacaoDeTrigger(') === -1) {
      semGuard.push(nome);
    }
  });
  if (semGuard.length) probs.push('📄 Manutenções sem guard: ' + semGuard.join(', '));
  if (probs.length) return _dgFail('Guard de manutenção com ' + probs.length + ' problema(s).', probs);
  return _dgOk('Guard de manutenção OK: ' + lista.length + ' manutenção(ões) protegidas.');
}
/**
 * ✅ C04 (20/10/2026) — OS HTMLs PASSAM TOKEN NAS LEITURAS.
 * Se um HTML chamar .listarUsuarios() sem argumento, o guard server-side bloqueia
 * a tela. Este teste detecta a regressão ANTES do deploy.
 */
function _dtHtmlGuard() {
  var probs = [];
  var lista = (typeof FUNCOES_LEITURA_COM_GUARD === 'undefined') ? [] : FUNCOES_LEITURA_COM_GUARD;
  var arqs = Object.keys(_dgContratoUi());
  arqs.forEach(function (arq) {
    var src = _dgFonteHtml(arq);
    if (src == null) return;
    lista.forEach(function (fn) {
      var semToken = 0;
      var re = new RegExp('\\.' + fn + '\\s*\\(\\s*\\)', 'g');
      var m;
      while ((m = re.exec(src)) !== null) { semToken++; }
      if (semToken) {
        probs.push('📄 ' + arq + '.html chama .' + fn + '() sem token (' + semToken + 'x) — o guard server-side vai bloquear a tela.');
      }
    });
  });
  if (probs.length) return _dgFail(probs.length + ' chamada(s) de leitura sem token no HTML.', probs);
  return _dgOk('HTMLs OK: nenhuma leitura é chamada sem token.');
}
function _dtSessoesSaude() {
  var sh = _dgSheet(ABA_SESSOES);
  if (!sh) return _dgFail('📄 Planilha: aba SESSOES ausente.');
  var d = sh.getDataRange().getValues();
  var agora = new Date(), det = [], fails = 0, warns = 0, tokens = {};
  var trigOk = false;
  try { trigOk = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'limparSessoesMortas'; }); } catch (e) { }
  if (!trigOk) { warns++; det.push('📄 Projeto (editor > Triggers): faxina diária limparSessoesMortas NÃO instalada — rodar instalarTriggerLimpezaSessoes() 1x.'); }
  for (var i = 1; i < d.length; i++) {
    var st = String(d[i][COL_SESSAO_STATUS] || '').trim().toUpperCase();
    if (['ATIVA', 'EXPIRADA', 'ENCERRADA'].indexOf(st) === -1) { fails++; det.push('📄 SESSOES, linha ' + (i + 1) + ': status "' + st + '" inválido (esperado ATIVA/EXPIRADA/ENCERRADA).'); }
    var tok = String(d[i][COL_SESSAO_TOKEN] || '');
    if (tok) { if (tokens[tok]) { fails++; det.push('📄 SESSOES, linha ' + (i + 1) + ': token duplicado (mesmo token em duas sessões).'); } tokens[tok] = 1; }
    if (st === 'ATIVA') {
      var ult = _dgParseData(d[i][COL_SESSAO_ULTIMA_ATIVIDADE]);
      var ini = _dgParseData(d[i][COL_SESSAO_DATA_INICIO]);
      if (!ult || !ini) { fails++; det.push('📄 SESSOES, linha ' + (i + 1) + ': sessão ATIVA com data inválida/vazia (zumbi) — o próximo validarToken autocura; se persistir, revisar edição manual da aba.'); }
      else if ((agora - ult) / 60000 > TIMEOUT_INATIVIDADE_MINUTOS) { warns++; det.push('📄 SESSOES, linha ' + (i + 1) + ': sessão ATIVA vencida por inatividade — aguardando auto-cura do próximo validarToken (comportamento normal).'); }
    }
  }
  if (fails) return _dgFail(fails + ' problema(s) crítico(s) na aba SESSOES.', det);
  if (warns) return _dgWarn('SESSOES com ' + warns + ' aviso(s) (' + (d.length - 1) + ' linha(s) no total).', det);
  return _dgOk('SESSOES saudável: ' + (d.length - 1) + ' linha(s), trigger da faxina ' + (trigOk ? 'instalado' : 'AUSENTE') + '.');
}
/**
 * ✅ v3.6 — detalhes com aba+linha+e-mail e explicação do que cada checagem significa.
 */
function _dtFotosSaude() {
  var sh = _dgSheet(ABA_LOGIN);
  if (!sh) return _dgFail('📄 Planilha: aba LOGIN ausente.');
  var cols = sh.getDataRange().getNumColumns();
  if (cols < COL_LOGIN_FOTO + 1) return _dgFail('📄 LOGIN: aba tem ' + cols + ' colunas; a coluna FOTO (índice ' + COL_LOGIN_FOTO + ', letra F) não existe — adicionar no FIM da aba.');
  var d = sh.getDataRange().getValues();
  var comFoto = 0, probs = [], checks = 0;
  for (var i = 1; i < d.length; i++) {
    var raw = String(d[i][COL_LOGIN_FOTO] || '').trim();
    var quem = String(d[i][COL_LOGIN_EMAIL] || 'linha ' + (i + 1));
    if (!raw) continue;
    comFoto++;
    var id = _extrairIdDriveDeUrl(raw);
    if (!id) { probs.push('📄 LOGIN, linha ' + (i + 1) + ' (' + quem + '): coluna FOTO contém valor sem ID de Drive reconhecível ("' + raw.substring(0, 40) + '") — rodar repararFotosUrl() ou limpar a célula.'); continue; }
    if (checks < 10) {
      checks++;
      try {
        var f = DriveApp.getFileById(id);
        if (f.isTrashed()) probs.push('📄 LOGIN, linha ' + (i + 1) + ' (' + quem + '): arquivo da foto está NA LIXEIRA do Drive — reenviar a foto pelo modal de edição.');
        else if (f.getSize() === 0) probs.push('📄 LOGIN, linha ' + (i + 1) + ' (' + quem + '): arquivo da foto tem 0 BYTES (upload vazio) — reenviar a foto pelo modal de edição.');
      } catch (e) { probs.push('📄 LOGIN, linha ' + (i + 1) + ' (' + quem + '): ID de Drive inacessível (' + e.message + ') — arquivo removido ou permissão perdida.'); }
    }
  }
  if (probs.length) return _dgFail(probs.length + ' problema(s) em fotos de perfil.', probs);
  return _dgOk('FOTOS saudáveis: ' + comFoto + ' usuário(s) com foto; IDs válidos e arquivos íntegros' + (checks ? ' (Drive verificado: ' + checks + ')' : '') + '.');
}
/**
 * ✅ v4.13/C09 — hash de LOGIN válido nos DOIS formatos aceitos pelo login:
 * legado (64 hex) e o atual 'sha256$<sal 32 hex>$<hash 64 hex>' de
 * _gerarHashComSal. O check antigo só aceitava o legado e marcava como ERRO
 * o formato NOVO correto — como o próprio login migra o hash legado
 * (_migrarSenhaSeLegada), o dono "virava erro" no diag após logar no app.
 */
function _dgHashLoginValido(se) {
  var s = String(se == null ? '' : se);
  return /^[0-9a-f]{64}$/i.test(s) || /^sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/i.test(s);
}
function _dtUsuariosIntegridade() {
  var sh = _dgSheet(ABA_LOGIN);
  if (!sh) return _dgFail('📄 Planilha: aba LOGIN ausente.');
  var d = sh.getDataRange().getValues(), ids = {}, emails = {}, det = [], fails = 0, warns = 0;
  for (var i = 1; i < d.length; i++) {
    var id = d[i][COL_LOGIN_ID], em = String(d[i][COL_LOGIN_EMAIL] || ''), pe = String(d[i][COL_LOGIN_PERMISSAO] || ''), se = String(d[i][COL_LOGIN_SENHA] || '');
    var onde = '📄 LOGIN, linha ' + (i + 1) + (em ? ' (' + em + ')' : '');
    if (id === '' || id == null || isNaN(Number(id))) { fails++; det.push(onde + ': ID vazio ou não numérico — corrija para um número inteiro único.'); }
    else if (ids[id]) { fails++; det.push(onde + ': ID ' + id + ' DUPLICADO com outra linha — IDs precisam ser únicos.'); }
    else ids[id] = 1;
    if (!em || em.indexOf('@') < 1) { fails++; det.push(onde + ': e-mail vazio ou sem "@" — login impossível.'); }
    else if (emails[em.toLowerCase()]) { fails++; det.push(onde + ': e-mail DUPLICADO (o login compara em lowercase).'); }
    else emails[em.toLowerCase()] = 1;
    if (em && em !== em.toLowerCase()) { warns++; det.push(onde + ': e-mail com maiúsculas — funciona, mas o login normaliza para minúsculas; padronize para evitar confusão.'); }
    if ([PERMISSAO_ADMIN, PERMISSAO_COLAB, PERMISSAO_CONVIDADO].indexOf(pe) === -1) { fails++; det.push(onde + ': permissão "' + pe + '" inválida (esperado ADMIN, COLAB ou CONVIDADO).'); }
    if (!_dgHashLoginValido(se)) { fails++; det.push(onde + ': hash de senha fora dos formatos aceitos (legado 64 hex ou C09 "sha256$sal$hash") — use resetarSenhaUsuario para regenerar.'); }
  }
  if (fails) return _dgFail(fails + ' erro(s) de integridade na aba LOGIN.', det);
  if (warns) return _dgWarn('LOGIN íntegro, com ' + warns + ' aviso(s) de padronização.', det);
  return _dgOk('LOGIN íntegro: ' + (d.length - 1) + ' usuário(s), ids/emails/permissões/hash OK.');
}
function _dtLogsSaude() {
  var sh = _dgSheet(ABA_LOGS);
  if (!sh) return _dgFail('📄 Planilha: aba LOGS ausente.');
  var d = sh.getDataRange().getValues();
  if (d.length < 2) return _dgWarn('📄 LOGS: ainda sem registros de auditoria.');
  var ultima = _dgParseData(d[d.length - 1][COL_LOG_DATA_HORA]);
  var acoes = {};
  for (var i = 1; i < d.length; i++) { var a = String(d[i][COL_LOG_ACAO] || '').trim(); if (a) acoes[a] = 1; }
  var det = ['📄 LOGS: ' + (d.length - 1) + ' linha(s), ' + Object.keys(acoes).length + ' ações distintas registradas.'];
  if (!ultima) return _dgWarn('📄 LOGS, última linha: DATA_HORA não parseável (formato fora de dd/MM/yyyy HH:mm:ss).', det);
  var falta = ['LOGIN', 'LOGOUT'].filter(function (x) { return !acoes[x]; });
  if (falta.length) return _dgWarn('📄 LOGS: ações essenciais nunca registradas: ' + falta.join(', ') + ' (suspeitar de fluxo de login/logout sem registrarLog).', det);
  return _dgOk('LOGS saudáveis (autoria + ciclo de sessão auditáveis).', det);
}
/**
 * ✅ v3.9 — órfãos agora alimentam TAMBÉM o payload `tabela` (tabela verde no PDF).
 */
function _dtRecIntegridade() {
  var shR = _dgSheet(ABA_BDCAD_REC), shP = _dgSheet(ABA_BDPROCESSOS);
  if (!shR || !shP) return _dgFail('📄 Planilha: abas BDCAD-REC e/ou BDPROCESSOS ausentes.');
  var dR = shR.getDataRange().getValues(), dP = shP.getDataRange().getValues();
  var ids = {}, codProc = {}, det = [], fails = 0, semId = 0, orfaos = [], orfaosObj = [];
  for (var p = 1; p < dP.length; p++) { var cp = _codKey(dP[p][COL_PA_CODUNICO]); if (cp) codProc[cp] = 1; }
  for (var i = 1; i < dR.length; i++) {
    var id = dR[i][COL_REC_ID];
    if (id === null || id === undefined || String(id).trim() === '') { semId++; continue; }
    if (ids[id]) { fails++; det.push('📄 BDCAD-REC, linha ' + (i + 1) + ': ID ' + id + ' DUPLICADO — IDs de lançamento precisam ser únicos.'); } else ids[id] = 1;
    var cod = _codKey(dR[i][COL_REC_CODIGO]);
    if (cod && !codProc[cod]) {
      orfaos.push('📄 BDCAD-REC, linha ' + (i + 1) + ': Código Único "' + cod + '" NÃO existe em BDPROCESSOS (lançamento órfão) — conferir digitação do código ou exclusão do processo.');
      orfaosObj.push({ linha: i + 1, id: id, cod: cod, of: _str(dR[i][COL_REC_OF]), nf: _str(dR[i][COL_REC_NF]), forn: _str(dR[i][COL_REC_FORNECEDOR]) });
    }
  }
  if (orfaos.length) det = det.concat(['WARN órfãos: ' + orfaos.length].concat(orfaos.slice(0, 10)));
  if (semId) det.push('📄 BDCAD-REC: ' + semId + ' linha(s) sem ID (ignoradas pelas listagens por design — preencher ID se forem lançamentos reais).');
  if (fails) return _dgFail(fails + ' erro(s) de integridade na aba BDCAD-REC.', det);
  // ✅ v3.9: tabela estruturada dos órfãos (cap 40 + nota de omissão)
  var extra = null;
  if (orfaosObj.length) {
    var CAPT = 40;
    var tabBody = [];
    for (var k = 0; k < orfaosObj.length && k < CAPT; k++) {
      var o = orfaosObj[k];
      tabBody.push([String(o.linha), String(o.id), o.cod, o.of || '-', o.nf || '-', o.forn || '-']);
    }
    if (orfaosObj.length > CAPT) tabBody.push(['…', '', '', '', '', '(+ ' + (orfaosObj.length - CAPT) + ' ocorrência(s) não listadas — ver Logger)']);
    extra = {
      tabela: {
        titulo: 'rec_integ — ' + orfaosObj.length + ' lançamento(s) órfão(s) em BDCAD-REC (Código Único sem par em BDPROCESSOS).',
        notas: ['AÇÃO: conferir digitação do Código Único (zeros à esquerda são DADO) ou exclusão do processo; órfãos pesam nos cards de RECEBIDOS mas não nos de RECEBIMENTO.'],
        head: ['Linha BDCAD-REC', 'ID', 'Código Único', 'OF', 'NF', 'Fornecedor'],
        widths: [30, 15, 40, 30, 30, 142],
        body: tabBody
      }
    };
  }
  return _dgOk('BDCAD-REC íntegro: ' + Object.keys(ids).length + ' IDs únicos' + (orfaos.length ? ', ' + orfaos.length + ' órfão(s) monitorado(s)' : ', zero órfãos') + '.', det, extra);
}
/**
 * ✅ v3.9 — INTEGRIDADE DE BDFORNECEDORES (módulo Gestão de Fornecedores).
 * Checa: IDs numéricos únicos, nome obrigatório, REFERENCIA duplicada (warn —
 * é a chave do _mapaFornecedores no MDLICITADOS) e e-mails com '@'.
 */
function _dtFornIntegridade() {
  if (typeof COL_FORN_EMAIL !== 'number' || typeof COL_FORN_OBS !== 'number') {
    return _dgWarn('📄 CONFIG.GS desatualizado: constantes de fornecedores (v1.9) ausentes — teste forn_integ pulado.');
  }
  var sh = _dgSheet(ABA_BDFORNECEDORES);
  if (!sh) return _dgFail('📄 Planilha: aba BDFornecedores ausente.');
  var d = sh.getDataRange().getValues();
  if (d.length < 2) return _dgWarn('📄 BDFORNECEDORES: ainda sem fornecedores cadastrados.');
  var ids = {}, refs = {}, det = [], fails = 0, warns = 0, n = 0;
  for (var i = 1; i < d.length; i++) {
    var id = d[i][COL_FORN_ID];
    var nome = _str(d[i][COL_FORN_NOME]).trim();
    var ref = _str(d[i][COL_FORN_REFERENCIA]).trim();
    var email = _str(d[i][COL_FORN_EMAIL]).trim();
    var emailAlt = _str(d[i][COL_FORN_EMAIL_ALT]).trim();
    if (!nome && (id === '' || id == null) && !ref) continue; // linha vazia
    n++;
    var onde = '📄 BDFORNECEDORES, linha ' + (i + 1) + (nome ? ' (' + nome + ')' : '');
    if (id === '' || id == null || isNaN(Number(id))) { fails++; det.push(onde + ': ID vazio ou não numérico — corrija para um número inteiro único.'); }
    else if (ids[id]) { fails++; det.push(onde + ': ID ' + id + ' DUPLICADO — IDs de fornecedor precisam ser únicos.'); }
    else ids[id] = 1;
    if (!nome) { fails++; det.push(onde + ': FORNECEDOR (nome) vazio — o cadastro exige nome (salvarFornecedor recusa sem nome).'); }
    if (ref) {
      if (refs[ref.toLowerCase()]) { warns++; det.push(onde + ': REFERENCIA "' + ref + '" DUPLICADA — a referência é chave de mapeamento p/ OFs (_mapaFornecedores); revise.'); }
      else refs[ref.toLowerCase()] = 1;
    }
    if (email && email.indexOf('@') < 1) { warns++; det.push(onde + ': E-mail sem "@" ("' + email + '").'); }
    if (emailAlt && emailAlt.indexOf('@') < 1) { warns++; det.push(onde + ': E-mail alternativo sem "@" ("' + emailAlt + '").'); }
  }
  if (!n) return _dgWarn('📄 BDFORNECEDORES: nenhuma linha com dados (aba vazia).');
  if (fails) return _dgFail(fails + ' erro(s) crítico(s) na aba BDFORNECEDORES.', det);
  if (warns) return _dgWarn('BDFORNECEDORES com ' + warns + ' aviso(s) (' + n + ' fornecedor(es)).', det);
  return _dgOk('BDFORNECEDORES íntegro: ' + n + ' fornecedor(es), IDs únicos, nomes/referências/e-mails OK.');
}
/**
 * ✅ v3.9 — divergências viram payload `tabela` (head/widths/body montados no servidor).
 * Bullets de texto continuam sendo gerados para o Logger (compatibilidade).
 */
function _dtProcAgregados() {
  var shR = _dgSheet(ABA_BDCAD_REC), shP = _dgSheet(ABA_BDPROCESSOS);
  if (!shR || !shP) return _dgFail('📄 Planilha: abas BDCAD-REC e/ou BDPROCESSOS ausentes.');
  var dR = shR.getDataRange().getValues(), dP = shP.getDataRange().getValues();
  var somas = {};
  for (var i = 1; i < dR.length; i++) { var c = _codKey(dR[i][COL_REC_CODIGO]); if (c) somas[c] = (somas[c] || 0) + _parseQtdSeguro(dR[i][COL_REC_QTD]); }
  var legenda = 'LEGENDA: "hoje" = o que está GRAVADO nas colunas QTD RECEBIDA / QTD PENDÊNCIA / STATUS ENTREGA da aba BDPROCESSOS; "regra" = cálculo único do sistema (recebido = soma dos lançamentos de BDCAD-REC pelo Código Único; pendência = pedido − recebido − saldo cancelado, zerada quando o EMPENHO está CANCELADO; status derivado de _pendStatusSaldo — C49: STATUS EMPENHO (col. 18) decide CANCELADO/SALDO CANCELADO — com trava de CANCELADO/SALDO CANCELADO).';
  var div = [], semOF = 0;
  var tabBody = []; // ✅ v3.9: linhas da tabela do PDF
  for (var j = 1; j < dP.length; j++) {
    var row = dP[j];
    if (!_str(row[COL_PA_NUMOF]).trim()) semOF++;
    var cod = _codKey(row[COL_PA_CODUNICO]);
    var saldo = _parseQtdSeguro(row[COL_PA_SALDOCANCELADO]);
    var temRec = (cod && (cod in somas));
    if (!temRec && saldo <= 0) continue;
    var recebida = temRec ? somas[cod] : _parseQtdSeguro(row[COL_PA_QTDRECEBIDA]);
    var r = _pendStatusSaldo(row[COL_PA_QTD], recebida, saldo, row[COL_PA_STATUSEMP]);
    var curSt = String(row[COL_PA_STATUSENTREGA] || '').trim().toUpperCase();
    var stFin = _statusTravado(curSt, r.status);   // ✅ C47 trava (CANCELADO/SALDO CANCELADO)
    var stRec = _parseQtdSeguro(row[COL_PA_QTDRECEBIDA]);
    var stPend = _parseQtdSeguro(row[COL_PA_QTDPENDENCIA]);
    if (stRec !== recebida || stPend !== r.pend || curSt !== stFin) {
      var ofTxt = _str(row[COL_PA_NUMOF]).trim() || 'sem OF';
      var diffs = [];
      var camposDiv = [];
      if (stRec !== recebida) {
        diffs.push('QTD RECEBIDA (planilha ' + stRec + ' ≠ soma real dos lançamentos ' + recebida + ')');
        camposDiv.push({ nome: 'QTD RECEBIDA', planilha: String(stRec), regra: String(recebida) });
      }
      if (stPend !== r.pend) {
        diffs.push('QTD PENDÊNCIA (planilha ' + stPend + ' ≠ calculada ' + r.pend + ')');
        camposDiv.push({ nome: 'QTD PENDÊNCIA', planilha: String(stPend), regra: String(r.pend) });
      }
      if (curSt !== stFin) {
        diffs.push('STATUS ENTREGA (planilha "' + (curSt || 'vazio') + '" ≠ calculado "' + stFin + '")');
        camposDiv.push({ nome: 'STATUS ENTREGA', planilha: (curSt || 'vazio'), regra: stFin });
      }
      var extra = '';
      var refErro = '';
      if (String(row[COL_PA_STATUSENTREGA]).indexOf('#REF') !== -1 || String(row[COL_PA_QTDRECEBIDA]).indexOf('#REF') !== -1 || String(row[COL_PA_QTDPENDENCIA]).indexOf('#REF') !== -1) {
        extra = ' ⚠️ HÁ ERRO DE FÓRMULA (#REF!) NESTA LINHA: corrigir MANUALMENTE na planilha ANTES de qualquer reparo automático.';
        refErro = '#REF!';
      }
      div.push('📄 BDPROCESSOS DE AQUISIÇÃO, linha ' + (j + 1) + ' | Código Único "' + cod + '" | OF ' + ofTxt + ' → HOJE: Recebido=' + stRec + ', Pendência=' + stPend + ', Status="' + (curSt || 'vazio') + '" | PELA REGRA: Recebido=' + recebida + ', Pendência=' + r.pend + ', Status="' + stFin + '" | DIVERGEM: ' + diffs.join('; ') + '.' + extra + ' AÇÃO: simular com reparoGeralBdProcessosV2(true) e, aprovado o log, aplicar com reparoGeralBdProcessosV2(false).');
      // ✅ v3.9: monta as linhas da tabela
      if (refErro) tabBody.push([String(j + 1), cod, ofTxt, '(ERRO FÓRMULA)', '#REF!', 'Corrigir MANUAL']);
      for (var ci = 0; ci < camposDiv.length; ci++) tabBody.push([String(j + 1), cod, ofTxt, camposDiv[ci].nome, camposDiv[ci].planilha, camposDiv[ci].regra]);
    }
  }
  if (div.length) {
    return _dgFail(div.length + ' linha(s) da aba BDPROCESSOS fora da regra única.', [legenda].concat(div.slice(0, 12)), {
      tabela: {
        titulo: 'proc_agreg — Agregados de BDPROCESSOS vs regra única: ' + div.length + ' linha(s) fora da regra única.',
        notas: [legenda, 'AÇÃO: simular com reparoGeralBdProcessosV2(true) e, aprovado o log, aplicar com reparoGeralBdProcessosV2(false).'],
        head: ['Linha', 'Código Único', 'OF', 'Campo', 'Na Planilha', 'Pela Regra'],
        widths: [15, 40, 30, 62, 70, 70],
        body: tabBody
      }
    });
  }
  return _dgOk('Agregados de BDPROCESSOS 100% coerentes com _pendStatusSaldo + trava (CANCELADO/SALDO CANCELADO). (linhas sem OF: ' + semOF + ', fora do fluxo por design)');
}
/**
 * ✅ v3.9 — AVISO com TABELA ÂMBAR: uma linha por ocorrência (cap 40/grupo + nota de omissão).
 */
function _dtProcRegras() {
  var shP = _dgSheet(ABA_BDPROCESSOS);
  if (!shP) return _dgFail('📄 Planilha: aba BDPROCESSOS ausente.');
  var d = shP.getDataRange().getValues(), det = [], warns = 0;
  var CAPT = 40;
  var ofBad = 0, cancComRec = 0, cancSemEmp = 0;
  var salCancSemRec = 0, salCancPendNeg = 0, empCancStComum = 0;
  var amostrasOf = [], amostrasCancRec = [], amostrasSemEmp = [], amostrasSalCanc = [], amostrasEmpCanc = [];
  var tabBody = [];
  for (var i = 1; i < d.length; i++) {
    var of = _str(d[i][COL_PA_NUMOF]).trim();
    var st = String(d[i][COL_PA_STATUSENTREGA] || '').trim().toUpperCase();
    var emp = _str(d[i][COL_PA_STATUSEMP]).trim().toUpperCase();
    var empCanc = _statusEmpenhoCancelado(d[i][COL_PA_STATUSEMP]);
    var rec = _parseQtdSeguro(d[i][COL_PA_QTDRECEBIDA]);
    var sal = _parseQtdSeguro(d[i][COL_PA_SALDOCANCELADO]);
    if (of && !/^\d{4}\/\d{4}$/.test(of)) {
      ofBad++;
      if (amostrasOf.length < 6) amostrasOf.push('📄 BDPROCESSOS, linha ' + (i + 1) + ': Nº OF "' + of + '" fora do padrão 0000/0000.');
      if (ofBad <= CAPT) tabBody.push([String(i + 1), of, st || '-', emp || '-', String(rec), String(sal), 'Nº OF fora do padrão 0000/0000']);
    }
    if (st === 'CANCELADO' && rec > 0) {
      cancComRec++;
      if (amostrasCancRec.length < 6) amostrasCancRec.push('📄 BDPROCESSOS, linha ' + (i + 1) + ': STATUS=CANCELADO mas QTD RECEBIDA=' + rec + ' > 0 (padronizar com cancelarSaldoPendenteBdProcessos → SALDO CANCELADO + EMPENHO CANCELADO).');
      if (cancComRec <= CAPT) tabBody.push([String(i + 1), of || '-', st, emp || '-', String(rec), String(sal), 'CANCELADO com QTD RECEBIDA > 0 (padronizar p/ SALDO CANCELADO)']);
    }
    // ✅ C49 — CANCELADO/SALDO CANCELADO só se derivam do STATUS EMPENHO (col. 18);
    // saldo cancelado > 0 NÃO decide mais status (ex. 1 do proprietário: ENTREGUE).
    if ((st === 'CANCELADO' || st === 'SALDO CANCELADO') && !empCanc) {
      cancSemEmp++;
      if (amostrasSemEmp.length < 6) amostrasSemEmp.push('📄 BDPROCESSOS, linha ' + (i + 1) + ': STATUS="' + st + '" mas STATUS EMPENHO="' + (emp || 'vazio') + '" — a régua C49 só reproduz esse status com o empenho marcado CANCELADO (trava R9 mantém o status; marcar col. 18 para consistir).');
      if (cancSemEmp <= CAPT) tabBody.push([String(i + 1), of || '-', st, emp || '-', String(rec), String(sal), 'Status cancelado sem EMPENHO CANCELADO (marcar col. 18)']);
    }
    if (st === 'SALDO CANCELADO') {
      if (rec <= 0) {
        salCancSemRec++;
        if (amostrasSalCanc.length < 6) amostrasSalCanc.push('📄 BDPROCESSOS, linha ' + (i + 1) + ': STATUS=SALDO CANCELADO sem recebimento — deveria ser CANCELADO (cancelamento total).');
        if (salCancSemRec <= CAPT) tabBody.push([String(i + 1), of || '-', st, emp || '-', String(rec), String(sal), 'SALDO CANCELADO sem recebimento (deveria ser CANCELADO)']);
      } else {
        var pendC = _parseQtdSeguro(d[i][COL_PA_QTDPENDENCIA]);
        if (pendC < 0) {
          salCancPendNeg++;
          if (amostrasSalCanc.length < 6) amostrasSalCanc.push('📄 BDPROCESSOS, linha ' + (i + 1) + ': STATUS=SALDO CANCELADO com PENDÊNCIA negativa (' + pendC + ') — recebimento após o cancelamento; revisar manualmente (trava R9 mantém o status).');
          if (salCancPendNeg <= CAPT) tabBody.push([String(i + 1), of || '-', st, emp || '-', String(rec), String(sal), 'SALDO CANCELADO com pendência negativa (' + pendC + ')']);
        }
      }
    }
    if (empCanc && st !== 'CANCELADO' && st !== 'SALDO CANCELADO') {
      empCancStComum++;
      if (amostrasEmpCanc.length < 6) amostrasEmpCanc.push('📄 BDPROCESSOS, linha ' + (i + 1) + ': STATUS EMPENHO=CANCELADO mas STATUS ENTREGA="' + (st || 'vazio') + '" — padronizar com reparoGeralBdProcessosV2 (simulação) → CANCELADO (sem recebimento) ou SALDO CANCELADO (com recebimento).');
      if (empCancStComum <= CAPT) tabBody.push([String(i + 1), of || '-', st || '-', emp, String(rec), String(sal), 'Empenho CANCELADO com status comum (padronizar)']);
    }
  }
  var omit = (ofBad > CAPT ? ofBad - CAPT : 0) + (cancComRec > CAPT ? cancComRec - CAPT : 0) + (cancSemEmp > CAPT ? cancSemEmp - CAPT : 0) +
    ((salCancSemRec > CAPT ? salCancSemRec - CAPT : 0) + (salCancPendNeg > CAPT ? salCancPendNeg - CAPT : 0) + (empCancStComum > CAPT ? empCancStComum - CAPT : 0));
  if (omit > 0) tabBody.push(['…', '', '', '', '', '', '(+ ' + omit + ' ocorrência(s) não listadas — ver Logger)']);
  if (ofBad) { warns++; det = det.concat(['WARN OF fora do padrão: ' + ofBad].concat(amostrasOf)); }
  if (cancComRec) { warns++; det = det.concat(['WARN CANCELADO com recebimento > 0: ' + cancComRec].concat(amostrasCancRec)); }
  if (cancSemEmp) { warns++; det = det.concat(['WARN status cancelado SEM empenho cancelado (col. 18): ' + cancSemEmp].concat(amostrasSemEmp)); }
  if (salCancSemRec || salCancPendNeg) {
    warns++;
    det = det.concat(['WARN SALDO CANCELADO anômalo (sem recebimento: ' + salCancSemRec + ' | pendência negativa: ' + salCancPendNeg + ')'].concat(amostrasSalCanc));
  }
  if (empCancStComum) { warns++; det = det.concat(['WARN empenho CANCELADO com status comum (candidato a padronização): ' + empCancStComum].concat(amostrasEmpCanc)); }
  if (warns) {
    return _dgWarn('Regras de OF/CANCELADO com ' + warns + ' ponto(s) de atenção (amostras listadas; totais no início de cada grupo).', det, {
      tabela: {
        titulo: 'proc_regras — Formato de OF + semântica C49 (STATUS EMPENHO decide CANCELADO/SALDO CANCELADO): ' + warns + ' ponto(s) de atenção (OF fora padrão: ' + ofBad + ' | CANCELADO c/ recebimento: ' + cancComRec + ' | cancelado s/ empenho marcado: ' + cancSemEmp + ' | SALDO CANCELADO anômalo: ' + (salCancSemRec + salCancPendNeg) + ' | empenho cancelado c/ status comum: ' + empCancStComum + ').',
        notas: ['AÇÃO: linhas CANCELADO com recebimento são padronizadas por cancelarSaldoPendenteBdProcessos (simular antes de aplicar — grava também STATUS EMPENHO=CANCELADO); empenho CANCELADO com status comum por reparoGeralBdProcessosV2 (simulação); status cancelado sem a coluna 18 marcada: marcar STATUS EMPENHO=CANCELADO manualmente (o cancelamento é decidido pelo usuário após contato com o fornecedor). NÃO editar status/saldo manualmente na planilha.'],
        head: ['Linha', 'Nº OF', 'Status Entrega', 'Status Empenho', 'QTD Recebida', 'Saldo Cancelado', 'Apontamento'],
        widths: [15, 26, 28, 26, 26, 26, 104],
        body: tabBody
      }
    });
  }
  return _dgOk('Formatos de OF e semântica C49 (empenho decide CANCELADO/SALDO CANCELADO) coerentes.');
}
function _dtCards() {
  try {
    var ano = String(new Date().getFullYear());
    // C46: o suite já foi autorizado (diagnosticarSistema/obterRelatorioDiagnostico);
    // chama a implementação interna para não exigir token duas vezes.
    var res = _diagnosticarCardsRecebimentoImpl(ano);
    return _dgOk('Auditoria completa de cards executada p/ ' + ano + ' (log detalhado no Logger; resumo no PDF).', [res]);
  } catch (e) {
    return _dgWarn('diagnosticarCardsRecebimento falhou isoladamente: ' + (e && e.message ? e.message : String(e)) + ' | ' + _dgLocalDoErro(e));
  }
}
// C46 — contrato estático: diagnósticos que leem dados precisam de guard.
function _dtDiagGuard() {
  var faltas = [];
  if (typeof FUNCOES_DIAGNOSTICO_COM_GUARD === 'undefined' || !Array.isArray(FUNCOES_DIAGNOSTICO_COM_GUARD)) {
    return _dgFail('FUNCOES_DIAGNOSTICO_COM_GUARD ausente no CONFIG (C46).');
  }
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  FUNCOES_DIAGNOSTICO_COM_GUARD.forEach(function (nome) {
    var fn = g ? g[nome] : null;
    if (typeof fn !== 'function') { faltas.push(nome + ' ausente'); return; }
    var src = '';
    try { src = Function.prototype.toString.call(fn); } catch (e) {}
    if (src.indexOf('exigirLeitura(') === -1) faltas.push(nome + ' sem exigirLeitura');
  });
  if (typeof _diagnosticarCardsRecebimentoImpl !== 'function') {
    faltas.push('_diagnosticarCardsRecebimentoImpl ausente');
  }
  var srcCards = '';
  try { srcCards = Function.prototype.toString.call(diagnosticarCardsRecebimento); } catch (e) {}
  if (srcCards.indexOf('_diagnosticarCardsRecebimentoImpl(') === -1) {
    faltas.push('diagnosticarCardsRecebimento não delega para a impl');
  }
  if (faltas.length) return _dgFail('Diagnósticos públicos sem guard (C46): ' + faltas.join(' | '));
  return _dgOk('4 diagnósticos exigem sessão/editor (exigirLeitura) antes de ler dados (C46).', [
    'Regra: token opcional como último parâmetro; no editor vale o proprietário.'
  ]);
}
/**
 * ✅ P0-5 (11/11/2026) — CONTRATO DO CACHE DE VALIDAÇÃO DE SESSÃO.
 *
 * SOMENTE LEITURA: não grava na planilha nem no CacheService (só lê o source
 * das funções e exercita os helpers puros da chave).
 *
 * Confere:
 *   - existência dos 8 helpers privados do P0-5;
 *   - TTL máximo de 60 s (configuração e teto absoluto);
 *   - chave POR TOKEN (nunca global, nunca com o token em claro);
 *   - armazenamento SOMENTE de validação POSITIVA;
 *   - invalidação no logout (encerrarSessao) e em _encerrarSessoesAnteriores;
 *   - fallback para validarTokenSessao (autoridade final) no cache ausente,
 *     inválido, inconsistente ou com erro;
 *   - ausência de senha/hash no payload do cache;
 *   - preservação dos contratos de leitura e escrita (fail-closed).
 */
function _dtCacheSessaoP05() {
  var probs = [];
  var G = (typeof globalThis !== 'undefined') ? globalThis : this;
  var helpers = ['_chaveCacheSessao', '_lerCacheSessao', '_gravarCacheSessao',
    '_removerCacheSessao', '_cacheSessaoValido', '_backendCacheSessao',
    '_ttlCacheSessao', '_impressaoTokenSessao'];
  helpers.forEach(function (h) {
    if (typeof G[h] !== 'function') probs.push('UTEIS.GS: helper do P0-5 "' + h + '()" AUSENTE.');
  });
  // TTL máximo de 60 s (janela extra de autorização).
  if (typeof CACHE_SESSAO_TTL_SEGUNDOS !== 'number' || CACHE_SESSAO_TTL_SEGUNDOS <= 0) {
    probs.push('CONFIG.GS: CACHE_SESSAO_TTL_SEGUNDOS ausente ou invalido (deve ser > 0 e <= 60).');
  } else if (CACHE_SESSAO_TTL_SEGUNDOS > 60) {
    probs.push('CONFIG.GS: CACHE_SESSAO_TTL_SEGUNDOS (' + CACHE_SESSAO_TTL_SEGUNDOS + 's) acima do maximo de 60s.');
  }
  if (typeof CACHE_SESSAO_TTL_TETO_SEGUNDOS !== 'number' || CACHE_SESSAO_TTL_TETO_SEGUNDOS <= 0) {
    probs.push('CONFIG.GS: CACHE_SESSAO_TTL_TETO_SEGUNDOS ausente ou invalido (deve ser > 0 e <= 60).');
  } else if (CACHE_SESSAO_TTL_TETO_SEGUNDOS > 60) {
    probs.push('CONFIG.GS: CACHE_SESSAO_TTL_TETO_SEGUNDOS (' + CACHE_SESSAO_TTL_TETO_SEGUNDOS + 's) acima do maximo de 60s.');
  }
  // Chave por token (nunca global).
  var t1 = 'DIAG_TOKEN_A_' + Date.now();
  var t2 = 'DIAG_TOKEN_B_' + Date.now();
  try {
    var k1 = String(G['_chaveCacheSessao'](t1));
    var k2 = String(G['_chaveCacheSessao'](t2));
    if (!k1) probs.push('UTEIS.GS: _chaveCacheSessao() devolveu chave vazia.');
    if (k1 === k2) probs.push('UTEIS.GS: a chave do cache de sessao precisa ser por token (nunca global).');
    if (k1.indexOf(t1) !== -1) probs.push('UTEIS.GS: a chave do cache nao pode conter o token em claro.');
  } catch (e) {
    probs.push('UTEIS.GS: _chaveCacheSessao() lancou: ' + (e && e.message ? e.message : e));
  }
  // Fonte das funções protegidas.
  var srcValidar = '', srcLogout = '', srcAnteriores = '', srcGravar = '', srcValido = '';
  try { srcValidar = Function.prototype.toString.call(G['validarTokenSessao']); } catch (e2) { }
  try { srcLogout = Function.prototype.toString.call(G['encerrarSessao']); } catch (e3) { }
  try { srcAnteriores = Function.prototype.toString.call(G['_encerrarSessoesAnteriores']); } catch (e4) { }
  try { srcGravar = Function.prototype.toString.call(G['_gravarCacheSessao']); } catch (e5) { }
  try { srcValido = Function.prototype.toString.call(G['_cacheSessaoValido']); } catch (e6) { }
  // Fallback para a autoridade final + gravação só do positivo.
  if (srcValidar.indexOf('_lerCacheSessao(') === -1) probs.push('UTEIS.GS: validarTokenSessao nao consulta o cache do P0-5.');
  if (srcValidar.indexOf('_cacheSessaoValido(') === -1) probs.push('UTEIS.GS: validarTokenSessao nao valida o payload localmente (vencimento/inatividade).');
  if (srcValidar.indexOf('_gravarCacheSessao(') === -1) probs.push('UTEIS.GS: validarTokenSessao nao grava a validacao positiva no cache.');
  if (srcValidar.indexOf('getDataRange') === -1) probs.push('UTEIS.GS: validarTokenSessao perdeu o caminho autoritativo (leitura da aba SESSOES).');
  if (srcGravar.indexOf('STATUS_SESSAO_ATIVA') === -1) probs.push('UTEIS.GS: _gravarCacheSessao nao exige sessao ATIVA (so validacao positiva entra no cache).');
  // Invalidação no logout e no encerramento de sessões anteriores.
  if (srcLogout.indexOf('_removerCacheSessao(') === -1) probs.push('UTEIS.GS: encerrarSessao (logout) nao invalida o cache do token.');
  if (srcAnteriores.indexOf('_removerCacheSessao(') === -1) probs.push('UTEIS.GS: _encerrarSessoesAnteriores nao invalida o cache dos tokens encerrados.');
  // Checagens locais (vencimento absoluto e inatividade).
  if (srcValido.indexOf('ven') === -1) probs.push('UTEIS.GS: _cacheSessaoValido nao confere o vencimento absoluto.');
  if (srcValido.indexOf('TIMEOUT_INATIVIDADE_MINUTOS') === -1) probs.push('UTEIS.GS: _cacheSessaoValido nao confere a inatividade localmente.');
  var srcRenovar = '';
  try { srcRenovar = Function.prototype.toString.call(G['_renovarAtividadeSessao']); } catch (e7) { }
  if (srcRenovar.indexOf('COL_SESSAO_TOKEN') === -1) probs.push('UTEIS.GS: a renovacao de atividade nao confere o token da linha (P0-5).');
  if (srcRenovar.indexOf('COL_SESSAO_ULTIMA_ATIVIDADE') === -1) probs.push('UTEIS.GS: a renovacao de atividade nao grava ULTIMA_ATIVIDADE (P0-5).');
  if (srcValidar.indexOf('_renovarAtividadeSessao(') === -1) probs.push('UTEIS.GS: validarTokenSessao nao renova a atividade da sessao (P0-5).');
  if (srcValidar.indexOf('payload.g') === -1) probs.push('UTEIS.GS: validarTokenSessao nao limita a janela do cache sem validacao autoritativa (P0-5).');
  if (typeof CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS !== 'number' || CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS <= 0) {
    probs.push('CONFIG.GS: CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS ausente ou invalido (a atividade precisa ser renovada em intervalo curto).');
  } else if (CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS >= AVISO_EXPIRACAO_SEGUNDOS) {
    probs.push('CONFIG.GS: CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS (' + CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS + 's) maior ou igual a janela de aviso (' + AVISO_EXPIRACAO_SEGUNDOS + 's) - a sessao pode expirar antes do clique em Permanecer.');
  }
  // Ausência de senha/hash no payload.
  if (srcGravar.toLowerCase().indexOf('senha') !== -1) probs.push('UTEIS.GS: o cache de sessao nao pode guardar senha/hash.');
  if (srcGravar.indexOf('COL_LOGIN_SENHA') !== -1) probs.push('UTEIS.GS: o cache de sessao nao pode ler a coluna SENHA.');
  // Contratos de leitura e escrita preservados (fail-closed).
  if (typeof FUNCOES_LEITURA_COM_GUARD === 'undefined' || !FUNCOES_LEITURA_COM_GUARD.length) probs.push('CONFIG.GS: FUNCOES_LEITURA_COM_GUARD ausente ou vazia.');
  if (typeof FUNCOES_ESCRITA_COM_GUARD === 'undefined' || !FUNCOES_ESCRITA_COM_GUARD.length) probs.push('CONFIG.GS: FUNCOES_ESCRITA_COM_GUARD ausente ou vazia.');
  var semSessao = null;
  try { semSessao = G['validarTokenSessao'](''); } catch (e7) { }
  if (semSessao !== null) probs.push('UTEIS.GS: validarTokenSessao("") deve devolver null (fail-closed).');
  if (probs.length) return _dgFail('Contrato do cache de sessao (P0-5) violado (' + probs.length + ').', probs);
  return _dgOk('Cache de sessao (P0-5): chave por token, TTL <= 60s, so validacao positiva, invalidacao no logout e no encerramento de sessoes anteriores.', [
    'Contrato de 119 funcoes; 28 testes na suite de diagnostico.'
  ]);
}

/**
 * ✅ P0-6 (11/11/2026) — CONTRATO DO AVATAR ADIADO (somente leitura).
 *
 * Confere, nas 4 telas que exibem avatar (menu + 3 módulos):
 *   - o carregador adiado existe e é agendado (tela pronta + idle);
 *   - NUNCA há chamada ao servidor sem token;
 *   - NUNCA há chamada duplicada;
 *   - a resposta de uma sessão antiga (logout) é ignorada;
 *   - o fallback visual é preservado;
 *   - o bloco é IDÊNTICO nas 4 telas (paridade).
 */
function _dtAvatarP06() {
  var probs = [];
  var ARQS = ['menuPrincipal', 'moduloUsuarios', 'moduloLicitados', 'moduloFornecedores'];
  var blocos = [];
  ARQS.forEach(function (a) {
    var src = _dgFonteHtml(a);
    if (!src) { probs.push('📄 ' + a + '.html ilegível: não foi possível conferir o avatar adiado (P0-6).'); return; }
    if (src.indexOf('function sigasCarregarAvatarTopo()') === -1) probs.push('📄 ' + a + '.html: carregador de avatar adiado (P0-6) ausente.');
    if (src.indexOf('function sigasAgendarAvatarTopo()') === -1) probs.push('📄 ' + a + '.html: agendador do avatar (P0-6) ausente.');
    if (src.indexOf('if (!token) return false;') === -1) probs.push('📄 ' + a + '.html: o avatar pode chamar o servidor SEM token (P0-6).');
    if (src.indexOf('if (st.pendente) return false;') === -1) probs.push('📄 ' + a + '.html: o avatar pode duplicar a chamada (P0-6).');
    if (src.indexOf('if (atual !== token) return;') === -1) probs.push('📄 ' + a + '.html: o avatar não ignora a resposta de uma sessão antiga (P0-6).');
    if (src.indexOf('if (!r || !r.sucesso || !r.foto) return;') === -1) probs.push('📄 ' + a + '.html: o avatar não preserva o fallback visual (P0-6).');
    if (src.indexOf('sigasNotificarTelaPronta') === -1) probs.push('📄 ' + a + '.html: o avatar não é adiado até a tela principal ficar pronta (P0-6).');
    if (src.indexOf('obterMinhaFotoDataUrl(token)') === -1) probs.push('📄 ' + a + '.html: o avatar não usa obterMinhaFotoDataUrl (P0-6).');
    // extrai o bloco para comparar a paridade entre as telas
    var linhas = src.split('\n');
    var ini = -1;
    for (var i = 0; i < linhas.length; i++) {
      if (linhas[i].replace(/^\s+/, '').indexOf('function sigasCarregarAvatarTopo(') === 0) { ini = i; break; }
    }
    if (ini === -1) { blocos.push(''); return; }
    var out = [linhas[ini]];
    for (var j = ini + 1; j < linhas.length && j < ini + 120; j++) {
      if (/^function [A-Za-z0-9_]+\(/.test(linhas[j])) break;
      if (/^document\.addEventListener/.test(linhas[j])) break;
      out.push(linhas[j]);
    }
    blocos.push(out.join('\n').replace(/\r/g, ''));
  });
  blocos.forEach(function (b, i) {
    if (!b) { probs.push('📄 ' + ARQS[i] + '.html: bloco do carregador de avatar não extraído (P0-6).'); return; }
    if (b !== blocos[0]) probs.push('📄 ' + ARQS[i] + '.html: o carregador de avatar diverge do de ' + ARQS[0] + ' (P0-6 exige paridade).');
  });
  if (probs.length) return _dgFail('Contrato do avatar adiado (P0-6) violado (' + probs.length + ').', probs);
  return _dgOk('Avatar adiado (P0-6) nas 4 telas: carga tardia, sem token, sem duplicidade, resposta de sessao antiga ignorada e fallback preservado.');
}

/**
 * ✅ P0-6 (11/11/2026) — ARTEFATO DE PATCH NOS HTMLs (somente leitura).
 *
 * Um patch colado por engano deixou a linha
 * "+      window.__TT_FONTES = estadoTela.fontesFrontend;" dentro do
 * `<script>` do telaTestes.html. Isso derrubou o JavaScript inteiro da tela
 * (SyntaxError) e a tela ?page=testes ficava presa em "Carregando..."
 * para sempre — sem nenhum guarda accusing, porque a suíte e o diagnóstico
 * só olhavam para o SERVIDOR. A varredura usa o helper
 * `_artefatosPatchNoArquivo` (definido em testeSistema.js, mesmo escopo).
 */
function _dtArtefatoPatch() {
  var ARQS = ['index', 'menuPrincipal', 'moduloUsuarios', 'moduloLicitados', 'moduloFornecedores', 'telaTestes', 'testesNavegador'];
  if (typeof _artefatosPatchNoArquivo !== 'function') {
    return _dgWarn('Guarda de artefato de patch indisponivel (_artefatosPatchNoArquivo ausente no projeto).', []);
  }
  var probs = [], analisados = 0;
  ARQS.forEach(function (a) {
    var src = _dgFonteHtml(a);
    if (src == null) { probs.push('📄 ' + a + '.html ilegível: não foi possível varrer artefatos de patch.'); return; }
    analisados++;
    var achados = _artefatosPatchNoArquivo(a + '.html', src);
    achados.forEach(function (p) { probs.push('📄 ' + p); });
  });
  if (probs.length) return _dgFail('Artefato de patch/conflito em ' + probs.length + ' HTML(s) — o <script> inteiro quebra e a tela fica presa em Carregando.', probs);
  return _dgOk('Nenhum artefato de patch ou conflito de merge nos ' + analisados + ' HTML(s) do projeto.');
}
// ############################# SUITE (LAZY) #############################
function _dgSuite() {
  return [
    { id: 'self_check', cat: 'infra', nome: 'Carga/consts acessíveis', fn: _dtSelfCheck },
    { id: 'infra_abas', cat: 'infra', nome: 'Contrato de abas/colunas', fn: _dtInfraAbas },
    { id: 'infra_funcoes', cat: 'infra', nome: 'Funções server por módulo (contrato das telas)', fn: _dtInfraFuncoes },
    { id: 'infra_rotas', cat: 'infra', nome: 'Rotas doGet + arquivos HTML presentes', fn: _dtInfraRotas },
    { id: 'infra_cache', cat: 'infra', nome: 'CacheService round-trip', fn: _dtInfraCache },
    { id: 'versao', cat: 'infra', nome: 'Versão divulgada às telas', fn: _dtVersao },
    { id: 'sess_param', cat: 'sessoes', nome: 'Parâmetros de sessão (contrato do watchdog)', fn: _dtSessoesParametros },
    { id: 'sess_guard', cat: 'sessoes', nome: 'Guard server-side das escritas (C02)', fn: _dtSessGuard },
    { id: 'auth_ciclo', cat: 'sessoes', nome: 'Ciclo de autenticação (C44)', fn: _dtAuthCiclo },
    { id: 'leit_guard', cat: 'sessoes', nome: 'Guard server-side das leituras (C04)', fn: _dtLeitGuard },
    { id: 'diag_guard', cat: 'sessoes', nome: 'Diagnósticos públicos com guard (C46)', fn: _dtDiagGuard },
    { id: 'manut_guard', cat: 'sessoes', nome: 'Guard das manutenções destrutivas (C03)', fn: _dtManutGuard },
    { id: 'html_guard', cat: 'infra', nome: 'HTMLs passam token nas leituras (C04)', fn: _dtHtmlGuard },
    { id: 'sess_saude', cat: 'sessoes', nome: 'Saúde de SESSOES + trigger da faxina', fn: _dtSessoesSaude },
    { id: 'cache_sessao', cat: 'sessoes', nome: 'Cache de validação de sessão (P0-5)', fn: _dtCacheSessaoP05 },
    { id: 'avatar_p06', cat: 'infra', nome: 'Avatar adiado nas 4 telas (P0-6)', fn: _dtAvatarP06 },
    { id: 'html_patch', cat: 'infra', nome: 'Artefato de patch nos HTMLs (tela travada em Carregando...)', fn: _dtArtefatoPatch },
    { id: 'usr_integ', cat: 'usuarios', nome: 'Integridade de LOGIN (ids/emails/permissões/hash)', fn: _dtUsuariosIntegridade },
    { id: 'fotos_saude', cat: 'usuarios', nome: 'Saúde das fotos de perfil (coluna F + Drive)', fn: _dtFotosSaude },
    { id: 'logs_saude', cat: 'logs', nome: 'Saúde e cobertura de auditoria em LOGS', fn: _dtLogsSaude },
    { id: 'rec_integ', cat: 'licitados', nome: 'Integridade de BDCAD-REC (ids + órfãos)', fn: _dtRecIntegridade },
    { id: 'forn_integ', cat: 'fornecedores', nome: 'Integridade de BDFORNECEDORES (ids/nomes/refs/emails)', fn: _dtFornIntegridade },
    { id: 'proc_agreg', cat: 'licitados', nome: 'Agregados de BDPROCESSOS vs regra única', fn: _dtProcAgregados },
    { id: 'proc_regras', cat: 'licitados', nome: 'Formato de OF + semântica CANCELADO', fn: _dtProcRegras },
    { id: 'cards', cat: 'licitados', nome: 'Auditoria fina dos cards (legacy v2.9)', fn: _dtCards },
    { id: 'ui_contratos', cat: 'infra', nome: 'Contratos de UI: IDs obrigatórios por HTML', fn: _dtUiContratos },
    { id: 'chamadas_html', cat: 'infra', nome: 'Chamadas HTML→server existem no server', fn: _dtChamadasHtml },
    { id: 'fn_orfas', cat: 'infra', nome: 'Funções contratadas sem chamador (lixo)', fn: _dtFnOrfas }
  ];
}
// ############################# RUNNER INTERNO (ESTRUTURADO) #############################
function _dgExecutar(categoria) {
  var cat = String(categoria || '').toLowerCase();
  var tot = { ok: 0, warn: 0, fail: 0 };
  var testes = [];
  _dgSuite().forEach(function (t) {
    if (cat && t.cat.toLowerCase().indexOf(cat) === -1 && t.id.toLowerCase().indexOf(cat) === -1) return;
    var r;
    try { r = t.fn(); } catch (e) {
      var loc = _dgLocalDoErro(e);
      r = _dgFail('exceção no teste: ' + (e && e.message ? e.message : String(e)) + (loc ? ' | ' + loc : ''));
    }
    r = r || _dgFail('teste sem retorno');
    var st = (r.status === 'ok' || r.status === 'warn') ? r.status : 'fail';
    tot[st]++;
    // ✅ v3.9: repassa o payload `tabela` (substitui o antigo `divergencias`)
    var extra = {};
    if (r.tabela) extra.tabela = r.tabela;
    testes.push({ id: t.id, cat: t.cat, nome: t.nome, status: st, msg: r.msg, detalhes: r.detalhes || [], extra: extra });
  });
  return { resumo: tot, testes: testes };
}
// ############################# SAÍDA TEXTO (EDITOR) #############################
function diagnosticarSistema(categoria, token) {
  // C46: o texto revela estrutura e amostras da planilha. Só no editor pelo
  // proprietário ou com sessão válida (token opcional como último parâmetro).
  var g = exigirLeitura(token);
  if (!g.ok) return '⛔ ' + (g.mensagem || MSG_LEITURA_NEGADA);
  var out = [];
  try {
    var exec = _dgExecutar(categoria);
    out.push('═══════════════════════════════════════════════════════');
    out.push('🩺 SIGAS DIAGNOSTIC SUITE v4.25 - ' + (categoria ? ('filtro "' + categoria + '"') : 'TODOS os testes') + ' - SOMENTE LEITURA');
    out.push('═══════════════════════════════════════════════════════');
    exec.testes.forEach(function (t) {
      var ic = t.status === 'ok' ? '✅' : (t.status === 'warn' ? '⚠️' : '❌');
      var linha = ic + ' [' + t.cat + '] ' + t.id + ' — ' + t.nome + ' :: ' + t.msg;
      out.push(linha); _dgLog(linha);
      t.detalhes.slice(0, 40).forEach(function (d) { out.push('   · ' + d); _dgLog('   · ' + d); });
    });
    out.push('────────────────── RESUMO ──────────────────');
    out.push('✅ ok: ' + exec.resumo.ok + ' | ⚠️ avisos: ' + exec.resumo.warn + ' | ❌ falhas: ' + exec.resumo.fail + ' | executados: ' + exec.testes.length);
    out.push('═══════════════════════════════════════════════════════');
    var txt = out.join(String.fromCharCode(10));
    Logger.log(txt);
    return txt;
  } catch (e) {
    var msg = '❌ FALHA GLOBAL na suite: ' + (e && e.message ? e.message : String(e));
    var loc = _dgLocalDoErro(e);
    if (loc) msg += ' | ' + loc;
    Logger.log(msg);
    return msg;
  }
}
// ############################################################
// ############ BLOCO: SAÍDA PDF (CLIENTE) - INÍCIO ###########
// ############################################################
/**
 * ✅ v3.9/v4.1 — PDF BAIXADO NO NAVEGADOR (jsPDF). O servidor devolve o resultado
 * ESTRUTURADO da suite, incluindo o payload `tabela` (proc_agreg / proc_regras /
 * rec_integ) que o client-side renderiza como TABELA colorida por status.
 * ✅ v4.1 (I4): campo `suite` no payload p/ a linha de meta do PDF ("Suite: v4.1").
 * ✅ C04 (20/10/2026): exige sessão válida — o relatório revela estrutura interna
 * da planilha e não pode ser obtido por visitante anônimo.
 */
function obterRelatorioDiagnostico(token, categoria) {
  var g = exigirLeitura(token);
  if (!g.ok) {
    return { erro: g.mensagem, testes: null, resumo: { ok: 0, warn: 0, fail: 0 } };
  }
  try {
    var exec = _dgExecutar(categoria);
    return {
      geradoEm: _dgTsHumano(),
      versao: String(obterConstanteGlobal() || '').replace(/<[^>]*>/g, ''),
      suite: 'v4.25',
      escopo: categoria ? ('filtro "' + categoria + '"') : 'TODOS os testes',
      resumo: exec.resumo,
      testes: exec.testes.map(function (t) {
        return {
          id: t.id,
          cat: t.cat,
          nome: t.nome,
          rotulo: _dgRotuloStatus(t.status),
          msg: t.msg,
          detalhes: t.detalhes,
          tabela: (t.extra && t.extra.tabela) ? t.extra.tabela : null
        };
      })
    };
  } catch (e) {
    return { erro: (e && e.message) ? e.message : String(e), testes: null };
  }
}
// ############################################################
// ############ BLOCO: SAÍDA PDF (CLIENTE) - FINAL ############
// ############################################################
// ####################################################################################
// ############ BLOCO: DIAGNÓSTICO CARDS (LEGADO v2.9) - INÍCIO #######################
// ####################################################################################
/**
 * ✅ v2.9 — SOMENTE LEITURA (não grava nada).
 * 🧾 SEÇÃO CARDS — reproduz EXATAMENTE o que cada card das abas RECEBIDOS e
 * RECEBIMENTO exibe com filtro padrão Ano=ANO; e 🔀 CONFRONTRO OFs (A×B):
 *   A = OFs com lançamento de recebimento no ANO (card OFs de RECEBIDOS)
 *   B = OFs com item ENTREGUE de processo no ANO (1º número do card Entregues)
 *   → lista A∖B e B∖A COM MOTIVO (parciais pendentes / fechado sem lançamento etc.)
 * MANTÉM: 📇 SEÇÃO OFs (lacunas/mismatches), LADO A (órfãos), LADO B (B1–B4),
 * DIVERGENTES e CRUZAMENTO.
 * Uso: diagnosticarCardsRecebimento()  ou  diagnosticarCardsRecebimento('2026')
 * C46: token opcional no 2º parâmetro; no editor o proprietário passa pelo guard.
 */
function diagnosticarCardsRecebimento(ano, token) {
  var g = exigirLeitura(token);
  if (!g.ok) return '⛔ ' + (g.mensagem || MSG_LEITURA_NEGADA);
  return _diagnosticarCardsRecebimentoImpl(ano);
}
function _diagnosticarCardsRecebimentoImpl(ano) {
  var ANO = String(ano || new Date().getFullYear()).trim();
  var log = function(m) { Logger.log(m); };
  var CAP = 40;
  var norm = function(s) { return String(s || '').trim().replace(/^0+/, ''); };
  var pad4 = function(n) { return ('0000' + n).slice(-4); };
  log('═══════════════════════════════════════════════════════');
  log('🔎 DIAGNÓSTICO CARDS v2.9 — ANO FILTRO: ' + ANO + '  (somente leitura)');
  log('═══════════════════════════════════════════════════════');
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var shRec = ss.getSheetByName(ABA_BDCAD_REC);
  var shProc = ss.getSheetByName(ABA_BDPROCESSOS);
  if (!shRec || !shProc) { log('❌ Abas não encontradas.'); return '❌ Abas não encontradas.'; }
  var dRec = shRec.getDataRange().getValues();
  var dProc = shProc.getDataRange().getValues();
  // ==== 📇 SEÇÃO OFs (BDPROCESSOS): lacunas e divergências sufixo×ano ====
  var totalLinhas = dProc.length - 1;
  var semOFCount = 0, semOFAmostra = [];
  var ofsDistintos = {};
  var ofsPorAnoProc = {};
  var ofsSufAno = {};
  var mismatchSuf = {};
  var mismatchAno = {};
  var maxNum = 0, maxOf = '';
  for (var j = 1; j < dProc.length; j++) {
    var numOF = _str(dProc[j][COL_PA_NUMOF]).trim();
    var anoProc = _str(dProc[j][COL_PA_ANOPROCESSO]).trim();
    if (!numOF) { semOFCount++; if (semOFAmostra.length < 15) semOFAmostra.push(j + 1); continue; }
    ofsDistintos[numOF] = 1;
    var chaveAno = anoProc || '(vazio)';
    if (!ofsPorAnoProc[chaveAno]) ofsPorAnoProc[chaveAno] = {};
    ofsPorAnoProc[chaveAno][numOF] = 1;
    var parts = numOF.split('/');
    var suf = (parts.length === 2) ? parts[1] : '';
    var num = parseInt(parts[0], 10);
    if (suf === ANO) {
      ofsSufAno[numOF] = 1;
      if (!isNaN(num) && num > maxNum) { maxNum = num; maxOf = numOF; }
      if (anoProc !== ANO) mismatchSuf[numOF] = chaveAno;
    }
    if (anoProc === ANO && suf !== ANO) mismatchAno[numOF] = suf || '(sem sufixo)';
  }
  var missing = [];
  for (var n = 1; n <= maxNum; n++) { var k = pad4(n) + '/' + ANO; if (!ofsSufAno[k]) missing.push(k); }
  var cardComAno = ofsPorAnoProc[ANO] ? Object.keys(ofsPorAnoProc[ANO]).length : 0;
  var cardSemAno = Object.keys(ofsDistintos).length;
  log('');
  log('📇 SEÇÃO OFs — CARD "OFs" DA ABA RECEBIMENTO');
  log('   Linhas BDPROCESSOS (sem header): ' + totalLinhas);
  log('   Linhas com Nº DA OF VAZIO (listarRecebimentos ignora): ' + semOFCount + (semOFCount ? ' | ex.: linhas ' + semOFAmostra.join(', ') : ''));
  log('   OFs distintas SEM filtro de ano (card com Ano=Todos): ' + cardSemAno);
  log('   OFs distintas com ANO PROCESSO=' + ANO + ' (card com Ano=' + ANO + '): ' + cardComAno);
  log('   OFs distintas com SUFIXO /' + ANO + ': ' + Object.keys(ofsSufAno).length + ' | maior: ' + (maxOf || '-') + ' | lacunas: ' + missing.length);
  missing.slice(0, 10).forEach(function(m) { log('     · ausente: ' + m); });
  log('   Sufixo /' + ANO + ' mas ANO PROCESSO diferente: ' + Object.keys(mismatchSuf).length + ' | ANO PROCESSO=' + ANO + ' mas sufixo diferente: ' + Object.keys(mismatchAno).length);
  // ==== índices de BDCAD-REC (LADO A/B + cards de RECEBIDOS) ====
  var procPorCod = {};
  for (var p = 1; p < dProc.length; p++) {
    var cp = _codKey(dProc[p][COL_PA_CODUNICO]);
    if (cp && !procPorCod[cp]) procPorCod[cp] = { linha: p + 1 };
  }
  var recPorCod = {};
  var totalA = 0, recSemAno = 0;
  var orfaos = [];
  var ofsRecSet = {}, fornRecSet = {};
  for (var i = 1; i < dRec.length; i++) {
    var idRec = dRec[i][COL_REC_ID];
    if (!idRec || String(idRec).trim() === '') continue;
    var cod = _codKey(dRec[i][COL_REC_CODIGO]);
    var anoRec = String(dRec[i][COL_REC_ANO] || '').trim();
    var qtd = _numBR(dRec[i][COL_REC_QTD]);
    if (!recPorCod[cod]) recPorCod[cod] = { n: 0, soma: 0, nAno: 0, anos: {}, raws: [] };
    recPorCod[cod].n++; recPorCod[cod].soma += qtd;
    recPorCod[cod].anos[anoRec] = (recPorCod[cod].anos[anoRec] || 0) + 1;
    if (recPorCod[cod].raws.length < 5) recPorCod[cod].raws.push(String(dRec[i][COL_REC_QTD]));
    if (anoRec === '') recSemAno++;
    if (anoRec === ANO) {
      recPorCod[cod].nAno++;
      totalA++;
      var ofRec = _str(dRec[i][COL_REC_OF]).trim().toUpperCase();
      if (ofRec) ofsRecSet[ofRec] = 1;
      var foRec = _str(dRec[i][COL_REC_FORNECEDOR]).trim().toUpperCase();
      if (foRec) fornRecSet[foRec] = 1;
      if (!cod || !procPorCod[cod]) orfaos.push({ linha: i + 1, id: idRec, cod: cod, of: _str(dRec[i][COL_REC_OF]), nf: _str(dRec[i][COL_REC_NF]), forn: _str(dRec[i][COL_REC_FORNECEDOR]), qtd: qtd, recebEm: _fmtDataBR(dRec[i][COL_REC_RECEB_EM]), cand: null });
    }
  }
  if (orfaos.length) {
    var procNorm = {};
    for (var p2 = 1; p2 < dProc.length; p2++) {
      var np = norm(dProc[p2][COL_PA_CODUNICO]);
      if (np && !procNorm[np]) procNorm[np] = { linha: p2 + 1, codRaw: _str(dProc[p2][COL_PA_CODUNICO]) };
    }
    orfaos.forEach(function(o) { o.cand = procNorm[norm(o.cod)] || null; });
  }
  // ==== base RECEBIMENTO (ano processo = ANO, com OF): cards + confronto ====
  var baseCount = 0, ent = 0, pend = 0, canc = 0, salCanc = 0;
  var ofsBaseSet = {}, ofsEntSet = {}, fornBaseSet = {};
  var procByOf = {};
  var entRowsByOf = {};
  var listaB2 = [], listaB3 = [], listaB4 = [], listaDiv = [];
  var b1 = 0, b2 = 0, b3 = 0, b4 = 0;
  for (var k = 1; k < dProc.length; k++) {
    var anoProc2 = String(dProc[k][COL_PA_ANOPROCESSO] || '').trim();
    var numOF2 = _str(dProc[k][COL_PA_NUMOF]).trim();
    var st = String(dProc[k][COL_PA_STATUSENTREGA] || '').trim().toUpperCase();
    if (anoProc2 !== ANO || !numOF2) continue;
    baseCount++;
    ofsBaseSet[numOF2] = 1;
    var fk2 = _str(dProc[k][COL_PA_FORNECEDOR]).trim().toUpperCase();
    if (fk2) fornBaseSet[fk2] = 1;
    if (!procByOf[numOF2]) procByOf[numOF2] = { st: {} };
    procByOf[numOF2].st[st || '(vazio)'] = (procByOf[numOF2].st[st || '(vazio)'] || 0) + 1;
    if (st === 'PENDENTE') pend++;
    else if (st === 'CANCELADO') canc++;
    else if (st === 'SALDO CANCELADO') salCanc++;
    // ✅ C47 (decisão do proprietário): EXCEDENTE conta no card Entregues.
    if (st !== 'ENTREGUE' && st !== 'EXCEDENTE') continue;
    ent++;
    ofsEntSet[numOF2] = 1;
    var codP = _codKey(dProc[k][COL_PA_CODUNICO]);
    var info = recPorCod[codP] || null;
    var nAno = info ? info.nAno : 0;
    var nTot = info ? info.n : 0;
    var saldo = _numBR(dProc[k][COL_PA_SALDOCANCELADO]);
    if (!entRowsByOf[numOF2]) entRowsByOf[numOF2] = [];
    entRowsByOf[numOF2].push({ cod: codP, nRec: nTot, nRecAno: nAno, saldo: saldo, anos: info ? JSON.stringify(info.anos) : '{}' });
    var base = 'linha ' + (k + 1) + ' | cod "' + codP + '" | OF ' + numOF2 + ' | QTD ' + _numBR(dProc[k][COL_PA_QTD]) + ' | col.QTDREC ' + _numBR(dProc[k][COL_PA_QTDRECEBIDA]) + ' | saldo ' + saldo;
    if (nAno > 0) b1++;
    else if (nTot > 0) { b2++; if (listaB2.length < CAP) listaB2.push(base + ' | lançamentos ' + nTot + ' (anos ' + JSON.stringify(info.anos) + ')'); }
    else if (saldo > 0) { b3++; if (listaB3.length < CAP) listaB3.push(base); }
    else { b4++; if (listaB4.length < CAP) listaB4.push(base); }
    if (info && info.n > 0 && info.soma !== _numBR(dProc[k][COL_PA_QTDRECEBIDA])) {
      if (listaDiv.length < CAP) listaDiv.push(base + ' | SOMA parseada ' + info.soma + ' | QTD RAW: [' + info.raws.join(' | ') + ']');
    }
  }
  // ==== 🧾 SEÇÃO CARDS — reprodução exata do que cada card exibe ====
  log('');
  log('🧾 SEÇÃO CARDS — VALORES REPRODUZIDOS (filtros padrão Ano=' + ANO + ')');
  log('   ABA RECEBIDOS:');
  log('     card OFs ..................: ' + Object.keys(ofsRecSet).length + '   ← OFs com ≥1 lançamento no ano do RECEBIMENTO');
  log('     card Registros de Entrega : ' + totalA + '   ← lançamentos BDCAD-REC no ano do RECEBIMENTO');
  log('     card Fornecedores .........: ' + Object.keys(fornRecSet).length);
  log('   ABA RECEBIMENTO:');
  log('     card OFs (par) ............: ' + cardComAno + ' - ' + baseCount + '   ← OFs distintas - itens de pedido no ano do PROCESSO');
  log('     card Entregues (par) ......: ' + Object.keys(ofsEntSet).length + ' - ' + ent + '   ← OFs com ≥1 item ENTREGUE - itens ENTREGUE no ano do PROCESSO');
  log('     card Pendentes / Cancelados / Saldo Cancelado: ' + pend + ' / ' + canc + ' / ' + salCanc);
  log('     card Fornecedores .........: ' + Object.keys(fornBaseSet).length);
  log('   💡 Nenhum par ENTRE abas é obrigado a coincidir (bases diferentes: ano do recebimento × ano do processo; lançamento × item).');
  // ==== 🔀 CONFRONTRO OFs: A (recebidos) × B (entregues) ====
  var A = Object.keys(ofsRecSet), B = Object.keys(ofsEntSet);
  var setB = {}; B.forEach(function(o) { setB[o] = 1; });
  var setA = {}; A.forEach(function(o) { setA[o] = 1; });
  var inter = A.filter(function(o) { return setB[o]; });
  var onlyA = A.filter(function(o) { return !setB[o]; });
  var onlyB = B.filter(function(o) { return !setA[o]; });
  log('');
  log('🔀 CONFRONTRO OFs — RECEBIDOS (' + A.length + ') × ENTREGUES (' + B.length + ')');
  log('   Em ambas (A∩B): ' + inter.length);
  log('   Só em RECEBIDOS (A∖B): ' + onlyA.length + '  ← OFs com lançamento em ' + ANO + ' mas NENHUM item ENTREGUE de processo ' + ANO);
  onlyA.slice(0, 15).forEach(function(o) {
    var motivo = procByOf[o] ? ('itens de processo ' + ANO + ' apenas com status: ' + Object.keys(procByOf[o].st).map(function(s) { return s + '(' + procByOf[o].st[s] + ')'; }).join(', ')) : ('sem itens de processo ' + ANO + ' (lançamentos vinculados a processo de outro ano)');
    log('     · OF ' + o + ' → ' + motivo);
  });
  log('   Só em ENTREGUES (B∖A): ' + onlyB.length + '  ← OFs com item ENTREGUE de processo ' + ANO + ' mas NENHUM lançamento no ano ' + ANO);
  onlyB.slice(0, 15).forEach(function(o) {
    var rows = entRowsByOf[o] || [];
    var motivo = 'sem itens ENTREGUE detalhados';
    for (var z = 0; z < rows.length; z++) {
      var r0 = rows[z];
      if (r0.nRec === 0 && r0.saldo > 0) { motivo = 'item cod "' + r0.cod + '" fechado por SALDO CANCELADO sem lançamentos'; break; }
      if (r0.nRec === 0) { motivo = 'item cod "' + r0.cod + '" ENTREGUE sem lançamentos em BDCAD-REC (legado/manual)'; break; }
      if (r0.nRecAno === 0) { motivo = 'item cod "' + r0.cod + '" com lançamentos só em outros anos ' + r0.anos; break; }
    }
    log('     · OF ' + o + ' → ' + motivo);
  });
  log('   💡 411 vs 391 (exemplo): a diferença é exatamente |A∖B| − |B∖A| aplicada à interseção.');
  // ==== LADO A ====
  log('');
  log('📋 LADO A — ABA RECEBIDOS → card "Registros de Entrega"');
  log('   Linhas BDCAD-REC com ANO="' + ANO + '": ' + totalA);
  log('   Linhas BDCAD-REC com ANO VAZIO: ' + recSemAno);
  log('   Lançamentos de ' + ANO + ' ÓRFÃOS (código não existe em BDPROCESSOS): ' + orfaos.length);
  if (orfaos.length) {
    orfaos.slice(0, CAP).forEach(function(o) {
      var hint = o.cand ? '⚠️ CANDIDATO POR ZEROS: BDPROCESSOS linha ' + o.cand.linha + ' cod "' + o.cand.codRaw + '"' : '❌ SEM CANDIDATO mesmo ignorando zeros';
      log('   linha BDCAD-REC ' + o.linha + ' | ID ' + o.id + ' | cod "' + o.cod + '" | OF ' + o.of + ' | NF ' + o.nf + ' | forn "' + o.forn + '" | QTD ' + o.qtd + ' | recebEm ' + o.recebEm + ' | ' + hint);
    });
    var comCand = 0; orfaos.forEach(function(o) { if (o.cand) comCand++; });
    log('   RESUMO ÓRFÃOS: ' + comCand + ' com candidato (zeros) | ' + (orfaos.length - comCand) + ' sem candidato.');
  } else {
    log('   ✅ Nenhum lançamento órfão no ano ' + ANO + '.');
  }
  // ==== LADO B ====
  log('');
  log('📋 LADO B — ABA RECEBIMENTO → card "Entregues" (ENTREGUE + EXCEDENTE, C47)');
  log('   Linhas BDPROCESSOS com ANO PROCESSO="' + ANO + '" e STATUS ENTREGUE/EXCEDENTE: ' + ent);
  log('   ├─ (B1) com lançamento(s) em ' + ANO + ': ' + b1);
  log('   ├─ (B2) com lançamentos SOMENTE em outro(s) ano(s): ' + b2);
  log('   ├─ (B3) SEM lançamentos, com SALDO CANCELADO > 0: ' + b3);
  log('   └─ (B4) SEM lançamentos e SEM saldo (status manual/legado): ' + b4);
  listaB2.forEach(function(m) { log('     [B2] ' + m); });
  listaB3.forEach(function(m) { log('     [B3] ' + m); });
  listaB4.forEach(function(m) { log('     [B4] ' + m); });
  log('   DIVERGENTES: soma BDCAD-REC ≠ coluna QTD RECEBIDA:');
  if (!listaDiv.length) log('     ✅ nenhuma');
  listaDiv.forEach(function(m) { log('     [DIV] ' + m); });
  // ==== CRUZAMENTO ====
  log('');
  log('🧮 CRUZAMENTO DOS CARDS');
  log('   Entregues (LADO B) = ' + ent + '  |  Registros de Entrega (LADO A) = ' + totalA + '  |  diferença = ' + (ent - totalA));
  log('   ENTREGUE sem lançamento em ' + ANO + ' (B2+B3+B4) = ' + (b2 + b3 + b4) + '  ← somam em B e não somam em A');
  log('   ÓRFÃOS de ' + ANO + ' = ' + orfaos.length + '  ← somam em A e não somam em B');
  log('   CARD OFs (Ano=' + ANO + ') = ' + cardComAno + ' | CARD OFs (Todos) = ' + cardSemAno + ' | maior OF /' + ANO + ' = ' + (maxOf || '-') + ' | lacunas: ' + missing.length);
  log('═══════════════════════════════════════════════════════');
  log('✅ Diagnóstico concluído. Nada foi gravado/alterado.');
  return 'v2.9 ano ' + ANO + ': OFsRec=' + A.length + ' | OFsEnt=' + B.length + ' | A∖B=' + onlyA.length + ' | B∖A=' + onlyB.length + ' | RegItens=' + totalA + ' | Entregues=' + ent + ' | órfãos=' + orfaos.length;
}
// ####################################################################################
// ############ BLOCO: DIAGNÓSTICO CARDS (LEGADO v2.9) - FINAL ########################
// ####################################################################################

// ####################################################################################
// ############ BLOCO: UI CONTRATOS (v4.3) - INÍCIO ###################################
// ####################################################################################
// ✅ v4.3 (12/10) — Adição dos IDs do console do diagnóstico ao contrato de UI:
//    diagConsoleWrap, diagConsole, diagConsoleClock (moduloUsuarios).
//    Qualquer remoção acidental do console agora vira FALHA no ui_contratos.
// ✅ v4.2 (09/10) — Adição dos IDs do dialog de diagnóstico:
//    btnAbrirConfig, confgDiag, btnFecharConfig.
// ✅ v4.1 (09/10) — Correções dos falso-positivos do PDF 06:51 (I1/I2/I3).
// Mantido: leitura do source real dos HTMLs via HtmlService.createTemplateFromFile(nome)
// .getRawContent() — zero configuração, SEM Apps Script API, SEM gravação. Cache por
// execução. Retorno via _dgOk/_dgWarn/_dgFail.
var _dgCacheFonte = {};
function _dgFonteHtml(nomeArquivo) {
  if (Object.prototype.hasOwnProperty.call(_dgCacheFonte, nomeArquivo)) return _dgCacheFonte[nomeArquivo];
  var src = null;
  try { src = String(HtmlService.createTemplateFromFile(nomeArquivo).getRawContent() || ''); }
  catch (e) { src = null; }
  _dgCacheFonte[nomeArquivo] = src;
  return src;
}
function _dgContratoUi() {
  return {
    moduloLicitados: ['viewRecebimento', 'recListWrap', 'recWorkspace', 'recWsTitle', 'recItensWrap', 'tblRecBody', 'countRecBadge', 'btnReceberNovo', 'btnAddItem', 'btnConfirmarRecebimento', 'btnFiltrarRec', 'btnLimparRec', 'btnPdfRecebimento', 'btnConsultaAnvisa', 'modalAnvisa', 'anvisaTipo', 'anvisaTermo', 'btnConsultarAnvisa', 'anvisaResultados', 'anvisaMsg', 'fROf', 'fRCodUnico', 'fREmpenho', 'fRFornecedor', 'fRDescricao', 'fRConsumidor', 'fRStatusEntrega', 'fRAno', 'rOf', 'rEmpresa', 'rProcesso', 'rEmpenho', 'rPe', 'rArp', 'rNf', 'rVTotal', 'statRecOfs', 'statRecEntregues', 'statRecPendentes', 'statRecCancelados', 'statRecSaldoCancel', 'statRecFornecedores', 'modalAddItem', 'msgModalAddItem', 'addItemNo', 'addRecebido', 'addFEmb', 'addTotal', 'addPendencia', 'addRegValido', 'addVendProib', 'addManipulado', 'addFabricacao', 'addValidade', 'addIndeterminada', 'addStatusValidade', 'btnConfirmarAddItem', 'modalArmazenar', 'btnConfirmarArmazenar', 'modalEditar', 'btnSalvar', 'eId', 'eNf', 'eRecebEm',
      'viewLicitacoes', 'licListWrap', 'licWorkspace', 'licWsTitle', 'licItensWrap', 'tblLicBody', 'countLicBadge', 'btnNovaAta', 'btnProrrogarAta', 'btnAddLicItem', 'btnConfirmarAta', 'btnFiltrarLic', 'btnLimparLic', 'btnPdfLic', 'fLicAta', 'fLicPregao', 'fLicFornecedor', 'fLicDescricao', 'fLicCota', 'fLicClassificacao', 'fLicConsumidor', 'licExibirVencidos', 'statLic3m', 'statLic6m', 'statLicTotal', 'statLicVencidos', 'licAta', 'licPregao', 'licValidade', 'licPrazo', 'licLink', 'modalLicItem', 'licItemLote', 'licItemDescricao', 'licItemClassificacao', 'licItemAnvisa', 'licItemMarca', 'licItemVUn', 'licItemQtd', 'licItemTotal', 'licItemConsumidor', 'licItemCota', 'btnAddLicItemConfirm', 'modalLicEditar', 'licEditId', 'licEditAta', 'licEditLote', 'licEditValidade', 'licEditPregao', 'licEditPrazo', 'licEditSituacao', 'licEditDescricao', 'licEditClassificacao', 'licEditAnvisa', 'licEditMarca', 'licEditVUn', 'licEditQtd', 'licEditTotal', 'licEditFornecedor', 'licEditConsumidor', 'licEditCota', 'licEditLink', 'btnSalvarLicEdicao', 'modalProrrogarAta', 'licProrrogarAta', 'licProrrogarValidade', 'licProrrogarInfo', 'btnConfirmarProrrogacao', 'licDetalheConteudo', 'licAcaoStatus', 'licAcaoRetorno', 'btnSalvarAcaoLic', 'btnRemoverAcaoLic',
      'licAcaoQtd', 'licAcaoValor', 'btnSolicitarAcaoLic', 'cardLicTotal', 'cardLicVencidos',
      'cardLicCancelados', 'cardLicProrrogados', 'paginacaoLicitacoes',
      // Aba Processos (BDPROCESSOS DE AQUISIÇÃO)
      'viewProcessos', 'procListWrap', 'tblProcBody', 'countProcBadge', 'procWorkspace', 'procWsTitle',
      'cardProcEnviados', 'cardProcRetornados', 'cardProcOfs', 'cardProcFinalizados', 'cardProcBaixa', 'cardProcUltima',
      'statProcEnviados', 'statProcRetornados', 'statProcOfs', 'statProcFinalizados', 'statProcBaixa', 'statProcUltima',
      'filterBarProcessos', 'fProcCCusto', 'fProcNumero', 'fProcDescricao', 'fProcFornecedor', 'fProcAno', 'fProcEmpenho',
      'procExibirArqTram', 'procExibirArqFinal', 'procExibirCancelados',
      'btnFiltrarProc', 'btnLimparProc', 'btnPdfProc', 'btnNovoProcesso', 'paginacaoProcessos',
      'procNProcesso', 'procCCusto', 'procStatusGeral', 'procStatusTram', 'procDataTram', 'procDataRet',
      'procEmpenho', 'procStatusEmp', 'procNumOf', 'procAnoProcesso', 'procAnoEmpenho',
      'btnConfirmarProc', 'btnAddProcItem', 'procItensWrap', 'modalProcItem', 'procItemNo',
      'procItemDescricao', 'procItemCodBr', 'procItemCodLic', 'procItemAtaContrato',
      'procItemValidadeAta', 'procItemFornecedor', 'procItemAutonomia', 'procItemQtd',
      'procItemCodUnico', 'procItemEditIndex', 'btnConfirmarProcItem',
      'paginacaoRecebimento', 'paginacaoItens'],
    moduloUsuarios: ['tblBody', 'tblLogsBody', 'countBadge', 'countLogsBadge', 'filterNome', 'filterPermissao', 'btnFiltrar', 'btnLimparFiltros', 'logDataIni', 'logDataFim', 'logUsuario', 'logAcao', 'btnFiltrarLogs', 'btnLimparLogs', 'btnAtualizarLogs', 'btnGerarPdfLogs', 'btnGerarPdfDiagnostico', 'btnAbrirTestes', 'modalFormUsuario', 'uId', 'uNome', 'uEmail', 'uSenha', 'uPerm', 'fgSenha', 'fotoPreview', 'inputFotoUsuario', 'btnRemoverFoto', 'btnSalvar', 'modalResetSenha', 'btnConfirmarReset', 'modalExcluir', 'btnConfirmarExcluir', 'btnAbrirConfig', 'confgDiag', 'btnFecharConfig', 'diagConsoleWrap', 'diagConsole', 'diagConsoleClock', 'paginacaoUsuarios', 'paginacaoLogs'],
    moduloFornecedores: ['tblFornBody', 'countFornBadge', 'fFornNome', 'btnFiltrarForn', 'btnLimparForn', 'btnAddFornecedor', 'btnPdfFornecedores', 'modalFormFornecedor', 'fornFormTitle', 'foId', 'foNome', 'foReferencia', 'foEmail', 'foEmailAlt', 'foContato', 'foFone1', 'foContato2', 'foFone2', 'foSite', 'foObs', 'btnSalvarFornecedor', 'modalExcluirFornecedor', 'btnConfirmarExcluirFornecedor', 'modalDetalhesFornecedor', 'fornDetGrid', 'paginacaoFornecedores'],
    menuPrincipal: ['loaderWrap', 'cardsGrid', 'cardAdmin', 'btnLogout'],
    index: ['btnLogin', 'successState'],
    telaTestes: ['ttInfoBar', 'ttLoadingOverlay', 'btnTestesRapido', 'btnTestesCompleto', 'btnTestesRetomar',
      'btnTestesLimpeza', 'btnTestesNavegador', 'btnTesteManual', 'testesStatusMsg', 'testesProgressText',
      'testesProgressBarInner', 'testesCoberturaWrap', 'testesCoberturaPct', 'testesCoberturaLista',
      'tblMapaBody', 'testesMapaFiltro', 'ttExportPanel', 'tblHistoricoBody', 'historicoDetWrap',
      'tblHistoricoDetBody', 'tblNavegadorBody']
  };
}
function _dtUiContratos() {
  var contrato = _dgContratoUi(), probs = [], analisados = 0;
  Object.keys(contrato).forEach(function (arq) {
    var src = _dgFonteHtml(arq);
    if (src == null) { probs.push('📄 ' + arq + ': arquivo HTML ilegível/ausente.'); return; }
    analisados++;
    contrato[arq].forEach(function (id) {
      if (src.indexOf('id="' + id + '"') === -1) probs.push('📄 ' + arq + '.html: ID obrigatório ausente: #' + id + ' (seção/modal removido ou renomeado).');
    });
  });
  if (!analisados) return _dgFail('ui_contratos: nenhum HTML legível (verificar nomes dos arquivos).', probs);
  if (probs.length) return _dgFail(probs.length + ' violação(ões) de contrato de UI — o incidente 07/10 seria detectado aqui.', probs);
  return _dgOk('UI íntegra: ' + analisados + ' HTML(s) com todos os IDs contratados presentes.');
}
var _DG_DENY_CALL = { create: 1, apply: 1, call: 1, bind: 1, assign: 1, keys: 1, values: 1, entries: 1, freeze: 1, seal: 1, defineProperty: 1, getOwnPropertyNames: 1, getOwnPropertyDescriptor: 1, hasOwnProperty: 1, isPrototypeOf: 1, propertyIsEnumerable: 1, toString: 1, valueOf: 1, prototype: 1 };
function _dgExtrairChamadasRun(src) {
  var out = {}, marker = 'google.script.run', idx = 0;
  while ((idx = src.indexOf(marker, idx)) !== -1) {
    var p = idx + marker.length, depth = 0, nome = null, buf = '', bail = false;
    while (p < src.length) {
      var ch = src.charAt(p);
      if (ch === '.') {
        buf = ''; p++;
        while (p < src.length && /[a-zA-Z0-9_]/.test(src.charAt(p))) { buf += src.charAt(p); p++; }
        var temParen = (src.charAt(p) === '(');
        if (buf === 'withSuccessHandler' || buf === 'withFailureHandler') {
          if (temParen) { depth = 1; p++; while (p < src.length && depth > 0) { var c2 = src.charAt(p); if (c2 === '(') depth++; else if (c2 === ')') depth--; p++; } }
          else { bail = true; break; }
          continue;
        } else if (buf) {
          if (temParen && !_DG_DENY_CALL[buf]) { nome = buf; break; }
          continue;
        }
      } else if (ch === ';') { break; }
      else { p++; }
      if (nome) break;
    }
    if (nome) out[nome] = 1;
    idx = p;
  }
  return Object.keys(out);
}
function _dtChamadasHtml() {
  var G = (typeof globalThis !== 'undefined') ? globalThis : this;
  var probs = [], analisados = 0, total = 0;
  Object.keys(_dgContratoUi()).forEach(function (arq) {
    var src = _dgFonteHtml(arq); if (src == null) return; analisados++;
    var fns = _dgExtrairChamadasRun(src);
    total += fns.length;
    fns.forEach(function (fn) {
      var existe = false;
      try { existe = (typeof G[fn] === 'function'); } catch (e) { existe = false; }
      if (!existe) probs.push('📄 ' + arq + '.html chama google.script.run.' + fn + '() — função NÃO existe no server.');
    });
  });
  if (!analisados) return _dgFail('chamadas_html: nenhum HTML legível.', probs);
  if (probs.length) return _dgFail(probs.length + ' chamada(s) HTML→server sem função no server.', probs);
  return _dgOk(total + ' chamada(s) google.script.run verificadas em ' + analisados + ' HTML(s): todas existem no server.');
}
function _dgOcorrencias(src, needle) {
  var n = 0, i = 0;
  while ((i = src.indexOf(needle, i)) !== -1) { n++; i += needle.length; }
  return n;
}
function _dtFnOrfas() {
  var fontes = {}, disp = 0;
  Object.keys(_dgContratoUi()).forEach(function (arq) { var s = _dgFonteHtml(arq); if (s != null) { fontes[arq] = s; disp++; } });
  if (!disp) return _dgFail('fn_orfas: nenhum HTML legível.', []);
  var contrato = {};
  try { contrato = _dgContratoFuncoes(); } catch (e) { return _dgWarn('fn_orfas: contrato de funções indisponível (' + e.message + ').', []); }
  var G = (typeof globalThis !== 'undefined') ? globalThis : this;
  var serverSrc = '';
  Object.keys(contrato).forEach(function (g2) {
    (contrato[g2] || []).forEach(function (f2) {
      var src2 = '';
      try { if (typeof G[f2] === 'function') src2 = G[f2].toString(); } catch (e2) { }
      if (!src2) return;
      serverSrc += '\n' + src2;
      // ✅ v4.13 — delegação C12 (mesma correção do sess_guard): o chamador pode
      // estar no helper _...SemLock, FORA do contrato — ex.: _uploadFotoParaDrive
      // é chamado por _salvarUsuarioSemLock e saía listada como "órfã" (falso
      // positivo da mesma classe do scanner de escritas).
      var reSemLock = /(_[A-Za-z0-9_]+SemLock)\s*\(/g;
      var mSem;
      while ((mSem = reSemLock.exec(src2)) !== null) {
        try { if (typeof G[mSem[1]] === 'function') serverSrc += '\n' + G[mSem[1]].toString(); } catch (e3) { }
      }
    });
  });
  // Remove comentários: menção em documentação não conta como chamada
  // (mesma régua do sess_guard).
  serverSrc = serverSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  var manutencao = ['reparoGeralBdProcessosV2', 'corrigirDadosImportados', 'realinharRecebimentosBdProcessos', 'recalcularAgregadosTodos', 'recalcularAgregadosCodigoUnico', 'repararValoresNfZerados', 'cancelarSaldoPendenteBdProcessos', 'limparSessoesMortas', 'instalarTriggerLimpezaSessoes', 'desinstalarTriggerLimpezaSessoes', 'repararFotosUrl', 'diagnosticarSistema', 'diagnosticarCardsRecebimento', 'testeFotoDataUrl', 'testeAvatarCompleto', 'diagPing', 'diagConst', 'obterRelatorioDiagnostico', 'listarLancamentosPorCodigo', 'diagnosticarReferenciasDuplicadas', 'recalcularSaldosAtas', '_configurarEmailProprietario', '_tokenRotaValido', '_paginaLoginPadrao', '_resolverSpreadsheetId', 'exigirLeitura', 'exigirAdminManutencao', 'exigirNivel', 'buscarUsuario'];
  // ✅ 25/11 — funções contratadas e chamadas por testeSistema.js / testesRunner.js,
  // que o scanner não vê (ele só olha HTML + fontes do servidor). Remover estas
  // quebraria AUT-01, LIC-01, LEIT-01/FILTRO-01 e RUN-01 — são falsos positivos.
  var chamadasPorTeste = ['obterEmailSessao', 'filtrarRegistrosLicitados', 'testesFinalizar'];
  var orfas = [];
  Object.keys(contrato).forEach(function (grupo) {
    (contrato[grupo] || []).forEach(function (fn) {
      if (manutencao.indexOf(fn) !== -1 || chamadasPorTeste.indexOf(fn) !== -1) return;
      var achouHtml = Object.keys(fontes).some(function (arq) { return fontes[arq].indexOf('.' + fn + '(') !== -1; });
      if (achouHtml) return;
      var achouServer = _dgOcorrencias(serverSrc, fn + '(') > 1;
      if (!achouServer) orfas.push(fn + ' (grupo ' + grupo + ')');
    });
  });
  if (orfas.length) return _dgWarn(orfas.length + ' função(ões) sem chamador em HTML nem no server — candidatas a lixo (detalhes abaixo).', orfas);
  return _dgOk('Nenhuma função contratada órfã: todas têm chamador em HTML ou no server.');
}
// ####################################################################################
// ############ BLOCO: UI CONTRATOS (v4.3) - FINAL ####################################
// ####################################################################################

// ####################################################################################
// ############ BLOCO: MANUTENÇÃO SOMENTE LEITURA (v4.0) - INÍCIO #####################
// ####################################################################################
// ✅ v4.0 — Funções de APOIO À DECISÃO, 100% somente leitura (nenhum setValue/setRange):
//  listarLancamentosPorCodigo(codigo, [token]) → dump dos lançamentos BDCAD-REC + linha BDPROCESSOS
//    (base para decidir P1: linhas 2092/3073 — gravado ≠ soma dos lançamentos);
//  diagnosticarReferenciasDuplicadas([token]) → grupos de REFERENCIA duplicada + contagem de uso
//    de cada nome em BDPROCESSOS (base para decidir desambiguar ou adiar).
//  C46: ambos exigem exigirLeitura(token) antes de abrir a planilha.
function listarLancamentosPorCodigo(codigo, token) {
  var g = exigirLeitura(token);
  if (!g.ok) return { erro: (g.mensagem || MSG_LEITURA_NEGADA), codigo: '', lancamentos: [], processos: [] };
  var cod = _codKey(codigo);
  var shRec = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_BDCAD_REC);
  var shProc = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_BDPROCESSOS);
  var out = { codigo: cod, lancamentos: [], processos: [] };
  var dRec = shRec.getDataRange().getValues();
  for (var i = 1; i < dRec.length; i++) {
    if (_codKey(dRec[i][COL_REC_CODIGO]) === cod) {
      var cells = [];
      for (var c = 0; c < dRec[i].length && c < 14; c++) {
        var v = dRec[i][c];
        if (v !== '' && v != null) cells.push('C' + (c + 1) + '=' + String(v));
      }
      out.lancamentos.push({ linha: i + 1, celulas: cells.join(' | ') });
    }
  }
  var dProc = shProc.getDataRange().getValues();
  for (var k = 1; k < dProc.length; k++) {
    if (_codKey(dProc[k][COL_PA_CODUNICO]) === cod) {
      out.processos.push({
        linha: k + 1,
        id: _str(dProc[k][COL_PA_ID]),
        codLicit: _str(dProc[k][COL_PA_CODLIC]),
        fornecedor: _str(dProc[k][COL_PA_FORNECEDOR]),
        empenho: _str(dProc[k][COL_PA_EMPENHO]),
        qtdPedido: _str(dProc[k][COL_PA_QTD]),
        qtdPend: _str(dProc[k][COL_PA_QTDPENDENCIA]),
        status: _str(dProc[k][COL_PA_STATUSENTREGA]),
        saldoCancelado: _str(dProc[k][COL_PA_SALDOCANCELADO])
      });
    }
  }
  Logger.log('════ LANÇAMENTOS p/ código ' + cod + ' ════');
  Logger.log('BDCAD-REC: ' + out.lancamentos.length + ' lançamento(s)');
  out.lancamentos.forEach(function (l) { Logger.log('  linha ' + l.linha + ': ' + l.celulas); });
  Logger.log('BDPROCESSOS: ' + out.processos.length + ' linha(s)');
  out.processos.forEach(function (p) { Logger.log('  linha ' + p.linha + ': id=' + p.id + ' licit=' + p.codLicit + ' forn=' + p.fornecedor + ' empenho=' + p.empenho + ' pedido=' + p.qtdPedido + ' pend=' + p.qtdPend + ' status=' + p.status + ' saldoCanc=' + p.saldoCancelado); });
  Logger.log('════ FIM (somente leitura) ════');
  return out;
}
function diagnosticarReferenciasDuplicadas(token) {
  var g = exigirLeitura(token);
  if (!g.ok) return { erro: (g.mensagem || MSG_LEITURA_NEGADA) };
  var shF = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_BDFORNECEDORES);
  var d = shF.getDataRange().getValues();
  var head = d[0], iRef = -1, iNome = -1, iId = -1;
  for (var c = 0; c < head.length; c++) {
    var h = String(head[c] || '').toUpperCase();
    // ✅ v1.14: normaliza acento ('REFERÊNCIA' também casa) e cai no fallback
    // das constantes do config — o diagnóstico não depende do texto do cabeçalho.
    var hn = h.normalize ? h.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : h;
    if (iRef < 0 && hn.indexOf('REFERENCIA') !== -1) iRef = c;
    if (iNome < 0 && (hn.indexOf('FORNECEDOR') !== -1 || hn.indexOf('NOME') !== -1)) iNome = c;
    if (iId < 0 && hn === 'ID') iId = c;
  }
  if (iRef < 0) iRef = COL_FORN_REFERENCIA;
  if (iNome < 0) iNome = COL_FORN_NOME;
  if (iId < 0) iId = COL_FORN_ID;
  var grupos = {};
  for (var i = 1; i < d.length; i++) {
    var ref = String(d[i][iRef] || '').trim().toLowerCase();
    if (!ref) continue;
    if (!grupos[ref]) grupos[ref] = [];
    grupos[ref].push({ linha: i + 1, id: iId >= 0 ? _str(d[i][iId]) : '', nome: String(d[i][iNome] || '').trim() });
  }
  var shP = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_BDPROCESSOS);
  var dp = shP.getDataRange().getValues();
  var resultado = [];
  Object.keys(grupos).forEach(function (ref) {
    if (grupos[ref].length < 2) return;
    var item = { referencia: ref, linhas: grupos[ref], uso: [] };
    grupos[ref].forEach(function (g) {
      var nu = g.nome.toUpperCase(), exato = 0, parcial = 0;
      for (var k = 1; k < dp.length; k++) {
        var fp = String(dp[k][COL_PA_FORNECEDOR] || '').toUpperCase().trim();
        if (!fp || !nu) continue;
        if (fp === nu) exato++;
        else if (fp.indexOf(nu) !== -1 || nu.indexOf(fp) !== -1) parcial++;
      }
      item.uso.push({ linha: g.linha, nome: g.nome, ocorrenciasExatas: exato, ocorrenciasParciais: parcial });
    });
    resultado.push(item);
  });
  Logger.log('════ REFERENCIAS DUPLICADAS (somente leitura) ════');
  resultado.forEach(function (r) {
    Logger.log('REF "' + r.referencia + '" → ' + r.linhas.length + ' linhas:');
    r.uso.forEach(function (u) { Logger.log('   linha ' + u.linha + ' | ' + u.nome + ' | uso exato em BDPROCESSOS: ' + u.ocorrenciasExatas + ' | parcial: ' + u.ocorrenciasParciais); });
  });
  Logger.log('════ FIM ════');
  return resultado;
}
// ####################################################################################
// ############ BLOCO: MANUTENÇÃO SOMENTE LEITURA (v4.0) - FINAL ######################
// ####################################################################################


//===DIAGNOSTICOS.GS - FINAL ====================================================================================//
