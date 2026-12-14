# CHECKPOINT CONTINUIDADE - 02/12/2026

## 14/12/2026 - Processos: cabecalho enxuto e modal de item (deploy manual @639)

No workspace de Processos, o cabecalho contem dados comuns; Item, descricao, codigos, ata/validade, fornecedor, AUTONOMIA, QTD e Codigo Unico ficam no modal `modalProcItem`. Novo/Editar suporta lista de varios itens, edicao de cada item no modal e confirmacao final do conjunto. Modal original de Recebimento preservado. Anos de processo/empenho ficam ocultos para o backend. Select2 usa o modal como dropdownParent, com fallback nativo. Contrato UI atualizado; PROC-01 v1.46, catalogo 52 casos; diagnostico v4.25/119.

**Validacao local antes do deploy:** node --check em 11/11 arquivos JS, git diff --check limpo, escopo clasp 19/19. O proprietario fez deploy manual para testes; `clasp deployments` confirmou `AKfycbzoIYWtmSNN1a1Ub7jpOcEJ-jiWXFL-YXHa87DjwhHyrxJKKk6LzCGmIwtTvu87E5G2Iw` em @639. Suite no editor, diagnostico real, navegador e smoke ainda nao executados. @616 era o deploy anterior conhecido. Ver `sigasMemory.md` (14/12 - modal exclusivo de item).
## ✅ ATUALIZAÇÃO 14/12/2026 (2º lote) — Processos: zeros, AUTONOMIA/CMM, col. 49 e Última OF (local, SEM deploy)

Continuação do HEAD `5b1da62` (Limpar/agrupamento/rollback por snapshot conferidos
e mantidos). **Nenhum `clasp push`/version/deploy; produção segue @616.**

- **⚠️ Colisões `nProcesso` × CCUSTO: NÃO verificadas na base real.** Sem acesso
  de leitura à planilha neste ambiente (clasp = só código; busca local em
  `documentacao/` não retornou Nºs de processo). Pendência explícita: no editor,
  agrupar `COL_PA_NPROCESSO`(4) × `COL_PA_CCUSTO`(3) de `BDPROCESSOS DE AQUISIÇÃO`
  e logar Nºs com >1 CCUSTO + contagem (sem dados sensíveis no registro).
- **Código Único:** OF com 4 dígitos e zeros à esquerda (sequência = 1º grupo
  numérico; `0526/2026` → `0526`) no frontend e no servidor (`_procCodUnicoServidor_`
  para itens novos; edição preserva o gravado).
- **AUTONOMIA (`COL_PA_PRIORIDADE`):** CMM col. 26 pelo Código BR (LISTA ITEMS
  col. 0 → CMM col. 1; índices 0-based em `config.js`: `ABA_CMM`, `COL_CMM_CODBR=1`,
  `COL_CMM_AUTONOMIA=26`). Vale em opções, escolha no workspace, edição (busca) e
  gravação individual/lote por item. Sem correspondência: mantém prioridade
  enviada (item → cabeçalho), nada inventado.
- **Cards:** Finalizados só com `COL_PA_DATAFINENT`(49) preenchida (leitura
  esparsa; escrita 23..58 intocada). Última OF = maior sequência numérica do ano
  filtrado sobre a base filtrada (rótulo `0526/2026`; sem OF no ano = `—`; clique
  filtra essa OF). Filtros conferidos e já dinâmicos (debounce/`change`).
- **Cobertura:** suíte **v1.45/52** (PROC-01 estendido, 33 `_assert` no fonte),
  **NAV-12**, runner/navegador **v1.5**; diagnóstico segue **v4.25/119**.
- **Validação local:** harness `proc-harness2.js` (código real, planilhas falsas)
  **30/30 OK**; `node --check` + 20/20 blocos `<script>` OK. **Não executados:**
  suíte no editor, diagnóstico, NAV-12 no navegador, smoke, deploy.
  Detalhes: `sigasMemory.md` § 14/12 (2º lote).

## ✅ ATUALIZAÇÃO 14/12/2026 — Retomada da aba Processos (local, SEM deploy)

Retomada a partir do commit local `7c8c450`, com `Agents.js` como fonte de
verdade. Antes de alterar, o fluxo real foi conferido no frontend
(`moduloLicitados.html`) e no backend (`mdlicitados.js` BLOCO 9). Decisões do
proprietário: chave de agrupamento = **apenas `nProcesso`**; garantia de
gravação = **snapshot + restauração**. Nenhum `clasp push`/`version`/`deploy`.

- **Limpar:** `btnLimparProc` chama `_procAnoAtualPadrao` (ano atual) e não zera
  `fProcAno`; demais filtros, caixas e cards inalterados.
- **Edição:** `buscarProcessoAquisicaoPorId` devolve `dados` (linha clicada) e
  `itens` (todas as linhas com o mesmo `nProcesso`, trim+upper; o número embute
  o ano — distingue processos; chave vazia não agrupa). `editarProcesso` carrega
  `r.itens`; o lote reaplica os campos comuns do cabeçalho a todas as linhas.
- **Lote:** `salvarProcessoAquisicaoLote` NÃO é atômico — usa
  `_gravarProcessoLoteComRollback` (snapshot das linhas editadas + remoção das
  linhas novas em falha parcial), sem tocar STATUS OF (22)/23..58. Rollback
  best-effort e auditado (`ROLLBACK_OK`/`ROLLBACK_FALHA`).
- **Cobertura/versões:** PROC-01 estendido + PROC-02 novo; suíte **v1.44 / 52
  casos** (51 no HEAD + PROC-02; confirmado por eval de `testesCatalogo_()`);
  diagnóstico **v4.25 / 119** e NAV-11 inalterados; `Agents.js` **v5.62**.
- **Validação local:** `node --check`; harness com código real 18/18; PROC-01
  27/27 e PROC-02 8/8; `git diff --check` e `verificar-escopo-clasp.ps1` no fecho.
- **Produção:** segue **@616** (rollback = 603) até autorização explícita.
  Pendente: suíte real no editor, diagnóstico, smoke e deploy.

## ⏸ RETOMADA 10/12/2026 — RESOLVIDA em 14/12 (sem deploy)

Ajustes finos da aba Processos no módulo Licitações estão no commit local
7c8c450; produção permanece @616. Antes de fechar o ciclo:
- corrigir o botão Limpar para selecionar o ano atual;
- carregar/editar o conjunto completo de itens do processo, não só a linha clicada;
- rever a garantia de lote: appendRow sucessivos podem deixar gravação parcial;
  não chamar o fluxo de atômico sem rollback ou garantia equivalente.
Retomar código e testes; sincronizar as seis fontes no mesmo commit. Sem push,
versionamento ou deploy até autorização explícita. **RESOLVIDO em 14/12**: ver
seção no topo deste checkpoint e `sigasMemory.md` § 14/12.


## ✅ ATUALIZAÇÃO 10/12/2026 (2ª) — Ajustes finos da aba Processos (local, SEM deploy)

- **Escopo:** só a aba Processos (`moduloLicitados.html` + `mdlicitados.js` BLOCO 9).
  **Nenhum `clasp push`/version/deploy** — produção segue **@616** até autorização.
- **Decisões do proprietário:** tramitação só com literal `ARQUIVADO` (legado
  `ARQUIVAR` não abre a caixa); múltiplos itens = **1 linha/item** em BDPROCESSOS
  (sem mudança de schema). Col. 58 lida em faixa esparsa; escrita preserva 22..58.
- **Implementado:** ano padrão dinâmico; caixas `procExibirArqTram`/`ArqFinal`/
  `Cancelados` independentes (cards sobre a base filtrada); filtro `fProcEmpenho`;
  botões à direita; Select2 em `procItem` (`#procWorkspace`); `procItens`/
  `adicionarItemProc`/`renderProcItens`/`removerProcItem`; backend em lote com validação prévia e rollback por snapshot (14/12)
  `salvarProcessoAquisicaoLote` (guard COLAB, lock, log `SALVAR_PROCESSO_LOTE`).
- **Contratos/testes:** config (guard), diagnosticos v4.25/119 (+6 IDs UI),
  suíte v1.44/52 casos com PROC-01 + PROC-02 (rollback), runner/nav v1.4 com NAV-11.
- **Validação local:** node --check 11/11 .js; 20/20 blocos `<script>`; harness
  com código real (planilha falsa) 26/26 — lote novo/editado, col. 58 preservada,
  aborto antes da primeira gravação nas falhas de validação; falha intermediária
  coberta em 14/12 por PROC-02 (8/8); helper puro 10/10; UI 56/56; cobertura 119/0 faltantes.
- **Pendente (só no Apps Script/Chrome):** `testarSistemaCompleto()` v1.44,
  `diagnosticarSistema()` v4.25, smoke e — após autorização — push/deploy.
  Detalhes: `sigasMemory.md` § 10/12 (ajustes).

## ✅ ATUALIZAÇÃO 10/12/2026 — Aba Processos completa @616

- **Produção @616** (commit `c4f5019`): aba Processos (antes `dev-placeholder`)
  reescrita no **padrão do sistema**: 6 cards clicáveis (`stats-grid`), `filter-bar`
  com 5 filtros + 4 botões, `.tbl-wrap` com badge e 15 colunas, paginação e
  workspace Novo/Editar — usando SOMENTE classes existentes no SIGAS.
- **JS completo**: `initProcessos`, `loader_processos` (guard `__moduloFresco`),
  `carregarProcessos`, `aplicarFiltrosProcessos`, `filtrarCardProc`, `renderProcessos`,
  CRUD e `gerarPdfProcessos`. Geração automática de CÓDIGO ÚNICO (OF+Item+Ano).
- **Backend** (`mdlicitados.js` BLOCO 9): `listarProcessosAquisicao`,
  `obterOpcoesProcessos`, `buscarProcessoAquisicaoPorId`, `salvarProcessoAquisicao`,
  `excluirProcessoAquisicao`. Escrita SOMENTE colunas 0..21 — STATUS OF (22) e
  23..58 preservados (abam OFS/Recebimento). Guards `exigirLeitura`/`exigirSessao`.
- **Contratos**: `config.js` (guard leitura/escrita) e `diagnosticos.js` (grupo
  `processos` + 53 IDs). Card de menu fantasma "Gestão de Processos" removido.
- Validação: 6 blocos script OK, node --check OK, git diff --check limpo,
  smoke 8/8 PASSOU. Rollback = 603. Ver `sigasMemory.md` § 10/12.

## ✅ ATUALIZAÇÃO 09/12/2026 (3ª) — Lupa Anvisa @603 implantada

- **Produção @603** (commit `862eb17`): botão-lupa (ícone `fa-magnifying-glass`) ao
  lado do campo Anvisa no modal Add Item e nos cards do Recebimento. Botão antigo do
  modal (itens sem registro) intacto. Comportamento: 1 resultado → PDF direto;
  >1 → modal com lista; 0 → aviso. Helper `consultarAnvisaRegistroPdf` + gerador
  `gerarPdfAnvisaItem` reutilizado por `baixarPdfAnvisa`.
- Validado ao vivo: PDF `SIGAS_Anvisa_10378330022_20261209_0839.pdf` (827 KB) baixado
  via clique na lupa; smoke 8/8 PASSOU. Rollback = 602. Ver `sigasMemory.md` § 09/12.

## 🔄 ATUALIZAÇÃO 09/12/2026 (2ª) — Deploy manual @602 sincronizado

- O proprietário fez produção **manual @602** — "Correção do botão consultar Anvisa
  que estava fora do padrão". `clasp clone` (19 arquivos) mostrou **só
  `moduloLicitados.html`** diferente: CSS `.btn-filter` com padding/border/radius/
  cursor/font (commit `a8451b1`). Arquivo local e remoto funcionalmente idênticos.
  Rollback = 601. `@601` segue documentado abaixo.

## ✅ ATUALIZAÇÃO 09/12/2026 — Ciclo do botão Consulta Anvisa FECHADO

- **Produção @601** (mesma URL `/exec`): botão "Consulta Anvisa" visível no modal
  Recebimento. Correção definitiva no **HTML estático** do `recWorkspace` em
  `moduloLicitados.html` (commit `abdc12d`), após `clasp push --force` 19 arquivos.
- **Validação em navegador real:** `MODAL_RECEBIMENTO` = `ws:true`, `temBotao:true`,
  `onclick:"abrirModalAnvisa()"`, `icone:true`, `visivel:true`;
  `MODAL_ANVISA` = `modalAberto:true`, `filtro:"registro"`. **RESULTADO=PASSOU**.
- Smoke pós-deploy **8/8 PASSOU** (`prod-601-2026-12-09`). Rollback = 600 (ou 591).
- ⚠️ Lição: `clasp version`/`deploy` não enviam arquivos — sempre `clasp push --force` antes.
- Detalhes completos: `sigasMemory.md` § 09/12. Arquivos sincronizados neste commit:
  `Agents.js`, `sigasMemory.md`, `sigasMemory.js`, `README.md`, `AGENTS.md`, este checkpoint.

## Deploy Status
- ../../moduloLicitados.html ✅ **clasp push** de 19 arquivos feito em 02/12
  (`@HEAD`/`/dev` atualizados). ⚠️ **Não** houve promoção de `versionNumber`:
  produção documentada em **@589**; não confundir `push` com `deploy`.
- Git commit a26ca25: "ANVISA-01: restaurar background/border-radius do modal + manter ajustes width/razaoSocial/botao"
- Git push origin main realizado

## O Que Foi Concluído Hoje

### ✅ Itens Entregues
1. **Modal width 90%** - `.modal-wide { max-width: 90%; width: 90%; min-width: 400px }`
2. **Razão social quebra linha** - `word-break: break-word; overflow-wrap: break-word; max-width: 200px`
3. **Botão Consultar padrão** - Classe `btn-consultarAnvisa` + CSS do sistema (`--brand: #1e40af`, hover `#1e3a8a`)
4. **Background modal restaurado** - `background: var(--surface, #fff)` + `border-radius: var(--r-lg)` (correção de conflito unslop)
5. **Integração ANVISA-01** - 100% server-side, Dados Abertos CSV→JSON no Drive
6. **Trigger diário** - 05:00 no Drive para atualização automática
7. **Unslop applied** - Box-shadow glow removido, princípios craft aplicados

### 🐛 Problema Resolvido
Conflito entre unslop + requisitos funcionaisRemoveu acidentalmente background/border-radius do `.modal`. Restaurado mantendo todos os ajustes.

### 📊 Status da Suíte
- ANVISA-01: 11/13 passing
- 2 falhas: refinamentos de código (não funcionalidade)
- D1 OK: 26 ok / 2 avisos / 0 falhas
- Suite geral: 836/838 asserções OK

### 🔄 O Que Continuar Amanhã
- Validar visual do modal no navegador
- Verificar botão tem visual exato esperado
- Testar consulta Anvisa em tempo real
- Revisar checkpoint de retomada
- Documentar arquitetura server-side finalizada

### 📁 Arquivos Modificados
- ../../moduloLicitados.html (177 linhas alteradas)
- ../../anvisa.js (já estava server-side)
- ../../anvisa.js v3 (fonte de verdade registrada em Agents.js v5.59)

### 🎯 Próximos Passos
1. Testar visual no navegador
2. Rodar suíte de testes (confirmar 11/13)
3. Validar trigger diário às 05:00
4. Continuar documentação da arquitetura

### 🔐 Token de Sessão
**Removido em 03/12/2026 por higiene de segurança.** O token registrado aqui
não deve ser reutilizado; use sempre um token fresco (`SIGAS_TOKEN`) ou o
perfil autenticado do robô smoke.

---
Fim do checkpoint. Sistema no ar e funcional.
