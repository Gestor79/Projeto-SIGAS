// === ANVISA.JS | v3.0 — consulta baseada em Dados Abertos da Anvisa ==========
// Fonte: dados.anvisa.gov.br (oficial, atualizada diariamente pela Anvisa).
// Não depende de extensão nem de credenciais: UrlFetchApp acessa o servidor
// e suporta Range (206), permitindo baixar os CSVs em pedaços (< 50 MB/resposta).
// A base fica em dois JSONs no Drive e é renovada por trigger diário às 05:00.
// Nenhuma credencial de API é necessária nem gravada aqui.

const ANVISA_URL_MED = 'https://dados.anvisa.gov.br/dados/DADOS_ABERTOS_MEDICAMENTOS.csv';
const ANVISA_URL_SAU = 'https://dados.anvisa.gov.br/dados/CONSULTAS/PRODUTOS/TA_CONSULTA_PRODUTOS_SAUDE.CSV';
const ANVISA_CHUNK_BYTES = 5 * 1024 * 1024;
const ANVISA_LIMITE_ITENS = 50;
const ANVISA_FILTROS = {
  nomeProduto: 'texto',
  razaoSocial: 'texto',
  cnpj: 'digitos',
  numeroProcesso: 'digitos',
  registro: 'digitos',
  numeroRegistro: 'digitos'
};
// Colunas gravadas na planilha (os 8 campos pedidos).
const ANVISA_COLS = ['nomeProduto', 'razaoSocial', 'cnpj', 'numeroProcesso', 'registro', 'numeroRegistro', 'situacao', 'dataVencimento'];

/** Fetch com até 4 tentativas (o servidor da Anvisa falha de forma intermitente). */
function anvisaFetchRetry_(url, opt) {
  for (var tent = 0; tent < 4; tent++) {
    try { return UrlFetchApp.fetch(url, opt); }
    catch (e) { if (tent === 3) throw e; Utilities.sleep(1500 * (tent + 1)); }
  }
}

/** Baixa um CSV em pedaços e devolve o texto (windows-1252). */
function anvisaBaixarCsv_(url) {
  var primeiro = anvisaFetchRetry_(url, { headers: { Range: 'bytes=0-0' }, muteHttpExceptions: true });
  var code0 = primeiro.getResponseCode();
  if (code0 !== 206 && code0 !== 200) throw new Error('ERRO_HTTP_' + code0);
  var faixa = String(primeiro.getHeaders()['Content-Range'] || '');
  var total = Number((faixa.split('/')[1] || '').trim());
  if (!total) throw new Error('TAMANHO_DESCONHECIDO');
  var pedacos = [];
  for (var ini = 0; ini < total; ini += ANVISA_CHUNK_BYTES) {
    var fim = Math.min(ini + ANVISA_CHUNK_BYTES - 1, total - 1);
    var r = anvisaFetchRetry_(url, { headers: { Range: 'bytes=' + ini + '-' + fim }, muteHttpExceptions: true });
    if (r.getResponseCode() !== 206 && r.getResponseCode() !== 200) throw new Error('ERRO_HTTP_' + r.getResponseCode());
    pedacos.push(Utilities.newBlob(r.getContent()).getDataAsString('windows-1252'));
  }
  return pedacos.join('');
}

/** Parser simples de CSV com ';' e aspas duplas. */
function anvisaParseLinha_(linha) {
  var out = [], cur = '', aspas = false;
  for (var i = 0; i < linha.length; i++) {
    var c = linha.charAt(i);
    if (c === '"') {
      if (aspas && linha.charAt(i + 1) === '"') { cur += '"'; i++; } else aspas = !aspas;
    } else if (c === ';' && !aspas) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function anvisaDataBR_(v) {
  var s = String(v || '').trim();
  var m = s.match(/^(\d{2})\/(\d{4})$/);
  return m ? m[1] + '/' + m[2] : s.slice(0, 10);
}
function anvisaDigitos_(v) { return String(v || '').replace(/\D/g, ''); }

/** Converte o texto do CSV em linhas com os 8 campos. */
function anvisaConverter_(txt, ehMed) {
  var linhas = txt.split(/\r?\n/);
  while (linhas.length && !linhas[linhas.length - 1]) linhas.pop();
  if (!linhas.length) return [];
  var cab = anvisaParseLinha_(linhas[0]).map(function (x) { return x.replace(/^\uFEFF/, '').trim(); });
  var idx = function (n) { return cab.indexOf(n); };
  var get = function (c, n) { var j = idx(n); return j < 0 ? '' : String(c[j] || '').trim(); };
  var out = [];
  for (var i = 1; i < linhas.length; i++) {
    var c = anvisaParseLinha_(linhas[i]);
    if (!c.length || !c.join('').trim()) continue;
    var produto, empresa, cnpj, processo, registro, situacao, validade;
    if (ehMed) {
      produto = get(c, 'NOME_PRODUTO');
      empresa = get(c, 'EMPRESA_DETENTORA_REGISTRO');
      cnpj = '';
      processo = anvisaDigitos_(get(c, 'NUMERO_PROCESSO'));
      registro = anvisaDigitos_(get(c, 'NUMERO_REGISTRO_PRODUTO'));
      situacao = get(c, 'SITUACAO_REGISTRO');
      validade = anvisaDataBR_(get(c, 'DATA_VENCIMENTO_REGISTRO'));
    } else {
      produto = get(c, 'NO_PRODUTO');
      empresa = get(c, 'NO_RAZAO_SOCIAL_EMPRESA');
      cnpj = anvisaDigitos_(get(c, 'NU_CNPJ_EMPRESA'));
      processo = anvisaDigitos_(get(c, 'NU_PROCESSO'));
      registro = anvisaDigitos_(get(c, 'NU_REGISTRO_PRODUTO'));
      situacao = get(c, 'SITUACAO_REGISTRO') || get(c, 'DS_SITUACAO_ASSUNTO_DOC');
      // ⚠️ Usar SOMENTE a validade do REGISTRO. DT_VENCIMENTO_PRODUTO é a
      // validade do produto (ex.: 29/09/2018) e NÃO indica que o registro
      // está vencido — registro com SITUACAO_REGISTRO="Válido" pode ter essa
      // data antiga. Se o registro não tem vencimento, deixa em branco.
      validade = anvisaDataBR_(get(c, 'DT_VENCIMENTO_REGISTRO'));
    }
    var partes = empresa.split(' - ');
    if (partes.length > 1 && anvisaDigitos_(partes[0]).length === 14) {
      cnpj = anvisaDigitos_(partes[0]);
      empresa = partes.slice(1).join(' - ');
    }
    out.push([produto, empresa, cnpj, processo, registro, registro, situacao.slice(0, 24), validade]);
  }
  return out;
}

/** Atualiza os JSONs da base no Drive (chamada pelo trigger diário). */
function anvisaAtualizarBaseDadosAbertos(token) {
  if (token) {
    var g = exigirAdminManutencao(token);
    if (!g.ok) return { sucesso: false, mensagem: g.mensagem };
  }
  var props = PropertiesService.getScriptProperties();
  var agora = new Date().toISOString();
  var resultado = { sucesso: true, atualizadoEm: agora, bases: [] };
  [['MEDICAMENTOS', ANVISA_URL_MED, true, 'ANVISA_BASE_MED_ID'],
   ['PRODUTOS_SAUDE', ANVISA_URL_SAU, false, 'ANVISA_BASE_SAU_ID']].forEach(function (x) {
    var nome = x[0], url = x[1], ehMed = x[2], chave = x[3];
    var txt = anvisaBaixarCsv_(url);
    var linhas = anvisaConverter_(txt, ehMed);
    var json = JSON.stringify(linhas);
    var id = String(props.getProperty(chave) || '').trim();
    var arquivo;
    if (id) {
      try { arquivo = DriveApp.getFileById(id); arquivo.setContent(json); }
      catch (e) { arquivo = DriveApp.createFile('ANVISA_' + nome + '.json', json, 'application/json'); }
    } else {
      arquivo = DriveApp.createFile('ANVISA_' + nome + '.json', json, 'application/json');
    }
    props.setProperty(chave, arquivo.getId());
    resultado.bases.push({ nome: nome, linhas: linhas.length, mb: Math.round(json.length / 1048576) });
  });
  props.setProperty('ANVISA_BASE_ATUALIZADA', agora);
  props.setProperty('ANVISA_BASE_LINHAS', String(resultado.bases.reduce(function (s, b) { return s + b.linhas; }, 0)));
  return resultado;
}

/** Cria/renova o trigger diário (executar uma vez como admin). */
function anvisaConfigurarAtualizacaoDiaria(token) {
  var g = exigirAdminManutencao(token || null);
  if (!g.ok) return { sucesso: false, mensagem: g.mensagem };
  var existentes = ScriptApp.getProjectTriggers().filter(function (t) {
    return t.getHandlerFunction() === '_anvisaTriggerDiario';
  });
  existentes.forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('_anvisaTriggerDiario').timeBased().everyDays(1).atHour(5).create();
  return { sucesso: true, proxima: 'diariamente às 05:00' };
}
function _anvisaTriggerDiario() {
  try { anvisaAtualizarBaseDadosAbertos(null); } catch (e) { }
}

/** Lê os dois JSONs da base no Drive. */
function anvisaLerBase_() {
  var props = PropertiesService.getScriptProperties();
  var linhas = [];
  ['ANVISA_BASE_MED_ID', 'ANVISA_BASE_SAU_ID'].forEach(function (chave) {
    var id = String(props.getProperty(chave) || '').trim();
    if (!id) return;
    try {
      var dados = DriveApp.getFileById(id).getBlob().getDataAsString();
      var j = JSON.parse(dados);
      if (Array.isArray(j)) linhas = linhas.concat(j);
    } catch (e) { }
  });
  return linhas;
}

/** Data da última atualização da base (para a UI avisar se está antiga). */
function anvisaStatusBase(token) {
  var g = exigirLeitura(token);
  if (!g.ok) return { sucesso: false, mensagem: g.mensagem };
  var props = PropertiesService.getScriptProperties();
  var atualizadoEm = String(props.getProperty('ANVISA_BASE_ATUALIZADA') || '');
  var idade = atualizadoEm ? Date.now() - new Date(atualizadoEm).getTime() : 0;
  return {
    sucesso: true,
    atualizadoEm: atualizadoEm,
    linhas: Number(props.getProperty('ANVISA_BASE_LINHAS') || 0) || 0,
    configurado: !!(props.getProperty('ANVISA_BASE_MED_ID') && props.getProperty('ANVISA_BASE_SAU_ID')),
    antiga: !atualizadoEm || idade > 26 * 60 * 60 * 1000
  };
}

/** Consulta genérica: lê a base do Drive e aplica os 6 filtros em memória. */
function anvisaConsultarRegistros(filtros, token) {
  var g = exigirLeitura(token);
  if (!g.ok) return { sucesso: false, mensagem: g.mensagem, itens: [] };
  var entrada = filtros && typeof filtros === 'object' ? filtros : {};
  var filter = {};
  Object.keys(ANVISA_FILTROS).forEach(function (chave) {
    var bruto = entrada[chave];
    if (bruto == null) return;
    var v = String(bruto).trim();
    if (!v) return;
    filter[chave] = ANVISA_FILTROS[chave] === 'digitos' ? v.replace(/\D/g, '') : v;
  });
  if (!Object.keys(filter).length) {
    return { sucesso: false, mensagem: 'Informe ao menos um filtro de consulta.', itens: [] };
  }
  var props = PropertiesService.getScriptProperties();
  var atualizadoEm = String(props.getProperty('ANVISA_BASE_ATUALIZADA') || '');
  if (!props.getProperty('ANVISA_BASE_MED_ID') && !props.getProperty('ANVISA_BASE_SAU_ID')) {
    return { sucesso: false, mensagem: 'BASE_NAO_CONFIGURADA', itens: [] };
  }
  var linhas = anvisaLerBase_();
  var achados = [];
  for (var i = 0; i < linhas.length && achados.length < ANVISA_LIMITE_ITENS; i++) {
    var l = linhas[i];
    var ok = true;
    for (var k in filter) {
      if (!Object.prototype.hasOwnProperty.call(filter, k)) continue;
      var alvo = filter[k];
      if (!alvo) continue;
      if (k === 'cnpj' || k === 'numeroProcesso') {
        if (String(l[2] || '').indexOf(alvo) !== 0 && String(l[3] || '').indexOf(alvo) !== 0) { ok = false; break; }
      } else if (k === 'registro' || k === 'numeroRegistro') {
        var reg = String(l[4] || '');
        if (!reg || !(reg === alvo || alvo.indexOf(reg) === 0 || reg.indexOf(alvo) === 0)) { ok = false; break; }
      } else {
        var campo = k === 'razaoSocial' ? l[1] : k === 'nomeProduto' ? l[0] : l[6];
        if (String(campo || '').toUpperCase().indexOf(String(alvo).toUpperCase()) === -1) { ok = false; break; }
      }
    }
    if (ok) {
      achados.push({
        nomeProduto: String(l[0] || ''), razaoSocial: String(l[1] || ''), cnpj: String(l[2] || ''),
        numeroProcesso: String(l[3] || ''), registro: String(l[4] || ''), numeroRegistro: String(l[5] || ''),
        situacao: String(l[6] || ''), dataVencimento: String(l[7] || '')
      });
    }
  }
  return {
    sucesso: true,
    itens: achados,
    total: achados.length,
    atualizadoEm: atualizadoEm,
    aviso: achados.length >= ANVISA_LIMITE_ITENS ? 'Exibindo até ' + ANVISA_LIMITE_ITENS + ' registros.' : ''
  };
}

