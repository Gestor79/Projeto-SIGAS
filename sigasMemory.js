// === SIGAS MEMORY — ESPELHO DE sigasMemory.md ===============================
//
// Este arquivo existe para que a memoria viaje com o projeto Apps Script
// (o clasp nao envia .md). A FONTE CANONICA e sigasMemory.md.
//
// REGRA: ao alterar sigasMemory.md, regenere este espelho no mesmo commit.
// NAO editar este arquivo manualmente.
//
// Se este arquivo veio de um clasp pull, recrie sigasMemory.md removendo o
// prefixo // de cada linha.
//
// Gerado em: 20/10/2026 — mesmo conteudo do .md, linha a linha.
// ============================================================================
//
// # SIGAS — Memória de Correções
//
// **Versão:** v2 · **Criada em:** 20/10/2026 · **Atualizada em:** 20/10/2026 · **Agente:** OpenCode / DeepSeek V4.1 Flash
// **Fonte canônica:** `sigasMemory.md`
// **Espelho para clasp:** `sigasMemory.js` (mesmo conteúdo, cada linha com `// `)
//
// > **Regra obrigatória:** ler este arquivo antes de qualquer correção e atualizá-lo
// > no mesmo commit da alteração. Ver `Agents.js` §1.3.
// >
// > **Se você só tem o `sigasMemory.js`** (ex.: após um `clasp pull` limpo), o
// > conteúdo é o mesmo: recrie este `.md` removendo o prefixo `// ` de cada linha.
// >
// > **Numeração:** a reestruturação das abas está em **C01** (contrato de abas).
// > **C02** continua sendo autorização server-side. Se a sua numeração for outra,
// > ajuste aqui antes de continuar.
//
// ---
//
// ## Como usar
//
// 1. Escolha o menor ID pendente na maior prioridade (**P0 → P1 → P2 → P3**).
// 2. Antes de editar, declare: arquivos afetados, contratos afetados, risco e rollback.
// 3. Corrija, publique e valide: `diagnosticarSistema()` sem falha + fluxo afetado + PDF.
// 4. Marque `[x]`, registre data/agente no histórico e atualize `sigasMemory.js`.
// 5. Se a correção criar/remover função, aba, coluna, rota ou ID, atualize também
//    `diagnosticos.js` (contratos) e `Agents.js` no mesmo ciclo.
//
// ## Convenções
//
// | Símbolo | Significado |
// |---|---|
// | `[ ]` | pendente |
// | `[~]` | em andamento |
// | `[x]` | feito e validado |
// | `[!]` | bloqueado (depende de decisão externa) |
//
// Prioridades: **P0** bloqueador/segurança crítica · **P1** funcional/segurança ·
// **P2** desempenho/escala · **P3** higiene/governança.
//
// ## Estado atual (20/10/2026)
//
// - Abas conferidas em 20/10/2026: **BDLICITAÇÕES = 20 colunas** (ok);
//   **BDPROCESSOS = 59 colunas** com as novas `DOC JUSTIFICATIVA` (41) e
//   `PROXIMA COBRANÇA` (42), bloco seguinte deslocado +2 e Em Breve 4/5 removidas.
// - C01: **validado no Apps Script em 20/10/2026** — `infra_abas` OK, 8 abas
//   com o mínimo de colunas; `infra_funcoes`, `infra_rotas`, `infra_cache` e
//   `ui_contratos` também OK.
// - Diagnóstico global: **1 falha** em `proc_agreg` (12 linhas, C42) e avisos em
//   `forn_integ`, `proc_regras` e `fn_orfas`.
// - **Decisão do proprietário (20/10/2026):** erros de dados da planilha
//   (`proc_agreg`/C42 e avisos `forn_integ`, `rec_integ`, `proc_regras`) **não
//   serão corrigidos agora**; os dados serão atualizados manualmente depois.
//   Os testes que os identificam permanecem ativos. Foco atual: **lógica e
//   front-end**.
// - Escopo do clasp ajustado nesta rodada (C06).
// - C02: **implementado em 20/10/2026, aguardando validação no editor** —
//   `exigirSessao` + 14 escritas protegidas + `sess_guard` no diagnóstico +
//   módulo `AUTORIZACAO_SERVIDOR` no `testeSistema`.
// - **Próximo passo: validar C02** com `testarSistemaCompleto()` e
//   `diagnosticarSistema()`. Depois, seguir para C03. C42 e demais dados ficam
//   deferidos.
//
// ## Push do clasp (a partir desta rodada)
//
// Entram: `appsscript.json`, `config.js`, `uteis.js`, `Agents.js`, `mdusuarios.js`,
// `mdFornecedores.js`, `mdlicitados.js`, `diagnosticos.js`, `testeSistema.js`,
// `sigasMemory.js`, `index.html`, `menuPrincipal.html`, `moduloUsuarios.html`,
// `moduloFornecedores.html`, `moduloLicitados.html`.
//
// Ficam fora: `backup/**`, `node_modules/**`, `test-router.js`, `package*.json`,
// `.clasprc.json`, `*.md`.
//
// > `testeSistema.js` permanece no push de propósito: é `.js` do projeto; removê-lo
// > do push o apagaria do projeto remoto no próximo `updateContent`.
//
// ---
//
// ## P0 — Bloqueadores (corrigir primeiro)
//
// - [x] **C01 — Contrato de abas/colunas (`infra_abas`).**
//   **Causa original:** `COL_LIC_TOTALPENDENTE` não existia (`diagnosticos.js:114`).
//   **BDLICITAÇÕES (20 colunas):** confere com `config.js` (`COL_LIC_CONSUMIDOR = 19`).
//   **BDPROCESSOS (59 colunas), reestruturada em 20/10/2026:**
//   `41 DOC JUSTIFICATIVA` · `42 PROXIMA COBRANÇA` · `43 QUARENTENA` ·
//   `44 MOTIVO` · `45 ENTRADA` · `46 SAÍDA` · `47 TROC. MARC.` ·
//   `48 CART. TROCA` · `49 DATA FIN.` · `50 APTONOTIF` · `51 PROCNOTIF` ·
//   `52 PUBLICADO` · `53 SOLICSANC` · `54 PROCSANC` · `55-57 EMBREVE1-3` ·
//   `58 STATUSFINAL`. Em Breve 4/5 foram removidas.
//   **Feito:** `config.js` com os 59 índices; `_dgContratoAbas` usa
//   `COL_PA_STATUSFINAL + 1`; `listarRecebimentos` sem `emBreve4/5`.
//   **Validado em 20/10/2026 12:14 (Apps Script):** `infra_abas` OK — 8 abas
//   com o mínimo de colunas; `infra_funcoes`, `infra_rotas`, `infra_cache` e
//   `ui_contratos` também OK. Push de 15 arquivos; versão de segurança 444;
//   backup remoto em `backup/SIGAS_2026-10-20_pre_C01_remote`.
//   **Observação:** `clasp run` indisponível (`NOT_FOUND`); validação feita pelo
//   editor. A conferência visual de `trocaMarca`, `cartaTroca` e `emBreve1` fica
//   para o primeiro teste do modal de recebimento (não bloqueia o contrato).
//
// - [~] **C02 — Autorização só no cliente.**
//   `obterEmailSessao` (`uteis.js:290`) devolvia `SESSAO_DESCONHECIDA` e a função continuava.
//   **Feito (20/10/2026):** `exigirSessao(token, nivel)` em `uteis.js`;
//   `FUNCOES_ESCRITA_COM_GUARD` no `config.js`; as 14 escritas de usuários,
//   licitados e fornecedores exigem `PERMISSAO_COLAB` antes de gravar;
//   CONVIDADO fica somente leitura; `alterarSenhaUsuario` é pré-login e aceita
//   token opcional da mesma conta. `testeSistema.js` v1.1 (AUTORIZACAO_SERVIDOR)
//   e `diagnosticos.js` v4.4 (`sess_guard`) cobrem token vazio/falso, hierarquia
//   de permissão, contrato estático das escritas e não-gravação com token inválido.
//   **Pendente:** rodar `testarSistemaCompleto()` e `diagnosticarSistema()` no
//   editor; testar uma escrita normal e uma tentativa com CONVIDADO.
//
// - [ ] **C03 — Manutenção destrutiva exposta sem token.**
//   `recalcularAgregadosTodos`, `repararValoresNfZerados`, `reparoGeralBdProcessosV2`,
//   `limparSessoesMortas` são invocáveis via `google.script.run`.
//   **Ação:** exigir ADMIN + confirmação explícita.
//
// - [ ] **C04 — Leituras sem token.**
//   `listarUsuarios`, `listarLogs`, `getLogOptions`, `listarFornecedores`,
//   `listarRegistrosLicitados`, `filtrarRegistrosLicitados`, `listarItensBR`,
//   `listarBDBRList`, `listarRecebimentos`.
//   **Ação:** aplicar `exigirSessao` também nas leituras.
//
// - [ ] **C05 — Chave OpenRouter exposta em `test-router.js`.**
//   **Ação:** revogar/rotacionar a chave no provedor; manter o arquivo fora do clasp
//   (já ignorado); nunca versionar segredo.
//
// - [x] **C06 — Push inseguro (backup/node_modules/test-router).**
//   **Feito:** `.claspignore` com whitelist + `skipSubdirectories: true`.
//   **Confirmado em 20/10/2026:** `clasp push` enviou exatamente 15 arquivos.
//
// - [ ] **C07 — Filtro de data desloca 1 dia.**
//   `mdlicitados.js:370-385`: `new Date('AAAA-MM-DD')` é UTC e, em `America/Sao_Paulo`,
//   cai no dia anterior.
//   **Ação:** parse manual (`new Date(ano, mes-1, dia)`) para início e fim.
//
// - [ ] **C08 — `registrarLog` com argumentos trocados.**
//   `mdlicitados.js:1073` (`'ITEM BR'` como status) e `:1242` (`'BDBRList'` como status).
//   **Ação:** `registrarLog(acao, ator, acesso, 'SUCESSO', detalhe, alteracao)`.
//
// - [!] **C42 — Agregados divergentes em BDPROCESSOS (12 linhas).**
//   `proc_agreg` falhou em 20/10/2026 nas linhas 89, 158, 205, 1093, 1109, 1256,
//   1595, 2002, 2092, 2779, 3039 e 3073.
//   A linha 1109 tem `#REF!` e precisa de correção manual antes de qualquer
//   `reparoGeralBdProcessosV2(false)`.
//   **Decisão (20/10/2026):** não corrigir agora; os dados serão atualizados
//   manualmente depois. Manter `proc_agreg` ativo como detector. Reavaliar após
//   a atualização manual da planilha.
//   **Ação futura:** corrigir 1109 na planilha; rodar `reparoGeralBdProcessosV2(true)`
//   para simular; revisar o log; aplicar `false` somente com aprovação e backup.
//
// ## P1 — Funcional e segurança
//
// - [ ] **C09 — Hash de senha sem sal + senha padrão repetida.**
//   `uteis.js:30`; literais `'123456'` em `mdusuarios.js:103,106,109`.
//   **Ação:** sal por usuário (coluna nova no fim de `LOGIN`) ou identidade Google;
//   usar `SENHA_PADRAO` como fonte única.
//
// - [ ] **C10 — Token de sessão previsível.**
//   `uteis.js:39-43` usa `Math.random()`.
//   **Ação:** `Utilities.getUuid()` + entropia adequada.
//
// - [ ] **C11 — `SPREADSHEET_ID` calculado no escopo global.**
//   `config.js:8` usa `getActiveSpreadsheet()`; sem planilha ativa, tudo quebra no load.
//   **Ação:** ID fixo via Script Properties ou fallback validado.
//
// - [ ] **C12 — Sem `LockService` na geração de ID.**
//   `_gerarProximoId`, `salvarUsuario` (novo) e `confirmarRecebimento` usam `maxId + 1`.
//   **Ação:** lock de script nas três rotinas.
//
// - [ ] **C13 — Sessões `ATIVA` órfãs nunca são expurgadas.**
//   `limparSessoesMortas` (`uteis.js:303-317`) ignora `ATIVA`.
//   **Ação:** marcar vencidas como `EXPIRADA` e remover após a retenção.
//
// - [ ] **C14 — Versões divergentes.**
//   `diagnosticos.js` v4.3 / texto v4.0 / payload v4.1; `config.js` V.1.9.0;
//   `moduloLicitados.html` v2.3 com logs v2.4/v2.8.
//   **Ação:** unificar e atualizar a tabela §4 do `Agents.js`.
//
// - [ ] **C15 — Fallback de DOM divergente.**
//   `moduloLicitados.html:5006-5026` recria `modalAddItem` com `addItem`, mas o contrato
//   usa `addItemNo` e vários campos.
//   **Ação:** alinhar ao contrato real ou remover o bloco.
//
// - [ ] **C16 — `innerHTML` com dados do servidor + token em `localStorage`.**
//   `exibirMsg` (`moduloLicitados.html:3272` e equivalentes) injeta `r.mensagem`/`e.message`.
//   **Ação:** `textContent` ou sanitização; reavaliar persistência do token.
//
// - [ ] **C17 — `getDadosUsuario(email)` sem autenticação.**
//   `uteis.js:230` permite enumerar e-mails.
//   **Ação:** exigir sessão/perfil ou remover.
//
// - [ ] **C18 — Proxy de foto sem autenticação de aplicação.**
//   `config.js:226-239` (`?page=foto&id=...`) só valida a pasta no Drive.
//   **Ação:** exigir token ou descontinuar (Data URL já atende).
//
// - [ ] **C19 — `testeSistema.js` grava em produção.**
//   Cria fornecedor/item/lista reais e registra logs; `_obterTokenTesteParaCrud`
//   (`:291`) devolve token não registrado em `SESSOES`.
//   **Ação:** planilha de homologação ou limpeza garantida + token real de teste.
//
// - [ ] **C20 — Sem proteção contra força bruta.**
//   `processarLogin` (`uteis.js:182`) não limita tentativas.
//   **Ação:** contador em cache + atraso/bloqueio temporário.
//
// - [ ] **C21 — `doGet` entrega HTML interno sem checar sessão.**
//   `config.js:240-271` serve `menu`, `usuarios`, `licitados`, `fornecedores` a qualquer um.
//   **Ação:** validar sessão e redirecionar para `login` quando não houver.
//
// - [ ] **C39 — “Auton. Projetada” sem coluna de origem.**
//   O campo lia `emBreve5` (antiga coluna 57), removida na reestruturação. O modal e
//   o PDF ainda exibem “Auton. Projetada”, agora vazio.
//   **Ação:** decidir entre remover do modal/PDF ou apontar para a nova coluna.
//
// ## P2 — Desempenho e escala
//
// - [ ] **C22 — `getDataRange()` em todas as leituras.**
//   Abas grandes são lidas inteiras, inclusive para 1 registro.
//   **Ação:** `getRange(2,1,lastRow-1,lastCol)` e projeção das colunas usadas.
//
// - [ ] **C23 — `SpreadsheetApp.openById` repetido.**
//   **Ação:** cachear `Spreadsheet`/`Sheet` por execução.
//
// - [ ] **C24 — Busca linear por ID.**
//   `buscar*PorId` e `excluir*` varrem a aba toda.
//   **Ação:** índice em memória por execução ou `TextFinder`.
//
// - [ ] **C25 — Escritas célula a célula e O(n·m) no recebimento.**
//   `confirmarRecebimento` faz `appendRow` + `setValue` por item e varre `BDPROCESSOS`
//   para cada item.
//   **Ação:** `setValues` em lote e índice por `codigoUnico`.
//
// - [ ] **C26 — Ping de sessão grava a cada validação.**
//   `validarTokenSessao` (`uteis.js:128-143`) lê `SESSOES` inteira e escreve
//   `ULTIMA_ATIVIDADE` a cada chamada.
//   **Ação:** throttle de 1 min por token.
//
// - [ ] **C27 — Cache limitado a 100 KB e pouco usado.**
//   `_cacheSet` (`mdlicitados.js:611-617`) descarta acima de 100 KB; `listarRegistrosLicitados`
//   não usa `_mapLicitacoes`.
//   **Ação:** revisar TTL, tamanho e pontos de uso; invalidar em escrita.
//
// - [ ] **C28 — `LOGS` sem expurgo.**
//   `listarLogs` (`mdusuarios.js:176`) devolve a aba inteira.
//   **Ação:** expurgo por idade + filtro/limite no servidor.
//
// - [ ] **C29 — Tabela sem paginação + CDNs sem SRI.**
//   `renderTabela` monta todo o HTML; libs vêm de CDN.
//   **Ação:** paginação/virtualização e SRI (ou bundle local).
//
// - [ ] **C30 — Dupla leitura no filtro por data.**
//   `filtrarRegistrosLicitados` chama `listarRegistrosLicitados` de novo.
//   **Ação:** filtrar a lista já carregada no cliente.
//
// - [ ] **C40 — `infra_abas` valida só a quantidade de colunas.**
//   A reestruturação manteve 59 colunas, então o teste não detecta ordem/nomes.
//   **Ação:** comparar os cabeçalhos esperados (ou as colunas críticas) no contrato.
//
// ## P3 — Governança e higiene
//
// - [ ] **C31 — `executeAs: USER_ACCESSING` + `access: ANYONE` + planilha compartilhada.**
//   Qualquer usuário edita a planilha direto, fora do SIGAS.
//   **Ação:** revisar modelo de acesso e documentar.
//
// - [ ] **C32 — Sem `SheetProtection`.**
//   **Ação:** proteger `LOGIN.SENHA`, `LOGS` e colunas calculadas.
//
// - [x] **C33 — Credencial e backups na pasta.**
//   `.clasprc.json` e `backup/` agora estão no `.gitignore` (20/10/2026); a
//   credencial continua local de propósito e nunca deve ser versionada.
//
// - [~] **C34 — Artefatos Node no projeto.**
//   `package.json`, `package-lock.json` e `node_modules/` estão ignorados no Git,
//   mas ainda existem na pasta local (só o `test-router.js` os usa).
//
// - [ ] **C35 — Backups sem retenção.**
//   `backup/` está fora do Git, mas cresce sem expurgo; `testeSisitema.js` é
//   duplicado com erro de digitação.
//   **Ação:** política de retenção e remoção do duplicado.
//
// - [ ] **C36 — Tabela de arquivos do `Agents.js` desatualizada.**
//   Diz “cinco abas” e versões antigas.
//   **Ação:** atualizar após C14.
//
// - [ ] **C37 — Funções sem chamador.**
//   `renovarSessao`, `avaliarSessaoLinha` e `removerFotoUsuario` não são chamadas
//   por HTML nem pelo server.
//   **Ação:** remover ou documentar como API.
//
// - [ ] **C38 — PDFs dependem de CDN e do logo no DOM.**
//   Sem `jspdf`/`autotable`, o botão falha; o logo é rasterizado do SVG da sidebar.
//   **Ação:** avaliar bundle local e fallback de logo.
//
// - [ ] **C41 — Novas colunas sem uso no sistema.**
//   `DOC JUSTIFICATIVA` (41) e `PROXIMA COBRANÇA` (42) existem na aba, mas não têm
//   campo/UI. **Ação:** confirmar se são manuais ou se precisam de tela/relatório.
//
// ---
//
// ## Histórico de execução
//
// | Data | Agente | O que foi feito | Próximo |
// |---|---|---|---|
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | v1 criada; `.claspignore` + `skipSubdirectories`; regra §1.3 no `Agents.js`; espelho `sigasMemory.js` | C01 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C01 corrigido (`COL_LIC_CONSUMIDOR + 1`); falta validar no Apps Script | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | BDPROCESSOS realinhada (41/42, bloco +2, Em Breve 4/5 removidas); BDLICITAÇÕES conferida (20); payload ajustado | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C01 validado no Apps Script (infra_abas OK; push 15 arquivos; versão 444); diagnosticada falha proc_agreg em 12 linhas (C42) | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | Decisão: erros de dados (C42/avisos) deferidos para atualização manual; testes mantidos; foco em lógica/front-end | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C02 implementado: exigirSessao + FUNCOES_ESCRITA_COM_GUARD; 14 escritas protegidas; testeSistema v1.1 e diagnosticos v4.4 (sess_guard) | Validar C02 no editor |
//
// ## Definição de pronto (por item)
//
// - Código alterado e publicado em nova versão.
// - `diagnosticarSistema()` sem falhas (avisos justificados).
// - Fluxo afetado testado manualmente + PDF gerado quando aplicável.
// - Item marcado `[x]`, histórico atualizado, `sigasMemory.js` regenerado.
// - `Agents.js` e contratos de `diagnosticos.js` atualizados no mesmo ciclo.
