//===TESTESISTEMA.GS - INICIO ===================================================================//
/**
 * SIGAS TEST SUITE - v1.11 (25/10/2026)
 * Suíte de Testes Automatizados (Unitários e de Integração) do SIGAS.
 * v1.1 — C02: autorização server-side (guard), contrato das 14 escritas e
 *        sessão temporária com teardown para os testes de CRUD.
 * v1.2 — C04/C03: guard das leituras (fail-closed) e das manutenções
 *        destrutivas; as leituras dos testes passam a usar token de sessão.
 * v1.3 — C44: asserção do caminho feliz de obterDadosUsuarioFromToken e skip
 *        seguro da manutenção destrutiva no editor (bypass do proprietário).
 *        R14: todo bug corrigido ganha um teste de regressão nesta suíte.
 * v1.4 — P0: sessão/proprietário internos (_registrarSessao e
 *        _configurarEmailProprietario), helpers de teste com _podeRodarTestes
 *        e _primeiroTokenAtivo validando expiração/permissão.
 * v1.5 — C46: diagnósticos públicos que leem dados passam a exigir
 *        exigirLeitura(token); módulo DIAGNOSTICOS_C46 no contrato estático.
 * v1.6 — C20: contador de falhas por e-mail no CacheService + bloqueio
 *        temporário em processarLogin, processarLoginForcado e
 *        alterarSenhaUsuario; módulo LOGIN_FORCA_BRUTA_C20.
 * v1.7 — C47: status SALDO CANCELADO (Cenário 4), precedência de EXCEDENTE
 *        (Cenário 7) e trava _statusTravado (Cenário 8); C21: gate do doGet
 *        (_tokenRotaValido fail-closed + página interna sem ?t= recusada);
 *        C18: teste do proxy ?page=foto removido (rota descontinuada);
 *        DIAGNOSTICOS_C46 passa a exigir a suíte v4.8.
 * v1.8 - C11: SPREADSHEET_ID resolvido por Script Property + fallback validado
 * v1.9 - Lote A: regressoes C07/C08/C10/C12/C13/C15/C16/C37/C40; diagnostico v4.10.
 *        (não depende de planilha ativa); módulo CONFIG_C11. Passa a exigir a
 *        suíte de diagnóstico v4.9.
 * v1.10 - 23/10/2026: C37 passou a ler o retorno estruturado de _dtFnOrfas
 *        (antes quebrava a suíte com "out.indexOf is not a function");
 *        C02 segue a delegação _executarComLock -> _...SemLock ao exigir
 *        exigirSessao() e acusa helper delegado inexistente.
 *        Suíte completa: 236 asserções (236 OK em 23/10/2026).
 * v1.11 - 25/10/2026: C49 — _pendStatusSaldo passa a receber STATUS EMPENHO
 *        (col. 18) como 4º argumento; cenários c1-c7 atualizados e bloco C49
 *        com os 4 exemplos canônicos do proprietário (ENTREGUE com saldo
 *        cancelado, SALDO CANCELADO só com empenho CANCELADO, coluna vazia e
 *        acento tratados). A checagem da suíte de diagnóstico deixou de fixar
 *        a versão exata (busca o prefixo "v4.").
 * 
 * FINALIDADE:
 *   Simular e testar ativamente as funções do sistema antes de publicar novas versões (/exec),
 *   evitando que erros sejam descobertos apenas durante o uso em produção.
 * 
 * ESTRATÉGIA DE SEGURANÇA E TEARDOWN:
 *   1. Testes de funções puras/cálculos rodam 100% em memória (não tocam nas planilhas).
 *   2. Testes de escrita (CRUD) usam prefixos de identificação ([TESTE_AUTO]) e 
 *      executam obrigatoriamente a exclusão/limpeza no bloco `finally`, garantindo
 *      que nenhum dado de teste permaneça na planilha.
 * 
 * COMO EXECUTAR NO EDITOR DO APPS SCRIPT:
 *   Executar → testarSistemaCompleto → visualizar no "Registro de execução" (Ctrl + Enter).
 *   Também é possível executar testes modulares individualmente.
 */

// ####################################################################################
// ############ MOTOR DE TESTES (ASSERTS E RELATÓRIO) #################################
// ####################################################################################

function _novoRelatorioTeste() {
  return {
    inicio: new Date(),
    total: 0,
    aprovados: 0,
    falhas: 0,
    detalhes: []
  };
}

function _assert(condicao, descricao, modulo, relatorio) {
  relatorio.total++;
  if (condicao) {
    relatorio.aprovados++;
    relatorio.detalhes.push({ status: 'OK', modulo: modulo, desc: descricao });
  } else {
    relatorio.falhas++;
    var msg = '❌ FALHA em [' + modulo + ']: ' + descricao;
    relatorio.detalhes.push({ status: 'FALHA', modulo: modulo, desc: descricao });
    Logger.log(msg);
  }
}

function _assertEqual(obtido, esperado, descricao, modulo, relatorio) {
  var ok = (obtido === esperado);
  var descCompl = descricao + ' (Obtido: ' + JSON.stringify(obtido) + ' | Esperado: ' + JSON.stringify(esperado) + ')';
  _assert(ok, descCompl, modulo, relatorio);
}

function _assertNaoNulo(valor, descricao, modulo, relatorio) {
  var ok = (valor !== null && valor !== undefined && valor !== '');
  _assert(ok, descricao + ' (Valor recebido não deve ser nulo/vazio)', modulo, relatorio);
}

function _imprimirRelatorioTestes(relatorio) {
  var duracao = ((new Date().getTime() - relatorio.inicio.getTime()) / 1000).toFixed(2);
  Logger.log('');
  Logger.log('═══════════════════════════════════════════════════════════════════════');
  Logger.log('🧪 RELATÓRIO FINAL DA SUÍTE DE TESTES DO SIGAS');
  Logger.log('═══════════════════════════════════════════════════════════════════════');
  Logger.log('Tempo total de execução: ' + duracao + 's');
  Logger.log('Total de asserções executadas: ' + relatorio.total);
  Logger.log('✅ Aprovados: ' + relatorio.aprovados);
  Logger.log('❌ Falhas:    ' + relatorio.falhas);
  Logger.log('───────────────────────────────────────────────────────────────────────');
  
  if (relatorio.falhas === 0) {
    Logger.log('🎉 SUCESSO ABSOLUTO: Todas as funções testadas responderam conforme o esperado!');
  } else {
    Logger.log('⚠️ ATENÇÃO: Foram encontradas ' + relatorio.falhas + ' falha(s). Verifique os pontos acima.');
  }
  Logger.log('═══════════════════════════════════════════════════════════════════════');
  Logger.log('');
}

// ####################################################################################
// ############ MÓDULO 1: PARSERS, FORMATAÇÃO E REGRAS PURAS (EM MEMÓRIA) #############
// ####################################################################################

function testarParsersEFormatadores(rel) {
  var mod = 'PARSERS_E_FORMATADORES';

  // 1. Parser numérico pt-BR (_numBR)
  _assertEqual(_numBR('1.129,50'), 1129.5, '_numBR deve converter formato monetário brasileiro com milhar', mod, rel);
  _assertEqual(_numBR('129,50'), 129.5, '_numBR deve converter formato decimal simples com vírgula', mod, rel);
  _assertEqual(_numBR('100'), 100, '_numBR deve converter número inteiro em texto', mod, rel);
  _assertEqual(_numBR(250.75), 250.75, '_numBR deve preservar números primitivos já parseados', mod, rel);
  _assertEqual(_numBR(''), 0, '_numBR com string vazia deve retornar 0', mod, rel);
  _assertEqual(_numBR(null), 0, '_numBR com null deve retornar 0', mod, rel);

  // 2. Parser de quantidade segura (_parseQtdSeguro)
  _assertEqual(_parseQtdSeguro('1.100'), 1100, '_parseQtdSeguro deve tratar milhar como quantidade inteira', mod, rel);
  _assertEqual(_parseQtdSeguro('50,5'), 50.5, '_parseQtdSeguro deve tratar vírgula como decimal', mod, rel);
  _assertEqual(_parseQtdSeguro(0), 0, '_parseQtdSeguro com zero deve retornar 0', mod, rel);

  // 3. Formatação de data brasileira (_fmtDataBR)
  var dTeste = new Date(2026, 9, 19, 12, 0, 0); // 19/10/2026
  _assertEqual(_fmtDataBR(dTeste), '19/10/2026', '_fmtDataBR deve formatar objeto Date para dd/MM/yyyy', mod, rel);
  _assertEqual(_fmtDataBR('15/05/2026'), '15/05/2026', '_fmtDataBR deve preservar data já formatada', mod, rel);
  _assertEqual(_fmtDataBR(''), '', '_fmtDataBR vazio deve retornar string vazia', mod, rel);

  // 4. Chave exata de código único com zeros à esquerda (_codKey)
  _assertEqual(_codKey('0009272024'), '0009272024', '_codKey NUNCA deve remover zeros à esquerda', mod, rel);
  _assertEqual(_codKey('  01234/2026  '), '01234/2026', '_codKey deve apenas aplicar trim nas pontas', mod, rel);

  // 5. Criptografia SHA-256 e Comparação
  var hash123456 = gerarHashSHA256('123456');
  _assertEqual(hash123456, '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'gerarHashSHA256 deve calcular hash consistente de 64 hexadecimais', mod, rel);
  _assert(validarSenha('123456', hash123456), 'validarSenha deve validar senha correta contra hash armazenado', mod, rel);
  _assert(!validarSenha('senha_errada', hash123456), 'validarSenha deve rejeitar senha incorreta', mod, rel);

  // 5B. C09: hash com sal + compatibilidade/migracao do legado
  var hashSal = _gerarHashComSal('123456');
  _assert(/^sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/i.test(hashSal),
    'C09: hash novo deve ter formato sha256$salt$hash', mod, rel);
  _assert(validarSenha('123456', hashSal), 'C09: senha correta deve validar contra hash com sal', mod, rel);
  _assert(!validarSenha('senha_errada', hashSal), 'C09: senha incorreta deve ser rejeitada no hash com sal', mod, rel);
  _assert(_senhaPrecisaMigrar(hash123456) === true, 'C09: hash legado de 64 hex deve ser marcado para migracao', mod, rel);
  _assert(_senhaPrecisaMigrar(hashSal) === false, 'C09: hash com sal nao deve ser migrado novamente', mod, rel);

  // 6. Magic Bytes MIME Sniffer (_fotoSniffMime)
  var bytesPng = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0];
  var bytesJpg = [0xFF, 0xD8, 0xFF, 0xE0, 0, 0, 0, 0, 0, 0, 0, 0];
  var bytesGif = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0, 0, 0, 0, 0];
  _assertEqual(_fotoSniffMime(bytesPng), 'image/png', '_fotoSniffMime deve identificar assinatura de PNG por magic bytes', mod, rel);
  _assertEqual(_fotoSniffMime(bytesJpg), 'image/jpeg', '_fotoSniffMime deve identificar assinatura de JPEG por magic bytes', mod, rel);
  _assertEqual(_fotoSniffMime(bytesGif), 'image/gif', '_fotoSniffMime deve identificar assinatura de GIF por magic bytes', mod, rel);

  // 7. Extração de ID de URLs do Google Drive (_extrairIdDriveDeUrl)
  var idEsperado = '1crhqxLhHs3bnqVwlJRZjFhD9xpvYtksO';
  _assertEqual(_extrairIdDriveDeUrl(idEsperado), idEsperado, '_extrairIdDriveDeUrl com ID puro deve retornar o próprio ID', mod, rel);
  _assertEqual(_extrairIdDriveDeUrl('https://drive.google.com/file/d/' + idEsperado + '/view'), idEsperado, '_extrairIdDriveDeUrl deve extrair ID de link /file/d/', mod, rel);
  _assertEqual(_extrairIdDriveDeUrl('https://drive.google.com/thumbnail?id=' + idEsperado), idEsperado, '_extrairIdDriveDeUrl deve extrair ID de link thumbnail?id=', mod, rel);
  _assertEqual(_extrairIdDriveDeUrl('https://script.google.com/macros/s/xxx/exec?page=foto&id=' + idEsperado), idEsperado, '_extrairIdDriveDeUrl deve extrair ID do proxy page=foto&id=', mod, rel);
}

// ####################################################################################
// ############ MÓDULO 2: REGRA UNIFICADA DE SALDO CANCELADO E STATUS ##################
// ####################################################################################

function testarRegraSaldoCancelado(rel) {
  var mod = 'REGRA_SALDO_CANCELADO';

  // Cenário 1: Entrega Total Normal (Pedido 100, Recebido 100, Saldo Cancelado 0)
  var c1 = _pendStatusSaldo(100, 100, 0, 'VALIDO');
  _assertEqual(c1.pend, 0, 'Cenário 1: Pendência deve ser 0', mod, rel);
  _assertEqual(c1.status, 'ENTREGUE', 'Cenário 1: Status deve ser ENTREGUE', mod, rel);

  // Cenário 2: Entrega Parcial com Pendência (Pedido 100, Recebido 60, Saldo Cancelado 0)
  var c2 = _pendStatusSaldo(100, 60, 0, 'VALIDO');
  _assertEqual(c2.pend, 40, 'Cenário 2: Pendência deve ser 40', mod, rel);
  _assertEqual(c2.status, 'PENDENTE', 'Cenário 2: Status deve ser PENDENTE', mod, rel);

  // Cenário 3: Cancelamento Total sem nenhum recebimento (empenho CANCELADO, Recebido 0)
  var c3 = _pendStatusSaldo(100, 0, 100, 'CANCELADO');
  _assertEqual(c3.pend, 0, 'Cenário 3: Pendência deve ser 0 após cancelamento total', mod, rel);
  _assertEqual(c3.status, 'CANCELADO', 'Cenário 3: Status deve ser CANCELADO (empenho cancelado, nada recebido)', mod, rel);

  // Cenário 4: Entrega Parcial + Empenho Cancelado (Pedido 100, Recebido 40, empenho CANCELADO)
  // ✅ C49 (decisão do proprietário, 25/10/2026): empenho CANCELADO zera a
  // pendência e, com recebimento parcial, o status é SALDO CANCELADO.
  var c4 = _pendStatusSaldo(100, 40, 0, 'CANCELADO');
  _assertEqual(c4.pend, 0, 'Cenário 4: Pendência zera com empenho cancelado', mod, rel);
  _assertEqual(c4.status, 'SALDO CANCELADO', 'Cenário 4: Status deve ser SALDO CANCELADO (empenho cancelado + recebimento parcial)', mod, rel);

  // Cenário 5: Excedente (Recebido mais que o pedido efetivo)
  var c5 = _pendStatusSaldo(100, 110, 0, 'VALIDO');
  _assertEqual(c5.pend, -10, 'Cenário 5: Pendência deve ser negativa (-10)', mod, rel);
  _assertEqual(c5.status, 'EXCEDENTE', 'Cenário 5: Status deve ser EXCEDENTE', mod, rel);

  // Cenário 6: Clamp de proteção (Saldo Cancelado maior que o próprio Pedido)
  var c6 = _pendStatusSaldo(50, 0, 80, 'CANCELADO');
  _assertEqual(c6.saldoEfetivo, 50, 'Cenário 6: Saldo efetivo não pode superar a QTD do pedido (clamp)', mod, rel);
  _assertEqual(c6.pend, 0, 'Cenário 6: Pendência deve ser 0', mod, rel);
  _assertEqual(c6.status, 'CANCELADO', 'Cenário 6: Status deve ser CANCELADO', mod, rel);

  // Cenário 7 (C47): Excedente com empenho válido continua EXCEDENTE.
  var c7 = _pendStatusSaldo(100, 70, 40, 'VALIDO');
  _assertEqual(c7.pend, -10, 'Cenário 7: Pendência negativa mesmo com saldo cancelado', mod, rel);
  _assertEqual(c7.status, 'EXCEDENTE', 'Cenário 7: EXCEDENTE prevalece com empenho válido', mod, rel);

  // Cenário 8 (C47/R9): TRAVA pegajosa — CANCELADO e SALDO CANCELADO nunca viram
  // outro status no recálculo; status comum continua fluindo normalmente.
  _assertEqual(_statusTravado('CANCELADO', 'ENTREGUE'), 'CANCELADO', 'Cenário 8: CANCELADO deve manter o status no recálculo', mod, rel);
  _assertEqual(_statusTravado('CANCELADO', 'EXCEDENTE'), 'CANCELADO', 'Cenário 8: CANCELADO deve resistir a pendência negativa', mod, rel);
  _assertEqual(_statusTravado('SALDO CANCELADO', 'PENDENTE'), 'SALDO CANCELADO', 'Cenário 8: SALDO CANCELADO deve manter o status no recálculo', mod, rel);
  _assertEqual(_statusTravado('SALDO CANCELADO', 'EXCEDENTE'), 'SALDO CANCELADO', 'Cenário 8: SALDO CANCELADO deve resistir a pendência negativa (WARN no proc_regras)', mod, rel);
  _assertEqual(_statusTravado('PENDENTE', 'ENTREGUE'), 'ENTREGUE', 'Cenário 8: status comum (PENDENTE) não deve ser travado', mod, rel);
  _assertEqual(_statusTravado('', 'PENDENTE'), 'PENDENTE', 'Cenário 8: status vazio deve fluir para o status novo', mod, rel);

  // ✅ C49 (25/10/2026) — STATUS EMPENHO (col. 18) decide CANCELADO/SALDO CANCELADO.
  // Os 4 exemplos canônicos dados pelo proprietário:
  var e1 = _pendStatusSaldo(100, 80, 20, 'VALIDO'); // ex.1: saldo cancelado 20, empenho válido
  _assertEqual(e1.pend, 0, 'C49 ex.1: Pendência deve ser 0', mod, rel);
  _assertEqual(e1.status, 'ENTREGUE', 'C49 ex.1: empenho VALIDO + pend 0 => ENTREGUE (não SALDO CANCELADO)', mod, rel);
  var e2 = _pendStatusSaldo(100, 80, 0, 'CANCELADO'); // ex.2: empenho cancelado, pendência zera
  _assertEqual(e2.pend, 0, 'C49 ex.2: Pendência zera ao cancelar o empenho', mod, rel);
  _assertEqual(e2.status, 'SALDO CANCELADO', 'C49 ex.2: empenho CANCELADO + recebimento parcial => SALDO CANCELADO', mod, rel);
  var e3 = _pendStatusSaldo(100, 100, 0, 'VALIDO'); // ex.3: tudo entregue
  _assertEqual(e3.pend, 0, 'C49 ex.3: Pendência deve ser 0', mod, rel);
  _assertEqual(e3.status, 'ENTREGUE', 'C49 ex.3: empenho VALIDO + tudo recebido => ENTREGUE', mod, rel);
  var e4 = _pendStatusSaldo(100, 80, 0, 'VALIDO'); // ex.4: falta entregar 20
  _assertEqual(e4.pend, 20, 'C49 ex.4: Pendência deve ser 20', mod, rel);
  _assertEqual(e4.status, 'PENDENTE', 'C49 ex.4: empenho VALIDO + falta entregar => PENDENTE', mod, rel);
  // Coluna vazia = empenho ainda não existe => fluxo normal (sem derivar cancelamento).
  var v1 = _pendStatusSaldo(100, 100, 0, '');
  _assertEqual(v1.status, 'ENTREGUE', 'C49: status vazio do empenho => fluxo normal (ENTREGUE)', mod, rel);
  var v2 = _pendStatusSaldo(100, 80, 0, '');
  _assertEqual(v2.status, 'PENDENTE', 'C49: status vazio do empenho => fluxo normal (PENDENTE)', mod, rel);
  // Acento/maiúsculas não podem quebrar a leitura (VALIDO/VÁLIDO/cancelado).
  var a1 = _pendStatusSaldo(100, 80, 0, 'VÁLIDO');
  _assertEqual(a1.status, 'PENDENTE', 'C49: "VÁLIDO" com acento deve ser tratado como válido', mod, rel);
  var a2 = _pendStatusSaldo(100, 80, 0, ' cancelado ');
  _assertEqual(a2.status, 'SALDO CANCELADO', 'C49: "cancelado" minúsculo/espaçado deve ser tratado como cancelado', mod, rel);
  // Empenho cancelado + saldo coluna > 0 (mistura legada): empenho manda; pendência zera.
  var m1 = _pendStatusSaldo(100, 0, 100, 'CANCELADO');
  _assertEqual(m1.status, 'CANCELADO', 'C49: empenho cancelado sem recebimento => CANCELADO (mesmo com saldo coluna)', mod, rel);
}

// ####################################################################################
// ############ MÓDULO 3: AUTENTICAÇÃO, SESSÕES E TOKENS ###############################
// ####################################################################################

// ####################################################################################
// ############ MODULO 2B: REGRESSOES DO LOTE A (C07/C08/C10/C12/C13/C15/C16/C37/C40) ##
// ####################################################################################

function testarFiltroDataC07(rel) {
  var mod = 'FILTRO_DATA_C07';
  var d1 = _parseDataFiltroLocal('2026-10-19');
  _assert(d1 instanceof Date && d1.getFullYear() === 2026 && d1.getMonth() === 9 && d1.getDate() === 19,
    'C07: data AAAA-MM-DD deve ser interpretada no fuso local (dia 19)', mod, rel);
  var d2 = _parseDataFiltroLocal('19/10/2026');
  _assert(d2 instanceof Date && d2.getDate() === 19 && d2.getMonth() === 9,
    'C07: data DD/MM/AAAA deve continuar funcionando', mod, rel);
  _assertEqual(_parseDataFiltroLocal(''), null, 'C07: data vazia deve retornar null', mod, rel);
  var d3 = _parseDataFiltroLocal('2026-10-19'); d3.setHours(0, 0, 0, 0);
  _assertEqual(d3.getTime(), new Date(2026, 9, 19, 0, 0, 0, 0).getTime(),
    'C07: inicio do dia nao pode recuar para 18/10', mod, rel);
}

function testarLogsC08(rel) {
  var mod = 'LOGS_C08';
  var s1 = '', s2 = '';
  try { s1 = Function.prototype.toString.call(excluirItemBR); } catch (e) { }
  try { s2 = Function.prototype.toString.call(excluirItemBDBRList); } catch (e) { }
  _assert(s1.indexOf("'SUCESSO'") !== -1 && s1.indexOf("'ITEM BR'") === -1,
    'C08: excluirItemBR deve registrar status SUCESSO (nao ITEM BR)', mod, rel);
  _assert(s2.indexOf("'SUCESSO'") !== -1 && s2.indexOf("'BDBRList'") === -1,
    'C08: excluirItemBDBRList deve registrar status SUCESSO (nao BDBRList)', mod, rel);
}

function testarTokenSessaoC10(rel) {
  var mod = 'TOKEN_SESSAO_C10';
  var t1 = gerarTokenSessao('a@sigas.com');
  var t2 = gerarTokenSessao('a@sigas.com');
  _assert(t1 !== t2, 'C10: dois tokens do mesmo e-mail nao podem ser iguais', mod, rel);
  _assert(/^[0-9a-f]{64}$/.test(t1), 'C10: token deve continuar com 64 hexadecimais', mod, rel);
  _assert(gerarTokenSessao.toString().indexOf('Utilities.getUuid') !== -1,
    'C10: gerarTokenSessao deve usar Utilities.getUuid (nao Math.random)', mod, rel);
  _assert(_registrarSessao.toString().indexOf('Utilities.getUuid') !== -1,
    'C10: ID da sessao deve usar UUID, nao Math.random', mod, rel);
}

function testarConcorrenciaC12(rel) {
  var mod = 'CONCORRENCIA_C12';
  _assert(typeof _executarComLock === 'function', 'C12: helper _executarComLock deve existir', mod, rel);
  var srcLock = '';
  try { srcLock = Function.prototype.toString.call(_executarComLock); } catch (e) { }
  _assert(srcLock.indexOf('LockService') !== -1, 'C12: helper deve usar LockService', mod, rel);
  ['salvarUsuario', 'confirmarRecebimento', 'salvarItemBR', 'salvarItemBDBRList'].forEach(function (nome) {
    var src = '';
    try { src = Function.prototype.toString.call(globalThis[nome]); } catch (e) { }
    _assert(src.indexOf('_executarComLock') !== -1, 'C12: ' + nome + ' deve executar sob lock', mod, rel);
  });
}

function testarSessoesC13(rel) {
  var mod = 'SESSOES_C13';
  var agora = new Date();
  var velho = new Date(agora.getTime() - (TIMEOUT_INATIVIDADE_MINUTOS + 1) * 60000);
  var row = [];
  row[COL_SESSAO_DATA_INICIO] = agora;
  row[COL_SESSAO_ULTIMA_ATIVIDADE] = velho;
  _assert(avaliarSessaoLinha(row, agora).expirada === true,
    'C13: sessao ATIVA sem atividade deve ser detectada como expirada', mod, rel);
  var row2 = [];
  row2[COL_SESSAO_DATA_INICIO] = agora;
  row2[COL_SESSAO_ULTIMA_ATIVIDADE] = agora;
  _assert(avaliarSessaoLinha(row2, agora).expirada === false,
    'C13: sessao ATIVA recente nao deve ser expirada', mod, rel);
  var src = '';
  try { src = Function.prototype.toString.call(limparSessoesMortas); } catch (e) { }
  _assert(src.indexOf('avaliarSessaoLinha') !== -1 && src.indexOf('_marcarSessaoExpirada') !== -1,
    'C13: faxina deve avaliar e marcar sessoes ATIVAS vencidas', mod, rel);
  _assert(src.indexOf("if (st === STATUS_SESSAO_ATIVA) continue;") === -1,
    'C13: faxina nao pode ignorar ATIVA incondicionalmente', mod, rel);
}

function testarFallbackDomC15(rel) {
  var mod = 'FALLBACK_DOM_C15';
  var src = '';
  try { src = HtmlService.createTemplateFromFile('moduloLicitados').getRawContent(); } catch (e) { }
  _assert(src.indexOf('DOM real presente; fallback desativado') !== -1,
    'C15: fallback deve ser desativado quando o DOM real existe', mod, rel);
}

function testarXssC16(rel) {
  var mod = 'XSS_C16';
  function raw(nome) { try { return HtmlService.createTemplateFromFile(nome).getRawContent(); } catch (e) { return ''; } }
  var idx = raw('index'), lic = raw('moduloLicitados'), usr = raw('moduloUsuarios'), forn = raw('moduloFornecedores');
  _assert(idx.indexOf('sp.textContent') !== -1, 'C16: exibirMsg do login deve usar textContent', mod, rel);
  _assert(lic.indexOf('sp.textContent') !== -1, 'C16: exibirMsg de Licitados deve usar textContent', mod, rel);
  _assert(usr.indexOf('sp.textContent') !== -1, 'C16: exibirMsg de Usuarios deve usar textContent', mod, rel);
  _assert(forn.indexOf('sp.textContent') !== -1, 'C16: exibirMsg de Fornecedores deve usar textContent', mod, rel);
  _assert(lic.indexOf('x22') !== -1, 'C16: escJs de Licitados deve neutralizar aspas duplas', mod, rel);
  _assert(idx.indexOf("'<span>' + txt") === -1, 'C16: login nao pode concatenar txt em innerHTML', mod, rel);
}

function testarInfraAbasC40(rel) {
  var mod = 'INFRA_ABAS_C40';
  _assert(typeof _dgCabecalhoConfere === 'function', 'C40: helper de cabecalho deve existir', mod, rel);
  _assert(_dgCabecalhoConfere('Status Entrega', ['STATUSENTREGA']) === true,
    'C40: deve reconhecer cabecalho critico com acento/espaco', mod, rel);
  _assert(_dgCabecalhoConfere('QTD RECEBIDA', ['STATUSENTREGA']) === false,
    'C40: deve recusar cabecalho fora da coluna critica', mod, rel);
  _assertEqual(_dgNormCabecalho('C\u00d3D. \u00daNICO'), 'CODUNICO',
    'C40: normalizacao deve remover acentos e pontuacao', mod, rel);
}

/**
 * C37 — _dtFnOrfas e um diagnostico ESTRUTURADO ({status,msg,detalhes}), nao uma
 * string. A versao anterior tratava o retorno como texto e derrubava a suite
 * inteira com "out.indexOf is not a function" (corrigido em 23/10/2026).
 */
function testarFuncoesOrfasC37(rel) {
  var mod = 'FUNCOES_ORFAS_C37';
  var r = null;
  try { r = _dtFnOrfas(); } catch (e) { r = null; }
  _assert(!!r && typeof r === 'object' && typeof r.status === 'string' && r.status.length > 0,
    'C37: _dtFnOrfas deve responder com objeto {status,msg,detalhes}', mod, rel);
  var txt = '';
  if (r && typeof r === 'object') {
    txt = String(r.msg || '');
    var det37 = (r.detalhes && r.detalhes.length) ? r.detalhes.join('\n') : '';
    if (det37) txt += '\n' + det37;
  }
  _assert(txt.indexOf('renovarSessao') === -1, 'C37: renovarSessao nao deve aparecer como funcao contratada', mod, rel);
  _assert(txt.indexOf('avaliarSessaoLinha') === -1, 'C37: avaliarSessaoLinha nao pode ser falso positivo', mod, rel);
}

function testarIsolamentoC48(rel) {
  var mod = 'ISOLAMENTO_C48';
  var srcSuite = '', srcIso = '', srcCrud = '';
  try { srcSuite = Function.prototype.toString.call(testarSistemaCompleto); } catch (e) { }
  try { srcIso = Function.prototype.toString.call(_executarComPlanilhaTemporaria); } catch (e) { }
  try { srcCrud = Function.prototype.toString.call(validarCRUDFornecedor); } catch (e) { }
  _assert(srcSuite.indexOf('_executarComPlanilhaTemporaria') !== -1,
    'C48: suite completa deve rodar em copia temporaria', mod, rel);
  _assert(srcIso.indexOf('makeCopy') !== -1, 'C48: isolamento deve copiar a planilha', mod, rel);
  _assert(srcIso.indexOf('setTrashed') !== -1, 'C48: copia deve ser enviada para a lixeira no finally', mod, rel);
  _assert(srcIso.indexOf('SPREADSHEET_ID = original') !== -1,
    'C48: ID original deve ser restaurado no finally', mod, rel);
  _assert(srcCrud.indexOf('_executarComPlanilhaTemporaria') !== -1,
    'C48: testes CRUD publicos tambem devem isolar a planilha', mod, rel);
}

function testarRegressoesLoteA(rel) {
  testarFiltroDataC07(rel);
  testarLogsC08(rel);
  testarTokenSessaoC10(rel);
  testarConcorrenciaC12(rel);
  testarSessoesC13(rel);
  testarFallbackDomC15(rel);
  testarXssC16(rel);
  testarInfraAbasC40(rel);
  testarFuncoesOrfasC37(rel);
  testarIsolamentoC48(rel);
}

function testarAutenticacaoESessoes(rel) {
  var mod = 'AUTENTICACAO_E_SESSOES';

  // 1. Geração de Token
  var token = gerarTokenSessao('teste@sigas.com');
  _assertNaoNulo(token, 'gerarTokenSessao deve retornar um token não vazio', mod, rel);
  _assertEqual(token.length, 64, 'Token de sessão gerado deve ter 64 caracteres hexadecimais (SHA-256)', mod, rel);

  // 2. Parâmetros de Sessão e Watchdog
  var param = obterParametrosSessao();
  _assert(param && typeof param.timeoutMin === 'number', 'obterParametrosSessao deve conter timeoutMin numérico', mod, rel);
  _assert(param.timeoutMin > 0, 'timeoutMin deve ser maior que 0 minutos', mod, rel);
  _assert(param.avisoSeg < param.timeoutMin * 60, 'avisoSeg deve ser menor que o tempo total de inatividade', mod, rel);

  // 3. Validação de Token Inexistente/Inválido
  var resVal = validarToken('TOKEN_FALSO_INEXISTENTE_123456');
  _assert(resVal && resVal.valida === false, 'validarToken com token inexistente deve retornar valida: false', mod, rel);

  var emailSessaoFalsa = obterEmailSessao('TOKEN_FALSO_INEXISTENTE_123456');
  _assertEqual(emailSessaoFalsa, 'SESSAO_DESCONHECIDA', 'obterEmailSessao com token falso deve retornar SESSAO_DESCONHECIDA', mod, rel);

  // 4. Teste de Login com Usuário Inexistente
  var emailLoginFake = 'usuario_que_nunca_existiu_999@sigas.com';
  try { _limparTentativasLogin(emailLoginFake); } catch (e) {}
  var resLoginInexistente = processarLogin(emailLoginFake, '123456', 'DispositivoTeste');
  _assert(resLoginInexistente && resLoginInexistente.sucesso === false, 'processarLogin com e-mail inexistente deve falhar', mod, rel);
  try { _limparTentativasLogin(emailLoginFake); } catch (e) {}
}

// ####################################################################################
// ############ MÓDULO 3B: AUTORIZAÇÃO SERVER-SIDE (C02) ##############################
// ####################################################################################

/**
 * C02/C12 — A guarda de sessão pode estar na função pública ou no helper
 * "_...SemLock" que ela chama via _executarComLock. A versão anterior olhava só
 * o corpo da função pública e dava falso negativo em salvarUsuario,
 * confirmarRecebimento, salvarItemBR e salvarItemBDBRList (corrigido em 23/10/2026).
 * Retorna { src, faltando } — src concatena função + helpers delegados.
 */
function _fonteFuncaoComDelegacao(fn, g) {
  var src = '';
  try { src = Function.prototype.toString.call(fn); } catch (e) { return { src: '', faltando: [] }; }
  var faltando = [];
  var extra = '';
  var re = /(_[A-Za-z0-9_]+SemLock)\s*\(/g;
  var m;
  while ((m = re.exec(src)) !== null) {
    var alvo = g ? g[m[1]] : null;
    if (typeof alvo !== 'function') { faltando.push(m[1]); continue; }
    try { extra += '\n' + Function.prototype.toString.call(alvo); } catch (e2) { }
  }
  return { src: src + extra, faltando: faltando };
}

function testarAutorizacaoServidor(rel) {
  var mod = 'AUTORIZACAO_SERVIDOR';
  Logger.log('🧪 AUTORIZACAO_C02 v1.6 (P0) — iniciando módulo...');

  // 0. P0/R14 — regressão de exposição: funções internas não podem ser públicas.
  _assert(typeof registrarSessao === 'undefined', 'registrarSessao NÃO pode existir como função pública (usar _registrarSessao)', mod, rel);
  _assert(typeof _registrarSessao === 'function', '_registrarSessao interna deve existir', mod, rel);
  _assert(typeof configurarEmailProprietario === 'undefined', 'configurarEmailProprietario NÃO pode existir como função pública (usar _configurarEmailProprietario)', mod, rel);
  _assert(typeof _configurarEmailProprietario === 'function', '_configurarEmailProprietario interna deve existir', mod, rel);
  _assert(typeof verificarSessaoAtiva === 'undefined', 'verificarSessaoAtiva NÃO pode ser pública (expunha o token da sessão)', mod, rel);
  _assert(typeof _verificarSessaoAtiva === 'function', '_verificarSessaoAtiva interna deve existir', mod, rel);
  _assert(typeof encerrarSessoesAnteriores === 'undefined', 'encerrarSessoesAnteriores NÃO pode ser pública (DoS de sessão)', mod, rel);
  _assert(typeof _encerrarSessoesAnteriores === 'function', '_encerrarSessoesAnteriores interna deve existir', mod, rel);
  var _srcObterToken = '';
  try { _srcObterToken = Function.prototype.toString.call(_obterTokenTesteParaCrud); } catch (e) {}
  _assert(_srcObterToken.indexOf('_podeRodarTestes(') !== -1, '_obterTokenTesteParaCrud deve exigir contexto de teste autorizado', mod, rel);
  var _srcPrimeiroToken = '';
  try { _srcPrimeiroToken = Function.prototype.toString.call(_primeiroTokenAtivo); } catch (e) {}
  _assert(_srcPrimeiroToken.indexOf('exigirSessao(') !== -1, '_primeiroTokenAtivo deve validar expiração/permissão via exigirSessao', mod, rel);
  var _srcAvatar = '';
  try { _srcAvatar = Function.prototype.toString.call(testeAvatarCompleto); } catch (e) {}
  _assert(_srcAvatar.indexOf('_podeRodarTestes(') !== -1, 'testeAvatarCompleto deve exigir contexto de teste autorizado', mod, rel);
  var _srcFoto = '';
  try { _srcFoto = Function.prototype.toString.call(testeFotoDataUrl); } catch (e) {}
  _assert(_srcFoto.indexOf('_podeRodarTestes(') !== -1, 'testeFotoDataUrl deve exigir contexto de teste autorizado', mod, rel);

  // 0A. P0 — a suíte é pública no Web App; não criar sessão nem gravar sem contexto.
  var _acessoTeste = _podeRodarTestes();
  if (!_acessoTeste || !_acessoTeste.ok) {
    _assert(false, 'Testes de autorização restritos ao proprietário/ADMIN. No editor, rode _configurarEmailProprietario() uma vez.', mod, rel);
    return;
  }

  // 0B. P0/R14 — _primeiroTokenAtivo ignora sessão ATIVA expirada.
  var _tokenStale = '';
  try {
    _tokenStale = 'TESTE_STALE_' + new Date().getTime();
    _registrarSessao('teste_stale@sigas.local', _tokenStale, 'Teste Regressao');
    var _shStale = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
    var _dStale = _shStale.getDataRange().getValues();
    var _linhaStale = -1;
    for (var _i = 1; _i < _dStale.length; _i++) {
      if (String(_dStale[_i][COL_SESSAO_TOKEN] || '') === _tokenStale) { _linhaStale = _i + 1; break; }
    }
    if (_linhaStale > 0) {
      var _velho = new Date(new Date().getTime() - (VALIDADE_MAXIMA_SESSAO_HORAS + 1) * 3600000);
      _shStale.getRange(_linhaStale, COL_SESSAO_DATA_INICIO + 1).setValue(_velho);
      _shStale.getRange(_linhaStale, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(_velho);
      var _primeiro = _primeiroTokenAtivo();
      _assert(_primeiro !== _tokenStale, '_primeiroTokenAtivo NÃO deve devolver sessão expirada (P0)', mod, rel);
    } else {
      _assert(false, 'Não foi possível localizar a sessão temporária do teste de expiração', mod, rel);
    }
  } catch (eStale) {
    _assert(false, 'Erro no teste de sessão expirada de _primeiroTokenAtivo: ' + eStale.message, mod, rel);
  } finally {
    try {
      if (_tokenStale) {
        var _shLimpa = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
        var _dLimpa = _shLimpa.getDataRange().getValues();
        for (var _l = _dLimpa.length - 1; _l >= 1; _l--) {
          if (String(_dLimpa[_l][COL_SESSAO_TOKEN] || '') === _tokenStale) { _shLimpa.deleteRow(_l + 1); break; }
        }
      }
    } catch (eLimpaStale) { Logger.log('Teardown sessão expirada: ' + eLimpaStale.message); }
  }

  // 1. Hierarquia pura de permissões
  _assert(_permissaoSuficiente(PERMISSAO_ADMIN, PERMISSAO_ADMIN), 'ADMIN deve satisfazer ADMIN', mod, rel);
  _assert(_permissaoSuficiente(PERMISSAO_ADMIN, PERMISSAO_COLAB), 'ADMIN deve satisfazer COLAB', mod, rel);
  _assert(_permissaoSuficiente(PERMISSAO_COLAB, PERMISSAO_COLAB), 'COLAB deve satisfazer COLAB', mod, rel);
  _assert(_permissaoSuficiente(PERMISSAO_COLAB, PERMISSAO_CONVIDADO), 'COLAB deve satisfazer CONVIDADO', mod, rel);
  _assert(!_permissaoSuficiente(PERMISSAO_CONVIDADO, PERMISSAO_COLAB), 'CONVIDADO NÃO deve satisfazer COLAB', mod, rel);
  _assert(!_permissaoSuficiente('DESCONHECIDA', PERMISSAO_CONVIDADO), 'Permissão desconhecida deve ser negada', mod, rel);

  // 2. Token vazio e token inexistente devem ser rejeitados
  var rVazio = exigirSessao('', PERMISSAO_COLAB);
  _assert(rVazio && rVazio.ok === false, 'exigirSessao com token vazio deve retornar ok:false', mod, rel);
  var rFalso = exigirSessao('TOKEN_FALSO_INEXISTENTE_C02', PERMISSAO_COLAB);
  _assert(rFalso && rFalso.ok === false, 'exigirSessao com token inexistente deve retornar ok:false', mod, rel);

  // 3. Contrato estático: TODAS as escritas da lista devem chamar exigirSessao()
  if (typeof FUNCOES_ESCRITA_COM_GUARD === 'undefined' || !Array.isArray(FUNCOES_ESCRITA_COM_GUARD)) {
    _assert(false, 'FUNCOES_ESCRITA_COM_GUARD deve existir no CONFIG', mod, rel);
  } else {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    FUNCOES_ESCRITA_COM_GUARD.forEach(function(nome) {
      var fn = g ? g[nome] : null;
      if (typeof fn !== 'function') {
        _assert(false, 'Função de escrita ' + nome + ' não existe no projeto', mod, rel);
        return;
      }
      var fontes = _fonteFuncaoComDelegacao(fn, g);
      if (fontes.faltando.length) {
        _assert(false, nome + ': helper delegado inexistente (' + fontes.faltando.join(', ') + ')', mod, rel);
      }
      _assert(fontes.src.indexOf('exigirSessao(') !== -1,
        nome + ' deve chamar exigirSessao() antes de escrever', mod, rel);
    });
  }

  // 4. Sessão real: token válido, e-mail e permissão
  var sessao = _obterTokenTesteParaCrud();
  if (!sessao.token) {
    _assert(false, 'Não foi possível obter sessão ADMIN/COLAB para testar o guard: ' + (sessao.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  try {
    var ok = exigirSessao(sessao.token, PERMISSAO_CONVIDADO);
    _assert(ok && ok.ok === true, 'exigirSessao com sessão válida deve retornar ok:true', mod, rel);
    _assertEqual(ok && ok.email, sessao.email, 'exigirSessao deve devolver o e-mail da sessão normalizado', mod, rel);

    // ⚠️ C44: caminho feliz que faltava. Antes da correção, esta chamada entrava
    // em recursão infinita (obterDadosUsuarioFromToken → buscarUsuario → guard).
    var dadosSessao = obterDadosUsuarioFromToken(sessao.token);
    _assert(dadosSessao && dadosSessao.sucesso === true,
      'obterDadosUsuarioFromToken deve resolver a sessão real sem ciclo (C44)', mod, rel);

    var okColab = exigirSessao(sessao.token, PERMISSAO_COLAB);
    _assert(okColab && okColab.ok === true, 'Sessão ADMIN/COLAB deve satisfazer o nível COLAB', mod, rel);
    _assertEqual(okColab && okColab.permissao, sessao.permissao, 'exigirSessao deve devolver a permissão real do usuário', mod, rel);

    var okAdmin = exigirSessao(sessao.token, PERMISSAO_ADMIN);
    var esperadoAdmin = (sessao.permissao === PERMISSAO_ADMIN);
    _assert((okAdmin && okAdmin.ok) === esperadoAdmin, 'Nível ADMIN deve ser exigido quando o usuário não é ADMIN', mod, rel);

    // 4B. alterarSenhaUsuario: token opcional precisa ser da mesma conta
    var resSenhaOutro = alterarSenhaUsuario('outra_conta_inexistente@sigas.local', 'x', '123456', sessao.token);
    _assert(resSenhaOutro && resSenhaOutro.sucesso === false, 'alterarSenhaUsuario deve recusar token de outra conta', mod, rel);
    var resSenhaTokenFalso = alterarSenhaUsuario(sessao.email, 'x', '123456', 'TOKEN_FALSO_C02');
    _assert(resSenhaTokenFalso && resSenhaTokenFalso.sucesso === false, 'alterarSenhaUsuario deve recusar token inválido quando enviado', mod, rel);

    // 5. Escrita representativa com token inválido: deve falhar SEM gravar
    var nomeGuarda = '[TESTE_AUTO] Guarda C02 ' + new Date().getTime();
    var resGuarda = salvarFornecedor({ nome: nomeGuarda, referencia: 'GUARD_C02' }, 'TOKEN_FALSO_C02');
    _assert(resGuarda && resGuarda.sucesso === false, 'salvarFornecedor com token inválido deve falhar', mod, rel);

    var fornecedores = listarFornecedores(sessao.token);
    var criado = null;
    for (var i = 0; i < fornecedores.length; i++) {
      if (fornecedores[i].nome === nomeGuarda) { criado = fornecedores[i]; break; }
    }
    _assert(criado === null, 'salvarFornecedor com token inválido NÃO pode gravar registro', mod, rel);

    // Se uma regressão futura gravar, remove o resíduo com a sessão válida.
    if (criado) {
      try { excluirFornecedor(criado.id, sessao.token); } catch (eLimpa) { Logger.log('⚠️ Teardown guard: ' + eLimpa.message); }
    }
  } catch (e) {
    _assert(false, 'Erro inesperado no teste de autorização: ' + e.message, mod, rel);
  } finally {
    _limparSessaoTeste(sessao);
  }
}

// ####################################################################################
// ############ MÓDULO 3C: GUARD DE LEITURAS E MANUTENÇÃO (C04/C03) ###################
// ####################################################################################

/**
 * Regressão C04/C03: leituras e manutenções destrutivas não podem ser acionadas
 * por quem não tem sessão válida (nem por um visitante anônimo).
 */
function testarGuardLeituraEManutencao(rel) {
  var mod = 'GUARD_LEITURA_MANUTENCAO';

  // 1. Contrato estático das leituras
  if (typeof FUNCOES_LEITURA_COM_GUARD === 'undefined' || !Array.isArray(FUNCOES_LEITURA_COM_GUARD)) {
    _assert(false, 'FUNCOES_LEITURA_COM_GUARD deve existir no CONFIG', mod, rel);
  } else {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    FUNCOES_LEITURA_COM_GUARD.forEach(function (nome) {
      var fn = g ? g[nome] : null;
      if (typeof fn !== 'function') {
        _assert(false, 'Função de leitura ' + nome + ' não existe no projeto', mod, rel);
        return;
      }
      var src = '';
      try { src = Function.prototype.toString.call(fn); } catch (e) {}
      _assert(src.indexOf('exigirLeitura(') !== -1, nome + ' deve chamar exigirLeitura() antes de ler', mod, rel);
    });
  }

  // 2. Contrato estático das manutenções
  if (typeof FUNCOES_MANUTENCAO_COM_GUARD === 'undefined' || !Array.isArray(FUNCOES_MANUTENCAO_COM_GUARD)) {
    _assert(false, 'FUNCOES_MANUTENCAO_COM_GUARD deve existir no CONFIG', mod, rel);
  } else {
    var g2 = (typeof globalThis !== 'undefined') ? globalThis : this;
    FUNCOES_MANUTENCAO_COM_GUARD.forEach(function (nome) {
      var fn = g2 ? g2[nome] : null;
      if (typeof fn !== 'function') {
        _assert(false, 'Função de manutenção ' + nome + ' não existe no projeto', mod, rel);
        return;
      }
      var src = '';
      try { src = Function.prototype.toString.call(fn); } catch (e) {}
      var ok = (src.indexOf('exigirAdminManutencao(') !== -1) || (src.indexOf('exigirNivel(') !== -1) || (src.indexOf('_ehInvocacaoDeTrigger(') !== -1);
      _assert(ok, nome + ' deve exigir autorização antes de alterar a planilha', mod, rel);
    });
  }

  // 2B. ⚠️ SEGURANÇA DO PRÓPRIO TESTE (C44):
  // No editor, _editorDoProprietario() pode autorizar o dono por design. Se isso
  // acontecer, os testes runtime abaixo NÃO testam o guard do Web App e, pior,
  // recalcularAgregadosTodos() grava de verdade. Nunca chamar manutenção
  // destrutiva com token falso no editor. O contrato estático acima já cobre
  // a presença do guard; o caminho feliz/negado real é validado com token real
  // (validarC02C04v2) ou pela Web App.
  var contextoEditor = _editorDoProprietario();
  if (contextoEditor && contextoEditor.ok) {
    _assert(true, 'SKIP runtime do editor: bypass C03 do proprietário ativo; manutenções destrutivas NÃO executadas pelo teste', mod, rel);
    return;
  }

  // 3. Runtime fail-closed das leituras (token vazio e token falso)
  try {
    var u1 = listarUsuarios('');
    _assert(Array.isArray(u1) && u1.length === 0, 'listarUsuarios sem token deve devolver lista vazia', mod, rel);
  } catch (e) { _assert(false, 'listarUsuarios sem token lançou: ' + e.message, mod, rel); }
  try {
    var u2 = listarUsuarios('TOKEN_FALSO_INEXISTENTE_C04');
    _assert(Array.isArray(u2) && u2.length === 0, 'listarUsuarios com token falso deve devolver lista vazia', mod, rel);
  } catch (e) { _assert(false, 'listarUsuarios com token falso lançou: ' + e.message, mod, rel); }
  try {
    var l1 = listarLogs('TOKEN_FALSO_INEXISTENTE_C04');
    _assert(Array.isArray(l1) && l1.length === 0, 'listarLogs com token falso deve devolver lista vazia', mod, rel);
  } catch (e) { _assert(false, 'listarLogs com token falso lançou: ' + e.message, mod, rel); }
  try {
    var f1 = listarFornecedores('TOKEN_FALSO_INEXISTENTE_C04');
    _assert(Array.isArray(f1) && f1.length === 0, 'listarFornecedores com token falso deve devolver lista vazia', mod, rel);
  } catch (e) { _assert(false, 'listarFornecedores com token falso lançou: ' + e.message, mod, rel); }
  try {
    var r1 = listarRegistrosLicitados('TOKEN_FALSO_INEXISTENTE_C04');
    _assert(Array.isArray(r1) && r1.length === 0, 'listarRegistrosLicitados com token falso deve devolver lista vazia', mod, rel);
  } catch (e) { _assert(false, 'listarRegistrosLicitados com token falso lançou: ' + e.message, mod, rel); }
  try {
    var rec1 = listarRecebimentos('TOKEN_FALSO_INEXISTENTE_C04');
    _assert(Array.isArray(rec1) && rec1.length === 0, 'listarRecebimentos com token falso deve devolver lista vazia', mod, rel);
  } catch (e) { _assert(false, 'listarRecebimentos com token falso lançou: ' + e.message, mod, rel); }

  // 4. Runtime: a manutenção destrutiva precisa de autorização
  try {
    var m1 = recalcularAgregadosTodos('TOKEN_FALSO_INEXISTENTE_C03');
    _assert(m1 && m1.sucesso === false, 'recalcularAgregadosTodos sem autorização deve ser recusado', mod, rel);
  } catch (e) { _assert(false, 'recalcularAgregadosTodos sem autorização lançou: ' + e.message, mod, rel); }
  try {
    var m2 = reparoGeralBdProcessosV2(true, 'TOKEN_FALSO_INEXISTENTE_C03');
    _assert(typeof m2 === 'string' && m2.indexOf('❌') === 0, 'reparoGeralBdProcessosV2 sem autorização deve ser recusado', mod, rel);
  } catch (e) { _assert(false, 'reparoGeralBdProcessosV2 sem autorização lançou: ' + e.message, mod, rel); }
  try {
    var m3 = repararValoresNfZerados('TOKEN_FALSO_INEXISTENTE_C03');
    _assert(typeof m3 === 'string' && m3.indexOf('❌') === 0, 'repararValoresNfZerados sem autorização deve ser recusado', mod, rel);
  } catch (e) { _assert(false, 'repararValoresNfZerados sem autorização lançou: ' + e.message, mod, rel); }

  // 5. O hash da senha nunca pode ser devolvido por função de leitura
  try {
    var bu = buscarUsuario('qualquer@exemplo.invalid', 'TOKEN_FALSO_INEXISTENTE_C04');
    _assert(bu === null, 'buscarUsuario sem autorização deve devolver null', mod, rel);
  } catch (e) { _assert(false, 'buscarUsuario sem autorização lançou: ' + e.message, mod, rel); }
  try {
    var bu2 = buscarUsuario('qualquer@exemplo.invalid', null);
    _assert(bu2 === null || (typeof bu2 === 'object' && !bu2.senha), 'buscarUsuario nunca pode devolver o hash da senha', mod, rel);
  } catch (e) { _assert(false, 'buscarUsuario lançou: ' + e.message, mod, rel); }
}

// ####################################################################################
// ############ MÓDULO 3D: DIAGNÓSTICOS PÚBLICOS COM GUARD (C46) #######################
// ####################################################################################

/**
 * Regressão C46: os diagnósticos que leem a planilha não podem ser chamados por
 * visitante anônimo. O contrato é estático (exigirLeitura no source) porque o
 * editor executa como proprietário e o bypass é esperado; o caminho negado real
 * é coberto por exigirLeitura (C04) e pelo PDF autenticado.
 */
function testarDiagnosticosPublicos(rel) {
  var mod = 'DIAGNOSTICOS_C46';
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  if (typeof FUNCOES_DIAGNOSTICO_COM_GUARD === 'undefined' || !Array.isArray(FUNCOES_DIAGNOSTICO_COM_GUARD) || FUNCOES_DIAGNOSTICO_COM_GUARD.length !== 4) {
    _assert(false, 'FUNCOES_DIAGNOSTICO_COM_GUARD deve existir com os 4 diagnósticos (C46)', mod, rel);
  } else {
    _assert(true, 'FUNCOES_DIAGNOSTICO_COM_GUARD presente com 4 diagnósticos', mod, rel);
    FUNCOES_DIAGNOSTICO_COM_GUARD.forEach(function (nome) {
      var fn = g ? g[nome] : null;
      if (typeof fn !== 'function') {
        _assert(false, 'Diagnóstico ' + nome + ' não existe no projeto', mod, rel);
        return;
      }
      var src = '';
      try { src = Function.prototype.toString.call(fn); } catch (e) {}
      _assert(src.indexOf('exigirLeitura(') !== -1, nome + ' deve chamar exigirLeitura() antes de ler dados', mod, rel);
    });
  }

  _assert(typeof _diagnosticarCardsRecebimentoImpl === 'function', '_diagnosticarCardsRecebimentoImpl interna deve existir (C46)', mod, rel);

  var srcCards = '';
  try { srcCards = Function.prototype.toString.call(diagnosticarCardsRecebimento); } catch (e) {}
  _assert(srcCards.indexOf('_diagnosticarCardsRecebimentoImpl(') !== -1, 'diagnosticarCardsRecebimento deve delegar para a impl após o guard', mod, rel);

  var srcDtCards = '';
  try { srcDtCards = Function.prototype.toString.call(_dtCards); } catch (e) {}
  _assert(srcDtCards.indexOf('_diagnosticarCardsRecebimentoImpl(') !== -1, '_dtCards deve usar a impl interna (suite já autorizado)', mod, rel);
}

// ####################################################################################
// ############ MÓDULO 3E: PROTEÇÃO CONTRA FORÇA BRUTA NO LOGIN (C20) ################
// ####################################################################################

/**
 * Regressão C20: o login (normal e forçado) e a troca de senha não podem ser
 * usados como oráculo ilimitado de senha. O contador é por e-mail no cache;
 * após LOGIN_MAX_TENTATIVAS falhas, o e-mail fica bloqueado temporariamente.
 * O teste usa e-mails reservados e limpa o cache no finally.
 */
function testarProtecaoForcaBrutaLogin(rel) {
  var mod = 'LOGIN_FORCA_BRUTA_C20';
  var email = 'teste_c20_forca_bruta@sigas.invalid';
  var outro = 'teste_c20_outro@sigas.invalid';
  var emailSenha = 'teste_c20_senha@sigas.invalid';
  var emails = [email, outro, emailSenha];

  function limparTodos() {
    emails.forEach(function (e) {
      try { _limparTentativasLogin(e); } catch (erro) {}
    });
  }

  limparTodos();
  try {
    _assert(typeof LOGIN_MAX_TENTATIVAS === 'number' && LOGIN_MAX_TENTATIVAS >= 3 && LOGIN_MAX_TENTATIVAS <= 10,
      'LOGIN_MAX_TENTATIVAS deve ser um número entre 3 e 10 (C20)', mod, rel);
    _assert(LOGIN_CACHE_TTL_SEGUNDOS >= (LOGIN_JANELA_SEGUNDOS + LOGIN_BLOQUEIO_SEGUNDOS),
      'TTL do cache deve cobrir a janela + o bloqueio (C20)', mod, rel);

    _assertEqual(_loginBloqueado(email), 0, 'e-mail novo não pode começar bloqueado', mod, rel);
    _assertEqual(_chaveTentativasLogin(' Teste.C20@Sigas.Invalid '), _chaveTentativasLogin('teste.c20@sigas.invalid'),
      'chave do contador deve normalizar caixa e espaços', mod, rel);
    _assert(_chaveTentativasLogin(email).indexOf(email) === -1,
      'chave do contador não deve expor o e-mail em claro', mod, rel);

    for (var i = 0; i < LOGIN_MAX_TENTATIVAS; i++) _registrarFalhaLogin(email);
    _assert(_loginBloqueado(email) > 0, 'após o limite de falhas o e-mail deve ficar bloqueado', mod, rel);
    _assertEqual(_loginBloqueado(outro), 0, 'bloqueio de um e-mail não pode afetar outro', mod, rel);

    var rLogin = processarLogin(email, 'senha_errada_c20', 'TesteC20');
    _assert(rLogin && rLogin.sucesso === false && rLogin.bloqueado === true && Number(rLogin.segundosRestantes) > 0,
      'processarLogin deve recusar e-mail bloqueado antes de autenticar', mod, rel);

    var rForcado = processarLoginForcado(email, 'senha_errada_c20', 'TesteC20');
    _assert(rForcado && rForcado.sucesso === false && rForcado.bloqueado === true,
      'processarLoginForcado deve respeitar o mesmo bloqueio', mod, rel);

    for (var j = 0; j < LOGIN_MAX_TENTATIVAS; j++) _registrarFalhaLogin(emailSenha);
    var rSenha = alterarSenhaUsuario(emailSenha, 'senha_errada_c20', 'nova_senha_c20', null);
    _assert(rSenha && rSenha.sucesso === false && rSenha.bloqueado === true,
      'alterarSenhaUsuario deve respeitar o bloqueio antes de comparar a senha atual', mod, rel);

    _gravarTentativasLogin(email, { n: LOGIN_MAX_TENTATIVAS, bloqueadoAte: Date.now() - 1000, atualizadoEm: Date.now() - 1000 });
    _assertEqual(_loginBloqueado(email), 0, 'bloqueio expirado deve liberar o e-mail', mod, rel);
    _registrarFalhaLogin(email);
    _assertEqual(_loginBloqueado(email), 0, 'após o bloqueio expirar, uma nova falha não deve rebloquear imediatamente', mod, rel);

    _limparTentativasLogin(email);
    _assertEqual(_loginBloqueado(email), 0, '_limparTentativasLogin deve zerar o bloqueio', mod, rel);

    var srcLogin = '';
    try { srcLogin = Function.prototype.toString.call(processarLogin); } catch (e) {}
    _assert(srcLogin.indexOf('_loginBloqueado(') !== -1 &&
      srcLogin.indexOf('_loginBloqueado(') < srcLogin.indexOf('_autenticarUsuario(') &&
      srcLogin.indexOf('_registrarFalhaLogin(') !== -1 &&
      srcLogin.indexOf('_limparTentativasLogin(') !== -1,
      'processarLogin deve checar bloqueio antes de autenticar e registrar/limpar falhas (C20)', mod, rel);

    var srcForcado = '';
    try { srcForcado = Function.prototype.toString.call(processarLoginForcado); } catch (e) {}
    _assert(srcForcado.indexOf('_loginBloqueado(') !== -1 &&
      srcForcado.indexOf('_loginBloqueado(') < srcForcado.indexOf('_autenticarUsuario(') &&
      srcForcado.indexOf('_registrarFalhaLogin(') !== -1 &&
      srcForcado.indexOf('_limparTentativasLogin(') !== -1,
      'processarLoginForcado deve checar bloqueio antes de autenticar e registrar/limpar falhas (C20)', mod, rel);

    var srcSenha = '';
    try { srcSenha = Function.prototype.toString.call(alterarSenhaUsuario); } catch (e) {}
    _assert(srcSenha.indexOf('_loginBloqueado(') !== -1 &&
      srcSenha.indexOf('_loginBloqueado(') < srcSenha.indexOf('_autenticarUsuario(') &&
      srcSenha.indexOf('_registrarFalhaLogin(') !== -1 &&
      srcSenha.indexOf('_limparTentativasLogin(') !== -1,
      'alterarSenhaUsuario deve checar bloqueio antes de autenticar e registrar/limpar falhas (C20)', mod, rel);
  } finally {
    limparTodos();
  }
}

// ####################################################################################
// ############ MÓDULO 4: LEITURA E CONSULTAS DO BANCO (SOMENTE LEITURA) ###############
// ####################################################################################

function testarConsultasELeituras(rel) {
  var mod = 'CONSULTAS_E_LEITURAS';

  // 1. Constantes e URL do Web App
  var versao = obterConstanteGlobal();
  _assertNaoNulo(versao, 'obterConstanteGlobal deve retornar a versão do sistema', mod, rel);

  var urlApp = getScriptUrl();
  _assertNaoNulo(urlApp, 'getScriptUrl deve retornar a URL do serviço Web App', mod, rel);

  // ✅ C04: as leituras agora exigem sessão. Sem token válido => vazio (fail-closed).
  var sessao = _obterTokenTesteParaCrud();
  if (!sessao.token) {
    _assert(false, 'Não foi possível obter sessão para testar as leituras: ' + (sessao.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessao.token;
  try {
    // 2. Leitura de Fornecedores
    try {
      var forns = listarFornecedores(token);
      _assert(Array.isArray(forns), 'listarFornecedores deve retornar um Array', mod, rel);
      if (forns.length > 0) {
        _assertNaoNulo(forns[0].id, 'Primeiro fornecedor listado deve conter campo "id"', mod, rel);
        _assertNaoNulo(forns[0].nome, 'Primeiro fornecedor listado deve conter campo "nome"', mod, rel);
      }
    } catch (eForn) {
      _assert(false, 'listarFornecedores lançou exceção: ' + eForn.message, mod, rel);
    }

    // 3. Leitura de Registros Licitados (BDCAD-REC)
    try {
      var recs = listarRegistrosLicitados(token);
      _assert(Array.isArray(recs), 'listarRegistrosLicitados deve retornar um Array', mod, rel);
    } catch (eRec) {
      _assert(false, 'listarRegistrosLicitados lançou exceção: ' + eRec.message, mod, rel);
    }

    // 4. Leitura de Recebimentos (BDPROCESSOS)
    try {
      var recebimentos = listarRecebimentos(token);
      _assert(Array.isArray(recebimentos), 'listarRecebimentos deve retornar um Array', mod, rel);
    } catch (eProc) {
      _assert(false, 'listarRecebimentos lançou exceção: ' + eProc.message, mod, rel);
    }

    // 5. Leitura de Itens BR e Listas Suspensas
    try {
      var itensBR = listarItensBR(token);
      _assert(itensBR && itensBR.sucesso === true, 'listarItensBR deve retornar sucesso: true', mod, rel);
      _assert(Array.isArray(itensBR.dados), 'listarItensBR deve retornar dados como Array', mod, rel);

      var bdbrList = listarBDBRList(token);
      _assert(bdbrList && bdbrList.sucesso === true, 'listarBDBRList deve retornar sucesso: true', mod, rel);
      _assert(bdbrList.dados && Array.isArray(bdbrList.dados.CLASSIFICACAO), 'listarBDBRList deve conter array CLASSIFICACAO', mod, rel);
      _assert(bdbrList.dados && Array.isArray(bdbrList.dados.PROGRAMA), 'listarBDBRList deve conter array PROGRAMA', mod, rel);
      _assert(bdbrList.dados && Array.isArray(bdbrList.dados.PADRONIZACAO), 'listarBDBRList deve conter array PADRONIZACAO', mod, rel);
    } catch (eItens) {
      _assert(false, 'listarItensBR / listarBDBRList lançou exceção: ' + eItens.message, mod, rel);
    }

    // 6. Leitura e Opções de Logs
    try {
      var logs = listarLogs(token);
      _assert(Array.isArray(logs), 'listarLogs deve retornar um Array', mod, rel);

      var optLogs = getLogOptions(token);
      _assert(optLogs && Array.isArray(optLogs.usuarios), 'getLogOptions deve retornar lista de usuários', mod, rel);
      _assert(optLogs && Array.isArray(optLogs.acoes), 'getLogOptions deve retornar lista de ações', mod, rel);
    } catch (eLog) {
      _assert(false, 'listarLogs / getLogOptions lançou exceção: ' + eLog.message, mod, rel);
    }

    // 7. Simulação de Roteamento doGet(e) — C21 (gate de sessão) e C18 (foto fora)
    try {
      var outLogin = doGet({ parameter: { page: 'login' } });
      _assert(outLogin != null, 'doGet(?page=login) deve retornar objeto de saída HTML', mod, rel);

      // ✅ C21: página interna SEM ?t= deve ser recusada (o gate serve o login).
      var outSemTok = doGet({ parameter: { page: 'licitados' } });
      _assert(outSemTok != null, 'doGet(?page=licitados sem t) deve retornar saída HTML (o gate devolve o login)', mod, rel);
      var srcDoGet = String(doGet.toString());
      _assert(srcDoGet.indexOf('_tokenRotaValido') !== -1, 'doGet deve conter o gate _tokenRotaValido (C21)', mod, rel);
      _assert(srcDoGet.indexOf('_paginaLoginPadrao') !== -1, 'doGet deve ter página de login para rotas recusadas (C21)', mod, rel);

      // ✅ C21: validação de token é fail-closed.
      _assertEqual(_tokenRotaValido(''), false, '_tokenRotaValido(\"\") deve ser false (fail-closed)', mod, rel);
      _assertEqual(_tokenRotaValido('TOKEN_INEXISTENTE_C21'), false, '_tokenRotaValido(token inexistente) deve ser false', mod, rel);
      _assertEqual(_tokenRotaValido(null), false, '_tokenRotaValido(null) deve ser false', mod, rel);
      if (sessao && sessao.token) {
        _assertEqual(_tokenRotaValido(sessao.token), true, '_tokenRotaValido(token de sessão ativa real) deve ser true', mod, rel);
        var outComTok = doGet({ parameter: { page: 'licitados', t: sessao.token } });
        _assert(outComTok != null, 'doGet(?page=licitados&t=token válido) deve servir a página', mod, rel);
      }

      // ✅ C18: a rota proxy de foto foi descontinuada (exibição via Data URL).
      _assert(srcDoGet.indexOf("page === 'foto'") === -1, 'doGet NÃO deve servir mais a rota proxy de foto (?page=foto removida no C18)', mod, rel);
      _assert(srcDoGet.indexOf('_fotoBlobVazio') === -1, 'doGet não deve referenciar o fallback _fotoBlobVazio (removido no C18)', mod, rel);
    } catch (eDoGet) {
      _assert(false, 'doGet lançou exceção em teste de roteamento: ' + eDoGet.message, mod, rel);
    }
  } finally {
    _limparSessaoTeste(sessao);
  }
}

// ####################################################################################
// ############ MÓDULO 5: TESTE FUNCIONAL DE CRUD COM AUTO-LIMPEZA (TEARDOWN) #########
// ####################################################################################

/**
 * Helper interno para obter um token VÁLIDO (ADMIN/COLAB) para os testes de CRUD.
 * 1. Reutiliza uma sessão ATIVA existente cujo usuário ainda tenha COLAB/ADMIN.
 * 2. Se não houver, cria uma sessão temporária para o primeiro ADMIN/COLAB do LOGIN.
 * 3. O teardown (_limparSessaoTeste) remove somente a sessão criada pela suíte.
 */
function _obterTokenTesteParaCrud() {
  // P0/R14: a suíte é pública no Web App; sem esta guarda um visitante poderia
  // chamar validarCRUD... e criar uma sessão ADMIN/COLAB para escrever dados.
  var acesso = _podeRodarTestes();
  if (!acesso || !acesso.ok) {
    return { token: '', criadoParaTeste: false, erro: 'Testes de CRUD restritos ao proprietário/ADMIN. No editor, rode _configurarEmailProprietario() uma vez.' };
  }
  try {
    var shSess = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
    var shLogin = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
    if (!shSess || !shLogin) return { token: '', criadoParaTeste: false, erro: 'Abas SESSOES/LOGIN ausentes.' };

    // 1. Sessão ativa que ainda passa pelo guard (token + usuário + permissão).
    var dSess = shSess.getDataRange().getValues();
    for (var i = 1; i < dSess.length; i++) {
      if (String(dSess[i][COL_SESSAO_STATUS] || '').trim().toUpperCase() !== STATUS_SESSAO_ATIVA) continue;
      var tok = String(dSess[i][COL_SESSAO_TOKEN] || '');
      if (!tok) continue;
      var guard = exigirSessao(tok, PERMISSAO_COLAB);
      if (guard && guard.ok) {
        return { token: tok, criadoParaTeste: false, email: guard.email, permissao: guard.permissao };
      }
    }

    // 2. Nenhuma sessão ativa utilizável: cria uma para o primeiro ADMIN/COLAB.
    var dLogin = shLogin.getDataRange().getValues();
    var escolhido = null;
    for (var k = 1; k < dLogin.length; k++) {
      var em = String(dLogin[k][COL_LOGIN_EMAIL] || '').trim().toLowerCase();
      var pe = String(dLogin[k][COL_LOGIN_PERMISSAO] || '').trim().toUpperCase();
      if (em && (pe === PERMISSAO_ADMIN || pe === PERMISSAO_COLAB)) {
        escolhido = { email: em, permissao: pe };
        break;
      }
    }
    if (!escolhido) return { token: '', criadoParaTeste: false, erro: 'Nenhum usuário ADMIN/COLAB cadastrado no LOGIN.' };

    var tokenTeste = gerarTokenSessao(escolhido.email);
    var idSessao = _registrarSessao(escolhido.email, tokenTeste, 'Teste Automatizado');
    var guardCriado = exigirSessao(tokenTeste, PERMISSAO_COLAB);
    if (!guardCriado || !guardCriado.ok) {
      try {
        var shLimpa = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
        var dLimpa = shLimpa.getDataRange().getValues();
        for (var l = dLimpa.length - 1; l >= 1; l--) {
          if (String(dLimpa[l][COL_SESSAO_TOKEN] || '') === tokenTeste) { shLimpa.deleteRow(l + 1); break; }
        }
      } catch (eLimpa) { }
      return { token: '', criadoParaTeste: false, erro: 'Sessão temporária criada, mas o guard não a reconheceu.' };
    }
    return { token: tokenTeste, criadoParaTeste: true, email: guardCriado.email, permissao: guardCriado.permissao, idSessao: idSessao };
  } catch (e) {
    return { token: '', criadoParaTeste: false, erro: e.message };
  }
}

/**
 * Remove a sessão temporária criada por _obterTokenTesteParaCrud.
 * Sessões pré-existentes reutilizadas NÃO são removidas.
 */
function _limparSessaoTeste(sessao) {
  if (!sessao || !sessao.criadoParaTeste || !sessao.token) return;
  try {
    var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
    if (!sh) return;
    var d = sh.getDataRange().getValues();
    for (var i = d.length - 1; i >= 1; i--) {
      if (String(d[i][COL_SESSAO_TOKEN] || '') === String(sessao.token)) {
        sh.deleteRow(i + 1);
        Logger.log('🧹 Teardown: sessão temporária ' + (sessao.idSessao || '') + ' removida.');
        return;
      }
    }
  } catch (e) {
    Logger.log('⚠️ Falha ao remover sessão temporária: ' + e.message);
  }
}

/**
 * Teste funcional completo do Módulo de Fornecedores:
 * 1. Tenta salvar sem nome (deve falhar).
 * 2. Salva fornecedor de teste com prefixo seguro.
 * 3. Confere se o registro existe na listagem e na busca por ID.
 * 4. Executa a limpeza imediata (exclui o registro) no bloco `finally`.
 */
function testarCicloFornecedor(rel) {
  var mod = 'CRUD_FORNECEDORES';
  Logger.log('▶ Iniciando teste de ciclo: Fornecedores...');

  var sessaoTeste = _obterTokenTesteParaCrud();
  var token = sessaoTeste.token;
  var idCriado = null;

  if (!token) {
    _assert(false, 'Não foi possível obter sessão ADMIN/COLAB para o CRUD: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }

  try {
    // 1. Cenário Negativo: Validação de campo obrigatório (Nome)
    var resSemNome = salvarFornecedor({ nome: '', referencia: 'REF_TESTE' }, token);
    _assert(resSemNome && resSemNome.sucesso === false, 'salvarFornecedor deve rejeitar cadastro sem Nome', mod, rel);

    // 2. Cenário Positivo: Criação de novo fornecedor com identificador de teste
    var dadosNovo = {
      id: '',
      nome: '[TESTE_AUTO] Fornecedor Provisório de Teste',
      referencia: 'REF_AUTO_TEST_' + new Date().getTime(),
      email: 'teste_auto@sigas.local',
      emailAlt: '',
      contato: 'Robô de Testes',
      fone1: '(00) 0000-0000',
      contato2: '',
      fone2: '',
      site: 'https://sigas.teste.local',
      obs: 'Registro temporário gerado pela suíte testeSistema.js'
    };

    var resCriacao = salvarFornecedor(dadosNovo, token);
    _assert(resCriacao && resCriacao.sucesso === true, 'salvarFornecedor deve salvar novo fornecedor com sucesso', mod, rel);

    // 3. Localizar o fornecedor criado
    var todos = listarFornecedores(token);
    var encontrado = null;
    for (var i = 0; i < todos.length; i++) {
      if (todos[i].nome === dadosNovo.nome) {
        encontrado = todos[i];
        break;
      }
    }

    _assert(encontrado != null, 'Fornecedor recém-criado deve ser encontrado na listagem', mod, rel);

    if (encontrado) {
      idCriado = encontrado.id;
      _assertNaoNulo(idCriado, 'Fornecedor criado deve receber um ID numérico gerado automaticamente', mod, rel);

      // 4. Buscar por ID
      var porId = buscarFornecedorPorId(idCriado, token);
      _assert(porId != null && porId.nome === dadosNovo.nome, 'buscarFornecedorPorId deve retornar o registro correto', mod, rel);
    }

  } catch (err) {
    _assert(false, 'Erro inesperado no ciclo de Fornecedores: ' + err.message, mod, rel);
  } finally {
    // 5. TEARDOWN OBRIGATÓRIO: Garante a remoção do registro para não sujar a planilha
    if (idCriado) {
      try {
        var resExclusao = excluirFornecedor(idCriado, token);
        Logger.log('🧹 Teardown: Fornecedor temporário ID ' + idCriado + ' removido (' + (resExclusao.sucesso ? 'OK' : 'Falha') + ').');
      } catch (eLimpeza) {
        Logger.log('⚠️ Falha ao remover fornecedor de teste ID ' + idCriado + ': ' + eLimpeza.message);
      }
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * Teste funcional completo do Módulo de Itens de Saúde (BDBR):
 * 1. Validação de campo obrigatório (ITEM).
 * 2. Cadastro de item temporário.
 * 3. Validação de leitura por ID.
 * 4. Teardown imediato (exclusão).
 */
function testarCicloItensBR(rel) {
  var mod = 'CRUD_ITENS_BDBR';
  Logger.log('▶ Iniciando teste de ciclo: Itens BDBR...');

  var sessaoTeste = _obterTokenTesteParaCrud();
  var token = sessaoTeste.token;
  var idCriado = null;

  if (!token) {
    _assert(false, 'Não foi possível obter sessão ADMIN/COLAB para o CRUD: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }

  try {
    // 1. Cenário Negativo: Salvar sem ITEM
    var resSemItem = salvarItemBR('', 'BR_TESTE', '', 'Apresentacao', 'MEDICAMENTOS', 'FARMACIA', 'PADRONIZADO', '', token);
    _assert(resSemItem && resSemItem.sucesso === false, 'salvarItemBR deve rejeitar cadastro sem o campo ITEM', mod, rel);

    // 2. Cenário Positivo: Cadastro de item de teste
    var codBRTeste = 'BR_TEST_' + new Date().getTime();
    var nomeItemTeste = '[TESTE_AUTO] Insumo Provisório de Teste';
    var resCriacao = salvarItemBR('', codBRTeste, nomeItemTeste, 'Frasco 100ml', 'CLASSIFICAÇÃO_TESTE', 'PROGRAMA_TESTE', 'SIM', '', token);
    
    _assert(resCriacao && resCriacao.sucesso === true, 'salvarItemBR deve cadastrar item com sucesso', mod, rel);

    if (resCriacao && resCriacao.id) {
      idCriado = resCriacao.id;

      // 3. Buscar item criado por ID
      var resBusca = buscarItemBRPorId(idCriado, token);
      _assert(resBusca && resBusca.sucesso === true, 'buscarItemBRPorId deve encontrar o item cadastrado', mod, rel);
      if (resBusca && resBusca.dados) {
        _assertEqual(resBusca.dados.item, nomeItemTeste, 'buscarItemBRPorId deve trazer o nome exato cadastrado', mod, rel);
      }
    }

  } catch (err) {
    _assert(false, 'Erro inesperado no ciclo de Itens BDBR: ' + err.message, mod, rel);
  } finally {
    // 4. TEARDOWN OBRIGATÓRIO: Limpeza física
    if (idCriado) {
      try {
        var resExc = excluirItemBR(idCriado, token);
        Logger.log('🧹 Teardown: Item BDBR temporário ID ' + idCriado + ' removido (' + (resExc.sucesso ? 'OK' : 'Falha') + ').');
      } catch (eLimpeza) {
        Logger.log('⚠️ Falha ao remover Item BDBR de teste ID ' + idCriado + ': ' + eLimpeza.message);
      }
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * Teste funcional completo das Listas Suspensas (BDBRList):
 * 1. Validação de campos obrigatórios.
 * 2. Cadastro de item na lista suspensa.
 * 3. Validação de bloqueio contra itens duplicados dentro do mesmo tipo.
 * 4. Teardown imediato (exclusão).
 */
function testarCicloBDBRList(rel) {
  var mod = 'CRUD_BDBRLIST';
  Logger.log('▶ Iniciando teste de ciclo: Listas Suspensas BDBRList...');

  var sessaoTeste = _obterTokenTesteParaCrud();
  var token = sessaoTeste.token;
  var idCriado = null;

  if (!token) {
    _assert(false, 'Não foi possível obter sessão ADMIN/COLAB para o CRUD: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }

  try {
    // 1. Cenário Negativo: Salvar com tipo ou item vazio
    var resVazio = salvarItemBDBRList('', '', '', token);
    _assert(resVazio && resVazio.sucesso === false, 'salvarItemBDBRList deve rejeitar campos vazios', mod, rel);

    // 2. Cenário Positivo: Cadastro de item de teste
    var tipoTeste = 'CLASSIFICAÇÃO';
    var itemTeste = '[TESTE_AUTO_VALOR_' + new Date().getTime() + ']';
    var resCriacao = salvarItemBDBRList('', tipoTeste, itemTeste, token);

    _assert(resCriacao && resCriacao.sucesso === true, 'salvarItemBDBRList deve cadastrar novo item na lista', mod, rel);

    if (resCriacao && resCriacao.id) {
      idCriado = resCriacao.id;

      // 3. Cenário de Validação: Tentativa de duplicar o mesmo item no mesmo tipo (deve ser rejeitado)
      var resDuplicata = salvarItemBDBRList('', tipoTeste, itemTeste, token);
      _assert(resDuplicata && resDuplicata.sucesso === false, 'salvarItemBDBRList deve proibir duplicatas no mesmo tipo de lista', mod, rel);
    }

  } catch (err) {
    _assert(false, 'Erro inesperado no ciclo de BDBRList: ' + err.message, mod, rel);
  } finally {
    // 4. TEARDOWN OBRIGATÓRIO: Limpeza física
    if (idCriado) {
      try {
        var resExc = excluirItemBDBRList(idCriado, token);
        Logger.log('🧹 Teardown: Item BDBRList temporário ID ' + idCriado + ' removido (' + (resExc.sucesso ? 'OK' : 'Falha') + ').');
      } catch (eLimpeza) {
        Logger.log('⚠️ Falha ao remover Item BDBRList de teste ID ' + idCriado + ': ' + eLimpeza.message);
      }
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

// ####################################################################################
// ############ EXECUTOR PRINCIPAL (MASTER RUNNER) ####################################
// ####################################################################################

/**
 * EXECUTA TODOS OS TESTES DO SISTEMA.
 * Ponto de entrada principal para teste e validação completa.
 * @returns {Object} Relatório com totais de aprovados, falhas e lista de asserções.
 */
var _MODO_PLANILHA_TEMPORARIA = false;
var _PLANILHA_TESTE_ORIGINAL_ID = '';
/**
 * C48 - Executa a suite destrutiva contra uma copia temporaria da planilha.
 * O ID original e restaurado no finally e a copia vai para a lixeira.
 */
function _executarComPlanilhaTemporaria(fn) {
  var original = SPREADSHEET_ID;
  var copia = null;
  try {
    var nome = 'SIGAS_TESTE_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd_HHmmss');
    copia = DriveApp.getFileById(original).makeCopy(nome);
    _PLANILHA_TESTE_ORIGINAL_ID = original;
    _MODO_PLANILHA_TEMPORARIA = true;
    SPREADSHEET_ID = copia.getId();
    return fn();
  } catch (e) {
    var rel = _novoRelatorioTeste();
    _assert(false, 'C48: falha ao criar/executar a copia temporaria: ' + e.message +
      (e.stack ? ' | ' + String(e.stack).split('\n').slice(0, 3).join(' <- ') : ''), 'ISOLAMENTO_C48', rel);
    _imprimirRelatorioTestes(rel);
    return rel;
  } finally {
    _MODO_PLANILHA_TEMPORARIA = false;
    SPREADSHEET_ID = original;
    if (copia) {
      try { copia.setTrashed(true); } catch (e2) { Logger.log('C48: falha ao enviar copia para a lixeira: ' + e2.message); }
    }
  }
}
function testarSistemaCompleto() {
  return _executarComPlanilhaTemporaria(function () {
    return _testarSistemaCompletoNaPlanilha();
  });
}
function _testarSistemaCompletoNaPlanilha() {
  var relatorio = _novoRelatorioTeste();

  Logger.log('');
  Logger.log('🚀 INICIANDO SUÍTE COMPLETA DE TESTES DO SIGAS...');
  Logger.log('Data/Hora de início: ' + Utilities.formatDate(relatorio.inicio, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss'));
  Logger.log('');

  // 1. Módulos Puros e Parsers (Em memória)
  testarParsersEFormatadores(relatorio);
  testarRegraSaldoCancelado(relatorio);
  testarFiltroDataC07(relatorio);
  testarLogsC08(relatorio);
  testarTokenSessaoC10(relatorio);
  testarConcorrenciaC12(relatorio);
  testarSessoesC13(relatorio);
  testarFallbackDomC15(relatorio);
  testarXssC16(relatorio);
  testarInfraAbasC40(relatorio);
  testarFuncoesOrfasC37(relatorio);
  testarIsolamentoC48(relatorio);

  // 2. Autenticação e Sessão
  testarAutenticacaoESessoes(relatorio);
  testarAutorizacaoServidor(relatorio);
  testarGuardLeituraEManutencao(relatorio);
  testarDiagnosticosPublicos(relatorio);
  testarProtecaoForcaBrutaLogin(relatorio);

  // 3. Consultas e Leituras de Banco
  testarConsultasELeituras(relatorio);

  // 3.1 Configuração de planilha (C11)
  testarConfiguracaoPlanilhaC11(relatorio);

  // 4. Testes Funcionais de CRUD (com Teardown)
  testarCicloFornecedor(relatorio);
  testarCicloItensBR(relatorio);
  testarCicloBDBRList(relatorio);

  // Impressão e Retorno
  _imprimirRelatorioTestes(relatorio);
  return relatorio;
}

/**
 * ✅ C11 (R14) — O ID da planilha não pode depender de planilha ativa.
 * Cobre a regressão do load global (`getActiveSpreadsheet()` fora do editor) e
 * a integridade do fallback: o ID resolvido precisa abrir a planilha e conter LOGIN.
 */
function testarConfiguracaoPlanilhaC11(rel) {
  var mod = 'CONFIG_C11';
  _assert(typeof _resolverSpreadsheetId === 'function', '_resolverSpreadsheetId() deve existir (C11)', mod, rel);
  var id = '';
  try { id = _resolverSpreadsheetId(); } catch (e) { }
  _assert(typeof id === 'string' && /^[a-zA-Z0-9_-]{20,}$/.test(id), 'SPREADSHEET_ID deve resolver um ID válido sem planilha ativa (C11)', mod, rel);
  if (_MODO_PLANILHA_TEMPORARIA) {
    _assert(id === _PLANILHA_TESTE_ORIGINAL_ID, 'SPREADSHEET_ID temporario deve derivar do ID original da planilha (C11/C48)', mod, rel);
  } else {
    _assert(id === SPREADSHEET_ID, 'SPREADSHEET_ID deve vir do resolvedor unico (C11)', mod, rel);
  }
  var abriu = false;
  try { abriu = !!SpreadsheetApp.openById(id).getSheetByName(ABA_LOGIN); } catch (e2) { }
  _assert(abriu, 'a planilha resolvida deve abrir e conter a aba LOGIN (C11)', mod, rel);
}

// ####################################################################################
// ############ PONTOS DE ENTRADA PERMANENTES DE VALIDAÇÃO (antes snippets) ##########
// ####################################################################################

/**
 * Validação rápida: parsers, saldo, autenticação, autorização C02 e guards C03/C04.
 * Antes era um snippet temporário do editor; agora vive no projeto e sobrevive ao clasp push.
 */
function validarTudoRapido() {
  var rel = _novoRelatorioTeste();
  Logger.log('🧪 validarTudoRapido v1.8 (P0) — início');
  var n0 = rel.total; testarParsersEFormatadores(rel); Logger.log('⏱️ PARSERS: ' + (rel.total - n0));
  n0 = rel.total; testarRegraSaldoCancelado(rel); Logger.log('⏱️ SALDO_CANCELADO: ' + (rel.total - n0));
  testarRegressoesLoteA(rel);
  n0 = rel.total; testarAutenticacaoESessoes(rel); Logger.log('⏱️ AUTENTICACAO: ' + (rel.total - n0));
  n0 = rel.total; testarAutorizacaoServidor(rel); Logger.log('⏱️ AUTORIZACAO_C02: ' + (rel.total - n0));
  n0 = rel.total; testarGuardLeituraEManutencao(rel); Logger.log('⏱️ GUARDS_C03_C04: ' + (rel.total - n0));
  n0 = rel.total; testarDiagnosticosPublicos(rel); Logger.log('⏱️ DIAGNOSTICOS_C46: ' + (rel.total - n0));
  n0 = rel.total; testarProtecaoForcaBrutaLogin(rel); Logger.log('⏱️ LOGIN_C20: ' + (rel.total - n0));
  n0 = rel.total; testarConfiguracaoPlanilhaC11(rel); Logger.log('⏱️ CONFIG_C11: ' + (rel.total - n0));
  _imprimirRelatorioTestes(rel);
  Logger.log('⏱️ TOTAL RÁPIDO: ' + rel.aprovados + ' OK / ' + rel.falhas + ' falha(s) de ' + rel.total);
  return rel;
}

/** Módulo isolado de autorização C02/P0, com a contagem detalhada. */
function validarAutorizacaoC02() {
  var rel = _novoRelatorioTeste();
  Logger.log('🧪 validarAutorizacaoC02 v1.6 (P0) — módulo isolado');
  testarAutorizacaoServidor(rel);
  _imprimirRelatorioTestes(rel);
  Logger.log('⏱️ AUTORIZACAO_C02: ' + rel.aprovados + ' OK / ' + rel.falhas + ' falha(s) de ' + rel.total);
  return rel;
}

/** C46: caminho feliz dos diagnósticos no editor (owner) + execução do diag_guard. */
function validarDiagnosticosC46() {
  var rel = _novoRelatorioTeste();
  var mod = 'DIAGNOSTICOS_C46';
  Logger.log('🧪 validarDiagnosticosC46 v1.6 (P0) — módulo isolado');
  var out = diagnosticarSistema('diag_guard');
  _assert(typeof out === 'string' && out.indexOf('SIGAS DIAGNOSTIC SUITE v4.') !== -1,
    'diagnosticarSistema deve responder no editor (C46)', mod, rel);
  _assert(typeof out === 'string' && out.indexOf('⛔') === -1,
    'diagnosticarSistema NÃO pode ser negado para o proprietário (C46)', mod, rel);
  _assert(typeof out === 'string' && out.indexOf('diag_guard') !== -1,
    'suite de diagnóstico deve executar diag_guard (C46)', mod, rel);
  _imprimirRelatorioTestes(rel);
  Logger.log('⏱️ DIAGNOSTICOS_C46: ' + rel.aprovados + ' OK / ' + rel.falhas + ' falha(s) de ' + rel.total);
  return rel;
}

/** C20: contador de força bruta e bloqueio temporário (16 asserções). */
function validarLoginC20() {
  var rel = _novoRelatorioTeste();
  Logger.log('🧪 validarLoginC20 v1.6 (P0) — módulo isolado');
  testarProtecaoForcaBrutaLogin(rel);
  _imprimirRelatorioTestes(rel);
  Logger.log('⏱️ LOGIN_FORCA_BRUTA_C20: ' + rel.aprovados + ' OK / ' + rel.falhas + ' falha(s) de ' + rel.total);
  return rel;
}

/** Validação das consultas e leituras (18 asserções). */
function validarConsultas() {
  var rel = _novoRelatorioTeste();
  testarConsultasELeituras(rel);
  _imprimirRelatorioTestes(rel);
  return rel;
}

/** CRUD de Fornecedores com teardown (5 asserções). */
function validarCRUDFornecedor() {
  return _executarComPlanilhaTemporaria(function () {
    var rel = _novoRelatorioTeste();
    testarCicloFornecedor(rel);
    _imprimirRelatorioTestes(rel);
    return rel;
  });
}

/** CRUD de Itens BDBR com teardown (4 asserções). */
function validarCRUDItensBR() {
  return _executarComPlanilhaTemporaria(function () {
    var rel = _novoRelatorioTeste();
    testarCicloItensBR(rel);
    _imprimirRelatorioTestes(rel);
    return rel;
  });
}

/** CRUD de BDBRList com teardown (3 asserções). */
function validarCRUDBDBRList() {
  return _executarComPlanilhaTemporaria(function () {
    var rel = _novoRelatorioTeste();
    testarCicloBDBRList(rel);
    _imprimirRelatorioTestes(rel);
    return rel;
  });
}

//===TESTESISTEMA.GS - FINAL ===================================================================//
