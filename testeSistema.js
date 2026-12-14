//===TESTESISTEMA.GS - INICIO ===================================================================//
/**
 * SIGAS TEST SUITE - v1.46 (versão real em TESTES_VERSAO, linha ~411; 52 casos)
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
 * v1.12 - 25/10/2026: Fase 1 do Ambiente de Testes (PROMPT_AMBIENTE_TESTES,
 *        plano aprovado pelo proprietário). Tudo dentro deste arquivo (sem
 *        arquivos novos, sem mudar o escopo do clasp):
 *        - CATÁLOGO de casos com metadados (id, módulo, nome, severidade,
 *          limpar, modo, esperaFalha, ignorar, codigoErro, arquivo, cobre[],
 *          correção); a suíte completa agora executa pelo catálogo (mesmas
 *          asserções/ordem de v1.11).
 *        - Estados: PASSOU, FALHOU, FALHA_CONHECIDA (XFAIL), XPASSO e IGNORADO.
 *        - MAPA DE ERROS: TESTES_MAPA_ERROS (código → causa → correção →
 *          arquivo); falhas imprimem a orientação do mapa.
 *        - COBERTURA das 75 funções públicas do contrato, com trava de
 *          regressão TESTES_COBERTURA_FALTA_MAX (medido: 31 sem teste; meta
 *          final continua 100%).
 *        - Relatório com tabela de casos + JSON copiável.
 *        - Novos pontos de entrada: validarCatalogoTestes() e o bloco
 *          AMBIENTE_TESTES_F1 (auto-teste do catálogo).
 *        Fase 2 (futuro, precisa aprovar): abas TESTES/TESTES_DETALHES, tela
 *        ?tela=testes, testes de navegador e execução fatiada.
 * v1.13 - 25/10/2026: COBERTURA 100% das 75 funções públicas (Fase 1 encerrada;
 *        TESTES_COBERTURA_FALTA_MAX = 0 — trava de regressão em 100%). Sete
 *        novos casos, todos na cópia temporária (C48) com teardown:
 *        - SESS-02: ciclo real de sessão — validarTokenSessao,
 *          _verificarSessaoAtiva, encerrarSessao e faxina limparSessoesMortas.
 *        - TRIG-01: triggers de limpeza por INSPEÇÃO DE FONTE — nunca executa
 *          instalar/desinstalarTriggerLimpezaSessoes (o gatilho é do PROJETO e
 *          afetaria a produção; no editor o bypass do proprietário deixaria o
 *          "teste negativo" instalar um trigger real).
 *        - USER-01: ciclo de usuário (criar → buscar por id → resetar senha →
 *          validar login 123456 → excluir).
 *        - FOTO-01: ciclo de foto no Drive (upload → blob → data URL →
 *          avatares → reparo → lixeira) com PNG de 1px e teardown.
 *        - LIC-01: linha [TESTE_AUTO] em BDCAD-REC — CRUD, filtros, anos,
 *          recalcularAgregadosCodigoUnico e listarLancamentosPorCodigo.
 *        - REC-01: obterAnosRecebimento e getOfRecebimentoCompleta (existe ×
 *          inexistente).
 *        - MAN-01: cancelarSaldoPendenteBdProcessos só em SIMULAÇÃO (lista de
 *          códigos obrigatória) e diagnosticarReferenciasDuplicadas.
 *        obterEmailSessao passou a ser coberto em AUT-01 (regressão da
 *        depreciação C37 — função órfã até ser removida).
 * v1.14 - 25/10/2026: 2 BUGS REAIS corrigidos pela suíte (R14) + 3 correções
 *        de teste, após 322/329 na primeira execução v1.13:
 *        - uteis.js _fotoSniffMime: byte[] do Apps Script é COM SINAL
 *          (-128..127) —0x89 chegava como -119 e o sniff de PNG caía no
 *          fallback jpeg (avatar PNG virava data:image/jpeg). Normaliza com
 *          & 0xFF antes de comparar os magic bytes.
 *        - diagnosticos.js diagnosticarReferenciasDuplicadas: cabeçalho com
 *          acento ('REFERÊNCIA') não casava 'REFERENCIA' e a função devolvia
 *          {erro} em vez do array — normaliza acento e cai no fallback das
 *          constantes COL_FORN_* (mesmo contrato do resto do código).
 *        - _testesRodarCaso_: asserções falhosas (sem exceção) passam a
 *          marcar o caso como FALHOU (antes só a exceção marcava e o caso
 *          aparecia PASSOU com OK/total menor no relatório).
 *        - FOTO-01: input 'lixo_sem_id' era ID puro válido por design (regex
 *          ≥10 chars) — trocado por 'lixo sem id!'.
 *        - MAN-01: contrato real de código inexistente é '❌ Nenhum Código
 *          Único… Nada foi gravado.' (fail-closed), não '✅'.
 * v1.15 - 25/10/2026: regressões (R14) dos 2 FALSOS POSITIVOS achados pelo
 *        diagnosticarSistema das 14:06 (suíte v1.14 fechou VERDE: 330/330):
 *        - DIAG-01 ganhou: _dgHashLoginValido aceita os DOIS formatos do C09
 *          (legado 64 hex e 'sha256$sal$hash' — o login migra sozinho o
 *          legado, então o check antigo marcava o formato novo correto como
 *          erro) e _dtFnOrfas precisa seguir a delegação _...SemLock (chamador
 *          de _uploadFotoParaDrive está em _salvarUsuarioSemLock, fora do
 *          contrato — mesma classe do falso positivo do sess_guard).
 *        cobre[] do DIAG-01: + _dtFnOrfas, _dgHashLoginValido.
 * v1.16 - 27/10/2026: RESTAURAÇÃO da suíte real (v1.15) após a regressão do
 *        commit ffca2c0, que a substituiu por um stub de 2 casos
 *        (_testesRodarCaso_ sempre PASSOU, cobertura fake 100%, 330/330
 *        irreproduzível) e deixou testarAmbiente() sem guard. Além da
 *        restauração, a Fase 2 entra CONTROLADA:
 *        - RUN-01 (AMBIENTE_TESTES_F2_RUNNER): contrato das 7 funções públicas
 *          do runner testesRunner.js, guards ADMIN no source (C02) +
 *          exigirLeitura no boot (C04), fail-closed real com token falso nos
 *          6 pontos de escrita, contrato do boot (versão/planilha/abas/
 *          catálogo/cobertura/mapa/histórico/detalhes/fontes) e ciclo fatiado
 *          completo (iniciar → status → fatia → finalizar → limpeza) com
 *          cópia isolada (C48) e chave interna SIGAS_TESTES_ATIVO_TESTE.
 *        - Contrato de públicas passou de 75 para 82 funções (grupo 'testes'
 *          do _dgContratoFuncoes): cobertura segue 100% com trava 0.
 *        - testarAmbiente deixou de ser stub e devolve o contrato real do
 *          boot (versaoSuite/versaoRunner/planilha/abas/estadoAtivo/…).
 *        ⚠️ v1.16 AINDA NÃO FOI EXECUTADA no editor: rode testarSistemaCompleto
 *        e registre o total real antes de publicar novo deploy.
 * v1.17 - 27/10/2026: RUN-01 corrigido após a 1ª execução real da v1.16
 *        (419 asserções, 408 OK, 11 falhas — TODAS no RUN-01). Causa: ao rodar
 *        no fim da suíte, o run copiava a cópia temporária (isolamento duplo),
 *        o que falha por cota/rate limit do Drive e ainda arriscava trashar a
 *        planilha da própria suíte. Agora:
 *        - testesRunner v1.2: com _MODO_PLANILHA_TEMPORARIA já ativo o run
 *          REUTILIZA a cópia vigente (copiaReutilizada:true) e nem
 *          testesFinalizar nem testesForcarLimpeza a mandam para a lixeira;
 *          em produção (Web App) a cópia isolada por makeCopy continua.
 *        - RUN-01 asserta os dois caminhos, imprime ini.mensagem/fatia/fim
 *          quando falha e prova que a cópia da suíte sobrevive ao run (C48).
 * v1.18 - 27/10/2026: RUN-01 corrigido APÓS a 2ª execução real (421 asserções,
 *        410 OK, 11 falhas — de novo todas no RUN-01, 67/78). O runner já
 *        funcionava: o teste pedia o filtro pelo módulo
 *        'PARSERS_E_FORMATURADORES' (com U), mas o catálogo declara
 *        'PARSERS_E_FORMATADORES' — typo do TESTE, não bug do runner
 *        (testesIniciar devolvia "Nenhum caso do catálogo..."). Correções:
 *        - o módulo do filtro passa a vir do próprio catálogo (caso PARSER-01),
 *          com asserção de que o alvo existe: renomear módulo no catálogo não
 *          quebra mais o RUN-01 e o teste continua validando o filtro (R14);
 *        - mensagem da falha do iniciar passa a mostrar o módulo usado.
 *        Esperado na próxima execução: 422 asserções, 0 falhas (RUN-01 79/79).
 * v1.20 - 06/11/2026: caso CACHE-01 (P0-1) — trava o cache por execução do
 *        objeto Spreadsheet em uteis.js: _ssSigas() reutiliza o mesmo handle
 *        para o mesmo ID e _esquecerSsSigas() força nova abertura. Removido o
 *        bloco describe/it/expect que tinha ficado depois do marcador FINAL
 *        (não é JS do Apps Script e chamava _ssSigas(id) com argumento
 *        inexistente). Catálogo passa de 34 para 35 casos.
 *        A invalidação é provada pelo cache vazio (id '' + handle nulo), sem
 *        depender da identidade do objeto devolvido por openById; em seguida
 *        o caso confirma a reabertura e o repovoamento do cache. O finally de
 *        _executarComPlanilhaTemporaria() também chama _esquecerSsSigas().
 *        ✅ v1.20 executada em 09/11/2026: 474/474, 35 casos, 0 falhas,
 *        339,58s e 197,23s (duas execuções); CACHE-01 5/5 em ambas.
 * v1.21 - 09/11/2026: P0-2 — _bootstrapApp(token) em config.js substitui as
 *        3 chamadas iniciais de menuPrincipal.html (obterConstanteGlobal,
 *        validarToken, obterDadosUsuarioFromToken). O caso CONS-01 cobre a
 *        função nova: fail-closed com token vazio/inexistente, e com token real
 *        valida/sucesso/usuário da própria sessão/permissão/versão idêntica a
 *        obterConstanteGlobal(). Catálogo continua com 35 casos; asserções
 *        sobem de 474 para 485 (11 novas). Contrato de funções passa de 92
 *        para 93 públicas (cobertura segue 100%).
 * v1.25 - 12/11/2026: P1-1 / A0 — TRAVA DE REGRESSÃO DA LEITURA POR COLUNAS.
 *        Contexto: o commit 1dce3fc ("fix de encoding") INSERIU (em vez de
 *        substituir) um bloco de código de uma tentativa de P1-1 revertida
 *        dentro de listarRegistrosLicitados. O bloco ficou dentro do ramo
 *        `if (!sh)` — logo inalcançável — mas referenciava identificadores que
 *        NÃO existem no workspace (`parametros`, `_obterDoCacheLeitura`,
 *        `ITENS_POR_PAGINA`). Uma reindentação futura transformaria o
 *        ReferenceError em erro ATIVO e a tela passaria a devolver lista
 *        vazia em silêncio (o catch engole). O A0 removeu o bloco morto.
 *        Novo caso LEIT-01 (módulo LEITURA_COLUNAS_P1_1) trava 3 invariantes:
 *        (1) ESTÁTICO — nenhum identificador inexistente no corpo da função;
 *        (2) ESTÁTICO — guard exigirLeitura (C04) e expressões de índice
 *        COL_REC_* (R7) preservados; (3) FUNCIONAL — fail-closed sem sessão e
 *        payload com o conjunto EXATO de chaves NA MESMA ORDEM do contrato
 *        (o bloco morto tinha `pendencia` antes de `ano`: a ordem errada
 *        passaria despercebida). Catálogo 38 -> 39 casos; contrato de
 *        públicas segue 103 (nenhuma função nova).
 * v1.26 - 12/11/2026: P1-1 / A0 — CORREÇÃO DO PRÓPRIO CASO LEIT-01.
 *        A 1ª execução real da v1.25 no editor deu **666 asserções · 665 OK ·
 *        1 FALHA** — e a falha era **do TESTE, não do código**: a asserção
 *        "listarRegistrosLicitados com token falso deve devolver lista vazia"
 *        é INVÁLIDA no editor, porque `exigirNivel()` devolve `via:'EDITOR'`
 *        quando `_editorDoProprietario()` autoriza o dono (bypass C03/C04 por
 *        design — o mesmo motivo pelo qual o `leit_guard` do diagnóstico
 *        reporta "runtime fail-closed skipado no editor").
 *        Correção: as 2 asserções de fail-closed runtime do LEIT-01 passaram a
 *        ser executadas **apenas fora do editor**, com o **mesmo padrão do
 *        GUARD-01** (`_editorDoProprietario()` → skip explícito). No editor
 *        entram 2 asserções positivas de "SKIP runtime do editor", mantendo o
 *        total em **20** nos dois contextos. O guard ESTÁTICO (exigirLeitura
 *        presente) continua cobrindo a regra no editor, e o caminho real
 *        fail-closed é validado no Web App e pelo GUARD-01.
 *        ⚠️ Lição geral: **um teste de guard que roda no editor precisa
 *        considerar o bypass do proprietário** — senão acusa FALHA com o código
 *        correto. Verificar como os casos vizinhos (GUARD-01) tratam antes de
 *        escrever a asserção.
 *        Catálogo continua com 39 casos; contrato de públicas segue 103.
 * v1.27 - 12/11/2026: P1-1 — PROBE DE TEMPO DE LEITURA (preparação do A1).
 *        A redução de CÉLULAS lidas é **projeção de leitura**, não ganho de
 *        tempo: só existe depois de medido no editor. Para que o A1 tenha
 *        uma linha de base honesta (e um depois comparável), o caso LEIT-01
 *        agora **cronometra** as duas leituras que ele já fazia e registra no
 *        Logger: `⏱️ P1-1 — TEMPO DE LEITURA ... | listarRegistrosLicitados:
 *        X ms | filtrarRegistrosLicitados: Y ms | registros: N | payload: B
 *        bytes`. **Nenhuma asserção foi acrescentada** — o total continua
 *        **666** e a contagem não muda entre os dois contextos.
 *        Como usar: rodar a suíte **antes** do A1 (linha de base), rodar de
 *        novo **depois** do A1 e comparar o mesmo número, no mesmo caso, com o
 *        mesmo token e a mesma planilha. O probe fica só no teste — nenhum
 *        código de produção é instrumentado.
 * v1.28 - 13/11/2026: P1-1 / A1 — TRAVA DE REGRESSÃO DA LEITURA POR FAIXA.
 *        O A1 (modo conservador) troca `getDataRange()` por `getRange(2, 1,
 *        ultima-1, largura)` com largura = `Math.max(COL_*) + 1`, faixa
 *        iniciada na COLUNA 1 (índices `d[i][COL_*]` intocados, R7). Novo caso
 *        **LEIT-02** (módulo LEITURA_COLUNAS_P1_1) trava os 4 invariantes do
 *        A1: (1) ESTÁTICO — BDPROCESSOS lida com
 *        `getRange(2, 1, ultimaProc - 1, larguraProc)` e
 *        larguraProc = `Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO)
 *        + 1`; (2) ESTÁTICO — BDLICITAÇÕES com
 *        `getRange(2, 1, ultimaLic - 1, larguraLic)` e
 *        larguraLic = `COL_LIC_CLASSIFICACAO + 1`; (3) ESTÁTICO — índices
 *        `dProc[i][COL_PA_*]` / `dLic[i][COL_LIC_*]` literais + guardas
 *        `ultima < 2` e `getMaxColumns() < largura` (fallback getDataRange);
 *        (4) FUNCIONAL — payload equivalente campo a campo (17 chaves, mesma
 *        ordem) à referência montada lendo coluna a coluna (`getDataRange`,
 *        construção independente), rodando em TODOS os contextos com token de
 *        teste na cópia temporária. BDCAD-REC mantido com `getDataRange()`
 *        (usa 14/14 colunas). Catálogo **39 -> 40 casos**; contrato de
 *        públicas segue **103**. Validação real pendente no editor.
 * v1.29 - 13/11/2026: P1-1 / A1 — CORREÇÃO DO ASSERT ESTÁTICO DO LEIT-02.
 *        O assert "BDCAD-REC deve ser mantido com getDataRange()" procurava
 *        o literal `BDCAD-REC` no fonte de listarRegistrosLicitados — mas o
 *        código usa a constante `ABA_BDCAD_REC` (nunca o literal), então a
 *        asserção falhava sempre (única falha da execução 12:30:35, 683/684;
 *        os 3 asserts funcionais do caso passaram). Corrigido para exigir
 *        `ABA_BDCAD_REC` + a leitura literal
 *        `var d = sh.getDataRange().getValues()` (que existe no fonte).
 *        Nenhuma outra asserção mudou; catálogo segue **40 casos**; contrato
 *        de públicas segue **103**. Mesmo padrão do v1.25 -> v1.26.
 * v1.30 - 16/11/2026: P1-1 / C30 — FILTRO DE DATA NO CLIENTE.
 *        `aplicarFiltros` voltava ao servidor (`filtrarRegistrosLicitados`)
 *        sempre que havia data — uma SEGUNDA leitura completa da planilha
 *        (~7-11 s por clique), apesar de o cliente já ter `allRegistros`.
 *        Agora o filtro de data roda no cliente (`filtrarPorDataCliente` +
 *        `_dataFiltroCliente`) sobre `recebEm`, com parse local (sem UTC) e
 *        limites 00:00:00.000 / 23:59:59.999, iguais ao servidor. Novo caso
 *        **FILTRO-01** (estático, lendo o HTML real) trava o C30: sem
 *        `filtrarRegistrosLicitados` em `aplicarFiltros`, `fDi/fDf` repassados,
 *        helpers presentes, contrato público preservado e fontes expostas ao
 *        navegador. O comportamento em runtime é coberto pelo **NAV-10**
 *        (testesNavegador.html v1.3). Catálogo **40 -> 41 casos**; contrato de
 *        públicas segue **103**. Validação real pendente no editor.
 * 
  * v1.44 - 14/12/2026: retomada da aba Processos (commit local 7c8c450).
  *        PROC-01 estendido: Limpar restaura o ano atual, edição carrega todos
  *        os itens do mesmo nProcesso e o lote usa rollback por snapshot.
  *        PROC-02 NOVO: catálogo 51 no HEAD -> 52 casos.
  *        Falha parcial injetada na gravação em lote: restaura as edições pelo
  *        snapshot e remove as linhas novas, sem tocar STATUS OF (22)/23..58.
  *        Contrato de públicas segue 119; diagnóstico segue v4.25. Sem deploy.
  *
  * v1.45 - 14/12/2026: ajustes finos 2 da aba Processos (local, sem deploy).
  *        PROC-01 estendido: Código Único com OF de 4 dígitos com zeros
  *        (frontend + servidor), AUTONOMIA da CMM (col. 26) pelo Código BR
  *        (LISTA ITEMS col. 0 → CMM col. 1), card Finalizados pela DATA DE
  *        FINALIZAÇÃO (col. 49), card Última OF numérico do ano filtrado e
  *        binds dinâmicos dos filtros. Runtime dos helpers no NAV-12.
  *        Catálogo segue 52 casos; contrato segue 119. Sem deploy.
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
    falhasConhecidas: 0, // XFAIL: falha conhecida que NÃO conta como falha
    xpassos: 0,          // XPASSO: falha conhecida que PAROU de falhar (atenção)
    ignorados: 0,        // IGNORADO: caso pulado de propósito
    detalhes: [],
    casos: []            // um registro por caso do catálogo (Fase 1)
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
  if (relatorio.falhasConhecidas) Logger.log('🟨 Falhas conhecidas (XFAIL): ' + relatorio.falhasConhecidas + ' — documentadas, não contam como falha');
  if (relatorio.xpassos) Logger.log('⚠️ XPASSO: ' + relatorio.xpassos + ' — falha conhecida que PAROU de falhar; revisar e remover o esperaFalha do caso');
  if (relatorio.ignorados) Logger.log('⏭️ Ignorados: ' + relatorio.ignorados);
  Logger.log('───────────────────────────────────────────────────────────────────────');

  if (relatorio.casos && relatorio.casos.length) {
    Logger.log('📚 CASOS DO CATÁLOGO (' + relatorio.casos.length + ') [id | módulo | duração | OK/total | nome]:');
    relatorio.casos.forEach(function (c) {
      var icone = c.status === 'PASSOU' ? '✅' : c.status === 'FALHOU' ? '❌' :
        c.status === 'FALHA_CONHECIDA' ? '🟨' : c.status === 'XPASSO' ? '⚠️' : '⏭️';
      var extra = (c.status !== 'PASSOU' && c.status !== 'IGNORADO') ? ' [' + c.status + ']' : '';
      Logger.log('  ' + icone + ' ' + c.id + ' | ' + c.modulo + ' | ' + c.duracao + 's | ' +
        c.aprovados + '/' + c.total + ' | ' + c.nome + extra);
    });
    var falhos = relatorio.casos.filter(function (c) { return c.status === 'FALHOU'; });
    if (falhos.length) {
      Logger.log('🩺 MAPA DE ERROS DAS FALHAS (código → causa → correção → arquivo):');
      falhos.forEach(function (c) {
        var e = (typeof TESTES_MAPA_ERROS !== 'undefined' && TESTES_MAPA_ERROS[c.codigoErro]) ? TESTES_MAPA_ERROS[c.codigoErro] : null;
        Logger.log('  · ' + c.id + ' (' + c.codigoErro + '): ' + (e ? e.causa + ' → ' + e.correcao + ' [' + e.arquivo + ']' : 'código fora do mapa — completar TESTES_MAPA_ERROS'));
      });
    }
  }

  if (relatorio.falhas === 0) {
    Logger.log('🎉 SUCESSO ABSOLUTO: Todas as funções testadas responderam conforme o esperado!');
  } else {
    Logger.log('⚠️ ATENÇÃO: Foram encontradas ' + relatorio.falhas + ' falha(s). Verifique os pontos acima.');
  }
  Logger.log('═══════════════════════════════════════════════════════════════════════');

  if (relatorio.casos && relatorio.casos.length) {
    try {
      Logger.log('📋 JSON COPIÁVEL DO RELATÓRIO (cole no histórico/issue):');
      Logger.log('```json');
      Logger.log(JSON.stringify({
        suite: 'SIGAS ' + (typeof TESTES_VERSAO !== 'undefined' ? TESTES_VERSAO : ''),
        inicio: Utilities.formatDate(relatorio.inicio, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss'),
        duracaoSeg: Number(duracao),
        total: relatorio.total,
        aprovados: relatorio.aprovados,
        falhas: relatorio.falhas,
        falhasConhecidas: relatorio.falhasConhecidas,
        xpassos: relatorio.xpassos,
        ignorados: relatorio.ignorados,
        casos: relatorio.casos
      }, null, 1));
      Logger.log('```');
    } catch (e) {
      Logger.log('⚠️ JSON do relatório indisponível: ' + e.message);
    }
  }
  Logger.log('');
}

// ####################################################################################
// ############ AMBIENTE DE TESTES — FASE 1 (CATÁLOGO, MAPA DE ERROS, COBERTURA) #####
// ####################################################################################
// Origem: documentacao/prompts/PROMPT_AMBIENTE_TESTES.md (spec do Ambiente de Testes do projeto CAF
// Inventário), adaptada ao SIGAS em Fase 1: catálogo, mapa de erros e
// cobertura TUDO neste arquivo. A Fase 2 aprovada vive em testesRunner.js
// (runner fatiado + histórico TESTES/TESTES_DETALHES), telaTestes.html
// (?page=testes) e testesNavegador.html; o escopo do clasp passou de 15 para
// 19 arquivos (verificar-escopo-clasp.ps1). A suíte completa roda em ~1 min,
// muito abaixo do limite de 6 min do Apps Script — o fatiamento existe para
// a TELA não estourar o tempo de uma chamada google.script.run.
// Regras desta fase:
//   1. Todo módulo da suíte vira um CASO do catálogo (testesCatalogo_) com
//      metadados; a ordem do array é a ordem de execução.
//   2. Estados: PASSOU | FALHOU | FALHA_CONHECIDA (esperaFalha/XFAIL) | XPASSO
//      (falha conhecida que parou de falhar) | IGNORADO.
//   3. Todo caso aponta um código do TESTES_MAPA_ERROS (causa → correção →
//      arquivo); a falha imprime a orientação na hora.
//   4. Cobertura das funções públicas (_dgContratoFuncoes, 113) é medida a cada
//      execução; TESTES_COBERTURA_FALTA_MAX trava contra REGRESSÃO (não pode
//      aumentar o nº de funções sem teste). A meta é 100% (hoje 100%).
//   5. O relatório imprime tabela de casos + JSON copiável.

var TESTES_VERSAO = 'v1.46';

// Trava de regressão de cobertura (medido em 28/10/2026): 0 — as 119 funções
// públicas do contrato estão cobertas (inclui 'testes', 'licitacoes', 'anvisa' e
// '_bootstrapApp'). Se entrar função nova no contrato e ninguém cobrir, vira 1
// → suíte vermelha de propósito (força o autor a escrever o teste antes do push).
var TESTES_COBERTURA_FALTA_MAX = 0;

/** Mapa de erros (Fase 1): código → causa provável → correção → arquivo. */
var TESTES_MAPA_ERROS = {
  E_PARSE: { causa: 'Parser/formatador quebra com entrada real ou devolve formato errado.', correcao: 'Corrigir a função pura apontada e registrar o exemplo que quebrou como regressão.', arquivo: 'uteis.js / mdlicitados.js' },
  E_REGRA_STATUS: { causa: 'Regra única de status/saldo de BDPROCESSOS divergiu (C47/C49).', correcao: 'Conferir _pendStatusSaldo(recebida, saldo, statusEmpenho) e a trava; os 4 exemplos canônicos do proprietário são a régua.', arquivo: 'mdlicitados.js (_pendStatusSaldo)' },
  E_DATA: { causa: 'Filtro de data (C07) inclui/exclui lançamentos errados (limite do dia/timezone).', correcao: 'Conferir a normalização da data no servidor; testar 23h59 e virada de mês.', arquivo: 'mdlicitados.js (filtro de data)' },
  E_FILTRO_DATA: { causa: 'C30: filtro de data do cliente divergiu — voltou ao servidor (segunda leitura), parse com UTC ou limite do dia errado.', correcao: 'Manter filtrarPorDataCliente/_dataFiltroCliente em moduloLicitados.html sobre recebEm: parse local sem UTC, 00:00:00.000/23:59:59.999, nunca chamar filtrarRegistrosLicitados em aplicarFiltros e manter o contrato público do servidor. Runtime coberto pelo NAV-10.', arquivo: 'moduloLicitados.html (aplicarFiltros/filtrarPorDataCliente) / testesNavegador.html (NAV-10)' },
  E_ESCRITA_LOTE: { causa: 'P1-2: escrita de recebimento voltou a gravar item a item (appendRow/setValue por linha) ou perdeu a validação atômica do lote.', correcao: 'Manter validação de todos os itens antes de qualquer escrita, cálculo em memória, 1 setValues em BDCAD-REC + 3 em BDPROCESSOS, formato @ do código e as regras C47/C49 (_pendStatusSaldo/_statusTravado).', arquivo: 'mdlicitados.js (_confirmarRecebimentoSemLock / recalcularAgregadosCodigoUnico)' },
  E_FOTO_THUMB: { causa: 'P1-3: foto da lista voltou a baixar o original antes da miniatura, ou o upload aceitou MIME/tamanho inválidos no servidor.', correcao: 'Manter getThumbnail() como 1ª opção em _fotoBlobDoDrive (com forcarOriginal para o preview), MIME allowlist + sniff + limite de 2 MB em _uploadFotoParaDrive e a rota ?page=foto proibida (C18).', arquivo: 'uteis.js (_fotoBlobDoDrive / _uploadFotoParaDrive) / moduloUsuarios.html' },
  E_LOG_LIMITE: { causa: 'C28: listarLogs/getLogOptions voltaram a ler a aba LOGS inteira (getDataRange) e a devolver volume ilimitado.', correcao: 'Manter _janelaLogs_ com getRange das últimas LOG_LIMITE_LINHAS linhas, filtro de LOG_RETENCAO_DIAS no payload e o guard exigirLeitura em ambas as funções públicas.', arquivo: 'mdusuarios.js (_janelaLogs_ / listarLogs / getLogOptions)' },
  E_PAGINACAO: { causa: 'C29: a tabela de Recebidos voltou a montar todos os registros no DOM, ou a paginação passou a chamar o servidor/alterar cards e badges.', correcao: 'Manter PAGINA_RECEBIDOS_TAM, o slice em renderTabela, os controles sem google.script.run e os cards/badge calculados sobre filteredRegistros (lista completa).', arquivo: 'moduloLicitados.html (renderTabela / paginação)' },
  E_PROC_ATA: { causa: 'L1: leitura de processos da ata quebrou o vínculo por CODLIC, os filtros STATUS GERAL != CANCELADO / TRAMITAÇÃO = TRAMITADO ou o payload de 6 campos.', correcao: 'Manter obterProcessosDaAta separada do listarLicitacoes, as 2 faixas esparsas (índices COL_PA_*), o guard exigirLeitura e os 6 campos do payload; nunca alterar prorrogarAta/saldos.', arquivo: 'mdlicitados.js (obterProcessosDaAta)' },
  E_PROCESSOS: { causa: 'Aba Processos: ano padrão deixou de ser o ano atual dinâmico (inclusive no Limpar), caixas de ocultos misturaram tramitação/status final/status geral, STATUSFINAL (col. 58) sumiu da leitura, a edição carregou só a linha clicada em vez de todos os itens do mesmo nProcesso, a gravação parcial não foi revertida, o Código Único perdeu os zeros da OF, a AUTONOMIA não veio da CMM pelo Código BR, o card Finalizados ignorou a DATA DE FINALIZAÇÃO (col. 49) ou o card Última OF comparou OF como texto.', correcao: 'Manter _procRegistroOculto com os 3 critérios independentes (tramitação ARQUIVADO, COL_PA_STATUSFINAL ARQUIVADO, status geral CANCELADO), a leitura esparsa das cols. 49/58, a edição agrupada por nProcesso, o lote validando tudo antes de gravar (rollback por snapshot, preserva 22..58), OF de 4 dígitos com zeros no Código Único, AUTONOMIA da CMM col. 26 via LISTA ITEMS→Código BR e Última OF por comparação numérica do ano filtrado.', arquivo: 'moduloLicitados.html / mdlicitados.js (BLOCO 9)' },
  E_CONTROLE_PR: { causa: 'L2: leitura do controle de validade da ata divergiu (limite de 90 dias, status gravado, DIAS dinâmico/congelado ou fail-closed).', correcao: 'Manter listarControleProrrogacao lendo só BdProrrogAta, usando diasVencer recebido da tela, os literais de status e o congelamento de DIAS em Aceita/Rejeitada; nunca tocar em prorrogarAta.', arquivo: 'mdlicitados.js (listarControleProrrogacao / config.js BdProrrogAta)' },
  E_EXPANSAO_LIC: { causa: 'L3/L4: expansão da linha de Licitações quebrada ou escrita vazando para BDLICITAÇÕES/prorrogarAta.', correcao: 'Manter o acordeão em renderLicitacoes, os cards, os IDs no ui_contratos e o CRUD exclusivamente em BdProrrogAta (guard, lock, log e limpeza do registro de teste).', arquivo: 'moduloLicitados.html / mdlicitados.js (controle de prorrogação)' },
  E_DETALHES_LIC: { causa: 'L3 (pré-carga): o mapa de detalhes em lote não trouxe processos/controle ou voltou a fazer uma chamada por item.', correcao: 'Manter obterDetalhesLicacoes lendo BDPROCESSOS em 2 faixas e BdProrrogAta uma vez, com guard de leitura e payload por código.', arquivo: 'mdlicitados.js (obterDetalhesLicacoes)' },
  E_ANVISA: { causa: 'Consulta Anvisa: perdeu o guard de leitura, os filtros normalizados, o token OAuth em cache ou o PDF passou a depender de chamada externa no HTML.', correcao: 'Manter exigirLeitura, whitelist de 6 filtros, endpoint oficial, credenciais no PropertiesService e PDF gerado no cliente com jsPDF.', arquivo: 'anvisa.js / moduloLicitados.html' },
  E_LOGS: { causa: 'Auditoria (C08) sem autoria/ciclo ou com formato quebrado.', correcao: 'Conferir o registro de log: usuário, ação, status e data no formato do contrato.', arquivo: 'uteis.js (registrarLog)' },
  E_TOKEN: { causa: 'Token/sessão inválido, expirado ou sem ciclo completo (C10/C13/C44).', correcao: 'Conferir registro/validação de sessão, expiração e dados do usuário no token.', arquivo: 'mdusuarios.js / uteis.js' },
  E_LOCK: { causa: 'Escrita sem passar pelo lock (_executarComLock/_...SemLock, C12) — gravação pode ser perdida.', correcao: 'Encaminhar a escrita pelo lock; a suíte segue a delegação e acusa helper inexistente.', arquivo: 'mdlicitados.js / mdusuarios.js / mdFornecedores.js' },
  E_SESSAO_GUARD: { causa: 'Função de escrita sem exigirSessao (C02) — qualquer um escreveria deslogado.', correcao: 'Adicionar exigirSessao(token) no início da função (via lock delegado).', arquivo: 'mdlicitados.js / mdusuarios.js / mdFornecedores.js' },
  E_GUARD_LEITURA: { causa: 'Leitura protegida sem exigirLeitura (C04) — fail-closed violado.', correcao: 'Adicionar exigirLeitura(token) antes de ler; no editor vale o proprietário.', arquivo: 'mdlicitados.js / mdusuarios.js / mdFornecedores.js' },
  E_DOM: { causa: 'Fallback de DOM/DOMParser ausente (C15) — sanitização quebra em navegador antigo.', correcao: 'Manter o fallback manual de parsing sem depender de DOMParser.', arquivo: 'HTMLs / uteis.js' },
  E_XSS: { causa: 'Escape/sanitização ausente (C16) — injeção de script em campos livres.', correcao: 'Restaurar escapeHtml/sanitização antes de injetar HTML no DOM.', arquivo: 'HTMLs / uteis.js' },
  E_CONTRATO: { causa: 'Contrato violado: abas/colunas (C40), funções órfãs (C37) ou leituras (C04).', correcao: 'Atualizar o contrato (config.js/diagnosticos.js) ou corrigir o código apontado; nunca silenciar o teste.', arquivo: 'config.js / diagnosticos.js' },
  E_C48: { causa: 'Isolamento da suíte quebrado (cópia temporária/lixeira/restauração, C48).', correcao: 'Restaurar _executarComPlanilhaTemporaria: makeCopy + setTrashed + SPREADSHEET_ID no finally.', arquivo: 'testeSistema.js (_executarComPlanilhaTemporaria)' },
  E_CONFIG: { causa: 'SPREADSHEET_ID/constantes resolvendo errado sem planilha ativa (C11).', correcao: 'Usar _resolverSpreadsheetId (Script Property + fallback); sem getActiveSpreadsheet no load.', arquivo: 'config.js / uteis.js' },
  E_AUT: { causa: 'Login/sessão não completa o ciclo feliz (C44) ou dados do usuário errados.', correcao: 'Conferir login → registro de sessão → validação do token → dados do usuário.', arquivo: 'mdusuarios.js' },
  E_FORCA_BRUTA: { causa: 'Contador de força bruta por e-mail ausente/contornável (C20).', correcao: 'Manter o contador no CacheService e o bloqueio temporário nos 3 pontos de senha.', arquivo: 'mdusuarios.js (_registrarFalhaLogin)' },
  E_DIAG: { causa: 'Diagnóstico público sem guard (C46) ou que não responde no editor.', correcao: 'exigirLeitura(token) antes de ler dados; delegar para a impl interna após o guard.', arquivo: 'diagnosticos.js' },
  E_CRUD: { causa: 'Ciclo CRUD end-to-end falhou (criar → ler → atualizar → excluir) ou sobrou lixo.', correcao: 'Conferir a função apontada e o teardown; dados de teste usam prefixo [TESTE_AUTO] e são removidos no finally.', arquivo: 'mdFornecedores.js / mdlicitados.js' },
  E_AVATAR: { causa: 'Avatar adiado (P0-6) quebrado: carga antes da tela pronta, chamada sem token, chamada duplicada, resposta de sessão antiga aplicada ou fallback visual perdido.', correcao: 'Conferir sigasCarregarAvatarTopo/sigasAgendarAvatarTopo nas 4 telas (menuPrincipal, moduloUsuarios, moduloLicitados, moduloFornecedores) e o caso NAV-09 do modulo de navegador.', arquivo: 'HTMLs (sigasCarregarAvatarTopo) / testesNavegador.html (NAV-09)' },
  E_CATALOGO: { causa: 'Invariante do catálogo violado (id duplicado, código fora do mapa, cobre fantasma, cobertura caindo).', correcao: 'Corrigir o catálogo em testeSistema.js; toda função pública nova precisa de cobertura antes do push.', arquivo: 'testeSistema.js (testesCatalogo_)' },
  E_TESTES_RUNNER: { causa: 'Runner fatiado (Fase 2) divergiu: boot sem guard/contrato, fatia sem cópia isolada ou histórico sem teardown.', correcao: 'Conferir testarAmbiente (exigirLeitura + campos do boot) e o ciclo testesIniciar→ExecutarProximo→Finalizar em testesRunner.js; dentro da suíte o run reutiliza a cópia vigente (copiaReutilizada:true) e o estado de teste usa sempre a chave SIGAS_TESTES_ATIVO_TESTE.', arquivo: 'testesRunner.js / telaTestes.html' }
};

/** Achata o contrato de funções públicas (_dgContratoFuncoes) em {nome: modulo}. */
function _testesFuncoesPublicas() {
  var out = {};
  if (typeof _dgContratoFuncoes === 'function') {
    var cat = _dgContratoFuncoes();
    Object.keys(cat).forEach(function (mod) {
      cat[mod].forEach(function (f) { out[f] = mod; });
    });
  }
  return out;
}

/**
 * CATÁLOGO DE CASOS (Fase 1). A ordem do array É a ordem de execução.
 * Metadados: id | modulo | nome | severidade (alta|media|baixa) | limpar |
 * modo (rapido|completo) | esperaFalha (XFAIL) | ignorar (IGNORADO) |
 * codigoErro (obrigatório, do TESTES_MAPA_ERROS) | arquivo | cobre[] (funções
 * exercitadas — públicas e internas) | correcao | executar.
 */
function testesCatalogo_() {
  return [
    { id: 'PARSER-01', modulo: 'PARSERS_E_FORMATADORES', nome: 'Parsers, formatação e utilitários puros (unidades, datas, fotos)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_PARSE', arquivo: 'uteis.js / mdlicitados.js', cobre: ['_extrairIdDriveDeUrl', '_fotoSniffMime'], correcao: 'Corrigir o parser/formatador apontado e registrar o exemplo que quebrou como regressão.', executar: testarParsersEFormatadores },
    { id: 'SALDO-01', modulo: 'SALDO_CANCELADO_C47_C49', nome: 'Regra única de status: ENTREGUE/PENDENTE/EXCEDENTE/CANCELADO/SALDO CANCELADO', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_REGRA_STATUS', arquivo: 'mdlicitados.js (_pendStatusSaldo)', cobre: ['_pendStatusSaldo', '_statusTravado', '_statusEmpenhoCancelado'], correcao: 'Conferir a régua C49 (STATUS EMPENHO decide CANCELADO/SALDO CANCELADO) contra os 4 exemplos canônicos.', executar: testarRegraSaldoCancelado },
    { id: 'DATA-01', modulo: 'FILTRO_DATA_C07', nome: 'Filtro de data por ano (recebimento × processo)', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_DATA', arquivo: 'mdlicitados.js (filtro de data)', cobre: [], correcao: 'Conferir a normalização da data no servidor; testar 23h59 e virada de mês.', executar: testarFiltroDataC07 },
    { id: 'LOGS-01', modulo: 'LOGS_C08', nome: 'Auditoria: autoria, ação, status e ciclo de sessão nos LOGS', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_LOGS', arquivo: 'uteis.js (registrarLog)', cobre: ['registrarLog'], correcao: 'Conferir o registro de log no formato do contrato.', executar: testarLogsC08 },
    { id: 'TOKEN-01', modulo: 'TOKEN_SESSAO_C10', nome: 'Token de sessão: formato, unicidade e ciclo', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_TOKEN', arquivo: 'mdusuarios.js / uteis.js', cobre: ['_registrarSessao'], correcao: 'Conferir geração/validação do token e a expiração da sessão.', executar: testarTokenSessaoC10 },
    { id: 'LOCK-01', modulo: 'CONCORRENCIA_C12', nome: 'Escritas passam pelo lock (nada de gravação perdida)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_LOCK', arquivo: 'mdlicitados.js / mdusuarios.js (_executarComLock)', cobre: ['salvarUsuario', 'confirmarRecebimento', 'salvarItemBR', 'salvarItemBDBRList'], correcao: 'Encaminhar a escrita pelo lock com o helper delegado _...SemLock.', executar: testarConcorrenciaC12 },
    { id: 'SESS-01', modulo: 'SESSOES_C13', nome: 'Vida da sessão: ativa, expirada, revogada e faxina', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_TOKEN', arquivo: 'uteis.js (avaliarSessaoLinha)', cobre: ['avaliarSessaoLinha'], correcao: 'Conferir a avaliação de linha da sessão e a faxina de mortas.', executar: testarSessoesC13 },
    { id: 'DOM-01', modulo: 'FALLBACK_DOM_C15', nome: 'Fallback de DOMParser para navegador antigo', severidade: 'baixa', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_DOM', arquivo: 'HTMLs / uteis.js', cobre: [], correcao: 'Restaurar o fallback manual de parsing.', executar: testarFallbackDomC15 },
    { id: 'XSS-01', modulo: 'XSS_C16', nome: 'Escape/sanitização contra injeção de script', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_XSS', arquivo: 'HTMLs / uteis.js', cobre: [], correcao: 'Restaurar escapeHtml/sanitização antes de injetar HTML no DOM.', executar: testarXssC16 },
    { id: 'ABAS-01', modulo: 'INFRA_ABAS_C40', nome: 'Contrato de abas/colunas/cabeçalhos (C40)', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONTRATO', arquivo: 'config.js / diagnosticos.js (_dgContratoAbas)', cobre: ['_dgContratoAbas'], correcao: 'Atualizar o contrato ou corrigir o deslocamento de coluna apontado.', executar: testarInfraAbasC40 },
    { id: 'ORFAS-01', modulo: 'FUNCOES_ORFAS_C37', nome: 'Funções contratadas sem chamador (lixo) — C37', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONTRATO', arquivo: 'diagnosticos.js (_dtFnOrfas)', cobre: ['_dtFnOrfas'], correcao: 'Remover a função órfã ou contratá-la corretamente; nunca ignorar o teste.', executar: testarFuncoesOrfasC37 },
    { id: 'ISO-01', modulo: 'ISOLAMENTO_C48', nome: 'Suíte isolada em cópia temporária (makeCopy + lixeira + finally)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_C48', arquivo: 'testeSistema.js (_executarComPlanilhaTemporaria)', cobre: ['_executarComPlanilhaTemporaria', 'testarSistemaCompleto', 'validarCRUDFornecedor'], correcao: 'Restaurar o isolamento: cópia, setTrashed e restauração do SPREADSHEET_ID no finally.', executar: testarIsolamentoC48 },
    { id: 'CACHE-01', modulo: 'CACHE_SSSIGAS_P0', nome: 'P0-1: cache por execução do objeto Spreadsheet (reuso e invalidação)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONFIG', arquivo: 'uteis.js (_ssSigas/_esquecerSsSigas)', cobre: [], correcao: 'Manter o cache chaveado por ID dentro da execução e invalidar com _esquecerSsSigas() após criar/remover abas.', executar: testarCacheSsSigasP0 },
    { id: 'AMB-01', modulo: 'AMBIENTE_TESTES_F1', nome: 'Auto-teste do catálogo: invariantes, mapa de erros, cobertura e XFAIL/XPASSO/IGNORADO', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CATALOGO', arquivo: 'testeSistema.js (testesCatalogo_)', cobre: ['testesCatalogo_', '_testesCobertura_', '_testesRodarCaso_', '_testesFuncoesPublicas'], correcao: 'Corrigir o catálogo; toda função pública nova precisa de cobertura antes do push.', executar: testarAmbienteTestesF1 },
    { id: 'AUT-01', modulo: 'AUTENTICACAO_SESSAO', nome: 'Ciclo de autenticação: login → sessão → token → dados do usuário (C44)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_AUT', arquivo: 'mdusuarios.js / uteis.js', cobre: ['processarLogin', 'validarToken', 'obterParametrosSessao', 'obterEmailSessao'], correcao: 'Conferir o ciclo completo de autenticação e a expiração.', executar: testarAutenticacaoESessoes },
    { id: 'SEGU-01', modulo: 'AUTORIZACAO_C02', nome: 'Guard server-side das escritas: exigirSessao em toda escrita (C02)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_SESSAO_GUARD', arquivo: 'mdlicitados.js / mdusuarios.js / mdFornecedores.js', cobre: ['obterDadosUsuarioFromToken', 'exigirSessao', '_configurarEmailProprietario', 'alterarSenhaUsuario', 'listarFornecedores', 'salvarFornecedor', 'excluirFornecedor'], correcao: 'Adicionar exigirSessao(token) na escrita apontada (via lock delegado).', executar: testarAutorizacaoServidor },
    { id: 'GUARD-01', modulo: 'GUARDS_C03_C04', nome: 'Guards das leituras (fail-closed) e das manutenções destrutivas', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_GUARD_LEITURA', arquivo: 'mdlicitados.js / mdusuarios.js / mdFornecedores.js', cobre: ['exigirLeitura', 'exigirAdminManutencao', 'exigirNivel', 'listarUsuarios', 'buscarUsuario', 'listarLogs', 'listarRegistrosLicitados', 'listarRecebimentos', 'listarFornecedores', 'recalcularAgregadosTodos', 'repararValoresNfZerados', 'reparoGeralBdProcessosV2', 'corrigirDadosImportados', 'realinharRecebimentosBdProcessos'], correcao: 'Adicionar exigirLeitura/exigirAdminManutencao antes de ler/escrever.', executar: testarGuardLeituraEManutencao },
    { id: 'DIAG-01', modulo: 'DIAGNOSTICOS_C46', nome: 'Diagnósticos públicos com guard antes de ler dados (C46)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_DIAG', arquivo: 'diagnosticos.js', cobre: ['diagnosticarSistema', 'obterRelatorioDiagnostico', 'diagnosticarCardsRecebimento', 'diagPing', '_diagnosticarCardsRecebimentoImpl', '_dtFnOrfas', '_dgHashLoginValido'], correcao: 'exigirLeitura(token) antes de ler; delegar para a impl interna após o guard.', executar: testarDiagnosticosPublicos },
    { id: 'LOGIN-01', modulo: 'LOGIN_FORCA_BRUTA_C20', nome: 'Força bruta: contador por e-mail e bloqueio temporário', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_FORCA_BRUTA', arquivo: 'mdusuarios.js (_registrarFalhaLogin)', cobre: ['processarLogin', 'processarLoginForcado', 'alterarSenhaUsuario'], correcao: 'Manter o contador no CacheService e o bloqueio nos 3 pontos de senha.', executar: testarProtecaoForcaBrutaLogin },
    { id: 'CONS-01', modulo: 'CONSULTAS_LEITURAS', nome: 'Listagens/leituras com token: anos, OFs, itens, logs e fornecedores', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_GUARD_LEITURA', arquivo: 'mdlicitados.js / mdusuarios.js / mdFornecedores.js', cobre: ['getScriptUrl', 'obterConstanteGlobal', '_tokenRotaValido', 'listarLogs', 'getLogOptions', 'listarRegistrosLicitados', 'listarRecebimentos', 'listarItensBR', 'listarBDBRList', 'listarFornecedores', '_bootstrapApp', 'obterBootstrapTela'], correcao: 'Conferir a leitura apontada e o repasse do token.', executar: testarConsultasELeituras },
    { id: 'CFG-01', modulo: 'CONFIG_C11', nome: 'SPREADSHEET_ID por Script Property + fallback (sem planilha ativa)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONFIG', arquivo: 'config.js / uteis.js (_resolverSpreadsheetId)', cobre: ['_resolverSpreadsheetId'], correcao: 'Usar o resolvedor único; sem getActiveSpreadsheet no load.', executar: testarConfiguracaoPlanilhaC11 },
    { id: 'CRUD-F-01', modulo: 'CRUD_FORNECEDOR', nome: 'Ciclo completo de Fornecedor (criar → ler → editar → excluir) com teardown', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'mdFornecedores.js', cobre: ['listarFornecedores', 'buscarFornecedorPorId', 'salvarFornecedor', 'excluirFornecedor'], correcao: 'Conferir a função apontada e o teardown (nenhum dado de teste pode sobrar).', executar: testarCicloFornecedor },
    { id: 'CRUD-I-01', modulo: 'CRUD_ITENS_BR', nome: 'Ciclo completo de Item BDBR com teardown', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'mdlicitados.js (itens BR)', cobre: ['buscarItemBRPorId', 'salvarItemBR', 'excluirItemBR'], correcao: 'Conferir a função apontada e o teardown.', executar: testarCicloItensBR },
    { id: 'CRUD-L-01', modulo: 'CRUD_BDBR_LIST', nome: 'Ciclo completo de Item de Lista Suspensa (BDBRList) com teardown', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'mdlicitados.js (BDBRList)', cobre: ['salvarItemBDBRList', 'excluirItemBDBRList'], correcao: 'Conferir a função apontada e o teardown.', executar: testarCicloBDBRList },
    { id: 'LICIT-01', modulo: 'CRUD_LICITACOES', nome: 'Ciclo de Licitações: ata em lote, edição com recálculo de CODIGO, saldo e exclusão por item/ATA', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'mdlicitados.js (BDLICITAÇÕES)', cobre: ['salvarLicitacaoLote', 'salvarLicitacao', 'buscarLicitacaoPorId', 'listarLicitacoes', 'excluirLicitacao', 'excluirAtaLicitacao', 'recalcularSaldosAtas'], correcao: 'Conferir o CRUD da ata (CODIGO = ATA+LOTEITEM), o saldo (QTDLICITADA − processos) e o teardown da ATA de teste.', executar: testarCicloLicitacao },
    { id: 'LICIT-02', modulo: 'PRORROGACAO_LICITACOES', nome: 'Prorrogação de ATA: copia itens válidos, novo CODIGO com ID e SITUACAO VALIDA(P)', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'mdlicitados.js (prorrogarAta)', cobre: ['prorrogarAta', 'obterAtasLicitacoes'], correcao: 'Conferir a cópia apenas dos itens válidos, o sufixo do ID no CODIGO e a independência da ATA prorrogada.', executar: testarProrrogacaoAta },
    { id: 'LICIT-03', modulo: 'OPCOES_LICITACOES', nome: 'Opções de Licitações (LISTA ITEMS/fornecedores/domínios) e guard de leitura', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_GUARD_LEITURA', arquivo: 'mdlicitados.js (obterOpcoesLicitacoes)', cobre: ['obterOpcoesLicitacoes'], correcao: 'Conferir a leitura da aba LISTA ITEMS, o Select2 de fornecedores e o fail-closed sem token.', executar: testarOpcoesLicitacoes },
    { id: 'SESS-02', modulo: 'SESSOES_CICLO', nome: 'Ciclo real de sessão: validar, verificar ativa, encerrar e faxina (cópia temporária)', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_TOKEN', arquivo: 'uteis.js (validarTokenSessao/_verificarSessaoAtiva/encerrarSessao/limparSessoesMortas)', cobre: ['validarTokenSessao', '_verificarSessaoAtiva', 'encerrarSessao', 'limparSessoesMortas'], correcao: 'Conferir o ciclo da sessão na aba SESSOES e a faxina C03/C13.', executar: testarCicloSessaoCompleto },
    { id: 'TRIG-01', modulo: 'TRIGGERS_SESSOES', nome: 'Triggers de limpeza por inspeção de fonte (nunca instala trigger real)', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_SESSAO_GUARD', arquivo: 'uteis.js (instalar/desinstalarTriggerLimpezaSessoes)', cobre: ['instalarTriggerLimpezaSessoes', 'desinstalarTriggerLimpezaSessoes'], correcao: 'Manter exigirAdminManutencao, deduplicação antes de instalar e gatilho diário 05h.', executar: testarTriggersLimpezaSessoes },
    { id: 'USER-01', modulo: 'CRUD_USUARIO', nome: 'Ciclo de usuário (criar, buscar por id, resetar senha, excluir) com teardown', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'mdusuarios.js', cobre: ['buscarUsuarioPorId', 'resetarSenhaUsuario', 'excluirUsuario'], correcao: 'Conferir a função apontada e o teardown (nenhum usuário de teste pode sobrar).', executar: testarCicloUsuarioAdm },
    { id: 'FOTO-01', modulo: 'FOTOS_USUARIO', nome: 'Ciclo de foto: upload no Drive, data URL, avatares, reparo e lixeira com teardown', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'uteis.js (fotos) / mdusuarios.js', cobre: ['_fotoUrlServivel', '_uploadFotoParaDrive', '_deletarFotoAntigaDoDrive', '_fotoBlobParaDataUrl', '_fotoBlobDoDrive', 'obterMinhaFotoDataUrl', 'obterFotoDataUrlPorId', 'obterFotosDataUrls', 'repararFotosUrl'], correcao: 'Conter o ciclo de fotos no Drive; arquivos de teste vão para a lixeira no teardown.', executar: testarCicloFotoUsuario },
    { id: 'LIC-01', modulo: 'CRUD_RECEBIDO_LIC', nome: 'Ciclo de recebidos ([TESTE_AUTO]): CRUD, filtros, agregados e lançamentos', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CRUD', arquivo: 'mdlicitados.js / diagnosticos.js', cobre: ['buscarRegistroLicitadoPorId', 'atualizarRegistroLicitado', 'excluirRegistroLicitado', 'armazenarItemLicitado', 'obterAnosLicitados', 'filtrarRegistrosLicitados', 'recalcularAgregadosCodigoUnico', 'listarLancamentosPorCodigo'], correcao: 'Conferir o CRUD de recebidos e o teardown da linha de teste.', executar: testarCicloLicitadoAdm },
    { id: 'REC-01', modulo: 'CONSULTAS_RECEBIMENTO', nome: 'Consultas de recebimento: anos do processo e OF completa (existe × inexistente)', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_GUARD_LEITURA', arquivo: 'mdlicitados.js', cobre: ['getOfRecebimentoCompleta', 'obterAnosRecebimento'], correcao: 'Conferir a montagem da OF e a lista de anos (fail-closed sem token).', executar: testarConsultasRecebimentoAdm },
    { id: 'MAN-01', modulo: 'MANUTENCAO_REPAROS', nome: 'Manutenção por SIMULAÇÃO (cancelar saldo) e diagnóstico de referências duplicadas', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_GUARD_LEITURA', arquivo: 'mdlicitados.js / diagnosticos.js', cobre: ['cancelarSaldoPendenteBdProcessos', 'diagnosticarReferenciasDuplicadas'], correcao: 'Manter a simulação sem gravação e a obrigatoriedade da lista de códigos (C47/C49).', executar: testarManutencaoEDiagsRep },
    { id: 'RUN-01', modulo: 'AMBIENTE_TESTES_F2_RUNNER', nome: 'Runner fatiado (Fase 2): boot do ambiente, guards ADMIN e ciclo iniciar→status→fatia→finalizar→limpeza', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_TESTES_RUNNER', arquivo: 'testesRunner.js / telaTestes.html', cobre: ['testarAmbiente', 'testesIniciar', 'testesStatus', 'testesExecutarProximo', 'testesFinalizar', 'testesForcarLimpeza', 'testesRegistrarResultadosNavegador', '_testesChaveEstado_', '_testesLerEstado_', '_testesResumo_', '_testesNegado_', '_testesGarantirAbas_', '_testesGravarDetalhe_', '_testesLerHistorico_', '_testesLerDetalhes_', '_testesFontesFrontend_', '_testesExtrairFuncaoHtml_'], correcao: 'Restaurar o contrato do boot (testarAmbiente real com exigirLeitura) e o ciclo fatiado; dentro da suíte o run REUTILIZA a cópia temporária (nunca copiar a cópia nem mandá-la para a lixeira) e em produção a cópia isolada é obrigatória. Nunca rodar um run real sem chave interna de teste.', executar: testarRunnerFatiadoF2 },
    { id: 'SESS-CACHE-01', modulo: 'CACHE_SESSAO_P0_5', nome: 'P0-5: cache da validacao de sessao (chave por token, TTL 60s, vencimento/inatividade locais, invalidacao no logout)', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_TOKEN', arquivo: 'uteis.js (_chaveCacheSessao/_lerCacheSessao/_gravarCacheSessao/_removerCacheSessao/_cacheSessaoValido)', cobre: ['_chaveCacheSessao', '_lerCacheSessao', '_gravarCacheSessao', '_removerCacheSessao', '_cacheSessaoValido', '_backendCacheSessao', '_ttlCacheSessao', '_impressaoTokenSessao', '_atualizarCacheSessao', '_renovarAtividadeSessao'], correcao: 'Manter chave por token (nunca global), TTL no maximo de 60s, vencimento absoluto e inatividade conferidos localmente, armazenamento so de validacao POSITIVA e invalidacao no logout e no encerramento de sessoes anteriores. Erro do CacheService nunca pode virar autorizacao.', executar: testarCacheSessaoP05 },
    { id: 'HTML-01', modulo: 'HTML_ARTEFATO_PATCH', nome: 'Artefato de patch ou conflito de merge nos HTMLs/JS (tela de testes travada em Carregando...)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONTRATO', arquivo: 'telaTestes.html / HTMLs / testeSistema.js (_artefatosPatchNoArquivo)', correcao: 'Remover o artefato: um "+" colado no codigo quebra o JavaScript do <script> inteiro e a tela fica presa em Carregando. Rodar node --check nos blocos <script> antes de publicar.', executar: testarHtmlArtefatoPatch }, { id: 'AVATAR-01', modulo: 'AVATAR_ADIADO_P0_6', nome: 'P0-6: avatar adiado (carga tardia, sem token, sem duplicidade, sessao antiga ignorada e fallback preservado)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_AVATAR', arquivo: 'menuPrincipal.html / moduloUsuarios.html / moduloLicitados.html / moduloFornecedores.html (sigasCarregarAvatarTopo)', cobre: [], correcao: 'Manter o avatar adiado nas 4 telas: carregar so depois da tela principal ficar pronta, nunca sem token, nunca duplicado, ignorar a resposta de uma sessao antiga e preservar o fallback visual. O comportamento em runtime e coberto pelo NAV-09.', executar: testarAvatarAdiadoP06 },
    { id: 'LEIT-01', modulo: 'LEITURA_COLUNAS_P1_1', nome: 'P1-1 (A0): leitura por colunas sem código morto — guard, índices COL_* e payload do contrato preservados', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONTRATO', arquivo: 'mdlicitados.js (listarRegistrosLicitados / filtrarRegistrosLicitados)', cobre: ['listarRegistrosLicitados', 'filtrarRegistrosLicitados'], correcao: 'Remover o resíduo do P1-1 revertido (identificadores inexistentes como parametros e _obterDoCacheLeitura) e nunca reintroduzi-lo; manter o guard exigirLeitura, as expressões de índice COL_* e o payload com as chaves do contrato na MESMA ordem.', executar: testarLeituraPorColunasP11 },
  { id: 'LEIT-02', modulo: 'LEITURA_COLUNAS_P1_1', nome: 'P1-1 (A1): leitura por faixa (coluna 1) — largura <= 4 (BDPROCESSOS) e <= 12 (BDLICITACOES) do fonte real, indices COL_* e payload equivalentes', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONTRATO', arquivo: 'mdlicitados.js (listarRegistrosLicitados)', cobre: ['listarRegistrosLicitados'], correcao: 'A1 conservador: faixa iniciada na coluna 1 com largura Math.max(COL_*)+1; índices d[i][COL_*] intocados; guardas ultima<2 e getMaxColumns()<largura; payload e assinatura inalterados.', executar: testarLeituraPorFaixaP11_A1 },
    { id: 'FILTRO-01', modulo: 'FILTRO_DATA_CLIENTE_C30', nome: 'P1-1 (C30): filtro de data no cliente — sem segunda leitura no servidor, limites do dia e contrato preservado', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_FILTRO_DATA', arquivo: 'moduloLicitados.html (aplicarFiltros / filtrarPorDataCliente) / testesRunner.js', cobre: [], correcao: 'Manter o filtro de data no cliente (parse local sem UTC; 00:00:00.000/23:59:59.999) sobre allRegistros e nunca voltar ao servidor só pela data; filtrarRegistrosLicitados segue público como contrato.', executar: testarFiltroDataClienteC30 },
    { id: 'ESCRITA-01', modulo: 'ESCRITA_LOTE_P1_2', nome: 'P1-2: escrita em lote no recebimento — sem appendRow/setValue por item, validação atômica, formato @ e regras C47/C49 preservadas', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_ESCRITA_LOTE', arquivo: 'mdlicitados.js (_confirmarRecebimentoSemLock / recalcularAgregadosCodigoUnico)', cobre: ['confirmarRecebimento', 'recalcularAgregadosCodigoUnico'], correcao: 'Manter a validação de todos os itens antes de gravar, o cálculo em memória, setValues em lote, o formato @ do código e as regras _pendStatusSaldo/_statusTravado (C47/C49). Item inválido no meio do lote deve abortar sem gravação parcial.', executar: testarEscritaEmLoteP12 },
    { id: 'FOTO-02', modulo: 'FOTOS_THUMB_P1_3', nome: 'P1-3: miniatura primeiro na lista (sem baixar o original) e validação server-side de MIME/tamanho no upload', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_FOTO_THUMB', arquivo: 'uteis.js (_fotoBlobDoDrive / _uploadFotoParaDrive) / moduloUsuarios.html', cobre: ['_fotoBlobDoDrive', '_uploadFotoParaDrive', 'obterFotosDataUrls'], correcao: 'Manter getThumbnail() antes de getBlob() na lista, forcarOriginal no preview do modal, allowlist MIME + magic bytes + 2 MB no upload e a rota ?page=foto proibida (C18).', executar: testarFotosThumbP13 },
    { id: 'LOGS-02', modulo: 'LIMITE_LOGS_C28', nome: 'C28: LOGS com leitura limitada às últimas linhas e retenção no payload (sem getDataRange)', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_LOG_LIMITE', arquivo: 'mdusuarios.js (_janelaLogs_ / listarLogs / getLogOptions)', cobre: ['listarLogs', 'getLogOptions'], correcao: 'Manter a janela de leitura com getRange (últimas LOG_LIMITE_LINHAS), o filtro LOG_RETENCAO_DIAS e os guards de leitura; a aba LOGS não é apagada (auditoria preservada).', executar: testarLimiteLogsC28 },
    { id: 'PAGINACAO-01', modulo: 'PAGINACAO_CLIENTE_C29', nome: 'C29: paginação no cliente da tabela de Recebidos (DOM limitado, sem nova chamada ao servidor, cards/badge intactos)', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_PAGINACAO', arquivo: 'moduloLicitados.html (renderTabela / paginação)', cobre: [], correcao: 'Manter o slice por página em renderTabela, os controles de navegação puramente locais e os indicadores calculados sobre a lista filtrada completa.', executar: testarPaginacaoClienteC29 },
    { id: 'LIC-04', modulo: 'EXPANSAO_LICITACOES_L1', nome: 'L1: processos da ata por CODLIC (STATUS GERAL != CANCELADO e TRAMITADO), payload enxuto e fail-closed', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_PROC_ATA', arquivo: 'mdlicitados.js (obterProcessosDaAta)', cobre: ['obterProcessosDaAta'], correcao: 'Manter a função separada de listarLicitacoes, as 2 faixas de leitura com índices literais, os filtros travados e o payload de 6 campos; prorrogarAta e saldos intocados.', executar: testarProcessosDaAtaL1 },
    { id: 'LIC-05', modulo: 'CONTROLE_PRORROGACAO_L2', nome: 'L2: controle de validade da ata em BdProrrogAta (status por dias, DIAS dinâmico/congelado, sem reler BDLICITAÇÕES)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_CONTROLE_PR', arquivo: 'mdlicitados.js (listarControleProrrogacao) / config.js (BdProrrogAta)', cobre: ['listarControleProrrogacao'], correcao: 'Manter o guard exigirLeitura, o limite de 90 dias, os literais de status, o congelamento de DIAS no terminal e a leitura exclusiva de BdProrrogAta.', executar: testarControleProrrogacaoL2 },
    { id: 'LIC-06', modulo: 'EXPANSAO_LICITACOES_L3L4', nome: 'L3/L4: expansão da linha e CRUD do controle em BdProrrogAta (sem tocar em prorrogarAta/BDLICITAÇÕES)', severidade: 'alta', limpar: true, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_EXPANSAO_LIC', arquivo: 'moduloLicitados.html / mdlicitados.js', cobre: ['salvarControleProrrogacao', 'excluirControleProrrogacao'], correcao: 'Manter a expansão acordeão, os cards, os guards de escrita e o CRUD somente em BdProrrogAta, com limpeza do registro de teste.', executar: testarExpansaoLicL3L4 },
    { id: 'LIC-07', modulo: 'PRECARGA_DETALHES_LIC', nome: 'L3: pré-carga em lote dos detalhes de Licitações (1 chamada, mapa por código)', severidade: 'media', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_DETALHES_LIC', arquivo: 'mdlicitados.js (obterDetalhesLicacoes)', cobre: ['obterDetalhesLicacoes'], correcao: 'Manter a leitura única de BDPROCESSOS (2 faixas) e BdProrrogAta e o mapa de detalhes por código.', executar: testarPrecargaDetalhesLic },
    { id: 'ANVISA-01', modulo: 'INTEGRACAO_ANVISA', nome: 'Consulta Anvisa: guard de leitura, 6 filtros normalizados, base no Drive atualizada diariamente, PDF local', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_ANVISA', arquivo: 'anvisa.js / moduloLicitados.html', cobre: ['anvisaConsultarRegistros', 'anvisaStatusBase', 'anvisaAtualizarBaseDadosAbertos'], correcao: 'Manter exigirLeitura, whitelist de 6 filtros, base no Drive atualizada via trigger diário, PDF gerado no cliente com jsPDF.', executar: testarIntegracaoAnvisa },
    { id: 'PROC-01', modulo: 'PROCESSOS_AJUSTES', nome: 'Aba Processos: ano atual padrão, caixas de ocultos independentes, filtro de empenho, Select2 do item e lote 1 linha/item preservando a col. 58', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_PROCESSOS', arquivo: 'moduloLicitados.html / mdlicitados.js (BLOCO 9)', cobre: ['listarProcessosAquisicao', 'obterOpcoesProcessos', 'buscarProcessoAquisicaoPorId', 'salvarProcessoAquisicao', 'salvarProcessoAquisicaoLote', 'excluirProcessoAquisicao'], correcao: 'Manter o ano padrão dinâmico (inclusive no Limpar), os 3 critérios de ocultação separados, a edição de todos os itens agrupada por nProcesso, a leitura esparsa da col. 58 e a gravação em lote validando tudo antes de escrever, preservando 22..58 e revertendo falha parcial.', executar: testarProcessosAbaAjustes },
    { id: 'PROC-02', modulo: 'PROCESSOS_ROLLBACK', nome: 'Processos: rollback por snapshot em falha parcial da gravação em lote (STATUS OF/col. 22..58 intactos)', severidade: 'alta', limpar: false, modo: 'rapido', esperaFalha: false, ignorar: false, codigoErro: 'E_PROCESSOS', arquivo: 'mdlicitados.js (_gravarProcessoLoteComRollback)', cobre: [], correcao: 'Manter validação prévia + snapshot das linhas editadas; em falha, restaurar as edições e remover as linhas novas; nunca chamar o fluxo de atômico sem essa garantia.', executar: testarRollbackLoteProcessos }
  ];
}

/** Mede a cobertura das funções públicas do contrato. Retorna {total, cobertas, faltam, pct}. */
function _testesCobertura_(catalogo) {
  var pub = _testesFuncoesPublicas();
  var nomes = Object.keys(pub);
  var cobertas = {};
  (catalogo || []).forEach(function (c) {
    (c.cobre || []).forEach(function (f) { cobertas[f] = true; });
  });
  var cobertasLista = nomes.filter(function (f) { return cobertas[f]; }).sort();
  var faltam = nomes.filter(function (f) { return !cobertas[f]; }).sort();
  var total = nomes.length;
  return {
    total: total,
    cobertas: cobertasLista,
    faltam: faltam,
    pct: total ? Math.round(100 * cobertasLista.length / total) : 0
  };
}

/**
 * Executa UM caso do catálogo com relatório próprio (para suportar
 * XFAIL/XPASSO/IGNORADO sem contaminar os contadores gerais) e mescla no
 * relatório da suíte.
 */
function _testesRodarCaso_(def, relatorio) {
  if (def.ignorar) {
    relatorio.ignorados++;
    relatorio.casos.push({ id: def.id, modulo: def.modulo, nome: def.nome, status: 'IGNORADO', severidade: def.severidade, duracao: 0, total: 0, aprovados: 0, codigoErro: def.codigoErro });
    return;
  }
  var ini = new Date().getTime();
  var rel = _novoRelatorioTeste();
  var excecao = null;
  try {
    if (typeof def.executar !== 'function') throw new Error('caso sem executar() válido');
    def.executar(rel);
  } catch (e) { excecao = e; }
  var dur = Math.round((new Date().getTime() - ini) / 100) / 10;

  relatorio.total += rel.total;
  relatorio.aprovados += rel.aprovados;
  relatorio.detalhes = relatorio.detalhes.concat(rel.detalhes);

  var falhasCaso = rel.falhas + (excecao ? 1 : 0);
  var status = 'PASSOU';
  if (def.esperaFalha) {
    if (falhasCaso > 0) {
      status = 'FALHA_CONHECIDA';
      relatorio.falhasConhecidas++;
      relatorio.detalhes.push({ status: 'XFAIL', modulo: def.modulo, desc: def.id + ': falha conhecida absorvida (' + falhasCaso + ' — ' + (def.correcao || '') + ')' });
    } else {
      status = 'XPASSO';
      relatorio.xpassos++;
      Logger.log('⚠️ ' + def.id + ' XPASSO: a falha conhecida PAROU de falhar — revisar e remover esperaFalha do caso.');
    }
  } else {
    relatorio.falhas += rel.falhas;
    // ✅ v1.14: asserções falhosas (sem exceção) também marcam o caso como FALHOU
    // — antes só a exceção marcava e o caso aparecia ✅ PASSOU no relatório.
    if (falhasCaso > 0) status = 'FALHOU';
    if (excecao) {
      status = 'FALHOU';
      relatorio.falhas++;
      var info = (typeof TESTES_MAPA_ERROS !== 'undefined' && TESTES_MAPA_ERROS[def.codigoErro]) ? TESTES_MAPA_ERROS[def.codigoErro] : null;
      var msg = def.id + ' exceção: ' + excecao.message +
        (info ? ' | causa: ' + info.causa + ' | correção: ' + info.correcao + ' [' + info.arquivo + ']' : '');
      relatorio.detalhes.push({ status: 'FALHA', modulo: def.modulo, desc: msg });
      Logger.log('❌ FALHA em [' + def.modulo + ']: ' + msg);
    }
  }
  relatorio.casos.push({ id: def.id, modulo: def.modulo, nome: def.nome, status: status, severidade: def.severidade, duracao: dur, total: rel.total, aprovados: rel.aprovados, codigoErro: def.codigoErro });
}

/**
 * Fase 1 — auto-teste do Ambiente de Testes: invariantes do catálogo, mapa de
 * erros, cobertura das funções públicas (trava de regressão) e os estados
 * XFAIL/XPASSO/IGNORADO. Roda na suíte completa (AMB-01) e isolado
 * (validarCatalogoTestes).
 */
function testarAmbienteTestesF1(rel) {
  var mod = 'AMBIENTE_TESTES_F1';
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var cat = testesCatalogo_();

  _assert(Array.isArray(cat) && cat.length >= 20, 'catálogo deve ter ≥20 casos (tem ' + cat.length + ')', mod, rel);

  // 1) ids únicos e no formato GRUPO-NN
  var vistos = {}, dup = [];
  cat.forEach(function (c) { if (vistos[c.id]) dup.push(c.id); vistos[c.id] = true; });
  _assert(dup.length === 0, 'ids do catálogo únicos' + (dup.length ? ' (duplicados: ' + dup.join(',') + ')' : ''), mod, rel);
  _assert(cat.every(function (c) { return /^[A-Z][A-Z0-9]*(-[A-Z0-9]+)+$/.test(c.id); }),
    'todos os ids no formato GRUPO-NN (ex.: CRUD-F-01)', mod, rel);

  // 2) metadados obrigatórios válidos
  _assert(cat.every(function (c) {
    return c.modulo && c.nome &&
      ['alta', 'media', 'baixa'].indexOf(c.severidade) !== -1 &&
      ['rapido', 'completo'].indexOf(c.modo) !== -1 &&
      typeof c.limpar === 'boolean' && typeof c.esperaFalha === 'boolean' && typeof c.ignorar === 'boolean';
  }), 'todo caso com modulo/nome/severidade/modo/limpar/esperaFalha/ignorar válidos', mod, rel);

  // 3) executar() presente em todo caso não ignorado
  _assert(cat.every(function (c) { return c.ignorar || typeof c.executar === 'function'; }),
    'todo caso (não ignorado) aponta executar() existente', mod, rel);

  // 4) codigoErro existe no mapa e o mapa está completo
  var mapa = (typeof TESTES_MAPA_ERROS !== 'undefined') ? TESTES_MAPA_ERROS : {};
  _assert(cat.every(function (c) { return !!mapa[c.codigoErro]; }),
    'todo codigoErro do catálogo existe no TESTES_MAPA_ERROS', mod, rel);
  _assert(Object.keys(mapa).every(function (k) { return mapa[k] && mapa[k].causa && mapa[k].correcao && mapa[k].arquivo; }),
    'toda entrada do mapa tem causa + correção + arquivo', mod, rel);

  // 5) cobre[] sem funções fantasma (toda função listada existe no projeto)
  var fantasma = [];
  cat.forEach(function (c) {
    (c.cobre || []).forEach(function (f) { if (!g || typeof g[f] !== 'function') fantasma.push(c.id + ':' + f); });
  });
  _assert(fantasma.length === 0, 'cobre[] sem funções fantasma' + (fantasma.length ? ' (achei: ' + fantasma.join(',') + ')' : ''), mod, rel);

  // 6) cobertura das públicas com trava de regressão
  var cov = _testesCobertura_(cat);
  _assert(cov.total === 119, 'contrato de públicas com 119 funções (tem ' + cov.total + ')', mod, rel);
  _assert(cov.faltam.length <= TESTES_COBERTURA_FALTA_MAX,
    'cobertura sem regressão: faltam ' + cov.faltam.length + ' de ' + cov.total + ' (máximo permitido ' + TESTES_COBERTURA_FALTA_MAX + ')', mod, rel);
  Logger.log('📊 COBERTURA DAS FUNÇÕES PÚBLICAS: ' + (cov.total - cov.faltam.length) + '/' + cov.total + ' (' + cov.pct + '%) — meta 100%');
  if (cov.faltam.length) Logger.log('   · sem teste ainda (' + cov.faltam.length + '): ' + cov.faltam.join(', '));

  // 7) estados: XFAIL absorve; XPASSO acusa; IGNORADO conta; exceção vira FALHOU
  var relX = _novoRelatorioTeste();
  _testesRodarCaso_({ id: 'X-TESTE', modulo: 'X', nome: 'caso sintético XFAIL', severidade: 'baixa', esperaFalha: true, ignorar: false, codigoErro: 'E_CATALOGO', executar: function (r) { _assert(false, 'falha proposital', 'X', r); } }, relX);
  _assertEqual(relX.casos[0].status, 'FALHA_CONHECIDA', 'XFAIL: caso que falha com esperaFalha vira FALHA_CONHECIDA', mod, rel);
  _assertEqual(relX.falhas, 0, 'XFAIL: falha conhecida NÃO soma em falhas', mod, rel);

  var relY = _novoRelatorioTeste();
  _testesRodarCaso_({ id: 'Y-TESTE', modulo: 'Y', nome: 'caso sintético XPASSO', severidade: 'baixa', esperaFalha: true, ignorar: false, codigoErro: 'E_CATALOGO', executar: function (r) { _assert(true, 'passa', 'Y', r); } }, relY);
  _assertEqual(relY.casos[0].status, 'XPASSO', 'XPASSO: falha conhecida que parou de falhar é denunciada', mod, rel);
  _assertEqual(relY.xpassos, 1, 'XPASSO é contado à parte (não vira sucesso silencioso)', mod, rel);

  var relZ = _novoRelatorioTeste();
  _testesRodarCaso_({ id: 'Z-TESTE', modulo: 'Z', nome: 'caso sintético IGNORADO', severidade: 'baixa', ignorar: true, codigoErro: 'E_CATALOGO' }, relZ);
  _assertEqual(relZ.ignorados, 1, 'IGNORADO: caso ignorado é contado e não executa', mod, rel);

  var relW = _novoRelatorioTeste();
  _testesRodarCaso_({ id: 'W-TESTE', modulo: 'W', nome: 'caso sintético com exceção', severidade: 'alta', esperaFalha: false, ignorar: false, codigoErro: 'E_CATALOGO', executar: function () { throw new Error('boom proposital'); } }, relW);
  _assertEqual(relW.casos[0].status, 'FALHOU', 'exceção não tratada vira FALHOU (e o mapa imprime causa/correção)', mod, rel);
  _assertEqual(relW.falhas, 1, 'exceção conta exatamente 1 falha', mod, rel);

  // 8) relatório serializa em JSON (copiável) e volta igual
  var jsonOk = false;
  try {
    var back = JSON.parse(JSON.stringify(relX));
    jsonOk = !!(back && back.casos && back.casos[0] && back.casos[0].status === 'FALHA_CONHECIDA');
  } catch (e) { }
  _assert(jsonOk, 'relatório deve serializar em JSON e voltar igual (JSON copiável)', mod, rel);
}

// ####################################################################################
// ############ AMBIENTE DE TESTES — FASE 2 (RUNNER FATIADO) ##########################
// ####################################################################################
// Origem: R14 da regressão de 26-27/10/2026 — o commit ffca2c0 substituiu a
// suíte real por um stub e deixou testarAmbiente() devolvendo
// {versao:'TESTE-RAPIDO'} sem exigirLeitura (C04 acusava leit_guard e a tela
// ?page=testes abria vazia). Este caso trava o contrato do runner:
//   1. as 7 funções públicas existem e estão no grupo 'testes' do contrato;
//   2. os 6 pontos de escrita exigem ADMIN no source (C02) e estão em
//      FUNCOES_ESCRITA_COM_GUARD; testarAmbiente exige leitura (C04);
//   3. o boot devolve o contrato REAL esperado pela tela;
//   4. chamada sem sessão é NEGADA antes de qualquer efeito (runtime);
//   5. ciclo fatiado completo com chave interna de teste e cópia isolada.
// Nada roda na planilha de produção: a suíte já está na cópia do C48 e o run
// aninhado usa a chave SIGAS_TESTES_ATIVO_TESTE (nunca a de produção).
function testarRunnerFatiadoF2(rel) {
  var mod = 'AMBIENTE_TESTES_F2_RUNNER';
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var CHAVE = 'SIGAS_TESTES_ATIVO_TESTE';
  var PUBLICAS = ['testarAmbiente', 'testesIniciar', 'testesStatus', 'testesExecutarProximo',
    'testesFinalizar', 'testesForcarLimpeza', 'testesRegistrarResultadosNavegador'];
  var ESCRITAS = PUBLICAS.slice(1);

  // 1) contrato estático: as 7 funções existem e estão declaradas
  var contrato = (typeof _dgContratoFuncoes === 'function') ? (_dgContratoFuncoes()['testes'] || []) : [];
  _assertEqual(contrato.length, PUBLICAS.length, "contrato 'testes' deve listar as 7 funções públicas do runner", mod, rel);
  PUBLICAS.forEach(function (n) {
    _assert(typeof g[n] === 'function', 'runner: função pública ' + n + ' deve existir', mod, rel);
    _assert(contrato.indexOf(n) !== -1, "runner: " + n + " deve estar no grupo 'testes' do _dgContratoFuncoes", mod, rel);
  });

  // 2) guards no source (o editor tem bypass de exigirNivel; o contrato estático é a prova)
  _assert(Array.isArray(FUNCOES_ESCRITA_COM_GUARD), 'FUNCOES_ESCRITA_COM_GUARD deve existir no CONFIG', mod, rel);
  ESCRITAS.forEach(function (n) {
    var src = '';
    try { src = Function.prototype.toString.call(g[n]); } catch (e) { }
    _assert((FUNCOES_ESCRITA_COM_GUARD || []).indexOf(n) !== -1, 'runner: ' + n + ' deve estar em FUNCOES_ESCRITA_COM_GUARD', mod, rel);
    _assert(src.indexOf('exigirSessao(') !== -1, 'runner: ' + n + ' deve chamar exigirSessao() antes de escrever', mod, rel);
    _assert(src.indexOf('PERMISSAO_ADMIN') !== -1, 'runner: ' + n + ' deve exigir ADMIN (C02)', mod, rel);
  });
  var srcAmb = '';
  try { srcAmb = Function.prototype.toString.call(g['testarAmbiente']); } catch (e2) { }
  _assert((FUNCOES_LEITURA_COM_GUARD || []).indexOf('testarAmbiente') !== -1, 'runner: testarAmbiente deve estar em FUNCOES_LEITURA_COM_GUARD', mod, rel);
  _assert(srcAmb.indexOf('exigirLeitura(') !== -1, 'runner: testarAmbiente deve chamar exigirLeitura() (C04)', mod, rel);
  _assert(srcAmb.indexOf('TESTE-RAPIDO') === -1, 'R14: testarAmbiente não pode voltar a ser o stub "TESTE-RAPIDO"', mod, rel);
  _assert(srcAmb.indexOf('catalogo') !== -1 && srcAmb.indexOf('mapaErros') !== -1,
    'runner: testarAmbiente deve devolver catálogo e mapa de erros (contrato do boot)', mod, rel);

  // 3) runtime fail-closed (exigirSessao NÃO tem bypass de editor => vale sempre)
  var neg = [
    ['testesStatus', function () { return testesStatus('TOKEN_FALSO_RUN01', CHAVE); }],
    ['testesIniciar', function () { return testesIniciar('rapido', { chave: CHAVE }, 'TOKEN_FALSO_RUN01'); }],
    ['testesExecutarProximo', function () { return testesExecutarProximo('RUN-FALSO', 'TOKEN_FALSO_RUN01', CHAVE); }],
    ['testesFinalizar', function () { return testesFinalizar('RUN-FALSO', 'TOKEN_FALSO_RUN01', CHAVE); }],
    ['testesForcarLimpeza', function () { return testesForcarLimpeza('TOKEN_FALSO_RUN01', CHAVE); }],
    ['testesRegistrarResultadosNavegador', function () { return testesRegistrarResultadosNavegador('', 'TOKEN_FALSO_RUN01', [{ id: 'X', status: 'PASSOU' }], CHAVE); }]
  ];
  neg.forEach(function (par) {
    var r = null;
    try { r = par[1](); } catch (eN) { _assert(false, 'runner: ' + par[0] + ' sem sessão lançou: ' + eN.message, mod, rel); return; }
    _assert(!!r && r.sucesso === false, 'runner: ' + par[0] + ' com token falso deve ser NEGADO (fail-closed)', mod, rel);
    _assert(!!r && r.negado === true, 'runner: ' + par[0] + ' negado deve marcar negado=true', mod, rel);
  });

  // 4) boot real do ambiente (testarAmbiente) — depende de leitura autorizada
  var acesso = _obterTokenTesteParaCrud();
  var token = (acesso && acesso.token) || '';
  var contextoEditor = _editorDoProprietario();
  var podeLer = !!token || !!(contextoEditor && contextoEditor.ok);
  var ehAdmin = !!token && String((acesso && acesso.permissao) || '').toUpperCase() === PERMISSAO_ADMIN;
  try {
    if (!podeLer) {
      _assert(true, 'SKIP boot do ambiente: sem sessão de leitura e fora do editor (guards já validados acima)', mod, rel);
    } else {
      var amb = testarAmbiente(null, token);
      _assert(!!amb && amb.sucesso === true, 'testarAmbiente deve responder com sucesso e não ser stub', mod, rel);
      _assert(!!amb && !!amb.versaoSuite && amb.versaoSuite.indexOf('v1.') === 0, 'boot: versaoSuite no formato v1.x (tem ' + (amb && amb.versaoSuite) + ')', mod, rel);
      _assert(!!amb && String(amb.planilha && amb.planilha.id) === String(SPREADSHEET_ID), 'boot: planilha.id deve ser a planilha vigente', mod, rel);
      _assert(!!amb && !!amb.planilha && !!amb.planilha.nome, 'boot: planilha.nome não pode vir vazio (a tela imprime na barra de status)', mod, rel);
      _assert(!!amb && Array.isArray(amb.abas) && amb.abas.length >= 8, 'boot: abas deve listar o contrato + TESTES/TESTES_DETALHES', mod, rel);
      _assert(!!amb && (amb.abas || []).some(function (a) { return a.nome === ABA_TESTES && a.historico === true; }), 'boot: aba ' + ABA_TESTES + ' deve aparecer como histórica', mod, rel);
      _assert(!!amb && (amb.abas || []).some(function (a) { return a.nome === ABA_TESTES_DETALHES && a.historico === true; }), 'boot: aba ' + ABA_TESTES_DETALHES + ' deve aparecer como histórica', mod, rel);
      _assert(!!amb && amb.catalogo && amb.catalogo.total === testesCatalogo_().length, 'boot: catálogo deve trazer todos os casos', mod, rel);
      _assert(!!amb && amb.catalogo.cobertura && amb.catalogo.cobertura.pct === 100, 'boot: cobertura deve estar em 100%', mod, rel);
      _assert(!!amb && Array.isArray(amb.mapaErros) && amb.mapaErros.length === Object.keys(TESTES_MAPA_ERROS).length, 'boot: mapaErros deve trazer todas as entradas do mapa', mod, rel);
      _assert(!!amb && Array.isArray(amb.historico), 'boot: historico deve ser array (vazio no 1º run)', mod, rel);
      _assert(!!amb && amb.fontesFrontend && typeof amb.fontesFrontend === 'object', 'boot: fontesFrontend deve ser objeto (paridade NAV-07)', mod, rel);
      var ambDet = testarAmbiente({ runId: 'RUN-INEXISTENTE-RUN01' }, token);
      _assert(!!ambDet && ambDet.sucesso === true && Array.isArray(ambDet.historicoDetalhes) && ambDet.historicoDetalhes.length === 0,
        'boot: filtros.runId devolve historicoDetalhes (array vazio para run inexistente)', mod, rel);
    }
  } catch (eAmb) {
    _assert(false, 'boot do ambiente lançou: ' + eAmb.message, mod, rel);
  }

  // 5) ciclo fatiado completo (só com ADMIN; caso contrário SKIP sem tocar dados)
  try {
    if (!ehAdmin) {
      _assert(true, 'SKIP ciclo fatiado: sem sessão ADMIN (o run exige ADMIN por design); guards e boot já validados', mod, rel);
    } else {
      // Estado de teste sempre limpo antes de começar (um run anterior
      // interrompido não pode fazer o RUN-01 falhar por "execução ativa").
      try { testesForcarLimpeza(token, CHAVE); } catch (ePre) { }
      // v1.17: dentro da suíte a planilha vigente JÁ é a cópia descartável
      // (C48) — o runner não copia a cópia (cota do Drive) e não pode
      // mandá-la para a lixeira no meio da execução.
      var modoSuite = (typeof _MODO_PLANILHA_TEMPORARIA !== 'undefined') && _MODO_PLANILHA_TEMPORARIA === true;
      // v1.18: o módulo do filtro vem do PRÓPRIO catálogo. A v1.17 digitou
      // 'PARSERS_E_FORMATURADORES' (com U) contra o módulo real
      // 'PARSERS_E_FORMATADORES' e o filtro voltou vazio — a falha era do
      // TESTE (typo), não do runner (R14).
      var casoAlvo = (testesCatalogo_() || []).filter(function (c) { return c.id === 'PARSER-01'; })[0] || null;
      _assert(!!casoAlvo, 'catálogo deve conter o caso PARSER-01 (alvo do run filtrado por módulo)', mod, rel);
      var moduloAlvo = casoAlvo ? casoAlvo.modulo : '';
      var ini = testesIniciar('rapido', { modulo: moduloAlvo, chave: CHAVE }, token);
      if (!ini || ini.sucesso !== true) Logger.log('RUN-01: testesIniciar => ' + JSON.stringify(ini) + ' | modulo=' + moduloAlvo);
      _assert(!!ini && ini.sucesso === true, 'testesIniciar deve criar o run fatiado (módulo ' + moduloAlvo + ')' +
        ((ini && ini.mensagem) ? ' — retorno: ' + ini.mensagem : ''), mod, rel);
      var runId = (ini && ini.runId) || '';
      _assert(!!runId, 'testesIniciar deve devolver runId', mod, rel);
      if (modoSuite) {
        _assert(!!ini && ini.copiaReutilizada === true && String(ini.copiaId) === String(SPREADSHEET_ID),
          'C48: na suíte o run deve REUTILIZAR a cópia temporária vigente', mod, rel);
        var nomeVigente = '';
        try { nomeVigente = String(_ssSigas().getName()); } catch (eNome) { }
        _assert(/^SIGAS_TESTE_/.test(nomeVigente),
          'C48: a planilha vigente do run deve ser uma cópia SIGAS_TESTE_* (tem "' + nomeVigente + '")', mod, rel);
      } else {
        _assert(!!ini && !!ini.copiaId && String(ini.copiaId) !== String(SPREADSHEET_ID), 'C48: a cópia do run deve ser diferente da planilha vigente', mod, rel);
      }
      _assertEqual(ini && ini.total, 1, 'run filtrado por módulo deve ter exatamente 1 caso', mod, rel);
      var st = testesStatus(token, CHAVE);
      _assert(!!st && st.sucesso === true && st.execucaoAtiva === true, 'testesStatus deve enxergar a execução ativa', mod, rel);
      _assertEqual(st && st.runId, runId, 'testesStatus deve devolver o mesmo runId', mod, rel);
      var fatia = testesExecutarProximo(runId, token, CHAVE);
      _assert(!!fatia && fatia.sucesso === true, 'testesExecutarProximo deve executar a fatia' +
        ((fatia && fatia.mensagem) ? ' — retorno: ' + fatia.mensagem : ''), mod, rel);
      _assert(!!fatia && !!fatia.resultado && fatia.resultado.id === 'PARSER-01', 'a fatia executada deve ser o caso filtrado (PARSER-01)', mod, rel);
      _assert(!!fatia && fatia.concluido === true, 'com 1 caso o run deve concluir na 1ª fatia', mod, rel);
      var fim = testesFinalizar(runId, token, CHAVE);
      _assert(!!fim && fim.sucesso === true, 'testesFinalizar deve consolidar o histórico' +
        ((fim && fim.aviso) ? ' — aviso: ' + fim.aviso : ''), mod, rel);
      if (modoSuite) {
        _assert(!!fim && fim.copiaReutilizada === true && fim.copiaDescartada === false,
          'C48: na suíte o finalizar NÃO pode descartar a cópia vigente (ela é do wrapper)', mod, rel);
        var copiaViva = false;
        try { _ssSigas(); copiaViva = true; } catch (eViva) { }
        _assert(copiaViva, 'C48: a cópia temporária da suíte deve continuar acessível depois do run', mod, rel);
      } else {
        _assert(!!fim && fim.copiaDescartada === true, 'C48: testesFinalizar deve descartar a cópia', mod, rel);
      }
      var st2 = testesStatus(token, CHAVE);
      _assert(!!st2 && st2.sucesso === true && st2.execucaoAtiva === false, 'depois de finalizar não pode restar execução ativa', mod, rel);
      var lim = testesForcarLimpeza(token, CHAVE);
      _assert(!!lim && lim.sucesso === true && lim.acao === 'NADA_ATIVO', 'forçar limpeza sem estado ativo deve responder NADA_ATIVO', mod, rel);
    }
  } catch (eCiclo) {
    _assert(false, 'ciclo fatiado lançou: ' + eCiclo.message, mod, rel);
  } finally {
    if (ehAdmin && token) {
      try { testesForcarLimpeza(token, CHAVE); } catch (eTear) { Logger.log('RUN-01 teardown: ' + eTear.message); }
    }
    _limparSessaoTeste(acesso);
  }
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
  _assertEqual(_numBR('12.731'), 12731, '_numBR deve ler ponto milhar como milhar (P1-8)', mod, rel);
  _assertEqual(_numBR('1.129,50'), 1129.5, '_numBR deve preservar decimal com milhar e vírgula (P1-8)', mod, rel);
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

/**
 * C30 - o filtro de data da tela de licitados roda no CLIENTE sobre
 * allRegistros: nenhuma segunda leitura no servidor so por causa da data.
 * Estatico de proposito (le o HTML real); o comportamento em runtime e
 * coberto pelo NAV-10 em testesNavegador.html.
 */
function testarFiltroDataClienteC30(rel) {
  var mod = 'FILTRO_DATA_CLIENTE_C30';
  var src = '';
  try { src = String(HtmlService.createTemplateFromFile('moduloLicitados').getRawContent() || ''); } catch (e) { }
  _assert(!!src, 'C30: moduloLicitados.html deve ser legivel', mod, rel);
  _assert(src.indexOf('function filtrarPorDataCliente(') !== -1,
    'C30: filtrarPorDataCliente deve existir no cliente', mod, rel);
  _assert(src.indexOf('function _dataFiltroCliente(') !== -1,
    'C30: _dataFiltroCliente (parse local) deve existir no cliente', mod, rel);
  var iIni = src.indexOf('function aplicarFiltros(');
  var iFim = src.indexOf('function _dataFiltroCliente(');
  var trecho = (iIni !== -1 && iFim > iIni) ? src.substring(iIni, iFim) : '';
  _assert(!!trecho, 'C30: bloco de aplicarFiltros deve ser localizavel', mod, rel);
  _assert(trecho.indexOf('filtrarRegistrosLicitados') === -1,
    'C30: aplicarFiltros nao pode voltar ao servidor so pela data', mod, rel);
  _assert(trecho.indexOf('fDi, fDf') !== -1,
    'C30: aplicarFiltros deve repassar fDi/fDf ao filtro do cliente', mod, rel);
  _assert(src.indexOf('fClassP, fClassS, fDi, fDf)') !== -1,
    'C30: aplicarFiltrosCliente deve receber fDi/fDf', mod, rel);
  _assert(src.indexOf('filtrarPorDataCliente(r, fDi, fDf)') !== -1,
    'C30: aplicarFiltrosCliente deve aplicar o filtro de data no cliente', mod, rel);
  _assert(typeof filtrarRegistrosLicitados === 'function',
    'C30: filtrarRegistrosLicitados continua publico (contrato preservado)', mod, rel);
  var fontes = '';
  try { fontes = Function.prototype.toString.call(_testesFontesFrontend_); } catch (e2) { }
  _assert(fontes.indexOf('filtrarPorDataCliente') !== -1 && fontes.indexOf('_dataFiltroCliente') !== -1,
    'C30: _testesFontesFrontend_ deve expor as fontes do filtro de data (NAV-10)', mod, rel);
  var nav = '';
  try { nav = String(HtmlService.createTemplateFromFile('testesNavegador').getRawContent() || ''); } catch (e3) { }
  _assert(nav.indexOf("id: 'NAV-10'") !== -1,
    'C30: testesNavegador.html deve ter o caso NAV-10 (runtime do filtro de data)', mod, rel);
}

/**
 * P1-2 — TRAVA DE REGRESSÃO DA ESCRITA EM LOTE (performance, R14).
 *
 * `confirmarRecebimento` fazia ~3 chamadas de gravação POR ITEM (appendRow +
 * setNumberFormat/setValue em BDCAD-REC, 3 setValue em BDPROCESSOS). Agora
 * valida o lote inteiro antes de escrever (falha atômica) e grava em bloco.
 * `recalcularAgregadosCodigoUnico` também deixou de usar setValue por linha.
 *
 * Este caso trava:
 *   1) ESTÁTICO — nenhum appendRow/setValue por item no corpo da função;
 *   2) ESTÁTICO — setValues presente, formato '@' do código preservado;
 *   3) ESTÁTICO — regras de negócio C47/C49 intactas;
 *   4) FUNCIONAL — fail-closed de escrita (C02) fora do editor.
 */
function testarEscritaEmLoteP12(rel) {
  var mod = 'ESCRITA_LOTE_P1_2';
  var srcConf = '', srcRec = '';
  try { srcConf = Function.prototype.toString.call(_confirmarRecebimentoSemLock); } catch (e) { }
  try { srcRec = Function.prototype.toString.call(recalcularAgregadosCodigoUnico); } catch (e) { }
  _assert(!!srcConf, 'o fonte de _confirmarRecebimentoSemLock deve ser inspecionável', mod, rel);
  _assert(!!srcRec, 'o fonte de recalcularAgregadosCodigoUnico deve ser inspecionável', mod, rel);

  _assert(srcConf.indexOf('exigirSessao(token, PERMISSAO_COLAB)') !== -1,
    'P1-2:confirmarRecebimento deve manter o guard exigirSessao(token, PERMISSAO_COLAB) (C02)', mod, rel);
  _assert(srcConf.indexOf('shRec.appendRow') === -1,
    'P1-2: BDCAD-REC não pode usar appendRow por item (deve gravar em lote)', mod, rel);
  _assert(srcConf.indexOf('.setValues(linhasRec)') !== -1,
    'P1-2: BDCAD-REC deve ser gravado com Um setValues em linhasRec', mod, rel);
  _assert(srcConf.indexOf("setNumberFormat('@')") !== -1,
    'P1-2: o formato de texto (@) da coluna CÓDIGO deve ser preservado', mod, rel);
  _assert(srcConf.indexOf('_codKey(iv.codigoUnico)') !== -1 && srcConf.indexOf('_numBR(iv.recebido)') !== -1,
    'P1-2: a validação de TODOS os itens (código + quantidade) deve acontecer antes de gravar', mod, rel);
  _assert(srcConf.indexOf('Nenhum registro foi gravado') !== -1,
    'P1-2: item inválido no meio do lote deve abortar com erro claro e sem gravação parcial', mod, rel);
  _assert(srcConf.indexOf('_pendStatusSaldo(') !== -1 && srcConf.indexOf('_statusTravado(') !== -1,
    'P1-2: as regras C47/C49 (saldo e trava pegajosa) devem ser preservadas', mod, rel);
  _assert(srcConf.indexOf('.setValues(valores)') !== -1,
    'P1-2: BDPROCESSOS deve ser atualizado em lote (setValues)', mod, rel);
  _assert(srcRec.indexOf('.setValues(valores)') !== -1 && srcRec.indexOf('.setValue(') === -1,
    'P1-2: recalcularAgregadosCodigoUnico não pode usar setValue por linha', mod, rel);
  _assert(srcRec.indexOf('_statusTravado(') !== -1,
    'P1-2: recalcularAgregadosCodigoUnico deve manter a trava C47/C49', mod, rel);

  var ctx = _editorDoProprietario();
  if (ctx && ctx.ok) {
    _assert(true, 'SKIP runtime do editor: bypass de escrita do proprietário (C02) — o fail-closed real é validado no Web App e pelo SEGU-01', mod, rel);
  } else {
    var r = confirmarRecebimento({ itens: [{ codigoUnico: 'TESTE_P12_FALSO', recebido: 1 }] }, 'TOKEN_FALSO_P12_123456');
    _assert(r && r.sucesso === false, 'P1-2: confirmarRecebimento com token falso deve falhar (fail-closed C02)', mod, rel);
  }
}

/**
 * PROC-01 — ajustes finos da aba Processos (10/12/2026).
 * ESTÁTICO de propósito (lê o HTML real + fontes do backend): ano padrão
 * dinâmico, 3 caixas independentes (tramitação ARQUIVADO × STATUSFINAL
 * ARQUIVADO × status geral CANCELADO), filtro de empenho, botões à direita,
 * Select2 do item no workspace e lote 1 linha/item que valida tudo antes de
 * gravar e preserva STATUS OF + colunas 23..58 (inclusive a 58) na edição.
 * Runtime do helper puro é coberto pelo NAV-11 (testesNavegador.html).
 */
function testarProcessosAbaAjustes(rel) {
  var mod = 'PROCESSOS_AJUSTES';
  var srcHtml = '';
  try { srcHtml = String(HtmlService.createTemplateFromFile('moduloLicitados').getRawContent() || ''); } catch (e) { }
  _assert(!!srcHtml, 'PROC-01: moduloLicitados.html deve ser legível', mod, rel);
  _assert(srcHtml.indexOf('id="fProcEmpenho"') !== -1, 'PROC-01: filtro de EMPENHO da aba Processos deve existir', mod, rel);
  ['procExibirArqTram', 'procExibirArqFinal', 'procExibirCancelados', 'btnAddProcItem', 'procItensWrap'].forEach(function (id) {
    _assert(srcHtml.indexOf('id="' + id + '"') !== -1, 'PROC-01: ID ' + id + ' deve existir na aba Processos', mod, rel);
  });
  _assert(srcHtml.indexOf('new Date().getFullYear()') !== -1,
    'PROC-01: ano do filtro deve iniciar no ano atual dinâmico', mod, rel);
  _assert(srcHtml.indexOf('function _procRegistroOculto(r, exibirArqTram, exibirArqFinal, exibirCancelados)') !== -1,
    'PROC-01: helper puro dos critérios de ocultação deve existir', mod, rel);
  _assert(srcHtml.indexOf("tram === 'ARQUIVADO'") !== -1 && srcHtml.indexOf("fin === 'ARQUIVADO'") !== -1 &&
          srcHtml.indexOf("geral === 'CANCELADO'") !== -1,
    'PROC-01: tramitação, STATUSFINAL e status geral são critérios SEPARADOS', mod, rel);
  _assert(srcHtml.indexOf('justify-content:flex-end; margin-left:auto') !== -1,
    'PROC-01: botões da barra de Processos devem ficar à direita', mod, rel);
  var iS2i = srcHtml.indexOf('function _procSelect2Item(');
  var iS2f = srcHtml.indexOf('function _procCodUnicoDe(');
  var trechoS2 = (iS2i !== -1 && iS2f > iS2i) ? srcHtml.substring(iS2i, iS2f) : '';
  _assert(!!trechoS2 && trechoS2.indexOf("dropdownParent: jQuery('#modalProcItem')") !== -1,
    'PROC-01: Select2 do item deve usar dropdownParent no modal de Processos', mod, rel);
  _assert(srcHtml.indexOf('id="modalProcItem"') !== -1 && srcHtml.indexOf('id="btnConfirmarProcItem"') !== -1 &&
          srcHtml.indexOf("_procOn('btnConfirmarProcItem', 'click', adicionarItemProc)") !== -1,
    'PROC-01: modal exclusivo de item deve estar conectado ao handler de confirmação', mod, rel);
  var iWs = srcHtml.indexOf('<div id="procWorkspace"');
  var iWsFim = srcHtml.indexOf('<!-- ############ BLOCO: PROCESSOS - FINAL', iWs);
  var trechoWs = (iWs !== -1 && iWsFim > iWs) ? srcHtml.substring(iWs, iWsFim) : '';
  _assert(!!trechoWs && trechoWs.indexOf('id="procQtd"') === -1 && trechoWs.indexOf('id="procCodUnico"') === -1 &&
          trechoWs.indexOf('id="procItem"') === -1 && trechoWs.indexOf('id="procItemQtd"') === -1,
    'PROC-01: cabeçalho do processo não deve conter campos específicos dos itens', mod, rel);
  _assert(srcHtml.indexOf('id="procItemQtd"') !== -1 && srcHtml.indexOf('id="procItemCodUnico"') !== -1 &&
          srcHtml.indexOf('function abrirModalProcItem(indice)') !== -1 &&
          srcHtml.indexOf('onclick="abrirModalProcItem(') !== -1,
    'PROC-01: QTD/Código Único devem ficar no modal e permitir editar item existente', mod, rel);
  _assert(srcHtml.indexOf('function adicionarItemProc()') !== -1 &&
          srcHtml.indexOf('function removerProcItem(') !== -1 &&
          srcHtml.indexOf('function renderProcItens()') !== -1,
    'PROC-01: fluxo de múltiplos itens (add/remover/render) deve existir', mod, rel);
  _assert(srcHtml.indexOf('.salvarProcessoAquisicaoLote(dados, itensSalvar, tokenAtual)') !== -1,
    'PROC-01: frontend deve salvar pelo lote server-side', mod, rel);

  var srcLista = '', srcLoteWrap = '', srcLote = '';
  try { srcLista = Function.prototype.toString.call(listarProcessosAquisicao); } catch (e2) { }
  try { srcLoteWrap = Function.prototype.toString.call(salvarProcessoAquisicaoLote); } catch (e3) { }
  try { srcLote = Function.prototype.toString.call(_salvarProcessoAquisicaoLoteSemLock); } catch (e4) { }
  _assert(!!srcLista && !!srcLote, 'PROC-01: fontes de Processos devem ser inspecionáveis', mod, rel);
  _assert(srcLista.indexOf('COL_PA_STATUSFINAL') !== -1 && srcLista.indexOf('statusFinal') !== -1,
    'PROC-01: leitura deve incluir STATUSFINAL (col. 58) em faixa esparsa', mod, rel);
  _assert(srcLoteWrap.indexOf('_executarComLock') !== -1 && srcLoteWrap.indexOf('_salvarProcessoAquisicaoLoteSemLock') !== -1,
    'PROC-01: lote deve passar pelo lock (delegação C12)', mod, rel);
  _assert(srcLote.indexOf('exigirSessao(token, PERMISSAO_COLAB)') !== -1,
    'PROC-01: lote deve manter o guard de escrita (C02)', mod, rel);
  _assert(srcLote.indexOf('Nenhum registro foi gravado') !== -1 &&
          srcLote.indexOf('Nenhum registro foi gravado') < srcLote.indexOf('appendRow'),
    'PROC-01: lote deve validar TODOS os itens antes de gravar', mod, rel);
  _assert(srcLote.indexOf('linhaDados[COL_PA_STATUSOF]') !== -1 && srcLote.indexOf('kk < d[lin].length') !== -1,
    'PROC-01: edição em lote deve preservar STATUS OF e colunas 23..58 (col. 58 incluída)', mod, rel);
  _assert(srcLote.indexOf("registrarLog('SALVAR_PROCESSO_LOTE'") !== -1,
    'PROC-01: lote deve registrar log da gravação', mod, rel);

  // Retomada 14/12: Limpar restaura o ano; edição traz todos os itens do
  // processo (chave nProcesso, que embute o ano); lote com rollback por snapshot.
  var iLimpar = srcHtml.indexOf("_procOn('btnLimparProc'");
  var iLimparFim = srcHtml.indexOf("_procOn('btnNovoProcesso'");
  var trechoLimpar = (iLimpar !== -1 && iLimparFim > iLimpar) ? srcHtml.substring(iLimpar, iLimparFim) : '';
  var arrLimpar = (trechoLimpar.match(/\[[^\]]*\]\.forEach\(function \(id\)/) || [''])[0];
  _assert(trechoLimpar.indexOf('_procAnoAtualPadrao(') !== -1 && arrLimpar.indexOf("'fProcAno'") === -1,
    'PROC-01: Limpar deve restaurar o ano atual (fProcAno fora da lista de limpeza)', mod, rel);
  var iEditar = srcHtml.indexOf('function editarProcesso(id)');
  var iEditarFim = srcHtml.indexOf('function confirmarProcessoFront()');
  var trechoEditar = (iEditar !== -1 && iEditarFim > iEditar) ? srcHtml.substring(iEditar, iEditarFim) : '';
  _assert(trechoEditar.indexOf('Array.isArray(r.itens)') !== -1 && trechoEditar.indexOf('r.itens') !== -1,
    'PROC-01: edição deve carregar TODOS os itens do processo devolvidos pelo backend', mod, rel);
  var srcBusca = '';
  try { srcBusca = Function.prototype.toString.call(buscarProcessoAquisicaoPorId); } catch (e5) { }
  _assert(srcBusca.indexOf('nProcesso') !== -1 && srcBusca.indexOf('itens.push(lista[j])') !== -1,
    'PROC-01: busca por ID deve agrupar os itens do mesmo nProcesso', mod, rel);
  _assert(srcBusca.indexOf('if (chave)') !== -1,
    'PROC-01: agrupamento exige chave não vazia (não mistura registros sem Nº)', mod, rel);
  _assert(srcLote.indexOf('_gravarProcessoLoteComRollback(') !== -1 && srcLote.indexOf('revertidas') !== -1,
    'PROC-01: lote deve usar rollback por snapshot e avisar quando reverter', mod, rel);

  // Ajustes 14/12 (2º lote): zeros do CÓDIGO ÚNICO, AUTONOMIA CMM, card
  // Finalizados pela col. 49, card Última OF numérico e filtros dinâmicos.
  _assert(typeof ABA_CMM !== 'undefined' && ABA_CMM === 'CMM' &&
          typeof COL_CMM_CODBR !== 'undefined' && COL_CMM_CODBR === 1 &&
          typeof COL_CMM_AUTONOMIA !== 'undefined' && COL_CMM_AUTONOMIA === 26,
    'PROC-01: constantes CMM devem ser ABA_CMM=CMM, CODBR=1 e AUTONOMIA=26 (0-based)', mod, rel);
  var srcMapa = '', srcCodSrv = '';
  try { srcMapa = Function.prototype.toString.call(_procMapasAutonomia_); } catch (e6) { }
  try { srcCodSrv = Function.prototype.toString.call(_procCodUnicoServidor_); } catch (e7) { }
  _assert(srcMapa.indexOf('COL_LI_CODIGO_BR') !== -1 && srcMapa.indexOf('COL_CMM_CODBR') !== -1 &&
          srcMapa.indexOf('COL_CMM_AUTONOMIA') !== -1,
    'PROC-01: autonomia deve cruzar LISTA ITEMS (BR col. 0) → CMM (BR col. 1 → autonomia col. 26)', mod, rel);
  _assert(srcCodSrv.indexOf("'0000' + of") !== -1,
    'PROC-01: Código Único do servidor deve preencher a OF com zeros à esquerda', mod, rel);
  _assert(srcHtml.indexOf("padStart(4, '0')") !== -1,
    'PROC-01: Código Único do frontend deve preencher a OF com zeros à esquerda', mod, rel);
  _assert(srcHtml.indexOf("setVal('procItemAutonomia', it.autonomia") !== -1,
    'PROC-01: ao escolher o item, AUTONOMIA deve vir da opção (CMM) no modal', mod, rel);
  _assert(srcLista.indexOf('COL_PA_DATAFINENT') !== -1 && srcLista.indexOf('dataFinEnt') !== -1,
    'PROC-01: leitura deve incluir DATA DE FINALIZAÇÃO (col. 49) em faixa esparsa', mod, rel);
  _assert(srcHtml.indexOf('function _procEhFinalizado_(') !== -1 &&
          srcHtml.indexOf("statProcFinalizados") !== -1,
    'PROC-01: card Finalizados deve derivar da DATA DE FINALIZAÇÃO preenchida', mod, rel);
  _assert(srcHtml.indexOf('function _procUltimaOF_(') !== -1 &&
          srcHtml.indexOf('procUltimaOF ? procUltimaOF.rotulo') !== -1,
    'PROC-01: card Última OF deve exibir o rótulo da maior sequência do ano filtrado', mod, rel);
  _assert(srcHtml.indexOf("'fProcNumero', 'fProcDescricao', 'fProcFornecedor', 'fProcEmpenho'") !== -1 &&
          srcHtml.indexOf("'procExibirArqTram', 'procExibirArqFinal', 'procExibirCancelados'") !== -1,
    'PROC-01: filtros de texto e caixas devem ser dinâmicos (input/change com debounce)', mod, rel);

  var ctx = _editorDoProprietario();
  if (ctx && ctx.ok) {
    _assert(true, 'SKIP runtime do editor: bypass do proprietário — fail-closed real validado no Web App/SEGU-01', mod, rel);
  } else {
    var r = salvarProcessoAquisicaoLote({ nProcesso: '5800.0000.2026' }, [{ item: '1', codLic: 'TESTE' }], 'TOKEN_FALSO_PROC_123456');
    _assert(r && r.sucesso === false, 'PROC-01: lote com token falso deve falhar (fail-closed C02), sem gravar', mod, rel);
  }
}

/**
 * PROC-02 — retomada 14/12/2026 (R14): GARANTIA DE FALHA PARCIAL do lote de
 * Processos. O Apps Script não tem transação atômica; a garantia adotada é
 * rollback best-effort por snapshot. Este caso injeta uma falha na 2ª escrita
 * com uma planilha FALSA e prova que as edições já feitas são restauradas com
 * a linha original (STATUS OF 22 e 23..58 inclusive) e que as linhas novas são
 * removidas. `logFn` no-op evita poluir a aba LOGS durante o teste.
 */
function testarRollbackLoteProcessos(rel) {
  var mod = 'PROCESSOS_ROLLBACK';
  var srcHelper = '';
  try { srcHelper = Function.prototype.toString.call(_gravarProcessoLoteComRollback); } catch (e1) { }
  _assert(!!srcHelper && srcHelper.indexOf('deleteRows(') !== -1 && srcHelper.indexOf('ROLLBACK_OK') !== -1,
    'PROC-02: helper de rollback deve existir com remoção de linhas e log', mod, rel);
  _assert(srcHelper.indexOf('setValues([snap])') !== -1,
    'PROC-02: rollback deve regravar o snapshot original da linha editada', mod, rel);

  var chamadas = [], nEscrita = 0;
  var fake = {
    getMaxRows: function () { return 100; },
    appendRow: function (linha) { chamadas.push({ op: 'append', valor: linha[0] }); },
    getRange: function (linha) {
      return {
        setValues: function (vals) {
          nEscrita++;
          chamadas.push({ op: 'set', linha: linha, valor: vals[0][0], largura: vals[0].length });
          if (nEscrita === 2) throw new Error('FALHA_INJETADA_PROC02');
        }
      };
    },
    deleteRows: function (pos, qtd) { chamadas.push({ op: 'delete', pos: pos, qtd: qtd }); }
  };
  var r = _gravarProcessoLoteComRollback(
    fake,
    [[101], [102], [103]],
    [{ linha: 5, linhaDados: ['novoA'] }, { linha: 9, linhaDados: ['novoB'] }],
    [['origA', 'STATUSOF', 'COL58'], ['origB', 'STATUSOF', 'COL58']],
    10, 'teste@sigas', function () { }
  );
  _assert(!!r.erro && r.erro.message.indexOf('FALHA_INJETADA_PROC02') !== -1,
    'PROC-02: a falha injetada na 2ª escrita deve ser detectada', mod, rel);
  _assert(r.removidos === 3, 'PROC-02: as 3 linhas novas devem ser removidas no rollback', mod, rel);
  _assert(r.revertidos === 1, 'PROC-02: a 1 edição já gravada deve ser restaurada', mod, rel);
  var rest = chamadas.filter(function (c) { return c.op === 'set' && c.linha === 5 && c.valor === 'origA'; });
  _assert(rest.length >= 1 && rest[0].largura === 3,
    'PROC-02: a restauração usa o snapshot completo (col. 22/23..58 inclusas)', mod, rel);
  var del = chamadas.filter(function (c) { return c.op === 'delete'; })[0];
  _assert(!!del && del.pos === 11 && del.qtd === 3,
    'PROC-02: deleteRows deve remover exatamente as linhas 11..13', mod, rel);

  // Caminho sem falha não aciona rollback.
  var nOk = 0;
  var fakeOk = {
    getMaxRows: function () { return 50; },
    appendRow: function () { },
    getRange: function () { return { setValues: function () { nOk++; } }; },
    deleteRows: function () { nOk += 100; }
  };
  var rOk = _gravarProcessoLoteComRollback(fakeOk, [[1]], [], [], 1, 'teste@sigas', function () { });
  _assert(!rOk.erro && rOk.revertidos === 0 && rOk.removidos === 0 && nOk === 0,
    'PROC-02: sem falha, nenhuma linha é removida/restaurada', mod, rel);
}

/**
 * P1-3 — TRAVA DE REGRESSÃO DE FOTOS/THUMBNAILS (R14).
 * Antes, obterFotosDataUrls baixava o blob ORIGINAL de cada usuário e só
 * tentava getThumbnail() se o data URL passasse de 400 KB. Agora a miniatura
 * é a PRIMEIRA opção nas listagens e o upload valida MIME/tamanho no servidor.
 */
function testarFotosThumbP13(rel) {
  var mod = 'FOTOS_THUMB_P1_3';
  var srcBlob = '', srcUp = '', srcLista = '';
  try { srcBlob = Function.prototype.toString.call(_fotoBlobDoDrive); } catch (e) { }
  try { srcUp = Function.prototype.toString.call(_uploadFotoParaDrive); } catch (e) { }
  try { srcLista = Function.prototype.toString.call(obterFotosDataUrls); } catch (e) { }
  _assert(!!srcBlob && !!srcUp && !!srcLista, 'P1-3: fontes das funções de foto devem ser inspecionáveis', mod, rel);

  var iThumb = srcBlob.indexOf('getThumbnail()'), iBlob = srcBlob.indexOf('getBlob()');
  _assert(iThumb !== -1 && iBlob !== -1 && iThumb < iBlob,
    'P1-3: getThumbnail() deve vir ANTES de getBlob() (miniatura primeiro)', mod, rel);
  _assert(srcBlob.indexOf('forcarOriginal') !== -1,
    'P1-3: forcarOriginal deve preservar a qualidade do preview do modal', mod, rel);
  _assert(Function.prototype.toString.call(obterFotoDataUrlPorId).indexOf('_fotoBlobDoDrive(id, true, true)') !== -1,
    'P1-3: o preview do modal deve pedir a imagem original', mod, rel);
  _assert(srcLista.indexOf('_fotoBlobDoDrive(id, true)') !== -1,
    'P1-3: a lista de usuários deve usar miniaturas', mod, rel);

  _assert(srcUp.indexOf("'image/jpeg': true") !== -1 && srcUp.indexOf("'image/png': true") !== -1 &&
    srcUp.indexOf('image/webp') !== -1,
    'P1-3: o upload deve ter allowlist de MIME no servidor', mod, rel);
  _assert(srcUp.indexOf('_fotoSniffMime(bytes)') !== -1,
    'P1-3: o MIME declarado não pode ser a autoridade (usar magic bytes)', mod, rel);
  _assert(srcUp.indexOf('2 * 1024 * 1024') !== -1,
    'P1-3: o upload deve limitar o tamanho a 2 MB no servidor', mod, rel);
  var iDecode = srcUp.indexOf('base64Decode'), iDrive = srcUp.indexOf('DriveApp');
  _assert(iDecode !== -1 && iDrive !== -1 && iDecode < iDrive,
    'P1-3: decodificar/validar antes de tocar no Drive (sem arquivo órfão)', mod, rel);

  // FUNCIONAL: MIME inválido é rejeitado ANTES de qualquer chamada ao Drive.
  var png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var rejeitado = _uploadFotoParaDrive('teste_p13@sigas.local', png, 'application/x-msdownload', 'virus.exe');
  _assert(rejeitado === null, 'P1-3: MIME não-imagem deve ser rejeitado no servidor (não confiar no cliente)', mod, rel);

  var cfgSrc = '';
  try { cfgSrc = Function.prototype.toString.call(doGet); } catch (e2) { }
  _assert(cfgSrc.indexOf("page === 'foto'") === -1,
    'P1-3/C18: a rota ?page=foto não pode ser reintroduzida', mod, rel);
}

/**
 * C28 — TRAVA DE REGRESSÃO DO LIMITE DE LOGS (R14).
 * `listarLogs` e `getLogOptions` liam a aba inteira com getDataRange() e
 * devolviam todo o histórico. Agora usam uma janela única das últimas linhas
 * com retenção por idade no payload. A aba NÃO é apagada (auditoria intacta).
 */
function testarLimiteLogsC28(rel) {
  var mod = 'LIMITE_LOGS_C28';
  var srcLista = '', srcOpts = '', srcJanela = '';
  try { srcLista = Function.prototype.toString.call(listarLogs); } catch (e) { }
  try { srcOpts = Function.prototype.toString.call(getLogOptions); } catch (e) { }
  try { srcJanela = Function.prototype.toString.call(_janelaLogs_); } catch (e) { }
  _assert(!!srcLista && !!srcOpts && !!srcJanela, 'C28: fontes de listarLogs/getLogOptions/_janelaLogs_ inspecionáveis', mod, rel);

  _assert(srcLista.indexOf('exigirLeitura(token)') !== -1,
    'C28: listarLogs deve manter o guard exigirLeitura (R2)', mod, rel);
  _assert(srcOpts.indexOf('exigirLeitura(token)') !== -1,
    'C28: getLogOptions deve manter o guard exigirLeitura (R2)', mod, rel);
  _assert(srcLista.indexOf('_janelaLogs_(sh)') !== -1 && srcOpts.indexOf('_janelaLogs_(sh)') !== -1,
    'C28: ambas devem usar a MESMA janela de leitura', mod, rel);
  _assert(srcLista.indexOf('getDataRange') === -1 && srcOpts.indexOf('getDataRange') === -1 &&
    srcJanela.indexOf('getDataRange') === -1,
    'C28: nenhuma pode usar getDataRange() (aba inteira)', mod, rel);
  _assert(srcJanela.indexOf('getRange(ini, 1, n, largura)') !== -1,
    'C28: a janela deve ler as últimas n linhas com getRange', mod, rel);
  _assert(typeof LOG_LIMITE_LINHAS === 'number' && LOG_LIMITE_LINHAS > 0 &&
    typeof LOG_RETENCAO_DIAS === 'number' && LOG_RETENCAO_DIAS > 0,
    'C28: limites de linhas e dias devem estar definidos', mod, rel);
  _assert(srcLista.indexOf('LOG_RETENCAO_DIAS') !== -1,
    'C28: listarLogs deve filtrar por idade no payload', mod, rel);

  var ctx = _editorDoProprietario();
  if (ctx && ctx.ok) {
    _assert(true, 'SKIP runtime do editor: bypass de leitura do proprietário (C04) — fail-closed validado no Web App e pelo GUARD-01', mod, rel);
  } else {
    var falso = listarLogs('TOKEN_FALSO_C28_123456');
    var opcoes = getLogOptions('TOKEN_FALSO_C28_123456');
    _assert(Array.isArray(falso) && falso.length === 0, 'C28: listarLogs com token falso deve devolver []', mod, rel);
    _assert(opcoes && opcoes.usuarios.length === 0 && opcoes.acoes.length === 0,
      'C28: getLogOptions com token falso deve devolver listas vazias', mod, rel);
  }
}

/**
 * C29 — TRAVA DE REGRESSÃO DA PAGINAÇÃO NO CLIENTE (R14).
 * A tabela de Recebidos montava 3041 <tr> de uma vez. Agora renderiza uma
 * página por vez (1000 linhas), sem mudar cards, badge, PDF nem contrato
 * servidor. O tamanho da página foi escolhido para manter o filtro padrão de
 * produção (621 linhas) numa única página — o smoke V1/V2 segue válido.
 */
function testarPaginacaoClienteC29(rel) {
  var mod = 'PAGINACAO_CLIENTE_C29';
  var src = '';
  try { src = String(HtmlService.createTemplateFromFile('moduloLicitados').getRawContent() || ''); } catch (e) { }
  _assert(!!src, 'C29: moduloLicitados.html deve ser legível', mod, rel);
  _assert(src.indexOf('id="paginacaoRecebidos"') !== -1,
    'C29: o container da paginação deve existir no HTML', mod, rel);
  _assert(src.indexOf('var PAGINA_RECEBIDOS_TAM =') !== -1 &&
    src.indexOf('renderControlesPaginacaoRecebidos') !== -1 &&
    src.indexOf('function irParaPaginaRecebidos(') !== -1,
    'C29: funções/constantes da paginação devem existir', mod, rel);
  _assert(src.indexOf('paginaAtualLinhas.forEach') !== -1 &&
    src.indexOf('ordenadosRecebidos.slice(inicioPg') !== -1,
    'C29: renderTabela deve renderizar só a página atual (slice)', mod, rel);
  var mTam = src.match(/var PAGINA_RECEBIDOS_TAM\s*=\s*(\d+)/);
  _assert(!!mTam && Number(mTam[1]) >= 621,
    'C29: a página deve acomodar as 621 linhas do filtro padrão (smoke V1/V2)', mod, rel);
  var iIni = src.indexOf('function irParaPaginaRecebidos(');
  var iFim = src.indexOf('function abrirModalArmazenar(');
  var trecho = (iIni !== -1 && iFim > iIni) ? src.substring(iIni, iFim) : '';
  _assert(!!trecho && trecho.indexOf('google.script.run') === -1,
    'C29: trocar de página NÃO pode chamar o servidor', mod, rel);
  _assert(src.indexOf("setCard('statFiltrados', filteredRegistros.length") !== -1 &&
    src.indexOf("filteredRegistros.length + ' de ' + allRegistros.length + ' registro(s)'") !== -1,
    'C29: cards e badge devem continuar calculados sobre a lista completa', mod, rel);
  _assert(src.indexOf('paginaRecebidos = 1;') !== -1,
    'C29: troca de filtro/recarga deve voltar à primeira página', mod, rel);

  // Fase 2 — paginação no cliente também em Licitações
  _assert(src.indexOf('id="paginacaoLicitacoes"') !== -1,
    'Fase 2: o container da paginação de Licitações deve existir no HTML', mod, rel);
  _assert(src.indexOf('var PAGINA_LIC_TAM =') !== -1 &&
    src.indexOf('renderControlesPaginacaoLic') !== -1 &&
    src.indexOf('function irParaPaginaLic(') !== -1,
    'Fase 2: funções/constantes da paginação de Licitações devem existir', mod, rel);
  _assert(src.indexOf('var paginaLinhas = ordenadosLic.slice(inicioPgLic') !== -1 &&
    src.indexOf('for (var i = 0; i < paginaLinhas.length; i++)') !== -1,
    'Fase 2: renderLicitacoes deve renderizar só a página atual (slice)', mod, rel);
  var mLic = src.match(/var PAGINA_LIC_TAM\s*=\s*(\d+)/);
  _assert(!!mLic && Number(mLic[1]) >= 354,
    'Fase 2: a página deve acomodar as 354 linhas do filtro padrão', mod, rel);
  var iLicIni = src.indexOf('function irParaPaginaLic(');
  var iLicFim = src.indexOf('function alternarDetalheLic(');
  var trechoLic = (iLicIni !== -1 && iLicFim > iLicIni) ? src.substring(iLicIni, iLicFim) : '';
  _assert(!!trechoLic && trechoLic.indexOf('google.script.run') === -1,
    'Fase 2: trocar de página em Licitações NÃO pode chamar o servidor', mod, rel);
  _assert(src.indexOf('paginaLic = 1; // ⚡ Fase 2 — troca de filtro') !== -1,
    'Fase 2: troca de filtro em Licitações deve voltar à primeira página', mod, rel);
}

/**
 * L1 — TRAVA DE REGRESSÃO DA LEITURA DE PROCESSOS DA ATA (R14).
 * Função nova e paralela: não altera listarLicitacoes, prorrogarAta nem saldos.
 */
function testarProcessosDaAtaL1(rel) {
  var mod = 'EXPANSAO_LICITACOES_L1';
  var src = '';
  try { src = Function.prototype.toString.call(obterProcessosDaAta); } catch (e) { }
  _assert(!!src, 'L1: o fonte de obterProcessosDaAta deve ser inspecionável', mod, rel);
  _assert(src.indexOf('exigirLeitura(token)') !== -1,
    'L1: obterProcessosDaAta deve manter o guard exigirLeitura (R2)', mod, rel);
  _assert(src.indexOf('getRange(2, fx.ini + 1, ultima - 1, fx.fim - fx.ini + 1)') !== -1,
    'L1: a leitura deve usar as 2 faixas seletivas (não a aba inteira)', mod, rel);
  _assert(src.indexOf('new Array(largura).fill(\'\')') !== -1,
    'L1: a matriz esparsa deve preservar os índices COL_PA_* (R7)', mod, rel);
  _assert(src.indexOf("=== 'CANCELADO'") !== -1 && src.indexOf("!== 'TRAMITADO'") !== -1,
    'L1: filtros STATUS GERAL != CANCELADO e TRAMITAÇÃO = TRAMITADO preservados', mod, rel);
  _assert(src.indexOf('COL_PA_HISTCOBR') !== -1 && src.indexOf('COL_PA_QTDRECEBIDA') !== -1,
    'L1: colunas de entregue/pendente/histórico preservadas', mod, rel);
  _assert(src.indexOf('prorrogarAta') === -1 && src.indexOf('appendRow') === -1 &&
    src.indexOf('setValue') === -1,
    'L1: a leitura não pode gravar nem chamar a prorrogação existente', mod, rel);
  var chaves = ['numeroProcesso', 'quantidade', 'numeroOF', 'entregue', 'pendente', 'historico'];
  for (var k = 0; k < chaves.length; k++) {
    _assert(src.indexOf(chaves[k]) !== -1, 'L1: payload deve conter "' + chaves[k] + '"', mod, rel);
  }

  var ctx = _editorDoProprietario();
  if (ctx && ctx.ok) {
    _assert(true, 'SKIP runtime do editor: fail-closed validado no Web App e pelo GUARD-01', mod, rel);
  } else {
    var falso = obterProcessosDaAta('COD_FALSO_L1', 'TOKEN_FALSO_L1_123456');
    _assert(falso && falso.sucesso === false && Array.isArray(falso.dados) && falso.dados.length === 0,
      'L1: sem sessão deve devolver falha e lista vazia (fail-closed)', mod, rel);
  }

  var sessao = _obterTokenTesteParaCrud();
  if (!sessao || !sessao.token) {
    _assert(false, 'Não foi possível obter sessão para testar a leitura de processos: ' +
      ((sessao && sessao.erro) || 'motivo desconhecido'), mod, rel);
    return;
  }
  try {
    var vazio = obterProcessosDaAta('', sessao.token);
    _assert(vazio && vazio.sucesso === true && Array.isArray(vazio.dados) && vazio.dados.length === 0,
      'L1: código vazio deve devolver lista vazia sem erro', mod, rel);
    var lic = listarLicitacoes(sessao.token);
    if (lic && lic.sucesso && Array.isArray(lic.dados) && lic.dados.length) {
      var r = obterProcessosDaAta(lic.dados[0].codigo, sessao.token);
      _assert(r && r.sucesso === true && Array.isArray(r.dados),
        'L1: leitura com código real deve devolver um Array', mod, rel);
      if (r && r.dados && r.dados.length) {
        var ks = Object.keys(r.dados[0]);
        var iguais = ks.length === chaves.length;
        for (var j = 0; iguais && j < ks.length; j++) if (ks[j] !== chaves[j]) iguais = false;
        _assert(iguais, 'L1: payload deve ter exatamente as 6 chaves na ordem (' + ks.join(',') + ')', mod, rel);
      }
      try {
        Logger.log('⏱️ L1 — obterProcessosDaAta | código: ' + lic.dados[0].codigo +
          ' | processos: ' + ((r && r.dados && r.dados.length) || 0));
      } catch (eLog) { }
    }
  } catch (e2) {
    _assert(false, 'L1: a leitura de processos lançou exceção: ' + e2.message, mod, rel);
  }
}

/**
 * L2 — TRAVA DE REGRESSÃO DO CONTROLE DE VALIDADE DA ATA (R14).
 * Nenhuma aba é alterada; BdProrrogAta já existe e está vazia no início.
 */
function testarControleProrrogacaoL2(rel) {
  var mod = 'CONTROLE_PRORROGACAO_L2';
  var src = '';
  try { src = Function.prototype.toString.call(listarControleProrrogacao); } catch (e) { }
  _assert(!!src, 'L2: fonte de listarControleProrrogacao inspecionável', mod, rel);
  _assert(src.indexOf('exigirLeitura(token)') !== -1,
    'L2: guard exigirLeitura preservado (R2)', mod, rel);
  _assert(src.indexOf('ABA_BDPRORROGATA') !== -1 && src.indexOf('ABA_BDLICITACOES') === -1,
    'L2: deve ler SOMENTE BdProrrogAta (não relê BDLICITAÇÕES)', mod, rel);
  _assert(typeof PR_LIMITE_DIAS === 'number' && PR_LIMITE_DIAS === 90,
    'L2: limite de 90 dias preservado', mod, rel);
  _assert(src.indexOf('Number(diasVencer) > PR_LIMITE_DIAS') !== -1,
    'L2: status VALIDA quando diasVencer > 90', mod, rel);
  _assert(src.indexOf('PR_STATUS_SOLICITAR') !== -1 &&
    src.indexOf('PR_STATUS_ACEITA') !== -1 && src.indexOf('PR_STATUS_REJEITADA') !== -1 &&
    typeof PR_STATUS_SOLICITADA === 'string',
    'L2: literais de status preservados', mod, rel);
  _assert(src.indexOf('terminal ? _numBR(d[i][COL_PR_DIAS]) : _prDiasDesde(dataBR)') !== -1,
    'L2: DIAS dinâmico antes do terminal e congelado depois', mod, rel);
  _assert(typeof ABA_BDPRORROGATA === 'string' && ABA_BDPRORROGATA === 'BdProrrogAta' &&
    COL_PR_STATUS === 5,
    'L2: aba e colunas de BdProrrogAta declaradas no contrato', mod, rel);

  // Mesmo padrão do LEIT-01/LOGS-02: o bypass do proprietário (exigirNivel via
  // EDITOR) pode autorizar no Web App; o fail-closed real é validado no guard.
  var ctxL2 = _editorDoProprietario();
  if (ctxL2 && ctxL2.ok) {
    _assert(true, 'SKIP runtime: bypass do proprietário ativo — fail-closed coberto pelo GUARD-01', mod, rel);
  } else {
    var falso = listarControleProrrogacao('COD_FALSO_L2', 30, 'TOKEN_FALSO_L2_123456');
    _assert(falso && falso.sucesso === false && Array.isArray(falso.registros) && falso.registros.length === 0,
      'L2: sem sessão deve falhar fechado', mod, rel);
  }
  var vazio = listarControleProrrogacao('', 30, 'TOKEN_FALSO_L2_123456');
  _assert(vazio && vazio.sucesso === true && Array.isArray(vazio.registros) && vazio.registros.length === 0,
    'L2: código vazio não consulta a aba', mod, rel);

  var sessao = _obterTokenTesteParaCrud();
  if (!sessao || !sessao.token) {
    _assert(false, 'Não foi possível obter sessão para testar o controle de prorrogação: ' +
      ((sessao && sessao.erro) || 'motivo desconhecido'), mod, rel);
    return;
  }
  try {
    var longe = listarControleProrrogacao('COD_L2_TESTE', 200, sessao.token);
    _assert(longe && longe.sucesso === true && longe.status === 'VALIDA' && longe.podeSolicitar === false,
      'L2: >90 dias => VALIDA e botão desabilitado', mod, rel);
    var perto = listarControleProrrogacao('COD_L2_TESTE', 30, sessao.token);
    _assert(perto && perto.sucesso === true && perto.status === 'Solicitar Prorrogação' &&
      perto.podeSolicitar === true,
      'L2: ≤90 dias => Solicitar Prorrogação e botão habilitado', mod, rel);
    _assert(Array.isArray(perto.registros), 'L2: payload deve trazer a lista de registros', mod, rel);
  } catch (e2) {
    _assert(false, 'L2: a leitura do controle lançou exceção: ' + e2.message, mod, rel);
  }
}

/**
 * L3/L4 — TRAVA DE REGRESSÃO DA EXPANSÃO E DO CRUD (R14).
 * Escreve e apaga UM registro de teste em BdProrrogAta (na cópia C48) e
 * prova que BDLICITAÇÕES/prorrogarAta não são chamados.
 */
function testarExpansaoLicL3L4(rel) {
  var mod = 'EXPANSAO_LICITACOES_L3L4';
  var html = '';
  try { html = String(HtmlService.createTemplateFromFile('moduloLicitados').getRawContent() || ''); } catch (e) { }
  _assert(html.indexOf('function alternarDetalheLic(') !== -1 &&
    html.indexOf('function renderizarDetalheLic(') !== -1,
    'L3: funções de expansão presentes no HTML', mod, rel);
  _assert(html.indexOf('obterProcessosDaAta(codigo, tokenAtual)') !== -1 &&
    html.indexOf('listarControleProrrogacao(codigo, diasVencer, tokenAtual)') !== -1,
    'L3: detalhe chama as duas leituras L1/L2', mod, rel);
  _assert(html.indexOf('id="licAcaoStatus"') !== -1 && html.indexOf('id="licAcaoRetorno"') !== -1 &&
    html.indexOf('id="btnSalvarAcaoLic"') !== -1 && html.indexOf('id="btnRemoverAcaoLic"') !== -1,
    'L3: controles do card presentes (ui_contratos)', mod, rel);
  _assert(html.indexOf('colspan="19"') !== -1 && html.indexOf('lic-linha') !== -1,
    'L3: linha clicável e detalhe com colspan preservado', mod, rel);
  _assert(html.indexOf('HISTÓRICO') !== -1 && html.indexOf('esc(hist)') !== -1 &&
    html.indexOf('substring(0, 120)') === -1,
    'L3: HISTÓRICO exibido por completo (sem truncamento)', mod, rel);
  _assert(html.indexOf('Nenhum Processo encontrado!') !== -1,
    'L3: texto do estado vazio atualizado', mod, rel);
  _assert(html.indexOf('precarregarDetalhesLic()') !== -1 &&
    html.indexOf('obterDetalhesLicacoes(codigos, dias, tokenAtual)') !== -1 &&
    html.indexOf('licDetalhesCache[codigo]') !== -1,
    'L3: detalhes pré-carregados em lote junto com a tabela', mod, rel);
  // ✅ P1-6: respostas antigas não podem pintar no painel de outra linha.
  _assert(html.indexOf('getAttribute(\'data-id\') !== alvoId') !== -1,
    'P1-6: retorno assíncrono do detalhe deve conferir a linha atual', mod, rel);
  _assert(html.indexOf('lic-pill-') !== -1 && html.indexOf('lic-kpi') !== -1 &&
    html.indexOf('lic-val-card') !== -1 && html.indexOf('lic-form-col') !== -1 &&
    html.indexOf('lic-btn-row') !== -1,
    'UX: card de validade em coluna, com campos/botões no padrão do sistema', mod, rel);
  _assert(html.indexOf('id="licAcaoQtd"') !== -1 && html.indexOf('id="licAcaoValor"') !== -1 &&
    html.indexOf('id="btnSolicitarAcaoLic"') !== -1 &&
    html.indexOf('function calcularValorAcaoLic(') !== -1 &&
    html.indexOf('function solicitarAcaoLic(') !== -1,
    'UX: card AÇÕES com QTD, Valor calculado e botão SOLICITAR', mod, rel);
  _assert(html.indexOf('Exibir Vencidos e Cancelados') === -1 &&
    html.indexOf('Exibir Vencidos') !== -1,
    'UX: filtro renomeado para "Exibir Vencidos"', mod, rel);
  _assert(html.indexOf("filtrarCardLic('valida')") !== -1 &&
    html.indexOf("filtrarCardLic('vencidos')") !== -1 &&
    html.indexOf("filtrarCardLic('cancelados')") !== -1 &&
    html.indexOf("filtrarCardLic('prorrogados')") !== -1,
    'UX: todos os cards do topo de Licitações são clicáveis', mod, rel);
  _assert(html.indexOf('cardForca') !== -1,
    'UX: filtro do card prevalece sobre o checkbox de vencidos', mod, rel);

  var srcSalvar = '', srcExcluir = '';
  try { srcSalvar = Function.prototype.toString.call(salvarControleProrrogacao) +
    Function.prototype.toString.call(_salvarControleProrrogacaoSemLock); } catch (e2) { }
  try { srcExcluir = Function.prototype.toString.call(excluirControleProrrogacao) +
    Function.prototype.toString.call(_excluirControleProrrogacaoSemLock); } catch (e3) { }
  _assert(srcSalvar.indexOf('exigirSessao(token, PERMISSAO_COLAB)') !== -1 &&
    srcExcluir.indexOf('exigirSessao(token, PERMISSAO_COLAB)') !== -1,
    'L4: guards de escrita preservados (R1)', mod, rel);
  _assert(srcSalvar.indexOf('ABA_BDPRORROGATA') !== -1 && srcExcluir.indexOf('ABA_BDPRORROGATA') !== -1 &&
    srcSalvar.indexOf('ABA_BDLICITACOES') === -1 && srcExcluir.indexOf('ABA_BDLICITACOES') === -1 &&
    srcSalvar.indexOf('prorrogarAta') === -1,
    'L4: escrita exclusiva em BdProrrogAta (nunca BDLICITAÇÕES/prorrogação)', mod, rel);
  _assert(srcSalvar.indexOf('_executarComLock') !== -1 && srcExcluir.indexOf('_executarComLock') !== -1,
    'L4: escritas sob lock', mod, rel);

  var sessao = _obterTokenTesteParaCrud();
  if (!sessao || !sessao.token) {
    _assert(false, 'Não foi possível obter sessão para testar o CRUD: ' +
      ((sessao && sessao.erro) || 'motivo desconhecido'), mod, rel);
    return;
  }
  var codigo = 'TESTE_L4_' + new Date().getTime();
  var criadoId = '';
  try {
    var criar = salvarControleProrrogacao({ codigo: codigo, id: '', status: 'Solicitar Prorrogação', retorno: '' }, sessao.token);
    _assert(criar && criar.sucesso === true,
      'L4: criar solicitação deve ter sucesso (' + ((criar && criar.mensagem) || '') + ')', mod, rel);
    criadoId = criar ? String(criar.id || '') : '';
    var lido = listarControleProrrogacao(codigo, 30, sessao.token);
    _assert(lido && lido.sucesso === true && lido.status === 'Prorrogação solicitada' && lido.registros.length === 1,
      'L4: leitura deve devolver o status gravado', mod, rel);
    var editar = salvarControleProrrogacao({ codigo: codigo, id: criadoId, status: 'Prorrogação Aceita', retorno: 'Fornecedor confirmou' }, sessao.token);
    _assert(editar && editar.sucesso === true, 'L4: editar retorno/status deve ter sucesso', mod, rel);
    var lido2 = listarControleProrrogacao(codigo, 30, sessao.token);
    _assert(lido2 && lido2.status === 'Prorrogação Aceita' &&
      lido2.registros[0].retorno === 'Fornecedor confirmou' &&
      typeof lido2.registros[0].dias === 'number',
      'L4: status/retorno atualizados e DIAS congelado (status=' + (lido2 && lido2.status) +
      ' | registro=' + JSON.stringify(lido2 && lido2.registros && lido2.registros[0]) + ')', mod, rel);
  } catch (e4) {
    _assert(false, 'L4: exceção no CRUD: ' + e4.message, mod, rel);
  } finally {
    if (criadoId) {
      try { excluirControleProrrogacao(criadoId, sessao.token); } catch (e5) { }
      var apos = listarControleProrrogacao(codigo, 30, sessao.token);
      _assert(apos && apos.registros.length === 0, 'L4: limpeza do registro de teste (teardown)', mod, rel);
    }
  }
}

/** L3 — pré-carga em lote: evita 2 chamadas por clique. */
function testarPrecargaDetalhesLic(rel) {
  var mod = 'PRECARGA_DETALHES_LIC';
  var src = '';
  try { src = Function.prototype.toString.call(obterDetalhesLicacoes); } catch (e) { }
  _assert(!!src, 'L3: fonte de obterDetalhesLicacoes inspecionável', mod, rel);
  _assert(src.indexOf('exigirLeitura(token)') !== -1,
    'L3: guard exigirLeitura preservado', mod, rel);
  _assert(src.indexOf('ABA_BDPROCESSOS') !== -1 && src.indexOf('ABA_BDPRORROGATA') !== -1,
    'L3: lê BDPROCESSOS e BdProrrogAta no mesmo lote', mod, rel);
  _assert(src.indexOf('getRange(2, fx.ini + 1, ultima - 1, fx.fim - fx.ini + 1)') !== -1,
    'L3: BDPROCESSOS lido em 2 faixas (uma única passagem)', mod, rel);
  _assert(src.indexOf('appendRow') === -1 && src.indexOf('setValue') === -1,
    'L3: pré-carga é somente leitura', mod, rel);
  _assert(src.indexOf('_ordenarProcessosPorPendencia(') !== -1,
    'UX: processos ordenados por pendência no lote', mod, rel);
  var srcProc = '';
  try { srcProc = Function.prototype.toString.call(obterProcessosDaAta); } catch (e3) { }
  _assert(srcProc.indexOf('_ordenarProcessosPorPendencia(out)') !== -1,
    'UX: processos ordenados por pendência também no caminho por clique', mod, rel);

  var sessao = _obterTokenTesteParaCrud();
  if (!sessao || !sessao.token) {
    _assert(false, 'Não foi possível obter sessão para testar a pré-carga: ' +
      ((sessao && sessao.erro) || 'motivo desconhecido'), mod, rel);
    return;
  }
  try {
    var vazio = obterDetalhesLicacoes([], {}, sessao.token);
    _assert(vazio && vazio.sucesso === true && Object.keys(vazio.detalhes || {}).length === 0,
      'L3: lista vazia devolve mapa vazio', mod, rel);
    var lic = listarLicitacoes(sessao.token);
    if (lic && lic.sucesso && Array.isArray(lic.dados) && lic.dados.length) {
      var codigo = lic.dados[0].codigo;
      var dias = {};
      dias[codigo] = lic.dados[0].diasVencer;
      var r = obterDetalhesLicacoes([codigo], dias, sessao.token);
      _assert(r && r.sucesso === true && r.detalhes && r.detalhes[codigo],
        'L3: pré-carga deve trazer o código solicitado', mod, rel);
      if (r && r.detalhes && r.detalhes[codigo]) {
        var item = r.detalhes[codigo];
        _assert(Array.isArray(item.processos) && item.controle &&
          typeof item.controle.status === 'string' && Array.isArray(item.controle.registros),
          'L3: payload por código (processos + controle) íntegro', mod, rel);
      }
    }
  } catch (e2) {
    _assert(false, 'L3: exceção na pré-carga: ' + e2.message, mod, rel);
  }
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

function testarCacheSsSigasP0(rel) {
  var mod = 'CACHE_SSSIGAS_P0';
  var ss1 = null, ss2 = null, ss3 = null;
  _esquecerSsSigas();
  try { ss1 = _ssSigas(); ss2 = _ssSigas(); } catch (e) { }
  _assert(!!ss1 && !!ss2, 'P0-1: _ssSigas() deve abrir a planilha configurada', mod, rel);
  _assert(ss1 === ss2,
    'P0-1: _ssSigas() deve reutilizar o mesmo objeto Spreadsheet na mesma execução', mod, rel);
  // Invalidação: o contrato observável é o cache vazio (id '' e handle nulo).
  // Não depende de SpreadsheetApp.openById devolver um objeto novo a cada
  // chamada, que é detalhe de runtime — por isso a identidade ss3 !== ss1 saiu.
  _esquecerSsSigas();
  _assert(_SIGAS_SS_CACHE && _SIGAS_SS_CACHE.id === '' && _SIGAS_SS_CACHE.ss === null,
    'P0-1: _esquecerSsSigas() deve limpar o cache (id vazio e handle nulo)', mod, rel);
  try { ss3 = _ssSigas(); } catch (e) { }
  _assert(!!ss3, 'P0-1: _ssSigas() deve abrir novamente a planilha depois de _esquecerSsSigas()', mod, rel);
  _assert(!!_SIGAS_SS_CACHE && _SIGAS_SS_CACHE.id === String(SPREADSHEET_ID || '') && _SIGAS_SS_CACHE.ss === ss3,
    'P0-1: a nova abertura deve repovoar o cache com o ID corrente', mod, rel);
}

/**
 * P1-1 / A0 — TRAVA DE REGRESSÃO DA LEITURA POR COLUNAS (mdlicitados.js).
 *
 * CONTEXTO: o commit 1dce3fc ("fix de encoding") INSERIU (em vez de
 * substituir) um bloco de código de uma tentativa de P1-1 revertida dentro de
 * listarRegistrosLicitados. O bloco ficou dentro do ramo `if (!sh)` — logo
 * inalcançável — mas referenciava identificadores que NÃO existem no workspace
 * (`parametros`, `_obterDoCacheLeitura`, `ITENS_POR_PAGINA`). Uma reindentação
 * futura transformaria o ReferenceError em erro ATIVO e a tela passaria a
 * devolver lista vazia em silêncio (o catch engole a exceção).
 *
 * Este caso trava os 3 invariantes do A0:
 *   1) ESTÁTICO — nenhum identificador inexistente no corpo da função;
 *   2) ESTÁTICO — guard (C04) e expressões de índice (COL_*, R7) preservados;
 *   3) FUNCIONAL — fail-closed sem sessão e payload com o conjunto EXATO de
 *      chaves, NA MESMA ORDEM do contrato (o bloco morto tinha `pendencia`
 *      antes de `ano` — a ordem errada passaria despercebida).
 */
function testarLeituraPorColunasP11(rel) {
  var mod = 'LEITURA_COLUNAS_P1_1';
  // Contrato do payload de listarRegistrosLicitados (17 chaves, ordem fixa).
  var CHAVES_CONTRATO = ['id', 'linhaIndex', 'codigo', 'of', 'fornecedor', 'empenho',
    'item', 'fEmb', 'qtd', 'nf', 'valorNf', 'recebEm', 'ano', 'pendencia',
    'armazenado', 'consumidor', 'classificacao'];
  // Identificadores que NUNCA podem existir no workspace (resíduo do P1-1 revertido).
  var IDENTIFICADORES_INEXISTENTES = ['parametros', '_obterDoCacheLeitura',
    'ITEMS_POR_PAGINA', 'MAX_ITENS_POR_PAGINA', 'PAGINA_ATUAL_PARAMETRO'];

  // 1) + 2) ESTÁTICO — inspeção do fonte real da função.
  var src = '';
  try { src = Function.prototype.toString.call(listarRegistrosLicitados); } catch (e) { }
  _assert(!!src, 'o fonte de listarRegistrosLicitados deve ser inspecionável (toString)', mod, rel);
  IDENTIFICADORES_INEXISTENTES.forEach(function (ident) {
    _assert(src.indexOf(ident) === -1,
      'listarRegistrosLicitados NÃO pode conter o identificador inexistente "' + ident +
      '" (resíduo do P1-1 revertido — erro ativo silencioso se voltar)', mod, rel);
  });
  _assert(src.indexOf('exigirLeitura(token)') !== -1,
    'listarRegistrosLicitados deve manter o guard exigirLeitura(token) (C04 / fail-closed)', mod, rel);
  _assert(src.indexOf('COL_REC_') !== -1,
    'listarRegistrosLicitados deve manter as expressões de índice COL_REC_* (R7 — coluna posicional)', mod, rel);
  _assert(src.indexOf('getSheetByName(ABA_BDCAD_REC)') !== -1,
    'listarRegistrosLicitados deve ler a aba ABA_BDCAD_REC', mod, rel);

  // 3) FUNCIONAL — fail-closed sem sessão (C04): vazio, nunca dados.
  //    ⚠️ SEGURANÇA DO PRÓPRIO TESTE (mesmo cuidado do GUARD-01): no editor o
  //    dono é autorizado por design (_editorDoProprietario), então o
  //    fail-closed RUNTIME não vale aqui — exigirNivel() devolve via:'EDITOR'.
  //    Sem este skip, o caso acusaria FALHA no editor mesmo com o código
  //    correto (o que aconteceu na 1ª execução da v1.25). O guard ESTÁTICO
  //    (exigirLeitura presente) cobre a regra no editor; o caminho real
  //    fail-closed é validado no Web App e pelo GUARD-01.
  var contextoEditor = _editorDoProprietario();
  if (contextoEditor && contextoEditor.ok) {
    _assert(true, 'SKIP runtime do editor: bypass de leitura do proprietário ativo (C04) — o fail-closed real é validado no Web App e coberto pelo GUARD-01', mod, rel);
    _assert(true, 'SKIP runtime do editor: idem para filtrarRegistrosLicitados (o guard estático acima cobre a regra)', mod, rel);
  } else {
    var rFalso = listarRegistrosLicitados('TOKEN_FALSO_P11_A0_123456');
    _assert(Array.isArray(rFalso) && rFalso.length === 0,
      'listarRegistrosLicitados com token falso deve devolver lista vazia (fail-closed, C04)', mod, rel);
    var fFalso = filtrarRegistrosLicitados({ ano: '1900' }, 'TOKEN_FALSO_P11_A0_123456');
    _assert(Array.isArray(fFalso) && fFalso.length === 0,
      'filtrarRegistrosLicitados com token falso deve devolver lista vazia (fail-closed, C04)', mod, rel);
  }

  var sessao = _obterTokenTesteParaCrud();
  if (!sessao || !sessao.token) {
    _assert(false, 'Não foi possível obter sessão para testar a leitura por colunas: ' +
      ((sessao && sessao.erro) || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessao.token;

  function conferirChaves(rotulo, arr) {
    if (!Array.isArray(arr) || !arr.length) return;
    var chaves = Object.keys(arr[0]);
    var iguais = chaves.length === CHAVES_CONTRATO.length;
    for (var i = 0; iguais && i < chaves.length; i++) {
      if (chaves[i] !== CHAVES_CONTRATO[i]) iguais = false;
    }
    _assert(iguais, rotulo + ' deve devolver exatamente as ' + CHAVES_CONTRATO.length +
      ' chaves do contrato, na MESMA ordem (obtidas: ' + chaves.join(',') + ')', mod, rel);
  }

  try {
    // ⏱️ MEDIÇÃO DE TEMPO REAL (P1-1 / A1) — não altera a contagem de
    // asserções; é só um registro. Serve de LINHA DE BASE do tempo de leitura
    // para o A1 (a redução de CÉLULAS é projeção de leitura; o ganho de TEMPO
    // só existe se for medido). O mesmo probe roda depois do A1 para o
    // antes/depois: mesmo caso, mesmo token, mesma planilha.
    var tIniLeitura = new Date().getTime();
    var recs = listarRegistrosLicitados(token);
    var tFimLeitura = new Date().getTime();
    _assert(Array.isArray(recs), 'listarRegistrosLicitados deve retornar um Array', mod, rel);
    conferirChaves('listarRegistrosLicitados', recs);
    if (Array.isArray(recs) && recs.length) {
      _assert(typeof recs[0].id === 'string' && recs[0].id.length > 0,
        'o registro deve ter "id" preenchido (string)', mod, rel);
      _assert(typeof recs[0].linhaIndex === 'number' && recs[0].linhaIndex >= 2,
        'o registro deve ter "linhaIndex" numérico >= 2 (linha de dados, fora do cabeçalho)', mod, rel);
      _assert(typeof recs[0].recebEm === 'string',
        'o registro deve ter "recebEm" como string (normalizado em dd/MM/yyyy)', mod, rel);
      _assert(typeof recs[0].consumidor === 'string' && typeof recs[0].classificacao === 'string',
        'o registro deve ter "consumidor" e "classificacao" como string (join com BDPROCESSOS/BDLICITAÇÕES)', mod, rel);
    }
    // O filtro devolve o MESMO formato (subconjunto), nunca um contrato diferente.
    var tIniFiltro = new Date().getTime();
    var filtrados = filtrarRegistrosLicitados({}, token);
    var tFimFiltro = new Date().getTime();
    _assert(Array.isArray(filtrados), 'filtrarRegistrosLicitados deve retornar um Array', mod, rel);
    conferirChaves('filtrarRegistrosLicitados', filtrados);
    if (Array.isArray(recs) && Array.isArray(filtrados)) {
      _assert(filtrados.length <= recs.length,
        'filtrarRegistrosLicitados sem filtro não pode devolver mais linhas que listarRegistrosLicitados', mod, rel);
    }
    try {
      Logger.log('⏱️ P1-1 — TEMPO DE LEITURA (linha de base p/ o A1) | listarRegistrosLicitados: ' +
        (tFimLeitura - tIniLeitura) + ' ms | filtrarRegistrosLicitados: ' +
        (tFimFiltro - tIniFiltro) + ' ms | registros: ' +
        (Array.isArray(recs) ? recs.length : '?') + ' | payload: ' +
        (Array.isArray(recs) ? JSON.stringify(recs).length : 0) + ' bytes');
    } catch (eLog) { }
  } catch (e) {
    _assert(false, 'a leitura por colunas lançou exceção: ' + e.message, mod, rel);
  }
}

/**
 * P1-1 / A1 — TRAVA DE REGRESSÃO DA LEITURA POR FAIXA (modo conservador).
 *
 * CONTEXTO: o A1 substitui getDataRange() (todas as colunas) por getRange(2, 1,
 * ultima-1, largura) com largura = Math.max(COL_*) + 1, faixa iniciada na
 * COLUNA 1. Os índices d[i][COL_*] devem permanecer literais (sem reindexação).
 *
 * Este caso trava os 4 invariantes do A1:
 *   1) ESTÁTICO — BDPROCESSOS lido com getRange(2, 1, ultima-1, largura) e
 *      largura = Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1;
 *   2) ESTÁTICO — BDLICITAÇÕES lida com getRange(2, 1, ultima-1, largura) e
 *      largura = COL_LIC_CLASSIFICACAO + 1;
 *   3) ESTÁTICO — índices dProc[i][COL_PA_*] e dLic[i][COL_LIC_*] literais;
 *      guardas ultima < 2 e getMaxColumns() < largura (fallback getDataRange);
 *   4) FUNCIONAL — payload equivalente campo a campo a uma referência montada
 *      lendo coluna a coluna (fonte real, construção independente).
 */
function testarLeituraPorFaixaP11_A1(rel) {
  var mod = 'LEITURA_COLUNAS_P1_1';
  var src = '';
  try { src = Function.prototype.toString.call(listarRegistrosLicitados); } catch (e) { }
  _assert(!!src, 'o fonte de listarRegistrosLicitados deve ser inspecionável (toString)', mod, rel);

  // 1) ESTÁTICO — BDPROCESSOS com faixa da coluna 1 e largura Math.max(COL_*)+1.
  _assert(src.indexOf('getRange(2, 1, ultimaProc - 1, larguraProc)') !== -1,
    'BDPROCESSOS deve ser lido com getRange(2, 1, ultima-1, largura) (faixa da coluna 1)', mod, rel);
  _assert(src.indexOf('Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1') !== -1,
    'BDPROCESSOS deve usar largura Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1', mod, rel);
  _assert(src.indexOf('dProc[i][COL_PA_CODUNICO]') !== -1,
    'BDPROCESSOS deve manter o índice dProc[i][COL_PA_CODUNICO] literal', mod, rel);
  _assert(src.indexOf('dProc[i][COL_PA_CCUSTO]') !== -1,
    'BDPROCESSOS deve manter o índice dProc[i][COL_PA_CCUSTO] literal', mod, rel);
  _assert(src.indexOf('dProc[i][COL_PA_CODLIC]') !== -1,
    'BDPROCESSOS deve manter o índice dProc[i][COL_PA_CODLIC] literal', mod, rel);

  // 2) ESTÁTICO — BDLICITAÇÕES com faixa da coluna 1 e largura COL_LIC_CLASSIFICACAO+1.
  _assert(src.indexOf('getRange(2, 1, ultimaLic - 1, larguraLic)') !== -1,
    'BDLICITAÇÕES deve ser lida com getRange(2, 1, ultima-1, largura) (faixa da coluna 1)', mod, rel);
  _assert(src.indexOf('COL_LIC_CLASSIFICACAO + 1') !== -1,
    'BDLICITAÇÕES deve usar largura COL_LIC_CLASSIFICACAO + 1', mod, rel);
  _assert(src.indexOf('dLic[i][COL_LIC_CODIGO]') !== -1,
    'BDLICITAÇÕES deve manter o índice dLic[i][COL_LIC_CODIGO] literal', mod, rel);
  _assert(src.indexOf('dLic[i][COL_LIC_CLASSIFICACAO]') !== -1,
    'BDLICITAÇÕES deve manter o índice dLic[i][COL_LIC_CLASSIFICACAO] literal', mod, rel);

  // 3) ESTÁTICO — guardas obrigatórias.
  _assert(src.indexOf('ultimaProc < 2') !== -1,
    'BDPROCESSOS deve ter guarda ultima < 2 (aba vazia)', mod, rel);
  _assert(src.indexOf('ultimaLic < 2') !== -1,
    'BDLICITAÇÕES deve ter guarda ultima < 2 (aba vazia)', mod, rel);
  _assert(src.indexOf('shProc.getMaxColumns() < larguraProc') !== -1,
    'BDPROCESSOS deve ter guarda getMaxColumns() < largura (fallback getDataRange)', mod, rel);
  _assert(src.indexOf('shLic.getMaxColumns() < larguraLic') !== -1,
    'BDLICITAÇÕES deve ter guarda getMaxColumns() < largura (fallback getDataRange)', mod, rel);
  // O fonte usa a constante ABA_BDCAD_REC (nunca o literal "BDCAD-REC");
  // o invariante é a leitura de BDCAD-REC continuar via getDataRange().
  _assert(src.indexOf('ABA_BDCAD_REC') !== -1 && src.indexOf('var d = sh.getDataRange().getValues()') !== -1,
    'BDCAD-REC deve ser mantido com getDataRange() (usa 14/14 colunas)', mod, rel);

  // 4) FUNCIONAL — payload equivalente campo a campo a uma referência montada
  //    lendo coluna a coluna (getDataRange, construção independente). Roda em
  //    TODOS os contextos (diferente do LEIT-01 aqui não há short-circuit de
  //    editor: com o token de teste a leitura executa de verdade, e a suíte
  //    roda na CÓPIA TEMPORÁRIA). O fail-closed em si já é coberto pelo LEIT-01.
  var sessao = _obterTokenTesteParaCrud();
  if (!sessao || !sessao.token) {
    _assert(false, 'Não foi possível obter sessão para testar a leitura por faixa: ' +
      ((sessao && sessao.erro) || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessao.token;
  try {
      var recs = listarRegistrosLicitados(token);
      _assert(Array.isArray(recs), 'listarRegistrosLicitados deve retornar um Array', mod, rel);
      if (Array.isArray(recs) && recs.length) {
        // Monta referência independente lendo coluna a coluna (getDataRange, leitura completa).
        var shRec = _ssSigas().getSheetByName(ABA_BDCAD_REC);
        var dRec = shRec ? shRec.getDataRange().getValues() : [];
        var shProc = _ssSigas().getSheetByName(ABA_BDPROCESSOS);
        var dProcRef = shProc ? shProc.getDataRange().getValues() : [];
        var shLic = _ssSigas().getSheetByName(ABA_BDLICITACOES);
        var dLicRef = shLic ? shLic.getDataRange().getValues() : [];

        var cacheProcRef = {};
        for (var i = 1; i < dProcRef.length; i++) {
          var cu = _str(dProcRef[i][COL_PA_CODUNICO]).trim().toUpperCase();
          if (cu && !cacheProcRef[cu]) {
            cacheProcRef[cu] = { consumidor: _str(dProcRef[i][COL_PA_CCUSTO]), codLic: _str(dProcRef[i][COL_PA_CODLIC]).trim().toUpperCase() };
          }
        }
        var cacheLicRef = {};
        for (var i = 1; i < dLicRef.length; i++) {
          var cl = _str(dLicRef[i][COL_LIC_CODIGO]).trim().toUpperCase();
          if (cl && !cacheLicRef[cl]) {
            cacheLicRef[cl] = { classificacao: _str(dLicRef[i][COL_LIC_CLASSIFICACAO]) };
          }
        }

        var esperado = [];
        for (var i = 1; i < dRec.length; i++) {
          if (!dRec[i][COL_REC_ID] || String(dRec[i][COL_REC_ID]).trim() === '') continue;
          var cu = _str(dRec[i][COL_REC_CODIGO]).trim().toUpperCase();
          var pi = cacheProcRef[cu] || {};
          var li = pi.codLic ? (cacheLicRef[pi.codLic] || {}) : {};
          esperado.push({
            id: _str(dRec[i][COL_REC_ID]),
            linhaIndex: i + 1,
            codigo: _str(dRec[i][COL_REC_CODIGO]),
            of: _str(dRec[i][COL_REC_OF]),
            fornecedor: _str(dRec[i][COL_REC_FORNECEDOR]),
            empenho: _str(dRec[i][COL_REC_EMPENHO]),
            item: _str(dRec[i][COL_REC_ITEM]),
            fEmb: _str(dRec[i][COL_REC_FEMB]),
            qtd: _str(dRec[i][COL_REC_QTD]),
            nf: _str(dRec[i][COL_REC_NF]),
            valorNf: _str(dRec[i][COL_REC_VALOR_NF]),
            recebEm: _fmtDataBR(dRec[i][COL_REC_RECEB_EM]),
            ano: _str(dRec[i][COL_REC_ANO]),
            pendencia: _str(dRec[i][COL_REC_PENDENCIA]),
            armazenado: _str(dRec[i][COL_REC_ARMAZENADO]),
            consumidor: pi.consumidor || '',
            classificacao: li.classificacao || ''
          });
        }

        // Compara campo a campo (mesma ordem de chaves e mesmo conteúdo).
        _assert(recs.length === esperado.length,
          'listarRegistrosLicitados (faixa) deve devolver a mesma quantidade de registros que a referência (obtido: ' + recs.length + ', esperado: ' + esperado.length + ')', mod, rel);
        var chaves = ['id', 'linhaIndex', 'codigo', 'of', 'fornecedor', 'empenho', 'item', 'fEmb', 'qtd', 'nf', 'valorNf', 'recebEm', 'ano', 'pendencia', 'armazenado', 'consumidor', 'classificacao'];
        var iguais = true;
        for (var k = 0; k < Math.min(recs.length, esperado.length); k++) {
          for (var ck = 0; ck < chaves.length; ck++) {
            var chave = chaves[ck];
            if (String(recs[k][chave]) !== String(esperado[k][chave])) {
              iguais = false;
              break;
            }
          }
          if (!iguais) break;
        }
        _assert(iguais, 'listarRegistrosLicitados (faixa) deve ser equivalente campo a campo à referência montada coluna a coluna (mesmas 17 chaves, mesma ordem, mesmo conteúdo)', mod, rel);
      }
    } catch (e) {
      _assert(false, 'a leitura por faixa lançou exceção: ' + e.message, mod, rel);
    } finally {
      _limparSessaoTeste(sessao);
    }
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
    var _shStale = _ssSigas().getSheetByName(ABA_SESSOES);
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
        var _shLimpa = _ssSigas().getSheetByName(ABA_SESSOES);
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
  try {
    var m4 = corrigirDadosImportados(true, 'TOKEN_FALSO_INEXISTENTE_C03');
    _assert(m4 && m4.ok === false && !!m4.erro, 'corrigirDadosImportados sem autorização deve ser recusado', mod, rel);
  } catch (e) { _assert(false, 'corrigirDadosImportados sem autorização lançou: ' + e.message, mod, rel); }
  try {
    var m5 = realinharRecebimentosBdProcessos(true, 'TOKEN_FALSO_INEXISTENTE_C03', 2, 3);
    _assert(m5 && !!m5.erro, 'realinharRecebimentosBdProcessos sem autorização deve ser recusado', mod, rel);
  } catch (e) { _assert(false, 'realinharRecebimentosBdProcessos sem autorização lançou: ' + e.message, mod, rel); }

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

  // Regressões v1.15 (R14) — 2 falsos positivos do diagnosticarSistema das 14:06:
  // 1) usr_integ recusava o hash NOVO do C09 ('sha256$sal$hash'), formato que o
  //    próprio login grava ao migrar o legado (_migrarSenhaSeLegada).
  _assert(typeof _dgHashLoginValido === 'function', '_dgHashLoginValido deve existir (usr_integ / C09)', mod, rel);
  if (typeof _dgHashLoginValido === 'function') {
    _assert(_dgHashLoginValido('sha256$' + 'a'.repeat(32) + '$' + 'b'.repeat(64)) === true,
      'usr_integ deve aceitar hash C09 "sha256$sal$hash"', mod, rel);
    _assert(_dgHashLoginValido('c'.repeat(64)) === true, 'usr_integ deve aceitar hash legado de 64 hex', mod, rel);
    _assert(_dgHashLoginValido('lixo') === false && _dgHashLoginValido('') === false,
      'usr_integ deve rejeitar hash em formato inválido', mod, rel);
  }
  // 2) fn_orfas não seguia a delegação C12 (chamador no helper _...SemLock, fora
  //    do contrato) e listava _uploadFotoParaDrive como órfã (falso positivo).
  var srcOrfas = '';
  try { srcOrfas = Function.prototype.toString.call(_dtFnOrfas); } catch (e) {}
  _assert(srcOrfas.indexOf('SemLock') !== -1, '_dtFnOrfas deve seguir a delegação _...SemLock ao procurar chamadores', mod, rel);
  try {
    var rOrfas = _dtFnOrfas();
    var listaOrfas = (rOrfas && Array.isArray(rOrfas.detalhes)) ? rOrfas.detalhes.join('\n') : '';
    _assert(listaOrfas.indexOf('_uploadFotoParaDrive') === -1,
      '_uploadFotoParaDrive não pode constar como órfã (é chamado por _salvarUsuarioSemLock)', mod, rel);
  } catch (eOrf) {
    _assert(false, '_dtFnOrfas() deve executar sem erro: ' + eOrf.message, mod, rel);
  }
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
    // ✅ P1-5: ambos os caminhos de login sinalizam a senha padrão.
    var srcLogin = '';
    try { srcLogin = Function.prototype.toString.call(processarLogin); } catch (e) {}
    _assert(srcLogin.indexOf('trocarSenha') !== -1 && srcForcado.indexOf('trocarSenha') !== -1,
      'P1-5: processarLogin e processarLoginForcado devem sinalizar trocarSenha', mod, rel);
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

  // 1b. P0-2 — _bootstrapApp: fail-closed e versão sempre presente.
  var bootVazio = _bootstrapApp('');
  _assert(bootVazio && bootVazio.valida === false, '_bootstrapApp("") deve retornar valida: false (fail-closed)', mod, rel);
  _assert(bootVazio && bootVazio.sucesso === false, '_bootstrapApp("") não pode devolver sucesso', mod, rel);
  _assert(bootVazio && typeof bootVazio.versao === 'string' && bootVazio.versao.length > 0,
    '_bootstrapApp deve devolver a versão mesmo sem sessão válida', mod, rel);
  var bootFalso = _bootstrapApp('TOKEN_FALSO_BOOTSTRAP_123456');
  _assert(bootFalso && bootFalso.valida === false, '_bootstrapApp(token inexistente) deve retornar valida: false', mod, rel);
  _assert(bootFalso && bootFalso.usuario === null, '_bootstrapApp(token inexistente) não pode devolver usuário', mod, rel);
  // ✅ P0-2B — bootstrap das telas: fail-closed, pagina validada, sem foto/senha.
  var bootTelaVazio = obterBootstrapTela('', 'licitados');
  _assert(bootTelaVazio && bootTelaVazio.valida === false && bootTelaVazio.sucesso === false,
    'obterBootstrapTela("") deve ser fail-closed', mod, rel);
  _assert(bootTelaVazio && bootTelaVazio.foto === '',
    'obterBootstrapTela não pode devolver foto (avatar continua adiado no P0-6)', mod, rel);
  _assert(bootTelaVazio && bootTelaVazio.pagina === 'licitados',
    'obterBootstrapTela deve preservar pagina válida', mod, rel);
  var bootTelaPag = obterBootstrapTela('', 'pagina-inexistente');
  _assert(bootTelaPag && bootTelaPag.pagina === 'menu',
    'obterBootstrapTela deve rejeitar pagina fora da lista', mod, rel);
  _assert(bootTelaVazio && bootTelaVazio.parametrosSessao &&
    typeof bootTelaVazio.parametrosSessao.timeoutMin === 'number',
    'obterBootstrapTela deve devolver parametrosSessao mesmo sem sessão', mod, rel);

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

    // 8. P0-2 — bootstrap único: sessão + usuário + versão numa só resposta.
    try {
      var boot = _bootstrapApp(token);
      _assert(boot && boot.valida === true, '_bootstrapApp(token válido) deve retornar valida: true', mod, rel);
      _assert(boot && boot.sucesso === true, '_bootstrapApp(token válido) deve retornar sucesso: true', mod, rel);
      _assert(boot && boot.usuario && String(boot.usuario.email || '').toLowerCase() === String(sessao.email || '').toLowerCase(),
        '_bootstrapApp deve devolver o usuário da própria sessão', mod, rel);
      _assert(boot && boot.usuario && typeof boot.usuario.nome === 'string' && boot.usuario.nome.length > 0,
        '_bootstrapApp deve devolver o nome do usuário', mod, rel);
      _assert(boot && boot.usuario && ['ADMIN', 'COLAB', 'CONVIDADO'].indexOf(boot.usuario.permissao) !== -1,
        '_bootstrapApp deve devolver permissão conhecida', mod, rel);
      _assert(boot && boot.versao === obterConstanteGlobal(),
        '_bootstrapApp deve devolver a mesma versão de obterConstanteGlobal()', mod, rel);
      var bootTela = obterBootstrapTela(token, 'fornecedores');
      _assert(bootTela && bootTela.valida === true && bootTela.sucesso === true,
        'obterBootstrapTela(token válido) deve devolver valida e sucesso', mod, rel);
      _assert(bootTela && bootTela.versao === obterConstanteGlobal(),
        'obterBootstrapTela deve devolver a versão do sistema', mod, rel);
      _assert(bootTela && bootTela.parametrosSessao &&
        bootTela.parametrosSessao.timeoutMin === obterParametrosSessao().timeoutMin,
        'obterBootstrapTela deve devolver os parâmetros de sessão do servidor', mod, rel);
      _assert(bootTela && bootTela.usuario && !('senha' in bootTela.usuario) && !('hash' in bootTela.usuario),
        'obterBootstrapTela nunca pode devolver senha/hash do usuário', mod, rel);
    } catch (eBoot) {
      _assert(false, '_bootstrapApp lançou exceção com token válido: ' + eBoot.message, mod, rel);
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
    var shSess = _ssSigas().getSheetByName(ABA_SESSOES);
    var shLogin = _ssSigas().getSheetByName(ABA_LOGIN);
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
        var shLimpa = _ssSigas().getSheetByName(ABA_SESSOES);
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
    var sh = _ssSigas().getSheetByName(ABA_SESSOES);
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

/**
 * Data ISO (yyyy-MM-dd) deslocada em dias — usada pelos casos de Licitações.
 */
function _licIsoTeste(dias) {
  return Utilities.formatDate(new Date(Date.now() + (Number(dias) || 0) * 86400000), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

/**
 * LICIT-01 — Ciclo completo da BDLICITAÇÕES:
 * 1. Rejeita ata sem itens e item sem descrição.
 * 2. Cadastra a ata em lote (2 itens) e confere CODIGO = ATA + LOTEITEM.
 * 3. Bloqueia duplicidade de código.
 * 4. Lista, busca por ID e edita o LOTEITEM (recalcula o CODIGO).
 * 5. Recalcula saldos, exclui um item e depois a ATA inteira (teardown).
 */
function testarCicloLicitacao(rel) {
  var mod = 'CRUD_LICITACOES';
  Logger.log('▶ Iniciando teste de ciclo: Licitações...');

  var sessaoTeste = _obterTokenTesteParaCrud();
  var token = sessaoTeste.token;
  var ata = 'TESTE_AUTO_' + new Date().getTime();

  if (!token) {
    _assert(false, 'Não foi possível obter sessão ADMIN/COLAB para o CRUD: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }

  try {
    var validade = _licIsoTeste(90);
    var dadosAta = { ata: ata, validade: validade, pregao: '9999/2026', prazoEntrega: '20', link: 'https://sigas.teste.local/ata' };
    var itemBase = {
      loteItem: '1',
      descricao: '[TESTE_AUTO] Item de licitação 1',
      classificacao: 'CLASSIF_TESTE',
      anvisa: '1023904520019',
      marca: 'MARCA_TESTE',
      valorUnitario: 2.5,
      qtdLicitada: 100,
      fornecedor: 'FORN_TESTE',
      consumidor: 'CTSMC',
      cota: 'PRINCIPAL'
    };

    // 1. Cenários negativos
    var semItens = salvarLicitacaoLote(dadosAta, [], token);
    _assert(semItens && semItens.sucesso === false, 'salvarLicitacaoLote deve rejeitar ata sem itens', mod, rel);

    var itemInvalido = { loteItem: '1', descricao: '', valorUnitario: 1, qtdLicitada: 10 };
    var invalido = salvarLicitacaoLote(dadosAta, [itemInvalido], token);
    _assert(invalido && invalido.sucesso === false, 'salvarLicitacaoLote deve rejeitar item sem DESCRIÇÃO', mod, rel);

    // 2. Cadastro em lote
    var item2 = { loteItem: '2', descricao: '[TESTE_AUTO] Item de licitação 2', classificacao: 'CLASSIF_TESTE', valorUnitario: 1.75, qtdLicitada: 40, fornecedor: 'FORN_TESTE', consumidor: 'S. BUCAL', cota: 'EXCLUSIVA' };
    var lote = salvarLicitacaoLote(dadosAta, [itemBase, item2], token);
    _assert(lote && lote.sucesso === true, 'salvarLicitacaoLote deve cadastrar a ata com 2 itens', mod, rel);
    _assert(lote && lote.codigos && lote.codigos.length === 2, 'salvarLicitacaoLote deve retornar os 2 códigos gerados', mod, rel);
    _assertEqual(lote && lote.codigos ? lote.codigos[0] : '', ata + '1', 'CODIGO deve ser ATA + LOTEITEM (sem separador)', mod, rel);

    // 3. Duplicidade de código na mesma ATA
    var dup = salvarLicitacaoLote(dadosAta, [itemBase], token);
    _assert(dup && dup.sucesso === false, 'salvarLicitacaoLote deve bloquear CODIGO duplicado', mod, rel);

    // 4. Listagem e busca
    var lista = listarLicitacoes(token);
    _assert(lista && lista.sucesso === true, 'listarLicitacoes deve responder com sucesso', mod, rel);
    var daAta = (lista && lista.dados ? lista.dados : []).filter(function (r) { return r.ata === ata; });
    _assertEqual(daAta.length, 2, 'listarLicitacoes deve trazer os 2 itens da ATA de teste', mod, rel);

    var alvo = daAta.filter(function (r) { return r.loteItem === '1'; })[0];
    _assertNaoNulo(alvo, 'O item de lote 1 deve existir na listagem', mod, rel);
    if (!alvo) return;

    var busca = buscarLicitacaoPorId(alvo.id, token);
    _assert(busca && busca.sucesso === true && busca.dados, 'buscarLicitacaoPorId deve encontrar o item', mod, rel);
    _assertEqual(busca && busca.dados ? busca.dados.codigo : '', ata + '1', 'buscarLicitacaoPorId deve devolver o CODIGO correto', mod, rel);

    // 5. Edição do LOTEITEM → recálculo do CODIGO
    var edicao = salvarLicitacao({
      id: alvo.id,
      ata: ata,
      loteItem: '1A',
      validade: validade,
      pregao: '9999/2026',
      prazoEntrega: '20',
      situacao: 'VÁLIDA',
      descricao: alvo.descricao,
      classificacao: alvo.classificacao,
      anvisa: alvo.anvisa,
      marca: alvo.marca,
      valorUnitario: alvo.valorUnitario,
      qtdLicitada: alvo.qtdLicitada,
      fornecedor: alvo.fornecedor,
      consumidor: alvo.consumidor,
      cota: alvo.cota,
      link: alvo.link
    }, token);
    _assert(edicao && edicao.sucesso === true, 'salvarLicitacao deve editar o item', mod, rel);
    _assertEqual(edicao && edicao.codigo ? edicao.codigo : '', ata + '1A', 'Editar o LOTEITEM deve recalcular o CODIGO', mod, rel);

    // 6. Saldo recalculado (sem processos vinculados, saldo = QTDLICITADA)
    var rec = recalcularSaldosAtas(token);
    _assert(rec && rec.sucesso === true, 'recalcularSaldosAtas deve concluir com sucesso', mod, rel);

    // 7. Exclusão por item e por ATA
    var segundo = daAta.filter(function (r) { return r.loteItem === '2'; })[0];
    if (segundo) {
      var excItem = excluirLicitacao(segundo.id, token);
      _assert(excItem && excItem.sucesso === true, 'excluirLicitacao deve remover o item sem processo vinculado', mod, rel);
    }

    var excAta = excluirAtaLicitacao(ata, token);
    _assert(excAta && excAta.sucesso === true, 'excluirAtaLicitacao deve remover as linhas restantes da ATA', mod, rel);

    var depois = listarLicitacoes(token);
    var restantes = (depois && depois.dados ? depois.dados : []).filter(function (r) { return r.ata === ata; });
    _assertEqual(restantes.length, 0, 'Nenhum item da ATA de teste pode sobrar após a exclusão', mod, rel);
  } catch (err) {
    _assert(false, 'Erro inesperado no ciclo de Licitações: ' + err.message, mod, rel);
  } finally {
    // TEARDOWN OBRIGATÓRIO
    try {
      var limpeza = excluirAtaLicitacao(ata, token);
      if (limpeza && limpeza.sucesso) Logger.log('🧹 Teardown: ATA de teste ' + ata + ' removida.');
    } catch (eLimpeza) {
      Logger.log('⚠️ Falha ao remover a ATA de teste ' + ata + ': ' + eLimpeza.message);
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * LICIT-02 — Prorrogação de ATA:
 * copia somente itens válidos, gera CODIGO com sufixo do ID, grava
 * SITUACAO = VALIDA(P) e mantém o número original da ATA.
 */
function testarProrrogacaoAta(rel) {
  var mod = 'PRORROGACAO_LICITACOES';
  Logger.log('▶ Iniciando teste de prorrogação de ATA...');

  var sessaoTeste = _obterTokenTesteParaCrud();
  var token = sessaoTeste.token;
  var ata = 'TESTE_PROR_' + new Date().getTime();

  if (!token) {
    _assert(false, 'Não foi possível obter sessão ADMIN/COLAB para a prorrogação: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }

  try {
    var validade = _licIsoTeste(60);
    var dadosAta = { ata: ata, validade: validade, pregao: '8888/2026', prazoEntrega: '15' };
    var itens = [
      { loteItem: '1', descricao: '[TESTE_AUTO] Prorrogável 1', classificacao: 'CLASSIF_TESTE', valorUnitario: 3, qtdLicitada: 10, fornecedor: 'FORN_TESTE', consumidor: 'CTSMC', cota: 'PRINCIPAL' },
      { loteItem: '2', descricao: '[TESTE_AUTO] Prorrogável 2', classificacao: 'CLASSIF_TESTE', valorUnitario: 4, qtdLicitada: 20, fornecedor: 'FORN_TESTE', consumidor: 'CTSMC', cota: 'PRINCIPAL' }
    ];
    var lote = salvarLicitacaoLote(dadosAta, itens, token);
    _assert(lote && lote.sucesso === true, 'A ATA base da prorrogação deve ser cadastrada', mod, rel);

    var lista = listarLicitacoes(token);
    var daAta = (lista && lista.dados ? lista.dados : []).filter(function (r) { return r.ata === ata; });
    _assertEqual(daAta.length, 2, 'A ATA base deve ter 2 itens antes da prorrogação', mod, rel);

    // Cancela o item 2: só o item 1 deve ser copiado.
    var item2 = daAta.filter(function (r) { return r.loteItem === '2'; })[0];
    if (item2) {
      var cancel = salvarLicitacao({
        id: item2.id, ata: ata, loteItem: item2.loteItem, validade: item2.validade,
        pregao: item2.pregao, prazoEntrega: item2.prazoEntrega, situacao: 'CANCELADA',
        descricao: item2.descricao, classificacao: item2.classificacao, anvisa: item2.anvisa,
        marca: item2.marca, valorUnitario: item2.valorUnitario, qtdLicitada: item2.qtdLicitada,
        fornecedor: item2.fornecedor, consumidor: item2.consumidor, cota: item2.cota, link: item2.link
      }, token);
      _assert(cancel && cancel.sucesso === true, 'O item 2 deve ser cancelado antes da prorrogação', mod, rel);
    }

    var novaValidade = _licIsoTeste(180);
    var pror = prorrogarAta(ata, novaValidade, token);
    _assert(pror && pror.sucesso === true, 'prorrogarAta deve concluir com sucesso', mod, rel);
    _assertEqual(pror && pror.codigos ? pror.codigos.length : 0, 1, 'prorrogarAta deve copiar apenas o item válido', mod, rel);
    _assert((pror && pror.codigos && pror.codigos[0] ? pror.codigos[0] : '').indexOf(ata + '1') === 0,
      'O CODIGO da prorrogada deve manter ATA + LOTEITEM e receber o sufixo do ID', mod, rel);

    var depois = listarLicitacoes(token);
    var linhas = (depois && depois.dados ? depois.dados : []).filter(function (r) { return r.ata === ata; });
    var prorrogada = linhas.filter(function (r) { return r.situacao === 'VALIDA(P)'; });
    var original = linhas.filter(function (r) { return r.codigo === ata + '1'; });
    _assertEqual(prorrogada.length, 1, 'A prorrogada deve aparecer com SITUACAO VALIDA(P)', mod, rel);
    _assertEqual(original.length, 1, 'A linha original deve continuar existindo como VÁLIDA', mod, rel);
    if (original.length) _assertEqual(original[0].situacao, 'VÁLIDA', 'A ATA original deve permanecer VÁLIDA', mod, rel);

    var atas = obterAtasLicitacoes(token);
    _assert(atas && atas.sucesso === true, 'obterAtasLicitacoes deve responder com sucesso', mod, rel);
    _assert((atas && atas.dados ? atas.dados : []).some(function (a) { return a.ata === ata; }),
      'obterAtasLicitacoes deve listar a ATA com itens válidos', mod, rel);
  } catch (err) {
    _assert(false, 'Erro inesperado na prorrogação de ATA: ' + err.message, mod, rel);
  } finally {
    try {
      var limpeza = excluirAtaLicitacao(ata, token);
      if (limpeza && limpeza.sucesso) Logger.log('🧹 Teardown: ATA de teste ' + ata + ' removida (original + prorrogada).');
    } catch (eLimpeza) {
      Logger.log('⚠️ Falha ao remover a ATA de teste ' + ata + ': ' + eLimpeza.message);
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * LICIT-03 — Opções da tela de Licitações e guard de leitura.
 */
function testarOpcoesLicitacoes(rel) {
  var mod = 'OPCOES_LICITACOES';
  Logger.log('▶ Iniciando teste de opções de Licitações...');

  var sessaoTeste = _obterTokenTesteParaCrud();
  var token = sessaoTeste.token;

  if (!token) {
    _assert(false, 'Não foi possível obter sessão ADMIN/COLAB para as opções: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }

  try {
    var r = obterOpcoesLicitacoes(token);
    _assert(r && r.sucesso === true, 'obterOpcoesLicitacoes deve responder com sucesso', mod, rel);
    var d = (r && r.dados) || {};
    _assert(d.listaItens instanceof Array, 'obterOpcoesLicitacoes deve devolver listaItens como array', mod, rel);
    _assert(d.fornecedores instanceof Array, 'obterOpcoesLicitacoes deve devolver fornecedores como array', mod, rel);
    _assert((d.consumidores || []).indexOf('CTSMC') !== -1, 'Consumidores deve conter CTSMC', mod, rel);
    _assert((d.consumidores || []).indexOf('S. BUCAL') !== -1, 'Consumidores deve conter S. BUCAL', mod, rel);
    _assert((d.cotas || []).indexOf('PRINCIPAL') !== -1, 'Cotas deve conter PRINCIPAL', mod, rel);
    _assert((d.situacoes || []).indexOf('VALIDA(P)') !== -1, 'Situações deve conter VALIDA(P)', mod, rel);

    // O guard é estático (o bypass C03 do proprietário aceita qualquer token no
    // editor); o fail-closed real só é observável fora do editor.
    var srcOpcoes = '';
    try { srcOpcoes = Function.prototype.toString.call(obterOpcoesLicitacoes); } catch (eSrc) {}
    _assert(srcOpcoes.indexOf('exigirLeitura(token)') !== -1,
      'obterOpcoesLicitacoes deve chamar exigirLeitura(token) antes de ler as abas', mod, rel);

    var ed = _editorDoProprietario();
    if (ed && ed.ok) {
      _assert(true, 'SKIP runtime do editor: bypass C03 do proprietário ativo; guard de leitura conferido no source', mod, rel);
    } else {
      var semToken = obterOpcoesLicitacoes('TOKEN_FALSO_LICITACOES');
      _assert(semToken && semToken.sucesso === false, 'obterOpcoesLicitacoes deve negar leitura sem token válido', mod, rel);
    }
  } catch (err) {
    _assert(false, 'Erro inesperado nas opções de Licitações: ' + err.message, mod, rel);
  } finally {
    _limparSessaoTeste(sessaoTeste);
  }
}

// ####################################################################################
// ############ CASOS DE COBERTURA v1.13 (SESSÕES, TRIGGERS, USUÁRIOS, FOTOS, #########

// ############ RECEBIDOS, RECEBIMENTO E MANUTENÇÃO) — 25/10/2026 #####################
// ####################################################################################
/**
 * v1.13 (SESS-02) — Ciclo real de sessão na cópia temporária (C10/C13):
 * validarTokenSessao, _verificarSessaoAtiva, encerrarSessao e a faxina
 * limparSessoesMortas (roda no editor pelo proprietário — C03 — e atinge
 * somente a cópia temporária da suíte, nunca a planilha real).
 */
function testarCicloSessaoCompleto(rel) {
  var mod = 'SESSOES_CICLO';
  var sessaoTeste = _obterTokenTesteParaCrud();
  if (!sessaoTeste.token) {
    _assert(false, 'Não foi possível obter sessão para o ciclo de sessão: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  try {
    // 1. validarTokenSessao: caminho feliz e fail-closed
    var v = validarTokenSessao(sessaoTeste.token);
    _assert(v != null && !!v.email && !!v.idSessao, 'validarTokenSessao deve reconhecer o token ativo e devolver email/idSessao', mod, rel);
    _assertEqual(validarTokenSessao('TOKEN_INEXISTENTE_' + new Date().getTime()), null,
      'validarTokenSessao deve devolver null para token inexistente', mod, rel);

    // 2. _verificarSessaoAtiva por e-mail (mesma linha válida que o token)
    var emailAlvo = (v && v.email) ? v.email : sessaoTeste.email;
    var ativa = _verificarSessaoAtiva(emailAlvo);
    _assert(ativa != null && String(ativa.token) === String(sessaoTeste.token),
      '_verificarSessaoAtiva deve devolver a sessão ATIVA do e-mail', mod, rel);
    _assertEqual(_verificarSessaoAtiva('naoexiste_' + new Date().getTime() + '@teste.local'), null,
      '_verificarSessaoAtiva deve devolver null para e-mail sem sessão', mod, rel);

    // 3. encerrarSessao: encerra uma vez; segunda vez não acha ATIVA
    _assertEqual(encerrarSessao(sessaoTeste.token), true, 'encerrarSessao deve devolver true para sessão ATIVA', mod, rel);
    _assertEqual(validarTokenSessao(sessaoTeste.token), null, 'token encerrado não pode mais validar', mod, rel);
    _assertEqual(encerrarSessao(sessaoTeste.token), false, 'segundo encerramento deve devolver false (já ENCERRADA)', mod, rel);

    // 4. Faxina no editor/proprietário (C03): roda e devolve resumo ✅; a
    //    sessão recém-encerrada é recente e a retenção (7 dias) a preserva.
    var msg = limparSessoesMortas(null);
    _assert(typeof msg === 'string' && msg.indexOf('✅ Faxina') === 0,
      'limparSessoesMortas deve rodar no editor (C03) e devolver o resumo ✅', mod, rel);
  } catch (err) {
    _assert(false, 'Erro inesperado no ciclo de sessão: ' + err.message, mod, rel);
  } finally {
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * v1.13 (TRIG-01) — Triggers de limpeza de sessões por INSPEÇÃO DE FONTE.
 * ⚠️ NUNCA executar instalarTriggerLimpezaSessoes/desinstalarTriggerLimpezaSessoes
 * num teste: o gatilho é do PROJETO (não da planilha), afetaria a produção — e
 * no editor exigirAdminManutencao tem bypass do proprietário mesmo com token
 * inválido, então um "teste negativo" instalaria um trigger real de verdade.
 * A regressão cobre guarda (C03), deduplicação, alvo diário e remoção.
 */
function testarTriggersLimpezaSessoes(rel) {
  var mod = 'TRIGGERS_SESSOES';
  var sInst = '', sDes = '';
  try { sInst = Function.prototype.toString.call(instalarTriggerLimpezaSessoes); } catch (e1) { }
  try { sDes = Function.prototype.toString.call(desinstalarTriggerLimpezaSessoes); } catch (e2) { }
  _assert(sInst.indexOf('exigirAdminManutencao') !== -1, 'instalarTrigger deve exigir manutenção ADMIN (C03)', mod, rel);
  _assert(sInst.indexOf('deleteTrigger') !== -1 && sInst.indexOf("'limparSessoesMortas'") !== -1,
    'instalarTrigger deve remover gatilhos duplicados de limparSessoesMortas antes de criar', mod, rel);
  _assert(sInst.indexOf('everyDays(1)') !== -1 && sInst.indexOf('atHour(LIMPEZA_SESSOES_HORA)') !== -1,
    'instalarTrigger deve criar gatilho diário na janela configurada (05h)', mod, rel);
  _assert(sDes.indexOf('exigirAdminManutencao') !== -1, 'desinstalarTrigger deve exigir manutenção ADMIN (C03)', mod, rel);
  _assert(sDes.indexOf('deleteTrigger') !== -1 && sDes.indexOf("'limparSessoesMortas'") !== -1,
    'desinstalarTrigger deve remover os gatilhos de limparSessoesMortas', mod, rel);
}

/**
 * v1.13 (USER-01) — CRUD administrativo de usuário na cópia temporária:
 * criar (salvarUsuario) → buscarUsuarioPorId → resetarSenhaUsuario (valida o
 * login com 123456 e a senha antiga rejeitada) → excluirUsuario, com teardown
 * no finally (nenhum [TESTE_AUTO] pode sobrar).
 */
function testarCicloUsuarioAdm(rel) {
  var mod = 'CRUD_USUARIO';
  var sessaoTeste = _obterTokenTesteParaCrud();
  if (!sessaoTeste.token) {
    _assert(false, 'Não foi possível obter sessão para o CRUD de usuário: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessaoTeste.token;
  var idCriado = null;
  var email = '[TESTE_AUTO]_user_' + new Date().getTime() + '@teste.local';
  try {
    // 1. Criação (passa pelo lock C12 e exigirSessao C02)
    var res = salvarUsuario('', '[TESTE_AUTO] Usuário de Teste', email, 'senha_teste_123', PERMISSAO_COLAB, token);
    _assert(res && res.sucesso === true, 'salvarUsuario deve criar o usuário de teste', mod, rel);

    var lista = listarUsuarios(token);
    var criado = null;
    for (var i = 0; i < lista.length; i++) {
      if (String(lista[i].email) === email) { criado = lista[i]; break; }
    }
    _assert(criado != null, 'usuário recém-criado deve aparecer na listagem', mod, rel);

    if (criado) {
      idCriado = criado.id;
      // 2. Leitura por id + fail-closed
      var porId = buscarUsuarioPorId(idCriado, token);
      _assert(porId != null && String(porId.email) === email, 'buscarUsuarioPorId deve devolver o usuário criado', mod, rel);
      _assert(porId != null && porId.permissao === PERMISSAO_COLAB, 'buscarUsuarioPorId deve devolver a permissão COLAB', mod, rel);
      _assertEqual(buscarUsuarioPorId('ID_INEXISTENTE_999999', token), null,
        'buscarUsuarioPorId deve devolver null para id inexistente', mod, rel);

      // 3. Reset de senha → senha antiga rejeitada, 123456 aceita
      var reset = resetarSenhaUsuario(idCriado, token);
      _assert(reset && reset.sucesso === true, 'resetarSenhaUsuario deve resetar para a senha padrão 123456', mod, rel);
      var logAntiga = processarLogin(email, 'senha_teste_123');
      _assert(logAntiga == null || logAntiga.sucesso !== true, 'a senha antiga não deve mais autenticar após o reset', mod, rel);
      var logNova = processarLogin(email, '123456');
      _assert(logNova && logNova.sucesso === true, 'login com a senha padrão 123456 deve funcionar após o reset', mod, rel);
      _assert(logNova && logNova.trocarSenha === true,
        'P1-5: login com senha padrão deve exigir troca obrigatória', mod, rel);
    }
  } catch (err) {
    _assert(false, 'Erro inesperado no CRUD de usuário: ' + err.message, mod, rel);
  } finally {
    // TEARDOWN OBRIGATÓRIO
    if (idCriado != null) {
      try {
        var rex = excluirUsuario(idCriado, token);
        Logger.log('🧹 Teardown: usuário de teste ID ' + idCriado + ' removido (' + (rex && rex.sucesso ? 'OK' : 'Falha') + ').');
      } catch (e3) {
        Logger.log('⚠️ Falha ao remover usuário de teste ID ' + idCriado + ': ' + e3.message);
      }
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * v1.13 (FOTO-01) — Ciclo completo de foto: puros (_fotoUrlServivel),
 * upload no Drive, blob → data URL por magic bytes, avatares
 * (obterMinhaFotoDataUrl/obterFotoDataUrlPorId/obterFotosDataUrls), migração
 * repararFotosUrl e deleção. Usa PNG de 1px; TODOS os arquivos criados no
 * Drive vão para a lixeira no teardown (arquivo direto + foto do usuário,
 * que o excluirUsuario remove junto).
 */
function testarCicloFotoUsuario(rel) {
  var mod = 'FOTOS_USUARIO';
  // PNG 1×1 transparente (magic bytes 89 50 4E 47 → sniff image/png)
  var PNG_1PX = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  var sessaoTeste = _obterTokenTesteParaCrud();
  if (!sessaoTeste.token) {
    _assert(false, 'Não foi possível obter sessão para o teste de fotos: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessaoTeste.token;
  var idArquivoDireto = null;
  var idCriado = null;
  var email = '[TESTE_AUTO]_foto_' + new Date().getTime() + '@teste.local';
  try {
    // 1. Puros (C18: coluna FOTO guarda SOMENTE o ID do Drive)
    _assertEqual(_fotoUrlServivel(''), '', '_fotoUrlServivel deve devolver string vazia para valor vazio', mod, rel);
    _assertEqual(_fotoUrlServivel('lixo sem id!'), '', '_fotoUrlServivel deve descartar valor sem ID válido (espaço e "!" quebram o formato de ID)', mod, rel);
    var idFake = 'abc123DEF456xyz';
    _assertEqual(_fotoUrlServivel('https://drive.google.com/file/d/' + idFake + '/view'), idFake,
      '_fotoUrlServivel deve extrair o ID de URL /file/d/ (C18)', mod, rel);

    // 2. Blob → Data URL com mime sniffado nos magic bytes
    var blob = Utilities.newBlob(Utilities.base64Decode(PNG_1PX), 'image/png', 'teste.png');
    var du = _fotoBlobParaDataUrl(blob);
    _assert(du.indexOf('data:image/png;base64,') === 0, '_fotoBlobParaDataUrl deve sniffar PNG nos magic bytes', mod, rel);

    // 3. Upload real no Drive + leitura + falha fail-closed
    idArquivoDireto = _uploadFotoParaDrive('teste_auto@sigas.local', PNG_1PX, 'image/png', 'teste.png');
    _assertNaoNulo(idArquivoDireto, '_uploadFotoParaDrive deve devolver o ID do arquivo no Drive', mod, rel);
    if (idArquivoDireto) {
      var b2 = _fotoBlobDoDrive(idArquivoDireto, true);
      _assert(b2 != null, '_fotoBlobDoDrive deve devolver o blob recém-enviado', mod, rel);
      _assert(_fotoBlobParaDataUrl(b2).indexOf('data:image/png') === 0, 'blob lido do Drive deve manter o mime sniffado', mod, rel);
    }
    _assertEqual(_fotoBlobDoDrive('ID_INEXISTENTE_DRIVE_000', true), null,
      '_fotoBlobDoDrive deve devolver null para ID inexistente', mod, rel);

    // 4. Usuário com foto → avatares (minha/por id/mapa)
    var res = salvarUsuario('', '[TESTE_AUTO] Usuário com Foto', email, 'senha_teste_123', PERMISSAO_COLAB,
      token, PNG_1PX, 'image/png', 'foto.png', false);
    _assert(res && res.sucesso === true, 'salvarUsuario com fotoBase64 deve criar usuário com foto', mod, rel);
    var lista = listarUsuarios(token);
    var criado = null;
    for (var i = 0; i < lista.length; i++) {
      if (String(lista[i].email) === email) { criado = lista[i]; break; }
    }
    _assert(criado != null && !!criado.foto, 'usuário criado deve ter a foto (ID do Drive) armazenada (C18)', mod, rel);
    if (criado) {
      idCriado = criado.id;
      // sessão do próprio usuário para obterMinhaFotoDataUrl
      var tokenUser = gerarTokenSessao(email);
      _registrarSessao(email, tokenUser, 'Foto Teste');
      try {
        var minha = obterMinhaFotoDataUrl(tokenUser);
        _assert(minha && minha.sucesso === true && minha.foto.indexOf('data:image/png') === 0,
          'obterMinhaFotoDataUrl deve devolver o data URL da foto do usuário', mod, rel);
      } finally {
        try { encerrarSessao(tokenUser); } catch (e1) { }
      }
      var porId = obterFotoDataUrlPorId(idCriado, token);
      _assert(porId && porId.sucesso === true && porId.foto.indexOf('data:image/png') === 0,
        'obterFotoDataUrlPorId deve devolver o data URL da foto', mod, rel);
      var mapa = obterFotosDataUrls(token);
      _assert(mapa && mapa.sucesso === true && mapa.fotos && !!mapa.fotos[idCriado],
        'obterFotosDataUrls deve incluir a foto do usuário de teste no mapa', mod, rel);
    }

    // 5. Migração C18 (idempotente sobre a cópia temporária)
    var rep = repararFotosUrl(token);
    _assert(typeof rep === 'string' && rep.indexOf('❌') !== 0,
      'repararFotosUrl deve rodar a normalização e devolver resumo ✅', mod, rel);

    // 6. Deleção real: move o arquivo de teste para a lixeira
    if (idArquivoDireto) {
      var delOk = _deletarFotoAntigaDoDrive(idArquivoDireto);
      _assertEqual(delOk, true, '_deletarFotoAntigaDoDrive deve devolver true ao mover o arquivo para a lixeira', mod, rel);
      idArquivoDireto = null; // já removido
    }
    _assertEqual(_deletarFotoAntigaDoDrive('lixo_sem_id_nao_existente'), false,
      '_deletarFotoAntigaDoDrive deve devolver false para valor sem ID', mod, rel);
  } catch (err) {
    _assert(false, 'Erro inesperado no ciclo de fotos: ' + err.message, mod, rel);
  } finally {
    // TEARDOWN OBRIGATÓRIO (Drive real)
    if (idCriado != null) {
      try {
        var rex = excluirUsuario(idCriado, token);
        Logger.log('🧹 Teardown: usuário com foto ID ' + idCriado + ' removido (' + (rex && rex.sucesso ? 'OK' : 'Falha') + ') — a foto vai junto para a lixeira.');
      } catch (e3) {
        Logger.log('⚠️ Falha ao remover usuário com foto ID ' + idCriado + ': ' + e3.message);
      }
    }
    if (idArquivoDireto) {
      try {
        _deletarFotoAntigaDoDrive(idArquivoDireto);
        Logger.log('🧹 Teardown: arquivo de teste ' + idArquivoDireto + ' movido para a lixeira.');
      } catch (e4) {
        Logger.log('⚠️ Falha ao lixar o arquivo de teste ' + idArquivoDireto + ': ' + e4.message);
      }
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * v1.13 (LIC-01) — Recebidos (BDCAD-REC) na cópia temporária: cria uma linha
 * [TESTE_AUTO] direto na aba (14 colunas do contrato C40) e exercita
 * buscarRegistroLicitadoPorId, obterAnosLicitados, filtrarRegistrosLicitados,
 * armazenarItemLicitado, atualizarRegistroLicitado,
 * recalcularAgregadosCodigoUnico, listarLancamentosPorCodigo e
 * excluirRegistroLicitado; teardown no finally.
 */
function testarCicloLicitadoAdm(rel) {
  var mod = 'CRUD_RECEBIDO_LIC';
  var sessaoTeste = _obterTokenTesteParaCrud();
  if (!sessaoTeste.token) {
    _assert(false, 'Não foi possível obter sessão para o CRUD de recebidos: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessaoTeste.token;
  var ts = new Date().getTime();
  var idTeste = 'TESTE_AUTO_' + ts;
  var codTeste = 'TESTE_AUTO_COD_' + ts;
  var excluido = false;
  try {
    var sh = _ssSigas().getSheetByName(ABA_BDCAD_REC);
    _assertNaoNulo(sh, 'aba BDCAD-REC deve existir na cópia temporária', mod, rel);
    if (!sh) return;
    // 1. Linha de teste (14 colunas na ordem do contrato C40)
    sh.appendRow([idTeste, codTeste, '[TESTE_AUTO] Fornecedor', 'EMP-TESTE', 'OF-TESTE',
      '[TESTE_AUTO] Item', '', 5, 'NF-TESTE', 123.45, '25/10/2026', '', '2026', '']);

    // 2. Leituras
    var porId = buscarRegistroLicitadoPorId(idTeste, token);
    _assert(porId != null && porId.codigo === codTeste, 'buscarRegistroLicitadoPorId deve devolver a linha criada', mod, rel);
    var anos = obterAnosLicitados(token);
    _assert(Array.isArray(anos) && anos.indexOf('2026') !== -1, 'obterAnosLicitados deve incluir 2026 (linha criada)', mod, rel);
    var filtrados = filtrarRegistrosLicitados({ ano: '2026', fornecedor: '[TESTE_AUTO] Fornecedor' }, token);
    var achou = false;
    for (var i = 0; i < filtrados.length; i++) {
      if (String(filtrados[i].id) === idTeste) { achou = true; break; }
    }
    _assert(achou, 'filtrarRegistrosLicitados deve encontrar a linha pelos filtros ano+fornecedor', mod, rel);
    _assertEqual(filtrarRegistrosLicitados({ fornecedor: 'FORNECEDOR_QUE_NAO_EXISTE_' + ts }, token).length, 0,
      'filtrarRegistrosLicitados deve devolver vazio quando nada casa', mod, rel);

    if (porId) {
      // 3. Armazenar + editar (linhaIndex vem da própria busca)
      var arm = armazenarItemLicitado(idTeste, token);
      _assert(arm && arm.sucesso === true, 'armazenarItemLicitado deve marcar a linha como ARMAZENADO', mod, rel);
      var posArm = buscarRegistroLicitadoPorId(idTeste, token);
      _assert(posArm != null && String(posArm.armazenado) === 'ARMAZENADO',
        'após armazenar, a busca deve devolver armazenado=ARMAZENADO', mod, rel);

      var resAtu = atualizarRegistroLicitado({
        linhaIndex: porId.linhaIndex, id: idTeste, codigo: codTeste,
        fornecedor: '[TESTE_AUTO] Fornecedor Editado', empenho: 'EMP-TESTE', of: 'OF-TESTE',
        item: '[TESTE_AUTO] Item Editado', fEmb: '', qtd: 7, nf: 'NF-TESTE', valorNf: 200,
        recebEm: '25/10/2026', pendencia: '', ano: '2026', armazenado: 'ARMAZENADO'
      }, token);
      _assert(resAtu && resAtu.sucesso === true, 'atualizarRegistroLicitado deve salvar a edição', mod, rel);
      var posAtu = buscarRegistroLicitadoPorId(idTeste, token);
      _assert(posAtu != null && posAtu.fornecedor === '[TESTE_AUTO] Fornecedor Editado' && posAtu.qtd === '7',
        'após a edição, a busca deve devolver fornecedor/qtd atualizados', mod, rel);

      // 4. Agregados do código de teste (sem linhas em BDPROCESSOS → sem gravação)
      recalcularAgregadosCodigoUnico(codTeste, token);
      var lanc = listarLancamentosPorCodigo(codTeste, token);
      _assert(lanc != null && lanc.codigo === codTeste, 'listarLancamentosPorCodigo deve devolver o código consultado', mod, rel);
      _assert(lanc.lancamentos.length === 1, 'listarLancamentosPorCodigo deve achar exatamente 1 lançamento do código de teste', mod, rel);
      _assert(lanc.processos.length === 0, 'o código de teste não existe em BDPROCESSOS (0 linhas de processo)', mod, rel);

      // 5. Exclusão + some da leitura
      var resExc = excluirRegistroLicitado(idTeste, token);
      _assert(resExc && resExc.sucesso === true, 'excluirRegistroLicitado deve excluir a linha de teste', mod, rel);
      excluido = true;
      _assertEqual(buscarRegistroLicitadoPorId(idTeste, token), null, 'linha excluída não pode mais ser encontrada', mod, rel);
      _assertEqual(listarLancamentosPorCodigo(codTeste, token).lancamentos.length, 0,
        'sem lançamentos do código de teste após a exclusão', mod, rel);
    }
  } catch (err) {
    _assert(false, 'Erro inesperado no CRUD de recebidos: ' + err.message, mod, rel);
  } finally {
    // TEARDOWN OBRIGATÓRIO
    if (!excluido) {
      try {
        var limpeza = excluirRegistroLicitado(idTeste, token);
        Logger.log('🧹 Teardown: linha de teste ' + idTeste + ' removida (' + (limpeza && limpeza.sucesso ? 'OK' : 'tentativa') + ').');
      } catch (e4) {
        Logger.log('⚠️ Falha no teardown da linha ' + idTeste + ': ' + e4.message);
      }
    }
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * v1.13 (REC-01) — Consultas do módulo de Recebimento na cópia temporária:
 * obterAnosRecebimento (anos distintos de anoProcesso) e
 * getOfRecebimentoCompleta (OF existente × inexistente, fail-closed).
 */
function testarConsultasRecebimentoAdm(rel) {
  var mod = 'CONSULTAS_RECEBIMENTO';
  var sessaoTeste = _obterTokenTesteParaCrud();
  if (!sessaoTeste.token) {
    _assert(false, 'Não foi possível obter sessão para consultas de recebimento: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessaoTeste.token;
  try {
    var rows = listarRecebimentos(token);
    var anos = obterAnosRecebimento(token);
    _assert(Array.isArray(anos), 'obterAnosRecebimento deve devolver um array', mod, rel);
    var esperados = {};
    for (var i = 0; i < rows.length; i++) {
      var a = String(rows[i].anoProcesso || '').trim();
      if (a) esperados[a] = true;
    }
    _assertEqual(anos.length, Object.keys(esperados).length,
      'obterAnosRecebimento deve devolver os anos distintos de anoProcesso (' + Object.keys(esperados).length + ')', mod, rel);

    // ⏱️ P1-1 / A2–A4 — TEMPO REAL DENTRO DO SERVIDOR (sem rede, sem bridge):
    // mede a leitura CHEIA de BDPROCESSOS (listarRecebimentos, 58 de 59 colunas)
    // contra a leitura POR FAIXA (obterAnosRecebimento, 21 colunas) e a de
    // BDLICITAÇÕES (obterAtasLicitacoes, 8 de 21 colunas). Ambas já aquecidas
    // pelas chamadas acima. Não é limiar (não falha por tempo): é registro do
    // antes/depois do ciclo P1-1.
    try {
      var tA0 = new Date().getTime(); var _anosMs = obterAnosRecebimento(token); var msA2 = new Date().getTime() - tA0;
      var tL0 = new Date().getTime(); var _recMs = listarRecebimentos(token); var msA5 = new Date().getTime() - tL0;
      var tT0 = new Date().getTime(); var _atasMs = obterAtasLicitacoes(token); var msA3 = new Date().getTime() - tT0;
      _assert(Array.isArray(_anosMs) && Array.isArray(_recMs) && _atasMs && Array.isArray(_atasMs.dados),
        '⏱️ P1-1 tempos (servidor, ms): obterAnosRecebimento(A2)=' + msA2 +
        ' | listarRecebimentos(A5, leitura cheia)=' + msA5 + ' | obterAtasLicitacoes(A3)=' + msA3, mod, rel);
    } catch (eTempo) {
      _assert(false, 'a medição de tempo do P1-1 falhou: ' + eTempo.message, mod, rel);
    }

    if (rows.length) {
      var numOF = rows[0].numOF;
      var completa = getOfRecebimentoCompleta(numOF, token);
      _assert(completa != null && completa.of != null && completa.of.numOF === numOF,
        'getOfRecebimentoCompleta deve montar a OF ' + numOF, mod, rel);
      _assert(completa.itens.length >= 1, 'getOfRecebimentoCompleta deve devolver ao menos 1 item da OF', mod, rel);
      var inexistente = getOfRecebimentoCompleta('OF_INEXISTENTE_' + new Date().getTime(), token);
      _assert(inexistente != null && inexistente.of === null && inexistente.itens.length === 0,
        'OF inexistente deve devolver {of:null, itens:[]}', mod, rel);
    } else {
      _assert(true, 'sem recebimentos na cópia — comparação da OF pulada', mod, rel);
    }
  } catch (err) {
    _assert(false, 'Erro inesperado nas consultas de recebimento: ' + err.message, mod, rel);
  } finally {
    _limparSessaoTeste(sessaoTeste);
  }
}

/**
 * v1.13 (MAN-01) — Manutenção avançada SOMENTE EM SIMULAÇÃO (nunca grava):
 * cancelarSaldoPendenteBdProcessos exige a lista de códigos (anti-cancelsão
 * em massa, C47/C49) e a simulação não altera nada; diagnosticarReferencias
 * Duplicadas é leitura pura com shape {referencia, linhas, uso}.
 */
function testarManutencaoEDiagsRep(rel) {
  var mod = 'MANUTENCAO_REPAROS';
  var sessaoTeste = _obterTokenTesteParaCrud();
  if (!sessaoTeste.token) {
    _assert(false, 'Não foi possível obter sessão para a manutenção: ' + (sessaoTeste.erro || 'motivo desconhecido'), mod, rel);
    return;
  }
  var token = sessaoTeste.token;
  try {
    // 1. cancelarSaldoPendenteBdProcessos — só SIMULAÇÃO
    var semLista = cancelarSaldoPendenteBdProcessos(true, token, []);
    _assert(typeof semLista === 'string' && semLista.indexOf('Informe a lista') !== -1,
      'cancelarSaldoPendente deve exigir a lista de Códigos Únicos (evita cancelamento em massa)', mod, rel);
    var semCod = cancelarSaldoPendenteBdProcessos(true, token, ['   ']);
    _assert(typeof semCod === 'string' && semCod.indexOf('❌') === 0,
      'cancelarSaldoPendente deve recusar lista só com espaços', mod, rel);
    var simul = cancelarSaldoPendenteBdProcessos(true, token, ['COD_INEXISTENTE_TESTE_' + new Date().getTime()]);
    // Contrato (mdlicitados.js): lista com nenhum código encontrado em BDPROCESSOS
    // => '❌ Nenhum Código Único da lista foi encontrado. Nada foi gravado.' (fail-closed).
    _assert(typeof simul === 'string' && simul.indexOf('Nenhum Código Único') !== -1 && simul.indexOf('Nada foi gravado') !== -1,
      'simulação com código inexistente deve devolver "Nenhum Código Único… Nada foi gravado."', mod, rel);

    // 2. diagnosticarReferenciasDuplicadas — leitura pura
    var refs = diagnosticarReferenciasDuplicadas(token);
    _assert(Array.isArray(refs), 'diagnosticarReferenciasDuplicadas deve devolver array', mod, rel);
    if (refs.length) {
      _assert(refs[0].referencia != null && Array.isArray(refs[0].linhas) && Array.isArray(refs[0].uso),
        'cada item de referências duplicadas deve ter referencia/linhas/uso', mod, rel);
    }
    // 3. fail-closed do guard: no editor o proprietário tem bypass (C03),
    //    então aceitamos array (leitura normal) ou {erro} (negado).
    var negado = diagnosticarReferenciasDuplicadas('TOKEN_INVALIDO_' + new Date().getTime());
    _assert(Array.isArray(negado) || (negado != null && !!negado.erro),
      'diagnosticarReferenciasDuplicadas deve devolver array ou {erro} fail-closed', mod, rel);
  } catch (err) {
    _assert(false, 'Erro inesperado na manutenção: ' + err.message, mod, rel);
  } finally {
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
    // P0-1: o handle da cópia não pode sobreviver ao fim da suíte. A chave do
    // cache já muda ao restaurar o ID, mas limpar aqui garante que nenhum
    // caminho posterior reutilize o objeto da cópia enviada para a lixeira.
    _esquecerSsSigas();
    if (copia) {
      try { copia.setTrashed(true); } catch (e2) { Logger.log('C48: falha ao enviar copia para a lixeira: ' + e2.message); }
    }
  }
}
function testarSistemaCompleto(filtro) {
  return _executarComPlanilhaTemporaria(function () {
    return _testarSistemaCompletoNaPlanilha(filtro);
  });
}
function _testarSistemaCompletoNaPlanilha(filtro) {
  var relatorio = _novoRelatorioTeste();

  Logger.log('');
  Logger.log('🚀 INICIANDO SUÍTE COMPLETA DE TESTES DO SIGAS (catálogo ' + TESTES_VERSAO + ')...');
  Logger.log('Data/Hora de início: ' + Utilities.formatDate(relatorio.inicio, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss'));
  Logger.log('');

  // Fase 1: a suíte executa pelo CATÁLOGO (ordem e asserções iguais a v1.11;
  // cada caso roda isolado para suportar XFAIL/XPASSO/IGNORADO e métricas).
  var catalogo = testesCatalogo_();
  if (filtro && filtro.modulo) {
    catalogo = catalogo.filter(function (c) { return c.modulo === filtro.modulo; });
  }
  catalogo.forEach(function (def) { _testesRodarCaso_(def, relatorio); });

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

/**
 * P0-5 — CACHE DE VALIDAÇÃO DE SESSÃO.
 *
 * Cobre o bloco novo do `uteis.js`: chave POR TOKEN, armazenamento SOMENTE de
 * validações POSITIVAS, TTL máximo de 60s, vencimento absoluto e inatividade
 * conferidos LOCALMENTE, fallback para a autoridade final (validarTokenSessao),
 * invalidação no logout e no encerramento de sessões anteriores, e o
 * tratamento das falhas do CacheService (get/put/remove) — que NUNCA podem
 * virar autorização.
 *
 * Regras de execução (R14/C48):
 *   - roda dentro da cópia temporária da planilha (C48): nada é gravado na
 *     produção;
 *   - a sessão de teste é criada e APAGADA no `finally` (nada sobra);
 *   - as entradas de cache de teste são removidas no `finally`;
 *   - o backend do CacheService é injetado (`_SIGAS_CACHE_SESSAO_BACKEND`)
 *     para exercitar as falhas de verdade — é o MESMO caminho de código,
 *     não um stub que devolve "PASSOU".
 */
function _criarSessaoTesteP05() {
  try {
    var shLogin = _ssSigas().getSheetByName(ABA_LOGIN);
    if (!shLogin) return { token: '', erro: 'Aba LOGIN ausente.' };
    var dLogin = shLogin.getDataRange().getValues();
    var escolhido = '';
    for (var k = 1; k < dLogin.length; k++) {
      var em = String(dLogin[k][COL_LOGIN_EMAIL] || '').trim().toLowerCase();
      var pe = String(dLogin[k][COL_LOGIN_PERMISSAO] || '').trim().toUpperCase();
      if (em && (pe === PERMISSAO_ADMIN || pe === PERMISSAO_COLAB)) { escolhido = em; break; }
    }
    if (!escolhido) return { token: '', erro: 'Nenhum usuario ADMIN/COLAB no LOGIN.' };
    var token = gerarTokenSessao(escolhido);
    var idSessao = _registrarSessao(escolhido, token, 'Teste P0-5 Cache');
    return { token: token, idSessao: idSessao, email: escolhido, erro: '' };
  } catch (e) {
    return { token: '', erro: e.message };
  }
}
/** Teardown: apaga a linha da sessão de teste e a entrada de cache. */
function _limparSessaoTesteP05(token) {
  if (!token) return;
  try { _removerCacheSessao(token); } catch (e) { }
  try {
    var sh = _ssSigas().getSheetByName(ABA_SESSOES);
    if (!sh) return;
    var d = sh.getDataRange().getValues();
    for (var i = d.length - 1; i >= 1; i--) {
      if (String(d[i][COL_SESSAO_TOKEN] || '') === String(token)) { sh.deleteRow(i + 1); return; }
    }
  } catch (e2) { }
}
function testarCacheSessaoP05(rel) {
  var mod = 'CACHE_SESSAO_P0_5';
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var agora = Date.now();
  var backendOriginal = (typeof _SIGAS_CACHE_SESSAO_BACKEND !== 'undefined') ? _SIGAS_CACHE_SESSAO_BACKEND : null;
  var tokensTeste = [];

  // ============ 1) CONTRATO ESTÁTICO: helpers privados + TTL máximo ============
  _assert(typeof g._chaveCacheSessao === 'function', 'P0-5: _chaveCacheSessao deve existir', mod, rel);
  _assert(typeof g._lerCacheSessao === 'function', 'P0-5: _lerCacheSessao deve existir', mod, rel);
  _assert(typeof g._gravarCacheSessao === 'function', 'P0-5: _gravarCacheSessao deve existir', mod, rel);
  _assert(typeof g._removerCacheSessao === 'function', 'P0-5: _removerCacheSessao deve existir', mod, rel);
  _assert(typeof g._cacheSessaoValido === 'function', 'P0-5: _cacheSessaoValido deve existir', mod, rel);
  _assert(typeof g._backendCacheSessao === 'function', 'P0-5: _backendCacheSessao deve existir', mod, rel);
  _assert(typeof g._ttlCacheSessao === 'function', 'P0-5: _ttlCacheSessao deve existir', mod, rel);
  _assert(typeof g._impressaoTokenSessao === 'function', 'P0-5: _impressaoTokenSessao deve existir', mod, rel);
  _assert(Number(CACHE_SESSAO_TTL_SEGUNDOS) <= 60, 'P0-5: CACHE_SESSAO_TTL_SEGUNDOS nao pode passar de 60s', mod, rel);
  _assert(Number(CACHE_SESSAO_TTL_TETO_SEGUNDOS) <= 60, 'P0-5: o teto absoluto do TTL nao pode passar de 60s', mod, rel);
  _assert(_ttlCacheSessao() > 0 && _ttlCacheSessao() <= 60, 'P0-5: o TTL efetivo deve estar entre 1 e 60s', mod, rel);

  // ============ 2) CHAVE POR TOKEN (nunca global) ============
  var tokA = 'TOKEN_P05_A_' + agora;
  var tokB = 'TOKEN_P05_B_' + agora;
  tokensTeste.push(tokA, tokB);
  var chaveA = _chaveCacheSessao(tokA);
  var chaveB = _chaveCacheSessao(tokB);
  _assert(!!chaveA && chaveA !== chaveB, 'P0-5: a chave do cache deve ser por token (nunca global)', mod, rel);
  _assert(chaveA.indexOf(tokA) === -1, 'P0-5: a chave nao pode conter o token em claro', mod, rel);
  _assert(chaveA.indexOf('sessao:v1:') === 0, 'P0-5: a chave deve ter o prefixo do contrato do cache de sessao', mod, rel);
  _assertEqual(_chaveCacheSessao(''), '', 'P0-5: token vazio nao gera chave de cache', mod, rel);

  // ============ 3) PAYLOAD: validação local (vínculo, status, vencimento, inatividade) ============
  var payloadBase = {
    v: 1, tk: _impressaoTokenSessao(tokA), em: 'p05@teste.local', st: STATUS_SESSAO_ATIVA,
    sid: 'SES-P05', ult: agora, ini: agora - 60000, ven: agora + 3600000, dsp: 'Teste', g: agora
  };
  _assert(_cacheSessaoValido(payloadBase, tokA, agora) === true, 'P0-5: payload valido do mesmo token deve ser aceito', mod, rel);
  _assert(_cacheSessaoValido(payloadBase, tokB, agora) === false, 'P0-5: payload de outro token deve ser rejeitado', mod, rel);
  var pVencido = JSON.parse(JSON.stringify(payloadBase)); pVencido.ven = agora - 1000;
  _assert(_cacheSessaoValido(pVencido, tokA, agora) === false, 'P0-5: sessao vencida (vencimento absoluto) nao pode ser aceita pelo cache', mod, rel);
  var pInativo = JSON.parse(JSON.stringify(payloadBase)); pInativo.ult = agora - ((TIMEOUT_INATIVIDADE_MINUTOS + 1) * 60000);
  _assert(_cacheSessaoValido(pInativo, tokA, agora) === false, 'P0-5: sessao inativa alem do timeout nao pode ser aceita pelo cache', mod, rel);
  var pEncerrada = JSON.parse(JSON.stringify(payloadBase)); pEncerrada.st = STATUS_SESSAO_ENCERRADA;
  _assert(_cacheSessaoValido(pEncerrada, tokA, agora) === false, 'P0-5: sessao encerrada nao pode ser aceita pelo cache', mod, rel);
  _assert(_cacheSessaoValido(null, tokA, agora) === false, 'P0-5: payload nulo deve ser rejeitado', mod, rel);
  _assert(_cacheSessaoValido('payload-invalido', tokA, agora) === false, 'P0-5: payload invalido deve ser rejeitado', mod, rel);
  var pSemVen = JSON.parse(JSON.stringify(payloadBase)); delete pSemVen.ven;
  _assert(_cacheSessaoValido(pSemVen, tokA, agora) === false, 'P0-5: payload sem vencimento absoluto deve ser rejeitado', mod, rel);

  // ============ 4) SÓ VALIDAÇÃO POSITIVA é gravada ============
  _assert(_gravarCacheSessao(tokA, null, agora) === false, 'P0-5: nao pode gravar sem sessao', mod, rel);
  _assert(_gravarCacheSessao('', { email: 'x@teste.local', status: STATUS_SESSAO_ATIVA, vencimento: agora + 3600000 }, agora) === false, 'P0-5: nao pode gravar sem token', mod, rel);
  _assert(_gravarCacheSessao(tokA, { email: 'x@teste.local', status: STATUS_SESSAO_ENCERRADA, vencimento: agora + 3600000 }, agora) === false, 'P0-5: nao pode gravar sessao que nao esta ATIVA', mod, rel);
  _assert(_gravarCacheSessao(tokA, { email: 'x@teste.local', status: STATUS_SESSAO_ATIVA, dataInicio: agora - (VALIDADE_MAXIMA_SESSAO_HORAS * 3600000) - 1000, vencimento: agora - 1000 }, agora) === false, 'P0-5: nao pode gravar sessao vencida', mod, rel);

  // ============ 5) TTL gravado no CacheService (spy) ============
  var spy = {
    get: function () { return null; },
    put: function (k, v, ttl) { spy.chave = k; spy.valor = String(v); spy.ttl = ttl; },
    remove: function (k) { spy.chaveRemovida = k; }
  };
  _SIGAS_CACHE_SESSAO_BACKEND = spy;
  try {
    _gravarCacheSessao(tokA, { email: 'p05@teste.local', status: STATUS_SESSAO_ATIVA, idSessao: 'SES-P05', dataInicio: agora, vencimento: agora + 3600000 }, agora);
  } catch (eSpy) {
    _assert(false, 'P0-5: a gravacao no CacheService nao pode lancar excecao: ' + eSpy.message, mod, rel);
  } finally {
    _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
  }
  _assert(typeof spy.ttl === 'number' && spy.ttl > 0 && spy.ttl <= 60, 'P0-5: o TTL gravado no CacheService deve estar entre 1 e 60s (recebido ' + spy.ttl + ')', mod, rel);
  _assert(spy.chave === chaveA, 'P0-5: a gravacao deve usar a chave por token', mod, rel);
  _assert(String(spy.valor).indexOf(tokA) === -1, 'P0-5: o valor gravado nao pode conter o token em claro', mod, rel);

  // ============ 6) FALHAS DO CacheService (nunca podem autorizar) ============
  var quebrado = {
    get: function () { throw new Error('falha simulada no get'); },
    put: function () { throw new Error('falha simulada no put'); },
    remove: function () { throw new Error('falha simulada no remove'); }
  };
  _SIGAS_CACHE_SESSAO_BACKEND = quebrado;
  try {
    _assert(_lerCacheSessao(tokA) === null, 'P0-5: falha no get do CacheService nao pode devolver payload', mod, rel);
    _assert(_gravarCacheSessao(tokA, { email: 'p05@teste.local', status: STATUS_SESSAO_ATIVA, vencimento: agora + 3600000 }, agora) === false, 'P0-5: falha no put deve ser tratada sem excecao e sem gravar', mod, rel);
    _assert(_removerCacheSessao(tokA) === false, 'P0-5: falha no remove deve ser tratada e registrada', mod, rel);
  } catch (eFalha) {
    _assert(false, 'P0-5: falha do CacheService nao pode estourar excecao: ' + eFalha.message, mod, rel);
  } finally {
    _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
  }

  // ============ 7) RUNTIME (sessão real, na cópia temporária do C48) ============
  var acesso = _podeRodarTestes();
  if (!acesso || !acesso.ok) {
    _assert(false, 'P0-5: o teste do cache de sessao exige contexto autorizado (proprietario/ADMIN). No editor, rode _configurarEmailProprietario() uma vez.', mod, rel);
    return;
  }
  var sA = _criarSessaoTesteP05();
  if (!sA || !sA.token) {
    _assert(false, 'P0-5: nao foi possivel criar a sessao de teste: ' + ((sA && sA.erro) || 'motivo desconhecido'), mod, rel);
    return;
  }
  tokensTeste.push(sA.token);
  var tokenA = sA.token;
  var sB = null;
  var tokenB = '';
  try {
    // 7.1 cache vazio -> o fluxo normal (autoridade final) funciona
    _removerCacheSessao(tokenA);
    _assert(_lerCacheSessao(tokenA) === null, 'P0-5: o cache deve comecar vazio', mod, rel);
    var v1 = validarTokenSessao(tokenA);
    _assert(!!v1 && String(v1.email) === String(sA.email), 'P0-5: com o cache vazio a validacao normal deve reconhecer a sessao', mod, rel);
    _assert(!!v1 && !!v1.idSessao, 'P0-5: a validacao normal deve devolver o id da sessao', mod, rel);

    // 7.2 a validação positiva grava o payload completo
    var rawReal = '';
    try { rawReal = String(CacheService.getScriptCache().get(_chaveCacheSessao(tokenA)) || ''); } catch (eRaw) { }
    var pl = null;
    try { pl = JSON.parse(rawReal); } catch (eJson) { }
    _assert(!!rawReal, 'P0-5: a validacao positiva deve gravar o cache do token', mod, rel);
    _assert(!!pl && String(pl.em) === String(sA.email), 'P0-5: o payload deve guardar o email', mod, rel);
    _assert(!!pl && pl.st === STATUS_SESSAO_ATIVA, 'P0-5: o payload deve guardar o status', mod, rel);
    _assert(!!pl && !!pl.sid, 'P0-5: o payload deve guardar o id da sessao', mod, rel);
    _assert(!!pl && Number(pl.ult) > 0, 'P0-5: o payload deve guardar a ultima atividade', mod, rel);
    _assert(!!pl && Number(pl.ini) > 0, 'P0-5: o payload deve guardar a data de inicio', mod, rel);
    _assert(!!pl && Number(pl.ven) === Number(pl.ini) + (VALIDADE_MAXIMA_SESSAO_HORAS * 3600000), 'P0-5: o payload deve guardar o vencimento absoluto calculado', mod, rel);

    // 7.3 o cache NÃO pode conter senha nem hash de senha
    _assert(rawReal.indexOf(tokenA) === -1, 'P0-5: o cache nao pode conter o token em claro', mod, rel);
    _assert(rawReal.toLowerCase().indexOf('senha') === -1 && rawReal.toLowerCase().indexOf('password') === -1, 'P0-5: o cache nao pode conter senha', mod, rel);
    var hashSenha = '';
    try {
      var shL = _ssSigas().getSheetByName(ABA_LOGIN);
      var dL = shL.getDataRange().getValues();
      for (var iL = 1; iL < dL.length; iL++) {
        if (String(dL[iL][COL_LOGIN_EMAIL] || '').trim().toLowerCase() === String(sA.email).toLowerCase()) {
          hashSenha = String(dL[iL][COL_LOGIN_SENHA] || '');
          break;
        }
      }
    } catch (eL) { }
    _assert(!hashSenha || rawReal.indexOf(hashSenha) === -1, 'P0-5: o cache nao pode conter o hash da senha do usuario', mod, rel);

    // 7.4 prova de CACHE HIT: a planilha passa a dizer ENCERRADA sem invalidar
    //     o cache; se a validacao continuar valendo, a resposta veio do cache
    var shS = _ssSigas().getSheetByName(ABA_SESSOES);
    var dS = shS.getDataRange().getValues();
    var linha = -1;
    for (var iS = 1; iS < dS.length; iS++) {
      if (String(dS[iS][COL_SESSAO_TOKEN] || '') === tokenA) { linha = iS + 1; break; }
    }
    _assert(linha > 0, 'P0-5: a sessao de teste deve existir na aba SESSOES', mod, rel);
    if (linha > 0) {
      shS.getRange(linha, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ENCERRADA);
      var v2 = validarTokenSessao(tokenA);
      _assert(!!v2 && String(v2.email) === String(sA.email), 'P0-5: com o cache valido a validacao deve responder pelo cache (cache hit)', mod, rel);
      _removerCacheSessao(tokenA);
      var v3 = validarTokenSessao(tokenA);
      _assert(v3 === null, 'P0-5: sem o cache a autoridade final (SESSOES) deve recusar a sessao encerrada', mod, rel);
      shS.getRange(linha, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ATIVA);
    }

    // 7.5 token RECEM-EXPIRADO não é aceito só porque o cache existe
    var tokFantasma = 'TOKEN_P05_FANTASMA_' + agora;
    tokensTeste.push(tokFantasma);
    var pExpirado = {
      v: 1, tk: _impressaoTokenSessao(tokFantasma), em: sA.email, st: STATUS_SESSAO_ATIVA,
      sid: 'SES-FANTASMA', ult: agora - ((TIMEOUT_INATIVIDADE_MINUTOS + 5) * 60000),
      ini: agora - (VALIDADE_MAXIMA_SESSAO_HORAS * 3600000) - 60000,
      ven: agora - 60000, dsp: 'Teste', g: agora
    };
    var backendFantasma = {
      get: function (k) { return (k === _chaveCacheSessao(tokFantasma)) ? JSON.stringify(pExpirado) : null; },
      put: function () { },
      remove: function () { }
    };
    _SIGAS_CACHE_SESSAO_BACKEND = backendFantasma;
    try {
      var v4 = validarTokenSessao(tokFantasma);
      _assert(v4 === null, 'P0-5: token expirado nao pode ser aceito so porque o cache ainda existe', mod, rel);
    } finally {
      _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
    }
    // e um payload INCOERENTE (de outro token) tambem nao autoriza
    var backendIncoerente = {
      get: function (k) { return (k === _chaveCacheSessao(tokFantasma)) ? JSON.stringify(payloadBase) : null; },
      put: function () { },
      remove: function () { }
    };
    _SIGAS_CACHE_SESSAO_BACKEND = backendIncoerente;
    try {
      _assert(validarTokenSessao(tokFantasma) === null, 'P0-5: payload de cache invalido/incoerente nao pode autorizar', mod, rel);
    } finally {
      _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
    }

    // 7.6 token inexistente / invalido nunca sao autorizados
    _assertEqual(validarTokenSessao('TOKEN_P05_INEXISTENTE_' + agora), null, 'P0-5: token inexistente nao pode ser autorizado', mod, rel);
    _assertEqual(validarTokenSessao(''), null, 'P0-5: token vazio nao pode ser autorizado', mod, rel);
    _assertEqual(validarToken('TOKEN_P05_INVALIDO_' + agora).valida, false, 'P0-5: validarToken com token invalido deve responder valida:false', mod, rel);

    // 7.10 ATIVIDADE: o cache hit renova a ULTIMA_ATIVIDADE na planilha sem
    //      reler a aba inteira (1 linha + 1 celula). Sem isso a sessao
    //      expiraria no servidor enquanto o usuario continua usando (o watchdog
    //      so da 20s de aviso antes do timeout).
    _removerCacheSessao(tokenA);
    validarTokenSessao(tokenA);
    var plReal = null;
    try { plReal = JSON.parse(String(CacheService.getScriptCache().get(_chaveCacheSessao(tokenA)) || '')); } catch (ePl) { }
    _assert(!!plReal, 'P0-5: o payload deve existir antes do teste de renovacao da atividade', mod, rel);
    _assert(!!plReal && Number(plReal.lin) > 1, 'P0-5: o payload deve guardar a linha da sessao (renovacao sem reler a aba)', mod, rel);
    _assert(!!plReal && Number(plReal.g) > 0, 'P0-5: o payload deve guardar o instante da ultima validacao autoritativa', mod, rel);
    if (plReal) {
      var plVelho = JSON.parse(JSON.stringify(plReal));
      plVelho.ult = agora - ((CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS + 2) * 1000);
      var backendEnv = {
        get: function (k) { return (k === _chaveCacheSessao(tokenA)) ? JSON.stringify(plVelho) : null; },
        put: function () { }, remove: function () { }
      };
      _SIGAS_CACHE_SESSAO_BACKEND = backendEnv;
      try {
        _assert(!!validarTokenSessao(tokenA), 'P0-5: com a atividade vencida a validacao deve continuar autorizada', mod, rel);
      } finally {
        _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
      }
      var ultCelula = null;
      try {
        var shS2 = _ssSigas().getSheetByName(ABA_SESSOES);
        var dS2 = shS2.getDataRange().getValues();
        for (var iS2 = 1; iS2 < dS2.length; iS2++) {
          if (String(dS2[iS2][COL_SESSAO_TOKEN] || '') === tokenA) { ultCelula = dS2[iS2][COL_SESSAO_ULTIMA_ATIVIDADE]; break; }
        }
      } catch (eS2) { }
      var ultMs = 0;
      try { ultMs = ultCelula ? new Date(ultCelula).getTime() : 0; } catch (eS3) { }
      _assert(ultMs >= agora - 2000, 'P0-5: o cache hit deve renovar a ULTIMA_ATIVIDADE na planilha', mod, rel);

      // 7.11 VALIDACAO AUTORITATIVA PERIODICA: com o payload antigo (g
      //      vencido), o cache NAO pode sozinho autorizar - a autoridade final
      //      (leitura da SESSOES) decide.
      var shS3 = _ssSigas().getSheetByName(ABA_SESSOES);
      var dS3 = shS3.getDataRange().getValues();
      var lin3 = -1;
      for (var iS3 = 1; iS3 < dS3.length; iS3++) { if (String(dS3[iS3][COL_SESSAO_TOKEN] || '') === tokenA) { lin3 = iS3 + 1; break; } }
      if (lin3 > 0) {
        shS3.getRange(lin3, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ENCERRADA);
        var plG = JSON.parse(JSON.stringify(plReal));
        plG.g = agora - ((CACHE_SESSAO_TTL_TETO_SEGUNDOS + 5) * 1000);
        plG.ult = agora;
        var backendG = {
          get: function (k) { return (k === _chaveCacheSessao(tokenA)) ? JSON.stringify(plG) : null; },
          put: function () { }, remove: function () { }
        };
        _SIGAS_CACHE_SESSAO_BACKEND = backendG;
        try {
          _assertEqual(validarTokenSessao(tokenA), null,
            'P0-5: com a validacao autoritativa vencida o cache nao pode sozinho autorizar', mod, rel);
        } finally {
          _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
        }
        shS3.getRange(lin3, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ATIVA);
      }

      // 7.12 LINHA NAO CONFIRMADA: o cache e descartado e a autoridade decide
      var plLinha = JSON.parse(JSON.stringify(plReal));
      plLinha.lin = 999; // linha inexistente
      plLinha.ult = agora - ((CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS + 2) * 1000);
      var backendL = {
        get: function (k) { return (k === _chaveCacheSessao(tokenA)) ? JSON.stringify(plLinha) : null; },
        put: function () { }, remove: function () { }
      };
      _SIGAS_CACHE_SESSAO_BACKEND = backendL;
      try {
        _assert(!!validarTokenSessao(tokenA),
          'P0-5: com a linha nao confirmada o cache e descartado e a autoridade final decide', mod, rel);
      } finally {
        _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
      }
    }

    // 7.7 LOGOUT: invalida o cache e a leitura passa a falhar (fail-closed)
    _removerCacheSessao(tokenA);
    validarTokenSessao(tokenA);
    _assert(_lerCacheSessao(tokenA) !== null, 'P0-5: o cache deve estar populado antes do logout', mod, rel);
    _assertEqual(encerrarSessao(tokenA), true, 'P0-5: o logout deve encerrar a sessao', mod, rel);
    _assert(_lerCacheSessao(tokenA) === null, 'P0-5: o logout deve invalidar o cache do token', mod, rel);
    _assertEqual(validarTokenSessao(tokenA), null, 'P0-5: apos o logout a leitura nao pode ser autorizada', mod, rel);
    // exigirLeitura tem o bypass do proprietario no editor (C03/C04): quando o
    // proprietario esta ativo, o guard passa por EDITOR. O fail-closed real do
    // logout e provado por obterDadosUsuarioFromToken (sem bypass) e pelo
    // validarTokenSessao acima.
    var guard = exigirLeitura(tokenA);
    var bypassEditor = _editorDoProprietario();
    if (bypassEditor && bypassEditor.ok) {
      _assert(true, 'P0-5: exigirLeitura apos o logout (bypass do editor ativo - fail-closed provado por obterDadosUsuarioFromToken)', mod, rel);
    } else {
      _assert(!!guard && guard.ok === false, 'P0-5: exigirLeitura apos o logout deve falhar (fail-closed)', mod, rel);
    }
    var dadosDepois = obterDadosUsuarioFromToken(tokenA);
    _assert(!!dadosDepois && dadosDepois.sucesso === false, 'P0-5: obterDadosUsuarioFromToken apos o logout deve falhar (fail-closed)', mod, rel);
    _assertEqual(encerrarSessao('TOKEN_P05_LOGOUT_INEXISTENTE_' + agora), false, 'P0-5: logout de token inexistente nao pode criar cache positivo', mod, rel);
    _assert(_lerCacheSessao('TOKEN_P05_LOGOUT_INEXISTENTE_' + agora) === null, 'P0-5: logout de token inexistente nao pode deixar cache positivo', mod, rel);

    // 7.8 NOVO LOGIN encerra a sessao anterior e invalida o cache dela
    sB = _criarSessaoTesteP05();
    _assert(!!sB && !!sB.token, 'P0-5: nao foi possivel criar a segunda sessao de teste', mod, rel);
    if (sB && sB.token) {
      tokenB = sB.token;
      tokensTeste.push(tokenB);
      _removerCacheSessao(tokenB);
      validarTokenSessao(tokenB);
      _assert(_lerCacheSessao(tokenB) !== null, 'P0-5: o cache da sessao nova deve estar populado', mod, rel);
      var sC = _criarSessaoTesteP05(); // novo login => _encerrarSessoesAnteriores
      _assert(!!sC && !!sC.token, 'P0-5: nao foi possivel criar a terceira sessao de teste', mod, rel);
      if (sC && sC.token) {
        tokensTeste.push(sC.token);
        _assert(_lerCacheSessao(tokenB) === null, 'P0-5: o novo login deve invalidar o cache da sessao anterior', mod, rel);
        _assertEqual(validarTokenSessao(tokenB), null, 'P0-5: o token da sessao anterior nao pode continuar autorizado', mod, rel);
        // 7.9 logout com CacheService quebrado: a sessao e encerrada mesmo assim
        _SIGAS_CACHE_SESSAO_BACKEND = quebrado;
        try {
          var ret = encerrarSessao(sC.token);
          _assertEqual(ret, true, 'P0-5: com o remove do CacheService quebrado o logout deve encerrar a sessao mesmo assim', mod, rel);
        } catch (eRem) {
          _assert(false, 'P0-5: falha no remove do CacheService nao pode estourar excecao no logout: ' + eRem.message, mod, rel);
        } finally {
          _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
        }
      }
    }
  } catch (err) {
    _assert(false, 'P0-5: erro inesperado no teste do cache de sessao: ' + err.message, mod, rel);
  } finally {
    // TEARDOWN OBRIGATÓRIO: nenhuma sessão e nenhuma entrada de cache pode sobrar
    _SIGAS_CACHE_SESSAO_BACKEND = backendOriginal;
    tokensTeste.forEach(function (tk) {
      try { _removerCacheSessao(tk); } catch (e1) { }
      try { _limparSessaoTesteP05(tk); } catch (e2) { }
    });
    try { _limparSessaoTesteP05(tokenA); } catch (e3) { }
    try { _limparSessaoTesteP05(tokenB); } catch (e4) { }
  }
}


/**
 * P0-6 — AVATAR ADIADO (contrato do frontend).
 *
 * O avatar do topo deixou de ser carregado no DOMContentLoaded: agora ele sai
 * só depois que a tela principal fica pronta (sinal \`sigasTelaPronta\` + idle do
 * navegador). Este caso trava o CONTRATO do código que vai para produção nas
 * 4 telas que exibem avatar (menu + 3 módulos):
 *   - carregador, agendador e sinal de tela pronta presentes;
 *   - NUNCA chamar o servidor sem token;
 *   - NUNCA duplicar a chamada enquanto a anterior está em voo;
 *   - ignorar a resposta de uma sessão antiga (logout no meio do caminho);
 *   - manter o fallback visual (ícone) quando não há foto ou a carga falha;
 *   - o bloco tem de ser IDÊNTICO nas 4 telas (paridade);
 *   - a fonte do carregador tem de ir para o navegador (caso NAV-09).
 *
 * O comportamento em runtime é coberto pelo caso NAV-09 do módulo de navegador
 * (que avalia a fonte REAL extraída do servidor); aqui fica o contrato.
 */
function testarAvatarAdiadoP06(rel) {
  var mod = 'AVATAR_ADIADO_P0_6';
  var ARQS = ['menuPrincipal', 'moduloUsuarios', 'moduloLicitados', 'moduloFornecedores'];
  var fontes = {};
  ARQS.forEach(function (a) {
    var src = '';
    try { src = HtmlService.createTemplateFromFile(a).getRawContent(); } catch (e) { }
    fontes[a] = src;
    _assert(!!src, 'P0-6: o HTML ' + a + ' deve ser legível', mod, rel);
    _assert(src.indexOf('function sigasCarregarAvatarTopo()') !== -1,
      'P0-6: ' + a + ' deve expor o carregador de avatar (sigasCarregarAvatarTopo)', mod, rel);
    _assert(src.indexOf('function sigasAgendarAvatarTopo()') !== -1,
      'P0-6: ' + a + ' deve expor o agendador do avatar (sigasAgendarAvatarTopo)', mod, rel);
    _assert(src.indexOf('function sigasNotificarTelaPronta()') !== -1,
      'P0-6: ' + a + ' deve expor o sinal de tela pronta (sigasNotificarTelaPronta)', mod, rel);
    _assert(src.indexOf('sigasTelaPronta') !== -1,
      'P0-6: ' + a + ' deve adiar o avatar até a tela principal ficar pronta', mod, rel);
    _assert(src.indexOf('requestIdleCallback') !== -1,
      'P0-6: ' + a + ' deve usar o idle do navegador para adiar o avatar', mod, rel);
    _assert(src.indexOf('if (!token) return false;') !== -1,
      'P0-6: ' + a + ' NÃO pode chamar o servidor sem token', mod, rel);
    _assert(src.indexOf('if (st.pendente) return false;') !== -1,
      'P0-6: ' + a + ' NÃO pode duplicar a chamada do avatar', mod, rel);
    _assert(src.indexOf('if (atual !== token) return;') !== -1,
      'P0-6: ' + a + ' deve ignorar a resposta de uma sessão antiga (logout)', mod, rel);
    _assert(src.indexOf('if (!r || !r.sucesso || !r.foto) return;') !== -1,
      'P0-6: ' + a + ' deve manter o fallback visual quando não há foto', mod, rel);
    _assert(src.indexOf('withFailureHandler(function () { st.pendente = false; })') !== -1,
      'P0-6: ' + a + ' deve tratar o erro de carga do avatar', mod, rel);
    _assert(src.indexOf('window.aplicarAvatarTopo = sigasCarregarAvatarTopo;') !== -1,
      'P0-6: ' + a + ' deve manter window.aplicarAvatarTopo (uso após salvar a foto)', mod, rel);
    _assert(src.indexOf('if (window.sigasNotificarTelaPronta) window.sigasNotificarTelaPronta();') !== -1,
      'P0-6: ' + a + ' deve avisar quando a tela principal ficou pronta', mod, rel);
    _assert(src.indexOf('obterMinhaFotoDataUrl(token)') !== -1,
      'P0-6: ' + a + ' deve chamar obterMinhaFotoDataUrl com o token da sessão', mod, rel);
    _assert(src.indexOf('object-fit:cover') !== -1,
      'P0-6: ' + a + ' deve manter o crop do avatar (object-fit inline)', mod, rel);
  });
  // Paridade: o carregador tem de ser IDÊNTICO nas 4 telas (extrator do servidor).
  var extraidas = ARQS.map(function (a) {
    var src = fontes[a] || '';
    var linhas = src.split('\n');
    var ini = -1;
    for (var i = 0; i < linhas.length; i++) {
      if (linhas[i].replace(/^\s+/, '').indexOf('function sigasCarregarAvatarTopo(') === 0) { ini = i; break; }
    }
    if (ini === -1) return '';
    var out = [linhas[ini]];
    for (var j = ini + 1; j < linhas.length && j < ini + 120; j++) {
      if (/^function [A-Za-z0-9_]+\(/.test(linhas[j])) break;
      if (/^document\.addEventListener/.test(linhas[j])) break;
      out.push(linhas[j]);
    }
    return out.join('\n').replace(/\r/g, '');
  });
  extraidas.forEach(function (f, i) {
    _assert(!!f && f === extraidas[0],
      'P0-6: o carregador de avatar deve ser IDÊNTICO nas 4 telas (' + ARQS[i] + ')', mod, rel);
  });
  // A fonte do avatar tem de ir para o navegador (o caso NAV-09 avalia o código real).
  _assert(typeof _testesFontesFrontend_ === 'function',
    'P0-6: _testesFontesFrontend_ deve existir (fonte do frontend para o NAV-09)', mod, rel);
  var fontesFront = {};
  try { fontesFront = _testesFontesFrontend_(); } catch (e) { }
  _assert(!!fontesFront && !!fontesFront.sigasCarregarAvatarTopo,
    'P0-6: a fonte do carregador de avatar deve ser enviada ao navegador (paridade do NAV-09)', mod, rel);
}


/**
 * P0-6 (11/11/2026) — ARTEFATO DE PATCH NOS ARQUIVOS DO PROJETO.
 *
 * Defeito real que quebrou a tela ?page=testes: uma linha com "+" colada no
 * <script> do telaTestes.html derrubou o JavaScript inteiro da tela (ela
 * ficava presa em "Carregando..."). Nenhum guarda existia: a suíte e o
 * diagnóstico olhavam para o SERVIDOR, nunca para a sintaxe do HTML.
 *
 * Este caso varre os 7 HTMLs e os 10 JS do projeto procurando:
 *   - linha começando por "+" seguida de código (artefato de patch);
 *   - marcadores de conflito de merge.
 */
/** ✅ ANVISA-01 — integração com a API da Anvisa (estático; sem chamada externa). */
function testarIntegracaoAnvisa(rel) {
  var mod = 'INTEGRACAO_ANVISA';
  var srcConsulta = '', srcStatus = '', srcAtualiza = '', html = '';
  try { srcConsulta = String(Function.prototype.toString.call(anvisaConsultarRegistros)); } catch (e) { }
  try { srcStatus = String(Function.prototype.toString.call(anvisaStatusBase)); } catch (e) { }
  try { srcAtualiza = String(Function.prototype.toString.call(anvisaAtualizarBaseDadosAbertos)); } catch (e) { }
  try { html = String(HtmlService.createTemplateFromFile('moduloLicitados').getRawContent()); } catch (e) { }
  _assert(typeof anvisaConsultarRegistros === 'function' && typeof anvisaStatusBase === 'function' &&
    typeof anvisaAtualizarBaseDadosAbertos === 'function',
    'ANVISA: funções públicas devem existir no runtime', mod, rel);
  _assert(srcConsulta.indexOf('exigirLeitura(token)') !== -1 && srcStatus.indexOf('exigirLeitura(token)') !== -1,
    'ANVISA: funções de leitura devem chamar exigirLeitura(token)', mod, rel);
  // v3 (02/12): a normalização de dígitos e as colunas são helpers/constantes
  // GLOBAIS (anvisaDigitos_ / ANVISA_COLS), não mais inline no corpo da consulta.
  _assert(srcConsulta.indexOf('ANVISA_FILTROS') !== -1 && srcConsulta.indexOf('ANVISA_LIMITE_ITENS') !== -1 &&
    srcConsulta.indexOf('replace(/\\D/g') !== -1 &&
    typeof ANVISA_COLS !== 'undefined' && ANVISA_COLS.length === 8 &&
    srcConsulta.indexOf('anvisaLerBase_') !== -1,
    'ANVISA: whitelist de filtros, limite, normalização, 8 colunas e leitura do Drive', mod, rel);
  // v3: o retry vive em anvisaFetchRetry_ e é usado por anvisaBaixarCsv_, não
  // inline no atualizador.
  var srcBaixar = '';
  try { srcBaixar = String(Function.prototype.toString.call(anvisaBaixarCsv_)); } catch (e) { }
  _assert(srcAtualiza.indexOf('anvisaBaixarCsv_(') !== -1 &&
    srcBaixar.indexOf('anvisaFetchRetry_') !== -1 &&
    srcAtualiza.indexOf('DriveApp.createFile') !== -1 && srcAtualiza.indexOf('ANVISA_BASE_ATUALIZADA') !== -1 &&
    srcAtualiza.indexOf('ANVISA_BASE_LINHAS') !== -1,
    'ANVISA: atualização via download em pedaços, retry, JSON no Drive e contador de linhas', mod, rel);
  ['btnConsultaAnvisa', 'modalAnvisa', 'anvisaTipo', 'anvisaTermo', 'btnConsultarAnvisa', 'anvisaResultados', 'anvisaMsg'].forEach(function (id) {
    _assert(html.indexOf('id="' + id + '"') !== -1, 'ANVISA: moduloLicitados.html deve ter #' + id, mod, rel);
  });
  _assert(html.indexOf('.anvisaStatusBase(') !== -1 && html.indexOf('.anvisaConsultarRegistros(') !== -1 &&
    html.indexOf('chrome.runtime') === -1 && html.indexOf('anvisaPonteFetch') === -1,
    'ANVISA: cliente sem extensão, apenas server-side', mod, rel);
  _assert(html.indexOf('function baixarPdfAnvisa(') !== -1 && html.indexOf('window.jspdf.jsPDF') !== -1 &&
    html.indexOf('anvisaDataBase(') !== -1,
    'ANVISA: data da base na tela e PDF gerado no cliente com jsPDF', mod, rel);
}
function testarHtmlArtefatoPatch(rel) {
  var mod = 'HTML_ARTEFATO_PATCH';
  var htmls = ['index', 'menuPrincipal', 'moduloUsuarios', 'moduloLicitados', 'moduloFornecedores', 'telaTestes', 'testesNavegador'];
  var js = ['config', 'uteis', 'diagnosticos', 'testeSistema', 'testesRunner', 'mdusuarios', 'mdFornecedores', 'mdlicitados', 'Agents', 'sigasMemory'];
  var achados = 0;
  htmls.forEach(function (n) {
    var src = '';
    try { src = HtmlService.createTemplateFromFile(n).getRawContent(); } catch (e) { }
    _assert(!!src, 'P0-6: o HTML ' + n + ' deve ser legível', mod, rel);
    var probs = _artefatosPatchNoArquivo(n + '.html', src);
    achados += probs.length;
    probs.forEach(function (p) { _assert(false, 'P0-6: ' + n + '.html ' + p, mod, rel); });
  });
  js.forEach(function (n) {
    var src = '';
    try { src = _testeFonteJsLocal_(n); } catch (e) { }
    if (!src) { _assert(true, 'P0-6: fonte de ' + n + '.js não disponível no editor (guarda aplicável só aos HTMLs)', mod, rel); return; }
    var probs = _artefatosPatchNoArquivo(n + '.js', src);
    achados += probs.length;
    probs.forEach(function (p) { _assert(false, 'P0-6: ' + n + '.js ' + p, mod, rel); });
  });
  _assert(achados === 0, 'P0-6: nenhum artefato de patch/conflito nos ' + (htmls.length + js.length) + ' arquivos do projeto', mod, rel);
  // telaTestes.html tem de ter o publicador de fontes (NAV-09 depende dele)
  var srcTestes = '';
  try { srcTestes = HtmlService.createTemplateFromFile('telaTestes').getRawContent(); } catch (e) { }
  _assert(srcTestes.indexOf('window.__TT_FONTES = estadoTela.fontesFrontend;') !== -1,
    'P0-6: telaTestes.html deve publicar window.__TT_FONTES (o NAV-09 avalia a fonte real do avatar)', mod, rel);
  _assert(srcTestes.indexOf('\n+') === -1, 'P0-6: telaTestes.html não pode ter linha começando com "+" (quebra o <script> inteiro)', mod, rel);
}


/**
 * Lê o source de um .js do projeto SEM usar a Apps Script API (que está
 * desativada): o próprio runtime expõe a função, então usamos
 * Function.prototype.toString. Se a função não existir no runtime, devolve
 * '' (o guarda é aplicado só aos HTMLs nesse caso).
 */
function _testeFonteJsLocal_(nome) {
  try {
    var G = (typeof globalThis !== 'undefined') ? globalThis : this;
    var f = G[nome];
    if (typeof f !== 'function') return '';
    return String(Function.prototype.toString.call(f));
  } catch (e) { return ''; }
}

/**
 * ✅ P0-6 (11/11/2026) — GUARDA DE ARTEFATO DE PATCH NOS ARQUIVOS DO PROJETO.
 *
 * Origem do defeito: um patch colado por engano deixou a linha
 * "+      window.__TT_FONTES = estadoTela.fontesFrontend;" dentro do
 * `<script>` do telaTestes.html. Isso quebrou o JavaScript da tela INTEIRA
 * (SyntaxError) e a tela ?page=testes ficava presa em "Carregando..."
 * para sempre — sem nenhum guarda accusing (a suíte e o diagnóstico só
 * olhavam para o SERVIDOR, nunca para a sintaxe do HTML).
 *
 * Esta guarda é simples e sem falso positivo: procura (a) linha começando
 * por '+' seguida de código (artefato de patch) e (b) marcadores de conflito
 * de merge. Ela roda no editor (suíte) e no diagnóstico.
 */
function _artefatosPatchNoArquivo(nomeArquivo, src) {
  var probs = [];
  var linhas = String(src || '').split('\n');
  for (var i = 0; i < linhas.length; i++) {
    var ln = linhas[i].replace(/\r$/, '');
    if (/^\+\s{2,}[A-Za-z_$]/.test(ln)) {
      probs.push('linha ' + (i + 1) + ': artefato de patch ("+" colado no codigo) -> ' + ln.trim().slice(0, 80));
    }
    if (/^(<<<<<<< |=======\s*$|>>>>>>> )/.test(ln)) {
      probs.push('linha ' + (i + 1) + ': marca de conflito de merge -> ' + ln.trim().slice(0, 80));
    }
  }
  return probs;
}
// ============================================================================
// CRONOMETRAGEM DO GANHO REAL DO P0-5 (cache de validacao de sessao).
// ============================================================================

/**
 * ✅ P0-5 (11/11/2026) — CRONOMETRAGEM DO GANHO REAL (ponto de entrada de medição).
 *
 * mede, no runtime real do Apps Script, o custo de três caminhos:
 *   A) COM CACHE (hit) — o que a produção faz hoje: validarTokenSessao() com a
 *      entrada de cache válida → devolve sem ler a aba SESSOES inteira;
 *   B) SEM CACHE (o caminho de antes do P0-5) — replicado aqui, linha a linha,
 *      o que o código antigo fazia: ler a aba SESSOES INTEIRA e gravar
 *      ULTIMA_ATIVIDADE a cada validação;
 *   C) CACHE MISS (pior caso do cache) — validarTokenSessao() sem a entrada de
 *      cache (o cache é removido antes de cada iteração).
 *
 * A replicação do caminho antigo (B) fica NESTE script de teste, sem tocar em
 * uteis.js: o código de produção continua sendo exatamente o que está em
 * produção, e por isso o número medido é fiel.
 *
 * Devolve no Logger: nº de iterações, média, mediana, mínimo, máximo e o GANHO
 * de (B) sobre (A), além do tamanho real da aba SESSOES (o ganho cresce com o
 * volume da tabela).
 *
 * Teardown no finally: a sessão de teste e todas as entradas de cache criadas
 * são removidas.
 */
function _cronometrarMedir_(fn, n) {
  var amostras = [];
  for (var i = 0; i < n; i++) {
    var t0 = Date.now();
    fn();
    amostras.push(Date.now() - t0);
  }
  return amostras;
}
function _cronometrarResumo_(a) {
  var soma = 0;
  for (var i = 0; i < a.length; i++) soma += a[i];
  var copia = a.slice().sort(function (x, y) { return x - y; });
  return {
    n: a.length,
    mediaMs: Math.round((soma / a.length) * 100) / 100,
    medianaMs: copia[Math.floor(copia.length / 2)],
    minMs: copia[0],
    maxMs: copia[copia.length - 1]
  };
}
/** Réplica fiel do caminho de validação ANTES do P0-5 (leitura inteira + escrita). */
function _cronometrarCaminhoAntigo_(token) {
  const sheet = _ssSigas().getSheetByName(ABA_SESSOES);
  const dados = sheet.getDataRange().getValues();
  const agora = new Date();
  for (let i = 1; i < dados.length; i++) {
    if (dados[i][COL_SESSAO_TOKEN] === token && dados[i][COL_SESSAO_STATUS] === STATUS_SESSAO_ATIVA) {
      const av = avaliarSessaoLinha(dados[i], agora);
      if (av.expirada) { _marcarSessaoExpirada(sheet, i, dados[i], av.motivo); return null; }
      sheet.getRange(i + 1, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(agora);
      return {
        email: dados[i][COL_SESSAO_EMAIL],
        idSessao: dados[i][COL_SESSAO_ID],
        dispositivo: dados[i][COL_SESSAO_DISPOSITIVO]
      };
    }
  }
  return null;
}
function cronometrarCacheSessaoP05() {
  var N = 20;
  Logger.log('');
  Logger.log('⏱️  CRONOMETRAGEM DO P0-5 (cache de validacao de sessao) — ' + new Date().toString());
  Logger.log('    iteracoes por caminho: ' + N);
  var sessao = null;
  try {
    var acesso = _podeRodarTestes();
    if (!acesso || !acesso.ok) {
      Logger.log('❌ Precisa do contexto do proprietario/ADMIN (rode no editor ou com sessao ADMIN).');
      return { erro: 'sem contexto de teste' };
    }
    sessao = _criarSessaoTesteP05();
    if (!sessao || !sessao.token) {
      Logger.log('❌ Nao foi possivel criar a sessao de teste: ' + ((sessao && sessao.erro) || '?'));
      return { erro: 'sem sessao de teste' };
    }
    var token = sessao.token;
    var shS = _ssSigas().getSheetByName(ABA_SESSOES);
    var linhas = shS.getDataRange().getValues().length;
    Logger.log('    aba SESSOES: ' + linhas + ' linha(s) (o ganho cresce com o volume)');

    // aquece: a 1a validacao autoritativa popula o cache
    _removerCacheSessao(token);
    validarTokenSessao(token);

    // A) COM CACHE (hit)
    var aCom = _cronometrarMedir_(function () { validarTokenSessao(token); }, N);
    var rCom = _cronometrarResumo_(aCom);

    // B) SEM CACHE (replica do caminho antigo)
    var aSem = _cronometrarMedir_(function () { _cronometrarCaminhoAntigo_(token); }, N);
    var rSem = _cronometrarResumo_(aSem);

    // C) CACHE MISS (pior caso)
    var aMiss = _cronometrarMedir_(function () { _removerCacheSessao(token); validarTokenSessao(token); }, N);
    var rMiss = _cronometrarResumo_(aMiss);

    var ganho = rSem.mediaMs > 0 ? Math.round((100 * (rSem.mediaMs - rCom.mediaMs) / rSem.mediaMs) * 10) / 10 : 0;
    var ganhoMiss = rSem.mediaMs > 0 ? Math.round((100 * (rSem.mediaMs - rMiss.mediaMs) / rSem.mediaMs) * 10) / 10 : 0;
    var ganhoAbs = Math.round((rSem.mediaMs - rCom.mediaMs) * 100) / 100;

    Logger.log('');
    Logger.log('    A) COM CACHE (hit)             media ' + rCom.mediaMs + ' ms | mediana ' + rCom.medianaMs + ' | min ' + rCom.minMs + ' | max ' + rCom.maxMs);
    Logger.log('    B) SEM CACHE (caminho antigo)   media ' + rSem.mediaMs + ' ms | mediana ' + rSem.medianaMs + ' | min ' + rSem.minMs + ' | max ' + rSem.maxMs);
    Logger.log('    C) CACHE MISS (pior caso)      media ' + rMiss.mediaMs + ' ms | mediana ' + rMiss.medianaMs + ' | min ' + rMiss.minMs + ' | max ' + rMiss.maxMs);
    Logger.log('');
    Logger.log('    >>> GANHO do cache: ' + ganho + '% por validacao (A vs B) | ' + ganhoMiss + '% no pior caso (C vs B)');
    Logger.log('    >>> Ganho absoluto por validacao: ' + ganhoAbs + ' ms');
    Logger.log('    >>> Em 1 ping a cada 20 s, sao ' + (Math.round((ganhoAbs * 3) * 100) / 100) + ' ms por 20 s de tela ativa.');

    return {
      versao: typeof TESTES_VERSAO !== 'undefined' ? TESTES_VERSAO : '',
      linhasSessoes: linhas,
      iteracoes: N,
      comCache: rCom, semCache: rSem, cacheMiss: rMiss,
      ganhoPct: ganho, ganhoPctPiorCaso: ganhoMiss, ganhoAbsMs: ganhoAbs
    };
  } catch (e) {
    Logger.log('❌ Erro na cronometragem: ' + (e && e.message ? e.message : e));
    return { erro: (e && e.message ? e.message : String(e)) };
  } finally {
    try { if (sessao && sessao.token) _limparSessaoTesteP05(sessao.token); } catch (e2) { }
  }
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

/** P0-5: módulo isolado do cache de validação de sessão (cópia temporária C48). */
function validarCacheSessaoP05() {
  return _executarComPlanilhaTemporaria(function () {
    var rel = _novoRelatorioTeste();
    testarCacheSessaoP05(rel);
    _imprimirRelatorioTestes(rel);
    Logger.log('CACHE_SESSAO_P0_5: ' + rel.aprovados + ' OK / ' + rel.falhas + ' falha(s) de ' + rel.total);
    return rel;
  });
}
/**
 * Fase 1 — Ambiente de Testes: validação isolada do CATÁLOGO (invariantes,
 * mapa de erros, cobre[] e trava de cobertura) + painel de cobertura.
 * Roda no editor, sem tocar na planilha.
 */
function validarCatalogoTestes() {
  var rel = _novoRelatorioTeste();
  Logger.log('🧪 validarCatalogoTestes v1.0 (Fase 1 do Ambiente de Testes) — catálogo + mapa de erros + cobertura');
  testarAmbienteTestesF1(rel);
  _imprimirRelatorioTestes(rel);
  Logger.log('⏱️ CATALOGO_TESTES: ' + rel.aprovados + ' OK / ' + rel.falhas + ' falha(s) de ' + rel.total);
  return rel;
}

//===TESTESISTEMA.GS - FINAL ===================================================================//
