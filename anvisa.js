// === ANVISA.JS | v2.0 — consulta à API da Anvisa via ponte local =============
// O gateway da Anvisa bloqueia chamadas server-side (Cloudflare 403 no
// UrlFetchApp). A consulta é feita pelo navegador, através da extensão local
// "Ponte API Anvisa - SIGAS": IP da rede interna + cookies cf_clearance.
//
// Este arquivo NUNCA grava credenciais: client_id/client_secret ficam só no
// PropertiesService. O servidor valida o guard de leitura, normaliza os filtros
// e devolve ao cliente apenas o necessário para a ponte. Nada é logado.
//
// Fontes: Documentação_consulta_ANVISA.txt + tutorial oficial em
// https://api.anvisa.gov.br/tutoriais/token e /consultas-externas/consulta-produtos-saude
const ANVISA_TOKEN_URL = 'https://acesso.prd.apps.anvisa.gov.br/auth/realms/externo/protocol/openid-connect/token';
const ANVISA_QUERY_URL = 'https://api-gateway.prd.apps.anvisa.gov.br/consultas-externas-api/api/v1/saude';
const ANVISA_EXTENSION_ID = 'adhakknnpiincklianjbcbhlohbebcpb';
const ANVISA_LIMITE_ITENS = 50;
const ANVISA_FILTROS = {
  nomeProduto: 'texto',
  razaoSocial: 'texto',
  cnpj: 'digitos',
  numeroProcesso: 'digitos',
  registro: 'digitos',
  numeroRegistro: 'digitos'
};

/** Informa se as credenciais estão configuradas e o ID da ponte esperada. */
function anvisaStatusCredenciais(token) {
  var g = exigirLeitura(token);
  if (!g.ok) return { sucesso: false, mensagem: g.mensagem };
  var props = PropertiesService.getScriptProperties();
  return {
    sucesso: true,
    configurado: !!(String(props.getProperty('ANVISA_CLIENT_ID') || '').trim() &&
      String(props.getProperty('ANVISA_CLIENT_SECRET') || '').trim()),
    extensao: ANVISA_EXTENSION_ID
  };
}

/**
 * Prepara a consulta: valida o guard e os filtros e devolve os parâmetros
 * para a ponte executar o fetch no navegador. Não chama a API diretamente.
 */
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
  var pagina = Math.max(1, Math.min(1000, Number(entrada.pagina) || 1));
  var count = Math.max(1, Math.min(ANVISA_LIMITE_ITENS, Number(entrada.count) || 20));
  var props = PropertiesService.getScriptProperties();
  var id = String(props.getProperty('ANVISA_CLIENT_ID') || '').trim();
  var secret = String(props.getProperty('ANVISA_CLIENT_SECRET') || '').trim();
  if (!id || !secret) {
    return { sucesso: false, mensagem: 'CREDENCIAIS_NAO_CONFIGURADAS', itens: [] };
  }
  return {
    sucesso: true,
    itens: [],
    total: 0,
    preparacao: {
      extensao: ANVISA_EXTENSION_ID,
      tokenUrl: ANVISA_TOKEN_URL,
      queryUrl: ANVISA_QUERY_URL,
      id: id,
      secret: secret,
      payload: {
        sorting: { nomeProduto: 'ASC' },
        count: count,
        order: 'ASC',
        page: String(pagina),
        filter: filter
      }
    }
  };
}
