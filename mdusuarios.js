//===MDUSUARIOS.GS - INICIO =======================================================================================//
/**
* CRUD COMPLETO - MÓDULO USUÁRIOS (v2.6 — 05/10/2026)
* ✅ v2.6: foto via proxy do web app — coluna FOTO guarda ID do Drive;
*   leituras devolvem URL servível via _fotoUrlServivel (helper GLOBAL no UTEIS v1.7).
*   Helpers de Drive NÃO vivem aqui (estão no UTEIS).
*/
/**
 * ✅ C04 — LEITURA PROTEGIDA: exige sessão válida (ou execução no editor pelo
 * proprietário). Sem autorização devolve lista vazia, nunca dados.
 */
function listarUsuarios(token) {
try {
if (!exigirLeitura(token).ok) return [];
const d = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN).getDataRange().getValues();
const l = [];
for (let i = 1; i < d.length; i++) {
l.push({
id: d[i][COL_LOGIN_ID],
usuario: d[i][COL_LOGIN_USUARIO],
email: d[i][COL_LOGIN_EMAIL],
permissao: d[i][COL_LOGIN_PERMISSAO],
foto: _fotoUrlServivel(d[i][COL_LOGIN_FOTO]) // ✅ v2.6: URL servível
});
}
return l;
} catch (e) {
throw new Error('Falha ao listar');
}
}
function buscarUsuarioPorId(id, token) {
try {
if (!exigirLeitura(token).ok) return null;
const d = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN).getDataRange().getValues();
for (let i = 1; i < d.length; i++) {
if (String(d[i][COL_LOGIN_ID]) === String(id)) {
return {
id: d[i][COL_LOGIN_ID],
usuario: d[i][COL_LOGIN_USUARIO],
email: d[i][COL_LOGIN_EMAIL],
permissao: d[i][COL_LOGIN_PERMISSAO],
foto: _fotoUrlServivel(d[i][COL_LOGIN_FOTO]) // ✅ v2.6
};
}
}
return null;
} catch (e) {
return null;
}
}
/**
* SALVA USUÁRIO (COM FOTO OPCIONAL EM DRIVE).
* salvarUsuario(id, nome, email, senha, perm, token,
*               fotoBase64, fotoMime, fotoNome, manterFotoAtual)
* SALVA USUÁRIO (COM FOTO OPCIONAL EM DRIVE).
*/
function salvarUsuario(id, nome, email, senha, perm, token, fotoBase64, fotoMime, fotoNome, manterFotoAtual) {
  const sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  const ator = sessao.email;
  try {
    const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
    const d = sh.getDataRange().getValues();
    let linha = -1;
    if (id && id !== '') {
      for (let i = 1; i < d.length; i++) {
        if (String(d[i][COL_LOGIN_ID]) === String(id)) { linha = i; break; }
      }
    }
    for (let i = 1; i < d.length; i++) {
      if (i !== linha && d[i][COL_LOGIN_EMAIL] === email) {
        return { sucesso: false, mensagem: 'E-mail já cadastrado' };
      }
    }
    
    let fotoFinal = '';
    const fotoAntiga = (linha > -1) ? String(d[linha][COL_LOGIN_FOTO] || '') : '';
    if (fotoBase64 && fotoMime) {
      fotoFinal = _uploadFotoParaDrive(email, fotoBase64, fotoMime, fotoNome);
      if (fotoAntiga) _deletarFotoAntigaDoDrive(fotoAntiga);
    } else if (manterFotoAtual) {
      fotoFinal = _extrairIdDriveDeUrl(fotoAntiga) || '';
    } else {
      if (fotoAntiga) _deletarFotoAntigaDoDrive(fotoAntiga);
      fotoFinal = '';
    }

    if (linha > -1) {
      // ✅ CAPTURA O ESTADO ANTES DA ALTERAÇÃO
      const estadoAntes = 'Nome: ' + d[linha][COL_LOGIN_USUARIO] + ' | Email: ' + d[linha][COL_LOGIN_EMAIL] + ' | Permissão: ' + d[linha][COL_LOGIN_PERMISSAO] + ' | Foto: ' + (fotoAntiga ? '(com foto)' : '(sem)');
      
      sh.getRange(linha + 1, COL_LOGIN_USUARIO + 1).setValue(nome);
      sh.getRange(linha + 1, COL_LOGIN_EMAIL + 1).setValue(email);
      sh.getRange(linha + 1, COL_LOGIN_PERMISSAO + 1).setValue(perm);
      sh.getRange(linha + 1, COL_LOGIN_FOTO + 1).setValue(fotoFinal);
      if (senha && senha.trim() !== '') {
        sh.getRange(linha + 1, COL_LOGIN_SENHA + 1).setValue(gerarHashSHA256(senha));
      }
      
      // ✅ REGISTRA ANTES E DEPOIS
      const estadoDepois = 'Nome: ' + nome + ' | Email: ' + email + ' | Permissão: ' + perm + ' | Foto: ' + (fotoFinal ? '(com foto)' : '(sem)');
      registrarLog('EDICAO_USUARIO', ator, 'SISTEMA', 'SUCESSO', estadoAntes, estadoDepois);
      
      return { sucesso: true, mensagem: 'Atualizado!', foto: _fotoUrlServivel(fotoFinal) };
    } else {
      let nid = 1;
      if (d.length > 1) {
        const ult = Number(d[d.length - 1][COL_LOGIN_ID]);
        nid = isNaN(ult) ? 1 : ult + 1;
      }
      const senhaFinal = (senha && senha.trim() !== '') ? senha : '123456';
      sh.appendRow([nid, nome, email, gerarHashSHA256(senhaFinal), perm, fotoFinal]);
      
      const estadoDepois = 'ID: ' + nid + ' | Nome: ' + nome + ' | Email: ' + email + ' | Permissão: ' + perm + (senha && senha.trim() !== '' ? '' : ' | Senha padrão: 123456') + (fotoFinal ? ' | Foto: (com foto)' : '');
      registrarLog('CRIACAO_USUARIO', ator, 'SISTEMA', 'SUCESSO', 'NOVO REGISTRO', estadoDepois);
      
      return { sucesso: true, mensagem: 'Criado! Senha padrão: 123456', foto: _fotoUrlServivel(fotoFinal) };
    }
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao salvar: ' + e.message };
  }
}
function excluirUsuario(id, token) {
const sessao = exigirSessao(token, PERMISSAO_COLAB);
if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
const ator = sessao.email;
try {
const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
const d = sh.getDataRange().getValues();
for (let i = 1; i < d.length; i++) {
if (String(d[i][COL_LOGIN_ID]) === String(id)) {
const alvoNome = d[i][COL_LOGIN_USUARIO];
const alvoEmail = d[i][COL_LOGIN_EMAIL];
const foto = String(d[i][COL_LOGIN_FOTO] || '');
if (foto) _deletarFotoAntigaDoDrive(foto);
sh.deleteRow(i + 1);
registrarLog('EXCLUSAO_USUARIO', ator, 'SISTEMA', 'SUCESSO',
'Excluído: ' + alvoNome + ' (' + alvoEmail + ') ID:' + id + (foto ? ' [+foto removida do Drive]' : ''), '');
return { sucesso: true, mensagem: 'Excluído' };
}
}
return { sucesso: false, mensagem: 'Não encontrado' };
} catch (e) {
return { sucesso: false, mensagem: 'Erro ao excluir' };
}
}
function removerFotoUsuario(id, token) {
const sessao = exigirSessao(token, PERMISSAO_COLAB);
if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
const ator = sessao.email;
try {
const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
const d = sh.getDataRange().getValues();
for (let i = 1; i < d.length; i++) {
if (String(d[i][COL_LOGIN_ID]) === String(id)) {
const foto = String(d[i][COL_LOGIN_FOTO] || '');
const alvo = d[i][COL_LOGIN_USUARIO] + ' (' + d[i][COL_LOGIN_EMAIL] + ')';
if (foto) _deletarFotoAntigaDoDrive(foto);
sh.getRange(i + 1, COL_LOGIN_FOTO + 1).setValue('');
registrarLog('REMOCAO_FOTO', ator, 'SISTEMA', 'SUCESSO', 'Foto removida de: ' + alvo + ' ID:' + id, '');
return { sucesso: true, mensagem: 'Foto removida.' };
}
}
return { sucesso: false, mensagem: 'Usuário não encontrado.' };
} catch (e) {
return { sucesso: false, mensagem: 'Erro ao remover foto: ' + e.message };
}
}
function resetarSenhaUsuario(id, token) {
const sessao = exigirSessao(token, PERMISSAO_COLAB);
if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
const ator = sessao.email;
try {
const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGIN);
const d = sh.getDataRange().getValues();
for (let i = 1; i < d.length; i++) {
if (String(d[i][COL_LOGIN_ID]) === String(id)) {
sh.getRange(i + 1, COL_LOGIN_SENHA + 1).setValue(gerarHashSHA256('123456'));
registrarLog('RESET_SENHA', ator, 'SISTEMA', 'SUCESSO',
'Senha resetada para 123456 do usuário: ' + d[i][COL_LOGIN_EMAIL] + ' (ID:' + id + ')', '');
return { sucesso: true, mensagem: 'Senha resetada para o padrão: 123456' };
}
}
return { sucesso: false, mensagem: 'Usuário não encontrado.' };
} catch (e) {
registrarLog('ERRO', ator, 'resetarSenhaUsuario', 'ERRO', e.message, '');
return { sucesso: false, mensagem: 'Erro ao resetar senha.' };
}
}
function listarLogs(token) {
try {
if (!exigirLeitura(token).ok) return [];
const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGS);
if (!sh) return [];
const d = sh.getDataRange().getValues();
if (d.length <= 1) return [];
const headers = d[0];
const logs = d.slice(1).map(row => {
const obj = {};
headers.forEach((h, i) => {
const key = String(h).toUpperCase().replace(/\s+/g, '_');
let v = row[i];
if (v instanceof Date) {
v = Utilities.formatDate(v, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss');
}
obj[key] = v;
});
return obj;
});
logs.sort((a, b) => {
const dateA = _parseLogDate(a.DATA_HORA);
const dateB = _parseLogDate(b.DATA_HORA);
if (dateA && dateB) return dateB - dateA;
return 0;
});
return logs;
} catch (e) {
Logger.log('Erro em listarLogs: ' + e.message);
return [];
}
}
function _parseLogDate(s) {
if (!s) return null;
s = String(s);
if (s.includes('/')) {
const parts = s.split(' ')[0].split('/');
if (parts.length === 3) {
const timeParts = (s.split(' ')[1] || '00:00:00').split(':');
return new Date(+parts[2], +parts[1] - 1, +parts[0], +timeParts[0] || 0, +timeParts[1] || 0, +timeParts[2] || 0);
}
}
return null;
}
function getLogOptions(token) {
try {
if (!exigirLeitura(token).ok) return { usuarios: [], acoes: [] };
const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_LOGS);
if (!sh) return { usuarios: [], acoes: [] };
const d = sh.getDataRange().getValues();
if (d.length <= 1) return { usuarios: [], acoes: [] };
const headers = d[0];
const usuarioIdx = headers.findIndex(h => String(h).toUpperCase().includes('USUARIO'));
const acaoIdx = headers.findIndex(h => {
const hu = String(h).toUpperCase();
return hu.includes('ACAO') || hu.includes('AÇÃO');
});
const usuarios = new Set();
const acoes = new Set();
for (let i = 1; i < d.length; i++) {
if (usuarioIdx !== -1 && d[i][usuarioIdx]) {
const u = String(d[i][usuarioIdx]).trim();
if (u) usuarios.add(u);
}
if (acaoIdx !== -1 && d[i][acaoIdx]) {
const a = String(d[i][acaoIdx]).trim();
if (a) acoes.add(a);
}
}
return {
usuarios: Array.from(usuarios).sort(),
acoes: Array.from(acoes).sort()
};
} catch (e) {
Logger.log('Erro em getLogOptions: ' + e.message);
return { usuarios: [], acoes: [] };
}
}

//===MDUSUARIOS.GS - FINAL =======================================================================================//

