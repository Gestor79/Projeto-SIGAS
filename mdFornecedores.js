//===MDFORNECEDORES.GS - INICIO =======================================================================================//
/**
* CRUD FORNECEDORES — MÓDULO GESTÃO DE FORNECEDORES (v1.0 — 06/10/2026)
* Funções EXCLUSIVAS da tela (globais vivem em UTEIS.GS/CONFIG.GS — regra de ouro 1).
* Aba: BDFORNECEDORES (11 colunas: ID, FORNECEDOR, REFERENCIA, EMAIL, EMAIL ALT,
*      CONTATO, FONE1, CONTATO2, FONE2, SITE, OBS).
* Logs: CRIACAO_FORNECEDOR / EDICAO_FORNECEDOR / EXCLUSAO_FORNECEDOR (autoria via token).
* SOMENTE LEITURA nas demais abas: nenhuma função aqui grava fora de BDFORNECEDORES/LOGS.
*/
function _fornStr(v) { return v == null ? '' : String(v); }
/**
* Lista todos os fornecedores (linha vazia é ignorada).
* Retorna objetos com: linha, id, nome, referencia, email, emailAlt, contato,
* fone1, contato2, fone2, site, obs.
*/
/**
 * ✅ C04 — LEITURA PROTEGIDA: exige sessão válida (ou execução no editor pelo
 * proprietário). Sem autorização devolve lista vazia, nunca dados.
 */
function listarFornecedores(token) {
try {
if (!exigirLeitura(token).ok) return [];
var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_BDFORNECEDORES);
if (!sh) return [];
var d = sh.getDataRange().getValues();
var out = [];
for (var i = 1; i < d.length; i++) {
var nome = _fornStr(d[i][COL_FORN_NOME]).trim();
var id = _fornStr(d[i][COL_FORN_ID]).trim();
if (!nome && !id) continue;
out.push({
linha: i + 1,
id: id,
nome: nome,
referencia: _fornStr(d[i][COL_FORN_REFERENCIA]).trim(),
email: _fornStr(d[i][COL_FORN_EMAIL]).trim(),
emailAlt: _fornStr(d[i][COL_FORN_EMAIL_ALT]).trim(),
contato: _fornStr(d[i][COL_FORN_CONTATO]).trim(),
fone1: _fornStr(d[i][COL_FORN_FONE1]).trim(),
contato2: _fornStr(d[i][COL_FORN_CONTATO2]).trim(),
fone2: _fornStr(d[i][COL_FORN_FONE2]).trim(),
site: _fornStr(d[i][COL_FORN_SITE]).trim(),
obs: _fornStr(d[i][COL_FORN_OBS]).trim()
});
}
return out;
} catch (e) {
Logger.log('listarFornecedores: ' + e.message);
return [];
}
}
function buscarFornecedorPorId(id, token) {
// ✅ C04 — guard explícito: o contrato estático exige exigirLeitura() na própria função.
if (!exigirLeitura(token).ok) return null;
var l = listarFornecedores(token);
for (var i = 0; i < l.length; i++) {
if (String(l[i].id) === String(id)) return l[i];
}
return null;
}
/**
* SALVA FORNECEDOR (cria ou atualiza).
* salvarFornecedor(dados, token) com dados = { id, nome, referencia, email, emailAlt,
*   contato, fone1, contato2, fone2, site, obs }
* Regras: nome obrigatório; id vazio ⇒ novo (ID = max+1); edição grava as 10 colunas de dados.
/**
* SALVA FORNECEDOR (cria ou atualiza).
*/
function salvarFornecedor(dados, token) {
  var sessao = exigirSessao(token, PERMISSAO_COLAB);
  if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
  var ator = sessao.email;
  try {
    if (!dados || !_fornStr(dados.nome).trim()) return { sucesso: false, mensagem: 'Nome do fornecedor é obrigatório.' };
    var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_BDFORNECEDORES);
    if (!sh) return { sucesso: false, mensagem: 'Aba BDFornecedores não encontrada.' };
    var d = sh.getDataRange().getValues();
    var linha = -1;
    if (dados.id !== '' && dados.id != null) {
      for (var i = 1; i < d.length; i++) {
        if (String(d[i][COL_FORN_ID]).trim() === String(dados.id).trim()) { linha = i; break; }
      }
    }
    var vals = [
      _fornStr(dados.nome).trim(),
      _fornStr(dados.referencia).trim(),
      _fornStr(dados.email).trim(),
      _fornStr(dados.emailAlt).trim(),
      _fornStr(dados.contato).trim(),
      _fornStr(dados.fone1).trim(),
      _fornStr(dados.contato2).trim(),
      _fornStr(dados.fone2).trim(),
      _fornStr(dados.site).trim(),
      _fornStr(dados.obs).trim()
    ];
    
    if (linha > -1) {
      // ✅ CORREÇÃO: Inclusão de TODOS os campos (Contato2, Fone2, Site, Obs)
      var estadoAntes = 'Nome: ' + _fornStr(d[linha][COL_FORN_NOME]) + ' | Ref: ' + _fornStr(d[linha][COL_FORN_REFERENCIA]) + ' | Email: ' + _fornStr(d[linha][COL_FORN_EMAIL]) + ' | Contato: ' + _fornStr(d[linha][COL_FORN_CONTATO]) + ' | Fone1: ' + _fornStr(d[linha][COL_FORN_FONE1]) + ' | Contato2: ' + _fornStr(d[linha][COL_FORN_CONTATO2]) + ' | Fone2: ' + _fornStr(d[linha][COL_FORN_FONE2]) + ' | Site: ' + _fornStr(d[linha][COL_FORN_SITE]) + ' | Obs: ' + _fornStr(d[linha][COL_FORN_OBS]);
      
      sh.getRange(linha + 1, COL_FORN_NOME + 1, 1, 10).setValues([vals]);
      
      // ✅ CORREÇÃO: Inclusão de TODOS os campos no estado DEPOIS
      var estadoDepois = 'Nome: ' + vals[0] + ' | Ref: ' + vals[1] + ' | Email: ' + vals[2] + ' | Contato: ' + vals[4] + ' | Fone1: ' + vals[5] + ' | Contato2: ' + vals[6] + ' | Fone2: ' + vals[7] + ' | Site: ' + vals[8] + ' | Obs: ' + vals[9];
      registrarLog('EDICAO_FORNECEDOR', ator, 'SISTEMA', 'SUCESSO', estadoAntes, estadoDepois);
      
      return { sucesso: true, mensagem: 'Fornecedor atualizado com sucesso!' };
    }
    
    var nid = 1;
    for (var j = 1; j < d.length; j++) {
      var n = Number(d[j][COL_FORN_ID]);
      if (!isNaN(n) && n >= nid) nid = n + 1;
    }
    sh.appendRow([nid].concat(vals));
    
    var estadoDepois = 'ID: ' + nid + ' | Nome: ' + vals[0] + ' | Ref: ' + (vals[1] || '(sem)') + ' | Email: ' + vals[2] + ' | Contato: ' + vals[4] + ' | Fone1: ' + vals[5] + ' | Contato2: ' + vals[6] + ' | Fone2: ' + vals[7] + ' | Site: ' + vals[8] + ' | Obs: ' + vals[9];
    registrarLog('CRIACAO_FORNECEDOR', ator, 'SISTEMA', 'SUCESSO', 'NOVO REGISTRO', estadoDepois);
    
    return { sucesso: true, mensagem: 'Fornecedor cadastrado com sucesso!' };
  } catch (e) {
    return { sucesso: false, mensagem: 'Erro ao salvar: ' + e.message };
  }
}
/**
* EXCLUI FORNECEDOR por ID (com log de autoria e snapshot do registro excluído).
*/
function excluirFornecedor(id, token) {
var sessao = exigirSessao(token, PERMISSAO_COLAB);
if (!sessao.ok) return { sucesso: false, mensagem: sessao.mensagem };
var ator = sessao.email;
try {
var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(ABA_BDFORNECEDORES);
if (!sh) return { sucesso: false, mensagem: 'Aba BDFornecedores não encontrada.' };
var d = sh.getDataRange().getValues();
for (var i = 1; i < d.length; i++) {
if (String(d[i][COL_FORN_ID]).trim() === String(id).trim()) {
var antes = 'Nome:' + _fornStr(d[i][COL_FORN_NOME]) + '|Ref:' + _fornStr(d[i][COL_FORN_REFERENCIA]) + '|Email:' + _fornStr(d[i][COL_FORN_EMAIL]);
sh.deleteRow(i + 1);
registrarLog('EXCLUSAO_FORNECEDOR', ator, 'SISTEMA', 'SUCESSO', 'Excluído: ' + _fornStr(d[i][COL_FORN_NOME]) + ' (ID ' + id + ')', antes);
return { sucesso: true, mensagem: 'Fornecedor excluído.' };
}
}
return { sucesso: false, mensagem: 'Fornecedor não encontrado.' };
} catch (e) {
return { sucesso: false, mensagem: 'Erro ao excluir: ' + e.message };
}
}

//===MDFORNECEDORES.GS - FINAL =======================================================================================//
