//====CONFIG.GS - INICIO =======================================================================================//
/**
* CONFIGURAÇÕES GLOBAIS DO SISTEMA SIGAS
 * v1.14.0 - P0-5 (11/11/2026): constantes do cache de validacao de sessao
 *           (CACHE_SESSAO_TTL_SEGUNDOS=60 e o teto absoluto de 60s). A versao
 *           exibida (VERSAO_SISTEMA) nao mudou: V.1.13.0.
 * v1.13.0 - Fase 2 do Ambiente de Testes: abas de histórico TESTES e
*           TESTES_DETALHES (criadas sob demanda pelo runner), rota ?page=testes
*           no gate C21, guards das 7 funções públicas do runner (6 escritas
*           com exigirSessao ADMIN + testarAmbiente com exigirLeitura) e o
*           menu da planilha (onOpen → abrirTestes).
* P0-2 (09/11/2026): _bootstrapApp(token) — a tela inicial passa a fazer UMA
*           chamada (sessão + usuário + versão) em vez de três. A versão
*           exibida (VERSAO_SISTEMA) não mudou: V.1.13.0.
* v1.11.0 - C11: SPREADSHEET_ID resolvido por Script Property com fallback
*           validado (não depende mais de planilha ativa no load).
* v1.10.0 - C21: páginas internas do doGet exigem sessão (gate _tokenRotaValido).
*           C18: rota proxy ?page=foto descontinuada (exibição via Data URL).
* Sistema Integrado de Gestão de Aquisição e Suprimentos
*/
// === IDENTIFICAÇÃO DA PLANILHA (C11) ===
// Ordem de resolução: Script Property SIGAS_SPREADSHEET_ID → planilha ativa
// (editor/Web App vinculado) → planilha-container conhecida, validada pela aba
// LOGIN. Sem isso, uma execução fora do editor (Apps Script API / script
// standalone) quebrava no load, porque getActiveSpreadsheet() devolve NOT_FOUND.
const PROP_SPREADSHEET_ID = 'SIGAS_SPREADSHEET_ID';
const SPREADSHEET_ID_CONTAINER = '1T6GIs8znEd5U8-O34VN12jQ2BJj9WJ5-V9e_ooZXDIE';
function _resolverSpreadsheetId() {
  var daPropriedade = '';
  try {
    daPropriedade = String(PropertiesService.getScriptProperties().getProperty(PROP_SPREADSHEET_ID) || '').trim();
  } catch (e0) { }
  if (daPropriedade) return daPropriedade;
  try {
    var ativa = SpreadsheetApp.getActiveSpreadsheet();
    if (ativa) return ativa.getId();
  } catch (e1) { }
  try {
    var container = SpreadsheetApp.openById(SPREADSHEET_ID_CONTAINER);
    if (container && container.getSheetByName('LOGIN')) return SPREADSHEET_ID_CONTAINER;
  } catch (e2) { }
  throw new Error('SPREADSHEET_ID indisponível: defina a Script Property ' + PROP_SPREADSHEET_ID + ' (ID da planilha BDGeral) ou execute dentro da planilha.');
}
// C48: var (nao const) para a suite isolada poder apontar para uma copia
// temporaria da planilha e restaurar o ID original no finally.
var SPREADSHEET_ID = _resolverSpreadsheetId();
// === NOMES DAS ABAS ===
const ABA_LOGIN = 'LOGIN';
const ABA_LOGS = 'LOGS';
const ABA_SESSOES = 'SESSOES';
const ABA_BDCAD_REC = 'BDCAD-REC';
const ABA_BDPROCESSOS = 'BDPROCESSOS DE AQUISIÇÃO';
const ABA_BDLICITACOES = 'BDLICITAÇÕES';
// Controle PARALELO de validade da ata (já existente na planilha; não é a
// prorrogação oficial, que continua em BDLICITAÇÕES/prorrogarAta).
const ABA_BDPRORROGATA = 'BdProrrogAta';
const ABA_BDFORNECEDORES = 'BDFornecedores';
const ABA_BDBR = 'BDBR';
const ABA_BDBR_LIST = 'BDBRList';
// Catálogo de descrições usado pela aba Licitações (sem ID; 4 colunas).
const ABA_LISTA_ITEMS = 'LISTA ITEMS';
// Aba CMM (consumo médio mensal) já existente na planilha — usada pela aba
// Processos SOMENTE LEITURA para AUTONOMIA (COL_PA_PRIORIDADE) por Código BR.
const ABA_CMM = 'CMM';

// === ABAS DE HISTÓRIO DO AMBIENTE DE TESTES (Fase 2) ===
// Criadas SOB DEMANDA pelo runner (testesIniciar / registros do navegador),
// por isso FORA do _dgContratoAbas: o diagnóstico não pode reprovar antes
// do primeiro run. Uma linha na TESTES por execução; uma linha na
// TESTES_DETALHES por caso executado (origem CATALOGO ou NAVEGADOR).
const ABA_TESTES = 'TESTES';
const ABA_TESTES_DETALHES = 'TESTES_DETALHES';

// === COLUNAS - TESTES (histórico de execuções do runner, 14 colunas) ===
const COL_TESTES_DATA = 0;
const COL_TESTES_HORA = 1;
const COL_TESTES_USUARIO = 2;
const COL_TESTES_MODO = 3;
const COL_TESTES_FILTRO = 4;
const COL_TESTES_TOTAL = 5;
const COL_TESTES_PASSOU = 6;
const COL_TESTES_FALHOU = 7;
const COL_TESTES_XFAIL = 8;
const COL_TESTES_XPASSO = 9;
const COL_TESTES_IGNORADO = 10;
const COL_TESTES_DURACAO = 11;
const COL_TESTES_RUNID = 12;
const COL_TESTES_OBS = 13;

// === COLUNAS - TESTES_DETALHES (um caso por linha, 14 colunas) ===
const COL_TSTDET_RUNID = 0;
const COL_TSTDET_DATA = 1;
const COL_TSTDET_HORA = 2;
const COL_TSTDET_ORIGEM = 3;
const COL_TSTDET_CASEID = 4;
const COL_TSTDET_MODULO = 5;
const COL_TSTDET_NOME = 6;
const COL_TSTDET_STATUS = 7;
const COL_TSTDET_SEVERIDADE = 8;
const COL_TSTDET_DURACAO = 9;
const COL_TSTDET_TOTAL = 10;
const COL_TSTDET_APROVADOS = 11;
const COL_TSTDET_CODIGO = 12;
const COL_TSTDET_EVIDENCIA = 13;

// === COLUNAS - LOGIN ===
const ID_PASTA_FOTOS_DRIVE = '1crhqxLhHs3bnqVwlJRZjFhD9xpvYtksO';
const COL_LOGIN_ID = 0;
const COL_LOGIN_USUARIO = 1;
const COL_LOGIN_EMAIL = 2;
const COL_LOGIN_SENHA = 3;
const COL_LOGIN_PERMISSAO = 4;
const COL_LOGIN_FOTO = 5;

// === COLUNAS - LOGS ===
const COL_LOG_DATA_HORA = 0;
const COL_LOG_USUARIO = 1;
const COL_LOG_ACAO = 2;
const COL_LOG_ACESSO = 3;
const COL_LOG_DETALHES = 4;
const COL_LOG_DETALHES_ALTERACAO = 5;
const COL_LOG_STATUS = 6;

// === COLUNAS - SESSOES ===
const COL_SESSAO_ID = 0;
const COL_SESSAO_EMAIL = 1;
const COL_SESSAO_TOKEN = 2;
const COL_SESSAO_DATA_INICIO = 3;
const COL_SESSAO_ULTIMA_ATIVIDADE = 4;
const COL_SESSAO_STATUS = 5;
const COL_SESSAO_DISPOSITIVO = 6;

// === COLUNAS - BDCAD-REC (14 colunas) ===
const COL_REC_ID = 0;
const COL_REC_CODIGO = 1;
const COL_REC_FORNECEDOR = 2;
const COL_REC_EMPENHO = 3;
const COL_REC_OF = 4;
const COL_REC_ITEM = 5;
const COL_REC_FEMB = 6;
const COL_REC_QTD = 7;
const COL_REC_NF = 8;
const COL_REC_VALOR_NF = 9;
const COL_REC_RECEB_EM = 10;
const COL_REC_PENDENCIA = 11;
const COL_REC_ANO = 12;
const COL_REC_ARMAZENADO = 13;

// === COLUNAS - BDPROCESSOS DE AQUISIÇÃO (59 colunas) ===
// Reestruturação de 20/10/2026: DOC JUSTIFICATIVA (41) e PROXIMA COBRANÇA (42)
// foram inseridas no meio; o bloco de quarentena em diante deslocou +2 e
// Em Breve 4/5 foram removidas. Manter em sincronia com a aba real.
const COL_PA_ID = 0;
const COL_PA_CODLIC = 1;
const COL_PA_CODUNICO = 2;
const COL_PA_CCUSTO = 3;
const COL_PA_NPROCESSO = 4;
const COL_PA_ATACONTRATO = 5;
const COL_PA_VALIDADEATA = 6;
const COL_PA_FORNECEDOR = 7;
const COL_PA_CODBR = 8;
const COL_PA_ITEM = 9;
const COL_PA_DESCRICAO = 10;
const COL_PA_QTD = 11;
const COL_PA_STATUSGERAL = 12;
const COL_PA_PRIORIDADE = 13;
const COL_PA_STATUSTRAM = 14;
const COL_PA_DATATRAM = 15;
const COL_PA_DATARET = 16;
const COL_PA_EMPENHO = 17;
const COL_PA_STATUSEMP = 18;
const COL_PA_NUMOF = 19;
const COL_PA_ANOPROCESSO = 20;
const COL_PA_ANOEMPENHO = 21;
const COL_PA_STATUSOF = 22;
const COL_PA_DATAENVIOOF = 23;
const COL_PA_LIMITEENTREGA = 24;
const COL_PA_QTDRECEBIDA = 25;
const COL_PA_SALDOCANCELADO = 26;
const COL_PA_QTDPENDENCIA = 27;
const COL_PA_STATUSENTREGA = 28;
const COL_PA_RECEBCONF = 29;
const COL_PA_COBRPREV = 30;
const COL_PA_NFFATURADA = 31;
const COL_PA_PREVENTREGA = 32;
const COL_PA_ENTREGAAGEND = 33;
const COL_PA_STATUSAGEND = 34;
const COL_PA_DATAAGEND = 35;
const COL_PA_NUMNF = 36;
const COL_PA_QTDFATURADA = 37;
const COL_PA_VOLUMES = 38;
const COL_PA_HISTCOBR = 39;
const COL_PA_DATAULTCOBR = 40;
const COL_PA_DOCJUSTIFICATIVA = 41;
const COL_PA_PROXIMACOBRANCA = 42;
const COL_PA_QUARENTENA = 43;
const COL_PA_MOTIVOQUAR = 44;
const COL_PA_ENTRADAQUAR = 45;
const COL_PA_SAIDAQUAR = 46;
const COL_PA_TROCMARC = 47;
const COL_PA_CARTTROCA = 48;
const COL_PA_DATAFINENT = 49;
const COL_PA_APTONOTIF = 50;
const COL_PA_PROCNOTIF = 51;
const COL_PA_PUBLDIARIO = 52;
const COL_PA_SOLICSANC = 53;
const COL_PA_PROCSANC = 54;
const COL_PA_EMBREVE1 = 55;
const COL_PA_EMBREVE2 = 56;
const COL_PA_EMBREVE3 = 57;
const COL_PA_STATUSFINAL = 58;

// === COLUNAS - BDLICITAÇÕES (21 colunas) ===
const COL_LIC_ID = 0;
const COL_LIC_CODIGO = 1;
const COL_LIC_VALIDADE = 2;
const COL_LIC_DIASVENCER = 3;
const COL_LIC_PREGAO = 4;
const COL_LIC_PRAZOENTREGA = 5;
const COL_LIC_ATA = 6;
const COL_LIC_SITUACAO = 7;
const COL_LIC_COTA = 8;
const COL_LIC_LOTEITEM = 9;
const COL_LIC_DESCRICAO = 10;
const COL_LIC_CLASSIFICACAO = 11;
const COL_LIC_ANVISA = 12;
const COL_LIC_MARCA = 13;
const COL_LIC_VALORUNITARIO = 14;
const COL_LIC_QTDLICITADA = 15;
const COL_LIC_VALORTOTAL = 16;
const COL_LIC_FORNECEDOR = 17;
const COL_LIC_CONSUMIDOR = 18;
const COL_LIC_SALDODEATA = 19;
const COL_LIC_LINK_ATA = 20;

// === CONTROLE DE VALIDADE DA ATA (BdProrrogAta — 6 colunas, já existente) ===
const COL_PR_ID = 0;
const COL_PR_CODIGO = 1;
const COL_PR_DATA_SOLICITACAO = 2;
const COL_PR_DIAS = 3;
const COL_PR_RETORNO = 4;
const COL_PR_STATUS = 5;

// === COLUNAS - BDFORNECEDORES (11 colunas — v1.9) ===
const COL_FORN_ID = 0;
const COL_FORN_NOME = 1;
const COL_FORN_REFERENCIA = 2;
const COL_FORN_EMAIL = 3;
const COL_FORN_EMAIL_ALT = 4;
const COL_FORN_CONTATO = 5;
const COL_FORN_FONE1 = 6;
const COL_FORN_CONTATO2 = 7;
const COL_FORN_FONE2 = 8;
const COL_FORN_SITE = 9;
const COL_FORN_OBS = 10;

// === COLUNAS - BDBR (Catálogo de Itens - 8 colunas) ===
const COL_BR_ID = 0;
const COL_BR_CODIGO = 1;
const COL_BR_ITEM = 2;
const COL_BR_APRESENTACAO = 3;
const COL_BR_CLASSIFICACAO = 4;
const COL_BR_PROGRAMA = 5;
const COL_BR_PADRONIZACAO = 6;
const COL_BR_BR_ANTERIOR = 7;

// === COLUNAS - BDBRList (Listas suspensas - 3 colunas) ===
const COL_BRL_ID = 0;
const COL_BRL_TIPO = 1;
const COL_BRL_ITEM = 2;

// === COLUNAS - LISTA ITEMS (4 colunas, sem ID) ===
const COL_LI_CODIGO_BR = 0;
const COL_LI_DESCRICAO = 1;
const COL_LI_CLASSIFICACAO = 2;
const COL_LI_PADRONIZACAO = 3;

// === COLUNAS - CMM (índices 0-based, confirmados pelo proprietário em 14/12) ===
// COL_CMM_CODBR = 1 (segunda coluna) e COL_CMM_AUTONOMIA = 26: são os MESmos
// índices 0-based usados em todo o config (ex.: COL_LI_CODIGO_BR = 0), NÃO o
// número da coluna do Sheets. Código BR é texto: preservar zeros à esquerda.
const COL_CMM_CODBR = 1;
const COL_CMM_AUTONOMIA = 26;

// === SESSÃO (v2.1 — D1/D2/D4) ===
const TIMEOUT_INATIVIDADE_MINUTOS = 20;      // D1 (para testar, mude aqui; o cliente lê este valor)
const VALIDADE_MAXIMA_SESSAO_HORAS = 24;
const AVISO_EXPIRACAO_SEGUNDOS = 20;         // D2: janela do modal "Permanecer"
const RETENCAO_SESSOES_MORTAS_DIAS = 7;      // D4: purge só de EXPIRADA/ENCERRADA
const LIMPEZA_SESSOES_HORA = 5;              // D4: trigger diário na janela 05h–06h

// === P0-5 — CACHE DE VALIDAÇÃO DE SESSÃO (CacheService) ===
// O cache guarda SOMENTE validações POSITIVAS de sessão, com chave por token
// (hash do token — nunca uma chave global). O TTL é a janela extra de
// autorização que o cache abre; por isso é curto e tem TETO ABSOLUTO.
//
// Regras (proprietário, 11/11/2026):
//   - TTL máximo de 60 segundos;
//   - o TTL gravado NUNCA pode passar do teto, mesmo que a constante de
//     configuração seja alterada por engano;
//   - o cache só vale se o payload for do MESMO token, ainda ATIVO, dentro
//     da validade ABSOLUTA e sem inatividade (conferido localmente);
//   - falha do CacheService NUNCA vira autorização: o fluxo normal
//     (validarTokenSessao) continua sendo a autoridade final;
//   - o cache é invalidado no logout e ao encerrar sessões anteriores.
const CACHE_SESSAO_TTL_SEGUNDOS = 60;        // TTL efetivo do cache de sessão
const CACHE_SESSAO_TTL_TETO_SEGUNDOS = 60;   // teto absoluto (não configurável por engano)
// Intervalo mínimo entre as gravações de ULTIMA_ATIVIDADE quando a sessão
// está sendo servida pelo cache. Precisa ser MENOR que a janela de aviso do
// watchdog (AVISO_EXPIRACAO_SEGUNDOS = 20s): senão a sessão pode expirar no
// servidor antes de o usuário conseguir clicar em "Permanecer".
const CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS = 5;

// === PERMISSÕES ===
const PERMISSAO_ADMIN = 'ADMIN';
const PERMISSAO_COLAB = 'COLAB';
const PERMISSAO_CONVIDADO = 'CONVIDADO';

// === C02 — CONTRATO DAS ESCRITAS COM GUARD SERVER-SIDE ===
// Toda função desta lista deve chamar exigirSessao(token, PERMISSAO_COLAB)
// antes de qualquer setValue/appendRow/deleteRow. O testeSistema e o diagnóstico
// inspecionam o source dessas funções para impedir regressão.
// v1.13 (Fase 2): as 6 funções operacionais do runner de testes entram na
// lista — o testesStatus também, porque o estado que ele lê em Properties
// contém e-mails e IDs de planilha (mesma proteção ADMIN; sem bypass de
// editor: quem testa pela tela tem sessão ADMIN).
const FUNCOES_ESCRITA_COM_GUARD = [
  'salvarUsuario', 'excluirUsuario', 'resetarSenhaUsuario',
  'salvarFornecedor', 'excluirFornecedor',
  'atualizarRegistroLicitado', 'excluirRegistroLicitado', 'armazenarItemLicitado',
  'confirmarRecebimento', 'salvarItemBR', 'excluirItemBR',
  'salvarItemBDBRList', 'excluirItemBDBRList',
  'salvarLicitacao', 'salvarLicitacaoLote', 'excluirLicitacao',
  'excluirAtaLicitacao', 'prorrogarAta', 'recalcularSaldosAtas',
  'salvarControleProrrogacao', 'excluirControleProrrogacao',
  'salvarProcessoAquisicao', 'salvarProcessoAquisicaoLote', 'excluirProcessoAquisicao',
  'testesIniciar', 'testesStatus', 'testesExecutarProximo', 'testesFinalizar',
  'testesForcarLimpeza', 'testesRegistrarResultadosNavegador'
];

// === C04 — CONTRATO DAS LEITURAS COM GUARD SERVER-SIDE ===
// Toda função desta lista recebe um token como ÚLTIMO parâmetro e chama
// exigirLeitura(token) antes de devolver qualquer dado da planilha.
// Sem sessão válida => devolve o valor vazio (fail-closed), nunca dados.
// v1.13 (Fase 2): testarAmbiente é o boot da tela de testes — devolve
// histórico (com e-mails), IDs de planilha e o estado do runner.
const FUNCOES_LEITURA_COM_GUARD = [
  'buscarUsuario', 'listarUsuarios', 'buscarUsuarioPorId', 'listarLogs', 'getLogOptions',
  'listarFornecedores', 'buscarFornecedorPorId',
  'listarRegistrosLicitados', 'buscarRegistroLicitadoPorId', 'filtrarRegistrosLicitados',
  'obterAnosLicitados', 'listarRecebimentos', 'getOfRecebimentoCompleta',
  'obterAnosRecebimento', 'listarItensBR', 'buscarItemBRPorId', 'listarBDBRList',
  'listarLicitacoes', 'buscarLicitacaoPorId', 'obterAtasLicitacoes', 'obterOpcoesLicitacoes', 'obterProcessosDaAta', 'listarControleProrrogacao', 'obterDetalhesLicacoes',
  'listarProcessosAquisicao', 'obterOpcoesProcessos', 'buscarProcessoAquisicaoPorId',
  'obterRelatorioDiagnostico', 'testarAmbiente',
  'anvisaConsultarRegistros', 'anvisaStatusBase'
];

// === C46 - CONTRATO DOS DIAGNÓSTICOS QUE LEEM DADOS ===
// Toda função desta lista recebe um token opcional como ÚLTIMO parâmetro e
// chama exigirLeitura(token) antes de abrir/ler a planilha. No editor, o
// proprietário passa pelo bypass de exigirNivel; no Web App, só sessão válida.
const FUNCOES_DIAGNOSTICO_COM_GUARD = [
  'diagnosticarSistema', 'diagnosticarCardsRecebimento',
  'listarLancamentosPorCodigo', 'diagnosticarReferenciasDuplicadas'
];

// === C03 — CONTRATO DA MANUTENÇÃO DESTRUTIVA COM GUARD SERVER-SIDE ===
// Toda função desta lista exige ADMIN (token) ou execução no editor pelo
// proprietário. É o que impede que google.script.run acione reparos em massa.
const FUNCOES_MANUTENCAO_COM_GUARD = [
  'recalcularAgregadosTodos', 'recalcularAgregadosCodigoUnico',
  'repararValoresNfZerados', 'reparoGeralBdProcessosV2',
  'cancelarSaldoPendenteBdProcessos',
  'corrigirDadosImportados', 'realinharRecebimentosBdProcessos',
  'repararFotosUrl', 'instalarTriggerLimpezaSessoes', 'desinstalarTriggerLimpezaSessoes',
  'limparSessoesMortas'
];

// === C21 — PÁGINAS INTERNAS DO Web App (gate de sessão no doGet) ===
// Toda página desta lista exige ?t=<token> válido contra a aba SESSOES
// (validação somente leitura, fail-closed via _tokenRotaValido). O token é
// removido da URL no iframe ao carregar (history.replaceState nos HTMLs).
// 'testes' (Fase 2): a tela do Ambiente de Testes; as funções do runner
// exigem ainda sessão ADMIN server-side (a rota só garante sessão válida).
const PAGINAS_PROTEGIDAS = ['menu', 'usuarios', 'licitados', 'fornecedores', 'testes'];

// === C20 — PROTEÇÃO CONTRA FORÇA BRUTA NO LOGIN ===
// Contador por e-mail no CacheService. Após LOGIN_MAX_TENTATIVAS falhas na
// janela, o e-mail fica bloqueado por LOGIN_BLOQUEIO_SEGUNDOS. O TTL do cache
// precisa cobrir a janela + o bloqueio (o testeSistema valida essa relação).
const LOGIN_MAX_TENTATIVAS = 5;
const LOGIN_JANELA_SEGUNDOS = 900;       // 15 min
const LOGIN_BLOQUEIO_SEGUNDOS = 300;     // 5 min
const LOGIN_CACHE_TTL_SEGUNDOS = 1200;   // 20 min

// === C03/C04 — NÍVEIS E PROPRIEDADES DE AUTORIZAÇÃO ===
// Nível mínimo das leituras: qualquer sessão válida (inclusive CONVIDADO).
const NIVEL_MINIMO_LEITURA = PERMISSAO_CONVIDADO;
// Nível mínimo da manutenção destrutiva: ADMIN.
const NIVEL_MINIMO_MANUTENCAO = PERMISSAO_ADMIN;
// Chave de Script Properties que guarda o e-mail do proprietário do script.
const PROP_EMAIL_PROPRIETARIO = 'SIGAS_OWNER_EMAIL';

// === STATUS DE SESSÃO ===
const STATUS_SESSAO_ATIVA = 'ATIVA';
const STATUS_SESSAO_EXPIRADA = 'EXPIRADA';
const STATUS_SESSAO_ENCERRADA = 'ENCERRADA';

// === MENSAGENS ===
const MSG_ERRO_USUARIO_NAO_ENCONTRADO = 'Usuário não encontrado';
const MSG_ERRO_SENHA_INCORRETA = 'Senha incorreta';
const MSG_ERRO_SESSAO_ATIVA = 'Você já está logado em outro dispositivo';
const MSG_SUCESSO_LOGIN = 'Login realizado com sucesso';
const MSG_LOGIN_BLOQUEADO = 'Muitas tentativas de login. Aguarde alguns minutos e tente novamente.';

// === SEGURANÇA / AUTORIZAÇÃO (C02) ===
const MSG_SESSAO_INVALIDA = 'Sessão inválida ou expirada. Faça login novamente.';
const MSG_SEM_PERMISSAO = 'Sem permissão para esta ação.';
// === SEGURANÇA / AUTORIZAÇÃO (C03/C04) ===
const MSG_SEM_PERMISSAO_MANUTENCAO = 'Operação restrita ao administrador. No editor do Apps Script, rode _configurarEmailProprietario() uma vez; ou entre com uma sessão ADMIN.';
const MSG_LEITURA_NEGADA = 'Leitura não autorizada. Faça login novamente.';

// === VERSÃO DO SISTEMA ===
// v1.13.0 (Fase 2 do Ambiente de Testes) — antes ficou V.1.12.0 enquanto o
// cabeçalho já dizia v1.13.0: a tela de testes exibe esta constante na barra
// de status, então ela precisa acompanhar o cabeçalho.
const VERSAO_SISTEMA = '<i class="fa-solid fa-cubes"></i> SIGAS V.1.13.0';
function obterConstanteGlobal() {
return VERSAO_SISTEMA;
}

/**
 * P0-2 (09/11/2026) — BOOTSTRAP ÚNICO DA TELA INICIAL (menuPrincipal.html).
 * Uma única viagem ao servidor devolve, na mesma resposta: validade da sessão,
 * dados do usuário e a versão do sistema. Antes a tela fazia 3 chamadas em
 * sequência (obterConstanteGlobal → validarToken → obterDadosUsuarioFromToken)
 * e lia a aba SESSOES inteira DUAS vezes, porque validarToken e
 * obterDadosUsuarioFromToken chamavam validarTokenSessao cada um.
 *
 * Contrato da resposta:
 *   { valida, sucesso, versao, usuario: {nome,email,permissao,foto} | null }
 * - valida=false → token vazio, inexistente ou expirado (a tela volta ao login).
 * - valida=true e sucesso=false → sessão válida, mas o e-mail não existe mais no
 *   LOGIN; a tela trata como sessão inválida (mesmo comportamento anterior).
 * - `versao` vai SEMPRE na resposta (a tela remove as tags HTML, como antes).
 * C44: o token já foi validado aqui; a busca usa a versão interna
 * (_buscarUsuarioPorEmail) para não entrar em recursão com o guard de leitura.
 */
function _bootstrapApp(token) {
var versao = String(VERSAO_SISTEMA || '');
try {
const tok = String(token || '').trim();
if (!tok) return { valida: false, sucesso: false, versao: versao, usuario: null };
const sessao = validarTokenSessao(tok);
if (!sessao) return { valida: false, sucesso: false, versao: versao, usuario: null };
const usuario = _buscarUsuarioPorEmail(sessao.email);
if (!usuario) return { valida: true, sucesso: false, versao: versao, usuario: null };
return {
valida: true,
sucesso: true,
versao: versao,
usuario: {
nome: usuario.usuario,
email: usuario.email,
permissao: usuario.permissao,
foto: usuario.foto || ''
}
};
} catch (erro) {
return {
valida: false,
sucesso: false,
versao: versao,
usuario: null,
erro: (erro && erro.message) ? erro.message : 'falha no bootstrap'
};
}
}

/**
 * ✅ P0-2B (25/11/2026) — BOOTSTRAP ÚNICO DAS TELAS DE MÓDULO.
 * Extensão de `_bootstrapApp` para as telas que ainda faziam 3–4 viagens
 * (versão + parâmetros + validação + usuário) no boot.
 *
 * Reaproveita `_bootstrapApp` (C44: valida token e busca o usuário sem
 * recursão de guard) e acrescenta `parametrosSessao` e `pagina`.
 *
 * Contrato da resposta:
 *   { sucesso, valida, versao, usuario:{nome,email,permissao,foto},
 *     parametrosSessao:{timeoutMin,avisoSeg}, foto:'', pagina }
 *
 * ⚠️ `foto` volta SEMPRE vazia de propósito: o avatar continua adiado pelo
 * P0-6 (`obterMinhaFotoDataUrl` + `sigasNotificarTelaPronta`). Nenhuma tela
 * deve usar este campo para exibir a foto.
 * ⚠️ Não devolve token, senha, hash nem dados de outras pessoas.
 *
 * @param {string} token token da sessão
 * @param {string} pagina uma de PAGINAS_BOOTSTRAP (inválida => 'menu')
 */
const PAGINAS_BOOTSTRAP = ['menu', 'usuarios', 'fornecedores', 'licitados', 'testes'];
function obterBootstrapTela(token, pagina) {
  var base = _bootstrapApp(token);
  var pag = String(pagina == null ? '' : pagina).trim();
  if (PAGINAS_BOOTSTRAP.indexOf(pag) === -1) pag = 'menu';
  var params = null;
  try { params = obterParametrosSessao(); } catch (e0) { params = null; }
  if (!params || typeof params.timeoutMin !== 'number' || !(params.timeoutMin > 0) ||
      typeof params.avisoSeg !== 'number' || params.avisoSeg < 0 || params.avisoSeg >= params.timeoutMin * 60) {
    params = { timeoutMin: 20, avisoSeg: 20 };
  }
  return {
    sucesso: !!(base && base.valida && base.sucesso),
    valida: !!(base && base.valida),
    versao: (base && base.versao) || String(VERSAO_SISTEMA || ''),
    usuario: (base && base.usuario) || null,
    parametrosSessao: params,
    foto: '',
    pagina: pag
  };
}

// === SENHA PADRÃO (RESET) ===
const SENHA_PADRAO = '123456';

/**
* Retorna a URL base do Web App.
*/
function getScriptUrl() {
return ScriptApp.getService().getUrl();
}
/**
* C21 — Página-padrão (login) servida quando uma rota protegida é pedida
*   sem sessão válida (fail-closed).
*/
function _paginaLoginPadrao() {
return HtmlService.createTemplateFromFile('index').evaluate()
.setTitle('Login | SIGAS')
.setSandboxMode(HtmlService.SandboxMode.IFRAME)
.addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
/**
* PONTO DE ENTRADA DO WEB APP - ROTEAMENTO
* v1.8: rota fornecedores (módulo Gestão de Fornecedores).
* C18 (23/10/2026): a rota LEGACY ?page=foto&id= foi REMOVIDA — a exibição
*    de fotos é via Data URL (obterMinhaFotoDataUrl / obterFotosDataUrls).
* C21 (23/10/2026): páginas internas (PAGINAS_PROTEGIDAS) exigem
*    ?t=<token> válido contra SESSOES; sem sessão => login (fail-closed).
*    A validação é somente leitura (_tokenRotaValido, sem ping de atividade).
*/
function doGet(e) {
const page = (e && e.parameter && e.parameter.page) ? String(e.parameter.page).toLowerCase() : 'login';
if (PAGINAS_PROTEGIDAS.indexOf(page) !== -1) {
const t = (e && e.parameter && e.parameter.t) ? String(e.parameter.t) : '';
if (!_tokenRotaValido(t)) return _paginaLoginPadrao();
}
switch (page) {
case 'login':
return _paginaLoginPadrao();
case 'menu':
return HtmlService.createTemplateFromFile('menuPrincipal').evaluate()
.setTitle('Menu Principal | SIGAS')
.setSandboxMode(HtmlService.SandboxMode.IFRAME)
.addMetaTag('viewport', 'width=device-width, initial-scale=1');
case 'usuarios':
return HtmlService.createTemplateFromFile('moduloUsuarios').evaluate()
.setTitle('Usuários | SIGAS')
.setSandboxMode(HtmlService.SandboxMode.IFRAME)
.addMetaTag('viewport', 'width=device-width, initial-scale=1');
case 'licitados':
return HtmlService.createTemplateFromFile('moduloLicitados').evaluate()
.setTitle('Gestão de Licitados | SIGAS')
.setSandboxMode(HtmlService.SandboxMode.IFRAME)
.addMetaTag('viewport', 'width=device-width, initial-scale=1');
case 'fornecedores':
return HtmlService.createTemplateFromFile('moduloFornecedores').evaluate()
.setTitle('Gestão de Fornecedores | SIGAS')
.setSandboxMode(HtmlService.SandboxMode.IFRAME)
.addMetaTag('viewport', 'width=device-width, initial-scale=1');
case 'testes':
return HtmlService.createTemplateFromFile('telaTestes').evaluate()
.setTitle('Ambiente de Testes | SIGAS')
.setSandboxMode(HtmlService.SandboxMode.IFRAME)
.addMetaTag('viewport', 'width=device-width, initial-scale=1');
default:
return HtmlService.createTemplateFromFile('index').evaluate()
.setTitle('Login | SIGAS')
.setSandboxMode(HtmlService.SandboxMode.IFRAME)
.addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
}

/**
* Fase 2 (spec §7) — menu da planilha com o atalho "Ambiente de Testes".
* onOpen é entry point de PLATAFORMA (gatilho do editor, como doGet): não
* recebe token e por isso fica fora do contrato de funções (não é chamado
* pelo google.script.run). Sem UI (execução por trigger/API) => silencioso.
*/
function onOpen() {
try {
SpreadsheetApp.getUi()
.createMenu('🧪 Ambiente de Testes')
.addItem('Abrir tela de testes', 'abrirTestes')
.addToUi();
} catch (e) {
Logger.log('onOpen (sem UI neste contexto): ' + e.message);
}
}
/**
* Fase 2 — abre a tela ?page=testes em nova aba. Se o navegador já tem
* sessão ativa (o caso comum: o Web App está logado), o token é reaproveitado
* pelo gate C21; sem sessão, o link cai no login (fail-closed). A abertura é
* por link/click (não window.open direto) porque o Apps Script bloqueia
* pop-up automático na UI da planilha.
*/
function abrirTestes() {
  try {
    // Força /dev para testes diretos (evita erro "arquivo" no /exec)
    var urlBase = getScriptUrl().replace('/exec', '/dev');
    var destino = urlBase + '?page=testes';
    try { var t = _primeiroTokenAtivo(); if (t) destino += '&t=' + encodeURIComponent(t); } catch (e) { }
    SpreadsheetApp.getUi().showModalDialog(
      HtmlService.createHtmlOutput(
        '<div style="font-family:Poppins,sans-serif;padding:16px;text-align:center">' +
        '<h2>Ambiente de Testes</h2>' +
        '<p>Copie a URL abaixo e abra em <b>nova aba</b> (Ctrl+clique):</p>' +
        '<p style="word-break:break-all;background:#f1f5f9;padding:8px;border-radius:6px;font-size:12px">' + destino + '</p>' +
        '</div>'),
      'Ambiente de Testes — clique no link ao lado'
    );
  } catch (e) {
    Logger.log('abrirTestes: URL=' + (destino || 'n/a') + ' erro=' + e.message);
  }
}

//===CONFIG.GS - FINAL =======================================================================================//

/**
 * Fase 2 — abre a tela ?page=testes DIRETAMENTE no contexto do editor/planilha.
 * Use esta função no editor (Executar) quando a aba externa der erro de arquivo.
 */
function testarTela() {
  try {
    var src = HtmlService.createHtmlOutputFromFile('telaTestes').getContent();
    return 'OK — arquivo encontrado, tamanho: ' + src.length + ' chars';
  } catch (e) {
    return 'ERRO ao ler telaTestes: ' + e.message;
  }
}

function testarPaginaTestes() {
  try {
    var t = HtmlService.createTemplateFromFile('telaTestes').evaluate();
    return 'OK — renderizou com sucesso';
  } catch (e) {
    return 'ERRO renderização telaTestes: ' + e.message;
  }
}

function abrirTelaTesteDireto() {
  try {
    SpreadsheetApp.getUi().showModalDialog(
      HtmlService.createTemplateFromFile('telaTestes').evaluate()
        .setTitle('Ambiente de Testes | SIGAS')
        .setSandboxMode(HtmlService.SandboxMode.IFRAME)
        .addMetaTag('viewport', 'width=device-width,initial-scale=1'),
      'Ambiente de Testes — Fase 2 (teste direto)'
    );
  } catch (e) {
    Logger.log('abrirTelaTesteDireto falhou: ' + e.message);
  }
}


// === P1-8: Paginação no Servidor ===
// Controle de itens por página para evitar carregamento de milhares de linhas
const ITENS_POR_PAGINA = 100;
const MAX_ITENS_POR_PAGINA = 500;
const PAGINA_ATUAL_PARAMETRO = 'pagina';
