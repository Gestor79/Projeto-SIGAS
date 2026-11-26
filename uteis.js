//===UTEIS.GS - INICIO =======================================================================================//
/**
* FUNÇÕES UTILITÁRIAS GLOBAIS - SIGAS
* v1.11 - Lote A (C10/C12/C13/C37): token/UUID, LockService, faxina de ATIVA vencida, remocao de funcoes mortas. C18: coluna FOTO guarda só o ID do Drive; a rota proxy ?page=foto foi
*        removida e a exibição é via Data URL (_fotoUrlServivel devolve o ID;
*        obterMinhaFotoDataUrl/obterFotosDataUrls servem os dados).
*        Inclui BLOCO: HELPERS DRIVE + FOTO (GLOBAL) ao final.
* v1.13 - 28/10/2026: cache POR EXECUÇÃO do handle da planilha (`_ssSigas`,
*        chaveado pelo ID; `_esquecerSsSigas` após criar aba). Cada escrita abria
*        a mesma planilha 3-4 vezes (sessão, usuário, aba e LOG) e a suíte
*        completa passava do limite de 6 min do editor.
* v1.12 - 25/10/2026: _fotoSniffMime normaliza o byte[] COM SINAL do Apps Script
*        (& 0xFF) — 0x89 chega como -119 e o sniff de PNG caía no fallback jpeg
*        (avatar PNG era servido como data:image/jpeg; achado pelo FOTO-01 da
*        suíte, testeSistema v1.14 / R14).
*/
/**
 * ✅ 28/10/2026 — CACHE POR EXECUÇÃO DO OBJETO SPREADSHEET.
 * `SpreadsheetApp.openById` é uma das chamadas mais caras do Apps Script e cada
 * escrita abre a MESMA planilha várias vezes (sessão, usuário, aba e LOG). Um
 * único objeto por execução corta boa parte do custo — a suíte completa, que
 * abria a planilha centenas de vezes, passava do limite de 6 min do editor.
 * Os valores continuam vivos (getValues/appendRow sempre leem/gravam o estado
 * atual); o que se reaproveita é o handle. A chave é o ID, então o isolamento
 * C48 (SPREADSHEET_ID trocado por uma cópia) funciona sem ajuste. Invalide com
 * _esquecerSsSigas() depois de criar/remover ABA na planilha.
 */
var _SIGAS_SS_CACHE = { id: '', ss: null };
function _ssSigas() {
  // P0-1: Cache por execução ativo. Reutiliza o objeto Spreadsheet da
  // chamada anterior na mesma execução se o ID da planilha for o mesmo;
  // senão, abre uma nova instância. Isso evita abrir a mesma planilha
  // 3-4 vezes por escrita (sessão, usuário, aba e LOG), que travava a
  // suíte em 6 min.
  var id = String(SPREADSHEET_ID || '');
  if (_SIGAS_SS_CACHE.id === id && _SIGAS_SS_CACHE.ss) {
    return _SIGAS_SS_CACHE.ss;
  }
  var ss = SpreadsheetApp.openById(id);
  _SIGAS_SS_CACHE = { id: id, ss: ss };
  return ss;
}
function _esquecerSsSigas() {
  _SIGAS_SS_CACHE = { id: '', ss: null };
}

/**
 * ✅ C04 — BUSCA INTERNA DO REGISTRO DE USUÁRIO, SEM GUARD.
 * Uso restrito a caminhos que JÁ validaram a sessão (obterDadosUsuarioFromToken,
 * obterMinhaFotoDataUrl). NUNCA expor via google.script.run e NUNCA chamar de
 * dentro de exigirSessao()/exigirLeitura(): isso criaria ciclo (C44).
 * NUNCA devolve o hash da senha.
 */
function _buscarUsuarioPorEmail(email) {
  try {
    const sheet = _ssSigas().getSheetByName(ABA_LOGIN);
    const dados = sheet.getDataRange().getValues();
    for (let i = 1; i < dados.length; i++) {
      if (dados[i][COL_LOGIN_EMAIL] === email) {
        return {
          id: dados[i][COL_LOGIN_ID],
          usuario: dados[i][COL_LOGIN_USUARIO],
          email: dados[i][COL_LOGIN_EMAIL],
          permissao: dados[i][COL_LOGIN_PERMISSAO],
          foto: _fotoUrlServivel(dados[i][COL_LOGIN_FOTO]) // ✅ v1.7: URL servível
        };
      }
    }
    return null;
  } catch (erro) {
    registrarLog('ERRO', 'SISTEMA', '_buscarUsuarioPorEmail', 'ERRO', erro.message, '');
    throw new Error('Erro ao buscar usuário');
  }
}

/**
 * ✅ C04 — LEITURA PROTEGIDA DO REGISTRO DE USUÁRIO.
 * Fora do servidor (chamada via google.script.run) exige sessão válida ou
 * execução no editor pelo proprietário e NUNCA devolve o hash da senha.
 * O hash é lido exclusivamente por _autenticarUsuario (que compara a senha).
 *
 * ⚠️ C44 (não-regressão): NÃO chamar a versão protegida de dentro de
 * obterDadosUsuarioFromToken nem de exigirSessao. O fluxo
 * obterDadosUsuarioFromToken → guard de leitura → exigirSessao
 * voltaria para obterDadosUsuarioFromToken e entraria em recursão infinita.
 * Para esses caminhos internos, use _buscarUsuarioPorEmail.
 */
function buscarUsuario(email, token) {
  var g = exigirLeitura(token);
  if (!g.ok) return null;
  return _buscarUsuarioPorEmail(email);
}
/**
 * ✅ C04 — AUTENTICAÇÃO POR SENHA (único ponto que toca o hash).
 * Devolve { ok, motivo, usuario }; o hash NUNCA sai daqui.
 * motivo: 'NAO_ENCONTRADO' | 'SENHA_INVALIDA' | null.
 * Exceção deliberada à regra de definição única, justificada pela prioridade
 * de segurança (AGENTS §0.1): nenhum hash pode sair do servidor.
 */
function _autenticarUsuario(email, senha) {
  try {
    const sheet = _ssSigas().getSheetByName(ABA_LOGIN);
    const dados = sheet.getDataRange().getValues();
    for (let i = 1; i < dados.length; i++) {
      if (dados[i][COL_LOGIN_EMAIL] === email) {
        var hashArmazenado = dados[i][COL_LOGIN_SENHA];
        if (!validarSenha(senha, hashArmazenado)) {
          return { ok: false, motivo: 'SENHA_INVALIDA', usuario: null };
        }
        // C09: hash legado (sem sal) e regravado com sal no proximo login.
        _migrarSenhaSeLegada(sheet, i + 1, senha, hashArmazenado);
        return {
          ok: true,
          motivo: null,
          usuario: {
            id: dados[i][COL_LOGIN_ID],
            usuario: dados[i][COL_LOGIN_USUARIO],
            email: dados[i][COL_LOGIN_EMAIL],
            permissao: dados[i][COL_LOGIN_PERMISSAO],
            foto: _fotoUrlServivel(dados[i][COL_LOGIN_FOTO])
          }
        };
      }
    }
    return { ok: false, motivo: 'NAO_ENCONTRADO', usuario: null };
  } catch (erro) {
    registrarLog('ERRO', 'SISTEMA', '_autenticarUsuario', 'ERRO', erro.message, '');
    return { ok: false, motivo: 'ERRO', usuario: null };
  }
}
function gerarHashSHA256(texto) {
const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto);
return digest.map(function(byte) {
return ('0' + (byte & 0xFF).toString(16)).slice(-2);
}).join('');
}
function validarSenha(senhaInformada, senhaArmazenada) {
  var arm = String(senhaArmazenada == null ? '' : senhaArmazenada);
  var texto = String(senhaInformada == null ? '' : senhaInformada);
  // C09: formato novo = sha256$<salt>$<hash>; legado = 64 hex sem sal.
  if (/^sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/i.test(arm)) {
    var p = arm.split('$');
    return _compararHashSeguro(gerarHashSHA256(p[1] + texto), p[2]);
  }
  if (/^[0-9a-f]{64}$/i.test(arm)) {
    return _compararHashSeguro(gerarHashSHA256(texto), arm);
  }
  return false;
}
function _compararHashSeguro(a, b) {
  var x = String(a == null ? '' : a);
  var y = String(b == null ? '' : b);
  if (x.length !== y.length) return false;
  var diff = 0;
  for (var i = 0; i < x.length; i++) diff |= (x.charCodeAt(i) ^ y.charCodeAt(i));
  return diff === 0;
}
/** C09: hash novo com sal por usuario. O sal fica no proprio campo SENHA. */
function _gerarHashComSal(senha) {
  var salt = Utilities.getUuid().replace(/-/g, '');
  return 'sha256$' + salt + '$' + gerarHashSHA256(salt + String(senha == null ? '' : senha));
}
/** C09: reconhece hash legado (64 hex) que deve ser regravado no proximo login. */
function _senhaPrecisaMigrar(senhaArmazenada) {
  return /^[0-9a-f]{64}$/i.test(String(senhaArmazenada == null ? '' : senhaArmazenada));
}
/** C09: migra o hash legado apos senha validada; falha de escrita nao impede o login. */
function _migrarSenhaSeLegada(sheet, rowIndex, senha, senhaArmazenada) {
  if (!_senhaPrecisaMigrar(senhaArmazenada)) return false;
  try {
    sheet.getRange(rowIndex, COL_LOGIN_SENHA + 1).setValue(_gerarHashComSal(senha));
    return true;
  } catch (e) {
    Logger.log('C09: falha ao migrar hash de senha: ' + e.message);
    return false;
  }
}
function gerarTokenSessao(email) {
const timestamp = new Date().getTime();
const random = Utilities.getUuid();
return gerarHashSHA256(email + timestamp + random);
}
function obterParametrosSessao() {
return {
timeoutMin: TIMEOUT_INATIVIDADE_MINUTOS,
avisoSeg: AVISO_EXPIRACAO_SEGUNDOS,
validadeHoras: VALIDADE_MAXIMA_SESSAO_HORAS
};
}
function _sessaoParseData(v) {
if (v == null || v === '') return null;
if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
if (typeof v === 'number') { const dn = new Date(v); return isNaN(dn.getTime()) ? null : dn; }
const s = String(v).trim();
const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
if (m) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
const d = new Date(s);
return isNaN(d.getTime()) ? null : d;
}
function avaliarSessaoLinha(row, agora) {
const inicio = _sessaoParseData(row[COL_SESSAO_DATA_INICIO]);
const ult = _sessaoParseData(row[COL_SESSAO_ULTIMA_ATIVIDADE]);
if (!inicio || !ult) return { expirada: true, motivo: 'DATA_INVALIDA', inicio: inicio, ult: ult };
if ((agora - inicio) / 3600000 > VALIDADE_MAXIMA_SESSAO_HORAS) return { expirada: true, motivo: 'IDADE_MAXIMA', inicio: inicio, ult: ult };
if ((agora - ult) / 60000 > TIMEOUT_INATIVIDADE_MINUTOS) return { expirada: true, motivo: 'INATIVIDADE', inicio: inicio, ult: ult };
return { expirada: false, motivo: null, inicio: inicio, ult: ult };
}
function _marcarSessaoExpirada(sh, idx, row, motivo) {
try {
sh.getRange(idx + 1, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_EXPIRADA);
sh.getRange(idx + 1, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(new Date());
registrarLog('SESSAO_EXPIRADA', row[COL_SESSAO_EMAIL] || 'SISTEMA', 'SISTEMA', 'SUCESSO', 'Motivo: ' + motivo + ' | Sessão: ' + row[COL_SESSAO_ID], '');
// P0-5: sessao expirada nao pode ficar autorizada pela janela do cache.
_removerCacheSessao(row[COL_SESSAO_TOKEN]);
} catch (e) { Logger.log('_marcarSessaoExpirada: ' + e.message); }
}
// === P0 - INTERNA: nunca expor registrarSessao() ao google.script.run. ===
// Só _autenticarUsuario (senha validada) e o helper de teste (contexto
// autorizado) podem criar sessão. O nome com "_" é privado no Apps Script.
function _registrarSessao(email, token, dispositivo) {
try {
const sheet = _ssSigas().getSheetByName(ABA_SESSOES);
const agora = new Date();
_encerrarSessoesAnteriores(email);
const idSessao = 'SES-' + agora.getTime() + '-' + Utilities.getUuid().substring(0, 8);
sheet.appendRow([idSessao, email, token, agora, agora, STATUS_SESSAO_ATIVA, dispositivo]);
registrarLog('LOGIN', email, 'Início de sessão', 'SUCESSO', 'Sessão iniciada: ' + idSessao, '');
return idSessao;
} catch (erro) {
registrarLog('ERRO', email, '_registrarSessao', 'ERRO', erro.message, '');
throw new Error('Erro ao registrar sessão');
}
}
// P0: função interna (antes pública, permitia encerrar sessões de qualquer e-mail).
function _encerrarSessoesAnteriores(email) {
try {
const sheet = _ssSigas().getSheetByName(ABA_SESSOES);
const dados = sheet.getDataRange().getValues();
const agora = new Date();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_SESSAO_EMAIL] === email && dados[i][COL_SESSAO_STATUS] === STATUS_SESSAO_ATIVA) {
sheet.getRange(i + 1, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ENCERRADA);
sheet.getRange(i + 1, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(agora);
// P0-5: invalida o cache do token encerrado - sem isso o token antigo
// continuaria autorizado por ate 60s depois do novo login.
_removerCacheSessao(dados[i][COL_SESSAO_TOKEN]);
}
}
} catch (erro) {
registrarLog('ERRO', email, '_encerrarSessoesAnteriores', 'ERRO', erro.message, '');
}
}
// P0: função interna. Antes pública, devolvia o TOKEN da sessão ativa de
// qualquer e-mail informado; agora só o fluxo de login a utiliza.
function _verificarSessaoAtiva(email) {
try {
const sheet = _ssSigas().getSheetByName(ABA_SESSOES);
const dados = sheet.getDataRange().getValues();
const agora = new Date();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_SESSAO_EMAIL] !== email || dados[i][COL_SESSAO_STATUS] !== STATUS_SESSAO_ATIVA) continue;
const av = avaliarSessaoLinha(dados[i], agora);
if (av.expirada) { _marcarSessaoExpirada(sheet, i, dados[i], av.motivo); continue; }
return {
idSessao: dados[i][COL_SESSAO_ID],
token: dados[i][COL_SESSAO_TOKEN],
dataInicio: av.inicio,
ultimaAtividade: av.ult,
dispositivo: dados[i][COL_SESSAO_DISPOSITIVO]
};
}
return null;
} catch (erro) {
registrarLog('ERRO', email, '_verificarSessaoAtiva', 'ERRO', erro.message, '');
return null;
}
}
// ####################################################################################
// ####################################################################################
// ############ BLOCO: CACHE DE VALIDAÇÃO DE SESSÃO (P0-5) - INÍCIO ##################
// ####################################################################################
/**
 * ✅ P0-5 (11/11/2026) — CACHE DE VALIDAÇÃO DE SESSÃO (CacheService).
 *
 * Motivo: `validarTokenSessao()` lia a aba SESSOES INTEIRA a cada ping do
 * watchdog e a cada leitura de tela (com o C04, toda leitura passa por ela).
 * O cache corta essa leitura — mas só pode abrir uma janela pequena e
 * verificável de autorização.
 *
 * REGRAS (proprietário, 11/11/2026) — todas implementadas aqui:
 *   1. CHAVE POR TOKEN: derivada do SHA-256 do token. Nunca é global e o
 *      token em claro nunca é gravado.
 *   2. SÓ VALIDAÇÃO POSITIVA: nada de token inválido, sessão expirada ou
 *      erro de cache no cache — e erro de cache NUNCA vira autorização.
 *   3. O PAYLOAD carrega email, status, id da sessão, última atividade, data de
 *      início e o VENCIMENTO ABSOLUTO (calculado) para a checagem local.
 *   4. O VENCIMENTO ABSOLUTO é conferido LOCALMENTE (o TTL do CacheService
 *      sozinho não basta): sessão que passou de VALIDADE_MAXIMA_SESSAO_HORAS
 *      é rejeitada mesmo com a entrada de cache ainda viva.
 *   5. A INATIVIDADE também é conferida localmente: se (agora − última
 *      atividade) passou de TIMEOUT_INATIVIDADE_MINUTOS, não autoriza.
 *   6. TTL MÁXIMO de 60 s (CACHE_SESSAO_TTL_TETO_SEGUNDOS), com teto absoluto
 *      que nem configuração acidental consegue ultrapassar.
 *   7. `validarTokenSessao()` continua sendo a AUTORIDADE FINAL: cache
 *      ausente, inválido, inconsistente ou com erro cai no fluxo normal.
 *   8. A ATIVIDADE continua sendo atualizada: no máximo a cada
 *      CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS, direto na linha conhecida (1
 *      leitura de 1 linha + 1 escrita), sem reler a aba inteira. Sem isso a
 *      sessão morreria enquanto o usuário continua usando o sistema (o
 *      watchdog só dá 20 s de aviso antes do timeout).
 *   9. INVALIDAÇÃO: logout (`encerrarSessao`) e encerramento de sessões
 *      anteriores (`_encerrarSessoesAnteriores`) removem a entrada do token.
 *
 * DECISÃO DE PROJETO (o ponto que mais importa):
 *   - A entrada de cache RENOVA o TTL quando renova a atividade, então ela
 *     sobrevive enquanto o usuário usa o sistema. Por isso o payload carrega
 *     `g` (o instante da ÚLTIMA VALIDAÇÃO AUTORITATIVA) e o cache hit força o
 *     caminho autoritativo (leitura da SESSOES) no máximo a cada 60 s. Ou
 *     seja: nenhuma sessão é autorizada só pelo cache por mais de 60 s.
 *   - A atividade (`ult`) é renewada em intervalos curtos
 *     (CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS), com verificação da linha: se a
 *     linha da SESSOES mudou (a faxina apaga linhas e desloca as demais), o
 *     cache é descartado e a autoridade final decide.
 *
 * Limitação aceita e DOCUMENTADA: o CacheService é por SCRIPT (não por
 * execução), então a invalidação funciona entre usuários e dispositivos. Se o
 * `remove` falhar, a entrada pode sobreviver até o TTL (60 s) — a falha é
 * registrada em log e nunca vira autorização.
 *
 * Nomes com "_" são privados no Apps Script: NÃO ficam expostos no
 * google.script.run.
 */
// Backend do cache. Por padrão é o CacheService do script; os testes podem
// injetar um backend falso pela variável _SIGAS_CACHE_SESSAO_BACKEND para
// exercitar de verdade as falhas de get/put/remove.
var _SIGAS_CACHE_SESSAO_BACKEND = null;
function _backendCacheSessao() {
  if (_SIGAS_CACHE_SESSAO_BACKEND) return _SIGAS_CACHE_SESSAO_BACKEND;
  try { return CacheService.getScriptCache(); } catch (e) { return null; }
}
/** TTL efetivo: min(configurado, teto absoluto). Nunca 0 e nunca acima de 60 s. */
function _ttlCacheSessao() {
  var teto = Number(CACHE_SESSAO_TTL_TETO_SEGUNDOS) || 60;
  var cfg = Number(CACHE_SESSAO_TTL_SEGUNDOS) || 0;
  if (cfg > 0 && cfg < teto) return cfg;
  return teto;
}
/** Chave POR TOKEN — derivada por hash. Nunca global, nunca com o token em claro. */
function _chaveCacheSessao(token) {
  var t = String(token == null ? '' : token);
  if (!t) return '';
  return 'sessao:v1:' + gerarHashSHA256('sigascache-sessao|' + t).substring(0, 32);
}
/** Impressão do token (SHA-256 parcial) — valida o vínculo payload <-> chave. */
function _impressaoTokenSessao(token) {
  var t = String(token == null ? '' : token);
  if (!t) return '';
  return gerarHashSHA256('sigascache-sessao-fp|' + t).substring(0, 16);
}
/** Leitura segura do cache. Devolve o payload ou null. NUNCA lança. */
function _lerCacheSessao(token) {
  try {
    var chave = _chaveCacheSessao(token);
    if (!chave) return null;
    var backend = _backendCacheSessao();
    if (!backend) return null;
    var raw = backend.get(chave);
    if (!raw) return null;
    var obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') return null;
    return obj;
  } catch (e) {
    // Falha do CacheService NUNCA autoriza: devolve null e o fluxo normal decide.
    return null;
  }
}
/** Grava (ou regrava) um payload já validado. TTL ≤ 60 s. NUNCA lança. */
function _atualizarCacheSessao(token, payload) {
  try {
    if (!payload || typeof payload !== 'object') return false;
    var t = String(token == null ? '' : token);
    if (!t) return false;
    var chave = _chaveCacheSessao(t);
    var backend = _backendCacheSessao();
    if (!chave || !backend) return false;
    backend.put(chave, JSON.stringify(payload), _ttlCacheSessao());
    return true;
  } catch (e) {
    // Cache indisponível não impede a autorização (o fluxo normal já validou).
    return false;
  }
}
/**
 * Grava uma validação POSITIVA. Recusa qualquer coisa que não seja uma sessão
 * ATIVA, dentro da validade e vinculada ao token informado.
 */
function _gravarCacheSessao(token, sessao, agoraMs, linha) {
  try {
    if (!sessao || !sessao.email) return false;
    if (String(sessao.status || '').trim().toUpperCase() !== STATUS_SESSAO_ATIVA) return false;
    var t = String(token == null ? '' : token);
    if (!t) return false;
    var agora = Number(agoraMs) || new Date().getTime();
    var inicio = Number(sessao.dataInicio) || agora;
    var vencimento = Number(sessao.vencimento) || (inicio + (VALIDIDADE_MAXIMA_SESSAO_HORAS * 3600000));
    if (!(agora < vencimento)) return false; // sessão vencida NÃO entra no cache
    var payload = {
      v: 1,
      tk: _impressaoTokenSessao(t),
      em: String(sessao.email),
      st: STATUS_SESSAO_ATIVA,
      sid: String(sessao.idSessao || ''),
      ult: agora,          // última gravação de atividade
      ini: inicio,
      ven: vencimento,
      dsp: String(sessao.dispositivo || ''),
      g: agora,            // última validação AUTORITATIVA (leitura da SESSOES)
      lin: Number(linha) || 0
    };
    return _atualizarCacheSessao(t, payload);
  } catch (e) {
    return false;
  }
}
/** Invalidação explícita do cache de um token. NUNCA lança. */
function _removerCacheSessao(token) {
  try {
    var chave = _chaveCacheSessao(token);
    if (!chave) return false;
    var backend = _backendCacheSessao();
    if (!backend) return false;
    backend.remove(chave);
    return true;
  } catch (e) {
    // Falha ao remover é registrada: a entrada pode sobreviver até o TTL.
    Logger.log('P0-5: falha ao remover o cache de sessao: ' + (e && e.message ? e.message : e));
    return false;
  }
}
/**
 * Renova a ATIVIDADE da sessão direto na linha conhecida (1 leitura de UMA
 * linha + 1 escrita de UMA célula) — sem reler a aba SESSOES inteira.
 * A linha é conferida antes da escrita: se a SESSOES mudou (a faxina apaga
 * linhas e desloca as demais), o cache é descartado e a autoridade final
 * decide. Devolve true só quando a atividade foi realmente gravada.
 */
function _renovarAtividadeSessao(payload, token, agoraMs) {
  try {
    if (!payload || typeof payload !== 'object') return false;
    var lin = Number(payload.lin) || 0;
    if (lin < 2) return false;
    var t = String(token == null ? '' : token);
    if (!t) return false;
    var sh = _ssSigas().getSheetByName(ABA_SESSOES);
    if (!sh) return false;
    var lido = sh.getRange(lin, 1, 1, 7).getValues();
    var row = (lido && lido[0]) ? lido[0] : null;
    if (!row) return false;
    if (String(row[COL_SESSAO_TOKEN] || '') !== t) return false;              // linha deslocada
    if (String(row[COL_SESSAO_STATUS] || '').trim().toUpperCase() !== STATUS_SESSAO_ATIVA) return false;
    sh.getRange(lin, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(new Date(Number(agoraMs) || new Date().getTime()));
    return true;
  } catch (e) {
    Logger.log('P0-5: falha ao renovar a atividade da sessao: ' + (e && e.message ? e.message : e));
    return false;
  }
}
/**
 * Validação LOCAL do payload (sem tocar a planilha).
 * Verdadeiro somente se: payload do MESMO token, sessão ATIVA, dentro da
 * validade ABSOLUTA e sem inatividade.
 */
function _cacheSessaoValido(payload, token, agoraMs) {
  if (!payload || typeof payload !== 'object') return false;
  if (Number(payload.v) !== 1) return false;
  var t = String(token == null ? '' : token);
  if (!t) return false;
  if (String(payload.tk || '') !== _impressaoTokenSessao(t)) return false;
  if (String(payload.st || '').trim().toUpperCase() !== STATUS_SESSAO_ATIVA) return false;
  if (!payload.em) return false;
  var ult = Number(payload.ult);
  var ven = Number(payload.ven);
  var ini = Number(payload.ini);
  if (!isFinite(ult) || !isFinite(ven)) return false;
  var agora = Number(agoraMs) || new Date().getTime();
  // Vencimento absoluto conferido localmente (o TTL do CacheService não basta).
  if (agora >= ven) return false;
  // Inatividade conferida localmente (o cache não mantém viva uma sessão parada).
  if ((agora - ult) > (TIMEOUT_INATIVIDADE_MINUTOS * 60000)) return false;
  // Sanidade: o vencimento não pode ser anterior ao início da sessão.
  if (isFinite(ini) && ini > 0 && ven < ini) return false;
  return true;
}
// ####################################################################################
// ############ BLOCO: CACHE DE VALIDAÇÃO DE SESSÃO (P0-5) - FINAL ###################
// ####################################################################################
// ####################################################################################
function validarTokenSessao(token) {
try {
const t = String(token == null ? '' : token);
// Fail-closed: token vazio nunca e sessao (antes podia casar com uma
// linha de token em branco).
if (!t) return null;
const agora = new Date();
const agoraMs = agora.getTime();
// P0-5: cache POR TOKEN (TTL <= 60s). So vale como validacao POSITIVA do
// MESMO token, sessao ATIVA, dentro da validade ABSOLUTA e sem inatividade.
// Qualquer divergencia cai no fluxo normal (autoridade final).
const payload = _lerCacheSessao(t);
if (payload) {
let usarCache = false;
if (_cacheSessaoValido(payload, t, agoraMs)) {
// (1) PERIODICIDADE DA VALIDACAO AUTORITATIVA: o cache nunca autoriza sozinho
// por mais de 60s - depois disso o caminho autoritativo (leitura da SESSOES)
// volta a mandar.
if ((agoraMs - Number(payload.g || 0)) < (CACHE_SESSAO_TTL_TETO_SEGUNDOS * 1000)) {
usarCache = true;
// (2) ATIVIDADE: renova direto na linha conhecida (sem reler a aba), no
// maximo a cada CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS. Se a linha nao
// confirmar o token, o cache e descartado e a autoridade final decide.
if ((agoraMs - Number(payload.ult || 0)) >= (CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS * 1000)) {
if (_renovarAtividadeSessao(payload, t, agoraMs)) {
payload.ult = agoraMs;
_atualizarCacheSessao(t, payload);
} else {
usarCache = false;
_removerCacheSessao(t);
}
}
} else {
_removerCacheSessao(t);
}
} else {
// Payload inconsistente, expirado ou invalido: descarta e segue para a
// autoridade final (leitura da aba SESSOES).
_removerCacheSessao(t);
}
if (usarCache) {
return {
email: String(payload.em),
idSessao: String(payload.sid || ''),
dispositivo: String(payload.dsp || '')
};
}
}
const sheet = _ssSigas().getSheetByName(ABA_SESSOES);
const dados = sheet.getDataRange().getValues();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_SESSAO_TOKEN] === token && dados[i][COL_SESSAO_STATUS] === STATUS_SESSAO_ATIVA) {
const av = avaliarSessaoLinha(dados[i], agora);
if (av.expirada) { _marcarSessaoExpirada(sheet, i, dados[i], av.motivo); return null; }
sheet.getRange(i + 1, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(agora);
// P0-5: guarda a validacao POSITIVA por no maximo 60s (chave por token).
// A entrada NAO renova o TTL: a validacao autoritativa acima (que grava
// ULTIMA_ATIVIDADE) volta a acontecer no maximo a cada 60s.
const inicioMs = av.inicio ? av.inicio.getTime() : agoraMs;
_gravarCacheSessao(t, {
email: dados[i][COL_SESSAO_EMAIL],
idSessao: dados[i][COL_SESSAO_ID],
status: STATUS_SESSAO_ATIVA,
dispositivo: dados[i][COL_SESSAO_DISPOSITIVO],
dataInicio: inicioMs,
vencimento: inicioMs + (VALIDADE_MAXIMA_SESSAO_HORAS * 3600000)
}, agoraMs, i + 1);
return {
email: dados[i][COL_SESSAO_EMAIL],
idSessao: dados[i][COL_SESSAO_ID],
dispositivo: dados[i][COL_SESSAO_DISPOSITIVO]
};
}
}
return null;
} catch (erro) {
registrarLog('ERRO', 'SISTEMA', 'validarTokenSessao', 'ERRO', erro.message, '');
return null;
}
}
function encerrarSessao(token) {
try {
const t = String(token == null ? '' : token);
const sheet = _ssSigas().getSheetByName(ABA_SESSOES);
const dados = sheet.getDataRange().getValues();
const agora = new Date();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_SESSAO_TOKEN] === token && dados[i][COL_SESSAO_STATUS] === STATUS_SESSAO_ATIVA) {
sheet.getRange(i + 1, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ENCERRADA);
sheet.getRange(i + 1, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(agora);
registrarLog('LOGOUT', dados[i][COL_SESSAO_EMAIL], 'Encerramento de sessão', 'SUCESSO', 'Sessão encerrada: ' + dados[i][COL_SESSAO_ID], '');
// P0-5: invalidacao explicita do cache no logout - o token encerrado nao
// pode continuar autorizado pela janela de 60s do cache.
_removerCacheSessao(t);
return true;
}
}
// Token inexistente: nenhuma sessao foi encerrada e NENHUM cache positivo pode
// ser criado para ele; a entrada antiga e descartada.
_removerCacheSessao(t);
return false;
} catch (erro) {
registrarLog('ERRO', 'SISTEMA', 'encerrarSessao', 'ERRO', erro.message, '');
try { _removerCacheSessao(String(token == null ? '' : token)); } catch (e2) { }
return false;
}
}
function registrarLog(acao, usuario, acesso, status, detalhes, detalhesAlteracao) {
try {
_ssSigas().getSheetByName(ABA_LOGS)
.appendRow([new Date(), usuario, acao, acesso, detalhes, detalhesAlteracao || '', status || '']);
} catch (erro) {
Logger.log('Erro ao registrar log: ' + erro.message);
}
}
/**
 * C12 - Executa uma operacao de escrita sob LockService.
 * Evita corrida na geracao de ID (max+1) e em anexos simultaneos.
 */
function _executarComLock(fn, timeoutMs) {
  var lock;
  try {
    lock = LockService.getScriptLock();
  } catch (e) {
    return { sucesso: false, mensagem: 'LockService indisponivel. Tente novamente.' };
  }
  if (!lock.tryLock(Number(timeoutMs) || 30000)) {
    return { sucesso: false, mensagem: 'Ja existe um processo em execucao. Aguarde e tente novamente.' };
  }
  try {
    return fn();
  } finally {
    try { lock.releaseLock(); } catch (e2) { }
  }
}
// === C20 — CONTADOR DE FALHAS DE LOGIN (CACHE + BLOQUEIO TEMPORÁRIO) ===
// O contador é por e-mail (normalizado) e fica no CacheService. A chave é
// hasheada para não deixar o e-mail em claro no cache. Falha de cache não
// derruba o login: o contador é apenas best-effort (fail-open).
function _normalizarEmailLogin(email) {
return String(email == null ? '' : email).trim().toLowerCase();
}
function _chaveTentativasLogin(email) {
var norm = _normalizarEmailLogin(email);
return 'login:falhas:' + gerarHashSHA256(norm || '__vazio__').substring(0, 24);
}
function _estadoTentativasLogin(email) {
try {
var raw = CacheService.getScriptCache().get(_chaveTentativasLogin(email));
if (!raw) return { n: 0, bloqueadoAte: 0, atualizadoEm: 0 };
var obj = JSON.parse(raw);
if (!obj || typeof obj !== 'object') return { n: 0, bloqueadoAte: 0, atualizadoEm: 0 };
return {
n: Number(obj.n) || 0,
bloqueadoAte: Number(obj.bloqueadoAte) || 0,
atualizadoEm: Number(obj.atualizadoEm) || 0
};
} catch (e) {
return { n: 0, bloqueadoAte: 0, atualizadoEm: 0 };
}
}
function _gravarTentativasLogin(email, estado) {
try {
CacheService.getScriptCache().put(_chaveTentativasLogin(email), JSON.stringify(estado), LOGIN_CACHE_TTL_SEGUNDOS);
} catch (e) {
// Cache indisponível: segue sem persistir o contador.
}
return estado;
}
function _loginBloqueado(email) {
var estado = _estadoTentativasLogin(email);
var restanteMs = estado.bloqueadoAte - Date.now();
return restanteMs > 0 ? Math.ceil(restanteMs / 1000) : 0;
}
function _registrarFalhaLogin(email) {
var lock = null;
try {
lock = LockService.getScriptLock();
if (!lock.tryLock(2000)) lock = null;
} catch (e) {
lock = null;
}
try {
var agora = Date.now();
var estado = _estadoTentativasLogin(email);
// Bloqueio vencido: recomeça a contagem (o usuário ganha novas tentativas).
if (estado.bloqueadoAte && agora >= estado.bloqueadoAte) {
estado = { n: 0, bloqueadoAte: 0, atualizadoEm: 0 };
}
// Janela deslizante: se ficou tempo suficiente sem falhas, recomeça.
if (estado.atualizadoEm && (agora - estado.atualizadoEm) > (LOGIN_JANELA_SEGUNDOS * 1000)) {
estado = { n: 0, bloqueadoAte: 0, atualizadoEm: 0 };
}
estado.n += 1;
estado.atualizadoEm = agora;
if (estado.n >= LOGIN_MAX_TENTATIVAS) {
estado.bloqueadoAte = agora + (LOGIN_BLOQUEIO_SEGUNDOS * 1000);
}
return _gravarTentativasLogin(email, estado);
} finally {
if (lock) {
try { lock.releaseLock(); } catch (e) {}
}
}
}
function _limparTentativasLogin(email) {
try { CacheService.getScriptCache().remove(_chaveTentativasLogin(email)); } catch (e) {}
}
function _respostaLoginBloqueado(segundosRestantes) {
return {
sucesso: false,
bloqueado: true,
segundosRestantes: Math.max(0, Number(segundosRestantes) || 0),
mensagem: MSG_LOGIN_BLOQUEADO
};
}
function _segundosRestantesBloqueio(estado) {
if (!estado || !estado.bloqueadoAte) return 0;
var ms = estado.bloqueadoAte - Date.now();
return ms > 0 ? Math.ceil(ms / 1000) : 0;
}
function processarLogin(email, senha, dispositivo) {
var emailLog = _normalizarEmailLogin(email) || String(email || '');
try {
// ✅ C20: bloqueio temporário antes de tocar na planilha.
var bloqueadoSeg = _loginBloqueado(email);
if (bloqueadoSeg > 0) return _respostaLoginBloqueado(bloqueadoSeg);
// ✅ C04: _autenticarUsuario é o único ponto que compara o hash.
const auth = _autenticarUsuario(email, senha);
if (!auth.ok) {
if (auth.motivo === 'SENHA_INVALIDA' || auth.motivo === 'NAO_ENCONTRADO') {
var estado = _registrarFalhaLogin(email);
var restanteSeg = _segundosRestantesBloqueio(estado);
if (restanteSeg > 0) {
registrarLog('LOGIN', emailLog, dispositivo, 'BLOQUEADO', 'Limite de tentativas de login atingido (C20)', '');
return _respostaLoginBloqueado(restanteSeg);
}
}
const msg = (auth.motivo === 'SENHA_INVALIDA') ? MSG_ERRO_SENHA_INCORRETA : MSG_ERRO_USUARIO_NAO_ENCONTRADO;
registrarLog('LOGIN', emailLog, dispositivo, 'FALHA', msg, '');
return { sucesso: false, mensagem: msg };
}
_limparTentativasLogin(email);
const usuario = auth.usuario;
const sessaoAtiva = _verificarSessaoAtiva(email);
if (sessaoAtiva) {
registrarLog('LOGIN', emailLog, dispositivo, 'BLOQUEADO', MSG_ERRO_SESSAO_ATIVA, 'Sessão ativa: ' + sessaoAtiva.idSessao);
return { sucesso: false, sessaoAtiva: true, mensagem: MSG_ERRO_SESSAO_ATIVA };
}
const token = gerarTokenSessao(email);
_registrarSessao(email, token, dispositivo);
return { sucesso: true, token: token, mensagem: MSG_SUCESSO_LOGIN, trocarSenha: (String(senha == null ? '' : senha) === SENHA_PADRAO) };
} catch (erro) {
registrarLog('ERRO', emailLog, dispositivo, 'ERRO', 'Erro no login: ' + erro.message, '');
return { sucesso: false, mensagem: 'Erro interno do sistema' };
}
}
function processarLoginForcado(email, senha, dispositivo) {
var emailLog = _normalizarEmailLogin(email) || String(email || '');
try {
// ✅ C20: o login forçado também é um oráculo de senha; mesma proteção.
var bloqueadoSeg = _loginBloqueado(email);
if (bloqueadoSeg > 0) return _respostaLoginBloqueado(bloqueadoSeg);
const auth = _autenticarUsuario(email, senha);
if (!auth.ok) {
if (auth.motivo === 'SENHA_INVALIDA' || auth.motivo === 'NAO_ENCONTRADO') {
var estado = _registrarFalhaLogin(email);
var restanteSeg = _segundosRestantesBloqueio(estado);
if (restanteSeg > 0) {
registrarLog('LOGIN', emailLog, dispositivo, 'BLOQUEADO', 'Limite de tentativas de login forçado atingido (C20)', '');
return _respostaLoginBloqueado(restanteSeg);
}
}
const msg = (auth.motivo === 'SENHA_INVALIDA') ? MSG_ERRO_SENHA_INCORRETA : MSG_ERRO_USUARIO_NAO_ENCONTRADO;
registrarLog('LOGIN', emailLog, dispositivo, 'FALHA', msg, '');
return { sucesso: false, mensagem: msg };
}
_limparTentativasLogin(email);
_encerrarSessoesAnteriores(email);
const token = gerarTokenSessao(email);
_registrarSessao(email, token, dispositivo);
registrarLog('LOGIN', emailLog, dispositivo, 'SUCESSO', 'Login forçado - sessão anterior encerrada', '');
return { sucesso: true, token: token, mensagem: MSG_SUCESSO_LOGIN, trocarSenha: (String(senha == null ? '' : senha) === SENHA_PADRAO) };
} catch (erro) {
registrarLog('ERRO', emailLog, dispositivo, 'ERRO', 'Erro no login forçado: ' + erro.message, '');
return { sucesso: false, mensagem: 'Erro interno do sistema' };
}
}
function validarToken(token) {
try {
const sessao = validarTokenSessao(token);
if (sessao) return { valida: true, email: sessao.email };
return { valida: false };
} catch (erro) {
return { valida: false };
}
}
/**
 * ✅ C04 — REMOVIDA (20/10/2026): obterDadosUsuario(email).
 * Permitia enumerar e-mails de qualquer conta sem autenticação (item C17).
 * Não tinha chamador; use obterDadosUsuarioFromToken(token).
 */
function obterDadosUsuarioFromToken(token) {
try {
const sessao = validarTokenSessao(token);
if (!sessao) return { sucesso: false };
// ⚠️ C44: o token JÁ foi validado acima; usar a busca interna sem guard.
// Chamar a versão protegida aqui cria recursão
// (guard de leitura → exigirSessao → obterDadosUsuarioFromToken).
const usuario = _buscarUsuarioPorEmail(sessao.email);
if (!usuario) return { sucesso: false };
return {
nome: usuario.usuario,
email: usuario.email,
permissao: usuario.permissao,
foto: usuario.foto || '',
sucesso: true
};
} catch (e) {
return { sucesso: false };
}
}
function alterarSenhaUsuario(email, senhaAtual, novaSenha, token) {
var emailLog = _normalizarEmailLogin(email) || String(email || '');
try {
// ✅ C02: pré-login continua válido pela senha atual; se houver token, ele precisa ser da mesma conta.
if (token) {
const sessao = exigirSessao(token, PERMISSAO_CONVIDADO);
if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
if (sessao.email !== _normalizarEmailLogin(email)) {
return { sucesso: false, mensagem: 'A sessão não corresponde ao e-mail informado.' };
}
}
// ✅ C20: a troca de senha também compara a senha atual; usa o mesmo bloqueio.
var bloqueadoSeg = _loginBloqueado(email);
if (bloqueadoSeg > 0) return _respostaLoginBloqueado(bloqueadoSeg);
const auth = _autenticarUsuario(email, senhaAtual);
if (!auth.ok) {
if (auth.motivo === 'SENHA_INVALIDA' || auth.motivo === 'NAO_ENCONTRADO') {
var estado = _registrarFalhaLogin(email);
var restanteSeg = _segundosRestantesBloqueio(estado);
if (restanteSeg > 0) {
registrarLog('ALTERACAO_SENHA', emailLog, 'SISTEMA', 'BLOQUEADO', 'Limite de tentativas de senha atual atingido (C20)', '');
return _respostaLoginBloqueado(restanteSeg);
}
}
const msg = (auth.motivo === 'SENHA_INVALIDA') ? 'Senha atual incorreta.' : 'Usuário não encontrado.';
registrarLog('ALTERACAO_SENHA', emailLog, 'SISTEMA', 'FALHA', msg, '');
return { sucesso: false, mensagem: msg };
}
_limparTentativasLogin(email);
if (!novaSenha || novaSenha.length < 6) {
return { sucesso: false, mensagem: 'A nova senha deve ter pelo menos 6 caracteres.' };
}
const sheet = _ssSigas().getSheetByName(ABA_LOGIN);
const dados = sheet.getDataRange().getValues();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_LOGIN_EMAIL] === email) {
const hashNovaSenha = _gerarHashComSal(novaSenha);
sheet.getRange(i + 1, COL_LOGIN_SENHA + 1).setValue(hashNovaSenha);
registrarLog('ALTERACAO_SENHA', emailLog, 'SISTEMA', 'SUCESSO', 'Senha alterada com sucesso', '');
return { sucesso: true, mensagem: 'Senha alterada com sucesso!' };
}
}
return { sucesso: false, mensagem: 'Erro ao localizar usuário na planilha.' };
} catch (erro) {
registrarLog('ERRO', emailLog, 'alterarSenhaUsuario', 'ERRO', erro.message, '');
return { sucesso: false, mensagem: 'Erro interno ao alterar senha.' };
}
}
function obterEmailSessao(token) {
try {
if (!token) return 'SESSAO_DESCONHECIDA';
const r = obterDadosUsuarioFromToken(token);
if (!r) return 'SESSAO_DESCONHECIDA';
const email = r.email || r.usuario || r.EMAIL || r.USUARIO || null;
if (email) return String(email).toLowerCase();
return 'SESSAO_DESCONHECIDA';
} catch (e) {
Logger.log('obterEmailSessao: ' + e.message);
return 'SESSAO_DESCONHECIDA';
}
}
/**
 * ✅ C02 — PESO DA PERMISSÃO (hierarquia ADMIN > COLAB > CONVIDADO).
 * Qualquer valor desconhecido vale 0 e é negado.
 */
function _permissaoPeso(permissao) {
  const p = String(permissao || '').trim().toUpperCase();
  if (p === PERMISSAO_ADMIN) return 3;
  if (p === PERMISSAO_COLAB) return 2;
  if (p === PERMISSAO_CONVIDADO) return 1;
  return 0;
}
/**
 * ✅ C02 — Verifica se a permissão atende ao nível mínimo.
 * Sem nível explícito, exige apenas sessão autenticada (CONVIDADO+).
 */
function _permissaoSuficiente(permissao, nivelMinimo) {
  const alvo = String(nivelMinimo || PERMISSAO_CONVIDADO).trim().toUpperCase();
  const peso = _permissaoPeso(permissao);
  return peso > 0 && peso >= _permissaoPeso(alvo);
}
/**
 * ✅ C02 — GUARD SERVER-SIDE PARA ESCRITAS.
 * Valida token + usuário + permissão ANTES de qualquer setValue/appendRow/deleteRow.
 * Retorna { ok, email, permissao, nome, mensagem }; nunca grava.
 *
 * Uso nas escritas:
 *   const sessao = exigirSessao(token, PERMISSAO_COLAB);
 *   if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
 *   const ator = sessao.email;
 *
 * ⚠️ obterEmailSessao() continua existindo para logs/legado, mas NÃO autoriza.
 */
function exigirSessao(token, nivelMinimo) {
  try {
    if (!token) return { ok: false, mensagem: MSG_SESSAO_INVALIDA };
    const dados = obterDadosUsuarioFromToken(token);
    if (!dados || !dados.sucesso) return { ok: false, mensagem: MSG_SESSAO_INVALIDA };
    const permissao = String(dados.permissao || '').trim().toUpperCase();
    if (!_permissaoSuficiente(permissao, nivelMinimo)) {
      return { ok: false, mensagem: MSG_SEM_PERMISSAO };
    }
    return {
      ok: true,
      email: String(dados.email || '').toLowerCase(),
      permissao: permissao,
      nome: dados.nome || ''
    };
  } catch (e) {
    return { ok: false, mensagem: MSG_SESSAO_INVALIDA };
  }
}
// ############################################################
// ############ BLOCO: AUTORIZAÇÃO SERVER-SIDE (C03/C04) - INÍCIO #
// ############################################################
/**
 * ✅ C03/C04 — E-mail do usuário ativo.
 * O Apps Script só expõe o e-mail do usuário ativo ao proprietário do script
 * (no editor e no web app acessado por ele). Para qualquer outro visitante
 * o e-mail vem vazio — é isso que fecha o acesso anônimo às manutenções.
 */
function _emailDoUsuarioAtivo() {
  try {
    var u = Session.getActiveUser();
    if (!u) return '';
    var em = String(u.getEmail() || '').trim().toLowerCase();
    if (em) return em;
  } catch (e) { }
  try {
    var e2 = Session.getEffectiveUser();
    if (!e2) return '';
    return String(e2.getEmail() || '').trim().toLowerCase();
  } catch (e2) { }
  return '';
}
/**
 * ✅ C03/C04 — O e-mail informado é ADMIN na aba LOGIN?
 */
function _ehAdminNoLogin(email) {
  try {
    var em = String(email || '').trim().toLowerCase();
    if (!em) return false;
    var sh = _ssSigas().getSheetByName(ABA_LOGIN);
    if (!sh) return false;
    var d = sh.getDataRange().getValues();
    for (var i = 1; i < d.length; i++) {
      var emLinha = String(d[i][COL_LOGIN_EMAIL] || '').trim().toLowerCase();
      var pe = String(d[i][COL_LOGIN_PERMISSAO] || '').trim().toUpperCase();
      if (emLinha === em && pe === PERMISSAO_ADMIN) return true;
    }
    return false;
  } catch (e) { return false; }
}
/**
 * ✅ C03/C04 — A execução está vindo do editor, pelo proprietário do script?
 * Caminhos aceitos:
 *   1) e-mail ativo == SIGAS_OWNER_EMAIL (Script Properties);
 *   2) e-mail ativo é ADMIN do LOGIN (auto-configura a propriedade na 1ª vez).
 * Visitante anônimo, ou usuário sem e-mail exposto => NEGADO.
 */
function _editorDoProprietario() {
  try {
    var em = _emailDoUsuarioAtivo();
    if (!em) return { ok: false, email: '' };
    var props = PropertiesService.getScriptProperties();
    var dono = String(props.getProperty(PROP_EMAIL_PROPRIETARIO) || '').trim().toLowerCase();
    if (dono) return { ok: (em === dono), email: em };
    if (_ehAdminNoLogin(em)) {
      try { props.setProperty(PROP_EMAIL_PROPRIETARIO, em); } catch (e2) { }
      return { ok: true, email: em };
    }
    return { ok: false, email: em };
  } catch (e) { return { ok: false, email: '' }; }
}
/**
 * ✅ P0 - Contexto autorizado para helpers de teste/diagnóstico que criam
 * sessão ou leem dados sem token. No editor vale o proprietário; no Web App,
 * somente um ADMIN do LOGIN. Visitante anônimo/CONVIDADO/COLAB => NEGADO.
 * O nome com "_" é privado no Apps Script.
 */
function _podeRodarTestes() {
  var ed = _editorDoProprietario();
  if (ed && ed.ok) return { ok: true, via: 'PROPRIETARIO', email: ed.email };
  var em = _emailDoUsuarioAtivo();
  if (em && _ehAdminNoLogin(em)) return { ok: true, via: 'ADMIN', email: em };
  return { ok: false, email: em || '' };
}
/**
 * ✅ C03 — Grava o e-mail do proprietário (rodar 1x no editor do Apps Script).
 * Necessário apenas se o proprietário NÃO for ADMIN na aba LOGIN.
 * P0: nome privado; não pode ser chamado pelo google.script.run.
 */
function _configurarEmailProprietario() {
  var em = _emailDoUsuarioAtivo();
  if (!em) return '❌ Não foi possível identificar o usuário ativo. Rode esta função no EDITOR do Apps Script (não pelo Web App).';
  try {
    PropertiesService.getScriptProperties().setProperty(PROP_EMAIL_PROPRIETARIO, em);
    return '✅ Proprietário configurado: ' + em;
  } catch (e) {
    return '❌ Erro ao gravar Script Properties: ' + e.message;
  }
}
/**
 * ✅ C03/C04 — Autorização por nível, com dois caminhos legítimos:
 *   1) token de sessão com permissão >= nivel;
 *   2) execução no editor do Apps Script pelo proprietário (sem token).
 * Qualquer outro chamador é NEGADO (fail-closed).
 */
function exigirNivel(token, nivel) {
  var s = exigirSessao(token, nivel);
  if (s.ok) return { ok: true, via: 'TOKEN', email: s.email, permissao: s.permissao, nome: s.nome };
  var ed = _editorDoProprietario();
  if (ed.ok) return { ok: true, via: 'EDITOR', email: ed.email, permissao: PERMISSAO_ADMIN, nome: ed.email };
  var alvo = String(nivel || '').trim().toUpperCase();
  return { ok: false, mensagem: (alvo === PERMISSAO_ADMIN) ? MSG_SEM_PERMISSAO_MANUTENCAO : MSG_LEITURA_NEGADA };
}
/**
 * ✅ C04 — Autorização de LEITURA. Sem sessão válida => o chamador NÃO recebe dados.
 */
function exigirLeitura(token) {
  return exigirNivel(token, NIVEL_MINIMO_LEITURA);
}
/**
 * ✅ C03 — Autorização de MANUTENÇÃO (escrita destrutiva). Exige ADMIN.
 */
function exigirAdminManutencao(token) {
  return exigirNivel(token, NIVEL_MINIMO_MANUTENCAO);
}
/**
 * ✅ C21 (23/10/2026) — Validação de sessão para as rotas internas do doGet.
 * Somente LEITURA de SESSOES: não faz ping de ULTIMA_ATIVIDADE (não amplifica o
 * C26) e não marca expiradas (a auto-cura fica com validarTokenSessao).
 * Fail-closed: token vazio, inexistente, com status ≠ ATIVA ou expirado => false.
 * É o guard que impede que ?page=menu/usuarios/licitados/fornecedores sirva a
 * tela interna a qualquer visitante do Web App (access: ANYONE).
 *
 * P0-5 (11/11/2026): este gate NAO usa o cache de sessao de proposito. A rota
 * interna e fail-closed e deve ler a SESSOES de verdade; dar a ela um bypass
 * pelo cache criaria uma janela de autorizacao desnecessaria na fronteira do
 * Web App (access: ANYONE).
 */
function _tokenRotaValido(token) {
  try {
    var t = String(token == null ? '' : token);
    if (!t) return false;
    var sh = _ssSigas().getSheetByName(ABA_SESSOES);
    if (!sh) return false;
    var d = sh.getDataRange().getValues();
    var agora = new Date();
    for (var i = 1; i < d.length; i++) {
      if (String(d[i][COL_SESSAO_TOKEN] || '') !== t) continue;
      if (String(d[i][COL_SESSAO_STATUS] || '').trim().toUpperCase() !== STATUS_SESSAO_ATIVA) return false;
      var av = avaliarSessaoLinha(d[i], agora);
      return av.expirada === false;
    }
    return false;
  } catch (e) {
    return false;
  }
}
/**
 * ✅ C03 — A chamada veio de um trigger realmente instalado (e não de um cliente)?
 * O evento do trigger carrega triggerUid; conferimos contra os triggers reais.
 */
function _ehInvocacaoDeTrigger(e) {
  if (!e || !e.triggerUid) return false;
  try {
    var ts = ScriptApp.getProjectTriggers();
    for (var i = 0; i < ts.length; i++) {
      if (String(ts[i].getUniqueId()) === String(e.triggerUid)) return true;
    }
  } catch (err) { }
  return false;
}
/**
 * ✅ Helper de teste — devolve o token da primeira sessão ATIVA (ou '').
 * Usado pelos testes de editor (testeAvatarCompleto / testeFotoDataUrl) que
 * precisam de uma sessão real sem depender de digitação de credencial.
 */
function _primeiroTokenAtivo() {
  try {
    var sh = _ssSigas().getSheetByName(ABA_SESSOES);
    if (!sh) return '';
    var d = sh.getDataRange().getValues();
    for (var i = 1; i < d.length; i++) {
      if (String(d[i][COL_SESSAO_STATUS] || '').trim().toUpperCase() === STATUS_SESSAO_ATIVA) {
        var t = String(d[i][COL_SESSAO_TOKEN] || '');
        if (!t) continue;
        // P0/R14: status ATIVA não basta; valida expiração, usuário e permissão.
        // Token expirado é marcado e ignorado (antes causava falso negativo).
        var g = exigirSessao(t, PERMISSAO_COLAB);
        if (g && g.ok) return t;
      }
    }
    return '';
  } catch (e) { return ''; }
}
// ############################################################
// ############ BLOCO: AUTORIZAÇÃO SERVER-SIDE (C03/C04) - FINAL #
// ############################################################
function limparSessoesMortas(e) {
try {
// ✅ C03 — a faxina só roda pelo trigger realmente instalado ou por ADMIN
// (sessão ADMIN ou execução no editor pelo proprietário).
if (!_ehInvocacaoDeTrigger(e)) {
var token = (e && typeof e === 'object' && !e.triggerUid) ? (e.token || null) : null;
var gMan = exigirAdminManutencao(token);
if (!gMan.ok) return '❌ ' + gMan.mensagem;
}
const sheet = _ssSigas().getSheetByName(ABA_SESSOES);
if (!sheet) return '❌ Aba SESSOES não encontrada.';
const dados = sheet.getDataRange().getValues();
const agora = new Date();
const corte = RETENCAO_SESSOES_MORTAS_DIAS * 24 * 3600000;
const paraExcluir = [];
let marcadas = 0;
for (let i = 1; i < dados.length; i++) {
const st = String(dados[i][COL_SESSAO_STATUS] || '').trim().toUpperCase();
if (st === STATUS_SESSAO_ATIVA) {
  // C13: sessao ATIVA vencida nao pode ficar para sempre. Marca EXPIRADA
  // agora; o expurgo por idade ocorre nas proximas execucoes.
  const av = avaliarSessaoLinha(dados[i], agora);
  if (!av.expirada) continue;
  _marcarSessaoExpirada(sheet, i, dados[i], av.motivo);
  marcadas++;
  continue;
}
const ref = _sessaoParseData(dados[i][COL_SESSAO_ULTIMA_ATIVIDADE]) || _sessaoParseData(dados[i][COL_SESSAO_DATA_INICIO]);
if (!ref || (agora - ref) > corte) paraExcluir.push(i + 1);
}
for (let k = paraExcluir.length - 1; k >= 0; k--) sheet.deleteRow(paraExcluir[k]);
if (paraExcluir.length) registrarLog('MANUTENCAO_SESSOES', 'SISTEMA', 'limparSessoesMortas', 'SUCESSO', 'Linhas mortas removidas: ' + paraExcluir.length, '');
if (marcadas) registrarLog('MANUTENCAO_SESSOES', 'SISTEMA', 'limparSessoesMortas', 'SUCESSO', 'Sessoes ATIVAS vencidas marcadas como EXPIRADA: ' + marcadas, '');
Logger.log('limparSessoesMortas: ' + paraExcluir.length + ' linha(s) removida(s); ' + marcadas + ' marcada(s) como EXPIRADA.');
return '✅ Faxina concluída: ' + paraExcluir.length + ' sessão(ões) morta(s) removida(s).';
} catch (e) {
Logger.log('limparSessoesMortas: ' + e.message);
return '❌ Erro: ' + e.message;
}
}
function instalarTriggerLimpezaSessoes(token) {
try {
var g = exigirAdminManutencao(token || null);
if (!g.ok) return '❌ ' + g.mensagem;
const existentes = ScriptApp.getProjectTriggers();
for (let i = 0; i < existentes.length; i++) {
if (existentes[i].getHandlerFunction() === 'limparSessoesMortas') ScriptApp.deleteTrigger(existentes[i]);
}
ScriptApp.newTrigger('limparSessoesMortas').timeBased().everyDays(1).atHour(LIMPEZA_SESSOES_HORA).create();
registrarLog('MANUTENCAO_SESSOES', 'SISTEMA', 'instalarTriggerLimpezaSessoes', 'SUCESSO', 'Trigger diário instalado (janela 05h-06h).', '');
return '✅ Trigger diário de limpeza instalado (05h).';
} catch (e) {
return '❌ Erro ao instalar trigger: ' + e.message;
}
}
function desinstalarTriggerLimpezaSessoes(token) {
try {
var g = exigirAdminManutencao(token || null);
if (!g.ok) return '❌ ' + g.mensagem;
const existentes = ScriptApp.getProjectTriggers();
let n = 0;
for (let i = 0; i < existentes.length; i++) {
if (existentes[i].getHandlerFunction() === 'limparSessoesMortas') { ScriptApp.deleteTrigger(existentes[i]); n++; }
}
return '✅ Trigger(s) removido(s): ' + n;
} catch (e) {
return '❌ Erro: ' + e.message;
}
}
// ############################################################
// ############ BLOCO: HELPERS DRIVE + FOTO (GLOBAL) - INÍCIO ##
// ############################################################
/**
* ✅ v1.7/C18 — coluna FOTO guarda SOMENTE o ID do arquivo no Drive.
*   ✅ C18 (23/10/2026): a rota proxy ?page=foto&id= foi descontinuada;
*      _fotoUrlServivel devolve agora o ID puro e a EXIBIÇÃO é via Data URL
*      (obterMinhaFotoDataUrl / obterFotoDataUrlPorId / obterFotosDataUrls).
*/
function _extrairIdDriveDeUrl(v) {
if (!v || typeof v !== 'string') return null;
var s = v.trim();
if (/^[a-zA-Z0-9_-]{10,}$/.test(s) && s.indexOf('http') === -1 && s.indexOf('/') === -1) return s; // ID puro
var m;
m = s.match(/thumbnail\?id=([a-zA-Z0-9_-]+)/); if (m) return m[1];
m = s.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/); if (m) return m[1];
m = s.match(/[?&]id=([a-zA-Z0-9_-]+)/); if (m) return m[1];
m = s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/); if (m) return m[1];
m = s.match(/page=foto&id=([a-zA-Z0-9_-]+)/); if (m) return m[1];
return null;
}
function _fotoUrlServivel(v) {
// ✅ C18: sem proxy — devolve o ID puro do Drive (exibição via Data URL).
return _extrairIdDriveDeUrl(v) || '';
}
function _deletarFotoAntigaDoDrive(urlOuId) {
try {
var id = _extrairIdDriveDeUrl(urlOuId);
if (!id) return false;
var file = DriveApp.getFileById(id);
if (file) { file.setTrashed(true); return true; }
} catch (e) {
Logger.log('_deletarFotoAntigaDoDrive: ' + e.message);
}
return false;
}
function _uploadFotoParaDrive(email, base64, mime, nomeOriginal) {
if (!base64 || !mime) return null;
// ⚡ P1-3 — validação SERVER-SIDE de MIME e tamanho (o cliente já valida, mas
// google.script.run é chamada pública: nunca confiar apenas no navegador).
var mimeNorm = String(mime).toLowerCase().split(';')[0].trim();
if (mimeNorm === 'image/jpg') mimeNorm = 'image/jpeg';
var MIME_OK = { 'image/jpeg': true, 'image/png': true, 'image/gif': true, 'image/webp': true };
if (!MIME_OK[mimeNorm]) return null;
var bytes;
try { bytes = Utilities.base64Decode(base64); } catch (e) { return null; }
if (!bytes || !bytes.length || bytes.length > 2 * 1024 * 1024) return null;
var sniff = _fotoSniffMime(bytes);
if (!MIME_OK[sniff]) return null;
if (sniff !== mimeNorm) mimeNorm = sniff; // ✅ magic bytes são a autoridade
var ext = 'jpg';
if (mimeNorm.indexOf('png') >= 0) ext = 'png';
else if (mimeNorm.indexOf('gif') >= 0) ext = 'gif';
else if (mimeNorm.indexOf('webp') >= 0) ext = 'webp';
var folder = DriveApp.getFolderById(ID_PASTA_FOTOS_DRIVE);
var emailSeguro = String(email || 'sem-email').replace(/[^a-zA-Z0-9._-]/g, '_');
var nomeArquivo = 'USER_' + emailSeguro + '_' + new Date().getTime() + '.' + ext;
var blob = Utilities.newBlob(bytes, mimeNorm, nomeArquivo);
var file = folder.createFile(blob);
return file.getId(); // ✅ v1.7: salva só o ID; a URL servível é montada na leitura
}
/**
* ✅ v1.7 — MIGRAÇÃO (rodar 1x no editor): normaliza a coluna FOTO para ID puro
* (aceita lh3/thumbnail/uc/file/URL-proxy/ID). Não mexe em compartilhamento
* (o proxy não depende dele).
*/
function repararFotosUrl(token) {
try {
var g = exigirAdminManutencao(token || null);
if (!g.ok) return '❌ ' + g.mensagem;
var sh = _ssSigas().getSheetByName(ABA_LOGIN);
if (!sh) return '❌ Aba LOGIN não encontrada.';
var d = sh.getDataRange().getValues();
var fix = 0, err = 0, vazias = 0;
for (var i = 1; i < d.length; i++) {
var v = String(d[i][COL_LOGIN_FOTO] || '').trim();
if (!v) { vazias++; continue; }
var id = _extrairIdDriveDeUrl(v);
if (!id) { err++; Logger.log('repararFotosUrl: linha ' + (i + 1) + ' sem ID extraível: ' + v); continue; }
if (id !== v) { sh.getRange(i + 1, COL_LOGIN_FOTO + 1).setValue(id); fix++; }
}
registrarLog('MANUTENCAO_FOTOS', 'SISTEMA', 'repararFotosUrl', 'SUCESSO', 'Células normalizadas p/ ID: ' + fix + ' | erros: ' + err + ' | vazias: ' + vazias, '');
return '✅ Normalização concluída — células reescritas: ' + fix + ' | erros: ' + err + ' | sem foto: ' + vazias + '.';
} catch (e) {
return '❌ Erro: ' + e.message;
}
}
// ############################################################
// ############ BLOCO: HELPERS DRIVE + FOTO (GLOBAL) - FINAL ##
// ############################################################

/**
* ✅ TESTE AUTOMÁTICO — pega a primeira sessão ATIVA e testa obterDadosUsuarioFromToken
* Rodar no editor: Executar → testeAvatarCompleto → ver "Registro de execução"
*/
function testeAvatarCompleto() {
  // P0/R14: helper de teste não pode ler sessão/dados de visitante do Web App.
  var gTeste = _podeRodarTestes();
  if (!gTeste || !gTeste.ok) return '⛔ Teste restrito ao proprietário/ADMIN.';
  try {
    const tokenAtivo = _primeiroTokenAtivo();
    const emailAtivo = '';

    if (!tokenAtivo) {
      Logger.log('❌ Nenhuma sessão ATIVA encontrada na aba SESSOES');
      return '❌ Nenhuma sessão ativa';
    }

    Logger.log('✅ Sessão ativa encontrada');
    Logger.log('Token: ' + tokenAtivo.substring(0, 20) + '...');
    
    // Testa obterDadosUsuarioFromToken
    const resultado = obterDadosUsuarioFromToken(tokenAtivo);
    Logger.log('DADOS COMPLETOS: ' + JSON.stringify(resultado, null, 2));
    
    // Testa especificamente o campo foto
    if (resultado.foto) {
      Logger.log('✅ CAMPO FOTO PRESENTE: ' + resultado.foto);
      if (/^[a-zA-Z0-9_-]{10,}$/.test(resultado.foto)) {
        Logger.log('✅ ID do Drive (C18: proxy removido; exibição via Data URL)');
      } else {
        Logger.log('⚠️ valor da foto fora do padrão ID do Drive (rodar repararFotosUrl)');
      }
    } else {
      Logger.log('❌ CAMPO FOTO VAZIO OU AUSENTE');
    }
    
    return JSON.stringify(resultado, null, 2);
  } catch (e) {
    Logger.log('ERRO: ' + e.message);
    return 'Erro: ' + e.message;
  }
}


// ############################################################
// ############ BLOCO: FOTO DATA-URL (GLOBAL) - INÍCIO ########
// ############################################################
/**
* ✅ v1.9 — DATA URL com MIME detectado por MAGIC BYTES.
*   v1.8 quebrava porque blob.getContentType() do getThumbnail() vem
*   'application/octet-stream'/vazio → data URL não renderizável.
*   Estratégia: usa o blob ORIGINAL (mime garantido no upload); se o
*   data URL exceder o guarda, tenta getThumbnail() com mime sniffado.
*/
function _fotoSniffMime(bytes) {
if (!bytes || bytes.length < 12) return 'image/jpeg';
// ⚠️ v1.14: byte[] do Apps Script é COM SINAL (-128..127) —0x89 chega como -119 e o
// sniff de PNG caía no fallback jpeg (avatar PNG virava data:image/jpeg). Normaliza
// p/ 0..255 (& 0xFF) antes de comparar os magic bytes (mesma regra de gerarHashSHA256).
var b = [bytes[0] & 0xFF, bytes[1] & 0xFF, bytes[2] & 0xFF, bytes[3] & 0xFF,
bytes[8] & 0xFF, bytes[9] & 0xFF, bytes[10] & 0xFF, bytes[11] & 0xFF];
if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'image/png';
if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[4] === 0x57 && b[5] === 0x45 && b[6] === 0x42 && b[7] === 0x50) return 'image/webp';
return 'image/jpeg';
}
function _fotoBlobParaDataUrl(blob) {
if (!blob) return '';
var bytes = blob.getBytes();
var mime = _fotoSniffMime(bytes); // ✅ nunca confia em getContentType()
return 'data:' + mime + ';base64,' + Utilities.base64Encode(bytes);
}
function _fotoBlobDoDrive(id, preferThumbnail, forcarOriginal) {
try {
var file = DriveApp.getFileById(id);
// ⚡ P1-3 — miniatura PRIMEIRO: antes o blob original era baixado e convertido
// em Base64 para só então (se > 400 KB) tentar getThumbnail(). Com listas de
// usuários isso baixava a foto inteira de todos. Agora a miniatura é a 1ª
// opção (≤ 200 KB de data URL) e o original só é lido se não houver miniatura.
// `forcarOriginal` preserva a qualidade do preview do modal (obterFotoDataUrlPorId).
if (preferThumbnail && !forcarOriginal) {
var th = null;
try { th = file.getThumbnail(); } catch (e) { th = null; }
if (th) {
var duT = _fotoBlobParaDataUrl(th);
if (duT.length > 0 && duT.length <= 200000) return th;
}
}
var blob = file.getBlob(); // original: mime garantido pelo upload
if (!preferThumbnail || forcarOriginal) return blob;
var du = _fotoBlobParaDataUrl(blob);
if (du.length > 400000) {
var th2 = null;
try { th2 = file.getThumbnail(); } catch (e) { th2 = null; }
if (th2) {
var du2 = _fotoBlobParaDataUrl(th2); // mime sniffado nos magic bytes
if (du2.length <= 400000) return th2;
}
}
return blob;
} catch (e) {
Logger.log('_fotoBlobDoDrive: ' + e.message);
return null;
}
}
/** ✅ Avatar do usuário logado (data URL). */
function obterMinhaFotoDataUrl(token) {
try {
var sessao = validarTokenSessao(token);
if (!sessao) return { sucesso: false, foto: '' };
// ⚠️ C44: token já validado; busca interna sem guard para não reentrar em exigirSessao().
var usuario = _buscarUsuarioPorEmail(sessao.email);
if (!usuario) return { sucesso: false, foto: '' };
var id = _extrairIdDriveDeUrl(usuario.foto);
if (!id) return { sucesso: true, foto: '' };
var blob = _fotoBlobDoDrive(id, true);
if (!blob) return { sucesso: true, foto: '' };
var du = _fotoBlobParaDataUrl(blob);
if (du.length > 400000) return { sucesso: true, foto: '' };
return { sucesso: true, foto: du };
} catch (e) {
return { sucesso: false, foto: '' };
}
}
/** ✅ Preview do modal de edição (data URL por id de usuário). */
function obterFotoDataUrlPorId(idUsuario, token) {
try {
if (!validarTokenSessao(token)) return { sucesso: false, foto: '' };
var u = buscarUsuarioPorId(idUsuario, token);
if (!u) return { sucesso: false, foto: '' };
var id = _extrairIdDriveDeUrl(u.foto);
if (!id) return { sucesso: true, foto: '' };
var blob = _fotoBlobDoDrive(id, true, true); // preview do modal: qualidade original
if (!blob) return { sucesso: true, foto: '' };
var du = _fotoBlobParaDataUrl(blob);
if (du.length > 400000) return { sucesso: true, foto: '' };
return { sucesso: true, foto: du };
} catch (e) {
return { sucesso: false, foto: '' };
}
}
/** ✅ Mapa {idUsuario: dataUrl} p/ miniaturas da lista (thumbnails). */
function obterFotosDataUrls(token) {
try {
if (!validarTokenSessao(token)) return { sucesso: false, fotos: {} };
var usuarios = listarUsuarios(token);
var out = {};
for (var i = 0; i < usuarios.length; i++) {
var id = _extrairIdDriveDeUrl(usuarios[i].foto);
if (!id) continue;
var blob = _fotoBlobDoDrive(id, true);
if (!blob) continue;
var du = _fotoBlobParaDataUrl(blob);
if (du.length > 400000) continue;
out[usuarios[i].id] = du;
}
return { sucesso: true, fotos: out };
} catch (e) {
return { sucesso: false, fotos: {} };
}
}
/**
* ✅ TESTE (editor): mostra o CABEÇALHO do data URL do primeiro usuário com foto.
* Esperado agora: "data:image/png;base64," ou "data:image/jpeg;base64,".
* (Na v1.8 quebrada apareceria "data:application/octet-stream;base64,")
*/
function testeFotoDataUrl() {
// P0/R14: helper de teste não pode ler sessão/dados de visitante do Web App.
var gTeste = _podeRodarTestes();
if (!gTeste || !gTeste.ok) return '⛔ Teste restrito ao proprietário/ADMIN.';
try {
var tokenAtivo = _primeiroTokenAtivo();
if (!tokenAtivo) return 'Nenhuma sessão ATIVA — faça login no sistema e repita.';
var usuarios = listarUsuarios(tokenAtivo);
for (var i = 0; i < usuarios.length; i++) {
var id = _extrairIdDriveDeUrl(usuarios[i].foto);
if (!id) continue;
var blob = _fotoBlobDoDrive(id, true);
var du = _fotoBlobParaDataUrl(blob);
Logger.log('Usuário #' + usuarios[i].id + ' → cabeçalho: ' + du.substring(0, 40) + ' | tamanho: ' + du.length);
return du.substring(0, 40) + ' | tamanho: ' + du.length;
}
return 'Nenhum usuário com foto.';
} catch (e) {
return 'Erro: ' + e.message;
}
}
// ############################################################
// ############ BLOCO: FOTO DATA-URL (GLOBAL) - FINAL #########
// ############################################################

//===UTEIS.GS - FINAL =======================================================================================//






