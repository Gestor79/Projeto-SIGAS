//===UTEIS.GS - INICIO =======================================================================================//
/**
* FUNÇÕES UTILITÁRIAS GLOBAIS - SIGAS
* v1.7 - Foto do usuário via PROXY do web app: coluna FOTO guarda só o ID do Drive;
*        a URL servível (?page=foto&id=...) é montada na leitura (_fotoUrlServivel).
*        Inclui BLOCO: HELPERS DRIVE + FOTO (GLOBAL) ao final.
*/
function buscarUsuario(email) {
try {
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
const dados = sheet.getDataRange().getValues();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_LOGIN_EMAIL] === email) {
return {
id: dados[i][COL_LOGIN_ID],
usuario: dados[i][COL_LOGIN_USUARIO],
email: dados[i][COL_LOGIN_EMAIL],
senha: dados[i][COL_LOGIN_SENHA],
permissao: dados[i][COL_LOGIN_PERMISSAO],
foto: _fotoUrlServivel(dados[i][COL_LOGIN_FOTO]) // ✅ v1.7: URL servível
};
}
}
return null;
} catch (erro) {
registrarLog('ERRO', 'SISTEMA', 'buscarUsuario', 'ERRO', erro.message, '');
throw new Error('Erro ao buscar usuário');
}
}
function gerarHashSHA256(texto) {
const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, texto);
return digest.map(function(byte) {
return ('0' + (byte & 0xFF).toString(16)).slice(-2);
}).join('');
}
function validarSenha(senhaInformada, senhaArmazenada) {
return gerarHashSHA256(senhaInformada) === senhaArmazenada;
}
function gerarTokenSessao(email) {
const timestamp = new Date().getTime();
const random = Math.random().toString(36).substring(2, 15);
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
} catch (e) { Logger.log('_marcarSessaoExpirada: ' + e.message); }
}
function registrarSessao(email, token, dispositivo) {
try {
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
const agora = new Date();
encerrarSessoesAnteriores(email);
const idSessao = 'SES-' + agora.getTime() + '-' + Math.floor(Math.random() * 1000);
sheet.appendRow([idSessao, email, token, agora, agora, STATUS_SESSAO_ATIVA, dispositivo]);
registrarLog('LOGIN', email, 'Início de sessão', 'SUCESSO', 'Sessão iniciada: ' + idSessao, '');
return idSessao;
} catch (erro) {
registrarLog('ERRO', email, 'registrarSessao', 'ERRO', erro.message, '');
throw new Error('Erro ao registrar sessão');
}
}
function encerrarSessoesAnteriores(email) {
try {
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
const dados = sheet.getDataRange().getValues();
const agora = new Date();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_SESSAO_EMAIL] === email && dados[i][COL_SESSAO_STATUS] === STATUS_SESSAO_ATIVA) {
sheet.getRange(i + 1, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ENCERRADA);
sheet.getRange(i + 1, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(agora);
}
}
} catch (erro) {
registrarLog('ERRO', email, 'encerrarSessoesAnteriores', 'ERRO', erro.message, '');
}
}
function verificarSessaoAtiva(email) {
try {
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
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
registrarLog('ERRO', email, 'verificarSessaoAtiva', 'ERRO', erro.message, '');
return null;
}
}
function validarTokenSessao(token) {
try {
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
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
} catch (erro) {
registrarLog('ERRO', 'SISTEMA', 'validarTokenSessao', 'ERRO', erro.message, '');
return null;
}
}
function renovarSessao(token) {
const s = validarTokenSessao(token);
return { sucesso: !!s };
}
function encerrarSessao(token) {
try {
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
const dados = sheet.getDataRange().getValues();
const agora = new Date();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_SESSAO_TOKEN] === token && dados[i][COL_SESSAO_STATUS] === STATUS_SESSAO_ATIVA) {
sheet.getRange(i + 1, COL_SESSAO_STATUS + 1).setValue(STATUS_SESSAO_ENCERRADA);
sheet.getRange(i + 1, COL_SESSAO_ULTIMA_ATIVIDADE + 1).setValue(agora);
registrarLog('LOGOUT', dados[i][COL_SESSAO_EMAIL], 'Encerramento de sessão', 'SUCESSO', 'Sessão encerrada: ' + dados[i][COL_SESSAO_ID], '');
return true;
}
}
return false;
} catch (erro) {
registrarLog('ERRO', 'SISTEMA', 'encerrarSessao', 'ERRO', erro.message, '');
return false;
}
}
function registrarLog(acao, usuario, acesso, status, detalhes, detalhesAlteracao) {
try {
SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGS)
.appendRow([new Date(), usuario, acao, acesso, detalhes, detalhesAlteracao || '', status || '']);
} catch (erro) {
Logger.log('Erro ao registrar log: ' + erro.message);
}
}
function processarLogin(email, senha, dispositivo) {
try {
const usuario = buscarUsuario(email);
if (!usuario) {
registrarLog('LOGIN', email, dispositivo, 'FALHA', MSG_ERRO_USUARIO_NAO_ENCONTRADO, '');
return { sucesso: false, mensagem: MSG_ERRO_USUARIO_NAO_ENCONTRADO };
}
if (!validarSenha(senha, usuario.senha)) {
registrarLog('LOGIN', email, dispositivo, 'FALHA', MSG_ERRO_SENHA_INCORRETA, '');
return { sucesso: false, mensagem: MSG_ERRO_SENHA_INCORRETA };
}
const sessaoAtiva = verificarSessaoAtiva(email);
if (sessaoAtiva) {
registrarLog('LOGIN', email, dispositivo, 'BLOQUEADO', MSG_ERRO_SESSAO_ATIVA, 'Sessão ativa: ' + sessaoAtiva.idSessao);
return { sucesso: false, sessaoAtiva: true, mensagem: MSG_ERRO_SESSAO_ATIVA };
}
const token = gerarTokenSessao(email);
registrarSessao(email, token, dispositivo);
return { sucesso: true, token: token, mensagem: MSG_SUCESSO_LOGIN };
} catch (erro) {
registrarLog('ERRO', email, dispositivo, 'ERRO', 'Erro no login: ' + erro.message, '');
return { sucesso: false, mensagem: 'Erro interno do sistema' };
}
}
function processarLoginForcado(email, senha, dispositivo) {
try {
const usuario = buscarUsuario(email);
if (!usuario) return { sucesso: false, mensagem: MSG_ERRO_USUARIO_NAO_ENCONTRADO };
if (!validarSenha(senha, usuario.senha)) return { sucesso: false, mensagem: MSG_ERRO_SENHA_INCORRETA };
encerrarSessoesAnteriores(email);
const token = gerarTokenSessao(email);
registrarSessao(email, token, dispositivo);
registrarLog('LOGIN', email, dispositivo, 'SUCESSO', 'Login forçado - sessão anterior encerrada', '');
return { sucesso: true, token: token, mensagem: MSG_SUCESSO_LOGIN };
} catch (erro) {
registrarLog('ERRO', email, dispositivo, 'ERRO', 'Erro no login forçado: ' + erro.message, '');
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
function obterDadosUsuario(email) {
try {
const usuario = buscarUsuario(email);
if (!usuario) return { erro: 'Usuário não encontrado' };
return {
nome: usuario.usuario,
email: usuario.email,
permissao: usuario.permissao,
foto: usuario.foto || '',
sucesso: true
};
} catch (erro) {
registrarLog('ERRO', email, 'obterDadosUsuario', 'ERRO', erro.message, '');
return { erro: 'Falha ao carregar dados' };
}
}
function obterDadosUsuarioFromToken(token) {
try {
const sessao = validarTokenSessao(token);
if (!sessao) return { sucesso: false };
const usuario = buscarUsuario(sessao.email);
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
try {
// ✅ C02: pré-login continua válido pela senha atual; se houver token, ele precisa ser da mesma conta.
if (token) {
const sessao = exigirSessao(token, PERMISSAO_CONVIDADO);
if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
if (sessao.email !== String(email || '').trim().toLowerCase()) {
return { sucesso: false, mensagem: 'A sessão não corresponde ao e-mail informado.' };
}
}
const usuario = buscarUsuario(email);
if (!usuario) return { sucesso: false, mensagem: 'Usuário não encontrado.' };
if (!validarSenha(senhaAtual, usuario.senha)) {
registrarLog('ALTERACAO_SENHA', email, 'SISTEMA', 'FALHA', 'Senha atual incorreta', '');
return { sucesso: false, mensagem: 'Senha atual incorreta.' };
}
if (!novaSenha || novaSenha.length < 6) {
return { sucesso: false, mensagem: 'A nova senha deve ter pelo menos 6 caracteres.' };
}
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
const dados = sheet.getDataRange().getValues();
for (let i = 1; i < dados.length; i++) {
if (dados[i][COL_LOGIN_EMAIL] === email) {
const hashNovaSenha = gerarHashSHA256(novaSenha);
sheet.getRange(i + 1, COL_LOGIN_SENHA + 1).setValue(hashNovaSenha);
registrarLog('ALTERACAO_SENHA', email, 'SISTEMA', 'SUCESSO', 'Senha alterada com sucesso', '');
return { sucesso: true, mensagem: 'Senha alterada com sucesso!' };
}
}
return { sucesso: false, mensagem: 'Erro ao localizar usuário na planilha.' };
} catch (erro) {
registrarLog('ERRO', email, 'alterarSenhaUsuario', 'ERRO', erro.message, '');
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
function limparSessoesMortas() {
try {
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
if (!sheet) return '❌ Aba SESSOES não encontrada.';
const dados = sheet.getDataRange().getValues();
const agora = new Date();
const corte = RETENCAO_SESSOES_MORTAS_DIAS * 24 * 3600000;
const paraExcluir = [];
for (let i = 1; i < dados.length; i++) {
const st = String(dados[i][COL_SESSAO_STATUS] || '').trim().toUpperCase();
if (st === STATUS_SESSAO_ATIVA) continue;
const ref = _sessaoParseData(dados[i][COL_SESSAO_ULTIMA_ATIVIDADE]) || _sessaoParseData(dados[i][COL_SESSAO_DATA_INICIO]);
if (!ref || (agora - ref) > corte) paraExcluir.push(i + 1);
}
for (let k = paraExcluir.length - 1; k >= 0; k--) sheet.deleteRow(paraExcluir[k]);
if (paraExcluir.length) registrarLog('MANUTENCAO_SESSOES', 'SISTEMA', 'limparSessoesMortas', 'SUCESSO', 'Linhas mortas removidas: ' + paraExcluir.length, '');
Logger.log('limparSessoesMortas: ' + paraExcluir.length + ' linha(s) removida(s).');
return '✅ Faxina concluída: ' + paraExcluir.length + ' sessão(ões) morta(s) removida(s).';
} catch (e) {
Logger.log('limparSessoesMortas: ' + e.message);
return '❌ Erro: ' + e.message;
}
}
function instalarTriggerLimpezaSessoes() {
try {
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
function desinstalarTriggerLimpezaSessoes() {
try {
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
* ✅ v1.7 — Infra Drive + foto do usuário (escopo GLOBAL, regra AGENTS §6).
*   Modelo: coluna FOTO guarda SOMENTE o ID do arquivo no Drive.
*   A URL servível é montada na leitura: {webapp}?page=foto&id={ID}
*   (proxy server-side → imune a sharing e a bloqueio de cookie de terceiro).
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
var id = _extrairIdDriveDeUrl(v);
if (!id) return '';
var url = ScriptApp.getService().getUrl();
if (url.indexOf('/dev') !== -1) {
  url = url.replace('/dev', '/exec');
}
return url + '?page=foto&id=' + id;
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
var folder = DriveApp.getFolderById(ID_PASTA_FOTOS_DRIVE);
var ext = 'jpg';
if (mime.indexOf('png') >= 0) ext = 'png';
else if (mime.indexOf('gif') >= 0) ext = 'gif';
else if (mime.indexOf('webp') >= 0) ext = 'webp';
var emailSeguro = String(email || 'sem-email').replace(/[^a-zA-Z0-9._-]/g, '_');
var nomeArquivo = 'USER_' + emailSeguro + '_' + new Date().getTime() + '.' + ext;
var bytes = Utilities.base64Decode(base64);
var blob = Utilities.newBlob(bytes, mime, nomeArquivo);
var file = folder.createFile(blob);
return file.getId(); // ✅ v1.7: salva só o ID; a URL servível é montada na leitura
}
/**
* ✅ v1.7 — MIGRAÇÃO (rodar 1x no editor): normaliza a coluna FOTO para ID puro
* (aceita lh3/thumbnail/uc/file/URL-proxy/ID). Não mexe em compartilhamento
* (o proxy não depende dele).
*/
function repararFotosUrl() {
try {
var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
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
  try {
    const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_SESSOES);
    const d = sh.getDataRange().getValues();
    let tokenAtivo = null;
    let emailAtivo = null;
    
    // Busca primeira sessão ATIVA
    for (let i = 1; i < d.length; i++) {
      if (d[i][COL_SESSAO_STATUS] === STATUS_SESSAO_ATIVA) {
        tokenAtivo = d[i][COL_SESSAO_TOKEN];
        emailAtivo = d[i][COL_SESSAO_EMAIL];
        break;
      }
    }
    
    if (!tokenAtivo) {
      Logger.log('❌ Nenhuma sessão ATIVA encontrada na aba SESSOES');
      return '❌ Nenhuma sessão ativa';
    }
    
    Logger.log('✅ Sessão ativa encontrada: ' + emailAtivo);
    Logger.log('Token: ' + tokenAtivo.substring(0, 20) + '...');
    
    // Testa obterDadosUsuarioFromToken
    const resultado = obterDadosUsuarioFromToken(tokenAtivo);
    Logger.log('DADOS COMPLETOS: ' + JSON.stringify(resultado, null, 2));
    
    // Testa especificamente o campo foto
    if (resultado.foto) {
      Logger.log('✅ CAMPO FOTO PRESENTE: ' + resultado.foto);
      if (resultado.foto.indexOf('page=foto&id=') !== -1) {
        Logger.log('✅ URL SERVÍVEL (proxy ativo)');
      } else {
        Logger.log('⚠️ URL NÃO É SERVÍVEL (falta proxy ou _fotoUrlServivel não está funcionando)');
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
if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return 'image/jpeg';
if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'image/gif';
if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
return 'image/jpeg';
}
function _fotoBlobParaDataUrl(blob) {
if (!blob) return '';
var bytes = blob.getBytes();
var mime = _fotoSniffMime(bytes); // ✅ nunca confia em getContentType()
return 'data:' + mime + ';base64,' + Utilities.base64Encode(bytes);
}
function _fotoBlobDoDrive(id, preferThumbnail) {
try {
var file = DriveApp.getFileById(id);
var blob = file.getBlob(); // original: mime garantido pelo upload
var du = _fotoBlobParaDataUrl(blob);
if (du.length > 400000 && preferThumbnail) {
var th = null;
try { th = file.getThumbnail(); } catch (e) { th = null; }
if (th) {
var du2 = _fotoBlobParaDataUrl(th); // mime sniffado nos magic bytes
if (du2.length <= 400000) return th;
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
var usuario = buscarUsuario(sessao.email);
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
var u = buscarUsuarioPorId(idUsuario);
if (!u) return { sucesso: false, foto: '' };
var id = _extrairIdDriveDeUrl(u.foto);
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
/** ✅ Mapa {idUsuario: dataUrl} p/ miniaturas da lista (thumbnails). */
function obterFotosDataUrls(token) {
try {
if (!validarTokenSessao(token)) return { sucesso: false, fotos: {} };
var usuarios = listarUsuarios();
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
try {
var usuarios = listarUsuarios();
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






