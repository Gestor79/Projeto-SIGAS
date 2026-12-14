// === SIGAS MEMORY - ESPELHO DE sigasMemory.md ===============================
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
// Gerado por gerar-espelho-memoria.ps1 - mesmo conteudo do .md, linha a linha.
// ============================================================================
//
// # SIGAS — Memória de Correções
//
// ## 14/12 - Processos: cabecalho enxuto e modal exclusivo de item (deploy manual @639)
//
// O workspace de Novo/Editar Processo agora mantem no cabecalho somente os dados comuns. Item/descricao, BR, codigo de licitacoes, ata, validade, fornecedor, AUTONOMIA, QTD e Codigo Unico ficam em `modalProcItem`. Add Item abre o modal; o item entra na lista do workspace e so e gravado ao confirmar o processo. Na edicao, o conjunto completo continua carregado; cada linha abre o modal preenchido e salva a alteracao no snapshot antes da gravacao final. Itens ja gravados nao podem ser removidos nesse workspace. O modal original de Recebimento foi restaurado/preservado; `procAnoProcesso` e `procAnoEmpenho` seguem ocultos para o backend. Select2 usa `dropdownParent: #modalProcItem` e mantem o fallback nativo.
//
// - Contrato UI e criterios PROC-01 atualizados; suite v1.46, catalogo de 52 casos; diagnostico continua v4.25/119 funcoes.
// - Deploy manual feito pelo proprietario para testes: `clasp deployments` confirmou o deployment `AKfycbzoIYWtmSNN1a1Ub7jpOcEJ-jiWXFL-YXHa87DjwhHyrxJKKk6LzCGmIwtTvu87E5G2Iw` apontando para **@639** (descrição: “Implantação manual feita pelo usuario”). Esta confirmação prova o registro do deployment, não a validação funcional.
// - Concluido localmente: `node --check` em 11/11 arquivos JS, `git diff --check` limpo e `verificar-escopo-clasp.ps1` 19/19 antes do deploy. Suite no editor, diagnostico real, navegador e smoke ainda nao executados. @616 é o deploy anterior conhecido; nao foi criada outra versao/deployment durante o registro desta atualizacao.
// ## ✅ 14/12 (2º lote) — Processos: zeros, AUTONOMIA/CMM, Finalizados (col. 49) e Última OF (LOCAL, sem deploy)
//
// Continuação do HEAD `5b1da62` (Limpar/agrupamento por `nProcesso`/rollback por
// snapshot **não** foram reimplementados). **Nenhum `clasp push`/version/deploy.**
// Itens 2 e 6 do pedido são **uma regra só**: `COL_PA_PRIORIDADE` = AUTONOMIA da CMM.
//
// - **⚠️ Pendência de verificação (colisões):** se o mesmo `nProcesso` aparece em
//   CCUSTOs diferentes na base real **não foi verificado** — neste ambiente não há
//   acesso de leitura à planilha (clasp sincroniza só código; sem credencial
//   Sheets/API). Método usado: busca local em `documentacao/` por Nºs de processo
//   (nenhum encontrado) — evidência insuficiente para a base inteira. Para
//   confirmar no editor (somente leitura, colar e rodar): abrir
//   `BDPROCESSOS DE AQUISIÇÃO`, agrupar as colunas `COL_PA_NPROCESSO` (4) ×
//   `COL_PA_CCUSTO` (3) e logar os Nºs com >1 CCUSTO e a contagem. Até lá, o
//   agrupamento segue só por `nProcesso` (decisão de 14/12).
// - **Código Único com zeros:** OF sempre com **4 dígitos** (`0042`), sequência =
//   primeiro grupo numérico da OF gravada (`0526/2026` → `0526`; formato histórico
//   `0042462026` = OF+item+ano; regra do `_codKey`). Frontend (`_procCodUnicoDe`,
//   `atualizarCodUnico`) e servidor (`_procCodUnicoServidor_`, itens novos no lote
//   e no salvar individual) — nunca via `Number`. Edição preserva o código gravado.
// - **AUTONOMIA/CMM:** constantes novas `ABA_CMM='CMM'`, `COL_CMM_CODBR=1`,
//   `COL_CMM_AUTONOMIA=26` (0-based, como `COL_LI_CODIGO_BR=0`). Cruzamento:
//   descrição do item → BR na LISTA ITEMS (col. 0) → CMM (BR col. 1 → autonomia
//   col. 26), com helpers `_procMapasAutonomia_`/`_procAutonomiaDoItem_` no
//   servidor. Aplicado em `obterOpcoesProcessos` (opção traz `codigoBR` real +
//   `autonomia` — o CODIGO da ata não é mais vendido como BR), `aoEscolherItemProc`
//   (preenche `procAutonomia`), snapshot por item (`autonomia` na tabela) e
//   gravação (precedência CMM → prioridade do item → cabeçalho; sem
//   correspondência mantém o enviado, nada inventado). `buscarProcessoAquisicaoPorId`
//   devolve a autonomia da CMM na edição quando há correspondência.
// - **Card PROCESSOS FINALIZADOS:** só `COL_PA_DATAFINENT` (49) preenchida
//   (`_procEhFinalizado_`; leitura esparsa da col. 49, escrita intocada). Saiu a
//   definição antiga por status geral/tramitação/status final (as caixas de
//   ocultos seguem independentes).
// - **Card ÚLTIMA OF:** maior **sequência numérica** da OF no ano filtrado
//   (`fProcAno`; sufixo da OF ou `anoProcesso` como fallback), comparação
//   numérica com rótulo formatado (`0526/2026`); sem OF no ano ⇒ `—`. Clique
//   filtra as linhas dessa OF. Helpers puros `_procParseOF_`/`_procUltimaOF_`.
// - **Filtros dinâmicos:** já eram (texto/empenho: `input` + debounce 300ms;
//   CCUSTO/ano/caixas: `change`) — conferido no `initProcessos`, nada a corrigir;
//   travado no PROC-01. Limpar segue restaurando o ano atual (14/12).
// - **Cobertura:** suíte **v1.44 → v1.45** (52 casos, sem caso novo), `PROC-01`
//   estendido (33 `_assert` no fonte); runner/navegador **v1.5** com **NAV-12**;
//   diagnóstico segue **v4.25/119** (nenhuma função pública nova).
// - **Validação local (sem Apps Script/Chrome):** harness `proc-harness2.js` com
//   código real e planilhas falsas (LISTA/CMM/BDPROCESSOS): **30/30 OK** —
//   zeros (incl. OF `0526/2026`), mapas CMM (direto, via LISTA, sem
//   correspondência), `listar` com col. 49, lote novo (3 itens: BR direto,
//   BR corrigido via LISTA, fallback), edição preservando 22..58/col. 49 e
//   helpers NAV-12 (+ regressão NAV-11). `node --check` e 20/20 blocos
//   `<script>` OK no fecho. **Não** executados: suíte no editor, diagnóstico,
//   NAV-12 no navegador, smoke e deploy (produção segue **@616**).
//
// ## ✅ 14/12 — Retomada da aba Processos: 3 pendências corrigidas (LOCAL, sem deploy)
//
// Ponto de retomada de 10/12 (commit local `7c8c450`; produção **@616**) encerrado
// neste ciclo. **Nenhum `clasp push`/`version`/`deploy` foi executado.** Decisões do
// proprietário nesta retomada: chave de agrupamento = **apenas `nProcesso`**;
// garantia de gravação = **snapshot + restauração**.
//
// 1. **Limpar:** `btnLimparProc` não zera mais `fProcAno`; chama
//    `_procAnoAtualPadrao`, que cria/seleciona o ano atual (`new Date().getFullYear()`).
//    Demais filtros, caixas e cards seguem o comportamento de 10/12.
// 2. **Edição de todos os itens:** `buscarProcessoAquisicaoPorId` devolve a linha
//    clicada em `dados` e **todos** os itens com o mesmo `nProcesso` em `itens`
//    (trim + upper). O Nº do Processo já embute o ano (`5800.0000.2026`; ver
//    `atualizarAnoProc`), logo distingue processos diferentes; se a chave estiver
//    **vazia, não agrupa** (devolve só a linha clicada). `editarProcesso` monta
//    `procItens` a partir de `r.itens` (clicado primeiro, único não-removível); o
//    lote reaplica os campos comuns do cabeçalho a todas as linhas — coerência mantida.
// 3. **Falha parcial no lote:** `salvarProcessoAquisicaoLote` **não é transação
//    atômica** (Apps Script não oferece). Passou a usar
//    `_gravarProcessoLoteComRollback(sh, novos, edicoes, snapshot, linhaOriginalFim, ator, logFn)`:
//    valida tudo antes de gravar, tira snapshot das linhas editadas (com STATUS OF
//    22 e 23..58) e, se qualquer `appendRow`/`setValues` falhar, restaura as edições
//    já feitas e remove as linhas novas (`deleteRows` desde a última linha original).
//    Rollback **best-effort** e auditado (`ROLLBACK_OK`/`ROLLBACK_FALHA`); colunas
//    22..58 não são alteradas pela gravação nem pela restauração.
// - **Cobertura:** PROC-01 estendido (Limpar/agrupamento/chave vazia/rollback no
//   source) + caso novo **PROC-02** (planilha falsa, falha na 2ª escrita: 1 edição
//   restaurada, 3 linhas novas removidas, snapshot completo regravado). Suíte
//   **v1.44 / 52 casos** — **51** no HEAD + PROC-02 (confirmado por eval de
//   `testesCatalogo_()`: 52 entradas, 52 IDs únicos).
//   Diagnóstico segue **v4.25 / 119** e NAV-11 (inalterados, sem evidência p/ bump).
// - **Validação local:** `node --check`; harness com código real **18/18**; suíte
//   `PROC-01` **27/27** e `PROC-02` **8/8**; `git diff --check` e escopo do clasp no fecho.
// - **Pendente (sem autorização):** suíte real no editor, diagnóstico v4.25, smoke e
//   deploy. Produção permanece **@616**; rollback = 603.
// ## ✅ 10/12 — Ajustes finos da aba Processos (implementado LOCAL, sem deploy)
//
// - **Escopo:** somente a aba **Processos** de `moduloLicitados.html` + backend
//   correspondente (`mdlicitados.js` BLOCO 9). Nenhum módulo/card novo.
//   **Nenhum `clasp push`/version/deploy foi executado** — produção segue **@616**
//   até autorização explícita do proprietário.
// - **Decisões confirmadas pelo proprietário (10/12):** (1) tramitação conta como
//   arquivado **somente** com o literal `ARQUIVADO` (o legado `ARQUIVAR` do select
//   continua valendo nos cards antigos, mas não abre a caixa); (2) múltiplos itens
//   = **1 linha de BDPROCESSOS por item** (sem mudança de schema — mesmo modelo de
//   Licitações em lote e Recebimento, chave `CODUNICO` por linha).
// - **Filtros:** ano inicia no **ano atual dinâmico** (`_procAnoAtualPadrao`,
//   `new Date().getFullYear()`; opção criada se o ano não existir na base);
//   novo filtro **EMPENHO** (`fProcEmpenho`, parcial + debounce 300ms, na limpeza);
//   3 caixas independentes ocultas por padrão — tramitação `ARQUIVADO`
//   (`procExibirArqTram`), `COL_PA_STATUSFINAL` (58) `ARQUIVADO`
//   (`procExibirArqFinal`), status geral `CANCELADO` (`procExibirCancelados`) —
//   helper puro `_procRegistroOculto(r, …)` (NAV-11): nenhuma caixa abre o grupo
//   da outra. **Cards calculados sobre a base filtrada** (texto/ano/empenho +
//   caixas), padrão Licitações: desmarcar uma caixa remove o grupo dos totais e
//   da lista ao mesmo tempo. Botões Filtrar/Limpar/Gerar Relatório/Novo Processo
//   alinhados à direita (`justify-content:flex-end; margin-left:auto`).
// - **Item/Descrição com Select2:** `procItem` inicializado por `_procSelect2Item`
//   (padrão SIGAS, fallback `<select>` nativo sem CDN) com
//   `dropdownParent: #procWorkspace` ao abrir Novo/Editar. Código Único passou a
//   usar o item real de `procOpcoes.itens` (antes usava o índice do select).
// - **Múltiplos itens:** `procItens` + `adicionarItemProc`/`renderProcItens`/
//   `removerProcItem` no workspace (`#procItensWrap`, botão "Add Item" — padrão
//   `licItens`/`recItens`). Na edição, o item gravado entra como 1º da lista e
//   não é removível no workspace (exclusão só pela lista); itens novos viram
//   linhas novas do mesmo processo. Gravação server-side em lote, com validação prévia e rollback por snapshot em falha parcial (14/12):
//   `salvarProcessoAquisicaoLote(dados, itens, token)` — valida **todos** os itens
//   antes de escrever, 1 `appendRow`/edição por item, IDs sequenciais
//   (`_proximoIdDeValores`), guard `exigirSessao(PERMISSAO_COLAB)`, lock 60s e 1
//   log `SALVAR_PROCESSO_LOTE`. O `salvarProcessoAquisicao` individual foi mantido.
// - **Coluna 58 OF/Recebimento:** leitura de `STATUSFINAL` em **faixa esparsa de
//   1 coluna** (`_procStatusFinalPorLinha_`) — a largura de escrita segue 23
//   (`_procLargura_()`), e a edição (individual e em lote) copia e regrava a
//   linha original a partir da col. 22, **preservando 23..58 sem tocar**.
// - **Contratos/testes:** `config.js` (lote em `FUNCOES_ESCRITA_COM_GUARD`),
//   `diagnosticos.js` **v4.25** (grupo `processos` com 6 funções; contrato de
//   **119**; +6 IDs de UI no `_dgContratoUi`), suíte **v1.44 / 52 casos** com
//   **PROC-01** (cobre as 6 funções de Processos — estavam sem cobertura; trava do
//   `AMB-01` corrigida de 113 para 119) e **PROC-02** (rollback; 51 no HEAD),
//   runner/navegador
//   **v1.4** com o caso **NAV-11** (lógica real de `_procRegistroOculto`).
// - **Validação local (sem Apps Script):** `node --check` OK nos 11 `.js`;
//   20/20 blocos `<script>` compilam; harness Node com o código REAL extraído
//   (planilha falsa): lote novo/editado, preservação da col. 58, aborto antes da primeira gravação nas falhas de validação
//   sem gravação (inválido/duplicado/id inexistente/sem sessão) e 10/10 do
//   helper puro — **26/26 OK**; contrato de UI 56/56 IDs presentes; cobertura
//   estática 119 com 0 faltantes. `git diff --check` e escopo do clasp no fecho.
// - **Pendente:** suíte real no editor (`testarSistemaCompleto()` v1.44) +
//   `diagnosticarSistema()` v4.25 + smoke — só rodam no Apps Script/Chrome, e o
//   deploy depende de autorização explícita (push `--force` antes de version).
//   As três pendências desta seção foram corrigidas em 14/12 (§ no topo).
//
// ## ✅ 10/12 — Aba Processos COMPLETA no padrão do sistema (@616)
//
// - **Requisito:** implementar a aba **Processos** (já existia como `dev-placeholder`
//   em `moduloLicitados.html`) tratando da aba **BDPROCESSOS DE AQUISIÇÃO**, seguindo
//   **rigorosamente o padrão do sistema** (não criar módulo novo nem card no menu).
// - **Erro anterior corrigido:** a implementação anterior usava classes que NÃO existem
//   no sistema (`.processos-cards`, `.table-responsive`, `.filtro-grupo`, `btn-secondary`)
//   e não tinha NENHUM JavaScript (`loader_processos` ausente) — por isso ficou tudo
//   "bugado"/invisível e a tabela vazia.
// - **Frontend (`moduloLicitados.html`, padrão idêntico a Licitações/Recebimento):**
//   - 6 cards clicáveis (`stats-grid` → `.stat-card` com `setCard` no render): Enviados
//     (sem retorno), Retornados (sem OF), c/ OFS, Finalizados, c/ Baixa Autonomia
//     (≤3 meses, sem retorno), Última (7 dias);
//   - `filter-bar#filterBarProcessos` com C. CUSTO, Nº DO PROCESSO, DESCRIÇÃO,
//     FORNECEDOR, ANO PROCESSO + botões `.btn-filter` (Filtrar), `.btn-clear` (Limpar),
//     `.btn-pdf` (Gerar Relatório), `.btn-receber` (Novo Processo);
//   - `.tbl-wrap` com `tbl-head` + `badge-count#countProcBadge`, tabela 15 colunas,
//     `.dots-row` no loading, `action-cell` com btn-edit/btn-del, paginação;
//   - workspace `#procWorkspace` (Novo/Editar) com os 22 campos editáveis + geração
//     automática de CÓDIGO ÚNICO (OF + Item + Ano) e ANO PROCESSO/ANO EMPENHO;
//   - JS: `initProcessos`, `window.loader_processos` (guard `__moduloFresco`),
//     `carregarProcessos`, `aplicarFiltrosProcessos`, `filtrarCardProc`, `renderProcessos`,
//     paginação, CRUD, `gerarPdfProcessos`. Escrita escondida para CONVIDADO (`podeEditar`).
// - **Backend (`mdlicitados.js`, BLOCO 9):** `listarProcessosAquisicao`,
//   `obterOpcoesProcessos`, `buscarProcessoAquisicaoPorId`, `salvarProcessoAquisicao`,
//   `excluirProcessoAquisicao`. Leitura colunas 0..22 (STATUS OF só para exibição);
//   escrita **somente 0..21**, preservando STATUS OF (col 22, aba OFS) e 23..58
//   (entrega/OFs). Guard `exigirLeitura` (leitura) e `exigirSessao(PERMISSAO_COLAB)`
//   (escrita) + `_executarComLock(60000)` + `_gerarProximoId` + `registrarLog`.
// - **Contratos:** `config.js` (guard leitura/escrita), `diagnosticos.js` (grupo
//   `'processos'` + 53 IDs da UI em `_dgContratoUi`). Card "Gestão de Processos"
//   adicionado por engano no `menuPrincipal.html` foi **removido**.
// - **Deploy:** `clasp push --force` 19 arquivos + versão **@616** (mesmo `/exec`).
// - **Validação:** 6 blocos `<script>` OK, `node --check` OK em 8 .js, `git diff --check`
//   limpo, 53 IDs do contrato presentes, guards OK, smoke 8/8 PASSOU.
//
// ## ✅ 09/12 — Lupa Consulta Anvisa ao lado do campo Anvisa (@603)
//
// - **Requisito:** ao adicionar itens no Recebimento, cada item tem campo **Anvisa**;
//   acrescentar ao lado um botão **só com lupa** para consultar o registro exibido. Itens
//   **sem** registro salvo mantêm o botão antigo "Consulta Anvisa" do modal Recebimento
//   (inalterado); a nova lupa é **desabilitada** quando o campo está vazio.
// - **Comportamento adaptativo definido com o proprietário:**
//   - **1 resultado** (caso esperado) → loading (`showLoading`) + **gera e baixa o PDF**
//     direto, sem abrir o modal;
//   - **>1 resultado** → abre o modal Consulta Anvisa com a lista para o usuário escolher
//     qual PDF baixar;
//   - **0 resultado** → aviso "Registro não encontrado na base Anvisa".
// - **Implementação em `moduloLicitados.html` (commit `862eb17`):**
//   - CSS `.anvisa-field` + `.btn-anvisa-lupa` (azul `--brand`, hover, disabled);
//   - helper `consultarAnvisaRegistroPdf(registro)` — valida vazio, `showLoading`, chama
//     `anvisaConsultarRegistros({ registro: v }, tokenAtual)`, decide PDF/lista/aviso;
//   - gerador de PDF extraído para `gerarPdfAnvisaItem(it)` — `baixarPdfAnvisa(i)` e a lupa
//     reutilizam a **mesma** lógica (sem duplicar código);
//   - lupa no modal Add Item (`btnAddAnvisaLupa`, habilitada em `popularCamposModalAddItem`
//     e desabilitada em `resetarModalAddItem`) e em cada card de `renderRecItens`
//     (`disabled` se `it.anvisa` vazio).
// - **Deploy:** `clasp push --force` 19 arquivos + versão **@603** + deployment promovido
//   (mesma URL `/exec`). Rollback = **@602**.
// - **Validação real @603 (sessão ao vivo com perfil Google):**
//   - lupa presente no modal, `icone:true`, `onclick:"consultarAnvisaRegistroPdf(...)"`,
//     `disabled:true` quando campo vazio; botão antigo do Recebimento segue visível;
//   - clique com registro `10378330022` → mensagem **"PDF do registro gerado e baixado."**
//     e arquivo `SIGAS_Anvisa_10378330022_20261209_0839.pdf` (827 KB) em Downloads;
//   - smoke pós-deploy **8/8 PASSOU**; 6 blocos `<script>` OK, `git diff --check` limpo.
//   - ⚠️ Não havia OFs pendentes na base de teste: o teste com registro usou injeção
//     temporária no campo (somente na sessão do navegador, sem gravar dados).
//
// ## 🔄 09/12 — Deploy manual @602 (ajuste do botão Consultar) sincronizado
//
// - **O que aconteceu:** o proprietário fez uma produção **manual** direto no Apps Script,
//   criando a versão **@602** — *"Correção do botão consultar Anvisa que estava fora do
//   padrão"*. O `clasp clone` (19 arquivos) confirmou que **apenas `moduloLicitados.html`**
//   diferiu do repositório: a classe CSS `.btn-filter` ganhou
//   `padding: 9px 18px`, `border: none`, `border-radius: var(--r-md)`, `cursor: pointer`,
//   `font-family: 'Poppins'`, `font-weight: 600` e `font-size: .85rem` (o botão "Consultar"
//   da Consulta Anvisa estava visualmente fora do padrão dos demais botões SIGAS).
// - **Sincronização:** mudança aplicada ao repositório local (commit `a8451b1`) com
//   indentação normalizada; `clasp clone` e arquivo local são **funcionalmente idênticos**
//   (comparamos com whitespace removido). `clasp push --force` + `clasp version` subsequentes
//   não são necessários: o código já está em produção @602. Rollback = **@601**.
// - Validação: 6 blocos `<script>` OK, `git diff --check` limpo.
//
// ## ✅ 09/12 — Botão "Consulta Anvisa" no modal Recebimento (CICLO FECHADO)
//
// - **Causa raiz:** o botão só tinha sido adicionado no `buildWorkspace()` (fallback) e no
//   `abrirWorkspaceRecebimento()` (criação dinâmica), mas **nunca no HTML estático** de
//   `moduloLicitados.html` (linhas 3289-3296, dentro de `#recWorkspace` em `#viewRecebimento`).
//   O `init()` (IIFE) retorna early quando `recWorkspace` já existe no HTML servido, de modo
//   que o caminho real de exibição nunca passava pelo código com o botão. Somado a isso,
//   as versões @593–@600 foram criadas **sem `clasp push`** — eram snapshots do código antigo.
// - **Correção definitive (commit `abdc12d`):** botão
//   `<button class="btn-filter" onclick="abrirModalAnvisa()">Consulta Anvisa</button>`
//   (ícone `fa-magnifying-glass`) adicionado **diretamente no HTML estático** do
//   `recWorkspace`. Commits anteriores do ciclo: `1d05b03` (filtro Registro padrão + botão
//   no fallback), `efd2c77` (remove `recWorkspace` ao fechar), `2623344` (remove e recria
//   sempre) — todos em `moduloLicitados.html`.
// - **Deploy:** `clasp push --force` 19 arquivos (07:21) + versão **@601** +
//   deployment promovido na mesma URL `/exec`. Rollback = versão 600 (ou 591).
// - **Validação EM PRODUÇÃO @601 (navegador real, robô smoke):**
//   - `MODAL_RECEBIMENTO`: `ws:true`, botões
//     `Voltar à Lista | Add Item | Consulta Anvisa | Cancelar | Confirmar Recebimento`,
//     `temBotao:true`, `onclick:"abrirModalAnvisa()"`, `icone:true`, **`visivel:true`**.
//   - `MODAL_ANVISA`: ao clicar, **`modalAberto:true`**, **`filtro:"registro"`**
//     (`filtroSelecionado:"Registro"`).
//   - Smoke pós-deploy **8/8 PASSOU** (`prod-601-2026-12-09`).
//   - Modo de verificação adicionado ao robô: `--verificar-anvisa-modal` (inspeção de DOM +
//     clique real, **guardas de teste/diagnóstico intactas**; robô em `smoke-p1-1/` ignorado
//     pelo git).
// - **Lição operacional:** `clasp version`/`clasp deploy` **não enviam arquivos** — todo
//   deploy deve ser precedido de `clasp push --force`. Verificar sempre o HTML estático
//   servido, não apenas o código dinâmico.
//
// ## 🔍 04/12 — Correção de validade e destaque da Situação (Anvisa)
//
// - **Causa raiz confirmada na base oficial:** registro `10378330022` tem
//   `SITUACAO_REGISTRO = Válido` e `DT_VENCIMENTO_REGISTRO = (vazio)`, mas
//   `DT_VENCIMENTO_PRODUTO = 29/09/2018`. O código usava
//   `DT_VENCIMENTO_REGISTRO || DT_VENCIMENTO_PRODUTO`, exibindo 2018 como se o
//   **registro** estivesse vencido — **está certo o registro ser Válido**.
// - `anvisa.js`: validade agora usa **somente** `DT_VENCIMENTO_REGISTRO`; se
//   vazio, campo fica em branco. ⚠️ Exige atualização da base no Drive (JSON)
//   pelo trigger 05:00 ou.execução manual de `anvisaAtualizarBaseDadosAbertos`.
// - `moduloLicitados.html`: Situação em **caixa alta + negrito**, verde
//   (`VALID|DEFERID|ATIV`) ou vermelho (`CANCEL|VENCID|INDEFER|SUSPENS`);
//   validade vazia mostra `—` com tooltip. PDF: Situação em caixa alta/negrito/cor,
//   validade vazia diz "Não informada (registro sem vencimento na base)".
// - Validação: 6 blocos script OK, `node --check anvisa.js` OK, `git diff --check` limpo.
//
// ## 📄 04/12 — PDF da Consulta Anvisa padronizado
//
// - `baixarPdfAnvisa()` em `moduloLicitados.html` reescrito com o **mesmo molde**
//   dos demais relatórios: logo SIGAS + faixa azul (30,64,175), título
//   "SIGAS — Sistema Integrado…" + "Relatório de Consulta Anvisa", emissão e
//   usuário, filtro usado + data da base, tabela `autoTable` (Campo/Valor),
//   rodapé com "Página X de Y" e nome de arquivo `SIGAS_Anvisa_...`.
// - Novas variáveis `anvisaUltimoFiltro` / `anvisaBaseAtualizada` gravadas no
//   sucesso de `consultarAnvisa()`.
// - Validação: 6 blocos `<script>` OK, `git diff --check` limpo.
// - **✅ @591 (04/12):** `clasp push` 19 arquivos (08:12) + versão 591 +
//   deployment promovido (mesma URL `/exec`). Smoke pós-deploy **8/8 PASSOU**
//   (`prod-591b-2026-12-04`). Rollback = versão 590.
//
// ## 🧪 04/12 — Suíte canônica via robô (em andamento)
//
// - `testarSistemaCompleto()` numa única execução **estourou o limite de 6 min**
//   da plataforma e caiu automaticamente para o proxy `--suite` (fatiado, mesmo
//   catálogo). Na 1ª tentativa, **36 casos PASSOU** antes de a sessão expirar
//   (erro de infraestrutura, **não** falha de teste). Nova execução com sessão
//   fresca em andamento em `smoke-p1-1/relatorios/suite-dev-2026-12-04b/`.
// - A auditoria de fontes de 04/12 encontrou 17 divergências; todas corrigidas e
//   comitadas em `c5c6201`, com diretriz obrigatória de sincronização.
// - **Suíte FINAL (04/12, `RUN-20261204-074711-8532`): ✅ 50 casos, 838/838
//   asserções, 0 falhas.** `ANVISA-01` **13/13**. As 2 falhas anteriores eram
//   asserções obsoletas (esperavam `ANVISA_COLS`/`anvisaFetchRetry_` inline;
//   a v3 os moveu para constante/helper global), corrigidas em
//   `testeSistema.js` e enviadas por `clasp push --force` (19 arquivos, 07:46).
// - **✅ DEPLOY @590 (04/12, autorizado pelo proprietário):** versão 590 criada
//   (`clasp version`) e deployment de produção `AKfycbwgfTogb7m-…` promovido com
//   `clasp deploy --deploymentId … --versionNumber 590`. Mesma URL `/exec`.
//   Smoke pós-deploy em produção: **8/8 PASSOU** (`prod-590-2026-12-04`).
//   Print confirma o **botão "Consulta Anvisa" visível** no painel de filtros de
//   Recebidos (canto inferior direito). Rollback = versão 589.
// - O botão estava ausente porque a produção @589 era de 27/11: o botão e a
//   consulta v3 foram adicionados em 02/12 e só foram ao `@HEAD`/`/dev` via
//   `clasp push` — `push` não promove `versionNumber`.
//
// ## 📁 03/12 — Reorganização do repositório (documentação, sem mudança de código)
//
// - A documentação histórica foi movida com `git mv` para `documentacao/`
//   (`checkpoints/`, `relatorios/`, `prompts/`, `consultas/`, `artefatos/`).
// - Scripts locais antigos foram para `scripts/legado/`; o projeto-modelo clonado
//   foi para `projetos/modelSistemPerformance/`.
// - **Nada foi apagado.** Os 19 arquivos do push do clasp permanecem na raiz
//   (`skipSubdirectories: true`) e o espelho `sigasMemory.js` foi regenerado
//   pelo script oficial a partir deste `.md`, no mesmo commit.
// - Todas as referências de caminho foram atualizadas; o mapa está em
//   `documentacao/LEIA-ME.md`. `Agents.js` passou para v5.59.
// - **Saneamento de divergências:** R6 passou de 18 para **19 arquivos**; a regra
//   vale com `anvisa.js`. `Agents.js` v5.59 também no rodapé/tabela. A suíte real
//   é **v1.42 / 49 casos** e o contrato do diagnóstico tem **113 funções** —
//   números menores no histórico abaixo são de ciclos anteriores, não valores atuais.
// - **Correção 04/12 — pré-carregamento híbrido:** o texto de 19/11 em `Agents.js`
//   dizia "próximo ciclo, não implementado", mas as Fases 3 e 4 foram **concluídas
//   em 24/11** (seções abaixo). Código conferido em `moduloLicitados.html`,
//   `moduloUsuarios.html` e `moduloFornecedores.html` — está implementado e no ar.
// - **📌 REGRA DE SINCRONIZAÇÃO (04/12, obrigatória):** toda mudança de estado
//   (concluído, versão, contagem, deploy, próximo passo) vai no MESMO commit em
//   `Agents.js`, `sigasMemory.md`, `sigasMemory.js` (regenerado pelo script
//   oficial), `README.md`, `AGENTS.md` e checkpoint recente. Antes de marcar algo
//   como "pendente", **conferir o código real** — texto histórico desatualizado
//   não é fonte de verdade. Divergência entre fontes = defeito de documentação.
//
// ### ✅ 02/12 — Consulta Anvisa migrada 100% para o servidor (sem extensão)
//
// - A extensão local foi **abandonada**: exigia instalação em cada máquina e o
//   Chrome 158 removeu --load-extension. Nenhum usuário precisa instalar nada.
// - Fonte: **Dados Abertos oficiais da Anvisa**, atualizados diariamente pela
//   própria Anvisa em `dados.anvisa.gov.br`. UrlFetchApp acessa o servidor e
//   suporta Range (206), permitindo download em pedaços de 5 MB (com retry).
// - `anvisa.js` v3 converte os CSVs para JSON com os 8 campos e grava no Drive
//   (`ANVISA_BASE_MED_ID` / `ANVISA_BASE_SAU_ID` / `ANVISA_BASE_ATUALIZADA` /
//   `ANVISA_BASE_LINHAS`). Trigger diário às 05:00.
// - Base real: **424.137 registros / 60 MB**, atualizada em 180s (dentro do limite
//   de 6 min). Consulta leva ~15s e retorna os 8 campos.
// - Validação real: `1037006910011` -> Prometazina/Teuto; `MASCARA` ->
//   produtos para saúde. A tela mostra a data/hora da base.
// - Chaves ANVISA_CLIENT_ID/SECRET e o manifesto com oauthScopes foram mantidos,
//   mas não são mais usados pela consulta.
//
// ## 🛑 RETOMADA 27/11 — LEIA PRIMEIRO
//
// Ponto de parada: `documentacao/checkpoints/CHECKPOINT_RETOMADA_2026-11-25.md` (atualizado em 02/12).
// **P2 encerrado por decisão do proprietário (27/11)**: navegação completa atual
// é definitiva; não persistir SPA/iframe. Stash do P2-1 é apenas histórico.
// Produção **@589**; `@HEAD` alinhado; Git ↔ clasp **19/19** (inclui `anvisa.js`); suíte **823/823**;
// D1 **26 ok / 2 avisos / 0 falhas**; smoke `/exec` **9/9**.
// Projeto modelo CAF foi clonado em `modelSistemPerformance/` apenas para
// análise de performance — nada alterado. Comparativo em
// `C:\Users\S M S\AppData\Local\Temp\opencode\comparativo-performance-modelo-sigas.md`.
// ~~Único lote de performance em aberto: P2~~ — **SUPERADO em 27/11**: P2
// encerrado por decisão do proprietário (ver linha 49 e 64). Não persistir SPA.
// Auditoria de 27/11: verde — 823/823, D1 26/2/0, **19/19** (anvisa.js), 0 divergências remotas.
// Os 2 avisos (`forn_integ`, `proc_regras`) seguem com verificação manual do
// proprietário.
// Pontos de parada detalhados: `documentacao/checkpoints/CHECKPOINT_RETOMADA_2026-11-25.md`.
//
// Os 2 avisos (`forn_integ`, `proc_regras`) ficam em aberto **por decisão do
// proprietário** — verificar dados manualmente antes de qualquer gravação.
// **P1-5: feito e publicado em @585** (26/11). **P2: encerrado por decisão do
// proprietário** (27/11) — não persistir SPA/iframe.
//
// ### ✅ Consulta Anvisa (27/11) — integração via ponte local
//
// - O gateway da Anvisa bloqueia `UrlFetchApp` (Cloudflare **403 "Just a moment..."**
//   em todas as URLs e formatos de autenticação testados). A solução adotada foi
//   uma **extensão local do Chrome** (uso interno): `C:\sigas-anvisa-bridge`, ID
//   `adhakknnpiincklianjbcbhlohbebcpb`, `externally_connectable` = `*.googleusercontent.com`.
// - Fluxo real validado: token **200** e consulta **200** com registros de
//   "MÁSCARA". Endpoints oficiais extraídos dos tutoriais do portal:
//   - token: `https://acesso.prd.apps.anvisa.gov.br/auth/realms/externo/protocol/openid-connect/token`
//     (`grant_type=client_credentials&client_id=...&client_secret=...&scope=openid`)
//   - consulta: `https://api-gateway.prd.apps.anvisa.gov.br/consultas-externas-api/api/v1/saude`
//     (payload `sorting`/`count`/`order`/`page`/`filter`; resposta em `content[]`)
// - `anvisa.js` v2 **(superado em 02/12 pela v3 — 100% server-side, sem extensão)**:
//   servidor só valida `exigirLeitura(token)`, normaliza os 6
//   filtros e devolve `preparacao` ao cliente. Credenciais ficam **somente** no
//   `PropertiesService`; nada é gravado em arquivo, log ou código versionado.
// - UI (`moduloLicitados.html`): botão "Consulta Anvisa" após "Gerar Relatório",
//   modal com 6 filtros, tabela e PDF gerado no cliente com jsPDF. A ponte é
//   obrigatória: sem a extensão, a tela avisa para instalá-la.
// - `appsscript.json` ganhou `oauthScopes` explícitos, incluindo
//   `script.external_request`; reautorização feita no `/dev`.
// - A extensão **não está versionada** e não contém credenciais. Para testar/local:
//   copiar o perfil do Chrome para um diretório não padrão antes de usar `--remote-debugging-port`
//   (Chrome 136+ recusa depuração no perfil padrão).
// - **Suíte final (27/11)**: 51 casos, 838/838, 0 falhas; ANVISA-01 13/13; D1
//   25 ok / 3 avisos / 0 falhas. Deploy de produção **não** autorizado.
//   ⚠️ Catálogo real hoje: **49 casos** (`testeSistema.js:403,466-514`); a contagem
//   de 51 é histórica de 27/11. Execução vigente: ver checkpoint 02/12 (11/13).
// - **28/11 (retomada)**: ampliar a busca para **medicamentos + produtos para
//   saúde**. A API em tempo real ignora `registro`/`numeroRegistro` (404 = sem
//   resultado); `1037006910011` é registro de medicamento (Prometazina/Teuto) e
//   não está na base de Produtos para Saúde. Fontes oficiais já baixadas em
//   `AppData\Local\Temp\opencode`: `medicamentos-anvisa.csv` (46 MB) e
//   `produtos-saude-anvisa.csv` (53,6 MB), separador `;`. Detalhes no checkpoint.
//
// ### ✅ Cards de processo — 3 estados e ordem (24/11/2026)
//
// - Cores em `renderizarDetalheLic()` (`moduloLicitados.html`): sem OF = azul
//   (`.lic-sem-of`); com OF + pendência > 0 = vermelho (`.lic-pendente`);
//   com OF + pendência 0 = verde (padrão). Antes, sem OF caía no verde porque a
//   decisão usava só `pendente > 0`.
// - Ordem em `_ordenarProcessosPorPendencia()` (`mdlicitados.js`): níveis
//   `0 = vermelho, 1 = azul, 2 = verde`, desempate por Nº Processo. A função é
//   única e serve aos dois caminhos (pré-carga em lote @579 e clique por OF).
// - Antes: pendência decrescente, zero por último (checkpoint 19/11, UX-2).
//
// ### ✅ DADOS 25/11 — deslocamento de uma linha em BDPROCESSOS (RESOLVIDO)
//
// > O D1 `proc_agreg` estava com **1.079 divergências**. A causa NÃO era o
// > BDCAD-REC (que está íntegro: OF × código confere em 3.191 de 3.199
// > lançamentos). Era **BDPROCESSOS**: o bloco `NUM OF / QTD RECEBIDA /
// > SALDO CANCELADO / QTD PENDÊNCIA / STATUS ENTREGA` das linhas **1763–3190**
// > estava **uma linha acima** do Código Único (valores pertenciam ao código da
// > linha seguinte). As colunas de identidade (código, codLic, item, descrição,
// > **QTD solicitada**, fornecedor, processo, empenho) estavam corretas.
// >
// > **Como detectar** (funções novas, todas SOMENTE-LEITURA em `mdlicitados.js`):
// > `listarLancamentosBDCAD(codigo, token)`, `listarContextoBDCAD`,
// > `lerLinhasBdProcessos(linhas, token)`, `diagnosticoOfAbas(token)` e
// > `diagnosticoSaldoProcessos(token)`. O Código Único codifica a OF
// > (`4 primeiros dígitos + item + ano`), então dá para auditar OF × código.
// >
// > **Correção aplicada** (autorizada pelo proprietário em 25/11):
// > 1. `realinharRecebimentosBdProcessos(false, token, 1763, 3190)` — nova função
// >    que desloca o bloco uma linha para baixo (1.428 linhas, 1.241 mudaram).
// >    Exige ADMIN + LockService, simula por padrão e devolve amostras antes/depois.
// > 2. `reparoGeralBdProcessosV2(false, token, null)` — 30 linhas ajustadas.
// >
// > **Resultado:** `proc_agreg` **OK** (100% coerente). OF: 817 divergentes → 24
// > (todas fora da faixa, provavelmente códigos sem zero à esquerda). `deslocada`
// > 793 → 0. Backup pré-alteração (rollback exato):
// > `C:\Users\S M S\AppData\Local\Temp\opencode\snapshot-bdprocessos-2026-11-25.json`.
// >
// > **Lição:** ao investigar divergência de agregados, comparar primeiro a OF
// > gravada com a OF embutida no Código Único — detecta deslocamento de linha em
// > segundos, sem tocar em dados. E nunca aplicar reparo em massa antes de checar
// > se `SALDO CANCELADO` está alinhado (o reparo usa o saldo da própria linha).
//
// ### ✅ P1-9 — V. TOTAL com padrão financeiro de 2 casas (26/11)
//
// > Proprietário confirmou: TOTAL é valor financeiro → **2 casas**; as 4 casas
// > são apenas do **V. UNITÁRIO**.
// >
// - Corrigido em 3 pontos: `_montarLinhaLicitacao` (gravação), `buscarLicitacaoPorId`
// > e `listarLicitacoes`, além do cálculo no frontend da lista de itens.
// - Antes: 78 de 2.641 totais com 3–4 casas (ex.: linha 2410 = 670337.248).
// > Depois: **0** com mais de 2 casas; linha 2410 = **670337.25**.
// - Exemplos enviados ao proprietário: linhas 52, 53, 137, 139, 159, 163, 164,
//   167, 191, 2410, 2000 e 2568. Planilha não foi alterada — só o cálculo.
//
// ### ✅ P1-8 — parser de quantidade com milhar corrigido em `_numBR` (26/11)
//
// > Sintoma relatado com print: ATA 001/2026 item 12, QTD 100.121, processo
// > 12.731, saldo esperado 87.390 — o sistema mostrava 100.108,269 (subtraiu
// > 12,731 em vez de 12.731).
// >
// - `_numBR` passou a reconhecer `^\d{1,3}(\.\d{3})+$` como milhar antes do
//   `parseFloat`. Decimais continuam com vírgula (`1.129,50` → 1129.5).
// - Como quase todos os cálculos de quantidade passam por `_numBR`, a correção
//   foi feita no parser (uma vez), sem alterar dezenas de chamadores — e sem
//   quebrar as asserções que inspecionam o fonte (`_numBR(iv.recebido)` etc.).
// - `PARSER-01` ganhou 2 asserções: `12.731 → 12731` e `1.129,50 → 1129.5`.
// - Auditoria somente-leitura pós-correção:
//   - 2.641 licitações: **0** QTD fracionária, **0** saldo fracionário;
//   - 3.991 linhas de BDPROCESSOS: **0** recebida/saldo/pendência fracionários;
//   - 2.856 recebimentos BDCAD-REC: **0** QTD/QTD PEND fracionários.
//   - Caso do print: saldo agora **87.390** (conferido via `listarLicitacoes`).
//
// ### ✅ P1-7 — cancelamento parcial entra no "Corrigir Dados Importados" (26/11)
//
// > Solicitado pelo proprietário: o botão de correção pós-importação deve
// > entender e corrigir também o caso "CANCELADO com entrega parcial".
// >
// - Nova função `corrigirDadosImportados` passa a detectar, **além do deslocamento
//   de uma linha**, as linhas com STATUS=CANCELADO + recebimento real > 0 e
//   empenho não marcado. Aplica a regra confirmada: saldo = QTD − recebido,
//   pendência = 0, status = `SALDO CANCELADO`, empenho = `CANCELADO` (C49).
// - Cancelamentos são aplicados **antes** do recálculo de agregados, para que a
//   régua já veja o empenho marcado.
// - Backup ampliado para 8 colunas (inclui STATUS EMPENHO, antes não salvo).
// - Tela de Testes mostra quantas linhas de cancelamento foram detectadas.
// - **Correção de segurança descoberta:** as quantidades gravadas como texto
//   `166.748` (milhar) eram lidas por `_numBR` como 166,748. Trocado para
//   `_parseQtdSeguro` em `_pendStatusSaldo`, núcleo do reparo, diagnósticos e
//   somas — antes disso a simulação queria alterar 1.650 linhas; agora 4+3.
// - Simulação atual: 3 cancelamentos (1093, 1595, 2779) e 4 reparos
//   (585, 1154, 1842, 3039). Nada foi gravado.
// - **Aplicado pelo proprietário em 26/11** via botão "Corrigir Dados Importados":
//   backup `BKP_BDPROCESSOS_20261126_110216`, 3 cancelamentos e 4 reparos gravados.
//   D1 pós-aplicação: `proc_agreg` **OK**, 0 falhas; restam 2 avisos
//   (`forn_integ`, `proc_regras`) aguardando decisão manual.
//
// ### ✅ Confirmação dos históricos após correção manual (26/11)
//
// O proprietário corrigiu os dados diretamente na planilha. Auditoria somente-leitura
// confirmou:
//
// - `174/202631` (CIR. SERRA MAR) → histórico "Em 25/08 A empresa confirmou
//   recebimento, cobrado previsão de faturamento…" — correto.
// - `173/202630` (MEDILAR Filial) → histórico "Em 30/09 Solicitamos confirmação
//   de recebimento…" com menções a Medilar — correto.
// - Nenhuma outra linha da amostra (17 códigos adjacentes) menciona Medilar
//   indevidamente.
//
// Conclusão: **era dado bruto deslocado em `HISTCOBR`**, não falha do sistema.
// O guard P1-6 continua válido como proteção contra corrida de UI.
//
// ### ✅ P1-6 — corrida assíncrona trocava históricos ao clicar rápido (26/11)
//
// > Sintoma relatado pelo proprietário com prints: históricos pareciam trocados
// > entre as ATAs 173/2026 e 174/2026. Verificação somente-leitura provou que o
// > dado bruto e o servidor estão corretos:
// > - linha 3057 → `174/202631`, item 31, OF 0406/2026, histórico "Em 30/09…";
// > - linha 3058 → `173/202630`, item 30, OF 0525/2026, histórico "Em 14/09…".
// > `obterProcessosDaAta` e `obterDetalhesLicacoes` devolvem exatamente esses
// > agrupamentos. O erro era de **render**: `carregarProcessosLic`/`carregarControleLic`
// > não verificavam se o painel aberto ainda pertencia à linha clicada — a
// > resposta de um clique anterior podia pintar no painel do clique seguinte.
// >
// > Correção: capturar `data-id` do detalhe no momento do clique e ignorar
// > qualquer retorno cujo `data-id` atual seja diferente. `LICIT-03` ganhou uma
// > asserção estática da trava.
// >
// > Verificado no `/dev` por CDP: 173 → "Em 14/09…" (id 2409), 174 → "Em
// > 30/09…" (id 2410), inclusive com clique rápido 173→174→173.
//
// ### ⚡ P1-5 — troca obrigatória da senha padrão (26/11)
//
// > **Opção A autorizada pelo proprietário** (coercão no login, sem novo campo,
// > sem reset em massa e sem trocar o literal `123456` — proibido pelo plano).
// >
// - `processarLogin` e `processarLoginForcado` (`uteis.js`) passam a devolver
//   `trocarSenha: true` quando a senha usada é a padrão (`SENHA_PADRAO`).
// - `index.html`: ao receber o sinal, salva o token mas **não redireciona**;
//   abre o modal de troca com a senha atual preenchida, esconde "Cancelar" e
//   bloqueia o fechamento enquanto `trocaObrigatoria` estiver ativa. Só após
//   `alterarSenhaUsuario` com sucesso é que redireciona para o menu.
// - Reaproveita `alterarSenhaUsuario` (valida senha atual, mínimo 6, C20) —
//   nenhuma regra de autenticação foi enfraquecida.
// - Testes: `LOGIN-01` verifica o sinal nos dois caminhos; `USER-01` verifica o
//   runtime após reset para `123456`.
// - **Limitação conhecida (aceita):** é barreira de UX, não bloqueio server-side.
//   A opção B (flag em SESSOES + `exigirSessao`) segue como evolução futura.
//
// ### 🚀 PROMOÇÃO — produção @584 (25/11/2026, autorizado pelo proprietário)
//
// > O proprietário confirmou que as **5 fases (0–4) estavam concluídas** e pediu
// > push + deploy. Sequência executada:
// >
// > 1. `clasp push` → `Script is already up to date` (18/18 já sincronizado).
// > 2. `clasp version "Fases 0-4 + correcao dados + P0-2B + P0-2C..."` → **@583**.
// > 3. Conteúdo da versão 583 puxado via `clasp pull --versionNumber 583` e
// >    comparado SHA-256 com o workspace: **18/18 idênticos**.
// > 4. `clasp update-deployment AKfycbwgfTogb7m-... -V 583` → produção @583,
// >    **mesma URL `/exec`** (rollback = `-V 582`).
// >
// > Entrou em produção: correção do deslocamento em BDPROCESSOS + botão de
// > reparo pós-importação, `obterBootstrapTela` (P0-2B) e modal de edição em
// > ~24 ms (P0-2C). Suíte pré-deploy **50 casos / 818/818 / 0 falhas**; D1
// > **24 ok / 4 avisos / 0 falhas**.
// >
// > **Nota:** o smoke de produção (`--exec --diag`) foi disparado; conferir o
// > desfecho em `smoke-p1-1/relatorios/` antes de marcar como concluído.
//
// ### ⚡ P0-2C — modal de edição de Licitações abre em ~23 ms (25/11)
//
// > Sintoma relatado: clicar em **Editar** em Licitações levava 3–6 s e o acordeão
// > da linha expandia junto. Medição remota (`/dev`): acordeão em 189 ms e modal
// > em 11,6–13,5 s.
// >
// > **Causa 1 (acordeão):** o `<tr class="lic-linha">` tem `onclick` e os botões
// > ficam dentro dele — o clique borbulhava. `_licPreencher...` recebe `event` e
// > ignora cliques em `button, a, input, select, textarea, label, .select2-container`.
// > Bloqueá-lo sozinho **não** mudou o tempo do modal: era efeito colateral.
// >
// > **Causa 2 (servidor):** `buscarLicitacaoPorId` fazia `getDataRange()` em
// > BDLICITAÇÕES (~53 mil células) + `_somaProcessosPorCodLic()` (~36 mil) para 1 ID.
// > Agora lê só a coluna A para localizar a linha, depois só a linha (21 células),
// > e `_somaProcessosPorCodLicUnico` lê 2 colunas (CODLIC + QTD). 9,5 s → ~6,1 s.
// >
// > **Causa 3 (gargalo real):** `_licPreencherSelect` usava `innerHTML +=` no loop
// > com **1.173 descrições** → O(n²), ~4,5 s. Passou a montar array e gravar 1×.
// >
// > **UX otimista:** `abrirModalLicEditar` preenche na hora com `licAllRows` e
// > confirma em segundo plano; `_licCapturarFormularioEditar` preserva o que o
// > usuário digitou nesse intervalo. Assinatura e guards inalterados.
// >
// > **Medido no `/dev`:** modal **23 ms** (antes 11,6–13,5 s), acordeão **0**.
//
// ### ⏸️ Dados brutos — verificação manual do proprietário (25/11)
//
// Decidido: **não alterar dados agora**. Os 2 avisos restantes (`forn_integ`,
// `proc_regras`) ficam em aberto de propósito.
//
// - Hipótese do proprietário para `proc_regras`: erro no código que grava em
//   `BDCAD-REC` (falta do `0` à esquerda) e/ou recebimentos anteriores à criação
//   de `BDPROCESSOS DE AQUISIÇÃO`. Não padronizar CANCELADO, não marcar col. 18.
// - `forn_integ`: cadastro será conferido e duplicatas excluídas manualmente.
//
// Ao retomar: simular antes de gravar; a trava C47/R9 protege os cancelamentos.
//
// ### 🧹 Limpeza segura dos avisos `fn_orfas` e `infra_abas` (25/11)
//
// > Autorizado pelo proprietário ("limpeza segura primeiro"). **Não removi ne-
// > nhuma função**: as 3 órfãs são falsos positivos do scanner — `obterEmailSessao`
// > é chamada por `AUT-01` (`testeSistema.js:1972`), `filtrarRegistrosLicitados`
// > é contrato público C30 e é testada em `LIC-01`/`LEIT-01`, e `testesFinalizar`
// > é usada pelo runner (`RUN-01`). Removê-las quebraria a suíte.
// >
// > Correção: o scanner `_dtFnOrfas` passa a desconsiderar funções chamadas por
// > testes (`chamadasPorTeste`), mesma classe de falso positivo já tratada para
// > as manutenções e os helpers `_...SemLock`.
// >
// > `infra_abas`: o contrato C40 aceita os cabeçalhos reais de BDPROCESSOS
// > (`CÓDIGO UNICO`, `QUANTIDADE PENDÊNCIA`, `STATUS DA ENTREGA` — termos
// > `CODIGOUNICO`, `PENDENCIA`, `ENTREGA`) e tolera as colunas extras já
// > existentes em BDLICITAÇÕES (+1) e BDBR (+2) via `colsExtrasAceitos`, sem
// > alterar o mínimo contratado nem tocar na planilha.
// >
// > Resultado no `/dev`: `infra_abas` e `fn_orfas` passaram a **OK**. Restam só
// > `forn_integ` (3 REFERENCIAS duplicadas) e `proc_regras` (7/29/3), que exigem
// > decisão de negócio do proprietário.
//
// ### ✅ P0-2B — bootstrap único nas 4 telas com sessão (25/11/2026)
//
// > Extensão controlada do P0-2 (que havia fechado só o `menuPrincipal.html` com
// > `_bootstrapApp`). **P0-2 permanece fechado**; este é um lote novo, P0-2B.
// >
// > Nova função pública `obterBootstrapTela(token, pagina)` em `config.js`:
// > reaproveita `_bootstrapApp` (valida token + usuário, C44 sem recursão) e
// > devolve `{ sucesso, valida, versao, usuario, parametrosSessao, foto:'', pagina }`.
// > `pagina` é validada contra `PAGINAS_BOOTSTRAP` (inválida → `menu`).
// >
// > **⚠️ `foto` volta vazia de propósito**: o avatar segue adiado pelo P0-6
// > (`sigasNotificarTelaPronta` + `obterMinhaFotoDataUrl`) — nenhuma tela usa esse
// > campo. Nunca devolve token, senha, hash nem dados de outras pessoas.
// >
// > **Telas migradas (4):** `menuPrincipal` (troca `_bootstrapApp` pelo novo
// > endpoint), `moduloFornecedores`, `moduloUsuarios`, `moduloLicitados`. Em cada
// > uma, 3–4 chamadas no boot (versão + parâmetros + validação + usuário) viraram
// > **uma**. O watchdog `ping()` e a validação inicial `validarToken(t0)` seguem
// > intactos; `WD.params` passa a vir do bootstrap com defaults 20/20 e validação.
// >
// > Contratos: `core/auth` ganhou `obterBootstrapTela`; `CONS-01` cobre fail-closed,
// > pagina inválida, parâmetros e ausência de senha/hash. Trava de públicas
// > 110 → **111**.
//
// ### 🔁 25/11 — CORREÇÃO PÓS-IMPORTAÇÃO REPETÍVEL (via Tela de Testes)
//
// > Como os dados brutos serão reimportados várias vezes até a finalização, o
// > procedimento foi automatizado em `corrigirDadosImportados(simular, token)`.
// >
// > **Onde:** Ambiente de Testes → botão **"Corrigir Dados Importados"**.
// > Sempre simula, mostra o resumo, pede confirmação e só então grava.
// >
// > **Como detecta:** classifica cada linha de BDPROCESSOS pela OF embutida no
// > Código Único (4 primeiros + 4 últimos dígitos). Linha "deslocada" = a OF
// > gravada é a do código da linha seguinte. Agrupa as âncoras em regiões e
// > procura a **envelope** que maximiza o alinhamento (testando até 4 linhas
// > antes/depois), com desempate pela menor faixa.
// >
// > **Segurança:**
// > - **Idempotente**: com os dados já alinhados, retorna `nadaFazer: true` e
// >   não grava nada (validado em 25/11 na planilha real).
// > - **Simulação obrigatória por padrão**; grava só com `false`.
// > - Só aplica se `deslocadas → 0` e `alinhadas` aumentar; se o padrão for
// >   diferente (ex.: deslocamento de 2 linhas), **aborta e reporta**.
// > - Faz backup automático na aba `BKP_BDPROCESSOS_<data_hora>` (7 colunas,
// >   mantém os 3 mais recentes). Rollback = copiar as colunas de volta.
// > - Exige ADMIN (`exigirAdminManutencao`) + `LockService`.
// >
// > **Validação da detecção (sem gravar):** replay no snapshot pré-correção
// > encontrou exatamente a envelope linhas **1763–3191** (a mesma aplicada à
// > mão), com ganho previsto 1906 → 2813 alinhadas e 793 → 0 deslocadas.
// >
// > O núcleo do reparo foi extraído para `_reparoAgregadosLinhas(dProc, somas,
// > alvo)`, usado por `reparoGeralBdProcessosV2` e pela correção pós-importação
// > — uma única regra, sem duplicação.
//
// ### 🛑 RETOMADA 25/11 — verificação de dados brutos (PONTO EXATO)
//
// > Fase 4 concluída e sincronizada (18/18). O proprietário atualizou
// > BDLICITAÇÕES, BDPROCESSOS e BDCAD-REC com dados reais. Suíte: 807/807
// > asserções, mas D1 `proc_agreg` **1079 divergências** (era 989 — piorou +90).
// > **Nenhum reparo foi aplicado. Nada foi gravado em dados.**
// >
// > Padrões: (1) BDPROCESSOS desatualizado (QTD RECEBIDA=0 mas regra calcula,
// > ex. linha 3187 `0→6000`); (2) **possível deslocamento de Código Único em
// > BDCAD-REC** (linhas 1764–1785 com valores deslocados uma linha) — isso
// > **bloqueia reparo em massa**.
// >
// > **PRIMEIRA TAREFA:** criar função de leitura SOMENTE-LEITURA em `mdlicitados.js`
// > que liste lançamentos de BDCAD-REC por Código Único, para confirmar/descartar
// > o deslocamento. Depois simular por código e aplicar em lotes pequenos com
// > autorização. Ver `documentacao/checkpoints/CHECKPOINT_CONTINUIDADE_FASE4_2026-11-24.md` (seção 3).
//
// ### ✅ Fase 4 — extensão para todas as abas e módulos (24/11/2026)
//
// - **Licitados**: paginação cliente em Recebimento (`PAGINA_REC_TAM=1000`,
//   `paginacaoRecebimento`) e Itens (`PAGINA_ITENS_TAM=1000`, `paginacaoItens`);
//   filtros resetam a página; badge/cards sobre a lista completa.
// - **Usuários**: cache `__moduloCache` (TTL 60s) em `carregarUsuarios()` e
//   `carregarLogs()`, invalidação em salvar/resetar senha/excluir; paginação
//   `PAGINA_USU_TAM=500` (`paginacaoUsuarios`) e `PAGINA_LOGS_TAM=500`
//   (`paginacaoLogs`). `carregarUsuarios(true)`/`carregarLogs(true)` forçam
//   recarga após escrita.
// - **Fornecedores**: cache `__moduloCache` em `carregarFornecedores()`,
//   invalidação em salvar/excluir, paginação `PAGINA_FORN_TAM=500`
//   (`paginacaoFornecedores`).
// - Contratos: novos IDs adicionados em `diagnosticos.js` (`ui_contratos`):
//   `paginacaoRecebimento`, `paginacaoItens` (Licitados), `paginacaoUsuarios`,
//   `paginacaoLogs` (Usuários), `paginacaoFornecedores` (Fornecedores).
// - Sintaxe: 7 HTMLs + 5 JS verificados, 0 falhas.
// - Suíte: **50 casos · 807/807 asserções · 0 falhas de caso**.
//   ⚠️ D1 (`proc_agreg`: 989 linhas de BDPROCESSOS fora da regra única) está
//   **FALHANDO por dado bruto recém-carregado** pelo proprietário em
//   BDLICITAÇÕES/BDPROCESSOS — não é regressão de código. Verificação dos dados
//   pendente, a fazer DEPOIS desta etapa (pedido explícito do proprietário).
//
// ### ✅ Fase 3 — pré-carregamento híbrido (24/11/2026)
//
// - `window.__moduloCache` com timestamp por aba e `MODULO_TTL_MS = 60000`.
// - Helpers: `__moduloFresco(aba)`, `__moduloMarca(aba)`, `__moduloInvalida(aba)`,
//   `__moduloPreCarregar()` — fila sequencial `recebidos → recebimento → itens`
//   via `requestIdleCallback` (fallback `setTimeout 300`), disparada no boot logo
//   após o loader da aba ativa.
// - Loaders das 4 abas com cache: licitações, recebidos, recebimento, itens.
//   Se o TTL expirou, a flag da aba é limpa e ela recarrega ao ser visitada.
// - **Invalidação em 15 escritas** (mapeadas uma a uma): 3 Recebidos
//   (`carregarRegistros`), 1 Recebimento (`carregarRecebimentos`), 2 Itens
//   (`carregarItens`), 2 Lista (`carregarListaItens`), 5 Licitações
//   (`licLoaded=false` + `carregarLicitacoes`), 2 controle de prorrogação
//   (`carregarControleLic`).
// - CDP no `/dev`: 4 abas no cache com timestamps sequenciais; trocar de aba não
//   altera timestamps (zero recarga); `__moduloInvalida` remove a entrada.
// - ⚠️ Licitações leva ~17 s para carregar (opções + lista) — medições com 15 s
//   podem mostrar `licLoaded:false` falsamente. Esperar ~20 s.
// - Suíte: **50/50 · 807/807**; D1 24/4/0. `--probe` pós-Fase 3 sem ganho de
//   leitura (esperado — a mudança é orquestração, não query).
//
// ### ✅ Fase 0 + Fase 2 — baseline e paginação de Licitações (24/11/2026)
//
// **Fase 0 (`--probe --reps 2`, `/dev`):** baseline registrado em
// `C:\Users\S M S\AppData\Local\Temp\opencode\sigas-probe-baseline\relatorio.json`.
// Destaques: `listarLicitacoes` 13,7 s (2529 reg, 1,42 MB),
// `listarRegistrosLicitados` 8,5 s (3041 reg, 1,20 MB),
// `listarRecebimentos` 5,4 s (2798 reg, 1,46 MB),
// `filtrarRegistrosLicitados` 9,6 s, `obterAtasLicitacoes` 5,8 s,
// `obterOpcoesLicitacoes` 4,0 s, `listarItensBR` 3,9 s.
// Re-medição após Fase 2: variações de ±2 s são ruído do servidor (a paginação
// é só cliente, não altera leituras).
//
// **Fase 2 (paginação cliente em Licitações):** molde C29 replicado.
// - `PAGINA_LIC_TAM = 1000`, `paginaLic`, `ordenadosLic`.
// - Container `id="paginacaoLicitacoes"` (adicionado ao `ui_contratos` em
//   `diagnosticos.js`).
// - `renderLicitacoes()` usa `ordenadosLic.slice(inicioPgLic, ...)` e percorre
//   `paginaLinhas`; badge/cards seguem sobre a lista completa.
// - `renderControlesPaginacaoLic()` e `irParaPaginaLic(p)` — só navegação local,
//   **zero** `google.script.run`.
// - Reset `paginaLic = 1` em `aplicarFiltrosLic()` e `limparFiltrosLic()`.
// - `PAGINACAO-01` estendido em `testeSistema.js` (6 novas asserções).
//   ⚠️ Lição: o marcador de fim do trecho tem de ser `function alternarDetalheLic(`
//   — um comentário antigo (`/* ⚡ L3/L4 — expansão da linha`) deixou de existir e
//   fez a extração capturar o arquivo inteiro, com `google.script.run` do loader guard.
// - CDP no `/dev`: 2529 itens → **3 páginas de 1000**, 1000 `<tr>` no DOM,
//   badge "2529 de 2529", troca de página sem servidor.
// - Suíte final: **50 casos · 807/807 · 0 falhas**; D1 24/4/0.
//
// ### 🛑 PONTO DE PARADA — 24/11/2026 (retomada)
//
// > Correção do CSS do Select2 aplicada e validada. Git ↔ `@HEAD` **18/18 SHA-256**;
// > suíte `--suite --diag` **50 casos · 801/801 · 0 falhas**; D1 **24 ok /
// > 4 avisos / 0 falhas**. **Produção segue em @581** — nenhuma promoção de versão.
// >
// > Pendente: **Fase 0** (medição `--probe` baseline) antes da Fase 2.
//
// ### ✅ Select2 — campos padronizados (24/11/2026)
//
// > Gate: suíte 50/50 · 801/801; D1 24 ok / 4 avisos / 0 falhas. Conferido por CDP
// > no `/dev` (Nova Ata, Adicionar Item da Ata) e por print.
//
// - **Causa raiz:** o CSS do CDN `select2@4.1.0-rc.0` é injetado em `document.head`
//   (`sigasLazy.css()`, linha ~2700) **depois** do `<style>` inline do app. Com
//   especificidade igual, o CDN vencia por ordem de cascata: borda `#aaa`, raio
//   `4px`, fonte `16px`, altura `28px` — diferente do padrão do sistema.
// - **Correção:** regras com prefixo `body` (especificidade maior) em
//   `moduloLicitados.html` e `moduloUsuarios.html`, copiando os valores do `.fc`
//   nativo de cada contexto: borda `#2563eb`, raio 8px, fundo branco, Poppins
//   `.82rem`, altura 34px; filtros com borda neutra e fundo `#f8fafc`; também
//   `__rendered`, `__placeholder`, `__arrow`, dropdown e results.
// - **2ª passada (altura):** 1ª tentativa usou 29px em `.ws-grid`/`.form-grid`,
//   mas os `.fc` do `#modalAddItem` medem **43px**. O proprietário apontou a
//   diferença no print. Corrigido: `.modal-overlay` com 43px (rendered/placeholder/
//   arrow `line-height:41px`); `.ws-grid` mantém 29px. CDP confirmou
//   `select2 43px = nativo 43px`. Ao validar no Chrome remoto, recarregar com
//   `_cb=` — o iframe guarda o HTML em cache e mostra a versão antiga (29px).
// - Nenhuma lógica, ID, função ou contrato alterado — somente CSS.
//
// ### 🛑 PONTO DE PARADA — 23/11/2026 (retomada)
//
// > Fase 1 do pré-carregamento **implementada e validada**; correções visuais da
// > expansão de Licitações também aplicadas. Git ↔ `@HEAD` **18/18 SHA-256**;
// > suíte `--suite --diag` **50 casos · 801/801 · 0 falhas**; D1 **23 ok /
// > 5 avisos / 0 falhas**. **Produção segue em @581 — nenhuma promoção de versão
// > foi feita** (depende de autorização explícita do proprietário).
// >
// > Fonte completa: `documentacao/checkpoints/CHECKPOINT_CONTINUIDADE_FASE1_2026-11-23.md`.
// > Próximo ciclo: Fase 2 (paginação cliente de Licitações) → Fase 3
// > (pré-carga híbrida em idle).
//
// ### ✅ Correções visuais da expansão de Licitações — validado (23/11/2026)
//
// > Gate: suíte do robô 50 casos · 801/801 · 0 falhas; D1 23 ok / 5 avisos / 0 falhas.
//
// - Labels `#licListWrap .lic-form-col label` e `.lic-acoes-linha label` com
//   `display:block` + `margin-bottom:4px` — deixaram de colar nos campos.
// - `<td>` do detalhe com `white-space:normal`; `.lic-hist` com `overflow:hidden`
//   + `overflow-wrap:anywhere`; `align-items:start` no grid — fim do espaço morto.
// - Classe divergente alinhada: `lic-detalhe-loading` passou a ser estilizada.
// - Campos e botões do acordeão no padrão do sistema: borda `#2563eb`, raio 8px,
//   Poppins; "Salvar Ação" e "SOLICITAR" azuis (`--brand`) — antes usavam o estilo
//   padrão do navegador e um gradiente violeta.
//
// ### ✅ Fase 1 — guards de Recebidos/Recebimento — validado (23/11/2026)
//
// > Gate: suíte 50/50, 801/801; conferência por CDP no `/dev`: flags permanecem
// > `true` ao sair e voltar das abas, tabelas com 621 e 140 linhas, sem
// > "Carregando" — ou seja, **zero reconsulta ao servidor** na troca de aba.
//
// - `recebidosLoaded` / `recebimentoLoaded` marcados no sucesso de
//   `carregarRegistros()` / `carregarRecebimentos()`.
// - `loader_recebidos` / `loader_recebimento` só carregam na **primeira** visita.
// - Escritas seguem chamando as funções direto — **invalidação preservada**.
// - Ainda **sem TTL** nesses guards: dado velho será tratado na Fase 3, com
//   TTL curto e invalidação centralizada.
//
// ### 🛑 PONTO DE PARADA — 19/11/2026 (retomada)
//
// > Tudo concluído, validado, publicado e sincronizado. Produção **@581**,
// > suíte **49 casos · 801/801**, diagnóstico **24/4/0**, smoke `/exec` **8/8 + D1**,
// > Git ↔ `@HEAD` **18/18 SHA-256** (18 era o correto em 19/11; hoje são 19 com
// > `anvisa.js`).
// >
// > Fonte completa de retomada:
// > `documentacao/checkpoints/CHECKPOINT_CONTINUIDADE_EXPANSAO_LIC_2026-11-19.md` — decisões travadas,
// > lotes @576→@581, estado da interface, contratos, rollback e, principalmente,
// > a **análise do próximo ciclo** (pré-carregamento híbrido dos módulos: prós,
// > contras, medições e plano recomendado). Não havia nada pendente ao parar.
// > ⚠️ Esse "próximo ciclo" foi **concluído em 24/11** (Fases 3 e 4, seções acima).
//
//
//
// ### ✅ Correção visual do card VALIDADE DA ATA — **validado (19/11/2026)**
//
// > Gate: suíte do robô **49 casos · 801/801 · 0 falhas** (`v1.42`) + D1
// > (24 ok / 4 avisos / 0 falhas) — relatório `2026-11-19-CardVal-suite`.
//
// - O card estava visualmente quebrado (campos e botões na horizontal,
//   "Remover Ação" caindo para a linha seguinte). Agora o formulário vai em
//   **coluna** (`lic-form-col`): Status, Retorno e uma linha de botões
//   (`lic-btn-row`) com `btn btn-primary` / `btn btn-danger`, todos largura
//   total — padrão do sistema.
// - Largura da coluna do card reduzida (`.95fr`) e suíte **v1.42**.
//
//
//
// ### ✅ UX-2 da expansão — **validado (19/11/2026)**
//
// > Gate: suíte do robô **49 casos · 801/801 · 0 falhas** (`v1.41`) + D1
// > (24 ok / 4 avisos / 0 falhas) — relatório `2026-11-19-UX2-suite`.
// > `LIC-06` 20/20 (UI), `LIC-07` 10/10 (pré-carga/ordenação),
// > `LICIT-02` (prorrogação) 11/11 inalterado.
//
// Ajustes aprovados pelo proprietário:
// - **Ordenação:** processos por `pendente` decrescente (vermelhos acima),
//   pendência 0 por último, desempate por Nº do Processo. Aplicada no lote
//   (`obterDetalhesLicacoes`) e no caminho por clique (`obterProcessosDaAta`).
// - **Card VALIDADE DA ATA:** padrão visual dos cards de processo (gradiente,
//   borda, pílula de status, KPI de dias, painel de ações).
// - **Novo card AÇÕES** (3ª coluna): campo QTD e campo Valor com cálculo
//   instantâneo `V. Unit. × QTD` em 2 casas; botão **SOLICITAR** habilitado que
//   apenas avisa "Funcionalidade prevista para implantação futura".
// - **Filtro:** "Exibir Vencidos e Cancelados" → **"Exibir Vencidos"**;
//   cancelados passam a aparecer sempre. O filtro do card prevalece sobre o
//   checkbox quando se clica em Vencidos/Cancelados.
// - **Cards do topo de Licitações** todos clicáveis (3m, 6m, Válidos, Vencidos,
//   Cancelados, Prorrogados), com destaque visual e clique para alternar.
// - `ui_contratos` ganha 6 IDs novos. Suíte **v1.41** (49 casos), sem novas
//   funções de servidor. Harness `%TEMP%\opencode\l3-precarga.js`: ordem P9,P1,P0.
//
//
//
// ### ✅ REFINO VISUAL/UX da expansão — **validado (19/11/2026)**
//
// > Gate: suíte do robô **49 casos · 795/795 · 0 falhas** (`v1.40`) — relatório
// > `2026-11-19-UX-suite`. Diagnóstico D1 confirmado **24 ok / 4 avisos / 0
// > falhas** em `2026-11-19-diag-debug` (a falha transitória da 1ª rodada não
// > se repetiu). Correção no robô: o D1 tinha chave `ok` duplicada (booleano
// > sobrescrito pela contagem) e comparava `rotulo` com emoji em vez de texto
// > (`OK`/`AVISO`/`FALHA`) — corrigido.
//
// Ajustes pedidos pelo proprietário após teste manual em @578:
// - **Visual moderno:** cards com gradiente, borda colorida por pendência, KPIs
//   em pílulas e selo de status colorido (`VALIDA`, `Solicitar Prorrogação`,
//   `Prorrogação solicitada`, `Aceita`, `Rejeitada`).
// - **Pré-carga:** nova `obterDetalhesLicacoes(codigos, diasPorCodigo, token)`
//   lê BDPROCESSOS (2 faixas) e BdProrrogAta **uma vez cada** e devolve mapa por
//   código. `_licCarregarLista` dispara essa pré-carga junto com a tabela; o
//   clique usa `licDetalhesCache` e não chama o servidor.
// - **HISTÓRICO:** texto completo (removido `substring(0,120)` e ellipsis).
// - **Estado vazio:** "Nenhum Processo encontrado!".
// - Contrato **107 → 108 funções**; suíte **v1.40**, catálogo **48 → 49 casos**;
//   testes `LIC-06` (UI) e `LIC-07` (pré-carga). Harness
//   `%TEMP%\opencode\l3-precarga.js`: 1 varredura por aba, histórico íntegro.
//
//
//
// ### ✅ L3/L4 — expansão da linha + CRUD em BdProrrogAta — **validado (19/11/2026)**
//
// > Gate: suíte do robô **48 casos · 783/783 · 0 falhas** (`v1.39`) + D1
// > (24 ok / 4 avisos / 0 falhas) — relatório `2026-11-19-L3L4-suite-v3`.
// > `LIC-06` 13/13 (CRUD criar/editar/excluir com limpeza); `LICIT-02`
// > (prorrogação existente) 11/11 inalterado. Correções no teste: inspeção da
// > função interna do CRUD e grafia do retorno no assert.
//
// - `moduloLicitados.html`: `renderLicitacoes` agora tem linha clicável
//   (`alternarDetalheLic`), acordeão (uma linha por vez) e `<tr>` detalhe com
//   `colspan=19`. Dois cards: processos (com rótulo **HISTÓRICO**, truncado com
//   tooltip) e validade da ata (status, dias, seletor de ação, Salvar/Remover).
// - `mdlicitados.js`: `salvarControleProrrogacao` e
//   `excluirControleProrrogacao` — lock, `exigirSessao`, log, ID automático,
//   DATA real com formato `dd/mm/yyyy`, RETORNO padrão na criação e DIAS
//   congelado em Aceita/Rejeitada. **Somente BdProrrogAta**.
// - Contratos: 2 funções de escrita + aba/colunas em `diagnosticos.js`;
//   contrato **105 → 107**; `ui_contratos` ganha 5 IDs novos.
// - Prova local (VM): criar/editar/excluir, fail-closed e **zero acesso a
//   BDLICITAÇÕES**. Harness `%TEMP%\opencode\l34-crud-pr.js`.
// - Teste `LIC-06` (`E_EXPANSAO_LIC`), suíte **v1.39**, catálogo **47 → 48 casos**.
//
//
//
// ### ✅ L2 — controle de validade da ata — **validado (19/11/2026)**
//
// > Gate: suíte do robô **47 casos · 768/768 · 0 falhas** (`v1.38`) + D1
// > (24 ok / 4 avisos / 0 falhas) — relatório `2026-11-19-L2-suite-v2`.
// > `LIC-05` 13/13; `LICIT-02` (prorrogação) 11/11 inalterado.
// > Correção colateral no teste: bypass do proprietário no fail-closed (padrão
// > `LEIT-01`) e literal `PR_STATUS_SOLICITADA` verificado por tipo.
//
// - `listarControleProrrogacao(codigo, diasVencer, token)` em `mdlicitados.js`:
//   lê **somente** `BdProrrogAta` (6 colunas), recebe `diasVencer` da própria
//   linha da tela (não relê BDLICITAÇÕES). Status: `>90 → VALIDA`, `≤90 →
//   Solicitar Prorrogação`; status gravado prevalece; `DIAS` dinâmico até
//   `Prorrogação Aceita`/`Rejeitada` e congelado depois. `podeSolicitar` só
//   quando o status é `Solicitar Prorrogação`.
// - `config.js`: `ABA_BDPRORROGATA = 'BdProrrogAta'`, `COL_PR_*` (0–5), guard de
//   leitura. `diagnosticos.js`: aba no `_dgContratoAbas`, grupo `licitacoes` e
//   contrato **104 → 105 funções** (AMB-01 ajustado).
// - Prova local (VM): fail-closed, código vazio sem leitura, status gravado com
//   DIAS congelado=12, DIAS dinâmico=18, >90→VALIDA, ≤90→Solicitar. Harness em
//   `%TEMP%\opencode\l2-controle-pr.js`.
// - Teste `LIC-05` (`E_CONTROLE_PR`); suíte **v1.38**, catálogo **46 → 47 casos**.
//
//
//
// ### ✅ L1 — leitura de processos da ata — **validado (19/11/2026)**
//
// > Gate: suíte do robô **46 casos · 754/754 · 0 falhas** (`v1.37`) + D1
// > (24 ok / 4 avisos / 0 falhas) — relatório `2026-11-19-L1-suite-v3`.
// > `LIC-04` 16/16; `LICIT-02` (prorrogação existente) 11/11, inalterado.
// > Correção colateral: `AMB-01` esperava 103 funções; contrato passou a 104.
//
// - Nova função `obterProcessosDaAta(codigo, token)` em `mdlicitados.js`: lê
//   **2 faixas** de BDPROCESSOS (colunas 1–20 e 26–40) e monta matriz esparsa
//   com índices `COL_PA_*` literais (R7). Filtros travados:
//   `STATUS GERAL != 'CANCELADO'` (não exclui `SALDO CANCELADO`) e
//   `STATUS DE TRAMITAÇÃO = 'TRAMITADO'`. Payload de 6 campos:
//   `numeroProcesso`, `quantidade`, `numeroOF`, `entregue`, `pendente`, `historico`.
// - **Função nova e paralela**: não altera `listarLicitacoes`, `prorrogarAta`,
//   saldos nem abas. Guard `exigirLeitura` + fail-closed.
// - Contratos: `config.js` (FUNCOES_LEITURA_COM_GUARD) e `diagnosticos.js`
//   (grupo `licitacoes`; **103 → 104 funções**) atualizados no mesmo ciclo.
// - Prova local (VM, 6 linhas): 2 `getRange` (sem `getDataRange`), 3 processos
//   retornados (CANCELADO e não-TRAMITADO filtrados; SALDO CANCELADO mantido),
//   campos corretos e fail-closed. Harness em `%TEMP%\opencode\l1-processos-ata.js`.
// - Teste `LIC-04` (`E_PROC_ATA`), suíte **v1.37**, catálogo **45 → 46 casos**.
//
//
//
// ### 📌 RETOMADA 19/11/2026 — Expansão da aba Licitações + card `BdProrrogAta`
//
// > Planejamento FECHADO em 18/11, **nenhum código funcional alterado**.
// > Fonte completa: `documentacao/checkpoints/CHECKPOINT_CONTINUIDADE_LIC_EXPANSAO_2026-11-18.md`
// > (decisões travadas, imagens em `modelos/`, âncoras de código, garantias de
// > não-regressão, lotes L1–L5 e 7 dúvidas pendentes).
// > Resumo: expansão da linha ao clicar; cards de processos filtrados por
// > `STATUS GERAL != CANCELADO` + `TRAMITADO`; card de validade gravando
// > **somente** em `BdProrrogAta` (já existente). `prorrogarAta`, saldos e todas
// > as abas ficam **intocados**. Status: `>90 dias → VALIDA`; `≤90 → Solicitar
// > Prorrogação`; terminal congela `DIAS`. Começar pelo **L1** após responder as
// > dúvidas do §6 do checkpoint.
//
//
//
// ### ✅ SUÍTE 100 % AUTOMATIZADA — nenhum passo manual restante (18/11/2026)
//
// > Pedido do proprietário: `testarSistemaCompleto()` deve ser executado pelo
// > **robô**, nunca manualmente. O robô ganhou o modo **`--canonico`**, que chama
// > a função **diretamente** (uma única execução) pelo bridge do Web App.
// > **Medição real:** a chamada única estoura o limite de **6 minutos do Apps
// > Script** ("Tempo máximo de execução excedido") — não é defeito do código.
// > Por isso o modo `--canonico` **cai automaticamente** para o runner fatiado
// > (`--suite`), que executa o **mesmo catálogo** (`testeSistema.js` v1.36),
// > um caso por execução, sem perder nenhuma asserção.
// >
// > Evidência: `smoke-p1-1/relatorios/2026-11-18-canonico-fallback2/` →
// > **45 casos · 737/737 · 0 falhas**. Comando único:
// > `node smoke-p1-1\robo-smoke.mjs --canonico`.
// > **Não é mais necessário abrir o editor para validar a suíte.**
//
// ### ✅ PROMOVIDO — produção `@574` (18/11/2026) — SINCRONIZAÇÃO FINAL
//
// > Deploy autorizado pelo proprietário. `clasp version` criou a **571** a partir
// > do `@HEAD` (18/18 SHA-256 idênticos ao Git) e o deployment de produção
// > `AKfycbwgfTogb7m-…` foi movido de **@570 → @571** (código validado), seguido
// > de **@572**, **@573** e **@574** (somente docs/comments) — **código idêntico
// > em todas**, mesma URL `/exec`, mesma configuração. A **@574** é o estado final
// > de sincronização: **Git HEAD == `@HEAD` == produção @574, 18/18 SHA-256**.
// > **Rollback = `versionNumber` 570.**
//
// | Gate | Evidência |
// |---|---|
// | Suíte (robô, web app, sem bypass, cópia isolada descartada) | **45 casos · 737/737 · 0 falhas** (`v1.36`) — `2026-11-18-final-suite` |
// | Diagnóstico (novo D1 do robô) | **24 ok / 4 avisos / 0 falhas** (os mesmos 4 avisos de dados) |
// | Smoke no `/dev` | **8/8 + D1** — `2026-11-18-final-smoke` |
// | Smoke na produção `/exec` @571 | **8/8 + D1** — `2026-11-18-prod-571` (V1 621 linhas, V2 badge, V5 C30 sem servidor, V8 PDF) |
//
// **No ar:** P1-2 (escrita em lote), P1-3 (miniatura primeiro + validação de
// upload), C28 (limite de LOGS), C29 (paginação no cliente). **A5 rejeitado por
// medição real** e revertido. **Nenhuma pendência de performance:** a suíte é
// 100 % executada pelo robô (`--canonico`, 737/737) e o diagnóstico pelo D1.
// Fora da etapa (backlog opcional): os 4 avisos de dados do diagnóstico, P1-5
// (senha padrão) e P2 (SPA/agregação no servidor — replanejamento, "se desejado").
//
// ### ❌ PERFORMANCE / A5 — REJEITADO NOVAMENTE (18/11/2026) — revertido
//
// > O proprietário autorizou reabrir o A5. Foi implementada uma versão diferente
// > da de 17/11: **21 colunas em 7 faixas**, matriz esparsa (índices `COL_PA_*`
// > literais, payload de 22 chaves byte a byte idêntico), sem cache. O harness
// > Node/VM provou **235.528 → 83.811 células (−64 %)** e payload idêntico.
// > **Ainda assim, o tempo real não melhorou** — medido com `--probe --reps 3`
// > no mesmo Web App, mesmo perfil e mesma planilha:
//
// | Versão | amostras (ms) | mínimo |
// |---|---|---|
// | Leitura completa (`getDataRange`) | 6183 / 6815 / 6304 | **6183 ms** |
// | A5 — 7 faixas seletivas | 6788 / 10243 / 10284 | **6788 ms** |
//
// **Veredito:** 7 chamadas `getRange` custam mais que a redução de células; a
// versão seletiva é **~10 % mais lenta no mínimo e muito mais instável** (até
// 10,3 s). Isso **confirma** a decisão de 17/11. O código do A5, o caso
// `LEIT-03` e o código `E_A5_SELETIVA` foram **removidos**; `listarRecebimentos`
// volta a `getDataRange()`. Suíte final: **45 casos · 737 asserções**
// (`v1.36`) + verificação D1 do diagnóstico. **A5 não deve ser reaberto sem uma
// medição que prove ganho de tempo — não de células.**
//
// ### ✅ PERFORMANCE / C29 — paginação no cliente — **implementado localmente (18/11/2026), pendente validação no editor/navegador**
//
// **O que mudou (`moduloLicitados.html`):**
// - `renderTabela` agora ordena uma vez em `ordenadosRecebidos` e renderiza só
//   `paginaAtualLinhas = slice(inicioPg, inicioPg + PAGINA_RECEBIDOS_TAM)`.
//   Novos controles `#paginacaoRecebidos` (Anterior / Página X de Y / Próxima),
//   com `irParaPaginaRecebidos(p)` **puramente local** (zero `google.script.run`).
// - `PAGINA_RECEBIDOS_TAM = 1000`: escolhido para que o **filtro padrão de produção
//   (621 linhas) caiba numa única página** — o smoke V1 (621 linhas na tabela) e
//   V2 (badge "621 de 3041") seguem válidos sem alteração.
// - `paginaRecebidos = 1` ao trocar filtro, limpar filtros ou recarregar.
// - Cards, badge, filtros e PDF continuam calculados sobre `filteredRegistros`
//   (lista **completa**) — nenhum contrato servidor/payload mudou.
//
// **Prova local (harness Node/VM com o código real extraído do HTML):**
// - filtro padrão: 621 `<tr>` e badge "621 de 3041" (idêntico ao smoke);
// - 3041 no filtro: página 1 = 1000 `<tr>`, página 2 = 1000, página 4 = 41;
//   **zero chamadas ao servidor** em renderização e troca de página; página
//   fora do intervalo é clampada.
//
// **Teste (R14):** `testeSistema.js` **v1.34**, caso **PAGINACAO-01** (módulo
// `PAGINACAO_CLIENTE_C29`, 8 asserções, estático lendo o HTML real): container,
// funções, slice, tamanho ≥ 621 (smoke), ausência de `google.script.run` na troca
// de página, cards/badge completos e reset da página. Código `E_PAGINACAO`.
// Catálogo **44 → 45 casos**; contrato segue **103**. 20/20 blocos `<script>` OK.
// **Pendente:** suíte no editor, NAV no `/dev` e smoke; **nenhum deploy ainda**.
//
// ### ✅ PERFORMANCE / C28 — limite de LOGS — **implementado localmente (18/11/2026), pendente validação no editor**
//
// **O que mudou (`mdusuarios.js`):**
// - Nova janela única `_janelaLogs_(sh)`: `getRange(1,1,1,largura)` para o
//   cabeçalho + `getRange(ini,1,n,largura)` com `n = min(última−1, 2000)` —
//   **as últimas 2000 linhas**, sem `getDataRange()`.
// - `listarLogs`: usa a janela e descarta do **payload** linhas com data anterior a
//   `LOG_RETENCAO_DIAS = 365`. Ordem, chaves e formato de data inalterados.
// - `getLogOptions`: usa a mesma janela (as opções passam a refletir o período
//   exibido). Guard `exigirLeitura` preservado nas duas funções.
// - **A aba LOGS não é apagada** — é trilha de auditoria; o limite é de leitura e
//   payload. Expurgo físico continua sendo decisão de retenção do proprietário.
//
// **Prova local (harness Node/VM com o código real, 5000 linhas):**
// - ANTES: 1 `getDataRange()` → payload com 5000 linhas;
// - DEPOIS: 2 `getRange` (`1,1,1,7` + `3002,1,2000,7`) → payload com **1990**
//   linhas (2000 da janela menos 10 antigas dentro da janela), formato preservado.
//
// **Teste (R14):** `testeSistema.js` **v1.33**, caso **LOGS-02** (módulo
// `LIMITE_LOGS_C28`, 9 asserções): guards, janela compartilhada, ausência de
// `getDataRange`, limites definidos, filtro de idade e fail-closed fora do editor.
// Código `E_LOG_LIMITE`. Catálogo **43 → 44 casos**; contrato segue **103**.
// `node --check` OK. **Pendente:** suíte no editor, diagnóstico e fumaça da tela
// de Logs; **nenhum deploy ainda**.
//
// ### ✅ PERFORMANCE / P1-3 — fotos/thumbnails — **implementado localmente (18/11/2026), pendente validação no editor**
//
// **O que mudou (`uteis.js`):**
// - `_fotoBlobDoDrive(id, preferThumbnail, forcarOriginal)`: `getThumbnail()` passou
//   a ser a **primeira** opção (data URL ≤ 200 KB) — antes o blob **original** era
//   baixado e convertido em Base64 para só então (se > 400 KB) tentar a miniatura.
//   Com a lista de 9 usuários isso baixava ~9 originais de até 400 KB por abertura
//   da tela. Novo parâmetro `forcarOriginal` preserva a qualidade do **preview do
//   modal** (`obterFotoDataUrlPorId`); avatar e lista usam miniatura.
// - `_uploadFotoParaDrive`: validação **server-side** de MIME (allowlist
//   jpeg/png/gif/webp + `_fotoSniffMime` por magic bytes) e tamanho (≤ 2 MB),
//   decodificando **antes** de tocar no Drive (sem arquivo órfão). O cliente já
//   validava; agora a chamada pública `google.script.run` também.
// - Coluna FOTO continua com **ID puro**; rota `?page=foto` continua proibida (C18).
//
// **Prova local (harness Node/VM com o código real, antes × depois):**
// - ANTES: `getBlob` → `getThumbnail`; DEPOIS: **só `getThumbnail`** (original não
//   é baixado); com `forcarOriginal`: só `getBlob`;
// - MIME inválido e >2 MB → `null` com **zero** chamadas ao Drive; PNG válido →
//   arquivo criado com `image/png`.
//
// **Teste (R14):** `testeSistema.js` **v1.32**, caso **FOTO-02** (módulo
// `FOTOS_THUMB_P1_3`, 12 asserções): miniatura antes do original, `forcarOriginal`
// no modal, allowlist + sniff + 2 MB, decodificação antes do Drive, rota de foto
// proibida e rejeição funcional de MIME inválido. Código `E_FOTO_THUMB`. Catálogo
// **42 → 43 casos**; contrato de públicas segue **103** (nenhuma função nova).
// `node --check` OK. **Pendente:** suíte no editor, diagnóstico e fumaça do fluxo
// de fotos; **nenhum deploy ainda**.
//
// ### ✅ PERFORMANCE / P1-2 — escrita em lote — **implementado localmente (18/11/2026), pendente validação no editor**
//
// > Autorização do proprietário em 18/11/2026 para concluir **todos** os ajustes de
// > performance, inclusive reverter decisões registradas e promover ao deploy.
// > Execução por lotes, nesta ordem: **P1-2 (este)** → P1-3 (fotos) → C28 (LOGS) →
// > C29/paginação → A5 (remediçāo) → P2 (SPA/agregação).
//
// **O que mudou (`mdlicitados.js`):**
// - `_confirmarRecebimentoSemLock`: (1) valida **todos** os itens antes de qualquer
//   escrita — item sem código ou com quantidade ≤ 0 aborta o lote inteiro com erro
//   claro e **zero gravações**; (2) calcula as 14 colunas de cada linha de
//   `BDCAD-REC` em memória; (3) calcula as 3 atualizações de `BDPROCESSOS` em
//   memória com `_pendStatusSaldo` + `_statusTravado` (C47/C49 intactos); (4) grava
//   com **1 `setValues`** em BDCAD-REC + **3 `setValues`** em BDPROCESSOS (linhas
//   não tocadas da faixa preservadas da matriz já lida). `setNumberFormat('@')` do
//   CÓDIGO preservado; `appendRow`/`setValue` por item **eliminados**.
// - `recalcularAgregadosCodigoUnico`: 3 `setValues` no lugar de 3 `setValue` por
//   linha; mesma trava C47/C49.
// - **Não há cache a invalidar:** `mapLic_v1`/`mapForn_v1` dependem de
//   BDLICITAÇÕES/BDFORNECEDORES, não alterados por recebimento.
//
// **Prova local (harness Node/VM com o código real, antes × depois):**
// - payload final de `BDCAD-REC`, `BDPROCESSOS` e retorno **byte a byte idênticos**
//   em cenário com 3 itens (inclui CANCELADO e EXCEDENTE);
// - chamadas de gravação: **ANTES 18** (3 `appendRow` + 3 `setNumberFormat` +
//   12 `setValue`) → **DEPOIS 5** (1 `setNumberFormat` + 4 `setValues`);
// - item inválido no meio do lote → `sucesso:false`, **0 gravações** (atômico).
//
// **Teste de regressão (R14):** `testeSistema.js` **v1.31**, caso **ESCRITA-01**
// (módulo `ESCRITA_LOTE_P1_2`, 11 asserções): estático — sem `appendRow`/`setValue`
// por item, `setValues` presente, formato `@`, validação atômica, guard C02,
// `_pendStatusSaldo`/`_statusTravado` preservados; funcional — fail-closed de
// escrita fora do editor. Código de erro `E_ESCRITA_LOTE`. Catálogo **41 → 42
// casos**; contrato de públicas segue **103**. `node --check` OK, `git diff --check`
// limpo. **Pendente:** suíte no editor (esperado **42 casos**), diagnóstico e fumaça
// do fluxo de recebimento; **nenhum deploy ainda**.
//
// ### Fechamento operacional confirmado — 12/11/2026
//
// A fumaça pós-deploy da produção `@559` foi executada pelo proprietário sem
// divergências observadas: login, menu/avatar, três módulos, PDFs, watchdog,
// logout/F5 e console. O ciclo P0-1..P0-6 está operacionalmente encerrado.
//
// Próximo ciclo seguro: **P1-1 — leitura por colunas e paginação**. Não reabrir os
// P0 nem reutilizar a tentativa antiga de P1-1: ela foi revertida porque usava
// `lerRangeAba`, função inexistente no workspace, e índices incorretos.
//
// Os quatro avisos do diagnóstico permanecem backlog de dados/conformidade, não
// bloqueios do ciclo fechado.
//
// ### Correção 12/11/2026 — P1-1 / A0 (remoção do código morto da tentativa revertida) — **FECHADO 13/11/2026**
//
// **O que foi encontrado (e não era visível na documentação):** o commit `1dce3fc`
// ("fix: encoding UTF-8 do config.js", 05/11/2026) deveria **substituir** um log
// com mojibake, mas **inseriu** um bloco inteiro de código de uma tentativa de
// P1-1 revertida dentro de `listarRegistrosLicitados` (`mdlicitados.js`). O bloco
// ficou **dentro** do ramo `if (!sh)` ("aba não encontrada") — logo **inalcançável**
// quando a aba existe — mas referenciava identificadores que **não existem no
// workspace**: `parametros` (em `parametros.pagina`) e `_obterDoCacheLeitura`, além
// de usar `cacheProc`/`cacheLic`/`d` antes de declarados. O `config.js` ficou com 3
// constantes órfãs (`ITEMS_POR_PAGINA`, `MAX_ITENS_POR_PAGINA`,
// `PAGINA_ATUAL_PARAMETRO`) referenciadas **só** por esse bloco.
//
// **Prova de que era inerte (e não uma regressão em produção):** execução do
// código real em Node/VM — `listarRegistrosLicitados` devolvia os 3 registros
// corretos no HEAD. **Não havia erro ativo.** O risco era latente: qualquer
// reindentação, refatoração ou remoção do guard `if (!sh)` transformaria o
// `ReferenceError` em erro **ativo**, e a leitura passaria a devolver `[]` em
// silêncio (o `catch` engole e loga). **A produção `@559` nunca foi afetada.**
//
// **O que o A0 fez (commit isolado):**
// - `mdlicitados.js`: removidas **54 linhas** de código morto (bloco de
//   paginação `parametros.pagina`, bloco de cache `_obterDoCacheLeitura`, logs
//   com mojibake e `var d` duplicados). O guard `if (!sh)` ficou **único e
//   correto**, com o log `❌ ERRO: Aba "..." não encontrada!` **byte a byte
//   preservado** e `return []` (fail-closed) na indentação correta.
// - **Única diferença observável:** o caminho "aba não encontrada" deixou de
//   emitir a **segunda** linha de log com mojibake (`â ERRO ... nÃo encontrada!`).
//   O valor de retorno ([]) é **idêntico** — provado por equivalência byte a byte.
// - `testeSistema.js` **v1.25**: novo caso **`LEIT-01`** (módulo
//   `LEITURA_COLUNAS_P1_1`) com 20 asserções que travam 3 invariantes:
//   (1) **estático** — nenhum identificador inexistente no corpo da função;
//   (2) **estático** — guard `exigirLeitura(token)` (C04) e expressões de índice
//   `COL_REC_*` (R7) preservados; (3) **funcional** — fail-closed sem sessão e
//   payload com o conjunto **exato** de 17 chaves **na mesma ordem** do contrato
//   (o bloco morto tinha `pendencia` **antes** de `ano`: a ordem errada passaria
//   despercebida). Catálogo **38 → 39 casos**; contrato de públicas segue **103**
//   (nenhuma função nova ⇒ `config.js`/`diagnosticos.js` intocados).
// - `config.js` **NÃO** foi tocado (restrição do proprietário): as 3 constantes
//   órfãs permanecem, inertes, até um ciclo autorizado.
//
// **Evidência local (harness Node/VM com o código real):**
// - equivalência HEAD × corrigido: payload **byte a byte idêntico** em 6 cenários
//   (listar, filtrar por ano, filtrar sem match, filtrar por data, aba ausente
//   em `listar` e em `filtrar`);
// - o caso `LEIT-01` **falha no HEAD** (2 asserções: `parametros` e
//   `_obterDoCacheLeitura`) e **passa 20/20** no corrigido — o teste discrimina
//   antes/depois — **nos DOIS contextos de runtime** (Web App e editor);
// - `AMB-01` (auto-teste do catálogo) **18/18**; cobertura **103/103**;
// - `node --check` **9/9** JS e **20/20** blocos `<script>`; `git diff --check`
//   limpo; `verificar-escopo-clasp.ps1` **18/18**;
// - baseline de leituras **inalterado** (3 chamadas, 121.726 células, payload
//   ~1,3 MB) — o A0 é neutro em desempenho por construção.
//
// ### Validação real no editor — 12/11/2026 (suíte v1.25 e diagnóstico v4.24)
//
// | Verificação | Resultado |
// |---|---|
// | `testarSistemaCompleto()` — 08:32:39→08:36:42 | **39 casos · 666 asserções · 665 OK · 1 FALHA** · 243,02 s · cobertura 103/103 · **os outros 38 casos TODOS PASSOU** |
// | A falha | **do MEU TESTE**, não do código: `LEIT-01` 19/20 — a asserção *"token falso ⇒ lista vazia"* é **inválida no editor**, porque `exigirNivel()` devolve `via:'EDITOR'` quando `_editorDoProprietario()` autoriza o dono (bypass C03/C04 por design — o mesmo motivo do `leit_guard`: *"runtime fail-closed skipado no editor"*). O projeto **já tinha** o padrão certo no `GUARD-01` (que passou 33/33) e eu não segui. |
// | **Correção (v1.26)** | as 2 asserções de fail-closed runtime do `LEIT-01` rodam **apenas fora do editor**; no editor entram 2 asserções positivas de "SKIP runtime do editor" — **total mantido em 20** nos dois contextos. O guard **estático** (`exigirLeitura` presente) cobre a regra no editor; o caminho real é validado no Web App e pelo `GUARD-01`. |
// | `diagnosticarSistema()` — 08:56:29→08:56:57 | **v4.24 → 24 ok / 4 avisos / 0 falhas** — **mesmos 4 avisos** de dados (`infra_abas`, `forn_integ`, `proc_regras`, `fn_orfas`), **nenhum aviso/falha novo** · 103 funções em todos os módulos · `leit_guard` OK (23 leituras) |
// | Veredito | **A0 FECHADO (13/11/2026)**: `testarSistemaCompleto()` v1.27 → **39 casos · 666 asserções · 666 OK · 0 falhas** · 328,07 s · cobertura 103/103; `diagnosticarSistema()` **v4.24 → 24 ok / 4 avisos / 0 falhas** (os mesmos 4 avisos de dados). Linha de base do tempo do A1 (probe LEIT-01): `⏱️ P1-1 — TEMPO DE LEITURA | listarRegistrosLicitados: 8781 ms | filtrarRegistrosLicitados: 9599 ms | registros: 3041 | payload: 1199704 bytes`. O A1 conservador está **LIBERADO**. |
//
// > ⚠️ **Lição (registrada no `Agents.js` §10.3):** um teste de **guard** que roda
// > **no editor** precisa considerar o **bypass do proprietário** — senão acusa
// > FALHA com o código **correto**. Antes de escrever a asserção, ver como os casos
// > vizinhos (`GUARD-01`) tratam.
//
// ### Volumes REAIS medidos no editor (12/11/2026) — corrigem as estimativas do diagnóstico
//
// | Aba | Estimativa do diagnóstico | **REAL** | Fonte |
// |---|---|---|---|
// | BDCAD-REC | 3.073 | **3.041** | `rec_integ`: "3041 IDs únicos" |
// | **BDPROCESSOS** | ~1.190 ❌ | **3.991** | `cards` v2.9: "Linhas BDPROCESSOS (sem header): 3991" |
// | — linhas **sem** Nº de OF | ~1.190 | **1.193** | `cards`/`proc_agreg`: "linhas sem OF: 1193" |
// | BDFORNECEDORES | 464 | **466** | `forn_integ`: "466 fornecedor(es)" |
// | LOGS | ~4.000 ❌ | **856** | `logs_saude`: "LOGS: 856 linha(s)" |
// | LOGIN | 16 | **9** | `usr_integ`: "9 usuário(s)" |
// | SESSOES | 43 | **30** | `sess_saude`: "30 linha(s)" |
// | BDLICITAÇÕES | ~400 | **~400 (ESTIMATIVA)** | não sai no diagnóstico |
//
// **Erro meu:** li *"1,19 mil linhas sem Nº OF"* (`Agents.js:669`) como se fosse o
// **TOTAL** do BDPROCESSOS — é o subconjunto **sem** OF. O total é **3.991**
// (3,4× maior). O baseline real é **pior** e o **ganho do A1 é maior**:
//
// | função | ATUAL (real) | A1 conservador | Δ |
// |---|---|---|---|
// | `listarRegistrosLicitados` | **286.443** | **63.338** | **−77,9 %** |
// | `obterAnosRecebimento` | 235.469 | 83.811 | −64,4 % |
// | `listarRecebimentos` | 235.469 | 235.469 | 0 % (A5 pendente) |
// | **aba Recebidos (abrir)** | **329.017** | **102.871** | **−68,7 %** |
// | **aba Recebimento (abrir)** | **470.938** | **319.280** | **−32,2 %** |
// | **filtro com data** | 286.443 | **63.338** | **−77,9 %** |
//
// **A0 concluído (13/11/2026):** validação real no editor feita — `testarSistemaCompleto()` v1.27 → **39 casos · 666 asserções · 666 OK · 0 falhas**; `diagnosticarSistema()` v4.24 → **24 ok / 4 avisos / 0 falhas** (mesmos 4 avisos de dados). Robô Smoke P1-1 executado com sucesso (suíte `--suite`: 39 casos · 666/666).
//
// **Envio ao `@HEAD` (12/11/2026, 08:31:05):** `clasp push --force` — **18
// arquivos** (escopo conferido antes: 18/18). **SEM deploy**: `clasp push` não
// versiona nem implanta, a lista de versões continua terminando em 559 e a
// produção segue **`@559`** (`AKfycbwgfTogb7m-…`), intocada. Verificação por
// `clasp pull` numa pasta **temporária** (a árvore de trabalho não foi tocada):
// **SHA-256 18/18 idênticos** ao HEAD local; no remoto, `mdlicitados.js` está
// **sem** `parametros.pagina`/`_obterDoCacheLeitura` e **com** o guard +
// as 17 chaves, e `testeSistema.js` está com v1.25 + `LEIT-01`.
//
// **Dívida técnica registrada (decisão do proprietário, 12/11/2026):** as 3
// constantes órfãs do `config.js` (`ITEMS_POR_PAGINA`, `MAX_ITENS_POR_PAGINA`,
// `PAGINA_ATUAL_PARAMETRO`) **NÃO são removidas neste ciclo** — registradas como
// item **C50** na seção P3 desta memória e anotadas na tabela de arquivos do
// `Agents.js`. São **inertes**; o risco é apenas de leitura: o nome
// `ITEMS_POR_PAGINA` sugere um contrato de paginação que **não existe**.
//
// **Próximo sub-lote:** **A1** (leitura por colunas em `listarRegistrosLicitados`,
// **modo conservador**) — **LIBERADO a partir de 13/11/2026** (após fechamento do
// A0). Preservar índices `d[i][COL_*]`, faixas iniciadas na coluna 1, largura por
// `Math.max(COL_*)`, **sem** A5, **sem** paginação, **sem** alteração de payload.
// **A5** (`listarRecebimentos` em faixas) exige medição comparável de tempo no
// editor e **não está decidido**.
//
// **A1 aplicado LOCALMENTE em 13/11/2026 — pendente validação no editor:**
// faixas iniciadas na coluna 1 em `listarRegistrosLicitados` (BDPROCESSOS:
// `getRange(2, 1, ultimaProc - 1, larguraProc)`, larguraProc =
// `Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1`; BDLICITAÇÕES:
// `getRange(2, 1, ultimaLic - 1, larguraLic)`, larguraLic =
// `COL_LIC_CLASSIFICACAO + 1`); guardas `ultima < 2` e `getMaxColumns() < largura`
// (fallback `getDataRange()`); BDCAD-REC mantido com `getDataRange()`; índices
// `d[i][COL_*]` intocados; payload, assinatura e `config.js` inalterados.
// `testeSistema.js` **v1.28** traz o caso **LEIT-02** (catálogo **40 casos**);
// **v1.29** corrige o seu único assert estático errado (literal `BDCAD-REC`
// inexistente no fonte → `ABA_BDCAD_REC` + `var d = sh.getDataRange().getValues()`).
// **A1 enviado ao `@HEAD`** (commit `659ac7f`, 18/18 às 12:25:10; 18/18 SHA-256
// Git↔@HEAD; produção **@559** intocada). Editor 12:30:35 (@HEAD v1.28):
// **683/684** — única falha = assert do LEIT-02; LEIT-01 20/20; probe
// **8128 ms** (vs 8781 ms na base); payload idêntico; 103/103. Robô 15:32:
// V1–V4, V6, V7 ✅; **V5 ❌** (placeholder `<tr>` contado — bug do robô, corrigido);
// **V8 ❌** (timeout 90 s; transitório). **Robô 15:45: 8/8 PASSOU** — V5 ✅ 20,6 s,
// **V8 ✅ 2,1 s** (PDF `SIGAS_Recebidos_20261113_1246.pdf`, 9.307.325 bytes, `%PDF`)
// → falha das 15:32 era transitória, sem relação com o A1. **v1.29 commitada
// localmente (`b3b8539`); push do `@HEAD` NÃO autorizado ainda.** Pendente para
// o fechamento do A1: autorização do push da v1.29 → suíte no editor (esperado
// **684/684**, anotar probe LEIT-01) → robô `--suite` → registro final/fecho.
//
// **v1.29 enviada ao `@HEAD` em 16/11/2026 (07:57:54)** — `clasp push --force`,
// **18 arquivos** (escopo `verificar-escopo-clasp.ps1` 18/18 conferido antes).
// Backup local dos 18 arquivos em `%TEMP%\opencode\a1-v129-push-backup-*`.
// Verificação por `clasp pull` em pasta **temporária**: **18/18 SHA-256
// idênticos**, `TESTES_VERSAO = 'v1.29'`. Produção segue **@559** (sem deploy).
// Pendente: suíte no editor (esperado **40 casos · 684/684**) + robô `--suite`.
//
// ### Correção 16/11/2026 — P1-1 / C30 (filtro de data no cliente) — **enviado ao `@HEAD`, validação no editor pendente**
//
// **Problema:** `aplicarFiltros` (moduloLicitados.html) chamava
// `filtrarRegistrosLicitados` **sempre que havia data** no filtro, embora o
// cliente já tivesse `allRegistros` completo. Era uma **segunda leitura integral**
// da planilha por clique: ~9,6 s medidos antes do A1 e ~6,9 s depois (payload
// 1.199.704 bytes, 3.041 registros) — o único filtro que voltava ao servidor.
//
// **O que o C30 fez (local, mesmo ciclo do A1):**
// - `moduloLicitados.html`: novos helpers `_dataFiltroCliente` (parse local,
//   aceita `AAAA-MM-DD` e `DD/MM/AAAA`, **sem UTC**) e `filtrarPorDataCliente`
//   (filtra `recebEm`, limites **00:00:00.000** e **23:59:59.999**, descarta
//   registro sem data/inválida quando há limite). `aplicarFiltrosCliente` recebe
//   `fDi/fDf` e aplica o filtro no fim; `aplicarFiltros` só chama o cliente.
//   A semântica é a mesma do servidor (`_parseDataFiltroLocal` /
//   `_converterDataBRParaDate`).
// - `mdlicitados.js` **não** foi tocado: `filtrarRegistrosLicitados` continua
//   público como contrato (e continua coberto pelo `LEIT-01`/`LIC-01`).
// - `testeSistema.js` **v1.30**: caso **FILTRO-01** (estático, lê o HTML real via
//   `HtmlService`) + código **E_FILTRO_DATA** no mapa. Trava: helpers presentes,
//   `aplicarFiltros` **sem** `filtrarRegistrosLicitados`, `fDi/fDf` repassados,
//   fontes expostas ao navegador e `NAV-10` existente. Catálogo **40 → 41 casos**;
//   contrato de públicas segue **103**.
// - `testesRunner.js` **v1.3**: `_testesFontesFrontend_` expõe
//   `_dataFiltroCliente`/`filtrarPorDataCliente` (o NAV-10 avalia o código real).
// - `testesNavegador.html` **v1.3**: caso **NAV-10** — parse ISO sem recuo UTC,
//   intervalo de um dia, 23:59:59 incluído, registros sem data/inválidos fora do
//   intervalo, sem datas devolve cópia e a lista original fica intocada.
//
// **Projeção:** o custo de servidor do filtro com data vai a **zero** (o
// `filtrarRegistrosLicitados` deixa de ser chamado pela tela); a linha
// "filtro com data 286.443 → 63.338 (−77,9 %)" da tabela de volumes fica
// **superada** — o ganho agora é não ler. O tempo percebido passa a ser só o
// filtro em memória (3.041 registros).
//
// **Validação local (16/11/2026):** `node --check` 3/3 JS · blocos `<script>`
// 8/8 (moduloLicitados 6, testesNavegador 1, telaTestes 1) · harness Node com o
// código real extraído do HTML: ISO `2026-10-19` → 19/10 local, BR idem, vazio e
// inválida → `null`, um dia → só o dia, `>=` inclui 23:59:59, `<=` fecha o dia e
// descarta sem data, sem datas devolve cópia · `verificar-escopo-clasp.ps1` 18/18.
//
// **Enviado ao `@HEAD` em 16/11/2026 (08:14:32)** — `clasp push --force`,
// **18 arquivos** (backup local antes); `clasp pull` em pasta temporária:
// **18/18 SHA-256 idênticos**, `TESTES_VERSAO = 'v1.30'`,
// `TESTES_RUNNER_VERSAO = 'v1.3'`, `NAV-10` e `filtrarPorDataCliente` presentes
// no remoto. Produção segue **@559** (sem deploy).
//
// **Decisão do proprietário (16/11/2026):** validar **A1 + C30 numa única
// suíte** no `@HEAD` v1.30, em vez de duas rodadas — o A1 já tinha os 3 asserts
// funcionais verdes na v1.28 e o único item não rodado era o assert estático
// corrigido na v1.29 (verificado no fonte). Esperado: **41 casos · 695
// asserções** (684 + 11 do FILTRO-01), contrato **103**, probe do LEIT-01
// anotado; depois robô `--suite` e **NAV-10** no `/dev`.
//
// **VALIDAÇÃO REAL NO EDITOR (16/11/2026, 08:27:45→08:31:38) — A1 + C30 VERDES:**
// `testarSistemaCompleto()` **v1.30 → 41 casos · 695 asserções · 695 OK · 0
// falhas · 233,14 s · cobertura 103/103**. Casos novos com folha limpa:
// `FILTRO-01` **11/11**, `LEIT-02` **18/18**, `LEIT-01` **20/20**, `RUN-01`
// **79/79**, `AMB-01` **18/18**. Probe do A1 (mesma planilha, 3.041 registros):
// `listarRegistrosLicitados` **5340 ms** (base **8781 ms**, **−39,2 %**) ·
// `filtrarRegistrosLicitados` **5036 ms** (base **9599 ms**, **−47,5 %**) ·
// payload **1.199.704 bytes idêntico**. O log com “❌ FALHA em [X]”, “Y-TESTE
// XPASSO" e "W-TESTE exceção: boom proposital" é o **auto-teste do catálogo**
// (AMB-01) exercitando os estados de propósito — não é falha da suíte.
//
// **C30 PROVADO NO `/dev` (16/11/2026, 11:42:59→11:43:37) — robô smoke v1.2:**
// 8/8 verificações, 37,52 s. O V5 foi reescrito para provar o **caminho do
// cliente** e o resultado é inequívoco: `c30NoFrame`
// `{filtrarPorDataCliente:true, _dataFiltroCliente:true}`, `hookViuChamada:
// false`, **zero** `filtrarRegistrosLicitados` nas `chamadasServidor` (só as 2
// `listarRegistrosLicitados` do boot menu→licitados), janela impossível zerada
// com `waited: 0` (badge `0 de 3041`) e V5 em **1.756 ms**. Comparação com o run
// anterior (10:57, página antiga em cache): 3 chamadas ao servidor, `hookViu`
// `true`, janela impossível com `waited: 7.882 ms` e V5 em 9.468 ms — **5,4×
// mais rápido e sem rede**. O run anterior **não** era evidência do C30 (media
// o código v1.29); a causa era cache de HTML no perfil do robô, agora
// neutralizado por `Network.setCacheDisabled` na sessão e nos OOPIFs +
// `&_cb=` na URL do módulo. **O V5 antigo passava nos dois códigos** (afirmava
// que "o cliente não tem lógica de data") — verde que não discriminava nada.
//
// **SUÍTE PELO ROBÔ `--suite` (16/11/2026, 11:46:54→11:53:49) — 41 casos ·
// 695/695 · 0 falhas · 414,34 s · `runId RUN-20261116-084659-7398`:**
// rodou no **WEB APP** (não no editor — o bypass do proprietário não vale ali),
// numa **cópia isolada** descartada ao final (`copiaDescartada: true`, C48
// limpo). Conferência independente do JSON: 41 `verificacoes`, soma das
// asserções **695**, aprovadas **695**, **nenhum** caso fora de `PASSOU`;
// `resumoFinalizador` = `{total:41, passou:41, falhou:0, parcial:false,
// ignorado:0, xpasso:0, xfail:0}`. Isso fecha o **proxy repetível** do P1-1: o
// número bate com o do editor, mas em ambiente sem bypass e automatizado.
//
// **Bug cosmético corrigido no robô (v1.2, mesmo dia):** o log por caso lia
// `c.status === 'OK'` (o runner devolve `PASSOU`) e imprimia
// `undefined/undefined` (lia `assercoes`/`aprovadas` no resultado cru, que usa
// `total`/`aprovados`). Resultado: a suíte verde aparecia como 41 linhas
// "AVISO". O log agora lê o caso já mapeado e rotula `OK`/`FALHA`/`AVISO`
// corretamente. **Não invalida o run de 11:46** — o JSON estava certo, só a
// linha de console estava errada.
//
// **`@HEAD` sincronizado e conferido (16/11/2026):** a comparação SHA-256 antes
// do push acusou **17/18** — só o `sigasMemory.js` divergia (o espelho foi
// regenerado depois do último envio). `clasp push --force` enviou os 18 e o
// `clasp pull` em pasta temporária confirmou **18/18 idênticos, 0
// divergentes**. `verificar-escopo-clasp.ps1` → **escopo correto, 18 arquivos,
// nenhum proibido**. **Nenhum deploy**: a lista de versões termina em **559** e a
// produção segue nela.
//
// ### ✅ P1-1 / A5 DECIDIDO — NÃO APLICÁVEL (17/11/2026)
//
// > **A5 (`listarRecebimentos`) rejeitado por medição; cache rejeitado por limite
// > do `CacheService`.** Nenhum código de A5/cache fica no repositório: o
// > workspace foi revertido ao conteúdo commitado (`HEAD`, o conteúdo validado da
// > @567); a produção passou a servir esse conteúdo em **@569** (18/18 SHA-256
// > idêntico ao workspace; fumaça **12/12**), com a **@570** acrescentando apenas
// > os docs finais — código idêntico.
//
// | Decisão | Evidência | Conclusão |
// |---|---|---|
// | A5 — faixa por colunas (padrão conservador) | colunas usadas vão de `COL_PA_NUMOF` (0) a `COL_PA_EMBREVE3` (**57**) ⇒ largura mínima real = **58 de 59** (~**1,7 %** menos células) | **sem ganho** — padrão não se aplica |
// | A5 — `listarRecebimentos` com cache 5 min (TTL 300 s, invalidação no CRUD) | payload medido pelo probe em 2798 registros: **1.455.884 bytes** > limite de **100.000 bytes** do `_cacheSet` → `_cacheSet` **ignora silenciosamente** e `_cacheGet` **nunca acerta** | cache **inútil e código morto** — revertido |
// | A5 — probe controle @567 (min/3) | 7.146 / 7.192 / 7.330 ms; probe @568 (com cache) 4.715 / 5.543 ms ⇒ diferença **dentro do ruído**, cache nunca acertou | nada a otimizar por esta via |
//
// `listarRecebimentos` fica **como está** (leitura completa de BDPROCESSOS):
// 7 s aceitos; a aba Recebidos usa o filtro de data no cliente (C30), fora do
// caminho crítico de abertura. Para ganho real seria preciso outro formato
// (paginação, colunas seletivas, `CacheService` de chunking) — decisão do
// proprietário, com medição antes.
//
// ### ✅ P1-1 PROMOVIDO — código em produção = `570` (17/11/2026)
//
// > **Ciclo fechado e no ar.** A0, A1, **A2, A3, A4** e C30 estão em produção: a **570** é o
// > código validado (== @569 + docs finais da conferência dos prints; **código
// > idêntico** ao conteúdo 18/18 SHA-256 validado na @569). Marcos do ciclo:
// > 566 = A2/A3/A4, 567 = docs, **568 = cache morto de `listarRecebimentos`
// > (rejeitado e revertido)**, 569 = conteúdo validado, 570 = docs finais
// > (sincronização clasp/git/memória). Mesmo deployment `AKfycbwgfTogb7m-…`,
// > mesma URL `/exec`, mesma configuração `ANYONE`/`USER_ACCESSING`.
// > **Rollback = `versionNumber` 569** (ou 567, conteúdo validado anterior).
//
// **Como foi fechado (17/11/2026):**
//
// | Gate | Evidência |
// |---|---|
// | 1. Navegador | **10 casos · 106/106 asserções**; `NAV-10` **10/10** (`E_FILTRO_DATA`); cobertura da tela 100% |
// | 2. Diagnóstico | `diagnosticarSistema()` v4.24 → **24 ok / 4 avisos / 0 falhas**, `leit_guard` OK, os mesmos 4 avisos de dados |
// | 3. Suíte (bônus) | **41 casos · 696/696 · 0 falhas · 103/103**; probe A1 **6.217 ms** (−29,2 %) e **7.120 ms** (−25,8 %); payload 1.199.704 bytes idêntico |
// | 4. Promoção | `clasp version` → **569** (código) e **570** (só docs finais); conteúdo de ambas **18/18 SHA-256** idêntico ao workspace; `clasp update-deployment … -V 570`; fumaça §3.3 **12/12** em @569 (V1–V8 + F1–F4), código idêntico na @570 |
//
// **P1-1 / A2/A3/A4 — leitura por faixa de colunas (modo conservador, coluna 1):**
//
// | Sublote | Alvo | Colunas lidas | Probe antes → depois (min/3) | Δ |
// |---|---|---|---|---|
// | **A2** | `obterAnosRecebimento` | 59 → **21** (−64 %) | 5.702 → **3.900 ms** | **−31,6 %** |
// | **A3** | `_mapLicitacoes` | 21 → **5** (−76 %) | cache mais leve | — |
// | **A3** | `obterAtasLicitacoes` | 21 → **8** (−62 %) | 9.551 → **6.405 ms** | **−32,9 %** |
// | **A4** | `obterOpcoesLicitacoes` | 21/11/4 → **8/3/4** | 6.522 → **4.438 ms** | **−31,9 %** |
// | **A3** | `listarLicitacoes` | 21 (completa) | 16.363 → **9.458 ms** | **−42,2 %** |
//
// Todos os índices `d[i][COL_*]` literais intocados; guardas `ultima<2` e
// `getMaxColumns()<largura` (fallback `getDataRange`). Suíte **41/41 · 696/696**.
//
// **Duas correções de registro (valem para o futuro):**
//
// 1. `NAV-10` tem **10 asserções** (não 11) e o total do navegador é **106**
//    (não 107) — o checkpoint anterior contava 1 a mais.
// 2. **Teste de navegador roda no `/dev` da implantação `@HEAD`**
//    (`AKfycbygVz44…`), nunca no `/dev` de uma implantação **versionada**: essa
//    serve o snapshot da própria versão. Foi o que fez a tela de testes mostrar
//    **9 casos** (catálogo v1.2, o da 559) em vez de 10.
//
// ### ✅ Smoke AUTOMATIZADO da produção — PASSOU 8/8 (17/11/2026)
//
// > **O critério do robô está cumprido na produção.** V1–V8 no `/exec` da versão
// > em produção: **8/8 · 0 falhas · 26,04 s** · `ambiente: producao (/exec)`.
//
// | Verificação | Evidência real |
// |---|---|
// | V1 tabela | **621 linhas** · 13 colunas · `0394/2026 · L FERREIRA · 4864/2026 · Ciprofloxacino…` |
// | V2 badge | **"621 de 3041 registro(s)"** |
// | V3 selects | 4 populados: **264 / 1024 / 4 / 9** |
// | V4 cards | 6 com valor: **411 OFs · 621 filtrados · 125 fornecedores · 30 pendências · 606 armazenados · R$ 11,89 mi** |
// | V5 C30 | `filtrarPorDataCliente` + `_dataFiltroCliente` presentes; janela ampla **621**, janela impossível **0 de 3041** com tabela vazia; **zero** chamada de filtro ao servidor |
// | V6 filtro texto | `3MED` → **5 de 3041** (5 linhas) |
// | V7 console | **16 eventos · 0 suspeitas** |
// | V8 PDF | **9.307.335 bytes**, cabeçalho `%PDF`, `SIGAS_Recebidos_20261117_0845.pdf` |
//
// **Três armadilhas descobertas (valem para o futuro):**
//
// 1. **O módulo não lê `?t=`.** O `doGet` valida (C21) e o app **apaga** o
//    parâmetro da URL (`history.replaceState`); daí em diante o token vem de
//    `localStorage.token_sessao`. Em perfil limpo, o robô precisa **plantar** o
//    token no storage do app antes de abrir a tela interna — sem isso o app cai
//    em `?page=login` **mesmo com token válido**.
// 2. **`_tokenRotaValido` é somente leitura** (não faz ping de atividade):
//    sessão parada há mais de **20 min** é recusada **na rota**, embora
//    `validarToken` ainda a renove. Smoke de produção exige token **fresco**.
// 3. **Sessão CDP de iframe destruído não responde** (`Runtime.evaluate` fica
//    pendurado até o timeout global). O robô agora descarta sessões destacadas,
//    aplica **prazo por sondagem**, aceita `alert`/`confirm` automaticamente e
//    tem o modo **`--dump`** (frames + `validarToken` no servidor + print).
//
// ### ✅ Fumaça §3.3 AUTOMATIZADA — PASSOU 12/12 (17/11/2026)
//
// > Com credenciais em **variável de ambiente** (nunca no comando nem em arquivo),
// > o robô fez o **login real** (`modoAuth: login`) e rodou, além do V1–V8, os
// > quatro testes de navegação do modo **`--fumaca`**:
// > **12/12 · 0 falhas · 95,23 s**.
//
// | Teste | Evidência |
// |---|---|
// | **F1 menu** | nome **"Gestor"**, papel **"Administrador(a)"**, 4 cards (Usuários · Gestão de Licitados · Gestão de Fornecedores · Notificações e Sanções), botão de sair visível, **SIGAS V.1.13.0**; avatar **sem foto** → fallback pelo ícone (esperado no P0-6) |
// | **F2 módulos** | Usuários, Licitados e Fornecedores abrem pelo token, títulos corretos, **nenhum** cai no login |
// | **F3 watchdog** | `watchdog v2.6 iniciado` · `params servidor {"avisoSeg":20,"validadeHoras":24,"timeoutMin":20}` · `validação inicial valida=true` |
// | **F4 logout** | "Encerrar Sessão" **limpa** localStorage e sessionStorage; o **token encerrado é recusado pelo gate** ao tentar reabrir `?page=licitados` (volta ao login) |
//
// Depois do F4 o robô **refaz o login**, então o perfil segue utilizável.
// A **conferência visual dos prints foi confirmada pelo proprietário em
// 17/11/2026** (`prod-569/evidencias/F1.png`, `F2.png`, `F4.png`): menu com
// Gestor/Administrador(a)/4 cards/sair/avatar `@` sem foto, módulo Fornecedores
// dentro do app (os outros 2 com título no JSON) e tela de login pós-logout, com
// a senha preenchida apenas por autofill do Chrome. **Fumaça §3.3 encerrada** —
// nenhum passo humano restante.
//
// **Pendências (não bloqueiam o ciclo):**
// 1. ~~conferência visual das telas~~ — **concluída em 17/11/2026** (acima);
// 2. subir esta documentação ao `@HEAD` — **feito em 17/11/2026**, junto com as
//    versões seguintes à 560 (só comentários): `@HEAD` e produção estão
//    byte-a-byte iguais;
// 3. backlog de dados/conformidade: os 4 avisos do diagnóstico.
//
// **Não fazer ao retomar:** reabrir A0/A1/C30 (validados), começar A2/A4 sem
// medição, mexer em A5, ou implementar paginação no servidor.
//
//
//
//
// ### Correção 11/11/2026 — P0-5 (cache de validação de sessão) e P0-6 (avatar adiado)
//
// Ciclos **P0-5** e **P0-6** implementados em ciclos separados, com testes de regressão
// no mesmo ciclo (R14), diagnóstico e contrato de UI atualizados, **validados no editor e
// no navegador (`/dev`)** e **promovidos para a produção** em 11/11/2026 (autorização
// explícita do proprietário): o deployment `AKfycbwgfTogb7m-…` passou da versão **557**
// (P0-4) para a **559**, **mesma URL `/exec`**, com o conteúdo servido **byte-a-byte igual
// ao git HEAD** (SHA-256 de 18/18 arquivos).
//
// **O que muda para quem opera:**
//
// - **P0-5:** cada ping do watchdog e cada leitura de tela deixa de ler a aba SESSOES
//   inteira (o `CacheService` responde por até 60s, **com chave por token**). O token
//   continua sendo conferido **localmente** (validade absoluta + inatividade) e a
//   **autoridade final continua sendo a aba SESSOES**. O logout e o novo login invalidam
//   o cache na hora. Janela residual aceita: **até 60s** para um token encerrado se a
//   invalidação falhar (registrada em log).
// - **P0-6:** a foto do usuário aparece **depois** que a tela monta (antes disputava a
//   renderização inicial). O ícone continua sendo o fallback; sem sessão, sem foto ou
//   com erro, nada quebra.
//
// **Já validado (11/11/2026):** suíte no editor **646/646 · 0 falhas** (catálogo v1.24,
// 38 casos, cobertura 103/103, 275,66s) · `validarCacheSessaoP05()` **75/75** ·
// `diagnosticarSistema()` v4.24 **24 ok / 4 avisos / 0 falhas** (28 testes) · navegador
// `/dev`: blocos A (avatar com atraso), B (watchdog, logout, acesso pós-logout, token
// inválido), C (coluna MARCA) e D (**NAV-09 PASSOU 16/16**) · **promoção para a produção
// (versão 559)**.
//
// **Único passo operacional restante:** a **fumaça pós-deploy** (§3.3 do `Agents.js`) na
// URL de produção — login, menu e avatar · três módulos · PDFs · watchdog e "Permanecer" ·
// logout e F5 · console sem erros. **Rollback** (se algo escorregar): reverter o
// `versionNumber` do deployment para **557**.
//
// ### Correção 05/11/2026 — escopo do CSS da tabela de Licitações
//
// O seletor que ocultava a 5ª coluna estava definido como
// `#viewLicitacoes table th/td:nth-child(5)`. Como a tabela **Itens da Ata**
// também fica dentro de `#viewLicitacoes`, a regra ocultava sua coluna
// **MARCA**. O seletor foi restringido para
// `#licListWrap .tbl-wrap > table th/td:nth-child(5)`, atingindo somente
// **Validade** da tabela principal de Licitações. Não alterar os seletores
// `.rec-itens-table`, pois a 5ª coluna dessa tabela é **MARCA**.
//
// **Versão:** v40 · **Criada em:** 20/10/2026 · **Atualizada em:** 12/11/2026 · **Agente:** Codex / GPT-5
// **Fonte canônica:** `sigasMemory.md`
// **Espelho para clasp:** `sigasMemory.js` (mesmo conteúdo, cada linha com `// `)
// **HEAD do repositório:** `bb4739e` (**estado final do ciclo P0-5 + P0-6**, com a promoção para a versão 559 registrada; o `4167108` era o HEAD real quando este cabeçalho foi escrito pela primeira vez e já foi corrigido — **este commit de documentação vem logo depois**, então o HEAD real da branch `main` é o hash do último commit; este campo aponta para o commit de **código + promoção**) · **Deploy em produção:** `AKfycbwgTogb7m-...` = **`@559`** (mesmo deployment ID e mesma URL `/exec`, **promovido de 557 → 558 → 559** em 11/11/2026 → **a produção agora serve o P0-5 + P0-6**; rollback = reverter o `versionNumber` para 557 (P0-4) ou 558 (mesmo código, sem as docs do fechamento)) · **Implantação usada na validação:** `AKfycby-hQn7Ev4c3wlOIyui-OmKeU7bhOWH3hgL7sRNXOjutaWJNTlt5XxqcuCcmxTVpRXAUA` = **`@556 - P0-4 validacao`** · **Implantação do HEAD fechado:** `AKfycbxAJkQgx2LlpfTQdQLxlI3dkQ-2IiAjCic_B5MobzOmrhOl5cNuIdUma5WGN2wZl3I8ng` = **`@557 - P0-4 fechado`**
//
// > **Sobre o estado do workspace:** "árvore limpa" neste documento significa **apenas os
// > arquivos RASTREADOS**. Na época existiam 10 arquivos não rastreados pré-existentes
// > (`.opencode/`, prompts soltos, docs de consulta, `Skill1.0/skill/extracted/`,
// > scripts legados). Em **03/12/2026** houve reorganização: os documentos
// > rastreados foram movidos com `git mv` para `documentacao/` e os soltos para
// > `documentacao/prompts/`, `documentacao/consultas/`, `scripts/legado/` e
// > `projetos/` — **nada foi apagado** e nenhum arquivo do push saiu da raiz.
// > Registro completo em `documentacao/LEIA-ME.md`.
// >
// > **Regra obrigatória:** ler este arquivo antes de qualquer correção e atualizá-lo
// > no mesmo commit da alteração. Ver `Agents.js` §1.3.
// >
// > **Se você só tem o `sigasMemory.js`** (ex.: após um `clasp pull` limpo), o
// > conteúdo é o mesmo: recrie este `.md` removendo o prefixo `// ` de cada linha.
// >
// > **Gerador do espelho:** `gerar-espelho-memoria.ps1` grava UTF-8 **sem BOM** e
// > com **LF** (mesmo padrão deste `.md`). Não editar o `.js` à mão.
// >
// > **Numeração:** a reestruturação das abas está em **C01** (contrato de abas).
// > **C02** = autorização server-side das escritas · **C03** = manutenção
// > destrutiva · **C04** = leituras · **C05** = credencial exposta · **C06** = escopo
// > do push · **C49** = regra vigente de CANCELADO/SALDO CANCELADO (STATUS EMPENHO).
// > Se a sua numeração for outra, ajuste aqui antes de continuar.
// >
// > **Estado do ciclo (28/10/2026):** a aba **Licitações** (BDLICITAÇÕES) foi
// > implantada por completo — cards 3m/6m, filtros, tabela, workspace de ata em
// > lote, edição, exclusão, prorrogação, link e PDF — e passou a ser a aba
// > **ativa por padrão** no `moduloLicitados` (v2.8). Contrato novo: **21 colunas**
// > (`COL_LIC_LINK_ATA = 20`) e aba separada **LISTA ITEMS** (4 colunas, sem ID).
// > Backend `mdlicitados` **v3.2** (BLOCO 8), `config` **v1.14**, `diagnosticos`
// > **v4.18** e suíte **v1.20** (catálogo com **35 casos**, inclui `CACHE-01`;
// > execução real pendente **naquela data** — hoje: catálogo **v1.24**, 38 casos,
// > **646/646** no editor).
// >
// > **1ª execução real (28/10/2026 12:00, editor):** a suíte **estourou o tempo
// > máximo (6 min)** e revelou 2 defeitos reais: (a) `AMBIENTE_TESTES_F1` ainda
// > travava o contrato em **82** funções (o contrato já tem 92); (b) `LICIT-03`
// > exigia fail-closed de `obterOpcoesLicitacoes('')`, mas **no editor o bypass C03
// > do proprietário aceita qualquer token** — o caso passou a conferir o guard no
// > source e a pular o runtime (mesma regra do C02). O estouro de tempo vinha do
// > BLOCO 8: cada operação relia a **BDPROCESSOS inteira (59 colunas)** — ~20
// > leituras por request. Correção: cache **por execução** (`_mapaProcessosPorCodLic`,
// > invalidado só quando o CODLIC é propagado), leitura restrita às colunas
// > ID/CODLIC/NPROCESSO/QTD e reaproveitamento da matriz já lida para o próximo ID.
// > Também entrou `recalcularSaldosAtas` na lista de manutenções do `fn_orfas` e o
// > banner do diagnóstico foi para **v4.18**. A 2ª execução (12:21) ainda estourou:
// > o custo real era abrir a MESMA planilha 3–4 vezes por escrita (sessão, usuário,
// > aba e LOG). Entrou o cache **por execução** do handle (`_ssSigas`, chaveado pelo
// > ID — o isolamento C48 continua funcionando) em `uteis`, `mdlicitados`,
// > `mdusuarios`, `mdFornecedores`, `testeSistema` e `testesRunner` (77 chamadas);
// > `_esquecerSsSigas()` é chamado após `insertSheet`.
// >
// > **PONTO DE PARADA — retomar aqui (28/10/2026, 12:35):**
// >
// > **Pronto:** aba Licitações implementada e publicada (commit `02ccb0d` +
// > correções `3f04348`/`134bcff`/`cd53869`), `clasp push` OK e **deploy `@492`**
// > no deployment `AKfycbw00MZ...` (URL inalterada). O que **não** aconteceu:
// > nenhuma execução da suíte terminou verde no editor — as duas tentativas
// > estouraram os 6 min. A última rodada (`12:21`, já com o cache da BDPROCESSOS)
// > mostrou **cobertura 92/92**, `F1` OK e **nenhuma linha `❌` nos casos LICIT**;
// > o que faltou foi tempo. Tempos medidos naquela rodada (sem `_ssSigas`):
// > LICIT-01 **67s**, LICIT-02 **139s**, LICIT-03 **11s** — a próxima execução
// > deve mostrar esses três bem menores; se LICIT-02 continuar acima de ~60s, o
// > gargalo está em `prorrogarAta`/`excluirAtaLicitacao`.
// >
// > **Testes de amanhã, nesta ordem:**
// >
// > 1. **Pré-requisito de dados:** conferir na planilha a aba **`LISTA ITEMS`**
// >    (4 colunas: CÓDIGO BR, ITEM/DESCRIÇÃO, CLASSIFICAÇÃO, PADRONIZAÇÃO) e
// >    **BDLICITAÇÕES com 21 colunas** (A..U, `U = LINK_LIC_ATA`). Sem `LISTA
// >    ITEMS` o `infra_abas` falha e o Select2 de descrição fica vazio.
// > 2. **Suíte completa (editor):** `testarSistemaCompleto()` → previsão antiga
// >    **459/459** (obsoleta). **v1.20 (09/11/2026): 474/474, 35 casos, 0
// >    falhas.** Três execuções medidas: **328,45s** (v1.19, sem cache),
// >    **339,58s** e **197,23s** (v1.20, com cache). A variação entre as duas
// >    execuções da v1.20 (142s) é maior que qualquer efeito do cache: **o tempo
// >    da suíte não serve como evidência de ganho do P0-1**. O limite de 360s não
// >    foi ameaçado na última execução (197s), mas 339s mostra que pode chegar
// >    perto.
// > 3. **Se estourar de novo:** rodar por módulo e anotar o tempo de cada um —
// >    `testarSistemaCompleto({modulo: 'CRUD_LICITACOES'})`,
// >    `'PRORROGACAO_LICITACOES'`, `'OPCOES_LICITACOES'`, `'AMBIENTE_TESTES_F1'` —
// >    e mandar os tempos para isolarmos o módulo caro.
// > 4. **Teardown:** confirmar que não sobrou nenhuma ATA `TESTE_AUTO_*` /
// >    `TESTE_PROR_*` em BDLICITAÇÕES nem sessão `SES-...` órfã.
// > 5. **Diagnóstico:** `diagnosticarSistema()` → banner **v4.18**, 0 falhas,
// >    `fn_orfas` **sem** `recalcularSaldosAtas` (os 3 avisos de cabeçalho da
// >    BDPROCESSOS e os 3 órfãos do BDCAD-REC são anteriores a este ciclo).
// > 6. **Navegador (`?page=licitados`, Ctrl+F5):** aba Licitações **aberta por
// >    padrão** e título "(Licitações)"; cards 3m/6m **exclusivos, sem vencidos,
// >    clicáveis** (2º clique limpa); filtros ao digitar (Ata, Pregão, Fornecedor,
// >    Descrição, Cota, Classificação, Consumidor); **"Exibir vencidos"** oculto
// >    por padrão; `DIASVENCER` numérico e **"VENCIDO"** quando `<= 0`; link da ata
// >    com `fa-file-contract` abrindo em nova aba; PDF da lista.
// > 7. **Fluxo de escrita (COLAB):** "Nova Ata" com 2 itens → `CODIGO = ATA +
// >    LOTEITEM`; valor unitário com 4 casas; prazo normalizado "N dias"; editar
// >    `LOTEITEM` → `CODIGO` recalculado e `BDPROCESSOS.CODLIC` propagado (log com
// >    a lista de processos); excluir item; excluir ATA (bloqueia com processo
// >    vinculado); **prorrogar** → código com sufixo do ID, `SITUACAO = VALIDA(P)`,
// >    originais seguem `VÁLIDA`, mesmo número de ATA; **CONVIDADO** só lê.
// >
// > **Critério de conclusão:** suíte com 0 falhas e total anotado + diagnóstico 0
// > falhas + itens 6 e 7 conferidos no navegador. Só então registrar a versão
// > final no `Agents.js` e encerrar o ciclo.
// >
// > **Estado anterior (27/10/2026):** a suíte real foi **restaurada** (o commit
// > `ffca2c0` a havia substituído por um stub de 2 casos) e a **v1.18 está VERDE**:
// > **422 asserções · 422 OK · 0 falhas** em **166,27s** (editor, 27/10/2026
// > 08:40–08:43), com **RUN-01 79/79** e 30/31 casos já verdes nas rodadas
// > anteriores. Histórico: **v1.16** = 419/408/11 e **v1.17** = 421/410/11 (todas
// > as falhas no `RUN-01`) — a v1.17 provou que o runner estava certo e o **teste**
// > filtrava por `PARSERS_E_FORMATURADORES` (com U) contra o módulo real
// > `PARSERS_E_FORMATADORES`. A v1.18 tira o módulo do próprio catálogo (caso
// > `PARSER-01`). **A tela `?page=testes` foi conferida no navegador** (no `@HEAD`,
// > 27/10/2026 09:28): mostra `v1.18`, cobertura `100% (0 faltam)` e o mapa com 19
// > códigos — o antigo `TypeError: reading length` era o **deployment `@487`
// > velho**, não o código. Restam dois pontos: o run fatiado no navegador parou em
// > **19/31** com "Tempo máximo de execução excedido" (a investigar) e a
// > publicação da **versão nova** no `@487` (o projeto está no limite de 20
// > deployments). Neste ciclo o **Ambiente de Testes saiu do menu**: agora é um
// > botão no dialog da engrenagem (ADMIN), ao lado do PDF de diagnóstico
// > (`menuPrincipal` v2.8 / `moduloUsuarios` v3.6 / `diagnosticos` v4.16).
// >
// > **Publicação (27/10/2026, v8):** o proprietário confirmou os dois botões
// > (engrenagem e Testes do Navegador) e a produção foi republicada: versão
// > **490** ("v1.18 suite 422/422 + testes do navegador 80/80") apontada no
// > deployment `AKfycbw00MZ...` — que agora é **`@490`** (antes servia a 487
// > velha). As versões 488/489 ficam no histórico (489 não tinha o partial do
// > navegador). Pós-deploy pendente por §3.3 do `Agents.js`: rodar
// > `testarSistemaCompleto()` (v1.18, já verde) e `diagnosticarSistema()` (v4.17)
// > no editor + fumaça do fluxo alterado.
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
// | `[~]` | em andamento / implementado, **aguardando validação no editor** |
// | `[x]` | feito e validado |
// | `[!]` | bloqueado (depende de decisão externa) |
//
// Prioridades: **P0** bloqueador/segurança crítica · **P1** funcional/segurança ·
// **P2** desempenho/escala · **P3** higiene/governança.
//
// ---
//
// ## 🔒 REGRAS DE NÃO-REGRESSÃO (ler antes de mexer em qualquer coisa)
//
// > Estas regras existem para **não voltarmos aos problemas já solucionados**.
// > Cada regra tem um guarda automático: se alguém quebrar, o diagnóstico ou a
// > suíte de testes acusam. **Nunca desligue um guarda; em vez disso, atualize-o
// > no mesmo ciclo da mudança legítima.**
//
// | # | Regra | Guarda automático | Falha se |
// |---|---|---|---|
// | R1 | Toda **escrita** chama `exigirSessao(token, PERMISSAO_COLAB)` antes de gravar | `sess_guard` (diagnóstico) + `FUNCOES_ESCRITA_COM_GUARD` (testeSistema) | escrita sem guard |
// | R2 | Toda **leitura** recebe `token` e chama `exigirLeitura(token)`; sem sessão devolve **vazio** (fail-closed) | `leit_guard` + `FUNCOES_LEITURA_COM_GUARD` | leitura sem guard ou sem fail-closed |
// | R3 | Todo **HTML** passa `tokenAtual` nas leituras (nenhum `.listarX()` sem argumento) | `html_guard` (diagnóstico, varre o source real dos HTMLs) | chamada de leitura sem token no HTML |
// | R4 | Toda **manutenção destrutiva** exige ADMIN (token) ou execução no editor pelo proprietário; o trigger tem caminho próprio | `manut_guard` + `FUNCOES_MANUTENCAO_COM_GUARD` | manutenção sem guard |
// | R5 | **Nenhuma função devolve o hash da senha.** Só `_autenticarUsuario` compara a senha | `GUARD_LEITURA_MANUTENCAO` (testeSistema) | hash exposto por função de leitura |
// | R6 | O **push do clasp** envia exatamente **19 arquivos** (nem backup, nem Node, nem credencial, nem `.md`; o 19º é `anvisa.js`) | `verificar-escopo-clasp.ps1` (local) + `.claspignore` + `skipSubdirectories: true` | arquivo fora da lista no push |
// | R7 | `COL_*` é posicional: coluna nova **só no fim**, com `config.js` no mesmo deploy | `infra_abas` (diagnóstico) | coluna fora de ordem / contrato violado |
// | R8 | `_codKey` preserva zeros à esquerda; código único nunca é normalizado | `proc_agreg` + teste `CODIGO_UNICO` | normalização de código |
// | R9 | `CANCELADO` e `SALDO CANCELADO` são **pegajosos**: recálculo/reparo **nunca** sobrescreve (pendência negativa mantém o status + WARN) | `proc_agreg` + `proc_regras` (diagnóstico) + teste `REGRA_SALDO_CANCELADO` (`_statusTravado`) | status travado sobrescrito ou anomalia silenciosa |
// | R10 | `doGet` só serve rotas da **whitelist**; páginas internas (incluindo **`testes`** e `testesNavegador`) exigem `?t=<token>` válido (C21, fail-closed); a rota de foto **foi removida** (C18) | `infra_rotas` (exige `_tokenRotaValido`, proíbe `page === 'foto'`, cobre telaTestes/testesNavegador) | gate ausente, rota de foto reintroduzida ou rota nova fora do contrato |
// | R11 | Toda função/aba/regra nova entra nos **contratos do diagnóstico** no mesmo ciclo | `infra_funcoes` + `ui_contratos` | função nova sem contrato |
// | R12 | Backups são **datados** e nunca sobrescritos (`backup/SIGAS_AAAA-MM-DD_desc/`) | revisão manual | backup sobrescrito |
// | R13 | Nenhum caminho de autenticação (`obterDadosUsuarioFromToken`/`exigirSessao`) chama leitura protegida; usar `_buscarUsuarioPorEmail` | `auth_ciclo` (diagnóstico) + asserção do caminho feliz no `testeSistema` | recursão infinita no login/menu |
// | R14 | Todo bug corrigido ganha um teste de regressão em `testeSistema.js` no mesmo ciclo; se o fluxo não for executável no editor, documentar o motivo e cobrir por diagnóstico/contrato. **Regressão da própria suíte:** o caso `RUN-01` cobre o runner fatiado e a suíte tem de provar que roda de verdade (nunca aceitar stub que marca tudo PASSOU / cobertura fake 100%) | `validarTudoRapido` + `RUN-01` + revisão do commit (diff do `testeSistema.js`) | correção publicada sem teste de regressão, ou suíte reduzida a stub |
// | R15 | Navegação para página interna monta a URL com `_urlPagina` (`?page=…&t=<token>`) e o iframe **limpa** `?t=` ao carregar (`history.replaceState`); sem token, o gate devolve o login | `infra_rotas` + teste C21 no `testeSistema` (`_tokenRotaValido` fail-closed, `doGet` sem `t` recusado) | navegação sem token, token não limpo ou gate removido |
//
// > **Regra de ouro:** se um guarda acusar regressão, **não desligue o guarda** —
// > corrija o código ou (se a mudança for legítima) atualize o guarda **e** este
// > quadro no mesmo commit.
//
// ---
//
// ## Estado atual (05/11/2026)
//
// > **▶️ CICLO 05/11/2026 — CORREÇÃO DE ENCODING + ANÁLISE DE PERFORMANCE.**
// >
// > **1. Memória corregida (v10):** `sigasMemory.md` regenerado do `sigasMemory.js`
// > (mojibake corrigido, UTF-8 sem BOM, LF).
// >
// > **2. FIX encoding `config.js` (CAUSA RAIZ do erro "Aba BDLICITAÇÕES não encontrada"):**
// > o `config.js` estava com encoding corrompido (UTF-8 lido como Latin-1).
// > Constantes `ABA_BDLICITACOES` e `ABA_BDPROCESSOS` tinham mojibake nos nomes
// > das abas. Arquivo reescrito completo com UTF-8 correto. `mdlicitados.js:227` também.
// >
// > **3. `clasp push` + deploy feitos** (05/11/2026 ~11:22).
// >
// > **4. DIAGNÓSTICO PÓS-FIX (05/11/2026 11:48) — SUCESSO:**
// > - **Antes:** 18 ok / 2 avisos / **5 falhas**
// > - **Depois:** 20 ok / 4 avisos / **1 falha** (-4 falhas)
// >
// > | Teste | Antes | Depois |
// > |-------|-------|--------|
// > | `infra_abas` | ❌ AUSENTE | ⚠️ Abas presentes (headers fora do contrato) |
// > | `rec_integ` | ❌ AUSENTE | ✅ BDCAD-REC íntegro |
// > | `proc_agreg` | ❌ AUSENTE | ✅ 100% coerentes |
// > | `proc_regras` | ❌ AUSENTE | ⚠️ 2 pontos de atenção (dados) |
// > | `cards` | ❌ AUSENTE | ✅ Auditoria completa |
// >
// > **`ui_contratos` — corrigido e CONFIRMADO em 09/11/2026 (v4.19):** o select
// > `#licItemFornecedor` foi removido de propósito do `modalLicItem` (o fornecedor
// > do workspace é aplicado por `confirmarAtaFront` aos itens sem fornecedor). O
// > contrato em `diagnosticos.js` deixou de exigir esse ID: **68/68 IDs
// > presentes**. A execução de 09/11 08:06 (banner **v4.19**) fechou em
// > **21 ok / 4 avisos / 0 falhas** — `UI íntegra: 6 HTML(s) com todos os IDs
// > contratados presentes`.
// > `#statLicVencidos` continua restaurado (card "Vencidos" + CSS `#e11d48`).
// >
// > **Avisos (⚠️) — são de DADOS, não de código:**
// > - `infra_abas`: 3 headers de coluna fora do padrão (CÓDIGO UNICO vs CODUNICO, etc.)
// > - `forn_integ`: 3 referências duplicadas de fornecedores
// > - `proc_regras`: 8 linhas STATUS=CANCELADO sem STATUS EMPENHO=CANCELADO
// > - `fn_orfas`: 2 funções sem chamador (`obterEmailSessao`, `testesFinalizar`)
// >
// > **5. Análise de performance (documentacao/relatorios/RELATORIO_PERFORMANCE_SIGAS.txt):** o relatório
// > lista 6 quick wins P0-1 a P0-6. **P0-1 está aplicado, testado e fechado**
// > (cache `_ssSigas()`, validado em 09/11/2026; sem ganho de tempo comprovado).
// > **P0-2 aplicado e fechado (09/11/2026)** — `_bootstrapApp(token)` substitui as 3
// > chamadas iniciais do menu por 1 (sessão + usuário + versão em uma resposta).
// > **P0-3 aplicado, validado no navegador e FECHADO (10/11/2026).**
// > **P0-4 aplicado, validado no navegador e FECHADO (11/11/2026)** — lazy load
// > de jQuery/Select2/jsPDF/FontAwesome; evidência real na implantação `@556`
// > (3 telas + login/menu + fallback de CDN). Ver seção
// > **P0-4 — FECHADO** abaixo. P0-5 e P0-6 continuam não aplicados. Plano de
// > ação documentado abaixo.
//
// ### Estado real das otimizações de performance (05/11/2026, revisto em 06/11/2026)
//
// | Etapa | Descrição | Status real | Evidência |
// |-------|-----------|-------------|-----------|
// | **P0-1** | Cache `_ssSigas()` | ✅ **Validado e fechado (09/11/2026)** | `uteis.js` — cache por ID ativo. `CACHE-01` 5/5 em duas execuções da v1.20 (474/474, 0 falhas, `diagnosticarSistema()` 0 falhas na v4.19). Tempos: 328,45s (sem cache) / 339,58s / 197,23s (com cache) — variação entre execuções >> efeito do cache, logo **sem evidência de ganho de tempo** |
// | **P0-2** | Bootstrap único `_bootstrapApp()` | ✅ **Aplicado, fechado e validado no navegador (09/11/2026)** | `config.js` com `_bootstrapApp(token)`; `menuPrincipal.html` v2.9 usa 1 chamada. Suíte v1.21: 485/485, 0 falhas, 323,10s; `CONS-01` 38/38. Diagnóstico v4.20: 20 ok / 5 avisos / 0 falhas, 93 funções. `/dev`: `menu: true`, `bootstrap: true`, sessão válida, sem redirecionamento para login. | |
// | **P0-3** | Chamadas paralelas | ✅ **FECHADO (10/11/2026)** | `WD` nasce `{timeoutMin: 20, avisoSeg: 20}`; `obterParametrosSessao()` com validação (`timeoutMin > 0`, `avisoSeg >= 0`, `avisoSeg < timeoutMin*60`), `withFailureHandler` e fallback 20/20 em todos os ramos; `validarToken(t0)` inicial removida porque `_bootstrapApp(token)` valida a sessão. **Validado no `/dev` (10/11):** marcadores `pred_cruto: true`, `t0_antigo: false`, `fallback_NOVO_2020: true`, `trechoWatchdog` literal com o predicado; `params servidor: {"avisoSeg":20,"validadeHoras":24,"timeoutMin":20}`; token inválido → fail-closed ("Nenhum token encontrado. Aguardando login manual", sem card ADMIN); predicado lógico → 6 ramos inválidos caem em `{20,20}`. | |
// | **P0-4** | Lazy load de bibliotecas | ✅ **FECHADO (11/11/2026)** | Helper `sigasLazy` (memoizado + predicado de prontidão) nos 3 módulos: jsPDF/autoTable só no clique do botão PDF; jQuery/Select2 pré-carregados em background em Licitados (boot os usa) e só na aba Logs em Usuários; **removidos** de Fornecedores (nunca usados); FontAwesome vira CSS não bloqueante (`media="print"` + `onload`) nos 5 HTMLs. Fallbacks nativos (`<select>` sem select2) no boot. **Validado em runtime no navegador (implantação `@556 - P0-4 validacao`)**: Licitados — 4 filtros em select2 (264/1024/4/9 opções), jsPDF ausente no boot e carregado no clique (1 request cada, 0 duplicados), 0 erros; Usuários — Logs com select2 (14/28 opções), 0 erros; Fornecedores — **zero** request de jQuery/Select2, PDF sob demanda; **fallback com a CDN bloqueada** → filtros viram `<select>` nativo populados, **tela não quebra**, 0 `Uncaught`/`TypeError` |
// | **P0-5** | Cache de validação de sessão | ✅ **FECHADO, VALIDADO E EM PRODUÇÃO (11/11/2026)** | `uteis.js` v1.14: chave por token (hash), só validações POSITIVAS, vencimento absoluto e inatividade conferidos localmente, TTL máximo de 60s com teto absoluto, invalidação no logout e em `_encerrarSessoesAnteriores`, `validarTokenSessao` como autoridade final e `_tokenRotaValido` **sem** bypass. **Renovação da `ULTIMA_ATIVIDADE` a cada 5s** (sem reler a aba) e **validação autoritativa forçada a cada 60s**. Caso `SESS-CACHE-01` (75 asserções) e diagnóstico `cache_sessao` (v4.24). **Validado no editor (suíte v1.24: 646/646, 0 falhas, 38 casos, 275,66s; `validarCacheSessaoP05()` 75/75) e no navegador `/dev` (watchdog, logout, acesso pós-logout, token inválido). **Em produção desde 11/11/2026 (versão 559).** |
// | **P0-6** | Avatar adiado | ✅ **FECHADO, VALIDADO E EM PRODUÇÃO (11/11/2026)** | As 4 telas que exibem avatar (menu + 3 módulos) agora carregam a foto **depois** que a tela principal fica pronta (sinal `sigasTelaPronta` + `requestIdleCallback`, rede de segurança de 3s): nunca sem token, nunca duplicado, resposta de sessão antiga ignorada, fallback (ícone) preservado e bloco **idêntico** nas 4 telas. Caso `AVATAR-01` (66 asserções), `NAV-09` no módulo de navegador (avalia a fonte real — **PASSOU 16/16** no navegador) e diagnóstico `avatar_p06` (v4.24). **Validado no navegador `/dev` (ícone primeiro, foto depois, console limpo) e em produção desde 11/11/2026 (versão 559).** |
//
// ### P0-5 e P0-6 — implementação, validação local e pendências (11/11/2026)
//
// > **Estado:** ✅ **P0-5 e P0-6 FECHADOS (validados no editor E no navegador `/dev` em 11/11/2026) e
// > **PROMOVIDOS PARA A PRODUÇÃO em 11/11/2026** (autorização explícita do proprietário): o deployment
// > de produção `AKfycbwgfTogb7m-…` passou da **versão 557** (P0-4) para a **versão 558**
// > ("P0-5 + P0-6 fechados") e depois para a **versão 559** ("P0-5 + P0-6 fechados — docs do
// > fechamento", o mesmo código com a memória v32 e o Agents v5.47), **mesma URL `/exec`** e mesma
// > configuração `ANYONE`/`USER_ACCESSING`. **Conteúdo servido = git HEAD byte-a-byte** (SHA-256 de
// > 18/18 arquivos).
// > **Rollback:** reverter o `versionNumber` do deployment para **557** (o histórico de versões do
// > Apps Script mantém a 557).
// >
// > **Evidência no EDITOR (11/11/2026):** ✅ `testarSistemaCompleto()` (catálogo **v1.24**) →
// > **646 asserções · 646 OK · 0 falhas · 38 casos · cobertura 103/103 (100%) · 275,66s** (a 1ª
// > execução, v1.23, foi 626/626 em 336,61s); ✅ `validarCacheSessaoP05()` → **75/75 · 0 falhas ·
// > 19,01s**; ✅ `diagnosticarSistema()` **v4.24 → 24 ok / 4 avisos / 0 falhas** (28 testes;
// > `cache_sessao`, `avatar_p06` e `html_patch` **ok**; os 4 avisos são de **dados** conhecidos —
// > cabeçalhos do BDPROCESSOS/BDBR fora do contrato, 3 referências duplicadas de fornecedor, 2
// > pontos de semântica CANCELADO e as 2 funções órfãs já conhecidas `obterEmailSessao` e
// > `testesFinalizar`).
// >
// > **Evidência no NAVEGADOR (`/dev`, 11/11/2026):** blocos **A** (login, menu, avatar com atraso,
// > console limpo), **B** (watchdog ~21 min com "Permanecer", logout, acesso depois do logout, token
// > inválido), **C** (coluna **MARCA** visível, **Validade** continua oculta na tabela principal,
// > viewport estreito com rolagem horizontal) e **D** (tela `?page=testes` → "Testes do Navegador" →
// > **NAV-09 PASSOU 16/16**).
// >
// > **Único passo operacional restante:** a **fumaça pós-deploy** (§3.3 do `Agents.js`) na URL de
// > produção.
//
// #### P0-5 — cache de validação de sessão (`uteis.js` v1.14, `config.js` v1.14)
//
// **O que foi implementado** (bloco novo `BLOCO: CACHE DE VALIDAÇÃO DE SESSÃO (P0-5)`, helpers
// privados na coluna 0 — **não** ficam expostos no `google.script.run`):
//
// | Helper | Função |
// |---|---|
// | `_backendCacheSessao()` | devolve o CacheService do script (aceita backend injetado nos testes) |
// | `_ttlCacheSessao()` | TTL efetivo = `min(CACHE_SESSAO_TTL_SEGUNDOS, CACHE_SESSAO_TTL_TETO_SEGUNDOS)` — nunca 0, nunca > 60s |
// | `_chaveCacheSessao(token)` | chave **por token**: `sessao:v1:` + SHA-256 do token (32 hex) — nunca global, nunca com o token em claro |
// | `_impressaoTokenSessao(token)` | impressão do token (SHA-256 parcial) para validar o vínculo payload↔chave |
// | `_lerCacheSessao(token)` | leitura segura; **nunca lança** e **nunca autoriza** |
// | `_gravarCacheSessao(token, sessao, agora)` | grava **só** validação POSITIVA (sessão ATIVA, dentro da validade) |
// | `_removerCacheSessao(token)` | invalidação explícita; registra a falha no `Logger` |
// | `_cacheSessaoValido(payload, token, agora)` | checagem **local**: mesmo token, ATIVA, validade absoluta e inatividade |
//
// **Regras do proprietário (11/11/2026) e onde cada uma ficou:**
//
// - **chave por token, nunca global** → `_chaveCacheSessao()` (hash do token);
// - **só validações positivas** → `_gravarCacheSessao()` recusa token vazio, sessão não ATIVA e sessão vencida;
// - **payload com email, status, id da sessão, última atividade, data de início e vencimento absoluto** → `{v,tk,em,st,sid,ult,ini,ven,dsp,g}`;
// - **vencimento absoluto conferido localmente** → `_cacheSessaoValido()` (`agora >= ven` ⇒ rejeita);
// - **inatividade conferida localmente** → `agora - ult > TIMEOUT_INATIVIDADE_MINUTOS` ⇒ rejeita;
// - **TTL máximo de 60s** → constante no `config.js` + **teto absoluto** (configuração acidental não passa de 60s);
// - **erro do CacheService nunca vira autorização** → todo helper captura a exceção; o fluxo normal (`validarTokenSessao` lendo a aba SESSOES) decide;
// - **logout invalida** → `encerrarSessao()` chama `_removerCacheSessao()` **em todos os caminhos de retorno** (inclusive token inexistente, que **não** pode criar cache positivo);
// - **encerrar sessões anteriores invalida** → `_encerrarSessoesAnteriores()` invalida o cache de **cada** token encerrado (o token antigo não sobrevive ao novo login);
// - **`validarTokenSessao()` continua sendo a autoridade final** → cache ausente, inválido, inconsistente ou com erro ⇒ cai no fluxo normal (fail-closed);
// - **`_tokenRotaValido()` NÃO ganhou bypass** → continua lendo a SESSOES de verdade (o gate de rota do Web App `access:ANYONE` não pode depender do cache).
//
// **Decisão de projeto (atividade da sessão):** a entrada de cache **não renova o TTL**. Com TTL
// de 60s, a validação **autoritativa** (que grava `ULTIMA_ATIVIDADE`) acontece no máximo a cada
// 60s — ou seja, o cache nunca mantém viva uma sessão sem atividade real e o C26 (gravação a cada
// leitura) melhora. O `ULTIMA_ATIVIDADE` no cache é o instante da última validação autoritativa.
//
// **Limitação aceita e DOCUMENTADA:** o CacheService é **por script** (não por execução), então a
// invalidação distribuída funciona entre usuários e dispositivos. Se o `remove` falhar, a entrada
// pode sobreviver até o TTL (60s) — a falha é registrada em log e **nunca** vira autorização. A
// janela de 60s é a mesma que o proprietário aceitou para o ciclo inteiro.
//
// **Teste de regressão (R14):** caso **`SESS-CACHE-01`** (módulo `CACHE_SESSAO_P0_5`), **75
// asserções**, com `tearDown` no `finally` (nenhuma sessão e nenhuma entrada de cache de teste
// sobra). Cobre: token válido em cache · token inexistente · token inválido · sessão expirada por
// idade máxima · sessão expirada por inatividade · sessão encerrada · logout seguido de leitura ·
// encerramento de sessão anterior após novo login · cache expirado · payload inválido · falha
// simulada no `get` · falha simulada no `put` · falha simulada no `remove` · token recém-expirado
// não aceito só porque o cache existe · cache sem senha/hash · cache não global · TTL máximo de
// 60s · fluxo normal com o cache vazio · renovação da `ULTIMA_ATIVIDADE` no cache hit · validação autoritativa periódica (o cache não autoriza sozinho além de 60s) · linha não confirmada (o cache é descartado). As falhas do CacheService são exercitadas **de verdade**
// por injeção de backend (`_SIGAS_CACHE_SESSAO_BACKEND`) — mesmo caminho de código, não stub.
//
// #### P0-6 — avatar adiado (4 telas)
//
// **O que foi implementado:** a carga da foto do topo saiu do `DOMContentLoaded` e passou a
// esperar o **sinal `sigasTelaPronta`** (emitido pelo boot de cada tela quando a tela principal
// montou) + **`requestIdleCallback`** (com `timeout: 800ms`; fallback `setTimeout(250)`),
// **rede de segurança de 3s** caso o sinal nunca chegue. Regras: **nunca** sem token, **nunca**
// chamada duplicada enquanto a anterior está em voo, **ignora** a resposta de uma sessão antiga
// (logout/troca de sessão no meio do caminho), **fallback visual** (ícone) preservado sem foto ou
// em erro de carga, e o bloco é **idêntico** nas 4 telas (`menuPrincipal`, `moduloUsuarios`,
// `moduloLicitados`, `moduloFornecedores`) — paridade garantida por teste. Nada de biblioteca nova;
// a aparência dos cards continua congelada.
//
// **Testes:** caso **`AVATAR-01`** na suíte do editor (66 asserções, contrato do frontend nas 4
// telas + paridade + fonte enviada ao navegador) e caso **`NAV-09`** no módulo de navegador, que
// avalia a **fonte real** extraída do servidor (`_testesFontesFrontend_` → `window.__TT_FONTES`)
// num sandbox com servidor, storage e DOM falsos: carga sem token, chamada duplicada, resposta de
// sessão antiga ignorada, erro de carga e ausência de foto.
//
// #### Validação EXECUTADA neste ciclo (local, sem navegador e sem editor)
//
// | Verificação | Resultado |
// |---|---|
// | `node --check` nos 10 `.js` do projeto | **10/10 OK** |
// | `node --check` nos 20 blocos `<script>` inline dos 7 HTMLs | **20/20 OK** (a falha pré-existente do `telaTestes.html` — artefato de patch — foi **corrigida** em 11/11/2026) |
// | `git diff --check` | **limpo** |
// | **Harness local (Node/VM)**: código real (`config.js`+`uteis.js`+`md*.js`+`diagnosticos.js`+`testesRunner.js`+`testeSistema.js`) com CacheService/SpreadsheetApp/Utilities simulados | `SESS-CACHE-01` **75/75**, `AVATAR-01` **66/66**, `HTML-01` **20/20**, cobertura **103/103 (100%)**, diagnóstico `cache_sessao` **ok**, `avatar_p06` **ok**, `html_patch` **ok** |
// | **Comparativo HEAD × workspace no harness** (mesmo harness, mesmas condições) | **0 regressões** — 469→**562** asserções, mesmas 36 falhas de artefato do mock (idênticas antes e depois) |
// | Escopo do `clasp push` | **18/18 arquivos**, `verificar-escopo-clasp.ps1` **OK** |
// | `clasp push --force` | **18 arquivos** em 11/11/2026 09:53:54 (somente `@HEAD`/`/dev`) |
//
// #### Ganho real do P0-5 — MEDIDO (11/11/2026, 13:07)
//
// **90,5% de redução por validação no caminho quente** (432,6 ms → 41,3 ms; 391,3 ms por
// validação; 10,5× mais rápido). Pior caso (cache miss, 1 a cada 60 s de uso contínuo) é 20,2%
// **mais lento** que o caminho antigo (overhead do CacheService). Sob a hipótese operacional de
// **3 validações por minuto** (2 hits + 1 miss), o saldo líquido estimado é ≈ **−695 ms por minuto
// de tela ativa** (≈ 42 s de servidor por hora de tela). Isso não significa 3 validações a cada
// 20 s: um ping individual a cada 20 s economiza **391,3 ms**. Medido com a aba SESSOES em 51
// linhas; o ganho % **cresce** com o volume (caminho antigo é O(n), cache é O(1)). Detalhes,
// método e limites na seção "Ganho real do P0-5 medido no editor" abaixo.
//
// #### Validação REAL NO EDITOR (11/11/2026 — executada pelo proprietário)
//
// | Execução | Resultado |
// |---|---|
// | `testarSistemaCompleto()` (10:18:39 → 10:24:16) | **626 asserções · 626 OK · 0 falhas** · 37/37 casos ✅ · cobertura **103/103 (100%)** · **336,61s** · `SESS-CACHE-01` **75/75** (16,9s) · `AVATAR-01` **66/66** (0,2s) · `RUN-01` **79/79** · `ISO-01` 5/5 (cópia temporária, teardown OK) |
// | `validarCacheSessaoP05()` (10:25:59 → 10:26:28) | **75/75 · 0 falhas** · 19,01s (ponto de entrada isolado do P0-5, roda na cópia do C48) |
// | `diagnosticarSistema()` (10:27:16 → 10:27:56) | **v4.23** — **23 ok / 4 avisos / 0 falhas** (27 testes). `cache_sessao` **ok** e `avatar_p06` **ok**. Avisos (todos de **dados**, não de código): `infra_abas` (cabeçalhos do BDPROCESSOS col. 3/28/29 + BDBR +2 colunas), `forn_integ` (3 REFERÊNCIAS duplicadas — linhas 409/415/430), `proc_regras` (2 pontos: 8 linhas com STATUS CANCELADO sem empenho cancelado + 1 empenho CANCELADO com status vazio), `fn_orfas` (`obterEmailSessao` e `testesFinalizar` — as mesmas 2 de sempre, cobertas pelo `ORFAS-01`) |
// | Higiene da execução | Teardowns confirmados no log: sessões temporárias, fornecedor 483, item 1160, item 17, ATA `TESTE_PROR_*`, usuário 10, foto e lixo do Drive removidos. As 2 linhas `P0-5: falha ao remover o cache de sessao: falha simulada no remove` no log são as **falhas simuladas** do próprio teste (prova do tratamento de erro) |
// | C48 | `ISO-01` 5/5 — a suíte rodou na cópia temporária e o `finally` restaurou a produção |
//
// > ⚠️ **Tempo:** 336,61s contra o limite de 360s do editor. A variação entre execuções
// > (197s → 339s → 336s) é maior que qualquer efeito do cache: **o tempo da suíte não serve
// > como evidência de ganho de performance** (mesma lição do P0-1). O ganho real do P0-5 foi
// > medido separadamente na seção abaixo, com N=20 por caminho.
//
// ### Segurança 11/11/2026 — rotação das credenciais do `clasp`
//
// > Durante a promoção, um script imprimiu o `access_token`, o `refresh_token` e o `client_secret` do
// > `clasp` na saída de uma ferramenta (erro do agente: o filtro de impressão não excluiu os valores).
// > **O proprietário revocou o token antigo e refez o `clasp login`** em 11/11/2026.
// > Consequência operacional: o `.clasprc.json` **do projeto** ficou com o token revogado
// > (`invalid_grant` no refresh) — o `clasp login` só atualiza o arquivo **global**. O arquivo local foi
// > **sincronizado** com o global (sem apagar nada) e o `clasp status` voltou a listar 18/18 arquivos.
// > **Lição:** em qualquer script que toque credencial, **nunca imprimir o valor** — só a estrutura
// > (chaves, tamanho, e se a renovação funciona).
//
// ### Ganho real do P0-5 medido no editor (11/11/2026, 13:07)
//
// **Método:** função `cronometrarCacheSessaoP05()` (em `testeSistema.js` — **`uteis.js` não foi
// tocado**, o código de produção é exatamente o que está no ar). N=20 iterações por caminho, no
// runtime real do Apps Script:
//
// | Caminho | média | mediana | min | max |
// |---|---|---|---|---|
// | **A) Com cache (hit)** — o que a produção faz | **41,3 ms** | 38 ms | 27 ms | 85 ms |
// | **B) Sem cache** — réplica fiel do caminho de antes do P0-5 (leitura da SESSOES inteira + gravação de `ULTIMA_ATIVIDADE`) | **432,6 ms** | 353 ms | 306 ms | 1464 ms |
// | **C) Cache miss** — pior caso (o cache foi removido antes de cada iteração) | 520 ms | 490 ms | 412 ms | 931 ms |
//
// **Resultado: 90,5% de redução por validação no caminho quente** (432,6 ms → 41,3 ms = **10,5×
// mais rápido**), ou **391,3 ms** por validação. Pela mediana (mais estável: o caminho B teve um
// outlier de rede de 1464 ms) o ganho é **89,2%** — as duas métricas concordam.
//
// **No pior caso (C) o cache é 20,2% mais LENTO** que o caminho antigo (520 ms vs 432,6 ms): o
// overhead é o `remove` + `put` do CacheService (~87 ms). Isso só acontece quando a entrada
// expirou (TTL de 60 s) — **1 vez a cada 60 s de uso contínuo**, não a cada validação.
//
// **Saldo líquido por minuto de tela ativa** (hipótese: 3 validações no minuto, sendo 2 hits + 1
// miss): 2 × (−391,3 ms) + (+87,4 ms) ≈ **−695 ms por minuto**, ou seja **≈ 42 s de tempo de
// servidor economizados por hora de tela ativa**. Para um único ping a cada 20 s, o ganho é
// **391,3 ms por ping**, não 1.173,9 ms por ping.
//
// **Auditoria da interpretação (11/11/2026):** o resultado de 90,5% é válido como comparação
// dos caminhos A × B nesta amostra. A frase “3 validações a cada 20 s” estava incorreta e foi
// substituída pela hipótese explícita de 3 validações por minuto. O valor de 1.173,9 ms por 20 s
// não é uma métrica válida. A função de cronometragem permanece em `testeSistema.js` para
// repetição, mas não foi promovida para o `@559`.
//
// **Observação importante (o ganho cresce com o volume):** a medição foi feita com a aba SESSOES
// com **51 linhas** (357 células). O caminho B é **O(n)** na tabela e o caminho A é **O(1)**:
// conforme a SESSOES cresce (ela acumula uma linha por login e a faxina só apaga depois de 7
// dias), a leitura completa fica mais cara e o **percentual de ganho só aumenta**. Com a tabela
// crescendo, a distância entre 432,6 ms e 41,3 ms tende a crescer.
//
// **Limite honesto:** é **uma** medição, no editor, com 51 linhas na SESSOES, e sujeita ao ruído de
// rede do Google (visível no `max` de 1464 ms do caminho B). O número é uma **ordem de grandeza
// comprovada**, não uma métrica de produção contínua.
//
// ### Correção 11/11/2026 — tela `?page=testes` travada em "Carregando..." (artefato de patch)
//
// > **⚠️ Lição de operação (custo de 1 ciclo):** o botão "Ambiente de Testes" abre
// > `getScriptUrl()` — ou seja, **a URL em uso no momento**. Testando pela **produção**, ele abre a
// > **implantação versionada** (snapshot antigo, **com** o bug do `+`) e a tela trava de novo, sem
// > nenhuma pista. Por isso o `telaTestes.html` virou **v1.3** e agora mostra a marca
// > **"(tela v1.3)"** na barra de informações, **antes** do boot: se a tela travar, o dono vê na
// > hora qual versão do arquivo está sendo servida. **Regra: para validar código novo, entrar
// > sempre pelo `/dev`** — a `/exec` de uma implantação versionada serve o snapshot antigo.
//
// **Defeito real, pré-existente** (introduzido no commit `0dd0cbe`, em 27/10/2026, e
// nunca detectado): a linha
//
// ```
// +      window.__TT_FONTES = estadoTela.fontesFrontend;
// ```
//
// ficou colada **dentro do `<script>` do `telaTestes.html`** (artefato de patch). Isso
// derruba o **JavaScript inteiro** da tela (SyntaxError) → nenhum listener é registrado →
// o overlay "Carregando..." **nunca** é escondido e **nenhum botão funciona**. A tela do
// Ambiente de Testes estava morta desde então (o `NAV-09` do P0-6 dependia dela).
//
// **Por que nenhum guarda pegou:** a suíte e o diagnóstico olhavam para o **SERVIDOR**;
// ninguém validava a **sintaxe dos blocos `<script>` dos HTMLs**.
//
// **Correção (11/11/2026):** removido o `+` (e a linha duplicada) do `telaTestes.html`.
// Agora os **20 blocos `<script>`** dos 7 HTMLs passam no `node --check` (antes: 19/20).
//
// **Rede de segurança nova (R11/R14):**
// - caso **`HTML-01`** (módulo `HTML_ARTEFATO_PATCH`, **20 asserções**) na suíte **v1.24**:
//   varre os 7 HTMLs (e os JS cujo source o runtime expõe) atrás de **artefato de patch**
//   (linha começando por `+` seguida de código) e de **marca de conflito de merge**;
// - diagnóstico **v4.24**: teste **`html_patch`** (somente leitura) com a mesma varredura;
// - a lição ficou registrada: **antes de publicar, rodar `node --check` nos blocos
//   `<script>` dos HTMLs** — o `node --check` nos `.js` não enxerga HTML.
//
// #### O que ainda depende do proprietário (bloqueios reais)
//
// 1. ~~**`testarSistemaCompleto()` no editor**~~ — **FEITO em 11/11/2026: 626/626, 0 falhas, 37 casos, 336,61s.**
// 2. ~~**`validarCacheSessaoP05()`**~~ — **FEITO em 11/11/2026: 75/75, 0 falhas, 19,01s.**
// 3. ~~**`diagnosticarSistema()` no editor**~~ — **FEITO em 11/11/2026: v4.23, 23 ok / 4 avisos / 0 falhas;
//    `cache_sessao` e `avatar_p06` ok.** (Os 4 avisos são de dados conhecidos.) **Falta só a
//    reexecução na v4.24**, que soma o teste `html_patch`.
// 4. **Navegador (no `/dev`)** — ✅ **TUDO CONFIRMADO pelo proprietário em 11/11/2026**:
//    - **Bloco A** (login, menu, **avatar com atraso**, console limpo) ✅;
//    - **Bloco B** (watchdog ~21 min com "Permanecer", logout, acesso depois do logout, token
//      inválido) ✅ — este é o teste crítico do P0-5 (a sessão **não** morre antes do aviso);
//    - **Bloco C** (coluna **MARCA** visível, **Validade** continua oculta na tabela principal,
//      viewport estreito com rolagem horizontal) ✅;
//    - **Bloco D**: tela `?page=testes` → "Testes do Navegador" → **NAV-09 PASSOU 16/16** ✅
//      (todos os 16 comportamentos OK: sem token não há chamada, chamada única, token correto,
//      sem duplicidade, foto aplicada, sessão nova gera nova carga, **resposta de sessão antiga
//      (logout) ignorada**, erro de carga libera a próxima tentativa e não aplica avatar, sem foto
//      o **fallback (ícone)** permanece).
//    - Os testes foram feitos **no `/dev`** (confirmado pelo proprietário) — na produção a
//      implantação versionada serve o snapshot antigo.
// 5. **Módulo de navegador**: rodar "Testes do Navegador" na tela `?page=testes` e devolver o
//    resultado do `NAV-09` (que roda no navegador de verdade). **A tela foi destravada em
//    11/11/2026** (artefato de patch no `telaTestes.html`, corrigido).
// 6. **Coluna MARCA** da tabela "Itens da Ata" (pendência visual separada): conferir que a coluna
//    aparece, que a **5ª coluna da tabela principal continua sendo Validade** e que o CSS não
//    oculta a 5ª coluna de `.rec-itens-table` (viewport estreito e largo, com overflow horizontal).
//    Os seletores `.rec-itens-table` **não** foram alterados neste ciclo.
// 7. **Promoção para a produção:** ✅ **FEITA (11/11/2026, autorizado pelo proprietário)** —
//    versão **558** e depois **559** no deployment `AKfycbwgfTogb7m-…`, **mesma URL `/exec`**. Antes do PUT, o
//    conteúdo do servidor foi conferido **SHA-256 a SHA-256** com os 18 arquivos do workspace
//    validado (**0 divergentes**). O `PUT` de promoção usa `{"deploymentConfig": {"versionNumber": N}}`
//    (o `{"versionNumber": N}` puro é rejeitado com **400**). O passo de leitura do conteúdo de uma
//    versão específica (`GET …/versions/558/content`) responde **404** na API — a conferência foi
//    feita no HEAD (que é o conteúdo congelado na criação da versão).
//    **ETAPAS 1–6: TODAS FEITAS COM EVIDÊNCIA REAL**
//    (suíte 646/646 no editor, diagnóstico 24 ok / 4 avisos / 0 falhas, navegador `/dev` com os
//    blocos A–D e o `NAV-09` 16/16). **Falta SÓ a autorização explícita do proprietário** para
//    promover. **O agente não promoveu nada** — a produção segue intocada na versão 557 (P0-4).
//    **Rollback:** reverter o `versionNumber` do deployment de produção para **557** (o histórico
//    de versões do Apps Script mantém a 557).
//
// #### Rollback
//
// - **P0-5:** reverter os commits `ad8a85d` (código) e `afa6a3a` (testes) — o cache é
//   best-effort e o fluxo normal nunca mudou de semântica.
// - **P0-6:** reverter os commits `c2f8f3b` (HTMLs), `5bca4ce` (NAV-09 + fontes) e `d1f1df9`
//   (contrato + diagnóstico).
// - **Produção:** intocada — rollback é "não promover".
//
// ### Bugs introduzidos por tentativas anteriores (05/11/2026)
//
// 1. ~~**Linhas duplicadas** em `menuPrincipal.html:1047-1048` — `cardsGrid.classList.remove('hidden')` e `btnLogout.classList.remove('hidden')` repetidos.~~ **Resolvido:** o bloco atual do menu não contém duplicação.
// 2. ~~**Comentário enganoso** em `uteis.js:30` — `"Força atualização do cache a cada chamada para evitar ID stale"` justifica a limpeza do cache, anulando a otimização P0-1.~~ **CORRIGIDO em 06/11/2026:** o comentário agora descreve o cache real e a limpeza a cada chamada não existe mais.
// 3. ~~**`config.js` sem `_bootstrapApp()`** — a função foi reportada como adicionada mas não persistiu no arquivo.~~ **Resolvido no P0-2:** `_bootstrapApp(token)` está presente em `config.js` e validado no editor e no `/dev`.
// 4. **`sigasMemory.md` corrompido** — mojibake (`MemÃ³ria`, `VersÃ£o`) devido a encoding errado (UTF-8 lido como Latin-1). **Corrigido em 05/11/2026** (regenerado do `.js`).
//
// ### O que está no workspace (v16)
//
// - **`testeSistema.js` v1.21** — suíte real restaurada (v1.15) + bumps:
//   **35 casos**, cobertura **93/93** (trava em 100%), `TESTES_MAPA_ERROS` com
//   **19 códigos** e caso **`RUN-01`** (`testarRunnerFatiadoF2`): contrato das
//   7 funções públicas do runner, guards ADMIN no *source* (via
//   `Function.prototype.toString`), fail-closed real dos 6 pontos de escrita com
//   token falso, contrato do boot e ciclo
//   iniciar → status → fatia → finalizar → limpeza com chave interna
//   `SIGAS_TESTES_ATIVO_TESTE`. Na v1.17 o ciclo ganhou os dois caminhos de
//   isolamento (suíte × produção), passou a imprimir a `mensagem` devolvida por
//   `testesIniciar`/`testesExecutarProximo`/`testesFinalizar` quando falha e
//   prova que a cópia da suíte **sobrevive** ao run (C48). **Na v1.18** o módulo
//   do run filtrado vem do próprio catálogo (caso `PARSER-01`) com asserção de que
//   o alvo existe — o typo `PARSERS_E_FORMATURADORES` (com U) da v1.17 não pode
//   voltar e renomear módulo no catálogo não quebra mais o caso.
//   **Na v1.19** entraram **LICIT-01** (CRUD da ata em lote + edição com recálculo
//   do CODIGO + saldo + exclusão por item/ATA), **LICIT-02** (prorrogação copiando
//   só itens válidos, sufixo do ID e `VALIDA(P)`) e **LICIT-03** (opções da aba
//   `LISTA ITEMS` + guard sem token); **459 asserções era apenas previsão**.
//   **Medido em 09/11/2026 (v1.19, pré-push): 469 asserções, 34 casos, 0 falhas,
//   328,45s.** **v1.20, duas execuções medidas: 474 asserções, 35 casos, 0
//   falhas, 339,58s e 197,23s; `CACHE-01` 5/5 em ambas (10,5s / 10,6s).**
//   Resultado coerente com o previsto (469+5), agora comprovado. O erro
//   `lerRangeAba` desapareceu, confirmando que o push substituiu o snapshot
//   experimental do P1-1. **Efeito do cache no tempo da suíte: inconclusivo** —
//   a diferença entre as duas execuções da v1.20 (142s) é maior que o custo do
//   próprio `CACHE-01`, então nenhuma comparação de tempo aqui sustenta ganho.
//   **Na v1.20** entrou **CACHE-01** (`testarCacheSsSigasP0`): prova que
//   `_ssSigas()` reutiliza o mesmo handle para o mesmo ID e que
//   `_esquecerSsSigas()` limpa o cache (id vazio + handle nulo). A asserção de
//   identidade `ss3 !== ss1` saiu: ela dependia de `openById` devolver um objeto
//   novo a cada chamada, detalhe de runtime. No lugar, o caso confirma a
//   reabertura e o repovoamento do cache com o ID corrente. O `finally` de
//   `_executarComPlanilhaTemporaria()` também chama `_esquecerSsSigas()` para não
//   reter o handle da cópia enviada à lixeira. O bloco `describe/it/expect` que
//   tinha ficado depois do marcador FINAL foi removido (não é JS do Apps Script
//   e chamava `_ssSigas(id)` com argumento inexistente).
//   **Na v1.21 (P0-2)** entraram 11 asserções de `_bootstrapApp` no `CONS-01`;
//   execução real em 09/11/2026: **485/485, 35 casos, 0 falhas, 323,10s**.
//   O caso `CONS-01` fechou em **38/38**.
// - **`testesRunner.js` v1.2** — `testarAmbiente(filtros, token)` **real**: guard
//   `exigirLeitura`, versão do runner, usuário/permissão, planilha `{id,nome}`,
//   abas do contrato + TESTES/TESTES_DETALHES, estado ativo, catálogo + cobertura,
//   mapa de erros, histórico e `historicoDetalhes` por `runId`, `fontesFrontend`.
//   Helpers `_testesDataBR_`, `_testesLerHistorico_`, `_testesLerDetalhes_`;
//   `console.log` de debug removidos. **v1.2:** com `_MODO_PLANILHA_TEMPORARIA`
//   já ativo (runner rodando dentro da suíte) `testesIniciar` **reutiliza** a
//   cópia `SIGAS_TESTE_*` vigente e devolve `copiaReutilizada:true`; nem
//   `testesFinalizar` nem `testesForcarLimpeza` mandam essa cópia para a lixeira
//   (ela é do wrapper da suíte). Em produção a cópia isolada por `makeCopy`
//   continua sendo criada — C48 intacto.
// - **`diagnosticos.js` v4.20** — grupo `testes` no contrato (7 funções),
//   `ui_contratos` da `telaTestes` com **21 IDs** (antes `[]`), `infra_rotas`
//   exigindo `testesNavegador`, o ID `btnAbrirTestes` em `moduloUsuarios`
//   (v4.16) e, desde a v4.17, o **include de `testesNavegador` ATIVO** em
//   `telaTestes`, o arquivo como **PARTIAL** (sem DOCTYPE/`<html>`) e a função
//   `testesExecutarNavegador()`; banner da suíte atualizado. **v4.18:** contrato
//   da BDLICITAÇÕES em **21 colunas** (`COL_LIC_LINK_ATA + 1`, cabeçalhos
//   CODIGO/DESCRICAO/SALDO/LINK), contrato da aba **LISTA ITEMS** (4 colunas,
//   sem ID), grupo `licitacoes` com as 10 funções e **65 IDs** novos da aba
//   Licitações em `ui_contratos` (tabela, cards, filtros, workspace, modais,
//   prorrogação). **v4.19:** removido `#licItemFornecedor` do contrato de
//   `moduloLicitados` — **68/68 IDs**; o fornecedor do item vem do workspace por
//   `confirmarAtaFront`. **v4.20:** `_bootstrapApp` entrou no contrato
//   `core/auth`, totalizando **93 funções públicas**. 25 testes, mesmos contratos.
// - **`telaTestes.html` v1.2** — CSS `.hidden`, `estadoTela.cobertura` ligada,
//   versão sem `vv`, progresso `indice:0`, painéis de histórico/mapa/navegador/
//   export visíveis, botão manual com token, overlay não fecha antes do boot.
//   v1.2: include do navegador ativo, `renderizarNavegador(resultados)` com
//   tabela (status/asserções/duração/evidência), `window.__TT_FONTES`, auxiliares
//   `_ttStatusIcone/_ttFmtDuracao/_ttPctBarra/_ttMontarCsv` (usados no render e no
//   CSV do mapa) e `rodarNavegador()` com guarda de módulo/token e registro.
// - **`testesNavegador.html` v1.1 (PARTIAL)** — helpers puros espelhando
//   `moduloLicitados.html` (`esc`, `escJs`, `parseNumero`, `formatarMoedaBR`,
//   `verificarPendEntregue`, `formatarDataDisplay`), casos **NAV-01..08** e
//   `testesExecutarNavegador()`: **80 asserções**. NAV-06 registra a limitação
//   ISO→BRT como nota (não derruba o caso); NAV-07 faz paridade real contra o
//   source extraído do servidor; NAV-08 testa os auxiliares de tela.
// - **`menuPrincipal.html` v2.9** (card Ambiente de Testes removido; P0-2 usa
//   uma chamada `_bootstrapApp(token)` no boot),
//   **`moduloUsuarios.html` v3.6** (botão `btnAbrirTestes` no dialog da
//   engrenagem, ADMIN), **`config.js` v1.14** (`VERSAO_SISTEMA = V.1.13.0`,
//   `COL_LIC_LINK_ATA = 20` e `ABA_LISTA_ITEMS`), **`moduloLicitados.html` v2.8**
//   (aba **Licitações** completa e ativa por padrão), **`mdlicitados.js` v3.2**
//   (cabeçalho com a regra **C49** + BLOCO 8 de Licitações) e **`Agents.js`
//   v5.39**.
// - **Contratos conferidos:** **19 escritas / 19 leituras / 9 manutenções**;
//   **93 funções públicas** no total (grupos `testes` = 7 e `licitacoes` = 10).
//   Harness local (VM Node com `_dgContratoFuncoes` real): 35 casos, ids únicos,
//   93/93 cobertas, 0 funções fantasma, 19 códigos mapeados; os 30 IDs da
//   `telaTestes` batem.
// - **Verificações locais:** `node --check` OK em `testeSistema.js`,
//   `testesRunner.js`, `config.js`, `mdlicitados.js`, `diagnosticos.js`,
//   `Agents.js`, `sigasMemory.js` e no JS extraído de `telaTestes.html`.
// - **Higiene deste ciclo:** `gerar-espelho-memoria.ps1` passou a gravar o espelho
//   em **UTF-8 sem BOM e LF** (antes o cabeçalho saía com mojibake `â€”` e o
//   arquivo com BOM/CRLF); `.gitignore` passou a cobrir `package.json` e
//   `package-lock.json` (artefatos Node reapareceram na pasta — ver C34).
//
// ### Checklist histórico do ciclo anterior (capturado em 05/11/2026)
//
// 1. ~~Rodar `testarSistemaCompleto()` no editor~~ — **FEITO: v1.18 verde em
//    27/10/2026 (166,27s): 422 asserções · 422 OK · 0 falhas, RUN-01 79/79.**
//    As versões **v1.19 e v1.20 ainda não foram executadas** no editor.
//    Atalho para revalidar só o runner (~15s):
//    `testarSistemaCompleto({modulo:'AMBIENTE_TESTES_F2_RUNNER'})`.
// 2. ~~Conferir no Web App a tela `?page=testes`~~ — **FEITO em 27/10/2026**
//    (`@HEAD` já com a v1.18; o `TypeError` era o `@487` velho).
// 3. **Deploy:** o `clasp push` já foi feito (18/18, v1.18 no `@HEAD` em 27/10);
//    a suíte passou (**422/422**) e a **versão 489** foi criada. Falta **apontar
//    o `@487` para a 489**. O projeto está no **limite de 20 deployments
//    versionados** — não dá para criar outro sem arquivar um antigo.
// 4. ~~Ambiente de Testes saiu do menu~~ — **FEITO (27/10/2026):** `menuPrincipal`
//    **v2.8** removeu o card `cardTestes` e `moduloUsuarios` **v3.6** ganhou o botão
//    `btnAbrirTestes` no dialog da engrenagem (ADMIN).
// 5. ~~Ligar o include de `testesNavegador.html`~~ — **FEITO (27/10/2026):**
//    `testesNavegador.html` **PARTIAL v1.1** + include ativo na `telaTestes` **v1.2**.
// 6. **Pós-deploy (§3.3 do `Agents.js`)** — rodar no editor:
//    `testarSistemaCompleto()` (**v1.20, ainda não executada**) e
//    `diagnosticarSistema()` (v4.18; deve acusar a pendência de `ui_contratos`)
//    + fumaça do fluxo alterado (login; engrenagem; tela de testes;
//    Testes do Navegador).
// 7. **Depois do ciclo:** decidir **C32/C35/C41** (higiene), **C19 residual**
//    (`testarCiclo*` chamados direto no editor ainda gravam na produção) e o
//    **Lote D** (performance). A troca para `USER_DEPLOYING` permanece no backlog.
// 8. **[~] UI pendente — Coluna MARCA na tabela Itens da Ata** *(04/11/2026)*:
//    corrigido em `moduloLicitados.html` **v2.9** (overflow-x + larguras 100% +
//    min-width). **Aguarda validação visual no navegador** após `clasp push` + deploy.
//
// ### P0 de performance — PLANO DE AÇÃO (05/11/2026)
//
// > **P0-1, P0-2, P0-3 e P0-4 estão FECHADOS.** P0-1 e P0-2 validados em 09/11 (`testarSistemaCompleto()` 485/485; `diagnosticarSistema()` v4.20 com 0 falhas; `/dev` com `menu: true` e `bootstrap: true`). **P0-3 validado no `/dev` em 10/11/2026** (código servido comprovado, params do servidor 20/20, fail-closed com token inválido, predicado lógico em todos os ramos). **P0-4 validado no navegador em 11/11/2026** (implantação `@556`): 3 módulos + login/menu + fallback de CDN, com 0 erros de runtime. **O próximo passo é P0-5.**
// > ordem correta de aplicação dos demais:
//
// 1. ✅ **P0-1 — Cache `_ssSigas()`** (`uteis.js:28-44`) — **APLICADO, validado e fechado em 09/11/2026**.
//    - **Ação executada:** `_ssSigas()` devolve o handle cacheado quando o ID é o
//      mesmo; o comentário enganoso foi corrigido e a limpeza por chamada não existe mais.
//    - **Efeito:** corta 3-4 opens de planilha por ação. Impacto imediato em TODAS as telas.
//    - **Risco:** Baixo — o cache é chaveado por ID e `_esquecerSsSigas()` continua correto.
//
// 2. **P0-2 — Bootstrap único** (`config.js` + `menuPrincipal.html`)
//    - **Status:** ✅ **APLICADO E FECHADO em 09/11/2026; validado no navegador.** `_bootstrapApp(token)` adicionado ao `config.js`; `menuPrincipal.html` v2.9 substitui as 3 chamadas sequenciais por 1 chamada `._bootstrapApp(token)`.
//    - **Efeito:** menu/login aparece após 1 chamada em vez de 3-5. Mesmo contrato de dados, só reduz roundtrips.
//    - **Validação:** suíte v1.21: 485/485, 0 falhas, 323,10s; `CONS-01` 38/38 valida fail-closed e caminho feliz. Diagnóstico v4.20: 93 funções, 0 falhas. `/dev`: `menu: true`, `bootstrap: true`, sessão válida.
//    - **Risco:** Baixo — mesmo contrato de dados, só reduz roundtrips.
//
// 3. ✅ **P0-3 — Remoção da validação inicial redundante** (`menuPrincipal.html`)
//    - **Status:** ✅ **APLICADO, VALIDADO E FECHADO em 10/11/2026.**
//    - **Ação executada:** `validarToken(t0)` inicial removida porque
//      `_bootstrapApp(token)` já valida a sessão no boot principal; `WD` nasce com
//      20/20; `obterParametrosSessao()` ganhou validação semântica,
//      `withFailureHandler` e fallback 20/20 em todos os ramos. A chamada de
//      `obterParametrosSessao()` permanece necessária enquanto `_bootstrapApp()`
//      não carregar `parametrosSessao`.
//    - **Efeito:** elimina uma validação inicial duplicada sem alterar o timeout
//      do watchdog (20 min em todos os ramos).
//    - **Validação (10/11/2026, `/dev`):** código servido comprovado por
//      marcadores (`pred_cruto`, `t0_antigo:false`, `fallback_NOVO_2020`,
//      `trechoWatchdog` literal); `params servidor: {"avisoSeg":20,...}`; token
//      inválido → fail-closed no login; predicado lógico → 6 ramos inválidos em
//      `{20,20}`. **Ramo "falha assíncrona" não é forçável em runtime sem alterar
//      código** — coberto pelo `withFailureHandler` + `catch` idênticos no fonte.
//    - **Risco:** Baixo — fechado com evidência.
//
// 4. ✅ **P0-4 — Lazy load de bibliotecas** (HTMLs) — **APLICADO, VALIDADO E FECHADO em 11/11/2026.**
//    - **Status:** ✅ **FECHADO em 11/11/2026** (validação real no navegador na
//      implantação `@556`; ver seção própria abaixo).
//    - **Ação:** carregar jQuery/Select2/jsPDF/FontAwesome dinamicamente na
//      primeira ação que precisa, não no `<head>`.
//    - **Efeito:** 30% mais rápido no initial load.
//    - **Risco:** Médio — mitigado: cada tela foi testada (3 módulos + login/menu)
//      e o fallback de CDN foi exercitado de verdade.
//
// 5. **P0-5 — Cache de validação de sessão** (`uteis.js`)
//    - **Status:** ✅ **APLICADO, VALIDADO E EM PRODUÇÃO (11/11/2026)** — suíte v1.24
//      **646/646** (0 falhas, 38 casos) e `validarCacheSessaoP05()` **75/75** no editor, diagnóstico
//      `cache_sessao` **ok** (v4.24), navegador `/dev` validado e **produção na versão 559**. Código pronto: `uteis.js` v1.14, `config.js` v1.14 (constantes), diagnóstico v4.23, suíte v1.23 (`SESS-CACHE-01`). **NÃO promovido para a produção.**
//    - **Ação feita:** guardar "token válido até X" por 60s no CacheService.
//    - **Efeito:** elimina reads de SESSOES a cada ping do watchdog.
//    - **Risco:** Médio — janela de 60s pode servir token recém-expirado.
//    - **Restrições definidas pelo proprietário (11/11/2026) — o CacheService
//      NÃO pode ser um simples `get()` na frente de `validarTokenSessao()`:**
//      - **chave por token**, nunca uma chave global;
//      - armazenar **somente validações positivas** (nunca cachear um "não
//        válido", nem um erro);
//      - armazenar também **email, status, últimaActivity e o vencimento
//        absoluto** da sessão;
//      - **conferir localmente o vencimento absoluto** antes de aceitar o cache
//        (o TTL do CacheService sozinho não basta);
//      - **TTL máximo de 60 segundos**;
//      - **nunca transformar erro de cache em autorização** — falha do
//        CacheService ⇒ cai no caminho normal (autoridade final);
//      - **remover o cache ao fazer logout**;
//      - **remover/invalidate o cache ao encerrar sessões anteriores**;
//      - manter `validarTokenSessao()` como **autoridade final** quando o cache
//        não for válido.
//    - **Ponto crítico (logout):** com cache ingênuo, um token **encerrado**
//      pode continuar válido por até 60 segundos. Precisa ser explicitamente
//      invalidado e **coberto por teste**. Se não houver garantia suficiente de
//      invalidação distribuída, **reduzir o TTL** ou **não aceitar cache para
//      sessões encerradas**.
//    - **Testes exigidos:** token válido em cache · token inexistente · token
//      expirado · token encerrado · logout seguido de leitura · cache expirado
//      · falha do CacheService · token recém-expirado **não** aceito apenas por
//      estar no cache.
//
// 6. **P0-6 — Avatar adiado** (todos os HTMLs)
//    - **Status:** ✅ **APLICADO, VALIDADO E EM PRODUÇÃO (11/11/2026)** — contrato `AVATAR-01`
//      (66/66) e `NAV-09` (16/16 no navegador) verdes, diagnóstico `avatar_p06` **ok** (v4.24) e
//      bloco de navegador validado no `/dev` (ícone primeiro, foto depois, console limpo);
//      em produção desde 11/11/2026 (versão 559).
//    - **Ação feita:** a carga do avatar saiu do `DOMContentLoaded` nas 4 telas que exibem avatar (menu + 3 módulos) e passou a esperar o sinal `sigasTelaPronta` (emitido quando a tela principal montou) + `requestIdleCallback` (rede de segurança de 3s). O bloco é **idêntico** nas 4 telas e fica na coluna 0 para que o caso `NAV-09` do módulo de navegador avalie a **fonte real** que vai para produção.
//    - **Efeito:** 20% mais rápido na percepção de prontidão.
//    - **Risco:** Baixo — puramente visual.
//
// **Antes de aplicar P0-3..P0-6:** revisar os bugs históricos e o escopo do próximo lote (linhas duplicadas
// em `menuPrincipal.html:1047-1048`, constantes órfãs P1-8 em `config.js`) e
// atualizar o contrato `ui_contratos` para remover `#licItemFornecedor`.
//
// ### P0/P1 já fechados (evidência no editor)
//
// - **C42 + C47 + C49 (fechados em 25/10/2026):** `proc_agreg` foi de **505 → 0 ❌**
//   com os reparos aplicados (7 linhas com STATUS EMPENHO → CANCELADO; os 6 do
//   C42 em 21/10). A régua vigente é o **STATUS EMPENHO** (col. 18) — ver C49.
//   Wrappers temporários do C42 **removidos**.
// - **C02/C03/C04 + C44/C45/C46/C20:** guards server-side e correções de
//   autenticação, validados no editor (21/10/2026).
// - **C11:** `_resolverSpreadsheetId()` publicado e coberto por `CONFIG_C11`
//   (suíte v1.14 verde + self-check do diagnóstico).
// - **Diagnóstico:** v4.13 fechou 2 falsos positivos (`usr_integ` aceita hash C09
//   e `fn_orfas` segue a delegação `_...SemLock`); resultado registrado no editor
//   em 25/10: **20 ok / 5 avisos / 0 falha**.
//
// > **Instantâneo de 23/10/2026 (histórico, mantido para referência):**
//
// - Abas conferidas em 28/10/2026: **BDLICITAÇÕES = 21 colunas** (ok, `COL_LIC_LINK_ATA = 20`) e **LISTA ITEMS = 4 colunas** (sem ID);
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
// - C06: **validado** — `clasp status` rastreia **18 arquivos** (15 até o ciclo
//   da Fase 2); `verificar-escopo-clasp.ps1` automatiza a conferência.
// - C02/C03/C04: **validados no servidor em 21/10/2026** — `validarTudoRapido`
//   114/114 (AUTORIZACAO_C02 32/32; GUARDS_C03_C04 37/37); `validarC02C04v2`
//   21/21; `validarConsultas` 18/18; `validarCRUDFornecedor` 5/5;
//   `validarCRUDItensBR` 4/4; `validarCRUDBDBRList` 3/3.
//   **C04 confirmado no menu do Web App em 21/10/2026** (login + menu OK).
//   Servidor: `exigirLeitura`, `exigirAdminManutencao`,
//   `exigirNivel`, `_ehInvocacaoDeTrigger`, `_editorDoProprietario`; contratos
//   `FUNCOES_LEITURA_COM_GUARD` e `FUNCOES_MANUTENCAO_COM_GUARD`; 18 leituras e
//   8 manutenções protegidas; `buscarUsuario` deixou de devolver o hash;
//   `obterDadosUsuario` (enumeração de e-mail) foi **removida**.
//   Diagnóstico v4.7: 19 → **25 testes** (`auth_ciclo` C44 e `diag_guard` C46);
//   `leit_guard` skipa o runtime fail-closed no editor (proprietário ativo) e
//   mantém o contrato estático das leituras — **validado no editor em 12:17**
//   (18 leituras, ✅).
//   `testeSistema` v1.5: módulo `GUARD_LEITURA_MANUTENCAO` com skip seguro no
//   editor, asserção do caminho feliz de `obterDadosUsuarioFromToken` e módulo
//   `DIAGNOSTICOS_C46`.
//   HTMLs: as 21 chamadas de leitura agora passam `tokenAtual`.
// - C44: **corrigido em 21/10/2026** — recursão infinita no login/menu causada
//   pela mudança do C04 (`obterDadosUsuarioFromToken` passou a chamar
//   `buscarUsuario(email, token)`, que chama `exigirLeitura` → `exigirSessao` →
//   `obterDadosUsuarioFromToken`). Correção: busca interna
//   `_buscarUsuarioPorEmail`, sem guard; `buscarUsuario` continua protegida;
//   `auth_ciclo` e asserção do caminho feliz no `testeSistema`. Versão 448
//   publicada em @445/@446.
// - C05: **encerrado em 21/10/2026; revogação confirmada em 23/10/2026** — o CLI
//   externo, `package.json`, `package-lock.json`, `node_modules/` e a cópia em
//   backup foram **removidos**, junto com as referências ao serviço. Nenhuma
//   chave no workspace/Git; o SIGAS não usa serviço externo de LLM. O proprietário
//   confirmou em 23/10/2026 a revogação da chave antiga no provedor; nenhuma
//   chave nova foi criada.
// - C45: **fechado em 21/10/2026** — `validarTudoRapido` 117/117 (PARSERS 24;
//   SALDO_CANCELADO 13; AUTENTICACAO 8; AUTORIZACAO_C02 **45/45**;
//   GUARDS_C03_C04 **27/27**, com 10 asserções de runtime intencionalmente
//   skipadas no editor); `validarCRUDFornecedor` 5/5 com teardown. Versão 452
//   em @445/@446.
// - **Ciclo 23/10/2026 (concluído — validado em 23/10 e na suíte v1.14 em 25/10):**
//   - **C47 (D1-D3 do proprietário):** status novo **`SALDO CANCELADO`**
//     (pend=0, saldo>0, recebida>0) em `_pendStatusSaldo` v2.9; trava via
//     `_statusTravado` nos 3 recalculos/reparos + diagnóstico (R9 estendida);
//     **card próprio** "Saldo Cancelado" (HTML, contagem, badge
//     `.saldo-cancelado`, filtro, PDF 6ª coluna e auditoria `_dtCards`);
//     **EXCEDENTE conta em Entregues** (cards, `verificarPendEntregue` com
//     `pn <= 0` e `_dtCards`). `cancelarSaldoPendenteBdProcessos` reescrito:
//     grava `STATUS='SALDO CANCELADO'`, padroniza só-status quando o saldo já
//     está correto (as 7 linhas do D2), pula `recebida==0` mantendo CANCELADO e
//     avisa divergência col.QTDREC sem lançamentos; wrappers com descoberta
//     automática `_c42CodigosCandidatos()` (~13 candidatas esperadas).
//   - **C21 (decisão "maior segurança"):** gate `_tokenRotaValido(t)` no `doGet`
//     para `PAGINAS_PROTEGIDAS` (menu/usuarios/licitados/fornecedores),
//     fail-closed para o login; token via `?t=` em **todas** as navegações
//     (helper `_urlPagina` em index, menu e 3 módulos) + strip da URL no iframe
//     ao carregar. **Exige novo deploy do Web App.**
//   - **C18 (D5):** rota `?page=foto` **removida** do `doGet` e
//     `_fotoBlobVazio` excluído; `_fotoUrlServivel` devolve o ID puro; exibição
//     via Data URL (era já o padrão da UI). `infra_rotas` e a suíte de testes
//     passaram a **proibir** a rota.
//   - **C39 (D4):** campo "Auton. Projetada" **permanece** no modal/PDF;
//     implantação da coluna de origem será feita depois (item segue aberto).
//   - Versões: `diagnosticos` v4.10, `testeSistema` v1.10, `config` V.1.11.0,
//     `mdlicitados` v3.0, `uteis` v1.11, `mdusuarios` v2.7; HTMLs index v1.6,
//     licitados v2.7, usuarios v3.5 e fornecedores v1.3 (conforme §4 do
//     `Agents.js`, atualizado para v5.19).
//   - **C11 (23/10/2026, em validação):** `SPREADSHEET_ID` passou a ser resolvido
//     por `_resolverSpreadsheetId()` (Script Property `SIGAS_SPREADSHEET_ID` →
//     planilha ativa → container `1T6GIs8z…` validado pela aba LOGIN). Ganho
//     imediato: o script não quebra mais no load quando não há planilha ativa.
//     (O canal remoto via API foi testado e **descartado** por decisão do
//     proprietário: GCP fora de escopo.) A suíte passou de 141 para 145
//     asserções (chegou a **236** com o Lote A/C09/C48 e as correções de 23/10/2026).
//   - **Lote A (C07/C08/C10/C12/C13/C14/C15/C16-XSS/C36/C37/C40), C09 e C48
//     implementados e publicados no HEAD em 23/10/2026, com a suíte completa
//     validada em 236/236:**
//     - **C07:** `_parseDataFiltroLocal()` interpreta `AAAA-MM-DD` e `DD/MM/AAAA`
//       no fuso local; `filtrarRegistrosLicitados` usa o helper em início e fim
//       (não recua mais um dia em `America/Sao_Paulo`).
//     - **C08:** `excluirItemBR` e `excluirItemBDBRList` registram
//       `status='SUCESSO'` (antes gravavam `'ITEM BR'`/`'BDBRList'` no campo
//       status).
//     - **C10:** token de sessão e ID de sessão usam `Utilities.getUuid()`
//       (fim do `Math.random()`); o token continua com 64 hexadecimais.
//     - **C12:** helper `_executarComLock(fn, timeoutMs)` com `LockService`
//       envolvendo `salvarUsuario`, `confirmarRecebimento`, `salvarItemBR` e
//       `salvarItemBDBRList`; `_gerarProximoId` roda dentro do lock (o
//       `maxId + 1` e o `append` ficam atômicos).
//     - **C13:** `limparSessoesMortas` avalia as sessões `ATIVA` com
//       `avaliarSessaoLinha` e marca as vencidas como `EXPIRADA` via
//       `_marcarSessaoExpirada` (antes o `continue` incondicional as mantinha
//       para sempre), além do expurgo por idade já existente.
//     - **C15:** o fallback de DOM de `moduloLicitados.html` é **desativado**
//       quando `recWorkspace` e `modalAddItem` reais existem (`bindSafety()` é
//       chamado e o `init` retorna); o bloco antigo só roda quando o DOM real
//       falta.
//     - **C16 (parte segura):** `exibirMsg` dos 4 HTMLs passou a montar o ícone e
//       o `<span>` com `textContent` (nada de concatenar `txt` em `innerHTML`);
//       `escJs` neutraliza aspas duplas (`\x22`) e quebras de linha. O token
//       **continua** em `localStorage` por decisão do proprietário.
//     - **C37:** `renovarSessao` e `removerFotoUsuario` foram **removidas** do
//       servidor (o botão do modal apenas limpa a foto no fluxo de edição);
//       `obterEmailSessao` segue como API usada por teste; `fn_orfas` deixou de
//       acusar `avaliarSessaoLinha` (falso positivo — ela é chamada por
//       `validarTokenSessao`). Contratos de `config.js` e `diagnosticos.js`
//       ajustados.
//     - **C40:** `_dgContratoAbas` ganhou `heads` (colunas críticas por aba);
//       `_dgNormCabecalho`/`_dgCabecalhoConfere` normalizam acentos/pontuação;
//       cabeçalho vazio **falha** e nome divergente gera warning (possível
//       deslocamento de coluna). Conferir os warnings no editor.
//     - **C09:** hash novo `sha256$<32hex-salt>$<64hex>`; `validarSenha` aceita o
//       legado de 64 hex e `_autenticarUsuario` regrava com sal no próximo login
//       (`_migrarSenhaSeLegada`); `salvarUsuario`, `resetarSenhaUsuario` e
//       `alterarSenhaUsuario` já gravam com sal. Não houve reset em massa.
//     - **C48:** `testarSistemaCompleto`, `validarCRUDFornecedor`,
//       `validarCRUDItensBR` e `validarCRUDBDBRList` rodam em uma **cópia
//       temporária** da planilha (`DriveApp.makeCopy` + `SPREADSHEET_ID`
//       re-apontado); `_executarComPlanilhaTemporaria` restaura o ID de produção
//       no `finally` e manda a cópia para a lixeira (`setTrashed`). Para isso,
//       `SPREADSHEET_ID` passou de `const` para `var`. **Residual (C19):**
//       `testarCicloFornecedor`/`testarCicloItensBR`/`testarCicloBDBRList`
//       chamados **diretamente** no editor ainda gravam na produção.
//     - **Testes (R14):** módulos `FILTRO_DATA_C07` (4), `LOGS_C08` (2),
//       `TOKEN_SESSAO_C10` (4), `CONCORRENCIA_C12` (6 no runtime),
//       `SESSOES_C13` (4), `FALLBACK_DOM_C15` (1), `XSS_C16` (6),
//       `INFRA_ABAS_C40` (4), `FUNCOES_ORFAS_C37` (3), `C09` (5 dentro de
//       `PARSERS`) e `ISOLAMENTO_C48` (5); agregados em `testarRegressoesLoteA`.
//       Total esperado de `validarTudoRapido`: **197/197** (a suíte completa
//       `testarSistemaCompleto`, que inclui os ciclos de CRUD, tem 236).
//
// > **Fim do instantâneo de 23/10/2026.** A retomada vigente está na seção
// > "O que falta (P0 do ciclo)" acima — não repetir a sequência antiga (197/197,
// > reparo C42 e deploy pendente já foram concluídos).
//
// ## Push do clasp (a partir desta rodada)
//
// Entram (**18**): `appsscript.json`, `config.js`, `uteis.js`, `Agents.js`,
// `mdusuarios.js`, `mdFornecedores.js`, `mdlicitados.js`, `diagnosticos.js`,
// `testeSistema.js`, `testesRunner.js`, `sigasMemory.js`, `index.html`,
// `menuPrincipal.html`, `moduloUsuarios.html`, `moduloFornecedores.html`,
// `moduloLicitados.html`, `telaTestes.html`, `testesNavegador.html`.
//
// Ficam fora: `backup/**`, `node_modules/**` (se recriado), `.clasprc.json`,
// `*.md` (inclui este arquivo), `verificar-escopo-clasp.ps1`,
// `gerar-espelho-memoria.ps1` e artefatos locais de diff/log.
//
// > `testeSistema.js` permanece no push de propósito: é `.js` do projeto; removê-lo
// > do push o apagaria do projeto remoto no próximo `updateContent`.
// >
// > **Antes de todo `clasp push`:** `powershell -File verificar-escopo-clasp.ps1`.
//
// ---
//
// ## GitHub (alinhamento das frentes)
//
// - **Repositório:** `https://github.com/Gestor79/Projeto-SIGAS` (**privado**),
//   branch `main`, identidade local `Gestor79 <Gestor79@users.noreply.github.com>`.
// - **Autenticação:** GitHub CLI (`gh`) instalado via winget e logado em
//   23/10/2026; o `git` usa as credenciais do `gh` (`gh auth setup-git`).
// - **Fluxo (a partir do ciclo 23/10/2026):** a cada ciclo fechado no workspace,
//   commitar e dar push no GitHub (o `clasp push` continua sendo feito à parte,
//   após validação no editor — regras R6/R15 não mudam).
// - **Último commit:** `8ec6c76` (memória v6 + `Agents.js`), precedido de `77c57e9`
//   (Fase 2 controlada — suíte real v1.16). Antes: `40bbe48` (merge "Fase 2 + C49
//   preserved"), `ffca2c0` (Fase 2 — continha o stub da suíte), `4198ea1` (suíte
//   v1.15 real, diagnóstico 20 ok/5 avisos/0 falha) e `e65d18f` (diagnosticos
//   v4.13 + suíte v1.15). Ciclos anteriores: `94f8bdc` (C47/C21/C18), `7bd215e`
//   (card Saldo Cancelado), `b67a5af` (C42 preparado) e o commit do C11. Nada de
//   segredos versionado: `.clasprc.json`/`.env`/`backup/`/`node_modules/` estão no
//   `.gitignore`.
// - **Estado do workspace (27/10/2026, pós-queda de energia):** o ciclo do RUN-01
//   (v1.17 do `testeSistema` + v1.2 do `testesRunner`) está **commitado e enviado**
//   (`4f01128`; depois dele, `f93825d` só de memória — `origin/main` alinhado) e
//   **estava no `@HEAD` do Apps Script**: `clasp push` conferido 18/18 e os 18
//   arquivos remotos **idênticos por SHA-256** ao workspace (clone em pasta
//   temporária) naquele momento. Depois da 2ª execução real (421/410/11, só
//   RUN-01) entrou a **v1.18**, publicada no `@HEAD` (`clasp push` 18/18 em
//   27/10/2026) e **executada no editor: 422/422, RUN-01 79/79**. A produção
//   continua no deployment mais recente (`@487`). Revalidado localmente após a
//   queda: `node --check` OK em 10 JS, harness 31 casos / 82/82 funções públicas /
//   19 códigos / 0 falhas e `verificar-escopo-clasp.ps1` 18/18. **Falta o que
//   depende do navegador/deploy:** conferir `?page=testes` e criar o deployment
//   novo. Artefatos
//   Node (`package.json`, `package-lock.json`, `node_modules/`) continuam na
//   pasta, agora ignorados pelo Git — ver C34.
//
// ---
//
// ## Canal de execução remota (Apps Script API) — DESCARTADO
//
// > **Decisão do proprietário (23/10/2026): GCP está fora de escopo.** Não usar.
// > A validação continua **manual, no editor**. O registro abaixo fica como
// > histórico para não se repetir a tentativa.
//
// - **Script:** `16cZijm7nDsAbwci7iPynHIolCA_ZJBWPHyoqxansGEyuSkelkzzYO3oz`
//   (container/planilha **BDGeral** `1T6GIs8znEd5U8-O34VN12jQ2BJj9WJ5-V9e_ooZXDIE`,
//   dono `gestor.planilhas.ctsmc@gmail.com`).
// - **`clasp run` NÃO funciona:** manda o `scriptId` e recebe `NOT_FOUND`.
// - **O que foi testado:**
//   - `POST /v1/scripts/<deployment @HEAD>:run` com `devMode:true` responde
//     `done:true` + `USER_ERROR` "reading from storage. Error code NOT_FOUND" —
//     **inclusive para função inexistente** e para a versão 454. Ou seja: o erro
//     acontece antes de resolver a função; não é o nosso código.
//   - Projeto **standalone de teste** com manifest `executionApi.access=MYSELF`,
//     versão e deployment criados como `EXECUTION_API` (via API, sem `entryPoint`
//     no corpo: o tipo é derivado do manifest) → `scripts.run` devolve
//     **403 PERMISSION_DENIED "The caller does not have permission"**.
//   - Causa: o cliente OAuth do clasp (Google) **não pertence ao projeto GCP do
//     script**. A API exige que o app chamador compartilhe o mesmo projeto GCP.
// - **Setup oficial necessário (só o proprietário faz, no navegador/console):**
//   1. Criar um projeto GCP + **ativar a Apps Script API** nele.
//   2. Vincular o projeto ao script (editor → Configurações do projeto → projeto
//      do Google Cloud).
//   3. Criar um **OAuth Client ID (Desktop)** + tela de consentimento.
//   4. `clasp login --creds client_secret.json` (consentimento no navegador).
//   5. Publicar como **API executable** (feito automaticamente quando o manifest
//      tem `executionApi`; o deployment via API já sai com `entryPoint`
//      `EXECUTION_API`).
// - **Custo/risco:** vincular um projeto GCP ao script de produção é mudança
//   real; não fazer sem decisão explícita.
// - **Retorno:** a API devolve só o valor de retorno (nada de `Logger.log`); as
//   funções de validação precisam **retornar** o relatório (já ajustado em
//   `cancelarSaldoPendenteBdProcessos`/wrappers; `validarTudoRapido` retorna `rel`).
// - **Limite:** UI (login, menu, cards, PDF) continua exigindo navegador logado.
// - **Pré-requisito de código (feito):** C11 (`_resolverSpreadsheetId`) — sem ele
//   o script quebra no load quando não há planilha ativa.
//
// ---
//
// ## P0 — Bloqueadores (corrigir primeiro)
//
// - [x] **C01 — Contrato de abas/colunas (`infra_abas`).**
//   **Causa original:** `COL_LIC_TOTALPENDENTE` não existia (`diagnosticos.js:114`).
//   **BDLICITAÇÕES (21 colunas):** confere com `config.js` (`COL_LIC_LINK_ATA = 20`, `COL_LIC_SALDODEATA = 19`); a aba **LISTA ITEMS** (4 colunas, sem ID) entrou no contrato em 28/10/2026.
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
// - [x] **C02 — Autorização só no cliente.**
//   `obterEmailSessao` (`uteis.js`) devolvia `SESSAO_DESCONHECIDA` e a função continuava.
//   **Feito (20/10/2026):** `exigirSessao(token, nivel)` em `uteis.js`;
//   `FUNCOES_ESCRITA_COM_GUARD` no `config.js`; as 14 escritas de usuários,
//   licitados e fornecedores exigem `PERMISSAO_COLAB` antes de gravar;
//   CONVIDADO fica somente leitura; `alterarSenhaUsuario` é pré-login e aceita
//   token opcional da mesma conta. `testeSistema.js` v1.1 (AUTORIZACAO_SERVIDOR)
//   e `diagnosticos.js` v4.4 (`sess_guard`) cobrem token vazio/falso, hierarquia
//   de permissão, contrato estático das escritas e não-gravação com token inválido.
//   **Validado em 21/10/2026 (editor):** `validarTudoRapido` AUTORIZACAO_C02
//   32/32; CRUDs reais 5/5 (fornecedor), 4/4 (itens BDBR) e 3/3 (BDBRList);
//   `validarC02C04v2` fail-closed OK. O teste com uma sessão CONVIDADO real não
//   foi executado; a hierarquia e o fail-closed cobrem o mesmo guard. Se o
//   proprietário quiser, criar um usuário CONVIDADO de teste e repetir depois.
//   **Escrita normal:** validada pelos três CRUDs acima.
//
// - [x] **C03 — Manutenção destrutiva exposta sem token.**
//   `recalcularAgregadosTodos`, `repararValoresNfZerados`, `reparoGeralBdProcessosV2`,
//   `recalcularAgregadosCodigoUnico`, `repararFotosUrl`, `instalarTriggerLimpezaSessoes`,
//   `desinstalarTriggerLimpezaSessoes` e `limparSessoesMortas` eram invocáveis
//   via `google.script.run`.
//   **Feito (20/10/2026):** `exigirAdminManutencao(token)` (ADMIN) com dois
//   caminhos legítimos — token ADMIN **ou** execução no editor pelo proprietário
//   (`_editorDoProprietario()`, via `Session.getActiveUser()`/`getEffectiveUser()`
//   + `SIGAS_OWNER_EMAIL` em Script Properties). O trigger de faxina tem caminho
//   próprio (`_ehInvocacaoDeTrigger(e)` confere o `triggerUid` contra os
//   triggers reais). `FUNCOES_MANUTENCAO_COM_GUARD` no `config.js`;
//   `manut_guard` no diagnóstico; asserções em `testeSistema`.
//   **Validado em 21/10/2026 (editor):** `validarC02C04v2` confirma
//   `exigirAdminManutencao('')` negando e `exigirAdminManutencao(token ADMIN)`
//   aceitando; `validarTudoRapido` GUARDS_C03_C04 37/37; `manut_guard` 8/8.
//   A manutenção destrutiva real **não** foi executada (C42 deferido). O teste
//   de guarda agora é skipado no editor quando o bypass do proprietário está
//   ativo, para nunca rodar `recalcularAgregadosTodos` com token falso.
//   Se o proprietário **não** for ADMIN na aba LOGIN, rodar
//   `_configurarEmailProprietario()` 1x no editor.
//
// - [x] **C04 — Leituras sem token.**
//   `listarUsuarios`, `listarLogs`, `getLogOptions`, `listarFornecedores`,
//   `listarRegistrosLicitados`, `filtrarRegistrosLicitados`, `listarRecebimentos`,
//   `listarItensBR`, `listarBDBRList`, `obterRelatorioDiagnostico` e demais
//   leituras devolviam dados a qualquer visitante do Web App (`access: ANYONE`).
//   **Feito (20/10/2026):** as 18 leituras de `FUNCOES_LEITURA_COM_GUARD`
//   recebem `token` como último parâmetro e chamam `exigirLeitura(token)`;
//   sem sessão válida devolvem o **valor vazio** (fail-closed). Os 4 HTMLs de
//   módulo passaram a enviar `tokenAtual` nas 21 chamadas de leitura.
//   `obterRelatorioDiagnostico` agora é `(token, categoria)`.
//   **`buscarUsuario` deixou de devolver o hash da senha** e `obterDadosUsuario`
//   (enumeração de e-mail, sem autenticação) foi **removida** — ver C17.
//   Guardas: `leit_guard` + `html_guard` no diagnóstico, módulo
//   `GUARD_LEITURA_MANUTENCAO` no `testeSistema`, `auth_ciclo` (C44) e asserção
//   do caminho feliz de `obterDadosUsuarioFromToken`.
//   **Validado no servidor em 21/10/2026:** `validarC02C04v2` 21/21 (token real:
//   9 usuários, 465 fornecedores, sem hash, diagnóstico com 6 testes);
//   `validarConsultas` 18/18; `validarTudoRapido` 114/114; `auth_ciclo` OK.
//   **Menu confirmado em 21/10/2026:** login e menu abriram corretamente após o
//   C44. C04 fechado.
//
// - [x] **C44 — Recursão infinita no login/menu (regressão do C04).**
//   **Causa:** o commit `e978d83` trocou, em `obterDadosUsuarioFromToken`,
//   `buscarUsuario(sessao.email)` por `buscarUsuario(sessao.email, token)`.
//   Como `buscarUsuario` passou a chamar `exigirLeitura` → `exigirNivel` →
//   `exigirSessao` → `obterDadosUsuarioFromToken`, o caminho feliz entrou em
//   recursão até o timeout de 6 min. Token inválido/expirado retornava antes de
//   `buscarUsuario`, por isso os testes fail-closed passavam; o caminho feliz
//   não era exercitado.
//   **Correção (21/10/2026):** `_buscarUsuarioPorEmail(email)` interno, sem
//   guard, usado por `obterDadosUsuarioFromToken` e `obterMinhaFotoDataUrl`;
//   `buscarUsuario(email, token)` continua protegida e delega para ele.
//   `auth_ciclo` no diagnóstico, asserção do caminho feliz em
//   `testarAutorizacaoServidor` e skip seguro da manutenção destrutiva no
//   editor (para não rodar `recalcularAgregadosTodos` com token falso quando o
//   bypass do proprietário está ativo).
//   **Validado em 21/10/2026:** `auth_ciclo` OK; `validarC02C04v2` 21/21;
//   `validarTudoRapido` 114/114; `validarConsultas` 18/18; CRUDs 5/5, 4/4, 3/3;
//   **login + menu do Web App confirmados**; versão 448 (código) / 450 (docs)
//   em @445/@446.
//
// - [x] **C45 — Exposição de helpers de sessão, proprietário e teste (P0).**
//   `registrarSessao`, `configurarEmailProprietario`, `verificarSessaoAtiva`
//   (devolvia o token da sessão de qualquer e-mail) e `encerrarSessoesAnteriores`
//   (DoS) eram públicas no `google.script.run`; `_obterTokenTesteParaCrud` criava
//   sessão ADMIN/COLAB sem contexto; `_primeiroTokenAtivo` devolvia token ATIVA
//   sem validar expiração; e `testeAvatarCompleto`/`testeFotoDataUrl` liam dados
//   com esse token.
//   **Feito (21/10/2026):** `_registrarSessao`, `_configurarEmailProprietario`,
//   `_verificarSessaoAtiva` e `_encerrarSessoesAnteriores` privados;
//   `_podeRodarTestes()` (proprietário ou ADMIN); `_obterTokenTesteParaCrud`
//   exige `_podeRodarTestes()`; `_primeiroTokenAtivo` valida via `exigirSessao`;
//   os dois helpers de foto exigem `_podeRodarTestes()`. Regressão em
//   `testeSistema` v1.4: nomes públicos ausentes, helpers com guarda e sessão
//   expirada ignorada.
//   **Validado em 21/10/2026:** `validarTudoRapido` 117/117 (PARSERS 24;
//   SALDO_CANCELADO 13; AUTENTICACAO 8; AUTORIZACAO_C02 **45/45**;
//   GUARDS_C03_C04 27/27 — 10 asserções de runtime skipadas no editor para não
//   executar manutenção destrutiva); `validarCRUDFornecedor` 5/5 com teardown do
//   ID 482. Pontos de entrada permanentes em `testeSistema`: `validarTudoRapido`,
//   `validarAutorizacaoC02`, `validarConsultas`, `validarCRUDFornecedor`,
//   `validarCRUDItensBR` e `validarCRUDBDBRList`. Versão 452 em @445/@446.
//
// - [x] **C46 — Diagnósticos públicos que ainda leem dados (P0).**
//   `diagnosticarSistema`, `diagnosticarCardsRecebimento`,
//   `listarLancamentosPorCodigo` e `diagnosticarReferenciasDuplicadas` eram
//   públicos e abriam a planilha sem sessão.
//   **Feito (21/10/2026):** os quatro chamam `exigirLeitura(token)` antes de abrir
//   dados; `diagnosticarCardsRecebimento` foi dividido em wrapper público com
//   guard + `_diagnosticarCardsRecebimentoImpl` privada; o `_dtCards` do suite usa
//   a impl (a chamada externa já foi autorizada). Novo contrato
//   `FUNCOES_DIAGNOSTICO_COM_GUARD` no `config.js`; teste `diag_guard` no
//   diagnóstico (24 → 25) e módulo `DIAGNOSTICOS_C46` no `testeSistema` v1.5
//   (8 asserções).
//   **Validado em 21/10/2026:** `validarTudoRapido` 125/125 (PARSERS 24;
//   SALDO_CANCELADO 13; AUTENTICACAO 8; AUTORIZACAO_C02 45; GUARDS 27;
//   DIAGNOSTICOS_C46 8); `validarDiagnosticosC46` 3/3 e `diag_guard` 1/1.
//   Versão 453 em @445/@446.
//   **Decisão (21/10/2026):** manter o acesso atual (`USER_ACCESSING` +
//   compartilhamento da planilha). A troca para `USER_DEPLOYING` (planilha
//   privada) fica como projeto separado, condicionada a hardening do
//   `_emailDoUsuarioAtivo` (remover fallback para `Session.getEffectiveUser`),
//   guarda das funções de teste, proteção da rota de fotos e rate limit do login.
//
// - [x] **C05 — Credencial exposta em script externo (encerrado em 21/10/2026; revogação confirmada em 23/10/2026).**
//   **Feito (20/10/2026):** a credencial hardcoded foi removida do código.
//   **Feito (21/10/2026):** o CLI externo, `package.json`, `package-lock.json`,
//   `node_modules/`, a cópia em backup e as referências ao serviço foram
//   removidos. Busca por chave no workspace/Git: nenhuma; o Git nunca versionou
//   o CLI. O SIGAS não usa serviço externo de LLM.
//   **Confirmado em 23/10/2026:** o proprietário revogou a chave antiga no
//   provedor; nenhuma chave nova foi criada. C05 fechado.
//   Avaliar também o token de refresh de `.clasprc.json` se a pasta circulou.
//
// - [x] **C06 — Push inseguro (backup/node_modules/scripts externos).**
//   **Feito:** `.claspignore` (whitelist + exclusões) + `skipSubdirectories: true`.
//   **Confirmado em 20/10/2026:** `clasp status` enviava exatamente 15 arquivos.
//   **Atualizado (Fase 2):** passou a **18** (`telaTestes.html`,
//   `testesNavegador.html` e `testesRunner.js` entraram); `verificar-escopo-clasp.ps1`
//   já valida a lista de 18.
//   **Reforçado em 20/10/2026:** `verificar-escopo-clasp.ps1` automatiza a
//   conferência (exit 1 se a lista divergir) — é o guarda da regra R6.
//
// - [x] **C07 — Filtro de data desloca 1 dia.**
//   `mdlicitados.js:370-385`: `new Date('AAAA-MM-DD')` é UTC e, em `America/Sao_Paulo`,
//   cai no dia anterior.
//   **Feito (23/10/2026):** `_parseDataFiltroLocal()` faz o parse manual
//   (`new Date(ano, mes-1, dia)`) e aceita `DD/MM/AAAA`; usado em início e fim do
//   filtro. Regressão `FILTRO_DATA_C07` (4 asserções). **Validado pela suíte
//   v1.14 (330/330, 25/10/2026).**
//
// - [x] **C08 — `registrarLog` com argumentos trocados.**
//   `mdlicitados.js` (`'ITEM BR'` como status) e (`'BDBRList'` como status).
//   **Feito (23/10/2026):** as duas exclusões gravam
//   `registrarLog(acao, ator, acesso, 'SUCESSO', detalhe, alteracao)`. Regressão
//   `LOGS_C08` (2 asserções). **Validado pela suíte v1.14 (330/330, 25/10/2026).**
//
// - [x] **C42 — Agregados divergentes em BDPROCESSOS (FECHADO em 25/10/2026).**
//   `proc_agreg` falhou em 20/10/2026 nas linhas 89, 158, 205, 1093, 1109, 1256,
//   1595, 2002, 2092, 2779, 3039 e 3073.
//   A linha 1109 tinha `#REF!`; o erro foi substituído manualmente por `123456`,
//   valor que **continuava divergente** da soma real dos lançamentos (`4520`).
//   **Decisão (20/10/2026, superada em 21/10/2026):** não corrigir agora; os
//   dados seriam atualizados manualmente depois. `proc_agreg` permaneceu ativo
//   como detector e orientou as correções de 21/10.
//   **Simulação (21/10/2026 12:23, nada gravado):** 12 linhas confirmadas.
//   **Seguras para aplicar (6):** 205, 1109, 1256, 2092, 3039 e 3073.
//   **Aplicado em 21/10/2026 12:46:** as 6 seguras foram corrigidas com os
//   wrappers temporários `reparoC42Simular()`/`reparoC42Aplicar()` (removidos
//   após a validação); `proc_agreg` caiu de 12 para **6 ❌**. Nada além disso foi
//   gravado.
//   **Bloqueadas (6):** 89, 158, 1093, 1595, 2002 e 2779 — todas CANCELADO com
//   SALDO CANCELADO=0; o reparo geral gravaria pendências de 130 a 460970 em
//   linhas canceladas, conflitando com a decisão pendente sobre CANCELADO (P2).
//   **Semântica confirmada pelo proprietário (21/10/2026) e status novo decidido
//   (D1-D3, 23/10/2026):** entrega parcial seguida de cancelamento (fornecedor
//   faliu/desistiu etc.) é legítima — o status passa a ser **`SALDO CANCELADO`**
//   (novo, com card próprio) e a pendência zera; `CANCELADO` puro fica para o
//   cancelamento total (recebida=0). As 6 restantes **e as 7 linhas** já
//   CANCELADO com recebimento>0 e saldo>0 migram (D2 = SIM).
//   **Correção reescrita em 23/10/2026 (C47):** `cancelarSaldoPendenteBdProcessos`
//   (`mdlicitados.js`, simula por padrão, lista de códigos obrigatória) grava
//   `SALDO CANCELADO = QTD − recebida`, zera a pendência **e grava
//   `STATUS='SALDO CANCELADO'`**; se o saldo já estiver correto, padroniza só o
//   status (as 7 do D2); pula linhas com `recebida==0` (mantém CANCELADO) e avisa
//   divergência quando a col.QTDREC não bate com BDCAD-REC. Wrappers temporários
//   agora com **descoberta automática**: `_c42CodigosCandidatos()` varre
//   BDPROCESSOS por CANCELADO com recebimento parcial (restrito a
//   proprietário/ADMIN) e alimenta `reparoC42CanceladosSimular` /
//   `reparoC42CanceladosAplicar` (~13 candidatas esperadas: 6 do C42 + 7 já com
//   saldo).
//   **Executado em 25/10/2026 (fechamento):** reparo aplicado com a régua do
//   **C49** (STATUS EMPENHO decide CANCELADO/SALDO CANCELADO — ver item C49); as
//   7 linhas com STATUS EMPENHO passaram a CANCELADO e `proc_agreg` fechou em
//   **0 ❌** (vinha de 505 após a mudança de régua). **Os 3 wrappers temporários
//   foram REMOVIDOS** (`reparoC42CanceladosSimular`,
//   `reparoC42CanceladosAplicar`, `_c42CodigosCandidatos`) — não existem mais no
//   `mdlicitados.js`. O fluxo vigente é `cancelarSaldoPendenteBdProcessos(sim,
//   token, codigos)`, com lista de códigos obrigatória.
//   **Efeito nos cards:** a 3039 virou `EXCEDENTE` (SALDO CANCELADO=-13, clamp da
//   regra); o card Entregues caiu de 519 para 518 itens (391→390 OFs) e a OF
//   0348/2026 entrou em A∖B como `EXCEDENTE(1)`. **Decisão (23/10):** EXCEDENTE
//   **conta no card Entregues** (pedido efetivo 100% recebido e mais).
//   **Filtro por Código Único (v2.8, permanece):**
//   `reparoGeralBdProcessosV2(true, null, [codigos])` para simular e
//   `reparoGeralBdProcessosV2(false, null, [codigos])` para aplicar (3º parâmetro
//   opcional; as demais linhas são preservadas). Função em `mdlicitados.js`
//   (~linha 568). O botão Executar do editor não aceita parâmetros; para um
//   próximo lote, criar wrapper temporário como os usados em 21/10.
//   ⚠️ Com o C03, `reparoGeralBdProcessosV2` exige ADMIN ou editor.
//
// - [x] **C47 — Status `SALDO CANCELADO`, card próprio e EXCEDENTE em Entregues (FECHADO em 25/10/2026; régua revista pelo C49).**
//   **Decisões do proprietário (23/10/2026):** **D1** card próprio "Saldo
//   Cancelado" (não conta em Entregues nem Cancelados); **D2 (SIM)** padronização
//   ampliada das 7 linhas extras; **D3 (SIM)** status pegajoso (pendência
//   negativa mantém o status + WARN no `proc_regras`); EXCEDENTE **conta no card
//   Entregues**.
//   **Feito (23/10/2026):** `_pendStatusSaldo` v2.9 com o ramo
//   `pend==0 && saldo>0 && rec>0 → SALDO CANCELADO`; helper `_statusTravado`
//   aplicado nos 3 pontos de trava (recalc geral, recalc por código, reparo) e no
//   `proc_agreg`; `proc_regras` com 3 checagens novas (SALDO CANCELADO sem saldo
//   / sem recebimento / pendência negativa); card no `moduloLicitados.html`
//   (HTML, `atualizarStatsRec`, badge `.saldo-cancelado`, filtro
//   `fRStatusEntrega`, PDF 6ª coluna) **com identidade visual própria**
//   (`.stat-card.saldo-cancel` — teal `#0e7490`, distinto do cinza de Cancelados;
//   badge na mesma família) e auditoria `_dtCards` espelhando;
//   `verificarPendEntregue` com `pn <= 0`. Contratos (R11):
//   `_dgContratoUi.moduloLicitados += statRecSaldoCancel`,
//   `_dgContratoFuncoes.manutencao += cancelarSaldoPendenteBdProcessos`,
//   `FUNCOES_MANUTENCAO_COM_GUARD` += `cancelarSaldoPendenteBdProcessos`.
//   Testes (R14): `REGRA_SALDO_CANCELADO` v1.7 — Cenário 4 espera SALDO
//   CANCELADO, Cenário 7 (EXCEDENTE prevalece sobre o saldo) e Cenário 8 (trava).
//   **Fechamento:** a suíte v1.14 passou **330/330** no editor em 25/10/2026 com
//   os blocos C47/C49 e o diagnóstico fechou `proc_agreg` em 0 ❌. **Residual de
//   conferência visual:** os 6 cards no Web App não têm registro de conferência
//   separada (não bloqueia; o `_dtCards` espelha a mesma contagem).
//
// - [x] **C49 — Régua de CANCELADO/SALDO CANCELADO é o STATUS EMPENHO (corrige o C47).**
//   **Problema:** a regra v2.9 derivava o status da coluna `SALDO CANCELADO`, o
//   que produzia resultado errado quando o empenho era cancelado depois da
//   entrega parcial (e vice-versa). O proprietário apontou o erro em 25/10/2026.
//   **Feito (25/10/2026):** `_pendStatusSaldo` passa a receber o **STATUS EMPENHO**
//   (`COL_PA_STATUSEMP`, col. 18) como **4º argumento** e decide pela régua:
//   `saldoEfetivo = clamp(SALDO_CANCELADO, 0, QTD)` (documental, **não** decide
//   status); `pedidoEfetivo = QTD − saldoEfetivo`;
//   `pendencia = pedidoEfetivo − QTD_RECEBIDA` (zerada se empenho CANCELADO);
//   empenho **CANCELADO** + recebida > 0 → `SALDO CANCELADO`; empenho CANCELADO +
//   recebida == 0 → `CANCELADO`; empenho VÁLIDO (ou coluna vazia) → `ENTREGUE`
//   (pend 0) / `PENDENTE` (pend > 0) / `EXCEDENTE` (pend < 0).
//   **4 exemplos canônicos** (testados no bloco C49 da suíte, v1.11+): (1) empenho
//   VÁLIDO + saldo 20 + recebida 80 + pend 0 → ENTREGUE; (2) empenho CANCELADO +
//   recebida 80 → SALDO CANCELADO (pend zera); (3) empenho VÁLIDO + tudo recebido
//   → ENTREGUE; (4) empenho VÁLIDO + falta 20 → PENDENTE. Coluna vazia = empenho
//   ainda não existe → fluxo normal. Acentuação e coluna vazia são tratadas.
//   **Trava:** `_statusTravado` continua pegajosa (CANCELADO/SALDO CANCELADO nunca
//   sobrescritos; pendência negativa em linha travada mantém o status + WARN).
//   `proc_agreg` repassa STATUS EMPENHO à régua; `proc_regras` avisa status
//   cancelado sem empenho marcado / empenho cancelado com status comum.
//   `cancelarSaldoPendenteBdProcessos` grava STATUS **e** STATUS EMPENHO, padroniza
//   só-status, pula `recebida==0` e exige a lista de códigos.
//   **Evidência:** `proc_agreg` **505 → 0 ❌** no editor (25/10/2026); suíte v1.14
//   verde 330/330; `mdlicitados.js` v3.1 com o cabeçalho corrigido (a regra v2.9
//   documentada estava revogada).
//
// ## P1 — Funcional e segurança
//
// - [~] **C09 — Hash de senha sem sal + senha padrão repetida.**
//   `uteis.js`; literais `'123456'` em `mdusuarios.js`.
//   **Feito (23/10/2026, aguarda login real):** hash novo
//   `sha256$<32hex-salt>$<64hex>` (`_gerarHashComSal`), com sal gerado por
//   `Utilities.getUuid()`; `validarSenha` aceita o legado de 64 hex e
//   `_autenticarUsuario` **regrava com sal no próximo login**
//   (`_migrarSenhaSeLegada`, falha de escrita não bloqueia o login);
//   `salvarUsuario`, `resetarSenhaUsuario` e `alterarSenhaUsuario` já gravam com
//   sal. **Não houve reset em massa.** A senha padrão `123456` permanece, agora
//   com sal.
//   ⚠️ O hash não pode mais **sair** de `_autenticarUsuario` (regra R5).
//
// - [x] **C10 — Token de sessão previsível.**
//   `uteis.js` usava `Math.random()`.
//   **Feito (23/10/2026):** `gerarTokenSessao` e `_registrarSessao` usam
//   `Utilities.getUuid()`; o token continua com 64 hexadecimais. Regressão
//   `TOKEN_SESSAO_C10` (4 asserções). **Validado pela suíte v1.14 (330/330, 25/10/2026).**
//
// - [x] **C11 — `SPREADSHEET_ID` calculado no escopo global (FECHADO).**
//   `config.js` usava `getActiveSpreadsheet()` no load; fora do editor/planilha
//   ativa o script quebrava (`NOT_FOUND` na leitura de storage).
//   **Feito (23/10/2026):** `_resolverSpreadsheetId()` com ordem
//   Script Property `SIGAS_SPREADSHEET_ID` → planilha ativa → container
//   `1T6GIs8z…` validado pela aba LOGIN; erro claro se nada resolver. Contrato
//   em `diagnosticos` v4.9 (`core/auth` + `fn_orfas`) e teste de regressão
//   `CONFIG_C11` na suíte v1.8.
//   **Publicado e validado:** está no remoto desde o ciclo da Fase 2 e o
//   `CONFIG_C11` passou dentro da suíte v1.14 (330/330, 25/10/2026); o
//   self-check do diagnóstico fecha OK com `_PLANILHA_TESTE_ORIGINAL_ID` no modo
//   temporário. O canal remoto via API foi descartado (GCP fora de escopo), mas o
//   ganho de robustez no load permanece.
//
// - [x] **C12 — Sem `LockService` na geração de ID.**
//   `_gerarProximoId`, `salvarUsuario` (novo) e `confirmarRecebimento` usam `maxId + 1`.
//   **Feito (23/10/2026):** `_executarComLock(fn, timeoutMs)` (wrapper de
//   `LockService.getScriptLock`) envolve `salvarUsuario`, `confirmarRecebimento`,
//   `salvarItemBR` e `salvarItemBDBRList`; `_gerarProximoId` é chamado dentro do
//   lock, então leitura do máximo e `append` ficam atômicos. Se o lock não for
//   obtido, a função devolve `{sucesso:false}` com mensagem de espera. Regressão
//   `CONCORRENCIA_C12` (6 asserções no runtime). **Validado pela suíte v1.14 (330/330, 25/10/2026).**
//
// - [x] **C13 — Sessões `ATIVA` órfãs nunca são expurgadas.**
//   `limparSessoesMortas` ignorava `ATIVA` incondicionalmente.
//   **Feito (23/10/2026):** a faxina chama `avaliarSessaoLinha`; sessão `ATIVA`
//   vencida é marcada como `EXPIRADA` por `_marcarSessaoExpirada` (e removida nas
//   execuções seguintes, após a retenção). Regressão `SESSOES_C13`
//   (4 asserções). **Validado pela suíte v1.14 (330/330, 25/10/2026).**
//
// - [x] **C14 — Versões divergentes (FECHADO).**
//   **Unificado em 23/10/2026 (Lote A):** `diagnosticos` v4.10, `testeSistema`
//   v1.9, `config` V.1.11.0, `mdlicitados` v3.0, `uteis` v1.11, `mdusuarios` v2.7
//   e rodapés dos HTMLs (index v1.6, menu v2.6, licitados v2.7, usuarios v3.5,
//   fornecedores v1.3) iguais à tabela §4 do `Agents.js` (v5.19).
//   **Estado em 27/10/2026:** a tabela §4 do `Agents.js` v5.25 está alinhada ao
//   workspace — `config` V.1.13.0, `diagnosticos` v4.15, `mdlicitados` v3.1,
//   `testeSistema` v1.17, `testesRunner` v1.2, `telaTestes` v1.1,
//   `menuPrincipal` v2.7 e `sigasMemory` v7. Regra: a tabela é **regenerada no
//   mesmo ciclo** de qualquer bump.
//
// - [x] **C15 — Fallback de DOM divergente.**
//   `moduloLicitados.html:5006-5026` recriava `modalAddItem` com `addItem`, mas o
//   contrato usa `addItemNo` e vários campos.
//   **Feito (23/10/2026):** o `init()` do fallback agora verifica
//   `recWorkspace` + `modalAddItem` reais; se existirem, chama `bindSafety()` e
//   retorna — o fallback antigo **não roda** no DOM real. Regressão
//   `FALLBACK_DOM_C15` (1 asserção). **Validado pela suíte v1.14 (330/330, 25/10/2026).**
//
// - [~] **C16 — `innerHTML` com dados do servidor + token em `localStorage`.**
//   `exibirMsg` injetava `r.mensagem`/`e.message`; `escJs` não escapava `"` e é
//   usado dentro de `onclick="..."` (XSS armazenado via nome de usuário).
//   **Feito (23/10/2026, parte segura):** `exibirMsg` dos 4 HTMLs monta ícone +
//   `<span>` com `textContent` (sem concatenar `txt` em `innerHTML`); `escJs`
//   neutraliza `"` como `\x22` e quebras de linha. Regressão `XSS_C16`
//   (6 asserções). **Decisão do proprietário:** o token **permanece** em
//   `localStorage` (não migrar para `sessionStorage`). **Validado pela suíte
//   v1.14 (330/330, 25/10/2026).**
//
// - [x] **C17 — `obterDadosUsuario(email)` sem autenticação.**
//   Permitia enumerar e-mails de qualquer conta. **Removido em 20/10/2026**
//   (não tinha chamador). `obterDadosUsuarioFromToken(token)` é o caminho oficial.
//   A função `buscarUsuario` agora exige sessão e **não devolve o hash** (regra R5).
//
// - [~] **C18 — Proxy de foto sem autenticação de aplicação (descontinuado).**
//   `config.js` (`?page=foto&id=...`) só validava a pasta no Drive.
//   **Feito (23/10/2026, decisão D5 "CONCORDO"):** a rota foi **removida** do
//   `doGet` e `_fotoBlobVazio` excluído; `_fotoUrlServivel` devolve o ID puro do
//   Drive; a UI já usava Data URL (`obterMinhaFotoDataUrl`,
//   `obterFotosDataUrls`, `obterFotoDataUrlPorId`) e `testeAvatarCompleto`
//   valida o padrão ID. Guardas: `infra_rotas` **proíbe** `page === 'foto'` e a
//   suíte v1.7 assere a ausência da rota.
//   **Fechado:** a rota está ausente do `doGet` publicado; `infra_rotas` e a
//   suíte v1.14 (330/330) confirmam a proibição em cada execução. **Residual de
//   conferência visual:** exibição de avatares no Web App não tem registro
//   separado — a UI já usa Data URL como padrão.
//
// - [~] **C19 — `testeSistema.js` grava em produção.**
//   Cria fornecedor/item/lista reais e registra logs.
//   **Parcialmente tratado (20/10/2026):** `_obterTokenTesteParaCrud` agora
//   **registra** a sessão temporária em SESSOES (antes devolvia um token não
//   registrado, que o guard C02/C04 rejeitaria) e faz teardown.
//   **Avanço (23/10/2026, C48):** `testarSistemaCompleto`, `validarCRUDFornecedor`,
//   `validarCRUDItensBR` e `validarCRUDBDBRList` rodam contra uma **cópia
//   temporária** da planilha (`_executarComPlanilhaTemporaria`), que é descartada
//   no `finally`.
//   **Residual:** `testarCicloFornecedor`, `testarCicloItensBR` e
//   `testarCicloBDBRList` chamados **diretamente** no editor ainda gravam na
//   produção; não usar esses entry points crus.
//
// - [x] **C20 — Sem proteção contra força bruta (P0).**
//   `processarLogin`, `processarLoginForcado` e `alterarSenhaUsuario` comparavam
//   a senha sem limitar tentativas.
//   **Feito (21/10/2026):** contador por e-mail no `CacheService` com chave
//   hasheada (`LOGIN_MAX_TENTATIVAS=5`, janela de 15 min, bloqueio de 5 min,
//   TTL de 20 min); `LockService` no incremento; bloqueio antes de abrir a
//   planilha; limpeza no sucesso; bloqueio vencido recomeça a contagem; tentativas
//   bloqueadas não geram log por chamada (anti-flood). Regressão em
//   `testeSistema` v1.6: módulo `LOGIN_FORCA_BRUTA_C20` (16 asserções).
//   **Validado em 21/10/2026:** `validarTudoRapido` 141/141 (LOGIN_C20 16/16);
//   `validarLoginC20` 16/16; login real no menu confirmado. Versão 454 em
//   @445/@446.
//   **Residual:** o bloqueio é por e-mail; como o Apps Script não expõe IP de
//   forma confiável, um atacante que conheça o e-mail pode causar DoS temporário
//   de 5 min. Sem limite global para não permitir bloquear todos os logins.
//
// - [~] **C21 — `doGet` entregava HTML interno sem checar sessão.**
//   `config.js` servia `menu`, `usuarios`, `licitados`, `fornecedores` a qualquer um.
//   **Decisão do proprietário (23/10/2026): opção mais segura** — gate de sessão
//   no servidor.
//   **Feito (23/10/2026):** `PAGINAS_PROTEGIDAS` + gate `_tokenRotaValido(t)` no
//   `doGet` (validação **somente leitura** de SESSOES — sem ping de atividade,
//   fail-closed: vazio/inexistente/expirado → `_paginaLoginPadrao()`); token
//   passado por `?t=` em todas as navegações via helper `_urlPagina` (index,
//   menuPrincipal, licitados, usuarios, fornecedores) e **limpo do iframe ao
//   carregar** (`history.replaceState`). Guardas (R10/R15): `infra_rotas` exige
//   `_tokenRotaValido` no `doGet`; teste C21 no `testeSistema` v1.7
//   (`_tokenRotaValido('')=false`, inexistente=false, token real=true, `doGet`
//   sem `t` recusado).
//   **Pendente (atualizado em 27/10/2026):** houve deploy depois do ciclo da
//   Fase 2 (o `@481` **não consta mais** na lista; o mais recente é `@487`, sem
//   descrição) e a rota `testes` (protegida) foi usada no editor, o que exercita o
//   gate com token real. A suíte v1.14 (330/330) assere o fail-closed. Falta
//   apenas a conferência funcional de login/menu/fotos no navegador após o
//   **próximo** deploy (o `doGet` ganhou as rotas `testes`/`testesNavegador`).
//   **Residual
//   aceito:** a URL da aba principal mantém `?t=` enquanto estiver aberta (o
//   iframe limpa a própria URL; a sessão expõe o token até 20 min de inatividade
//   / 24 h de validade máxima).
//
// - [~] **AT — Ambiente de Testes na tela (`?page=testes`, ADMIN) — Fase 1 + Fase 2.**
//   **Fase 1 (25/10/2026):** catálogo de casos + execução pela suíte do editor
//   (`testarSistemaCompleto`), cobertura real e mapa de erros; diagnóstico
//   registrado no editor (20 ok / 5 avisos / 0 falha) e suíte **v1.14 330/330**.
//   **Fase 2 (25/10/2026, commit `ffca2c0`; reaplicada de forma controlada em
//   27/10/2026):** tela `telaTestes.html` + `testesRunner.js` (runner **fatiado**:
//   1 caso por chamada, cópia isolada da planilha por execução, histórico em
//   `TESTES`/`TESTES_DETALHES`, "forçar limpeza" para runs órfãos) +
//   `testesNavegador.html` (testes de front-end).
//   **Regressão que a Fase 2 causou (corrigida em 27/10/2026):** o commit
//   `ffca2c0` trocou o `testeSistema.js` real por um **stub de 2 casos** (tudo
//   PASSOU, cobertura fake 100%) e `testarAmbiente` devolvia
//   `{versao:'TESTE-RAPIDO'}` sem `exigirLeitura` — o `leit_guard` acusava guard
//   ausente e a tela abria vazia. Correção: suíte restaurada de `4198ea1` + bump
//   para **v1.16**, `testarAmbiente` real (v1.1) e caso **RUN-01** (contrato das 7
//   funções, guards ADMIN no source, fail-closed real, ciclo completo com chave
//   `SIGAS_TESTES_ATIVO_TESTE`). Contratos 19/19/9 e diag v4.15.
//   **Execução real da v1.16 (27/10/2026, 170,57s):** 419 asserções · 408 OK ·
//   11 falhas, **todas em RUN-01** (65/76) — `testesIniciar` falhou antes de
//   gravar estado (cópia aninhada da cópia `SIGAS_TESTE_*` no fim da suíte).
//   **v1.17/v1.2 (27/10/2026):** RUN-01 corrigido — em modo temporário o run
//   reutiliza a cópia vigente (`copiaReutilizada:true`) e o descarte continua
//   sendo do wrapper; em produção a cópia isolada permanece obrigatória.
//   **2ª execução real da v1.17 (27/10/2026 08:24, 177,02s):** 421 asserções ·
//   410 OK · **11 falhas, de novo todas em RUN-01 (67/78)** — agora por **typo do
//   teste**: `testesIniciar` recebeu o módulo `PARSERS_E_FORMATURADORES` (com U),
//   que não existe no catálogo (`PARSERS_E_FORMATADORES`), e devolveu "Nenhum caso
//   do catálogo...". O runner estava certo; 30 de 31 casos verdes.
//   **v1.18 (27/10/2026):** o módulo do filtro vem do próprio catálogo
//   (`PARSER-01`) + asserção de que o alvo existe; mensagem de falha mostra o
//   módulo usado. **Execução real (27/10/2026 08:40–08:43, 166,27s): 422
//   asserções · 422 OK · 0 falhas — RUN-01 79/79. SUÍTE VERDE.**
//   **Pendente:** (1) ~~conferir a tela no
//   navegador~~ — **FEITO em 27/10/2026** (`@HEAD` já com a v1.18; o `TypeError`
//   era o `@487` velho); (2) ~~ligar `testesNavegador.html`~~ — **FEITO em
//   27/10/2026** (partial v1.1 + include ativo na `telaTestes` v1.2: 8 casos /
//   80 asserções); (3) criar o deployment novo — **versão 489 criada**, falta
//   apontar o `@487` para ela.
//   **Limite honesto:** Apps Script não simula cliques nem renderiza HTML — a
//   suíte cobre server-side (dados, guardas, cálculos, payloads, contratos).
//
// - [ ] **C39 — "Auton. Projetada" sem coluna de origem.**
//   O campo lia `emBreve5` (antiga coluna 57), removida na reestruturação. O modal e
//   o PDF ainda exibem "Auton. Projetada", agora vazio.
//   **Decisão do proprietário (D4, 23/10/2026):** o campo **permanece** no
//   modal/PDF; a implantação da coluna de origem será feita **posteriormente**.
//   **Ação (adiada):** criar a coluna nova (só no fim — R7) e apontar o campo.
//   **Status 27/11:** ADIADO POR DECISÃO D4 — campo permanece vazio no modal/PDF.
//
// ## P2 — Desempenho e escala
//
// - [ ] **C22 — `getDataRange()` em todas as leituras.**
//   Abas grandes são lidas inteiras, inclusive para 1 registro.
//   **Ação:** `getRange(2,1,lastRow-1,lastCol)` e projeção das colunas usadas.
//   **Status 27/11:** PARCIAL — padrão de faixa adotado nas leituras críticas (P1-1 A1–A4, `buscarLicitacaoPorId`, `obterProcessosDaAta`, `obterDetalhesLicacoes`); ainda há `getDataRange` em leituras secundárias.
//   **Estado em 12/11/2026 (ciclo P1-1):** o backlog continua **aberto**, mas o
//   caminho já existe **em produção** dentro do próprio projeto — `_mapaProcessosPorCodLic`
//   (`mdlicitados.js:1674`) lê BDPROCESSOS em **12/59 colunas** com
//   `getRange(2, 1, ultima - 1, largura)` e `largura = Math.max(COL_*) + 1`, e
//   `listarLicitacoes` já consome essa leitura. **Não criar `lerRangeAba`:**
//   replicar esse padrão é o suficiente (e é o que o A1/A2/A3/A4 farão, em **modo
//   conservador** — faixa a partir da coluna 1, largura por `Math.max(COL_*)` e
//   expressões `d[i][COL_*]` intactas).
//   **Medição do ciclo P1-1 (12/11/2026, harness Node/VM com o código real e
//   volumes REAIS do editor):**
//   `listarRegistrosLicitados` = 3 leituras / **286.443 células** (BDCAD-REC
//   42.574 + BDPROCESSOS **235.469** + BDLICITAÇÕES ~8.400), das quais só **3**
//   colunas do BDPROCESSOS e **2** da BDLICITAÇÕES são usadas. Tela Recebidos =
//   **329.017** células na abertura; tela Recebimento = **470.938**.
//   **Ganho projetado (A1..A4, conservador):** Recebidos **−68,7 %**,
//   Recebimento **−32,2 %**, filtro com data **−77,9 %**, **sem** alteração de
//   payload, guarda, assinatura ou contrato público. O **A1 sozinho** já entrega
//   **−77,9 %** em `listarRegistrosLicitados`.
//   ⚠️ **ATENÇÃO (decisão do proprietário, 12/11/2026):** estes números são
//   **PROJEÇÃO DE LEITURA** (células que deixam de ser transferidas), **NÃO são
//   ganho de tempo**. O tempo só existe depois de **medido em tempo real no
//   editor**. O caso `LEIT-01` ganhou na **v1.27** um **probe de tempo**
//   (`⏱️ P1-1 — TEMPO DE LEITURA ... | listarRegistrosLicitados: X ms |
//   filtrarRegistrosLicitados: Y ms | registros: N | payload: B bytes`) que
//   **não acrescenta asserções** (o total continua **666**) e existe para
//   servir de **linha de base antes do A1** e de comparação depois dele — mesmo
//   caso, mesmo token, mesma planilha. Sem a linha de base, o A1 não tem com o
//   que se comparar.
//   **Pendências:** (1) A0 aplicado, commitado, enviado ao `@HEAD` e **validado no
//   editor** (suíte v1.25: 666 asserções, 665 OK, 1 falha **do próprio caso de
//   teste**, já corrigido na v1.26; diagnóstico v4.24: 24 ok / 4 avisos / 0
//   falhas); (2) **reexecução da suíte v1.26 pendente**; (3) validação no `/dev`
//   pendente; (4) **A1 pendente** — depende da reexecução verde e da validação no
//   `/dev`; (5) A2–A4 depois, em sublotes pequenos; (6) **A5 (listarRecebimentos
//   em faixas) NÃO decidido** — exige medição
//   comparável de tempo no editor (caminho atual × caminho em faixas: tempo
//   total, tempo por faixa, células lidas, payload e comportamento com/sem
//   registros sem Nº OF) — agora ainda mais relevante, porque a aba tem **3.991
//   linhas** e `listarRecebimentos` lê **235.469 células** para devolver ~2.798
//   linhas úteis (1.193 são ignoradas por não terem Nº de OF); (7) paginação e
//   limite de LOGS ficam **fora** do ciclo.
//
// - [x] **C23 — `SpreadsheetApp.openById` repetido.**
//   **Ação:** cachear `Spreadsheet`/`Sheet` por execução.
//   **Concluído (P0-1):** `_ssSigas()` cacheia o handle por execução (chave = ID;
//   `_esquecerSsSigas()` após criar aba). 77 chamadas trocadas; em produção desde 17/11.
//
// - [ ] **C24 — Busca linear por ID.**
//   `buscar*PorId` e `excluir*` varrem a aba toda.
//   **Ação:** índice em memória por execução ou `TextFinder`.
//   **Status 27/11:** EM ABERTO — `buscar*PorId` ainda varre a aba; não é gargalo medido.
//
// - [x] **C25 — Escritas célula a célula e O(n·m) no recebimento.**
//   `confirmarRecebimento` faz `appendRow` + `setValue` por item e varre `BDPROCESSOS`
//   para cada item.
//   **Ação:** `setValues` em lote e índice por `codigoUnico`.
//   **Concluído (P1-2, 17/11):** escritas em lote com `setValues` e índice por
//   `codigoUnico` em `confirmarRecebimento` e nos reparos; em produção.
//
// - [x] **C26 — Ping de sessão grava a cada validação.**
//   `validarTokenSessao` lê `SESSOES` inteira e escreve `ULTIMA_ATIVIDADE` a cada chamada.
//   **Ação:** throttle de 1 min por token.
//   ⚠️ **Amplificado pelo C04 (20/10/2026):** agora **toda leitura** também passa
//   por `exigirLeitura` → `validarTokenSessao` → 1 escrita em SESSOES por leitura.
//   Com o watchdog (ping a cada ~20 s) somado às leituras de tela, a aba SESSOES
//   cresce mais rápido. Prioridade sobe.
//   **Concluído (P0-5, 11/11):** cache de validação POSITIVA por token (SHA-256),
//   TTL máximo 60 s, renovação de `ULTIMA_ATIVIDADE` no máximo a cada 5 s
//   (1 linha + 1 célula, sem reler a aba) e validação autoritativa forçada a cada
//   60 s. Caso `SESS-CACHE-01` (75 asserções). A aba ainda cresce pela renovação
//   periódica — isso é por design e coberto pelo trigger de faxina.
//
// - [ ] **C27 — Cache limitado a 100 KB e pouco usado.**
//   `_cacheSet` descarta acima de 100 KB; `listarRegistrosLicitados`
//   não usa `_mapLicitacoes`.
//   **Ação:** revisar TTL, tamanho e pontos de uso; invalidar em escrita.
//   **Status 27/11:** EM ABERTO — A5 (faixas em `listarRecebimentos`) foi rejeitado por medição; o limite de 100 KB do servidor permanece (o cache client tem TTL/invalidação).
//
// - [x] **C28 — `LOGS` sem expurgo.**
//   `listarLogs` devolve a aba inteira.
//   **Ação:** expurgo por idade + filtro/limite no servidor.
//   **Concluído (C28, 16/11):** `_janelaLogs_` lê só as últimas `LOG_LIMITE_LINHAS`
//   (2000) e `listarLogs`/`getLogOptions` filtram por `LOG_RETENCAO_DIAS`.
//   A aba **não é apagada** — auditoria preservada por decisão. Caso `LOGS-02`.
//
// - [ ] **C29 — Tabela sem paginação + CDNs sem SRI.**
//   `renderTabela` monta todo o HTML; libs vêm de CDN.
//   **Ação:** paginação/virtualização e SRI (ou bundle local).
//   **Status 27/11:** PARCIAL — paginação cliente concluída em todas as abas (Fases 2/4); SRI/`integrity=` ainda não implementado.
//
// - [x] **C30 — Dupla leitura no filtro por data.**
//   `filtrarRegistrosLicitados` chama `listarRegistrosLicitados` de novo.
//   **Ação:** filtrar a lista já carregada no cliente.
//   **Concluído (C30, 16/11):** `aplicarFiltros` usa `filtrarPorDataCliente` sobre
//   `allRegistros` e não chama `filtrarRegistrosLicitados`; a função pública foi
//   mantida como contrato. Caso `FILTRO-01` (11 asserções).
//
// - [x] **C40 — `infra_abas` valida só a quantidade de colunas.**
//   A reestruturação manteve 59 colunas, então o teste não detectava ordem/nomes.
//   **Feito (23/10/2026):** `_dgContratoAbas` ganhou `heads` (colunas críticas por
//   aba); `_dgNormCabecalho`/`_dgCabecalhoConfere` normalizam acentos e pontuação;
//   cabeçalho vazio **falha**; nome divergente na coluna crítica gera **warning**
//   (indício de deslocamento). Regressão `INFRA_ABAS_C40` (4 asserções).
//   **Ação no editor:** conferir os warnings de nome — se forem só diferenças
//   cosméticas, ajustar os `termos`; se indicarem deslocamento, corrigir a aba.
//   **Validado pela suíte v1.14 (330/330, 25/10/2026)**; conferir os warnings de
//   nome no diagnóstico antes de considerar a aba fechada.
//
// ## P3 — Governança e higiene
//
// - [ ] **C31 — `executeAs: USER_ACCESSING` + `access: ANYONE` + planilha compartilhada.**
//   Qualquer usuário edita a planilha direto, fora do SIGAS.
//   **Mitigação parcial (20/10/2026):** com C02/C03/C04, um visitante anônimo
//   não consegue mais ler nem escrever pelo Web App. **Ação restante:** revisar
//   o modelo de acesso e documentar.
//    **Status 27/11:** EM ABERTO POR DECISÃO — `ANYONE`/`USER_ACCESSING` mantidos; foi o que bloqueou o P2-1 (subiframe sem acesso ao Drive).
//
// - [ ] **C32 — Sem `SheetProtection`.**
//   **Ação:** proteger `LOGIN.SENHA`, `LOGS` e colunas calculadas.
//   **Status 27/11:** EM ABERTO — sem `SheetProtection`; os guards do Web App protegem o acesso, mas a planilha direta não.
//
// - [x] **C33 — Credencial e backups na pasta.**
//   `.clasprc.json` e `backup/` estão no `.gitignore` (20/10/2026); a
//   credencial continua local de propósito e nunca deve ser versionada.
//
// - [x] **C34 — Artefatos Node no projeto.**
//   `package.json`, `package-lock.json`, `node_modules/` e o CLI externo foram
//   removidos em 21/10/2026 (C05). Não há dependência Node no projeto; o clasp é
//   global. As exclusões do `.claspignore` permanecem como defesa.
//   **Recidiva observada em 27/10/2026:** `package.json` (dep. de um SDK de agente
//   externo, sem relação com o SIGAS), `package-lock.json` e `node_modules/`
//   reapareceram na pasta às 07:01 (origem não identificada — provavelmente outra
//   ferramenta local). **Não estavam no `.gitignore`.** Mitigação aplicada:
//   `package.json`/`package-lock.json` incluídos no `.gitignore` (o
//   `.claspignore` já os excluía do push). **Ação recomendada:** remover os três
//   artefatos da pasta se não houver uso legítimo — nenhum arquivo do SIGAS os
//   referencia.
//
// - [x] **C35 — Backups sem retenção.**
//   `backup/` está fora do Git, mas cresce sem expurgo; `testeSisitema.js` é
//   duplicado com erro de digitação.
//   **Ação:** política de retenção e remoção do duplicado.
//   **Concluído (27/11):** não existe mais `testeSisitema.js` (só `testeSistema.js`)
//   e a pasta `backup/` está vazia — não há acúmulo a expurgar. A retenção de 3
//   backups de reparo em abas `BKP_BDPROCESSOS_*` está implementada em
//   `_backupBdProcessos`.
//
// - [x] **C36 — Tabela de arquivos do `Agents.js` desatualizada.**
//   **Tratada em 23/10/2026 (Lote A):** §4 atualizada para as versões do ciclo
//   (`uteis` v1.11, `mdusuarios` v2.7, `mdlicitados` v3.0, `diagnosticos` v4.10,
//   `testeSistema` v1.10, `index` v1.6, `licitados` v2.7, `usuarios` v3.5,
//   `fornecedores` v1.3) e documento em v5.19.
//
// - [x] **C37 — Funções sem chamador.**
//   Em 21/10/2026 o `fn_orfas` listou 4: `obterEmailSessao`, `renovarSessao`,
//   `avaliarSessaoLinha` e `removerFotoUsuario`.
//   **Feito (23/10/2026):** `renovarSessao` e `removerFotoUsuario` foram
//   **removidas** do servidor; `obterEmailSessao` é usada por teste (mantida como
//   API); `avaliarSessaoLinha` era **falso positivo** (é chamada por
//   `validarTokenSessao`) e o scanner/diagnóstico foi ajustado. Contratos de
//   `config.js` (`FUNCOES_ESCRITA_COM_GUARD`) e `diagnosticos.js`
//   (`_dgContratoFuncoes`) atualizados. Regressão `FUNCOES_ORFAS_C37`
//   (3 asserções). **Validado pela suíte v1.14 (330/330, 25/10/2026).**
//
// - [ ] **C38 — PDFs dependem de CDN e do logo no DOM.**
//   Sem `jspdf`/`autotable`, o botão falha; o logo é rasterizado do SVG da sidebar.
//   **Ação:** avaliar bundle local e fallback de logo.
//   **Status 27/11:** EM ABERTO — PDFs seguem dependentes de CDN e do logo no DOM.
//
// - [ ] **C41 — Novas colunas sem uso no sistema.**
//   `DOC JUSTIFICATIVA` (41) e `PROXIMA COBRANÇA` (42) existem na aba, mas não têm
//   campo/UI. **Ação:** confirmar se são manuais ou se precisam de tela/relatório.
//   **Status 27/11:** EM ABERTO — colunas 41/42 seguem sem UI/relatório.
//
// - [x] **C48 — Ambiente de testes isolado (cópia temporária da planilha).**
//   Pedido do proprietário (23/10/2026): clonar a planilha no Drive e rodar a
//   suíte **destrutiva** contra a cópia (gravações, exclusões, recebimento,
//   reparos), para validar o sistema de ponta a ponta sem tocar a produção.
//   **Implementado em 23/10/2026:**
//   1. `SPREADSHEET_ID` passou de `const` para `var` (permite re-apontar em
//      runtime; o C11 continua resolvendo no load).
//   2. `_executarComPlanilhaTemporaria(fn)` faz
//      `DriveApp.getFileById(SPREADSHEET_ID).makeCopy('SIGAS_TESTE_<ts>')`,
//      guarda o ID original em `_PLANILHA_TESTE_ORIGINAL_ID`, liga
//      `_MODO_PLANILHA_TEMPORARIA` e re-aponta `SPREADSHEET_ID`.
//   3. `testarSistemaCompleto`, `validarCRUDFornecedor`, `validarCRUDItensBR` e
//      `validarCRUDBDBRList` são os entry points isolados; no `finally` o ID de
//      produção é restaurado e a cópia vai para a lixeira (`setTrashed(true)`).
//      Se a cópia não puder ser criada, o relatório falha com
//      `ISOLAMENTO_C48`.
//   4. `CONFIG_C11` compara com `_PLANILHA_TESTE_ORIGINAL_ID` no modo temporário.
//   **Limite honesto:** Apps Script não simula cliques nem renderiza HTML — a
//   cópia cobre tudo que é **server-side** (dados, guardas, cálculos, PDF payload,
//   contratos). UI/render continua exigindo navegador logado.
//   **Riscos/conferir no editor:** a cópia contém dados reais (fica privada e é
//   descartada ao fim); planilha grande perto do limite de 6 min; permissão de
//   Drive para copiar. Regressão `ISOLAMENTO_C48` (5 asserções).
//   **Validado:** `testarSistemaCompleto` passou **236/236** em 23/10/2026 e a
//   suíte **v1.14 330/330** em 25/10/2026 rodando em cópia; o `finally` restaurou
//   a produção. **Residual de conferência:** confirmar na lixeira do Drive que as
//   cópias `SIGAS_TESTE_*` foram descartadas (item 2 da retomada).
//
// - [ ] **C50 — Constantes órfãs de paginação no `config.js` (dívida técnica).**
//   **Registrado em 12/11/2026 pelo proprietário, durante o ciclo P1-1.**
//   `config.js` (linhas 607-611) carrega três constantes que **nenhuma função
//   usa**: `ITEMS_POR_PAGINA` (100), `MAX_ITENS_POR_PAGINA` (500) e
//   `PAGINA_ATUAL_PARAMETRO` ('pagina'). Elas são **resíduo da tentativa de P1-1
//   revertida** (o commit `1dce3fc` de 05/11/2026) e ficaram órfãs quando o
//   bloco morto de `listarRegistrosLicitados` foi removido no A0.
//   **Estado:** são constantes **inertes** — não são executadas, não afetam
//   runtime, payload ou contrato, e `node --check` passa. **Decisão do
//   proprietário (12/11/2026): NÃO remover neste ciclo.** Ficam registradas
//   aqui como **dívida técnica separada**, a ser quitada em ciclo próprio.
//   **Por que não são órfãs inofensivas para sempre:** o nome `ITEMS_POR_PAGINA`
//   sugere um contrato de paginação que **não existe** — nenhuma função lê
//   `pagina`, nenhuma tela pagina. Se alguém reutilizar esses nomes achando que
//   há paginação pronta, vai implementar um contrato pela metade.
//   **Quando quitar (ciclo próprio, com autorização):**
//   1. remover as 3 constantes **e** o bloco de comentário `=== P1-8: Paginação
//      no Servidor ===` do `config.js`;
//   2. **ou** implementá-las de verdade (o que é o **B/C** do ciclo P1-1 — e
//      então deixa de ser dívida);
//   3. conferir com `grep` que nenhum arquivo as referencia (hoje: só o próprio
//      `config.js` e o bloco morto, já removido);
//   4. `node --check` + `verificar-escopo-clasp.ps1` + suíte + diagnóstico.
//   ⚠️ **Não remover no A1–A4** (o escopo do ciclo P1-1 é a leitura por colunas;
//   mexer em `config.js` exigiria atualizar todos os consumidores no mesmo ciclo,
//   conforme a regra de colunas posicionais).
//    **Status 27/11:** EM ABERTO — decisão do proprietário de manter as 3 constantes inertes; dívida técnica registrada para ciclo próprio.
//
// - [x] **C51 — Robô Smoke P1-1 (automatização do checklist V1–V8).**
//   **Implementado em 12/11/2026** (decisão do proprietário: *"a partir do
//   próximo ciclo, V1–V8 devem ser executados por um robô automatizado… não
//   aceitar nova confirmação manual como critério único"*). **Ferramenta LOCAL**
//   em `smoke-p1-1/` — dirige o Chrome pelo DevTools Protocol com **ZERO
//   dependência npm**, produz relatório JSON + Markdown, prints de evidência,
//   console completo, PDFs baixados e **código de saída** (0 = tudo passou,
//   1 = alguma verificação falhou, 2 = erro de infraestrutura).
//   **Não** é versionado (o `.perfil` guarda a sessão do Google — é credencial —
//   e os relatórios carregam dados de operação) e **não** entra no push do
//   clasp (`verificar-escopo-clasp.ps1` continua em **19/19**). Ver a seção
//   "Robô Smoke P1-1" acima.
//   **Pendente (registro de 12/11 — SUPERADO em 17/11: smoke 9/9 em produção;
//   reexecutado em 03/12 com smoke 8/8):**
//   (1) ~~o proprietário rodar **uma vez** com `--headed` para
//   autenticar o perfil no Google~~ → **FEITO** (o login do Google agora é em
//   **2 tempos**: `--login-google` abre uma janela NORMAL, sem automação, e o
//   robô depois reabre o mesmo perfil com automação — o Google bloqueia login
//   de navegador automatizado); (2) a primeira execução **completa** do
//   checklist (V1–V8) pelo robô, com o relatório arquivado no checkpoint;
//   (3) o reuso para a comparação **antes/depois** do A1.
//
// **Estado do robô em 12/11/2026 (fim do dia):**
// - `--selftest` → **PASSOU, código 0** (encontra o app real e confirma o
//   bridge `google.script.run` = objeto com `withSuccessHandler`).
// - **login automatizado do SIGAS PROVADO** com credencial inválida: o app
//   respondeu `"Usuário não encontrado"` — logo o bridge, o preenchimento do
//   formulário e o envio **funcionam**.
// - **Falta só (12/11 — CONCLUÍDO em 17/11 e revalidado em 03/12):** rodar com
//   credencial **válida** (`SIGAS_EMAIL`/`SIGAS_SENHA` no ambiente, ou
//   `SIGAS_TOKEN` de sessão ativa) para a execução completa do V1–V8 e o relatório
//   arquivado. ✅ Smoke 9/9 em 17/11; **8/8 em produção em 03/12**
//   (`smoke-p1-1/relatorios/prod-v1-2026-12-03/`).
//
// ---
//
// ## Robô Smoke P1-1 — automação do checklist V1–V8 (criado em 12/11/2026)
//
// > **Por que:** o checklist **V1–V8** passou a ser critério de aceite do ciclo
// > P1-1. Feito à mão, ele não é repetível, não deixa evidência e não falha com
// > código de saída. **Decisão do proprietário (12/11/2026):** "a partir do
// > próximo ciclo, V1–V8 devem ser executados por um robô automatizado, com
// > relatório JSON/Markdown, evidências, console, downloads de PDF e código de
// > saída de falha. **Não aceitar nova confirmação manual como critério único.**"
//
// **Onde:** `smoke-p1-1/` (LOCAL, **não rastreado**, fora do escopo do clasp).
// Arquivos: `robo-smoke.mjs` (o robô) e `LEIA-ME.md` (como usar).
//
// **Como funciona:** dirige o **Chrome/Edge pelo DevTools Protocol** usando
// **apenas o `WebSocket` e o `fetch` globais do Node** — **ZERO dependência npm**
// (sem `package.json`, sem `node_modules`, sem Playwright). Por isso é compatível
// com o C05/C34: a pasta não traz artefato Node.
//
// **Perfil persistente e o BLOQUEIO DO GOOGLE (12/11/2026):** o `/dev` exige
// usuário Google autenticado — sem isso o Chrome desvia para
// `accounts.google.com`. **Mas o Google recusa login vindo de navegador
// automatizado**: *"Esse navegador ou app pode não ser seguro. Saiba more"* /
// *"Tente usar outro navegador"*. O sinal mais forte é a **porta de depuração**
// (`--remote-debugging-port`) e o **headless** — por isso **não adianta** tentar
// logar com `--headed` **no robô**: é exatamente o caso bloqueado (foi o que
// aconteceu na 1ª tentativa).
// **Solução em 2 tempos:** o login é feito numa **janela normal do Chrome, sem
// automação** (`--login-google`: o robô abre o Chrome **sem**
// `--remote-debugging-port`, o proprietário faz login e fecha a janela, e o
// perfil guarda a sessão); depois o robô reabre o **mesmo perfil** com a porta
// de depuração — a sessão já existe e nada precisa ser digitado. As execuções
// seguintes são automáticas e headless.
//
// **O que o robô faz:** V1 (Recebidos não vazio) · V2 (badge `X de Y`, Y > 0) ·
// V3 (4 selects populados) · V4 (6 cards com valor) · V5 (filtro com data
// **no servidor**) · V6 (filtros de texto) · V7 (console sem `Uncaught`/
// `TypeError`/`PROMISE_REJECT`) · V8 (PDF gerado e baixado).
//
// **Prova do V5 sem instrumentar o servidor:** a janela de datas **impossível**
// zera a tabela — e só o `filtrarRegistrosLicitados` (servidor) consegue isso,
// porque o `aplicarFiltrosCliente` do front **não trata** `#fDataIni`/`#fDataFim`.
//
// **Saída:** `smoke-p1-1/relatorios/<timestamp>/` com `relatorio.json`,
// `relatorio.md`, `evidencias/V*.png` e `pdfs/*.pdf`.
// **Códigos de saída:** `0` tudo passou · `1` alguma verificação falhou ·
// `2` erro de infraestrutura.
//
// **Reuso no A1:** o mesmo robô roda **antes** e **depois** do A1 (dois
// `relatorio.json` comparáveis) e complementa o probe de tempo da suíte
// (`LEIT-01`).
//
// **Segurança:** o robô é **somente leitura** (troca de aba, filtros, Limpar,
// PDF gerado no cliente). Ele **não** fica versionado porque `.perfil` guarda
// credencial e os relatórios carregam dados de operação. O `.gitignore` tem
// `smoke-p1-1/`; o `.claspignore` bloqueia subpastas ⇒ `verificar-escopo-clasp.ps1`
// continua em **18/18**.
//
// **Lições da construção (12/11/2026):**
// - `**/dev**` dentro de um comentário de bloco **encerra o comentário** (a
//   sequência `*/`): usar `` `/dev` `` em comentários;
// - o `node --check` **não** aceita `.mjs` como ESM — usar `.mjs` (sempre ESM,
//   independente do `package.json`) e validar com `node --check` do mesmo jeito
//   que os outros arquivos;
// - o `fetch` global do Node (undici) mantém sockets vivos: o processo **não
//   encerra sozinho** — chamar `process.exit(codigo)` explicitamente;
// - **placeholder de URL**: o `--url "<URL do /dev>"` copiado do documento é
//   inválido — o robô agora **rejeita antes de subir o navegador**, com a URL
//   do `@HEAD` e o comando completo na mensagem; e a URL do `@HEAD` é o
//   **padrão**, então basta **omitir** `--url`;
// - no Windows, o Chrome **re-lança processos**: matar o PID inicial **não**
//   leva os outros junto, e o PID inicial pode já ter morrido. A ordem que
//   funciona é (1) `Browser.close` pelo próprio CDP, (2) `taskkill /T /F` pelo
//   PID, (3) **sempre** um filtro por `--user-data-dir` (PowerShell +
//   `Win32_Process`), que nunca toca o Chrome do dono;
// - o `DevToolsActivePort` do perfil pode estar **obsoleto** de uma execução
//   anterior: apagá-lo antes de subir o navegador;
// - contexto CDP (`executionContextId`) **fica obsoleto** na navegação:
//   tratar `Runtime.executionContextDestroyed` e reavaliar;
// - `/dev` do container-bound: a rota é `<deployment>/dev?page=…`; normalizar a
//   base **removendo** o `/dev` final para não duplicar (`/dev/dev`);
// - **o Google bloqueia login em navegador automatizado** (porta de depuração /
//   headless): a saída é o login em **2 tempos** — janela normal sem automação
//   (o perfil guarda a sessão) e depois o mesmo perfil com automação. Tentar
//   logar pelo robô com `--headed` **não** resolve;
// - **ONDE O APP REAL MORA** (descoberta de 12/11/2026, e a razão da lição do
//   ciclo P0-4): o app do SIGAS fica a **TRÊS níveis** de iframe —
//   `main` (container `script.google.com/macros/s/<ID>/dev`) → `#sandboxFrame`
//   (`n-XXX-script.googleusercontent.com/userCodeAppPanel`) → `#userHtmlFrame`
//   (**o app**, mesma origem do wrapper). Cada nível é cross-origin ⇒ OOPIF ⇒
//   sessão CDP própria, e o `userHtmlFrame` **não** aparece na árvore de frames
//   da sessão principal. A solução que funciona: anexar a sessão do wrapper
//   (`Target.getTargets` + `Target.attachToTarget`) e alcançar o app por
//   **`contentDocument`** (é same-origin com o wrapper). Sem isso, o robô
//   enxerga um documento de 2 KB e conclui — errado — que o app não carregou;
// - **o BRIDGE só existe na sessão PRÓPRIA do app**: lá,
//   `google.script.run` é um **OBJETO** (com `withSuccessHandler` etc.), **não**
//   uma função. Pelo `contentDocument.defaultView` ou pelo `contentWindow` do
//   iframe, ele aparece como uma **STRING** — o proxy cross-origin não expõe o
//   bridge. E o `defaultView` do app não é o realm que roda o código do app.
//   Consequência prática: o robô deve **avaliar sempre na sessão do app**;
// - o container do Google entrega o HTML do app de forma **intermitente** (o
//   iframe fica com o shell de ~4 KB e o conteúdo não chega): o robô detecta
//   (iframe existe, app não) e **recarrega** a página (até 3 vezes);
// - **não confiar na ORDEM** de chegada dos contextos CDP: indexar
//   contexto → sessão e varrer **todos**, senão o alvo encontrado depende de
//   qual evento chegou primeiro;
//
// ---
//
// ## Histórico de execução
//
// | Data | Agente | O que foi feito | Próximo |
// |---|---|---|---|
// | 17/11/2026 | OpenCode / DeepSeek V4.1 Flash | **Fumaça §3.3 AUTOMATIZADA: PASSOU 12/12** (robô `--exec --fumaca`, login real `modoAuth: login`, **95,23 s**). Com credenciais só em variável de ambiente: **F1** menu (nome **Gestor**, papel **Administrador(a)**, 4 cards, sair visível, SIGAS V.1.13.0; avatar sem foto → fallback do P0-6), **F2** os 3 módulos abrem pelo token sem cair no login, **F3** watchdog (`iniciado` + `params servidor avisoSeg:20` + `validação inicial valida=true`), **F4** logout limpa localStorage/sessionStorage e o **token encerrado é recusado pelo gate** ao reabrir `?page=licitados`. Robô refaz o login ao final (perfil segue utilizável). Antes, **V1–V8 de produção 8/8** com login por credenciais (36,31 s). | Conferência visual dos prints; backlog de dados |
// | 17/11/2026 | OpenCode / DeepSeek V4.1 Flash | **Smoke AUTOMATIZADO da produção: PASSOU 8/8** (robô v1.3 `--exec` contra o `/exec` da versão em produção, **26,04 s**, `ambiente: producao (/exec)`, auth por token). Evidências: tabela **621 linhas**/13 colunas, badge **"621 de 3041"**, selects **264/1024/4/9**, 6 cards (**411 · 621 · 125 · 30 · 606 · R$ 11,89 mi**), **C30 provado no ar** (`filtrarPorDataCliente` + `_dataFiltroCliente`, janela impossível → **0 de 3041**, **zero** chamada de filtro ao servidor), filtro `3MED` → **5 de 3041**, console **16 eventos · 0 suspeitas**, PDF **9.307.335 bytes** `%PDF`. **Armadilhas registradas:** (1) o módulo **não lê `?t=`** — o app apaga o parâmetro e usa `localStorage.token_sessao`, então o robô precisa **plantar** o token (perfil limpo caía em `?page=login` com token válido); (2) `_tokenRotaValido` é **somente leitura** — sessão parada >20 min é recusada na rota mesmo que `validarToken` a renove; (3) `Runtime.evaluate` em iframe **destruído** fica pendurado — o robô agora descarta sessões destacadas, aplica prazo por sondagem, trata diálogos e tem o modo **`--dump`**. | Fumaça manual §3.3 (login/logout, menu/avatar, 3 módulos, watchdog, F5) |
// | 17/11/2026 | OpenCode / DeepSeek V4.1 Flash | **P1-1 / A2/A3/A4 PROMOVIDO — produção em `@566`** (depois **@567** só-docs, **@568** cache rejeitado e revertido, **@569** = volta ao conteúdo validado). Leitura por faixa de colunas (modo conservador, coluna 1): **A2** `obterAnosRecebimento` (BDPROCESSOS 59→21 col, probe 5.702→3.900 ms, −31,6%); **A3** `_mapLicitacoes` (BDLICITAÇÕES 21→5), `obterAtasLicitacoes` (21→8, 9.551→6.405 ms, −32,9%), `listarLicitacoes` (mesma leitura completa, 16.363→9.458 ms, −42,2%); **A4** `obterOpcoesLicitacoes` (LISTA_ITEMS 4, BDFORNECEDORES 3/11, BDLICITAÇÕES 2/21, 6.522→4.438 ms, −31,9%). Suíte **41/41 · 696/696**; probe A1 mantido. **A5 REJEITADO**: colunas 0–57 ⇒ faixa 58/59 (~1,7%, sem ganho); cache 5 min **nunca acerta** (payload 1.455.884 B > 100.000 B do `_cacheSet`) — código revertido; **@569** criado do `@HEAD`, **18/18 SHA-256** idêntico ao workspace, `update-deployment -V 569`, fumaça §3.3 **12/12** (`smoke-p1-1/relatorios/prod-569`); **@570** = @569 + docs finais sincronizados (clasp/git/memória), código idêntico. **P1-1 FECHADO**: A1/A2/A3/A4 no ar; paginação/LOGS fora do ciclo; `USER_DEPLOYING` no backlog. **Prints F1/F2/F4 conferidos pelo proprietário (17/11/2026) — §3.3 sem passos humanos.** | 4 avisos de dados (backlog); lote final P2 |
// | 16/11/2026 | OpenCode / DeepSeek V4.1 Flash | **P1-1 FECHADO (A1 + C30) — validado no editor, no `/dev` e pelo robô.** A1 (leitura por faixa a partir da coluna 1, largura `Math.max(COL_*)`, índices `d[i][COL_*]` intactos) e C30 (filtro de data no cliente, sem segunda leitura) com evidência real: suíte **v1.30 → 41 casos · 695/695 · 0 falhas · 233,14 s · cobertura 103/103** (`FILTRO-01` 11/11, `LEIT-02` 18/18, `LEIT-01` 20/20, `RUN-01` 79/79); probe do A1 `listarRegistrosLicitados` **5340 ms** (−39,2 %) e `filtrarRegistrosLicitados` **5036 ms** (−47,5 %), payload **1.199.704 bytes idêntico**; robô V1–V8 no `/dev` **8/8** com o V5 reescrito provando `c30NoFrame` e **zero** `filtrarRegistrosLicitados` (**1.756 ms** contra 9.468 ms do código antigo); robô `--suite` no **web app** (sem bypass do proprietário, cópia isolada descartada) **41 casos · 695/695 · 0 falhas · 414,34 s**. `@HEAD` conferido **18/18 SHA-256**; `verificar-escopo-clasp.ps1` OK. **Nenhum deploy: produção continua `@559`.** Commits desta rodada: `fe6be81`, `fef864b`, `033c9b0`, `89c8649`, `b50ad7d`. | **PONTO DE RETOMADA:** `NAV-10` no navegador → `diagnosticarSistema()` → `clasp version` (560) + `PUT` do deployment, **só com autorização explícita** (rollback = 559) |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **P0-5** — cache de validação de sessão em `uteis.js` v1.14 (chave por token, só validação positiva, vencimento absoluto e inatividade locais, TTL ≤ 60s com teto absoluto, invalidação no logout e no encerramento de sessões anteriores, `validarTokenSessao` como autoridade final e `_tokenRotaValido` sem bypass) + `config.js` v1.14 + diagnóstico v4.23 (`cache_sessao`) + suíte v1.23 (`SESS-CACHE-01`, 75 asserções). Commits `ad8a85d` e `afa6a3a`. | Validar no editor e no `/dev` |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **P0-6** — avatar adiado nas 4 telas (menu + 3 módulos): carga só depois do sinal `sigasTelaPronta` + `requestIdleCallback`; sem token, sem duplicidade, resposta de sessão antiga ignorada, fallback preservado e bloco idêntico nas 4 telas. `NAV-09` (módulo de navegador, avalia a fonte real), `AVATAR-01` na suíte v1.23 (66 asserções) e diagnóstico v4.23 (`avatar_p06`). Commits `c2f8f3b`, `5bca4ce` e `d1f1df9`. | Validar no navegador |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **PROMOÇÃO FINAL (11/11/2026, 12:05):** o proprietário **rotacionou as credenciais do `clasp`** (revogou o `refresh_token` antigo por causa de uma exposição no log de uma ferramenta) e refez o login. O `.clasprc.json` **do projeto** ficou com o token revogado (`invalid_grant`) — foi **sincronizado** com o global (sem apagar nada do dono) e o `clasp status` voltou a listar **18/18** arquivos. Como o push das docs tinha entrado **depois** da versão 558, foi criada e promovida a **versão 559** ("P0-5 + P0-6 fechados — docs do fechamento"): a produção agora serve **byte-a-byte o git HEAD** (SHA-256 de 18/18). **Rollback:** 557 (P0-4) ou 558 (mesmo código). | Fumaça pós-deploy na URL de produção |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **GANHO REAL DO P0-5 MEDIDO** (11/11/2026 13:07, editor, N=20 por caminho, `cronometrarCacheSessaoP05()` sem tocar em `uteis.js`): com cache (hit) **41,3 ms** vs sem cache (caminho antigo replicado) **432,6 ms** → **90,5% de redução** (391,3 ms por validação, 10,5× mais rápido; mediana dá 89,2%). Pior caso (cache miss, 1 a cada 60 s) **520 ms** (+20,2% vs antigo — overhead do CacheService). Saldo líquido ≈ **−695 ms por minuto de tela ativa** (≈ 42 s de servidor por hora de tela). Medido com a SESSOES em 51 linhas: o ganho % **cresce** com o volume (antigo é O(n), cache é O(1)). | Registro final do ciclo |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **PROMOÇÃO PARA A PRODUÇÃO (11/11/2026, autorizado pelo proprietário):** o deployment `AKfycbwgfTogb7m-…` foi promovido da **versão 557** para a **versão 558** ("P0-5 + P0-6 fechados (cache de sessao + avatar adiado)") — **mesma URL `/exec`**, mesma configuração `ANYONE`/`USER_ACCESSING`. Antes do PUT, o conteúdo do servidor foi conferido **SHA-256 a SHA-256** com os 18 arquivos do workspace validado (**0 divergentes de 18**). **Rollback:** reverter o `versionNumber` para **557**. | Pós-deploy (§3.3 do Agents.js): fumaça na URL de produção |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **P0-5 e P0-6 FECHADOS.** <!-- HISTÓRICO DATADO (11/11/2026, ANTES da promoção) --> *(registro de 11/11/2026, **antes** da promoção: à produção; a promoção ocorreu no mesmo dia — ver a linha "PROMOÇÃO PARA A PRODUÇÃO" acima.)* Bloco D confirmado: tela `?page=testes` → "Testes do Navegador" → **NAV-09 PASSOU 16/16** (no `/dev`, confirmado pelo proprietário). Blocos A, B e C também feitos no `/dev`. Com a suíte no editor (646/646, 0 falhas, 38 casos, 275,66s), o `validarCacheSessaoP05()` (75/75) e o `diagnosticarSistema()` v4.24 (24 ok / 4 avisos / 0 falhas), **os dois ciclos têm evidência real**. **A produção continua intocada** (v557 = P0-4): falta só a **autorização explícita** para promover (rollback = reverter o versionNumber para 557). | Decisão do proprietário sobre a promoção |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **`diagnosticarSistema()` v4.24 no editor (11/11/2026 11:28): 24 ok / 4 avisos / 0 falhas** (28 testes) — `cache_sessao` **ok**, `avatar_p06` **ok** e `html_patch` **ok** (o aviso de artefato de patch sumiu). Os 4 avisos são de dados conhecidos. **Causa da tela ainda travada no navegador:** o botão "Ambiente de Testes" abre `getScriptUrl()` = a URL em uso, e o teste estava sendo feito pela **produção** (implantação versionada = snapshot antigo, com o bug do `+`); a correção só está no `/dev`. Para evitar a reincidência, o `telaTestes.html` virou **v1.3** com a marca visível "(tela v1.3)" na barra de informações (aparece antes do boot). | Refazer o Bloco D pelo `/dev` |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **2ª execução real da suíte no editor (11/11/2026 11:14:57, catálogo v1.24): 646 asserções · 646 OK · 0 falhas · 38 casos · cobertura 103/103 · 275,66s** — inclui o `HTML-01` 20/20 (guarda de artefato de patch), `SESS-CACHE-01` 75/75, `AVATAR-01` 66/66, `RUN-01` 79/79. Tempo caiu de 336s para 275s. | Reexecutar `diagnosticarSistema()` na v4.24 + **Bloco D** (`NAV-09` no navegador) |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **Validação REAL NO EDITOR (resultado do proprietário):** `testarSistemaCompleto()` → **626 asserções · 626 OK · 0 falhas · 37 casos · cobertura 103/103 · 336,61s** (`SESS-CACHE-01` 75/75, `AVATAR-01` 66/66, `RUN-01` 79/79); `validarCacheSessaoP05()` → **75/75 · 0 falhas · 19,01s**; `diagnosticarSistema()` v4.23 → **23 ok / 4 avisos / 0 falhas**, com `cache_sessao` e `avatar_p06` **ok** (os 4 avisos são de dados: cabeçalhos BDPROCESSOS/BDBR, 3 refs duplicadas de fornecedor, 2 pontos de semântica CANCELADO e as 2 órfãs conhecidas). Teardowns confirmados no log. | Validação no navegador (`/dev`) + `NAV-09` + coluna MARCA |
// | 11/11/2026 | OpenCode / MiniMax M3.1 Flash | **Validação local do ciclo P0-5/P0-6:** `node --check` 10/10 JS e 19/20 blocos `<script>` (a 1ª falha é pré-existente, idêntica no HEAD); `git diff --check` limpo; **harness Node/VM** com o código real: `SESS-CACHE-01` 75/75, `AVATAR-01` 66/66, cobertura 103/103, diagnóstico `cache_sessao`/`avatar_p06` **ok**; comparativo HEAD × workspace **0 regressões** (469→542 asserções). `clasp push --force` **18 arquivos** (11/11/2026 09:53:54) só para o `@HEAD`. **Produção intocada.** | Editor + `/dev` + coluna MARCA |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | v1 criada; `.claspignore` + `skipSubdirectories`; regra §1.3 no `Agents.js`; espelho `sigasMemory.js` | C01 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C01 corrigido (`COL_LIC_CONSUMIDOR + 1`); falta validar no Apps Script | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | BDPROCESSOS realinhada (41/42, bloco +2, Em Breve 4/5 removidas); BDLICITAÇÕES conferida (20); payload ajustado | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C01 validado no Apps Script (infra_abas OK; push 15 arquivos; versão 444); diagnosticada falha proc_agreg em 12 linhas (C42) | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | Decisão: erros de dados (C42/avisos) deferidos para atualização manual; testes mantidos; foco em lógica/front-end | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C02 implementado: exigirSessao + FUNCOES_ESCRITA_COM_GUARD; 14 escritas protegidas; testeSistema v1.1 e diagnosticos v4.4 (sess_guard) | Validar C02 no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | Memória v3: tabela de **regras de não-regressão** (R1–R12) com guard automático para cada item corrigido | — |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | C04 implementado: 18 leituras com `exigirLeitura` (fail-closed); 21 chamadas de leitura nos HTMLs passaram a enviar `tokenAtual`; `buscarUsuario` sem hash; `obterDadosUsuario` removida (C17) | Validar C04 no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | C03 implementado: `exigirAdminManutencao` (token ADMIN ou editor/proprietário) + caminho de trigger; 8 manutenções protegidas | Validar C03 no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | Diagnóstico v4.5 (19→23 testes: `leit_guard`, `manut_guard`, `html_guard`); `testeSistema` v1.2 (GUARD_LEITURA_MANUTENCAO) | Validar no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | C05: credencial do script externo removida do código (nunca esteve no histórico Git); C06 reforçado com `verificar-escopo-clasp.ps1` (15 arquivos confirmados) | C06; C42 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C44: diagnosticada recursão no login (`obterDadosUsuarioFromToken` → `buscarUsuario` → `exigirSessao`); corrigida com `_buscarUsuarioPorEmail`; `auth_ciclo`; skip seguro da manutenção no editor; versão 448 em @445/@446 | Confirmar menu Web App; C42/C05/P0 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | Validação: `validarTudoRapido` 114/114; `validarC02C04v2` 21/21; `validarConsultas` 18/18; CRUDs 5/5, 4/4, 3/3; C02/C03 marcados; C04 aguarda menu | Confirmar menu; retomar C42 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | Menu do Web App confirmado; C04 fechado; **R14** adicionada: todo bug corrigido ganha teste de regressão em `testeSistema.js` no mesmo ciclo | C42/C05/P0 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C45 (P0): `_registrarSessao` e `_configurarEmailProprietario` privados; `_podeRodarTestes`; `_primeiroTokenAtivo` valida expiração; guards em `_obterTokenTesteParaCrud` e nos helpers de foto; `testeSistema` v1.4 | Validar no editor |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C45 validado: `validarTudoRapido` 117/117 (AUTORIZACAO_C02 45/45; GUARDS 27/27 com 10 skips de runtime); `validarCRUDFornecedor` 5/5; pontos de entrada permanentes no `testeSistema`; C45 fechado; versão 452 em @445/@446 | C46 (diagnósticos públicos); C42/1109; C05 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C46 validado: `validarTudoRapido` 125/125 (DIAGNOSTICOS_C46 8/8); `validarDiagnosticosC46` 3/3; `diag_guard` 1/1; diagnósticos com `exigirLeitura`; C46 fechado; versão 453 em @445/@446; decisão de manter `USER_ACCESSING` + compartilhamento | C42/1109; C05 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C20 validado: `validarTudoRapido` 141/141 (LOGIN_C20 16/16); `validarLoginC20` 16/16; login real no menu; contador por e-mail + bloqueio de 5 min em login, login forçado e troca de senha; C20 fechado; versão 454 em @445/@446 | C42/1109; C05; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C05: CLI externo, `package*.json`, `node_modules` e cópia em backup removidos; nenhuma credencial no workspace/Git; referências ao serviço eliminadas | Validar C42; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C05 encerrado (projeto sem serviço externo de LLM); diagnóstico v4.7: `leit_guard` skipa o runtime fail-closed no editor e deixa de acusar falha falsa; `testeSistema` alinhado à v4.7 | Validar no editor; C42 (simular antes de aplicar); C18/C07 |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | C05: proprietário confirmou a revogação da chave antiga no OpenRouter; nenhuma chave nova criada; projeto sem dependência de LLM externo | Validar C47/C21/C18 no editor; C42 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | `leit_guard` v4.7 validado no editor (12:17, ✅ 18 leituras); C42 simulado (12:23 e 12:40, nada gravado): 12 linhas, 6 seguras (205/1109/1256/2092/3039/3073) e 6 CANCELADO com saldo 0 bloqueadas; reparo v2.8 aceita lista de Código Único; wrappers `reparoC42Simular`/`reparoC42Aplicar` para o editor | Aplicar só as 6 seguras; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C42 aplicado nas 6 seguras (12:46): diagnóstico 12 → 6 ❌; 3039 virou EXCEDENTE (Entregues 519→518, OF 0348/2026 em A∖B); wrappers temporários removidos; nenhuma outra gravação | Módulo de cancelamento (6 restantes); decidir card de EXCEDENTE; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | Semântica de CANCELADO confirmada (entrega parcial + cancelamento → pendência 0); criada `cancelarSaldoPendenteBdProcessos` para gravar `SALDO CANCELADO = QTD − recebida` nas 6 linhas restantes, com simulação e wrappers temporários; nada gravado ainda | Rodar `reparoC42CanceladosSimular` e, conferido, `Aplicar`; depois `diagnosticarSistema` |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | Decisões do proprietário D1-D5: card **Saldo Cancelado** próprio; padronização ampliada (7 linhas extras); status **pegajoso**; "Auton. Projetada" permanece (C39 adiado); **proxy de foto descontinuado**; EXCEDENTE conta em Entregues | Implementar tudo no mesmo ciclo |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **C47**: `_pendStatusSaldo` v2.9 (ramo SALDO CANCELADO) + `_statusTravado` nos 3 recalculos/`proc_agreg`; `proc_regras` com 3 checagens; reparo C42 reescrito com descoberta automática `_c42CodigosCandidatos`; cards/filtro/badge/PDF/`_dtCards` com Saldo Cancelado e EXCEDENTE em Entregues | Validar no editor (reparo + `validarTudoRapido`) |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **C21**: gate `_tokenRotaValido` no `doGet` (`PAGINAS_PROTEGIDAS`, fail-closed) + `_paginaLoginPadrao`; `_urlPagina` nas navegações dos 5 HTMLs + strip `?t=` no iframe; **C18**: rota `?page=foto` e `_fotoBlobVazio` removidos, `_fotoUrlServivel` devolve ID, `infra_rotas` exige o gate e proíbe a foto | Validar + **novo deploy do Web App** |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | Suíte `testeSistema` v1.7 (Cenário 4/7/8 de status, módulo C21, sem rota de foto, diag v4.8); diagnóstico v4.8; config V.1.10.0 (contratos + `PAGINAS_PROTEGIDAS`); memória e `Agents.js` (v5.14, §2.2/§4, R15) atualizados; espelho regenerado | Rodar reparo C42, `validarTudoRapido`, deploy |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **Sessão pausada a pedido do proprietário** — tudo implementado, sem push e sem deploy; testes pendentes | Na volta: retomar pela sequência de validação (reparo C42 → diagnóstico → `validarTudoRapido` → remover wrappers → deploy) |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **Git/GitHub alinhado:** repo `Gestor79/Projeto-SIGAS` (privado) descoberto com 17 commits; `gh` CLI instalado/logado; ciclo commitado e pushado (`b67a5af..94f8bdc`, 13 arquivos); memória com seção "GitHub" | Manter: commit+push a cada ciclo; `clasp push` só após validação |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | Retomada: Git local estava 2 commits atrás (`pull --ff-only` → `ac33a82`); remoto do Apps Script conferido byte a byte e estava em `b67a5af` (ciclo C47/C21/C18 não publicado); card **Saldo Cancelado** ganhou identidade visual própria (`.stat-card.saldo-cancel`, teal `#0e7490`, badge na mesma família); espelho regenerado; **`clasp push` feito e conferido (15/15 arquivos idênticos ao remoto)** | Validar no editor: `reparoC42CanceladosSimular` → Aplicar → `diagnosticarSistema` → `validarTudoRapido`; remover wrappers; **novo deploy do Web App** |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | **C11**: `_resolverSpreadsheetId()` (property/ativa/container validado) para não quebrar no load fora do editor; `cancelarSaldoPendenteBdProcessos`/wrappers devolvem o detalhe no retorno; diag v4.9 (contrato + self-check) e suíte v1.8 (`CONFIG_C11`). Canal remoto testado e **descartado** (GCP fora de escopo por decisão do proprietário); validação segue manual no editor | Rodar `reparoC42CanceladosSimular` → Aplicar → `diagnosticarSistema` → `validarTudoRapido` (145) |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | Registrado o pedido **C48** (ambiente de testes isolado: cópia temporária da planilha + suíte destrutiva contra a cópia, com `try/finally` restaurando o ID de produção e descartando a cópia); ressalva registrada de que UI/cliques não são testáveis server-side | Implementar C48 em ciclo próprio |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Lote A implementado:** C07 (`_parseDataFiltroLocal`), C08 (status SUCESSO), C10 (UUID), C12 (`_executarComLock` em 4 escritas), C13 (faxina marca ATIVA vencida), C15 (fallback desligado no DOM real), C16-XSS (`textContent` + `escJs` com `\x22`), C37 (`renovarSessao`/`removerFotoUsuario` removidas; `fn_orfas` ajustado), C40 (`heads` + normalização de cabeçalho), C36/C14 (versões §4); **C09** (sal por usuário + migração no login) e **C48** (suíte destrutiva em cópia `SIGAS_TESTE_*` com `makeCopy`/`setTrashed`). Regressões somam 44 asserções novas; `testarSistemaCompleto` esperado **236/236** (`validarTudoRapido` 197). `node --check` OK e `verificar-escopo-clasp.ps1` OK (15 arquivos). | `clasp push`; validar no editor (189/189, C48, login C09, deploy C21) |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Suíte validada no editor: `testarSistemaCompleto()` 236/236 em 90s** (cópia `SIGAS_TESTE_*` isolando CRUD; teardowns OK). Dois bugs **de teste** corrigidos: (1) `FUNCOES_ORFAS_C37` tratava o retorno estruturado de `_dtFnOrfas()` como string e abortava a suíte com `out.indexOf is not a function`; (2) `AUTORIZACAO_SERVIDOR` não seguia a delegação `_executarComLock` → `_...SemLock` e dava falso negativo em `salvarUsuario`, `confirmarRecebimento`, `salvarItemBR` e `salvarItemBDBRList`. `testeSistema` v1.10; runner temporário `?page=runner` removido do `config.js` (nunca commitado); **validadores no editor: `validarTudoRapido` 197/197 (PARSERS 29, SALDO_CANCELADO 21, AUTORIZACAO_C02 44, GUARDS 28, DIAGNOSTICOS_C46 8, LOGIN_C20 16, CONFIG_C11 4), `validarConsultas` 27/27, `validarDiagnosticosC46` 3/3 e `validarLoginC20` 16/16**. | Conferir lixeira (`SIGAS_TESTE_*`); login legado (C09); C42 simular → aplicar → **novo deploy** |
// | 25/10/2026 | OpenCode / Beam Free | **Fase 1 do Ambiente de Testes:** catálogo de casos, cobertura real (XFAIL/XPASSO/IGNORADO), mapa de erros e histórico; diagnóstico v4.12/v4.13 (2 falsos positivos: `usr_integ` com hash C09 e `fn_orfas` seguindo `_...SemLock`) → **20 ok / 5 avisos / 0 falha**. **C49:** o proprietário apontou que a régua do C47 estava errada — CANCELADO/SALDO CANCELADO passam a ser decididos pelo **STATUS EMPENHO** (col. 18), com 4 exemplos canônicos; `proc_agreg` **505 → 0 ❌** com os reparos aplicados; wrappers do C42 removidos. Suíte **v1.14 verde: 330/330**. | Fase 2 (tela `?page=testes`) |
// | 25/10/2026 | OpenCode / Beam Free | **Fase 2 publicada** (`ffca2c0`): `telaTestes.html`, `testesRunner.js` (runner fatiado), `testesNavegador.html`; push de **18 arquivos** e **deploy `@481`**. **Problemas:** o botão Executar (Rápido/Completo) retornava `TypeError: reading length` (não resolvido no ciclo) e o commit **substituiu o `testeSistema.js` real por um stub de 2 casos** (tudo PASSOU, cobertura fake 100%, `testarAmbiente` sem `exigirLeitura`) — o `diag leit_guard` passou a acusar guard ausente e a tela abria vazia. | Restaurar a suíte real e reaplicar a Fase 2 de forma controlada |
// | 26–27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Restauração da suíte + Fase 2 controlada (R14).** Suíte recuperada de `4198ea1` (v1.15: 30 casos, catálogo, mapa de erros, cobertura 100%) e evoluída para **v1.16**: cabeçalho/changelog, `TESTES_VERSAO='v1.16'`, trava de cobertura **82**, `E_TESTES_RUNNER` no mapa (19 códigos) e caso **RUN-01** (`testarRunnerFatiadoF2`) cobrindo contrato das 7 funções, guards ADMIN no source, fail-closed real dos 6 pontos de escrita, boot e ciclo iniciar→status→fatia→finalizar→limpeza. `testesRunner.js` **v1.1** com `testarAmbiente` real (guard, versão, usuário, planilha, abas, estado ativo, catálogo/cobertura, mapa, histórico e detalhes por `runId`, `fontesFrontend`) e logs de debug removidos. `diagnosticos.js` **v4.15** (grupo `testes`, `ui_contratos` da telaTestes com 21 IDs, `infra_rotas` com `testesNavegador`). `telaTestes.html` **v1.1** (boot, CSS `.hidden`, cobertura, painéis, token no botão manual), `menuPrincipal` **v2.7**, `mdlicitados` **v3.1** (cabeçalho C49 no lugar da v2.9 revogada), `config` **V.1.13.0**, `Agents.js` **v5.25** e esta memória **v6**. Contratos conferidos 19 escritas/19 leituras/9 manutenções e 82 funções públicas; harness local 31 casos, 82/82, 19 códigos. `node --check` OK nos 6 JS e no JS extraído da tela. | **Rodar a suíte v1.16 no editor** (última verde: v1.14 330/330) → conferir `?page=testes` no navegador → `verificar-escopo-clasp.ps1` (18) → `clasp push` → novo deploy |
// | 27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Ciclo fechado no Git e no clasp:** commit `77c57e9` (13 arquivos) enviado ao `origin/main`; `verificar-escopo-clasp.ps1` 18/18 e **`clasp push` 18/18 às 07:19**. **Nenhum deployment novo** (produção segue no mais recente; o `@481` não consta mais na lista de 21). Também corrigidos o gerador do espelho (UTF-8 sem BOM + LF) e o `.gitignore` (artefatos Node). | Rodar `testarSistemaCompleto()` no editor → `?page=testes` no navegador → criar o deployment novo |
// | 27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **1ª execução real da v1.16 (editor, 170,57s): 419 asserções · 408 OK · 11 falhas — todas em `RUN-01` (65/76).** O caso ficou isolado: `testesStatus`/`testesForcarLimpeza` passaram (chave + guard ADMIN OK) e `testesIniciar` devolveu `sucesso:false` **antes** de gravar estado, apontando para a **cópia aninhada** (`makeCopy` de uma cópia `SIGAS_TESTE_*` no fim da suíte, depois de muitos acessos ao Drive). Correção: **`testesRunner` v1.2** — em `_MODO_PLANILHA_TEMPORARIA` o run **reutiliza** a cópia vigente (`copiaReutilizada:true`), e `testesFinalizar`/`testesForcarLimpeza` não trasham cópia reutilizada (é do wrapper da suíte); em produção a cópia isolada por `makeCopy` continua (C48). **`testeSistema` v1.17**: RUN-01 cobre os dois caminhos, imprime `ini.mensagem`/`fatia`/`fim.aviso` nas falhas e prova que a cópia da suíte sobrevive ao run. Esperado na próxima execução: **421 asserções, 0 falhas** (RUN-01 78/78). | Rodar `testarSistemaCompleto()` (ou `{modulo:'AMBIENTE_TESTES_F2_RUNNER'}`) → commit/push → `clasp push` (18) → `?page=testes` → deployment novo |
// | 27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Retomada após queda de energia (nenhum trabalho perdido).** Estado verificado: working tree limpo, `HEAD` = `4f01128` já no `origin/main`, `clasp push` **já estava feito** — clone do `@HEAD` em pasta temporária e comparação SHA-256 dos **18 arquivos: todos idênticos** ao workspace (a v1.17/v1.2 está no editor). Revalidação local: `node --check` OK em 10 JS, `verificar-escopo-clasp.ps1` 18/18, harness 31 casos / 82/82 / 19 códigos / 0 falhas (IDs únicos, todo caso com código no mapa). Nada foi alterado em código. | **Só falta o editor:** rodar `testarSistemaCompleto()` (esperado 421/421, RUN-01 78/78) → `?page=testes` → deployment novo |
// | 27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **2ª execução real (v1.17, editor, 177,02s): 421 asserções · 410 OK · 11 falhas — todas em `RUN-01` (67/78).** 30 de 31 casos verdes (`AMB-01` 18/18, `ISO-01` 5/5). O log isolou a causa: `testesIniciar` respondeu "Nenhum caso do catálogo para o modo rapido e módulo `PARSERS_E_FORMATURADORES`" — o **teste** digitou o módulo com **U**, mas o catálogo declara `PARSERS_E_FORMATADORES` (o runner estava certo; nenhuma cópia foi tentada, então a correção da cópia aninhada da v1.17 funcionou). **Correção v1.18:** o módulo do filtro vem do próprio catálogo (caso `PARSER-01`), com asserção de que o alvo existe, e a mensagem de falha mostra o módulo usado; harness segue 31 casos / 82/82 / 19 códigos. | Rodar `testarSistemaCompleto()` na v1.18 (esperado **422/422, RUN-01 79/79**) → `clasp push` (18) → `?page=testes` → deployment novo |
// | 27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **SUÍTE VERDE — v1.18 no editor (27/10/2026 08:40–08:43, 166,27s): 422 asserções · 422 OK · 0 falhas · 0 XFAIL/XPASSO/IGNORADO.** 31/31 casos `PASSOU`; **RUN-01 79/79** (contrato do runner, guards ADMIN, fail-closed, boot e ciclo fatiado com cópia reutilizada), `AMB-01` 18/18, `ISO-01` 5/5, `LIC-01` 15/15, `FOTO-01` 16/16, `SEGU-01` 50/50. Teardowns de sessão/CRUD/Drive OK. `clasp push` 18/18 (v1.18 no `@HEAD`, conferido por SHA-256); nenhum deployment criado — produção segue em `@487`. | Conferir `?page=testes` no navegador (botão Executar / `TypeError: reading length`) → criar o deployment novo → ligar `testesNavegador.html` |
// | 27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Tela conferida no navegador + Ambiente de Testes movido para a engrenagem.** O `TypeError: reading length` era o **deployment `@487` velho** (versões 485 "Protege catalogo length" / 486 "Log iniciarExecucao" / 487), não o código: no `@HEAD` (`AKfycbygVz44T4n_n189_LnmJa_qDeu8rMnf0SVoJ5mzSOYQ`) a tela abriu com **`Suíte: v1.18`**, **cobertura 100% (0 faltam)** e o mapa com 19 códigos. O run fatiado no navegador parou em **19/31** com "Tempo máximo de execução excedido" — pendente de investigação. A pedido do proprietário, o card **Ambiente de Testes saiu do menu** (`menuPrincipal` **v2.8**) e virou o botão **btnAbrirTestes** no dialog da engrenagem (`moduloUsuarios` **v3.6**), ao lado do **PDF - Diagnóstico do Sistema**, visível só para ADMIN e abrindo `?page=testes` em nova aba com `?t=token` (C21). `diagnosticos` **v4.16** contratou o ID em `ui_contratos`; `Agents.js` **v5.29**. Harness local segue 31 casos / 82/82 / 19 códigos / 0 falhas. | Revalidar a suíte no editor (v1.18) → `clasp version "v1.18 suite verde 422/422"` e apontar o `@487` para ela → investigar o timeout em 19/31 |
// | 27/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Testes do Navegador LIGADOS + versão 489.** O 2º run fatiado do proprietário **não repetiu** o "Tempo máximo de execução excedido" (era transitório) e a versão **489** foi criada (`v1.18 suite verde 422/422`; a 488 é órfã da tentativa de deploy recusada pelo limite de 20 deployments). `testesNavegador.html` virou **PARTIAL v1.1** (sem DOCTYPE/html/head/body; a fixture XSS deixou de fechar o bloco de script) e o include em `telaTestes.html` **v1.2** está ativo — o botão não responde mais "Módulo de navegador não carregado". São **8 casos / 80 asserções** (`NAV-01` 4, `NAV-02` 4, `NAV-03` 6, `NAV-04` 5, `NAV-05` 8, `NAV-06` 4, `NAV-07` 32, `NAV-08` 17), validados por simulação Node com o source real extraído de `moduloLicitados.html`; o resultado renderiza em `#tblNavegadorBody` e é gravado em TESTES_DETALHES (run avulso `NAV-...`). `diagnosticos` **v4.17** passou a exigir include ativo + arquivo partial + `testesExecutarNavegador()`; `Agents.js` **v5.30**; memória **v8**. Harness local segue 31 casos / 82/82 / 19 códigos / 0 falhas. | Testar o botão **Testes do Navegador** em `?page=testes` (via `/dev`) → se OK, `clasp deploy --deploymentId AKfycbw00MZrmH4YlasNlEwKe4JENqTgNOsn1msO2Jh3t2sCjt4kMrqBo_XoanuFsT00eaKiwQ --versionNumber 489` |
// | 28/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Aba Licitações implantada.** `mdlicitados.js` **v3.2** (BLOCO 8): `listarLicitacoes`, `buscarLicitacaoPorId`, `obterAtasLicitacoes`, `obterOpcoesLicitacoes`, `salvarLicitacaoLote`, `salvarLicitacao` (recalcula CODIGO e propaga `BDPROCESSOS.CODLIC`), `excluirLicitacao`, `excluirAtaLicitacao`, `prorrogarAta` e `recalcularSaldosAtas`, com helpers de data/dias/prazo/link/código/saldo. `config.js` **v1.14**: `COL_LIC_LINK_ATA = 20` (21 colunas), `ABA_LISTA_ITEMS` e `COL_LI_*` (4 colunas, sem ID), guards de escrita/leitura atualizados. `moduloLicitados.html` **v2.8**: cards 3m/6m exclusivos e clicáveis, filtros ao digitar, checkbox "Exibir vencidos", tabela de 19 colunas com DIASVENCER/VENCIDO e link com `fa-file-contract`, workspace "Nova Ata" + modal de item, edição individual, prorrogação, exclusão por item/ATA, PDF e `loader_licitacoes`; a aba **Licitações** passou a ser a ativa por padrão (antes Recebidos). `diagnosticos.js` **v4.18**: contrato de 21 colunas + LISTA ITEMS, grupo `licitacoes` (10 funções) e 65 IDs novos em `ui_contratos`. `testeSistema.js` **v1.19**: LICIT-01..03 (34 casos, cobertura 92/92). `Agents.js` **v5.31** e memória **v9**. `node --check` OK em 4 JS e nos 5 blocos `<script>` do HTML. **Publicado:** commit `02ccb0d` + correções `3f04348`/`134bcff`, `clasp push` (18 arquivos) e **deploy `@492`** no MESMO deployment ID (a aba só aparece no navegador após o deploy). | **Pendente:** `testarSistemaCompleto()` no editor — a 1ª/2ª execuções estouraram os 6 min; após o cache `_ssSigas` a previsão é **459/459** e bem abaixo do limite. Depois: conferir `?page=licitados` (cards, filtros, "Exibir vencidos", link, PDF) e pós-deploy.
// | 05/11/2026 | OpenCode / MiMo V2.6 Flash | **Memória corrigida (v10) + análise de performance + FIX encoding config.js.** `sigasMemory.md` regenerado do `sigasMemory.js` (mojibake corrigido). **CAUSA RAIZ do erro "Aba BDLICITAÇÕES não encontrada":** `config.js` estava com encoding corrompido (UTF-8 lido como Latin-1) — constantes `ABA_BDLICITACOES` e `ABA_BDPROCESSOS` tinham mojibake nos nomes das abas (`'BDLICITAÃ‡Ã•ES'` em vez de `'BDLICITAÇÕES'`). Arquivo `config.js` reescrito completo com encoding UTF-8 correto; mensagens de erro e títulos de página também corrigidos. `mdlicitados.js:227` (log) corrigido. **`clasp push` + deploy feitos pelo proprietário.** **DIAGNÓSTICO PÓS-FIX (05/11 11:48): 20 ok / 4 avisos / 1 falha** (antes 18/2/5) — `infra_abas` ⚠️, `rec_integ` ✅, `proc_agreg` ✅, `proc_regras` ⚠️, `cards` ✅. **Única falha: `ui_contratos`** — 2 IDs ausentes no `moduloLicitados.html` (`#statLicVencidos`, `#licItemFornecedor`). Avisos restantes são de dados (3 headers fora do contrato C40, 3 refs duplicadas em BDFORNECEDORES, 8 linhas STATUS=CANCELADO sem EMPENHO=CANCELADO, 2 funções órfãs `obterEmailSessao`/`testesFinalizar`). **`ui_contratos` CORRIGIDO:** commit `5d4610c` havia removido `#statLicVencidos` (card virou "Cancelados") e `#licItemFornecedor` (select do modal) mantendo JS + contrato — restaurados os 2 elementos + CSS do card + reset do select na abertura do modal (69/69 IDs, 5 blocos script OK). | `clasp push` + deploy → `diagnosticarSistema()` deve fechar com **0 falhas**; depois aplicar P0-1 (cache) |
// | 06/11/2026 | OpenCode / DeepSeek V4.1 Flash | **Estabilização do P0-1 + CACHE-01.** `uteis.js`: `_ssSigas()` mantém o cache por ID dentro da execução (comentário corrigido). `mdlicitados.js`: os 3 hunks P1-1 (`lerRangeAba` inexistente e índices errados) foram revertidos ao `getDataRange().getValues()` do HEAD (arquivo voltou a ficar igual ao HEAD). `moduloLicitados.html`: removidos o `.form-actions` duplicado e o `</div>` extra do `modalLicItem`; Consumidor/Cota voltaram para o `.form-grid`. O campo Fornecedor permanece removido — `confirmarAtaFront` (6397-6402) aplica o fornecedor do workspace aos itens sem fornecedor. `testeSistema.js` **v1.20**: bloco `describe/it/expect` inválido removido e caso **CACHE-01** criado (catálogo **34→35**). Memória **v11** e espelho regenerado. | **Validação real pendente:** `testarSistemaCompleto()` (v1.20) e `diagnosticarSistema()` no editor/`/dev`; `ui_contratos` deve acusar **1 falha** (`#licItemFornecedor`) até o contrato ser atualizado em ciclo autorizado |
// | 09/11/2026 | OpenCode / DeepSeek V4.1 Flash | **Higiene do cache + CACHE-01 robusto (ainda v1.20, não publicada).** `testeSistema.js`: `_executarComPlanilhaTemporaria()` passou a chamar `_esquecerSsSigas()` no `finally` (depois de restaurar `SPREADSHEET_ID` e antes de mandar a cópia para a lixeira); `testarCacheSsSigasP0` trocou a identidade `ss3 !== ss1` por duas verificações determinísticas — cache vazio (`id === ''` e `ss === null`) logo após `_esquecerSsSigas()` e repovoamento com `id === SPREADSHEET_ID` e `ss === ss3` na reabertura. A verificação de que uma nova abertura funciona (`!!ss3`) foi mantida. `uteis.js`, `moduloLicitados.html` e `diagnosticos.js` **não foram tocados** neste ciclo. | **Nada foi commitado, enviado (`clasp push`) ou deployado.** Validação real continua pendente no editor; o total de casos/asserções da v1.20 só vale depois do número real. A remoção de `#licItemFornecedor` do contrato `ui_contratos` continua bloqueada até o runtime validar o código atual. **Execução de 09/11 07:06 (editor): catálogo v1.19, 34 casos, 469/469, 0 falhas, 328,45s.** Banner v1.19 + ausência de `CACHE-01` provam que o editor ainda roda o snapshot anterior ao push: **essa execução não valida o P0-1**. Diagnóstico 07:13: **20 ok / 4 avisos / 1 falha** (`ui_contratos` → `#licItemFornecedor`), coerente com o estado pré-mudança. O log trouxe `lerRangeAba: erro O número de colunas...`; essa função não existe no working tree — o snapshot remoto ainda contém o P1-1 revertido; confirmar a divergência depois do push. **`clasp push` executado em 09/11/2026 07:17 e 07:18 (18 arquivos, sem deploy).** **Validação real da v1.20 (editor, 07:30): 474/474, 35 casos, 0 falhas, 339,58s; `CACHE-01` 5/5 em 10,5s; `lerRangeAba` não apareceu mais.** Diagnóstico (07:29): **19 ok / 5 avisos / 1 falha** — a falha segue sendo `ui_contratos` (`#licItemFornecedor`); o 5º aviso é `sess_saude` (1 sessão ATIVA vencida aguardando auto-cura, dado transitório). P0-1 validado tecnicamente; validação `/dev` liberada pelo proprietário. **Passo 6 aplicado:** `diagnosticos.js` **v4.19** remove `#licItemFornecedor` de `ui_contratos` (**68/68 IDs**), `Agents.js` registra a mudança. **`clasp push --force` executado em 09/11/2026 08:02 (18 arquivos, sem deploy; produção segue em `@492`).** **Confirmado no editor (08:06): banner v4.19, 21 ok / 4 avisos / 0 falhas; suíte 474/474 em 197,23s.** |
// | 09/11/2026 08:06-08:11 | OpenCode / DeepSeek V4.1 Flash | **P0-1 FECHADO.** `diagnosticos.js` v4.19 (contrato `ui_contratos` sem `licItemFornecedor`) enviado com `clasp push --force` às 08:02 (18 arquivos, sem deploy). Diagnóstico real: banner **v4.19**, **21 ok / 4 avisos / 0 falhas** — `ui_contratos` → "UI íntegra: 6 HTML(s) com todos os IDs contratados presentes"; `sess_saude` voltou a ✅ (auto-cura). Suíte repetida: **474/474, 35 casos, 0 falhas, 197,23s**, `CACHE-01` 5/5 (10,6s). | **P0-1 concluído e verificado.** Nenhuma falha na suíte nem no diagnóstico; restam 4 avisos de DADOS (`infra_abas`, `forn_integ`, `proc_regras`, `fn_orfas`). Produção segue em `@492`; nada commitado no Git. **Tempos: 328,45s sem cache / 339,58s e 197,23s com cache — variação entre execuções (142s) maior que o efeito do cache, logo sem evidência de ganho de performance.** Próximo: P0-2 (`_bootstrapApp()`) |
// | 11/11/2026 09:20-13:40 | OpenCode / DeepSeek V4.1 Flash | **P0-4 FECHADO (lazy load).** `bebb441` — 5 HTMLs: helper inline `window.sigasLazy` nos 3 módulos (carregamento memoizado + predicado de prontidão), jsPDF/autoTable **só no clique** dos 7 botões de PDF, jQuery/Select2 sob demanda (background no Licitados, só na aba Logs no Usuários, **removidos** do Fornecedores), FontAwesome `media="print" onload` nos 5 HTMLs, fallbacks nativos (`<select>`) no boot + helpers `_selVal`/`_selLimpar`. Docs: `2463e79`, `dc3d323`, `3e9e453`, `7e6bc77` + este. Memória **v25**. `clasp push --force` às 11:28:57 e 11:31:23 (18 arquivos). Implantação de teste **`@556 - P0-4 validacao`** criada (removendo a `@454` para liberar vaga no limite de 20 versionadas). | **Validação real na `@556`, toda verde:** Licitados — 4 filtros em select2 (264/1024/4/9 opções, `containersSelect2: 4`), tabela com 621 linhas, jsPDF ausente no boot e carregado no clique (1 request cada, `duplicados: []`); Usuários — Logs com select2 (14/28 opções) e PDFs OK; Fornecedores — **zero** request de jQuery/Select2, PDF sob demanda; FontAwesome com os woff2 dos ícones carregados; **0 erros** capturados em todas as telas. **Fallback de CDN exercitado** (jQuery+Select2 bloqueados): filtros viram `<select>` nativo **populado**, tela **não quebra**, `uncaught: 0`. **Produção intocada em `@553 - Teste4.1`** — a promoção do HEAD é passo seguinte, com autorização do proprietário. **Lições guardadas:** o probe tem de rodar no frame `UserHtmlFrame(UserCodeAppPanel)` (o shell `top` não serve); o `/exec` de uma implantação **versionada** serve o snapshot antigo (por isso `p04:false` na `@553`); `Invoke-WebRequest` nas URLs `/exec` devolve a página de login do Google (945 KB) — o HTML do app não é inspecionável por HTTP anônimo; o marcador do FA é `onload="this.media='all'"` (o `media="print"` some em runtime); e `select2` do Fornecedores foi **removido** por nunca ser usado (0 ocorrências de `$`/`jQuery`). **Próximo: P0-5** (cache de validação de sessão, `uteis.js`) |
// | 12/11/2026 | OpenCode / MiniMax M3.1 Flash | **P1-1 / A0 — código morto removido.** `mdlicitados.js`: 54 linhas mortas dentro de `listarRegistrosLicitados` (bloco `parametros.pagina`, bloco `_obterDoCacheLeitura`, logs com mojibake, `var d` duplicados) herdadas do commit `1dce3fc` (05/11/2026, que INSERIU em vez de substituir). Eram **inalcançáveis** (dentro do ramo `if (!sh)`) — provado por execução do código real em Node/VM: **não havia regressão em produção**. Risco latente: uma reindentação transformaria o `ReferenceError` em erro ativo que devolve `[]` em silêncio. `testeSistema.js` **v1.25**: novo caso **`LEIT-01`** (20 asserções, módulo `LEITURA_COLUNAS_P1_1`) — estático (nenhum identificador inexistente; guard `exigirLeitura` e índices `COL_*` preservados) + funcional (fail-closed e payload com as 17 chaves **na ordem exata**; o bloco morto tinha `pendencia` antes de `ano`). Catálogo **38 → 39**; contrato de públicas segue **103**. `config.js` **não** tocado (3 constantes órfãs permanecem, inertes). `Agents.js` e esta memória atualizados no mesmo commit. **Nada foi enviado nem publicado.** | **Validação real pendente:** `testarSistemaCompleto()` (v1.25), `diagnosticarSistema()` (0 falhas) e `/dev` nas telas Recebidos/Recebimento/Licitações. Evidência local: equivalência HEAD × corrigido **byte a byte** em 6 cenários; `LEIT-01` **falha no HEAD** (2 asserções) e **passa 20/20** no corrigido; `AMB-01` 18/18; cobertura 103/103; `node --check` 9/9 JS + 20/20 `<script>`; `git diff --check` limpo; escopo clasp 18/18; baseline de leituras inalterado (3 chamadas / 121.726 células). **Próximo sub-lote: A1** (leitura por colunas em `listarRegistrosLicitados`, **modo conservador**), só após o checkpoint e a validação real do A0 |
//
// ### Registro do estado atual — 09/11/2026
//
// - **P0-1 e P0-2 estão validados no código, no editor e no `/dev`**.
// - Suíte v1.21: **485/485**, 35 casos, 0 falhas, 323,10s; cobertura **93/93**.
// - Diagnóstico v4.20: **0 falhas**; os 5 avisos registrados são de dados/rotinas órfãs,
//   não bloqueios de código.
// - Validação de navegador: `{ menu: true, bootstrap: true }` no frame
//   `userCodeAppPanel`, com sessão válida. O teste de token inválido também foi
//   rejeitado sem exibir o menu.
// - HEAD atual: **`69e09f6`**. O `clasp push` foi realizado, mas o deployment
//   de produção **`@550` ainda não promoveu este HEAD**.
// - O código do P0-3 está corrigido: o watchdog inicia em 20 minutos, mantém o
//   fallback 20/20 em resposta inválida, falha assíncrona ou erro síncrono, e a
//   validação semântica dos parâmetros está presente. O fechamento operacional
//   ainda depende da validação real no `/dev`; não marcar como concluído apenas
//   com `node --check`, diff ou suíte server-side.
// - Última tentativa no navegador: no frame externo `script.google.com/macros/...`,
//   o probe retornou `menu:false` e `watchdog:false`. No frame interno
//   `script.googleusercontent.com/userCodeAppPanel`, `location.href` foi correto,
//   mas `window.__sigasWd.params` ainda gerou `TypeError` porque
//   `window.__sigasWd` estava indefinido naquele contexto; um log
//   `ping(interação) valida=true` apareceu em outro `VM`. Retomar recarregando com
//   DevTools aberto, selecionando o frame interno, aguardando o log de inicialização
//   do watchdog e executando o probe seguro registrado no checkpoint.
// - A primeira tentativa de P0-3 foi rejeitada porque removeu
//   `obterParametrosSessao()` sem substituição. A versão atual corrigiu o default
//   inicial para 20, adicionou validação e `withFailureHandler`; permanece apenas
//   a validação real no navegador e a medição comparável de Network/boot. `485/485`
//   e `diagnosticarSistema()` verde não cobrem sozinhos essa temporização no
//   navegador.
// - P0-4 (bibliotecas tardias), P0-5 (cache curto de sessão) e P0-6 (avatar
//   não bloqueante) continuam não aplicados.
//
// ### Push do P0-3 — 10/11/2026 (o `/dev` agora roda o código novo)
//
// - **Diagnóstico local antes do push (Fase 0, sem editar):**
//   `verificar-escopo-clasp.ps1` → **18 arquivos**; `git diff --check` limpo; os 2
//   blocos `<script>` do `menuPrincipal.html` parseiam; **nenhum resíduo** de
//   `var t0 = tok()` / `validarToken(t0)`; `gerar-espelho-memoria.ps1` regenerou o
//   espelho **idêntico** ao atual (1434 linhas); `obterParametrosSessao()`
//   (`uteis.js:183`) retorna `{timeoutMin:20, avisoSeg:20, validadeHoras:24}`
//   (`config.js:262-264`) — **idêntico ao fallback do cliente (20/20)**, portanto
//   nenhum ramo altera a temporização.
// - **Causa raiz da validação que nunca fechou:** o código do P0-3 **nunca tinha
//   sido enviado**. O último push era o do P0-2; o probe rodava no snapshot antigo
//   (`timeoutMin: 15` inicial e `validarToken(t0)` presente).
// - **`git commit 369c8ce`** (5 arquivos: `menuPrincipal.html`, `Agents.js`,
//   `sigasMemory.md`, `sigasMemory.js`, checkpoint) e **`clasp push --force` às
//   07:13 de 10/11/2026 — 18 arquivos, sem deploy**. Produção segue em `@550`.
// - **Sobre o `TypeError: window.__sigasWd indefinido`:** o console agrega os logs
//   dos frames filhos, mas a expressão roda no **contexto selecionado**. Com o
//   contexto em `top` (`script.google.com/macros/...`) ou na página de **login**
//   (que não tem watchdog) `__sigasWd` não existe. O probe deve se identificar
//   antes de medir (`frame`, `pagina`, `wdDefinido`, `codigoNovoP03`).
// - ~~**Ainda PENDENTE (próximo passo)**~~ → **RESOLVIDO em 10/11/2026:** a
//   validação foi feita no frame **`UserHtmlFrame(UserCodeAppPanel)`** (ver seção
//   **P0-3 — FECHADO** abaixo). A causa dos probes anteriores era medir o shell do
//   Google (`top`) e o harnês do OAuth (2 KB) em vez da página do app.
// - **Fora do escopo (registrar, não aplicar agora):** `moduloLicitados.html:3616`,
//   `moduloUsuarios.html:1943` e `moduloFornecedores.html:807` ainda nascem com
//   `timeoutMin: 15` — mesma classe do problema do P0-3, candidato a lote próprio.
//
// ### Registro do estado atual — 11/11/2026 (P0-4)
//
// - **P0-1, P0-2, P0-3 e P0-4 estão FECHADOS**, todos com validação real.
// - **P0-4 (lazy load)** validado na implantação **`@556 - P0-4 validacao`**:
//   3 módulos + login/menu + **fallback de CDN exercitado de verdade**
//   (jQuery e Select2 bloqueados → telas não quebram, filtros viram `<select>`
//   nativo populado), **0 erros** de runtime capturados.
// - **Código publicado:** `clasp push --force` às 11:28:57 e 11:31:23 (18
//   arquivos). `clasp pull` confirma no servidor: `window.sigasLazy` nos 3 módulos,
//   `media="print" onload` nos 5 HTMLs, **zero** `<script src="https://…">`
//   estático nos 5 HTMLs, 7 chamadas de `sigasLazy.libPdf()` (4+2+1).
// - **Produção:** o deployment `AKfycbwgfTogb7m-...` (o mesmo da `@553`, **mesma
//   URL `/exec`**) foi **promovido da versão 553 → 557** em 11/11/2026 →
//   **a produção agora serve o P0-4**. Rollback: reverter o `versionNumber`
//   para 553 (a versão continua existindo).
// - **Sem função pública nova** → suíte v1.21 (485/485) e `diagnosticarSistema()`
//   v4.20 seguem válidos sem nova execução.
// - **Próximo lote:** **P0-5** (cache de validação de sessão, `uteis.js`),
//   em **ciclo separado** e desenvolvido apenas em `/dev` até ter validação real
//   própria. P0-6 continua pendente; a validação visual da coluna MARCA no
//   deploy também.
//
// ### P0-3 — FECHADO (10/11/2026)
//
// - **4 caminhos validados no `/dev`:**
//
//   | Caminho | Evidência real |
//   |---|---|
//   | Código servido | `pred_cruto: true`, `t0_antigo: false`, `validacaoInicial: false`, `fallback_NOVO_2020: true`, `fallback_ANTIGO_1520: false` e `trechoWatchdog` literal com `p.avisoSeg < p.timeoutMin * 60` + `defaults 20/20` |
//   | Sucesso (params do servidor) | `[SIGAS WD v2.6] params servidor: {"avisoSeg":20,"validadeHoras":24,"timeoutMin":20}` e `WD.params` = `20/20/24` |
//   | Token inválido (fail-closed) | `localStorage` com token inválido → reload → `ℹ️ [SIGAS] Nenhum token encontrado. Aguardando login manual.`, **sem** menu e **sem** card ADMIN |
//   | Resposta inválida / falha assíncrona | predicado lógico no console: `timeout_zero`, `aviso_negativo`, `janela_maior`, `tipos_incorretos`, `nulo`, `indefinido` → **todos** `{timeoutMin:20, avisoSeg:20}`; `servidor_real` passa. O ramo de falha assíncrona não é forçável em runtime sem alterar código — coberto por `withFailureHandler` + `catch` idênticos no fonte |
//
// - **Lição de depuração (guardar):** a página do app **não** está no frame que o
//   seletor do Console mostra primeiro. Estrutura real em `/dev`:
//   1. **`top`** = shell de sandbox do Google (`script.google.com/macros/s/.../dev`),
//      59 KB, com `goog.script.init` + `sandboxFrame` e a lista `functionNames`
//      escapada com `\x22` — é esse shell que devolve `_bootstrapApp: true` sem
//      `#cardsGrid` e sem executar nenhum script nosso;
//   2. **`userCodeAppPanel?createOAuthDialog=true`** (2 KB, filho `/blank`) = harnês
//      do diálogo do Google, **não** é o app;
//   3. **`UserHtmlFrame(UserCodeAppPanel)`** = **o app** (`#cardsGrid`, `__sigasWd`,
//      bloco do watchdog com 5330 bytes).
//   Depois de qualquer reload o seletor volta a listar os dois com nome parecido —
//   **sempre reconfirmar com `wd: true` e `pagina: "MENU"` antes de medir.**
//   `location.reload()` **dentro** do frame do app dá tela branca (ele não tem
//   `?page=menu`): recarregar a **aba inteira** (F5).
// - **Deploy:** o proprietário implantou a **Versão 553** no `Teste4` em 10/11/2026
//   → a **produção `/exec` passou a servir o código atual** (P0-1 + P0-2 + P0-3).
//   Antes disso, `@550` era a **Versão 550 de 09/11 08:06**, criada **entre** o
//   push do P0-1 (08:02) e o do P0-2 (08:36) — por isso todo probe anterior ali
//   mostrava `bootstrap: false` e `var t0 = tok()`. **Nenhuma função pública nova
//   foi criada** (o P0-3 só mexe em cliente): suíte v1.21 (485/485) e
//   `diagnosticarSistema()` v4.20 continuam válidos sem nova execução.
// - **Escopo:** `menuPrincipal.html` + documentação (`Agents.js` v5.41, memória
//   v23, checkpoint). `node --check`, `git diff --check` e escopo clasp 18/18 OK.
// - **Próximo lote:** **P0-4** (lazy load de jQuery/Select2/jsPDF/FontAwesome).
//   P0-5 e P0-6 continuam pendentes; a validação visual da coluna MARCA no deploy
//   também. *(texto congelado no histórico do ciclo de 10/11/2026 — **não** é o estado
//   atual: em 11/11/2026 o P0-5 e o P0-6 foram fechados, validados e promovidos
//   à produção, e a coluna MARCA foi conferida no navegador — ver a seção
//   "P0-5 e P0-6" acima.)*  <!-- HISTÓRICO DATADO (10/11/2026) -->
//
// ### P0-4 — FECHADO (11/11/2026)
//
// > Commits `bebb441` (código) + `2463e79`/`dc3d323`/`3e9e453`/`7e6bc77`
// > (documentação). **Enviado ao Apps Script** (`clasp push --force`, 18
// > arquivos, 11/11/2026 11:28:57 e 11:31:23) e validado em runtime na
// > implantação **`@556 - P0-4 validacao`**
// > (`AKfycby-hQn7Ev4c3wlOIyui-OmKeU7bhOWH3hgL7sRNXOjutaWJNTlt5XxqcuCcmxTVpRXAUA`).
// > **Promoção para a produção (11/11/2026):** o deployment de produção
// > `AKfycbwgfTogb7m-...` (o mesmo da `@553 - Teste4.1` — **mesma URL `/exec`**
// > e mesma configuração `ANYONE` / `USER_ACCESSING`) foi **promovido da versão
// > 553 para a versão 557** via `projects.deployments.update` (PUT na API do
// > Apps Script). **A URL de produção não mudou** — nenhum link/bookmark quebra.
// > **Rollback:** a versão 553 continua na lista de versões; basta reverter o
// > `versionNumber` do deployment para 553.
// > **Verificado por inspeção da versão 557** (`projects.getContent`): `sigasLazy`
// > nos 3 módulos, `media="print" onload` nos 5 HTMLs, **zero** `<script
// > src="https://…">` estático, `sigasLazy.libPdf()` = 4+2+1 = **7 botões**.
// > **O código promovido é byte-a-byte o validado no navegador** — entre as
// > versões 556 (validada) e 557 só mudou a documentação (`Agents.js`,
// > `sigasMemory.md`/`.js`, checkpoint).
// > **Implantação do HEAD fechado:** **`@557 - P0-4 fechado`**
// > (`AKfycbxAJkQgx2LlpfTQdQLxlI3dkQ-2IiAjCic_B5MobzOmrhOl5cNuIdUma5WGN2wZl3I8ng`),
// > criada em 11/11/2026 — para liberar a vaga no limite de 20 implantações
// > versionadas, a `@466 - Card Testes visível + telaTestes` foi removida
// > (o card Testes já saiu do menu; vive no dialog de Configuração do
// > `moduloUsuarios`, ADMIN).
//
// **O que mudou**
//
// | Arquivo | Mudança |
// |---|---|
// | `moduloFornecedores.html` | jQuery + Select2 (JS e CSS) **removidos** — nunca eram usados (0 ocorrências de `$`/`jQuery`/`select2`); jsPDF/autoTable sob demanda; FontAwesome não bloqueante |
// | `moduloUsuarios.html` | jQuery/Select2 fora do fluxo de carga: pré-carregados **só quando ocioso** e aguardados na 1ª abertura da aba Logs; guarda `throw "jQuery não carregou"` virou `console.info`; `aplicarFiltrosLogs`/`btnLimparLogs`/leitura do PDF passaram a usar `_selVal`/`_selLimpar` (nativos); jsPDF sob demanda |
// | `moduloLicitados.html` | jQuery/Select2 pré-carregados em **background** (o boot dos filtros usa); `popularSelectsRecebidos()` virou assíncrona e `aplicarFiltros()` só roda depois (ordem preservada); `fillSelect2`/`_licSelect2`/`_licSelect2Obj` têm **fallback nativo**; `limparFiltros`/`limparFiltrosLic` via `_selLimpar`; jsPDF sob demanda (4 botões) |
// | `index.html`, `menuPrincipal.html` | FontAwesome com `media="print" onload="this.media='all'"` (não bloqueia o paint) |
// | Os 3 módulos | Helper inline `window.sigasLazy`: `script(url, predicado)` memoizado (1 request por URL, remove do cache em erro para permitir retry), `jQuerySelect2()` e `libPdf()` — só resolve quando o global existe (`jQuery.fn.select2`, `jsPDF.API.autoTable`) |
//
// **Pontos de integração (7 botões PDF):** `gerarPdfRecebidos`,
// `gerarPdfRecebimentoList`, `gerarPdfRegistroRecebimento(dados)`,
// `gerarPdfLicitacoes`, `gerarPdfLogs`, `gerarPdfDiagnosticoCliente`,
// `gerarPdfFornecedores` — todos com o padrão
// `if (!window.jspdf…) { sigasLazy.libPdf().then(reexecuta).catch(exibirMsg); return; }`.
//
// **Validações executadas (local, 10-11/11/2026)**
//
// - 18 blocos `<script>` inline extraídos dos 5 HTMLs → `node --check` **0 falhas**;
// - teste do `sigasLazy` extraído com DOM/CDN simulados → **22 asserts, 0 falhas**
//   (ordem jspdf→autotable, resolução só com os globals, memoização);
// - teste dos fallbacks sem jQuery (`fillSelect2`, `_selLimpar`,
//   `popularSelectsLogs`, `_selVal`) → **7 asserts, 0 falhas**;
// - `git diff --check` limpo; escopo clasp **18/18**;
// - `node --check` OK em `config.js`, `diagnosticos.js`, `testeSistema.js`,
//   `uteis.js`, `Agents.js` e `sigasMemory.js`.
//
// **Validação real no navegador (11/11/2026, implantação `@556`) — TODA VERDE**
//
// Método: probe executado no frame do app (`UserHtmlFrame(UserCodeAppPanel)`),
// coletando globals, marcadores no HTML servido, **requests de CDN pela
// Performance API**, estado de cada `<select>` (opções + instância select2 +
// container visual) e erros capturados por listener de `error`/
// `unhandledrejection`.
//
// | # | Tela | Verificação | Resultado |
// |---|------|-------------|-----------|
// | 1 | **Licitados** (aba Recebidos) | 4 filtros em select2 | `fFornecedor` 264 · `fItem` 1024 · `fConsumidor` 4 · `fClassSecundaria` 9 opções — todos com `data-select2-id` e `.select2-container` (`containersSelect2: 4`) |
// | 2 | **Licitados** | jsPDF ausente no boot | `jspdf:false`, `autotable:false`; requests = `jquery` + `select2.min.css` + `select2.min.js` + FA — **nenhum jspdf** |
// | 3 | **Licitados** | PDF no clique | `jspdf:true`, `autotable:true`; `jspdf.umd.min.js` **1×** e `jspdf.plugin.autotable.min.js` **1×**; `duplicados: []`; arquivo gerado |
// | 4 | **Licitados** | tabela | `tblBody` com **621 linhas** (renderização normal) |
// | 5 | **Usuários** | boot sem jQuery | `globais.jQuery` carregado **sob demanda**; guarda `throw "jQuery não carregou"` virou `console.info` (sem derrubar a página) |
// | 6 | **Usuários** (aba Logs) | select2 nos filtros | `logUsuario` 14 opções · `logAcao` 28 opções — ambos `SELECT2` (`containersSelect2: 2`) |
// | 7 | **Usuários** | PDFs | PDF dos logs e PDF de Diagnóstico → `jspdf:true`, `autotable:true`, 1 request cada, `duplicados: []` |
// | 8 | **Fornecedores** | zero requests de jQuery/Select2 | `jQuery:"undefined"`, `select2:false`; requests = **só** `all.min.css` + 2 woff2 (+ jsPDF após o clique) — **nenhum jquery/select2** |
// | 9 | **Fornecedores** | PDF no clique | `jspdf:true`, `autotable:true`, 1 request cada |
// | 10 | **Login / Menu** | FontAwesome não bloqueante | `all.min.css` + `fa-solid-900.woff2` + `fa-regular-400.woff2` carregados; marcador `onload="this.media='all'"` presente no HTML servido (`faNonBloqueante: true`) — os ícones renderizam |
// | 11 | **Todas** | console | coletor de erros: **`uncaught: 0`**, `total: 0` — nenhum `Uncaught`/`TypeError`/`PROMISE_REJECT` |
// | 12 | **Fallback de CDN** | jQuery+Select2 bloqueados (`code.jquery.com` e `cdn.jsdelivr.net`) | `jQuery:"undefined"`, `select2:false`, `containersSelect2: 0`; os filtros caem para `<select>` **nativo e populado** (263/1023/3/8 opções); **a tela NÃO quebra**; `uncaught: 0` |
//
// **Observações honestas da validação**
//
// - **Contagem de opções 1 menor no fallback** (263 vs 264): no modo select2 o
//   `fillSelect2` acrescenta um `<option></option>` vazio (o placeholder do
//   select2); o fallback nativo popula só o `<option value="">Todos…</option>`.
//   **Diferença cosmética** — o valor `''` significa "todos" nos dois caminhos.
// - **jQuery requisitado 2× no cenário de CDN bloqueada**: é o **retry por
//   design** — o cache memoizado do `sigasLazy` é apagado no erro
//   (`delete cache[url]`) para permitir nova tentativa. As duas são
//   **bloqueadas/falham** (0 bytes). Com a CDN no ar, o request foi **1×**
//   (verificado nos testes 2 e 3).
// - **`p04_fa_async: false` nos primeiros probes** era **falso negativo do
//   marcador**: o `onload="this.media='all'"` troca o atributo `media` para
//   `all` em runtime, então `media="print"` só existe no HTML original do
//   servidor. O marcador correto (`onload="this.media='all'"`) retornou `true`.
// - **`selectsComSelect2: []` num probe inicial** era o probe rodando **antes**
//   do servidor responder — os filtros ainda estavam vazios (`opcoes: 0`). A
//   medição correta (após a carga) mostrou os 4 em select2.
// - **A URL `/exec` da `@553` não serve o P0-4** (é o snapshot versionado
//   anterior): por isso os primeiros probes davam `p04: false`. A validação
//   foi feita na `@556`.
// - **`Invoke-WebRequest` nas URLs `/exec` devolve a página de login do
//   Google** (945 KB): o web app exige sessão, então o HTML do app não pode
//   ser inspecionado por HTTP anônimo — a prova do conteúdo servido veio do
//   `clasp pull` (18 arquivos) + dos probes no navegador.
//
// **Onde foi validado (11/11/2026):** a URL que serviu o código do P0-4 é a da
// implantação **`@556 - P0-4 validacao`**:
// `https://script.google.com/macros/s/AKfycby-hQn7Ev4c3wlOIyui-OmKeU7bhOWH3hgL7sRNXOjutaWJNTlt5XxqcuCcmxTVpRXAUA/exec`.
// No DevTools, o probe tem de rodar no frame `UserHtmlFrame(UserCodeAppPanel)`
// (o app), não no shell `top` — reconfirmar após cada navegação.
//
// **Riscos remanescentes:** se a CDN cair no meio, os fallbacks nativos mantêm a
// tela funcional (pior caso: filtros sem select2) — **melhor do que antes**, quando
// a falha de CDN quebrava o boot do Licitados e derrubava a página do Usuários.
// A ordem `aplicarFiltros` depois dos selects pode atrasar a 1ª renderização da
// tabela em ~100-300 ms apenas na 1ª carga. Os ícones do FontAwesome podem
// "piscar" (comportamento aceito do `media="print"`).
//
// **Contratos:** nenhuma função pública nova → suíte v1.21 (485/485) e
// `diagnosticarSistema()` v4.20 seguem válidos sem nova execução.
//
// ### Ajustes de UI da aba Licitações (aplicados em 28/10/2026, aguardam validação no deploy)
//
// Os seguintes ajustes de interface foram implementados em `moduloLicitados.html` (v2.8 mantida):
//
// 1. **Cards 3m / 6m mesmo tamanho:** removido `grid-column: span 2` do `.stat-card.financeiro` (o card 6m ocupava o dobro do 3m). Ambos agora ocupam 1 coluna.
// 2. **Situação CANCELADA em vermelho:** `.status-entrega.cancelado` mudou de cinza (`#64748b, #475569`) para vermelho (`#dc2626, #b91c1c`).
// 3. **Card "Itens Válidos":** label alterado de "Itens na tela" para "Itens Válidos"; agora conta apenas registros com situação `VÁLIDA` (`normLicTxt(r.situacao) === 'VALIDA'`). Prorrogados (`VALIDA(P)`) seguem com card próprio.
// 4. **Coluna Validade ocultada:** `display: none` na 5ª coluna (`th:nth-child(5)` / `td:nth-child(5)`) da tabela de Licitações; a coluna DIAS já mostra os dias para vencer.
// 5. **Centralização de colunas:** todo conteúdo da tabela centralizado (`text-align: center`), exceto DESCRIÇÃO (9ª coluna, alinhada à esquerda). Removidos `text-align:right` inline de V. Unit., Qtd, V. Total e Saldo.
// 6. **Confirmação ao excluir ATA:** `excluirAtaLic` agora abre o modal `modalConfirmAta` com botões Cancelar/Excluir, em vez do `confirm()` nativo (que sempre retornava true sem perguntar realmente).
// 7. **Tamanhos de modais diferenciados:** `modalLicItem` (Adicionar Item) e `modalLicEditar` (Editar Item) com `width: 65%` + `max-width: 1100px`; `modalConfirmAta` (Excluir ATA) e `modalLicExcluir` (Excluir Item) com `max-width: 480px`.
// 8. **Fornecedor gravado na Nova Ata:** em `confirmarAtaFront`, o fornecedor selecionado no workspace (`#licFornecedor`) é aplicado a todos os itens que não tenham fornecedor definido antes de salvar o lote.
// 9. **Coluna Marca na tabela Itens da Ata:** removida coluna FORNECEDOR (já no cabeçalho do workspace); mantida coluna MARCA com largura fixa (`table-layout: fixed`, `width: 12%`, `min-width: 100px`, `!important`) para garantir visibilidade.
//
// > ⚠️ **Pendente validação:** a coluna MARCA ainda não foi confirmada visualmente no deploy. Continuar amanhã.
//
// ## Definição de pronto (por item)
//
// - Código alterado e publicado em nova versão.
// - `diagnosticarSistema()` sem falhas (avisos justificados).
// - Fluxo afetado testado manualmente + PDF gerado quando aplicável.
// - **Suíte executada no editor com o total real registrado** — nunca declarar
//   verde sem execução (a contagem esperada no papel não é evidência).
// - Item marcado `[x]`, histórico atualizado, `sigasMemory.js` regenerado.
// - `Agents.js` e contratos de `diagnosticos.js` atualizados no mesmo ciclo.
// - **Guarda da regra de não-regressão correspondente ativa e passando.**
