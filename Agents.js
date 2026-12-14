// === INICIO DO AGENTS_SIGAS v5.64 ==========================================
//
// # SIGAS — Documento Mestre de Configuração, Arquitetura e Continuidade
//
// ## 📁 REORGANIZAÇÃO DO REPOSITÓRIO — 03/12/2026 (v5.59)...
//
// A documentação histórica foi movida para `documentacao/` com `git mv`:
// `checkpoints/`, `relatorios/`, `prompts/`, `consultas/` e `artefatos/`.
// Scripts locais sem relação com o Apps Script foram para `scripts/legado/`.
// O projeto-modelo clonado foi para `projetos/modelSistemPerformance/`.
// **Nada foi apagado.** Os 19 arquivos do contrato do clasp continuam na raiz
// (o `.clasp.json` usa `skipSubdirectories: true`) e `sigasMemory.js` segue
// sendo gerado por `gerar-espelho-memoria.ps1` a partir de `sigasMemory.md`.
// Todas as referências de caminho neste documento e nos demais docs foram
// atualizadas. Mapa completo: `documentacao/LEIA-ME.md`.
//
// **VALORES CORRENTES (autoritativos — o restante do documento é histórico de ciclo):**
// - Refatoração visual da aba Processos (14/12, deploy manual @639): cabeçalho do
//   workspace fica só com dados comuns; Item/Descrição, BR, Licitações, ata,
//   validade, fornecedor, AUTONOMIA, QTD e Código Único ficam no modal exclusivo
//   `modalProcItem`. Novo processo permite acumular vários itens; edição carrega
//   o conjunto e abre cada item preenchido, atualizando apenas a QTD no snapshot.
//   Modal original de Recebimento restaurado/preservado. Select2 usa
//   `dropdownParent: #modalProcItem`; anos usados pelo backend seguem ocultos.
//   Contrato UI atualizado; PROC-01 passa a v1.46 (52 casos). Ainda pendem
//   suíte no editor, diagnóstico, navegador e smoke. O proprietário publicou
//   manualmente para teste: deployment `AKfycbzoIYWtmSNN1a1Ub7jpOcEJ-jiWXFL-YXHa87DjwhHyrxJKKk6LzCGmIwtTvu87E5G2Iw`
//   em @639 (`clasp deployments`). Validacao local: node --check 11/11 JS,
//   git diff --check limpo e escopo clasp 19/19. Editor, navegador e smoke pendentes.
// - Deploy anterior: **@616** (10/12) — aba Processos COMPLETA no padrão do
//   sistema (commit `c4f5019`): 6 cards clicáveis + filter-bar + tbl-wrap + workspace
//   + backend CRUD em BDPROCESSOS (colunas 0..21; STATUS OF/23..58 preservados).
//   Anteriormente era dev-placeholder sem JS. Card de menu fantasma removido.
//   Smoke 8/8 PASSOU; 53 IDs no contrato; guards OK. Rollback = 603.
// - Ajustes finos da aba Processos IMPLEMENTADOS LOCALMENTE (10/12, SEM deploy):
//   ano padrão dinâmico (ano atual via `new Date().getFullYear()`), 3 caixas
//   independentes — tramitação `ARQUIVADO` × `COL_PA_STATUSFINAL` (58)
//   `ARQUIVADO` × status geral `CANCELADO` (ocultos por padrão; cards sobre a
//   base filtrada), filtro EMPENHO, botões à direita, Select2 no Item/Descrição
//   (`dropdownParent: #modalProcItem`) e múltiplos itens como 1 linha/item via
//   `salvarProcessoAquisicaoLote` (validação prévia; edição preserva STATUS OF e
//   23..58, inclusive a col. 58; leitura da 58 em faixa esparsa de 1 coluna).
//   Decisões do proprietário (10/12): tramitação só `ARQUIVADO` (o legado
//   `ARQUIVAR` do select NÃO conta na caixa) e itens = várias linhas (sem
//   mudança de schema; OFs/Recebimento intactos).
// - Retomada 14/12 (incluída no deploy manual @639): as 3 pendências da revisão de 10/12
//   foram corrigidas: (1) `btnLimparProc` restaura o ano atual via
//   `_procAnoAtualPadrao` (não zera `fProcAno`; demais filtros/caixas/cards
//   seguem o padrão); (2) `buscarProcessoAquisicaoPorId` devolve TODOS os itens
//   do mesmo processo agrupados APENAS por `nProcesso` (trim+upper; o número
//   embute o ano, ex.: `5800.0000.2026`; chave vazia NÃO agrupa) e
//   `editarProcesso` carrega `r.itens`, mantendo os campos comuns coerentes;
//   (3) `salvarProcessoAquisicaoLote` NÃO é atômico: usa
//   `_gravarProcessoLoteComRollback` (snapshot + restauração das edições e
//   remoção das linhas novas em falha parcial), sem tocar STATUS OF (22) nem
//   23..58; rollback best-effort e auditado. Suíte **v1.44** (`PROC-01`
//   estendido + `PROC-02` de rollback) + NAV-11.
//   O deploy @639 foi feito manualmente pelo proprietário para teste.
// - Validação local 14/12: `node --check` + harness com código real 18/18
//   (agrupamento/limpar/edição) + suíte `PROC-01` 27/27 e `PROC-02` 8/8.
//   Suíte real no editor, diagnóstico v4.25, navegador e smoke seguem pendentes;
//   publicação @639 registrada, validação funcional ainda não confirmada.
// - Ajustes finos 2 da aba Processos (14/12, LOCAL, SEM deploy): Código Único
//   com OF de 4 dígitos com zeros (frontend + servidor; sequência = 1º grupo
//   numérico da OF, ex.: `0526/2026` → `0526`); AUTONOMIA em
//   `COL_PA_PRIORIDADE` vinda da CMM (col. 26) pelo Código BR (LISTA ITEMS
//   col. 0 → CMM col. 1; sem correspondência mantém o enviado, nada inventado;
//   aplicada em opções, busca/edição, salvar individual e lote por item);
//   card PROCESSOS FINALIZADOS só com `COL_PA_DATAFINENT` (49) preenchida;
//   card ÚLTIMA OF com a maior sequência numérica da OF no ano filtrado
//   (rótulo com zeros/sufixo; sem OF no ano = `—`); filtros já dinâmicos
//   (debounce 300ms em texto/empenho + change em selects/caixas). Suíte
//   **v1.45** (`PROC-01` estendido, 33 `_assert` no fonte) + **NAV-12**;
//   runner/navegador **v1.5**; diagnóstico segue v4.25/119 (sem função nova).
//   ⚠️ PENDÊNCIA: colisões de `nProcesso` entre CCUSTOs distintos na base
//   real NÃO verificadas (sem acesso de leitura à planilha neste ambiente) —
//   o agrupamento por `nProcesso` segue a decisão de 14/12 até essa leitura.
// - Deploy de produção: **@603** (09/12) — lupa de Consulta Anvisa ao lado do campo
//   Anvisa no Recebimento (commit `862eb17`). 1 resultado -> PDF direto; >1 -> modal
//   com lista; 0 -> aviso. Botão antigo do modal permanece. Validado ao vivo: PDF
//   `SIGAS_Anvisa_10378330022_20261209_0839.pdf` baixado; smoke 8/8 PASSOU.
//   @602 = ajuste manual do botão "Consultar" (CSS `.btn-filter`, commit `a8451b1`);
//   @601 = botão "Consulta Anvisa" no HTML estático do `recWorkspace` (`abdc12d`).
//   ⚠️ TODO deploy deve ser precedido de `clasp push --force` (version/deploy NÃO enviam arquivos).
//   Rollback = 602. Detalhes em `sigasMemory.md` § 09/12.
// - Push do clasp: **19 arquivos** (R6 em `sigasMemory.md` corrigida em 03/12).
// - Suíte: `TESTES_VERSAO` **v1.46**, catálogo **52 casos** (`testeSistema.js`):
//   `PROC-01` estendido (2º lote) + `PROC-02` (confirmado por eval de `testesCatalogo_()`).
// - Diagnóstico: **v4.25**, 28 testes, contrato de **119 funções** (`diagnosticos.js`).
// - `Agents.js` **v5.64**. Números diferentes na tabela/rodapé abaixo são históricos.
//
// ## 📌 REGRA DE SINCRONIZAÇÃO — 04/12/2026 (OBRIGATÓRIA)
//
// Toda mudança de estado (item concluído, versão, contagem, deploy, próximo
// passo) DEVE ser refletida no MESMO commit em todas as fontes que a citam:
// `Agents.js` (esta fonte de verdade), `sigasMemory.md` (memória canônica),
// `sigasMemory.js` (espelho — REGENERADO por `gerar-espelho-memoria.ps1`,
// NUNCA editado à mão), `README.md`, `AGENTS.md` e o checkpoint mais recente.
// **Antes de declarar algo como "pendente" ou "não implementado", CONFERIR O
// CÓDIGO REAL.** Texto histórico desatualizado NÃO é fonte de verdade.
// Divergência entre fontes é DEFEITO DE DOCUMENTAÇÃO, não interpretação.
// Validação: `node --check` + `git diff --check` + `verificar-escopo-clasp.ps1`.
//
// > Fonte de verdade do projeto. Este documento deve ser atualizado no mesmo
// > commit de qualquer mudança de regra, contrato, estrutura de dados, fluxo,
// > diagnóstico ou comportamento protegido.
// >
// > Regra de segurança: a IA deve consultar este documento antes de propor ou
// > aplicar alterações. Se houver conflito entre este documento, o código e
// > uma mensagem recente, a alteração não deve ser presumida: o conflito deve
// > ser identificado e confirmado pelo proprietário.
// > REGRA DE LEITURA: Você vai ler os anexos e textos enviados linha por linha,
// > caractere por caractere. Nunca vai deduzir ou imaginar nada, pois os backups
// > e cópias que envio dos arquivos são copiados diretamente do Apps Script — portanto,
// > são exatamente o código que está rodando naquele momento.
//
// --------------------------------------------------------------------------
//
// ## 🛑 PONTO DE PARADA — 19/11/2026 (retomada — HISTÓRICO)
//
// Tudo concluído, validado e publicado em @581: suíte 49 casos · 801/801,
// diagnóstico 24/4/0, smoke /exec 8/8 + D1, Git <-> @HEAD 18/18 SHA-256.
// Fonte de retomada: documentacao/checkpoints/CHECKPOINT_CONTINUIDADE_EXPANSAO_LIC_2026-11-19.md
// (decisões, lotes, contratos, rollback e análise do pré-carregamento híbrido).
// ⚠️ ATUALIZAÇÃO 24/11/2026: o pré-carregamento híbrido NÃO está mais pendente —
// Fase 3 concluída em `moduloLicitados.html` (cache __moduloCache TTL 60s, fila
// recebidos→recebimento→itens em requestIdleCallback, invalidação em 15 escritas)
// e Fase 4 estendida a `moduloUsuarios.html`/`moduloFornecedores.html` (cache +
// paginação). Ver `sigasMemory.md:413-432` e os checkpoints FASE3/FASE4.
//
// ## 🚧 CORREÇÃO VISUAL DO CARD DE VALIDADE (19/11/2026)
//
// Formulário em coluna (Status/Retorno em campos .fc de largura total e
// botões .btn-primary/.btn-danger em lic-btn-row), coluna do card reduzida.
// Suíte v1.42. VALIDADO: 49 casos · 801/801 · 0 falhas + D1 (24/4/0).
//
// ## 🚧 UX-2 DA EXPANSÃO (19/11/2026)
//
// Processos ordenados por pendência desc (zero por último, desempate por
// Nº Processo) no lote e no clique. Card de validade moderno. Novo card AÇÕES
// (3ª coluna) com QTD × V. Unit. calculado em 2 casas e botão SOLICITAR sem
// funcionalidade (aviso). Filtro "Exibir Vencidos" (cancelados sempre visíveis;
// card prevalece sobre o checkbox). Todos os cards do topo de Licitações
// clicáveis. Suíte v1.41, 49 casos. VALIDADO: 49 casos · 801/801 · 0 falhas
// + D1 (24/4/0). LICIT-02 (prorrogação) segue 11/11 inalterado.
//
// ## ✅ REFINO VISUAL/UX DA EXPANSÃO (19/11/2026)
//
// Cards modernos (gradiente, borda por pendência, KPIs e selo de status),
// pré-carga em lote via obterDetalhesLicacoes (1 leitura por aba, cache no
// cliente => clique sem servidor), HISTÓRICO completo e texto do estado vazio
// "Nenhum Processo encontrado!". Contrato 107 -> 108, suíte v1.40, 49 casos.
// VALIDADO: 49 casos · 795/795 · 0 falhas; D1 24/4/0 (diagnóstico estável).
// Robô corrigido: D1 com chave ok duplicada e rotulo textual (OK/AVISO/FALHA).
//
// ## 🚧 L3/L4 IMPLEMENTADOS (19/11/2026) — EXPANSÃO + CRUD
//
// renderLicitacoes ganha linha clicável + acordeão (uma por vez) com cards
// de processos (rótulo HISTÓRICO) e de validade (status/dias/ações). CRUD
// salvarControleProrrogacao/excluirControleProrrogacao: lock, guard, log,
// somente BdProrrogAta. Contrato 105 -> 107; ui_contratos +5 IDs.
// Teste LIC-06, suíte v1.39, 48 casos. VALIDADO: 48 casos · 783/783 · 0 falhas
// + D1 (24/4/0). LICIT-02 (prorrogação) segue 11/11 inalterado.
//
// ## 🚧 L2 IMPLEMENTADO (19/11/2026) — CONTROLE DE VALIDADE DA ATA
//
// `listarControleProrrogacao(codigo, diasVencer, token)` lê SOMENTE
// BdProrrogAta (já existente; ABA_BDPRORROGATA + COL_PR_* 0..5 no config).
// Status >90 => VALIDA, <=90 => Solicitar Prorrogação; gravado prevalece;
// DIAS dinâmico ate Aceita/Rejeitada e congelado depois. Contrato 104 -> 105.
// Teste LIC-05, suíte v1.38, 47 casos. VALIDADO: 47 casos · 768/768 · 0 falhas
// + D1 (24/4/0). LICIT-02 (prorrogação) segue 11/11 inalterado.
//
// ## 🚧 L1 IMPLEMENTADO (19/11/2026) — LEITURA DE PROCESSOS DA ATA
//
// Nova `obterProcessosDaAta(codigo, token)` (mdlicitados.js): 2 faixas de
// BDPROCESSOS, matriz esparsa, filtros STATUS GERAL != CANCELADO e TRAMITADO,
// payload de 6 campos. Paralela: não toca listarLicitacoes/prorrogarAta/saldos.
// Contratos: config.js + diagnosticos.js (grupo licitacoes, 103 -> 104).
// Teste LIC-04, suíte v1.37, catálogo 46 casos. VALIDADO: 46 casos · 754/754
// · 0 falhas + D1 (24/4/0). AMB-01 ajustado para 104 funções no contrato.
// LICIT-02 (prorrogação) segue 11/11 inalterado.
//
// ## 📌 RETOMADA 19/11/2026 — EXPANSÃO DE LICITAÇÕES + BdProrrogAta
//
// Planejamento fechado, NENHUM código funcional alterado. Fonte completa:
// documentacao/checkpoints/CHECKPOINT_CONTINUIDADE_LIC_EXPANSAO_2026-11-18.md (decisões, imagens em
// modelos/, âncoras, garantias de não-regressão, lotes L1–L5, 7 dúvidas).
// Regras duras: só BdProrrogAta é interagida (já existe); prorrogarAta, saldos
// e todas as abas intocados; >90 dias => VALIDA, <=90 => Solicitar Prorrogação;
// status terminal congela DIAS. Começar por L1 após as respostas do §6.
//
// ## ✅ SUÍTE 100 % AUTOMATIZADA (18/11/2026) — SEM PASSO MANUAL
//
// Robô ganhou `--canonico`: chama testarSistemaCompleto() DIRETO pelo bridge.
// A chamada única estoura o limite de 6 min do Apps Script (medido), então o
// modo cai AUTOMATICAMENTE para o runner fatiado (--suite), que executa o MESMO
// catálogo v1.36. Evidência: 2026-11-18-canonico-fallback2 → 45 casos ·
// 737/737 · 0 falhas. Comando: node smoke-p1-1\robo-smoke.mjs --canonico.
// Nenhuma validação de suíte no editor é mais necessária.
//
// ## ✅ PROMOVIDO — PRODUÇÃO @574 (18/11/2026) — SINCRONIZAÇÃO FINAL
//
// `clasp version` 571 criada do @HEAD (18/18 SHA-256 idênticos ao Git) e
// deployment de produção AKfycbwgfTogb7m-… movido de @570 → @571 (código),
// @572, @573 e @574 (somente docs/comments) — código idêntico em todas,
// mesma URL /exec. A @574 é o estado final: Git HEAD == @HEAD == produção,
// 18/18 SHA-256. Rollback = versionNumber 570.
// Gates: suíte do robô no web app 45 casos · 737/737 · 0 falhas (v1.36);
// diagnóstico D1 24 ok / 4 avisos / 0 falhas; smoke /dev 8/8 + D1; smoke
// /exec @571 8/8 + D1. No ar: P1-2, P1-3, C28, C29. A5 rejeitado por medição
// real (6183 ms leitura completa × 6788 ms 7 faixas) e revertido.
//
// ## ✅ CONTINUIDADE 18/11/2026 — PERFORMANCE (5 lotes implementados localmente)
//
// Autorização do proprietário em 18/11/2026 para concluir TODOS os ajustes de
// performance pendentes, inclusive reverter decisões registradas (A5) e
// promover ao deploy após validação. Lotes executados nesta sessão (commits
// 1a9bf5b, 464ce49, 9193bfb, 7920eff, 4ac8a74):
//
//   • P1-2 — ESCRITA EM LOTE (`mdlicitados.js`): validação atômica de todo o
//     lote, cálculo em memória, 1 setValues em BDCAD-REC + 3 em BDPROCESSOS.
//     Prova VM: payload idêntico; 18 → 5 chamadas de gravação. Teste ESCRITA-01.
//   • P1-3 — FOTOS (`uteis.js`): getThumbnail() antes de getBlob() nas listas,
//     forcarOriginal no preview, MIME allowlist + magic bytes + 2 MB no upload.
//     Prova VM: original não é baixado; MIME inválido/>2 MB barrados sem Drive.
//     Teste FOTO-02.
//   • C28 — LOGS (`mdusuarios.js`): _janelaLogs_ lê só as últimas 2000 linhas
//     (2 getRange, sem getDataRange) com filtro de 365 dias no payload.
//     Prova VM: 5000 → 1990 linhas no payload, formato preservado. Teste LOGS-02.
//   • C29 — PAGINAÇÃO (`moduloLicitados.html`): renderTabela renderiza 1000
//     linhas por página, controles locais (zero google.script.run). Page size
//     1000 mantém o filtro padrão de 621 linhas — smoke V1/V2 inalterado.
//     Prova VM: 621/1000/1000/41 <tr>, zero chamadas ao servidor. Teste PAGINACAO-01.
//   • A5 (reaberto) — REJEITADO NOVAMENTE: 21 colunas em 7 faixas com matriz
//     esparsa deram payload idêntico e −64 % de células, mas o probe real no
//     Web App (--probe --reps 3) mostrou 6183/6815/6304 ms na leitura completa
//     contra 6788/10243/10284 ms nas 7 faixas. Código, teste LEIT-03 e erro
//     E_A5_SELETIVA removidos; listarRecebimentos volta a getDataRange().
//     A5 NÃO deve ser reaberto sem medição de TEMPO (não de células).
//
// Suíte: TESTES_VERSAO v1.36, catálogo 41 → 45 casos, contrato de públicas 103.
// Nenhuma função pública nova ⇒ config.js/diagnosticos.js intocados.
// Gates PENDENTES (não executáveis por IA): testarSistemaCompleto() no editor
// (esperado 46 casos), diagnosticarSistema() v4.24, NAV no /dev e robô smoke
// V1–V8. Só depois deles: clasp version/update-deployment (produção @570).
// P2 (SPA no iframe / agregação no servidor) fica FORA deste lote: é
// replanejamento opcional (§5 do relatório de performance) e exige ciclo
// próprio com validação de navegação/auth — não é "ajuste pendente".
//
// ## Estado de continuidade confirmado em 12/11/2026
//
// A fumaça pós-deploy da produção (`@559`) foi executada pelo proprietário sem
// divergências observadas: login, menu/avatar, três módulos, PDFs, watchdog,
// logout/F5 e console. O ciclo P0-1..P0-6 está operacionalmente encerrado.
// Ciclo P1-1 (leitura por colunas e paginação) **iniciado — sub-lote A0
// concluído, enviado ao `@HEAD` e VALIDADO NO EDITOR em 12/11/2026**:
// foi removido o código morto que o commit `1dce3fc` (05/11/2026) deixou
// dentro de `listarRegistrosLicitados` (referenciava `parametros` e
// `_obterDoCacheLeitura`, que não existem no workspace). O bloco era
// **inalcançável** (dentro do ramo `if (!sh)`) — não havia regressão em
// produção; o risco era latente (uma reindentação transformaria o
// `ReferenceError` em erro ativo que devolve lista vazia em silêncio).
// Validação real: `testarSistemaCompleto()` v1.25 → **39 casos · 666
// asserções · 665 OK · 1 falha** (a falha era **do próprio caso de teste**,
// corrigido na v1.26) · `diagnosticarSistema()` v4.24 → **24 ok / 4 avisos /
// 0 falhas** (os mesmos 4 avisos de dados) · equivalência HEAD × corrigido
// byte a byte · `LEIT-01` detecta o resíduo e passa 20/20 nos DOIS contextos
// de runtime (Web App e editor).
//
// **Volumes REAIS medidos no editor (12/11/2026)** — corrigem as estimativas
// do diagnóstico: BDPROCESSOS tem **3.991 linhas** (não ~1.190: "1,19 mil"
// era o subconjunto SEM Nº de OF = **1.193**), BDCAD-REC **3.041**,
// BDFORNECEDORES **466**, LOGS **856**, LOGIN **9**, SESSOES **30**.
// `listarRegistrosLicitados` lê **286.443 células** (não 121.632) e a aba
// Recebidos lê **329.017** na abertura. O **A1 conservador** projeta
// **−77,9 %** na função e **−68,7 %** na aba Recebidos.
// ⚠️ **Essas % são PROJEÇÃO DE LEITURA, não ganho de tempo** (decisão do
// proprietário, 12/11/2026): o tempo só existe depois de medido no editor.
// Por isso a suíte **v1.27** acrescenta ao caso `LEIT-01` um **probe de
// tempo** (`⏱️ P1-1 — TEMPO DE LEITURA ...`, sem alterar a contagem de
// asserções — segue 666) que serve de **linha de base antes do A1** e de
// comparação depois dele.
//
// **A0 FECHADO** (13/11/2026): suíte **666/666 e 0 falhas** no editor
// (testarSistemaCompleto(), v1.27, 328,07s) + diagnóstico v4.24 → **24 ok /
// 4 avisos / 0 falhas** (os mesmos 4 avisos de dados). Linha de base do
// tempo do A1 (probe LEIT-01): listarRegistrosLicitados: **8781 ms**,
// filtrarRegistrosLicitados: **9599 ms**, registros: **3041**, payload:
// **1199704 bytes**. O A1 conservador está **LIBERADO**: deve preservar as
// expressões `d[i][COL_*]`, usar faixas iniciadas na coluna 1 e **não**
// incluir A5, paginação nem alteração de payload.
//
// **A1 aplicado LOCALMENTE em 13/11/2026 — pendente de validação no editor:**
// faixas iniciadas na coluna 1 em `listarRegistrosLicitados` (BDPROCESSOS:
// `getRange(2, 1, ultimaProc - 1, larguraProc)` com largura
// `Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1`; BDLICITAÇÕES:
// `getRange(2, 1, ultimaLic - 1, larguraLic)` com largura
// `COL_LIC_CLASSIFICACAO + 1`); guardas `ultima < 2` e
// `getMaxColumns() < largura` (fallback `getDataRange()`); BDCAD-REC mantido
// com `getDataRange()`; índices `d[i][COL_*]` intocados; payload, assinatura
// de chamada e `config.js` inalterados. `testeSistema.js` **v1.28** traz o
// caso **LEIT-02** (catálogo **40 casos**); **v1.29** corrige o único assert
// estático errado dele (o literal `BDCAD-REC` não existe no fonte — usa
// `ABA_BDCAD_REC`; agora exige `ABA_BDCAD_REC` + `var d =
// sh.getDataRange().getValues()`). A1 **enviado ao @HEAD** (commit
// `659ac7f`, 18/18 às 12:25:10; 18/18 SHA-256 Git↔@HEAD; produção **@559**
// intocada). Editor 12:30:35 (@HEAD v1.28): **683/684** — única falha = o
// assert do LEIT-02 (17/18; funcionais 3/3 OK); LEIT-01 20/20 · probe
// **8128 ms** (vs 8781 ms na base) · `filtrarRegistrosLicitados` 6875 ms ·
// payload idêntico (1.199.704 bytes) · 103/103. Robô 15:32: V1–V4, V6, V7 ✅;
// **V5 ❌** (badge "0 de 3041" + `vazio=true`; a "1 linha" era o `<tr>`
// placeholder — bug do robô, corrigido para aceitar `vazio`); **V8 ❌** (timeout
// 90 s; jsPDF via CDN/sandbox — **passou 3× após o push**; sem evidência de
// regressão do A1). **Robô 15:45 (`relatorios\2026-11-13T15-45-37`): 8/8
// PASSOU** — V5 ✅ 20,6 s · **V8 ✅ 2,1 s** (PDF `SIGAS_Recebidos_20261113_1246.pdf`,
// 9.307.325 bytes, assinatura `%PDF`) → falha das 15:32 era transitória.
// **v1.29 commitada localmente (`b3b8539`); `clasp push` do @HEAD NÃO
// autorizado ainda. Pendente para o fechamento do A1:** autorização do push
// da v1.29 → suíte no editor (esperado **40 casos · 684/684**, anotar probe
// LEIT-01) → robô `--suite` (684/684) → registro final e commit de fecho.
//
// **v1.29 enviada ao @HEAD em 16/11/2026 (07:57:54)** — `clasp push --force`,
// **18 arquivos**, escopo 18/18 conferido antes. Verificação por `clasp pull`
// em pasta temporária: **18/18 SHA-256 idênticos**, `TESTES_VERSAO = 'v1.29'`.
// Backup local dos 18 arquivos antes do push. Produção segue **@559**.
// Pendente: suíte no editor (esperado **40 casos · 684/684**) + robô `--suite`.
//
// **C30 enviado ao @HEAD em 16/11/2026 (08:14:32) — pendente de validação:**
// o filtro de data deixou de voltar ao servidor. `aplicarFiltros` chamava
// `filtrarRegistrosLicitados` sempre que havia data (uma SEGUNDA leitura da
// planilha, ~7–11 s por clique) mesmo com `allRegistros` completo no cliente.
// Agora `aplicarFiltrosCliente` recebe `fDi/fDf` e aplica
// `filtrarPorDataCliente` sobre `recebEm` com parse local (`_dataFiltroCliente`,
// sem UTC) e limites 00:00:00.000 / 23:59:59.999 — mesmos do servidor.
// `filtrarRegistrosLicitados` **continua público** (contrato). `testeSistema.js`
// **v1.30**: caso **FILTRO-01** (estático, lê o HTML real) + código
// `E_FILTRO_DATA`; catálogo **41 casos**; contrato de públicas segue **103**.
// `testesRunner.js` expõe as duas fontes e `testesNavegador.html` **v1.3** traz
// o caso **NAV-10** (runtime: parse local, limites do dia, registro sem data
// fora de intervalo, lista original intocada). Fecha o **P1-1** (A1 + C30).
// **Push do v1.30 em 16/11/2026 (08:14:32):** 18 arquivos; `clasp pull` em
// pasta temporária → **18/18 SHA-256 idênticos**, `TESTES_VERSAO='v1.30'`,
// `TESTES_RUNNER_VERSAO='v1.3'`, NAV-10 e `filtrarPorDataCliente` no remoto;
// produção **@559** intocada. **Decisão do proprietário:** validar A1 + C30
// numa **única suíte** no @HEAD v1.30 (esperado **41 casos · 695 asserções**;
// o A1 já tinha os 3 asserts funcionais verdes na v1.28).
//
// **P1-1 VALIDADO (16/11/2026) — A1 + C30 verdes, produção ainda @559:**
// (1) **suíte no editor** às 08:27:45→08:31:38: `testarSistemaCompleto()`
// **v1.30 → 41 casos · 695/695 · 0 falhas · 233,14 s · cobertura 103/103**,
// com `FILTRO-01` 11/11, `LEIT-02` 18/18, `LEIT-01` 20/20, `RUN-01` 79/79 e
// probe do A1 `listarRegistrosLicitados` **5340 ms** (base 8781, **−39,2 %**)
// e `filtrarRegistrosLicitados` **5036 ms** (base 9599, **−47,5 %**), payload
// **1.199.704 bytes idêntico**;
// (2) **robô V1–V8 no `/dev`** às 11:42:59→11:43:37: **8/8**, e o V5 foi
// reescrito para provar o **caminho do cliente** — `c30NoFrame`
// `{filtrarPorDataCliente:true, _dataFiltroCliente:true}`, `hookViuChamada:
// false`, **zero** `filtrarRegistrosLicitados` e V5 em **1.756 ms** (antes
// 9.468 ms com 3 idas ao servidor). O run anterior (10:57) era **página
// velha em cache** e não provava nada: o robô passou a desligar o cache HTTP
// na sessão e nos OOPIFs e a pôr `&_cb=` na URL do módulo;
// (3) **robô `--suite`** às 11:46:54→11:53:49, no **web app** (sem o bypass do
// proprietário), em **cópia isolada descartada**: **41 casos · 695/695 · 0
// falhas · 414,34 s** — este é o **proxy repetível** do P1-1;
// (4) `clasp push` do espelho da memória e conferência final: **18/18
// SHA-256 idênticos** ao `@HEAD`. **Nenhum deploy foi feito: produção
// continua `@559`** (`AKfycbwgfTogb7m-eCGIJ4VSZtm9E3btdOWkeZcKIMDRJaZVtEzFvrfs9RC2E7HHvCpurHJ-OA`).
//
// **P1-1 PROMOVIDO PARA PRODUÇÃO — VERSÃO 560 (17/11/2026):** os três gates
// foram cumpridos e o deployment de produção foi movido de `@559` para `@560`
// (mesma URL `/exec`, mesma configuração `ANYONE`/`USER_ACCESSING`). Evidências
// do dia:
//   (1) **NAV (10 casos)** na tela de Testes: `Navegador: 106/106 asserções`,
//       `NAV-10` **10/10** (`E_FILTRO_DATA`) e cobertura da tela **100 %**;
//   (2) **`diagnosticarSistema()` v4.24**: **24 ok / 4 avisos / 0 falhas**
//       (os mesmos 4 avisos de dados) e `leit_guard` OK;
//   (3) **suíte no editor v1.30** às 07:33: **41 casos · 695/695 · 0 falhas ·
//       245,66 s · cobertura 103/103** (`FILTRO-01` 11/11, `LEIT-02` 18/18,
//       `LEIT-01` 20/20, `RUN-01` 79/79); probe do A1
//       `listarRegistrosLicitados` **6.217 ms** (base 8.781, **−29,2 %**) e
//       `filtrarRegistrosLicitados` **7.120 ms** (base 9.599, **−25,8 %**),
//       payload **1.199.704 bytes idêntico**;
//   (4) **versão 560** criada a partir do `@HEAD` conferido **18/18 SHA-256**,
//       e o **conteúdo da versão 560** reconferido **18/18** contra o
//       workspace; `GET /exec` anônimo devolve **302** para o login Google
//       (publicado, exige sessão).
//
// **Correções de registro (incorporadas):** `NAV-10` tem **10 asserções**
// (não 11) e o total do navegador é **106** (não 107). **Regra nova:** teste
// de navegador roda no `/dev` da implantação **`@HEAD`**
// (`AKfycbygVz44…`); o `/dev` de implantação **versionada** serve o snapshot
// dela — foi isso que produziu o falso "9 casos" na véspera do deploy.
// **Rollback da promoção:** mover o `versionNumber` de volta para **559**.
//
// **Smoke AUTOMATIZADO de produção — PASSOU em 17/11/2026 (17/11, 11:44Z):**
// o robô rodou **V1–V8 contra o `/exec` da versão em produção** (`--exec`) e
// devolveu **8/8 · 0 falhas · 26,04 s** · `ambiente: producao (/exec)` ·
// autenticação por token. Evidências reais: tabela **621 linhas** (13 colunas,
// amostra `0394/2026 · L FERREIRA · 4864/2026 · Ciprofloxacino…`), badge
// **"621 de 3041 registro(s)"**, 4 selects (**264 / 1024 / 4 / 9**), 6 cards
// (**411 OFs · 621 filtrados · 125 fornecedores · 30 pendências · 606
// armazenados · R$ 11,89 mi**), **C30 provado no ar** (`filtrarPorDataCliente`
// e `_dataFiltroCliente` presentes; janela ampla 621 linhas, janela impossível
// **0 de 3041** com tabela vazia; **nenhuma** chamada de filtro ao servidor),
// filtro de texto `3MED` → **5 de 3041** (5 linhas), console com **16 eventos e
// 0 suspeitas**, PDF **9.307.335 bytes** com cabeçalho `%PDF`
// (`SIGAS_Recebidos_20261117_0845.pdf`).
//
// **Três armadilhas descobertas nessa execução (valem para o futuro):**
//   1. o módulo **não lê `?t=`**: o `doGet` valida (C21) e o app **apaga** o
//      parâmetro da URL (`history.replaceState`); a partir daí o token vem de
//      `localStorage.token_sessao`. Num perfil limpo o robô precisa **plantar**
//      o token no storage do app antes de abrir a tela interna — sem isso o app
//      volta para `?page=login` mesmo com token válido;
//   2. `_tokenRotaValido` é **somente leitura** (não faz ping): sessão parada há
//      mais de **20 min** é recusada na ROTA, embora `validarToken` ainda a
//      renove — logo, smoke de produção exige token **fresco**;
//   3. sessão CDP de iframe **destruído** não devolve `Runtime.evaluate` (fica
//      pendurada até o timeout global). O robô agora descarta sessões
//      destacadas, aplica **prazo por sondagem**, trata `alert`/`confirm`
//      automaticamente e tem o modo **`--dump`** (radiografia de frames +
//      `validarToken` no servidor + print).
//
// **Fumaça §3.3 AUTOMATIZADA — PASSOU 12/12 (17/11/2026, 11:57Z):** com
// credenciais em variável de ambiente (nunca no comando nem em arquivo), o robô
// fez o **login real** (`modoAuth: login`) e rodou, além do V1–V8, a fumaça de
// navegação (`--fumaca`): **12/12 · 0 falhas · 95,23 s**. Evidências:
//   - **F1 menu** — nome **"Gestor"**, papel **"Administrador(a)"**, 4 cards
//     (Usuários · Gestão de Licitados · Gestão de Fornecedores · Notificações e
//     Sanções), botão de sair visível, **SIGAS V.1.13.0**; avatar **sem foto**
//     → fallback pelo ícone (comportamento esperado do P0-6, não é falha);
//   - **F2 módulos** — Usuários, Licitados e Fornecedores abrem pelo token, com
//     os títulos corretos e **nenhum** caindo na tela de login;
//   - **F3 watchdog** — `watchdog v2.6 iniciado`, `params servidor
//     {"avisoSeg":20,"validadeHoras":24,"timeoutMin":20}` e
//     `validação inicial valida=true` no console;
//   - **F4 logout** — clicar em "Encerrar Sessão" **limpa** localStorage e
//     sessionStorage e o **token encerrado é recusado pelo gate** ao tentar
//     reabrir `?page=licitados` (volta para o login).
// Depois do F4 o robô refaz o login, para o perfil seguir utilizável.
// **Conferência visual CONFIRMADA PELO PROPRIETÁRIO em 17/11/2026** nos prints
// `smoke-p1-1/relatorios/prod-569/evidencias/F1.png`, `F2.png` e `F4.png`:
// menu/cards/avatar/sair OK, módulo Fornecedores aberto dentro do app (os
// outros 2 comprovados por título no JSON) e tela de login após o logout.
// **§3.3 ENCERRADA — nenhum passo humano restante no ciclo P1-1.**
//
// **P1-1 / A2/A3/A4 PROMOVIDO (17/11/2026):** leitura por faixa de colunas (modo
// conservador, iniciada na coluna 1, largura Math.max(COL_*)+1) aplicada em:
//   • `obterAnosRecebimento` (A2): BDPROCESSOS 59 → **21 colunas** (−64 %) —
//     probe: 5.702 → **3.900 ms** (−31,6 %) — payload idêntico (3 anos).
//   • `_mapLicitacoes` (A3): BDLICITAÇÕES 21 → **5 colunas** (−76 %).
//   • `obterAtasLicitacoes` (A3): BDLICITAÇÕES 21 → **8 colunas** (−62 %) —
//     probe: 9.551 → **6.405 ms** (−32,9 %).
//   • `obterOpcoesLicitacoes` (A4): LISTA_ITEMS (4), BDFORNECEDORES (3/11),
//     BDLICITAÇÕES (2/21) — probe: 6.522 → **4.438 ms** (−31,9 %).
//   • `listarLicitacoes` (A3): mesma leitura completa (payload com somas), ganho
//     real 16.363 → **9.458 ms** (−42,2 %) por cache `_mapLicitacoes` mais leve.
// Todos os índices `d[i][COL_*]` literais intocados; guardas `ultima<2` e
// `getMaxColumns()<largura` (fallback getDataRange). Suíte **41/41 · 696/696**.
// **P1-1 FECHADO**: A1/A2/A3/A4 em produção; **A5 REJEITADO por medição**
// (17/11/2026): `listarRecebimentos` usa colunas 0–57 (largura conservadora
// 58/59, ~1,7 %, sem ganho) e o cache de 5 min (TTL 300 s, invalidação no CRUD)
// nunca acerta: payload **1.455.884 bytes** > limite de **100.000 bytes** do
// `_cacheSet` (ignora silenciosamente). O código do cache foi revertido do
// repositório; a produção voltou ao conteúdo validado na @569 e a @570
// acrescenta só os docs finais (sincronização clasp/git/memória).
// Paginação/limite LOGS fora do ciclo; `USER_DEPLOYING` no backlog do Lote D.
//
// **V1–V8 foram executados À MÃO pelo proprietário em 12/11/2026 e passaram
// todos** — mas, por decisão do mesmo dia, **isso não fecha o critério**: "a
// partir do próximo ciclo, V1–V8 devem ser executados por um robô
// automatizado, com relatório JSON/Markdown, evidências, console, downloads
// de PDF e código de saída de falha. **Não aceitar nova confirmação manual
// como critério único.**" Por isso foi criado o **ROBÔ SMOKE P1-1**
// (`smoke-p1-1/`, fora do push): dirige o Chrome pelo DevTools Protocol, com
// **zero dependência npm**, e produz relatório JSON + Markdown, prints,
// console, PDFs e código de saída. O `/dev` **exige sessão Google** — a 1ª
// execução é `--headed` para autenticar o perfil; depois é automático. **O
// robô serve também para a comparação antes/depois do A1.**
//
// Próximos sub-lotes: **A1 CONCLUÍDO e em produção** (desde a versão 560);
// **A2–A4** em sublotes pequenos, cada um com medição antes/depois. **A5**
// (`listarRecebimentos` em faixas) **REJEITADO em 17/11/2026** — colunas
// 0–57 ⇒ faixa 58/59 (~1,7 %, sem ganho); cache também rejeitado (payload
// 1.455.884 bytes > 100.000 do `_cacheSet`). Paginação (A/B/C) e limite de
// LOGS ficam **fora** do ciclo. Não reabrir P0 nem reutilizar a tentativa
// antiga de P1-1: ela foi revertida por usar `lerRangeAba` inexistente e
// índices incorretos.
// Os quatro avisos do diagnóstico permanecem backlog de dados/conformidade,
// não bloqueios do ciclo fechado.
// A versão efetiva deste documento é **5.63**.
//
// ## 0. Controle do documento
//
// - Projeto: SIGAS — Gestão de Aquisição e Suprimentos de insumos de saúde
// - Documento: AGENTS_SIGAS
// - Versão do documento: 5.59 - **P1-1 FECHADO — código em produção = `570`**
//   (17/11/2026; @566 = A2/A3/A4, @567 = docs, @568 = cache rejeitado e revertido,
//   @569 = conteúdo validado da @567 + A5 rejeitado,
//   **@570 = @569 + docs finais — código idêntico, 18/18 SHA-256**). A1/A2/A3/A4
//   (leitura por faixa a partir da coluna 1) e C30 (filtro de data no cliente,
//   sem segunda leitura) estão **no ar**: versão criada do `@HEAD` 18/18 SHA-256
//   e conteúdo da versão reconferido 18/18 antes do redeploy. Gates: NAV **10
//   casos · 106/106** (`NAV-10` 10/10), diagnóstico **24 ok / 4 avisos / 0
//   falhas** (`leit_guard` OK), suíte **41 casos · 696/696 · 103/103**.
//   Fumaça @569 **12/12** (código idêntico na @570; §3.3 encerrada com a
//   conferência visual dos prints pelo proprietário). **A5 rejeitado por medição**
//   (colunas 0–57 ⇒ faixa 58/59, ~1,7 %; cache 5 min nunca acerta: payload
//   1.455.884 B > 100.000 B do `_cacheSet`) — código revertido. Rollback =
//   `versionNumber` **569** (ou 567, conteúdo validado anterior).
// - 25/11 (limpeza de avisos): `_dtFnOrfas` desconsidera funções contratadas e
//   chamadas por testeSistema.js/testesRunner.js (`obterEmailSessao`,
//   `filtrarRegistrosLicitados`, `testesFinalizar` — falsos positivos; remover
//   quebraria AUT-01/LIC-01/LEIT-01/RUN-01). Contrato C40 aceita os cabeçalhos
//   reais de BDPROCESSOS e `colsExtrasAceitos` para BDLICITAÇÕES (+1) e BDBR
//   (+2). `infra_abas` e `fn_orfas` passaram a OK; restam forn_integ + proc_regras.
// - 25/11 (PRODUÇÃO @583): o proprietário confirmou que as 5 fases (0–4) estavam
//   concluídas e autorizou push + deploy. `clasp version 583` com conteúdo
//   conferido 18/18 SHA-256 (via `clasp pull --versionNumber 583`), deployment
//   `AKfycbwgfTogb7m-...` apontado para @583 na MESMA URL /exec. Rollback = -V 582.
//   Smoke de produção `--exec --diag`: V1–V8 + D1 **9/9**. Entraram: correção de
//   dados BDPROCESSOS + reparo pós-importação, P0-2B e P0-2C (modal ~24 ms).
// - 02/12 (ANVISA-01 v3): consulta 100% server-side, sem extensão e sem
//   credenciais de API. Fonte: Dados Abertos oficiais da Anvisa
//   (dados.anvisa.gov.br), atualizados diariamente pela própria Anvisa.
//   `anvisa.js` baixa os 2 CSVs em pedaços de 5 MB via UrlFetchApp + Range
//   (206, com retry), converte para JSON com os 8 campos e grava no Drive
//   (chaves ANVISA_BASE_MED_ID / ANVISA_BASE_SAU_ID / ANVISA_BASE_ATUALIZADA /
//   ANVISA_BASE_LINHAS). Trigger diário às 05:00 (anvisaConfigurarAtualizacaoDiaria).
//   Base atual validada: 424.137 registros, 60 MB, atualização em 180s.
//   Consulta de verdade validada: registro 1037006910011 -> Prometazina/Teuto;
//   nomeProduto MASCARA -> produtos para saúde. UI: botão "Consulta Anvisa" após
//   "Gerar Relatório", modal com 6 filtros, tabela com data da base e PDF em jsPDF.
//   Sem extensão: qualquer usuário consulta sem instalar nada.
// - 27/11 (P2 ENCERRADO): proprietário optou por manter a navegação completa
//   atual. P2-1 (iframes filhas) foi abortado: USER_ACCESSING perde acesso ao
//   Drive na subiframe; mudanças ficaram em stash histórico, nunca aplicadas.
// - 26/11 (P1-7/8/9): `corrigirDadosImportados` padroniza CANCELADO com entrega
//   parcial para SALDO CANCELADO (backup com 8 colunas); `_numBR` reconhece
//   milhar (`12.731` → 12731) e `V. TOTAL` passa a 2 casas (V. UNIT. mantém 4).
//   Produção @589; suíte 50 casos / 823/823; D1 26 ok / 2 avisos / 0 falhas.
// - 25/11 (P0-2C): `buscarLicitacaoPorId` passa a leitura estreita (coluna A →
//   linha → 21 células) e `_somaProcessosPorCodLicUnico` (2 colunas). No
//   frontend, `_licPreencherSelect` monta o HTML uma vez (era `innerHTML +=`
//   em loop com 1.173 descrições ≈ 4,5 s) e `abrirModalLicEditar` usa abertura
//   otimista com `licAllRows` + confirmação em segundo plano preservando a
//   digitação. `_licPreencher...` ignora cliques em button/a/input no `<tr>`:
//   Editar não expande mais o acordeão. Modal: 11–13 s → ~23 ms medidos no /dev.
// - 25/11 (P0-2B): `obterBootstrapTela(token, pagina)` em `config.js` estende o
//   `_bootstrapApp` do P0-2 (que permanece fechado) às 4 telas com sessão:
//   `menuPrincipal`, `moduloFornecedores`, `moduloUsuarios`, `moduloLicitados`.
//   Uma única chamada devolve versão + parâmetros + validação + usuário;
//   `foto` volta SEMPRE vazia porque o avatar continua adiado pelo P0-6.
//   `pagina` é validada contra `PAGINAS_BOOTSTRAP`. Contrato `core/auth` =
//   111 funções públicas; `CONS-01` cobre fail-closed, pagina inválida,
//   parâmetros e ausência de senha/hash. Watchdog `ping()` preservado.
// - Versão do documento anterior: 5.58 - **P1-1 PROMOVIDO — produção `@566`**
//   (17/11/2026: A2/A3/A4 no ar, 18/18 SHA-256, rollback 559).
// - Versão do documento anterior: 5.57 - **P1-1 FECHADO (A1 + C30) — validado no editor,
//   no `/dev` e pelo robô; produção ainda `@559`** (16/11/2026). A1 (leitura por
//   faixa a partir da coluna 1) e C30 (filtro de data no cliente, sem segunda
//   leitura do servidor) têm evidência real: suíte v1.30 no editor **41 casos ·
//   695/695 · 0 falhas · cobertura 103/103**; robô V1–V8 no `/dev` **8/8** com o
//   V5 provando `c30NoFrame` e **zero** `filtrarRegistrosLicitados` (1.756 ms
//   contra 9.468 ms); robô `--suite` no web app **41 casos · 695/695 · 0 falhas ·
//   414,34 s** em cópia isolada. Probe do A1: **−39,2 %** em
//   `listarRegistrosLicitados` e **−47,5 %** em `filtrarRegistrosLicitados`, com
//   payload de **1.199.704 bytes idêntico**. `@HEAD` conferido **18/18 SHA-256**.
//   **Falta só a promoção**: NAV-10 no navegador → `diagnosticarSistema()` →
//   `clasp version` (560) + `PUT` do deployment, este último **apenas com
//   autorização explícita**. Rollback = voltar `versionNumber` para **559**.
// - Versão do documento anterior: 5.53 - **P1-1 / A0 APLICADO (12/11/2026)** — removido o
//   código morto que o commit `1dce3fc` (05/11/2026) deixou dentro de
//   `listarRegistrosLicitados`: o bloco referenciava `parametros` e
//   `_obterDoCacheLeitura` (nenhum dos dois existe no workspace) e ficou dentro
//   do ramo `if (!sh)` — logo **inalcançável**, sem regressão em produção; o
//   risco era latente (reindentar o guard transformaria o `ReferenceError` em
//   erro ativo que devolve lista vazia em silêncio). `testeSistema.js` v1.25
//   traz o caso **LEIT-01** (20 asserções: estático + fail-closed + payload com
//   as 17 chaves na ordem exata). **Validação real no editor PENDENTE**
//   (suíte v1.25, `diagnosticarSistema()`, `/dev`); **nada enviado nem
//   publicado**. Registro do ciclo anterior, mantido na íntegra:
// - Versão do documento anterior: 5.51 - **P0-5 e P0-6 FECHADOS — validados no editor E no navegador (`/dev`)** (11/11/2026): P0-5 = cache de validação de sessão (`uteis.js` v1.14, chave **por token**, só validação **POSITIVA**, vencimento absoluto e inatividade conferidos **localmente**, TTL **máximo de 60s** com teto absoluto, **renovação da `ULTIMA_ATIVIDADE` a cada 5s** (1 linha + 1 célula, sem reler a aba) e **validação autoritativa forçada a cada 60s**, invalidação no logout e em `_encerrarSessoesAnteriores`, `validarTokenSessao` como **autoridade final** e `_tokenRotaValido` **sem** bypass); P0-6 = **avatar adiado** nas 4 telas que exibem avatar (sinal `sigasTelaPronta` + `requestIdleCallback`: nunca sem token, nunca duplicado, resposta de sessão antiga ignorada, fallback preservado, bloco **idêntico** nas 4 telas). Testes: `SESS-CACHE-01` (75 asserções), `AVATAR-01` (66 asserções), `NAV-09` (navegador, avalia a fonte real); diagnóstico **v4.23** (`cache_sessao` + `avatar_p06`); suíte **v1.23** (37 casos, cobertura 103/103). Validação **local** por harness Node/VM (código real): **0 regressões** vs HEAD (469→542 asserções, mesmas falhas de mock); `node --check` 10/10 JS e 19/20 blocos `<script>` (1 falha pré-existente idêntica no HEAD); `git diff --check` limpo; `clasp push --force` **18/18** em 11/11/2026 09:53:54 (só `@HEAD`/`/dev`). **Validação REAL NO EDITOR (11/11/2026):** `testarSistemaCompleto()` → **646 asserções · 626 OK · 0 falhas · 38 casos · cobertura 103/103 · 275,66s** (2ª execução, v1.24, já inclui o `HTML-01` 20/20; `SESS-CACHE-01` 75/75, `AVATAR-01` 66/66, `RUN-01` 79/79); `validarCacheSessaoP05()` → **75/75 · 0 falhas · 19,01s**; `diagnosticarSistema()` **v4.24 → 24 ok / 4 avisos / 0 falhas** (28 testes), com `cache_sessao`, `avatar_p06` e `html_patch` **ok** (os 4 avisos são de dados conhecidos). **PRODUÇÃO PROMOVIDA em 11/11/2026** (autorização explícita do proprietário): o deployment `AKfycbwgfTogb7m-...` passou da **versão 557** (P0-4) → **558** ("P0-5 + P0-6 fechados") → **559** ("P0-5 + P0-6 fechados — docs do fechamento", o mesmo código com a memória v32 e o Agents v5.47), **mesma URL `/exec`** e mesma configuração `ANYONE`/`USER_ACCESSING`. **O conteúdo servido é byte-a-byte o git HEAD** (SHA-256 de 18/18 arquivos). Antes do PUT, o conteúdo do servidor foi conferido **SHA-256 a SHA-256** com os 18 arquivos do workspace validado (**0 divergentes de 18**). Rollback = reverter o `versionNumber` para **557**. (Lição de API: o PUT de promoção aceita `{"deploymentConfig": {"versionNumber": N}}` — o `{"versionNumber": N}` puro é rejeitado com **400**.) P0-1/P0-2/P0-3/P0-4 fechados. **v5.45 (11/11/2026): corrigido um defeito PRÉ-EXISTENTE que mantinha a tela `?page=testes` travada em "Carregando..."** — um patch colado por engano (commit `0dd0cbe`, 27/10) deixou a linha "+      window.__TT_FONTES = estadoTela.fontesFrontend;" dentro do `<script>` do `telaTestes.html`, derrubando o JavaScript inteiro da tela (SyntaxError) e deixando **nenhum botão funcional**. Removido; os **20 blocos `<script>`** dos 7 HTMLs agora passam no `node --check` (antes 19/20). Rede de segurança nova: caso **`HTML-01`** (20 asserções, guarda de artefato de patch/conflito de merge nos HTMLs e JS) e diagnóstico **v4.24** (`html_patch`). A lição: **rodar `node --check` nos blocos `<script>` dos HTMLs antes de publicar** — o `node --check` nos `.js` não enxerga HTML.
//   Ajustes aplicados em `moduloLicitados.html` (v2.8 mantida): (8) fornecedor do workspace
//   aplicado aos itens sem fornecedor ao salvar Lote da nova ATA; (9) coluna MARCA na tabela
//   "Itens da Ata" com largura fixa (table-layout: fixed, width: 12%, min-width: 100px, !important)
//   para garantir visibilidade; coluna FORNECEDOR removida da tabela (já no cabeçalho do workspace).
//   Pendente: validação visual da coluna MARCA no deploy.
//   A aba **Licitações** (BDLICITAÇÕES) saiu do placeholder e virou tela completa,
//   no padrão das demais: cards 3m/6m (exclusivos, sem vencidos, clicáveis),
//   filtros ao digitar (Ata, Pregão, Fornecedor, Descrição, Cota, Classificação,
//   Consumidor), checkbox "Exibir vencidos" (oculto por padrão), tabela com
//   DIASVENCER numérico ("VENCIDO" quando <= 0), LINK_LIC_ATA com ícone
//   `fa-file-contract`, workspace "Nova Ata" com modal de item (estilo
//   Recebimento), edição individual, prorrogação e exclusão por item/ATA.
//   Contrato da aba: **21 colunas** (COL_LIC_LINK_ATA=20) e nova aba
//   **LISTA ITEMS** (4 colunas, sem ID) para DESCRIÇÃO/CLASSIFICAÇÃO.
//   CODIGO = ATA+LOTEITEM (prorrogado +ID); SITUACAO VÁLIDA/CANCELADA/VALIDA(P);
//   SALDODEATA = QTDLICITADA − Σ QTD dos BDPROCESSOS com o mesmo CODLIC.
//   Editar ATA/LOTEITEM recalcula o CODIGO e propaga BDPROCESSOS.CODLIC no mesmo
//   lock; excluir bloqueia quando há processo vinculado. COLAB escreve;
//   CONVIDADO é somente leitura. A aba passou a ser a **ativa por padrão** no
//   moduloLicitados (antes era Recebidos). Servidor em mdlicitados **v3.2**
//   (BLOCO 8), config **v1.14**, diagnosticos **v4.18** e suíte **v1.19**
//   (LICIT-01..03; previsão 459/459).
//   5.30 (histórico) - TESTES DO NAVEGADOR LIGADOS (27/10/2026).
//   `testesNavegador.html` virou PARTIAL (sem DOCTYPE/html/head/body) e o
//   include em `telaTestes.html` (v1.2) está ATIVO — antes comentado, o botão
//   "Testes do Navegador" respondia "Módulo de navegador não carregado". O
//   partial entrega os helpers puros (espelho de moduloLicitados) e os 8 casos
//   NAV: **80 asserções** (NAV-07 é paridade REAL contra o source extraído do
//   servidor por `_testesFontesFrontend_`, publicado em `window.__TT_FONTES`).
//   O resultado aparece em `#tblNavegadorBody` e é gravado em TESTES_DETALHES
//   por `testesRegistrarResultadosNavegador` (run avulso "NAV-..."). Os
//   auxiliares `_ttStatusIcone/_ttFmtDuracao/_ttPctBarra/_ttMontarCsv` saíram
//   da cópia morta do partial e passaram a viver em telaTestes (usados pelo
//   render e pelo CSV do mapa, testados no NAV-08). `diagnosticos` **v4.17**
//   exige o include ativo, o arquivo como partial e `testesExecutarNavegador()`.
//   Nada de servidor mudou: suíte segue **v1.18** (422/422).
//   FECHAMENTO (27/10/2026): o proprietário confirmou o botão **Ambiente de
//   Testes** na engrenagem e o botão **Testes do Navegador** na tela (?page=testes).
//   Publicado: versão **490** "v1.18 suite 422/422 + testes do navegador 80/80"
//   apontada no deployment de produção `AKfycbw00MZ...` (**@490** — antes servia
//   a versão 487 velha). O `@HEAD` continua servindo o código salvo (`/dev`).
//   5.29 (histórico) - AMBIENTE DE TESTES SAIU DO MENU (engrenagem)
//   (27/10/2026). O card `cardTestes` saiu de menuPrincipal (v2.8) e a entrada
//   passou a ser o botão `btnAbrirTestes` no dialog de Configuração
//   (engrenagem) de moduloUsuarios.html (v3.6), ao lado do PDF de diagnóstico —
//   a engrenagem já é a porta restrita de ADMIN, então as duas ferramentas de
//   ADMIN ficam juntas e o menu fica limpo. O botão nasce oculto e só aparece
//   quando obterDadosUsuarioFromToken devolve ADMIN; abre ?page=testes em nova
//   aba com ?t=token (C21). O ID entrou em ui_contratos (diagnosticos v4.16),
//   então remover o botão passa a ser FALHA de diagnóstico. Nada de servidor
//   mudou (runner/suíte intactos: v1.18, 422/422).
//   5.28 (histórico) - v1.18 VERDE: 422/422 (RUN-01 79/79)
//   (27/10/2026, R14). Execução real no editor (08:40–08:43, 166,27s): **422
//   asserções, 422 OK, 0 falhas**, 31/31 casos PASSOU, teardowns OK. A v1.18
//   corrigiu o typo do TESTE que derrubava o RUN-01 nas v1.16/v1.17 (o runner
//   sempre esteve certo): o módulo do filtro agora vem do catálogo (PARSER-01).
//   5.27 (histórico) - RUN-01: TYPO DO TESTE CORRIGIDO (v1.18): a 2ª execução
//   real da suíte (v1.17) repetiu 11 falhas,
//   todas no RUN-01: o teste filtrava por 'PARSERS_E_FORMATURADORES' (com U) e
//   o catálogo declara 'PARSERS_E_FORMATADORES'. A v1.18 deriva o módulo do
//   catálogo (PARSER-01), asserta o alvo e mantém o runner intacto.
//   5.25 (histórico) - RESTAURAÇÃO DA SUÍTE + FASE 2 CONTROLADA: o commit
//   ffca2c0 (Fase 2) substituiu o `testeSistema.js`
//   v1.11 real por um STUB de 2 casos: `_testesRodarCaso_` marcava tudo PASSOU,
//   a cobertura era fake 100% e `testarAmbiente` devolvia
//   {versao:'TESTE-RAPIDO'} sem `exigirLeitura` — por isso o `diag leit_guard`
//   acusava guard ausente e a tela `?page=testes` abria vazia. Neste ciclo:
//   (1) suíte real restaurada do commit 4198ea1 (v1.15: catálogo, mapa de erros,
//   cobertura 100%, XFAIL/XPASSO/IGNORADO) e bump para **v1.16**; (2) caso
//   **RUN-01** novo cobre o runner fatiado (contrato das 7 funções públicas,
//   guards ADMIN no source, fail-closed real com token falso, contrato do boot e
//   ciclo iniciar→status→fatia→finalizar→limpeza com cópia isolada e chave
//   interna SIGAS_TESTES_ATIVO_TESTE); (3) `testarAmbiente` implementado de
//   verdade em testesRunner.js **v1.1**; (4) contratos 19 escritas / 19 leituras
//   / 9 manutenções e cobertura 82/82; (5) diagnosticos **v4.15** (grupo `testes`
//   no contrato, `ui_contratos` da telaTestes com 21 IDs, `infra_rotas` com
//   testesNavegador); (6) telaTestes.html **v1.1** (CSS `.hidden`, cobertura
//   ligada, versão sem 'vv', progresso e painéis), menuPrincipal **v2.7**,
//   mdlicitados **v3.1** (cabeçalho com a regra C49 no lugar da v2.9 revogada) e
//   VERSAO_SISTEMA **V.1.13.0**; (7) memória e espelho reescritos (v6).
//   Execuções reais no editor (27/10/2026): **v1.16** = 419/408/11 (todas no
//   RUN-01, 65/76; cópia aninhada no fim da suíte) → corrigida na **v1.17**
//   (runner v1.2 reutiliza a cópia) = **421/410/11** (de novo todas no RUN-01,
//   67/78): desta vez `testesIniciar` respondeu "Nenhum caso do catálogo para o
//   modo rapido e módulo PARSERS_E_FORMATURADORES". Causa: **typo do TESTE** —
//   o catálogo declara `PARSERS_E_FORMATADORES` (sem U); o runner estava certo.
//   Correção: **v1.18** deriva o módulo do próprio catálogo (caso PARSER-01) e
//   asserta que o alvo existe. **v1.18 executada em 27/10/2026 08:40–08:43
//   (166,27s): 422 asserções, 422 OK, 0 falhas — RUN-01 79/79. VERDE.**
//   Histórico anterior (resumo): 5.24 - suíte v1.14 verde 330/330 + 2 falsos
//   positivos do diag corrigidos (v4.13); 5.23 - 2 bugs reais achados pela suíte
//   (sniff de PNG com byte assinado, cabeçalho acentuado no
//   diagnosticarReferenciasDuplicadas); 5.22 - cobertura 75/75, 7 casos novos,
//   wrappers do C42 removidos, produção @456; 5.21 - Fase 1 (catálogo); 5.20 -
//   C49 (STATUS EMPENHO decide CANCELADO/SALDO CANCELADO, proc_agreg 505→0);
//   5.19 - 236/236 no editor com C07/C08/C10/C12/C13/C15/C16/C37/C40, C09, C11
//   e C48.
// - Última revisão: 27/10/2026
// - Último ciclo técnico registrado: v1.18 VERDE - execução real no editor
//   (27/10/2026 08:40–08:43, 166,27s): **422 asserções, 422 OK, 0 falhas**,
//   31/31 casos PASSOU, RUN-01 79/79. A v1.18 corrigiu o typo do TESTE que
//   derrubava o RUN-01 (o runner sempre esteve certo): o módulo do filtro vem
//   do catálogo (PARSER-01). Antes: v1.17 - runner v1.2 reutiliza
//   a cópia temporária da suíte em vez de copiar a cópia, e o descarte continua
//   sendo do wrapper (C48 preservado em produção); v1.16 - restauração da suíte
//   real (o arquivo em produção era um stub), RUN-01, testarAmbiente real,
//   contratos 19/19/9, cobertura 82/82 (31 casos), diag v4.15, telaTestes v1.1,
//   config V.1.13.0. HEAD do repositório: fd610e5 (v1.18; este ciclo entra no
//   commit seguinte); antes dele, f93825d = memória pós-queda, 4f01128 = ciclo
//   do RUN-01, 8ec6c76 = memória v6, 77c57e9 = restauração da suíte e 40bbe48 =
//   merge "Fase 2 + C49 preserved".
//   Deploy: `clasp deployments` (27/10/2026) lista 21 e o mais recente é
//   **@490** "v1.18 suite 422/422 + testes do navegador 80/80" — a URL de
//   produção `AKfycbw00MZ...` passa a servir a versão 490 (antes servia a 487
//   velha). O `@HEAD` continua servindo o código salvo (`/dev`).
//   Versões 488 (órfã) e 489 ("v1.18 suite verde 422/422", sem o partial do
//   navegador) ficam no histórico — a produção usa a 490.
// - **Estado do workspace:** "árvore limpa" neste documento = **só os arquivos RASTREADOS**.
//   Na época havia 10 arquivos não rastreados pré-existentes (`.opencode/`,
//   prompts soltos, docs de consulta, `Skill1.0/skill/extracted/`, scripts
//   legados). Em **03/12/2026** eles foram **reorganizados** (sem apagar nada)
//   para `documentacao/prompts/`, `documentacao/consultas/`, `scripts/legado/`,
//   `projetos/`; os que eram rastreados foram movidos com `git mv`. Nenhum
//   arquivo do push do `clasp` saiu da raiz. Ver `documentacao/LEIA-ME.md`.
// - Idioma operacional: português brasileiro
// - Formato da versão Apps Script: arquivo somente com comentários de linha //
// - Política de atualização: não sobrescrever backups datados
//
// ### 0.1 Regra de prioridade
//
// 1. Segurança, legalidade e limitações reais da plataforma.
// 2. Regras de ouro e contratos deste documento.
// 3. Estado e decisões aprovadas do projeto.
// 4. Objetivo da tarefa atual.
// 5. Preferências de estilo e formato.
//
// Se duas instruções tiverem conflito, PARAR, registrar o conflito e pedir
// confirmação. Uma resposta da IA não altera este documento por conta própria.
//
// --------------------------------------------------------------------------
//
// ## 1. Contrato operacional para a IA
//
// Ao trabalhar neste projeto, a IA deve:
//
// 1. Ler as seções relevantes antes de alterar código.
// 2. Não inventar arquivos, funções, IDs, classes, colunas, rotas ou contratos.
// 3. Diferenciar claramente fato observado, inferência, hipótese e proposta.
// 4. Informar quando não tiver acesso ao arquivo, ao ambiente, ao deploy ou ao diagnóstico.
// 5. Procurar uma definição existente antes de criar outra.
// 6. Preservar blocos protegidos e restaurar somente a partir de backup verificável.
// 7. Não considerar uma regra esquecida só porque ela não aparece na mensagem mais recente.
// 8. Não alterar regra, decisão aprovada ou contrato sem autorização explícita.
// 9. Antes de uma alteração relevante, declarar: arquivos afetados, contratos afetados,
//    risco, validação e plano de rollback.
// 10. Depois de uma alteração, atualizar este documento no mesmo commit.
// 11. Em conversa longa, produzir um checkpoint de continuidade antes de prosseguir
//     se houver risco de perda de contexto.
// 12. Entregar código como bloco completo marcado ou arquivo inteiro — nunca como trecho isolado.
// 13. Ler sigasMemory.md (checklist viva) antes de iniciar qualquer correção e
//     atualizá-la no mesmo ciclo, marcando o ID corrigido e o próximo passo.
// 14. Manter sigasMemory.md e o espelho sigasMemory.js sincronizados: o .md é a
//     fonte canônica; o .js (comentários //) é o que viaja pelo clasp.
// 15. Não declarar um item corrigido sem validação real; se não puder validar,
//     registrar como pendente e explicar o que falta.
//
// ### 1.1 Protocolo de conflito
//
// Se a nova solicitação parecer contradizer uma regra ou decisão:
//
//   CONFLITO DETECTADO
//   Regra/decisão afetada:
//   Instrução nova:
//   Consequência técnica:
//   Opções possíveis:
//   Confirmação necessária: sim
//
// ### 1.2 Protocolo de continuidade
//
// Quando a conversa ficar longa, quando um resumo for solicitado ou quando houver
// dúvida sobre o estado, gerar:
//
//   CHECKPOINT DE CONTINUIDADE
//   Versão do documento:
//   Objetivo atual:
//   Regras ativas relevantes:
//   Arquivos e versões:
//   Decisões aprovadas:
//   Hipóteses ainda não confirmadas:
//   Pendências:
//   Riscos/pontos frágeis:
//   Última validação executada:
//   Próxima ação segura:
//   Informações que podem ter sido perdidas:
//
// ### 1.3 Memória de correções (obrigatória)
//
// A memória viva do projeto é o arquivo `sigasMemory.md` (fonte canônica).
// O espelho `sigasMemory.js` contém o mesmo conteúdo em comentários `//` e é o
// arquivo que viaja no clasp, porque o Apps Script não aceita `.md`.
//
// Regras:
//
// 1. Antes de qualquer correção, ler `sigasMemory.md`. Se ele não existir
//    (ex.: após um `clasp pull` limpo), usar `sigasMemory.js` como fonte e
//    recriar o `.md` removendo o prefixo `// ` de cada linha.
// 2. Antes de editar, declarar os itens do checklist que serão tocados.
// 3. Depois da correção validada, marcar `[x]` no item, registrar data/agente
//    no histórico e atualizar o "próximo passo".
// 4. Regenerar `sigasMemory.js` no mesmo ciclo (mesmo conteúdo, linha a linha,
//    prefixado com `// `). Nunca editar o espelho manualmente.
// 5. Se a correção mudar função, aba, coluna, rota, ID ou contrato, atualizar
//    também `diagnosticos.js` e este documento no mesmo commit.
// 6. Item sem validação real permanece pendente; não marcar por suposição.
// 7. R14: todo bug corrigido ganha um teste de regressão em `testeSistema.js`
//    no mesmo ciclo. Se o fluxo não for executável no editor (ex.: manutenção
//    destrutiva), documentar o motivo e cobrir por diagnóstico/contrato; nunca
//    publicar a correção sem teste.
//
// --------------------------------------------------------------------------
//
// ## 2. Estado atual do sistema
//
// ### 2.1 O que o sistema faz hoje
//
// SIGAS é um sistema 100% Google:
//
// - Backend: Google Apps Script V8.
// - Banco: Google Sheets.
// - Frontend: HtmlService em IFRAME.
// - Login por e-mail/senha com três papéis.
// - Autorização server-side em três camadas (C02/C03/C04, 20/10/2026):
//   escritas (exigirSessao + PERMISSAO_COLAB), leituras (exigirLeitura,
//   fail-closed) e manutenções destrutivas (exigirAdminManutencao: token ADMIN
//   ou execução no editor pelo proprietário). O Web App é access:ANYONE —
//   o guard de leitura é o que impede a exposição da planilha.
// - Nenhum hash de senha sai do servidor; obterDadosUsuario(email) removida.
// - Sessão v2.1: timeout configurado por TIMEOUT_INATIVIDADE_MINUTOS=20,
//   validade de 24h, uma sessão ativa com autocura, modal de permanência de 20s,
//   watchdog v2.6 e faxina diária às 05h.
// - Foto de usuário: crop quadrado 320x320 no navegador; coluna FOTO guarda ID
//   do Drive; exibição sempre por Data URL via google.script.run.
// - Menu por papel.
// - Módulo Usuários: CRUD, logs, PDF, PDF diagnóstico e console do diagnóstico
//   (v3.12, opção B — permanece até fechar o dialog).
// - Módulo Licitados: Recebidos, Itens (BDBR + BDBRList), Recebimento, cards,
//   filtros, PDFs e regras de saldo/CANCELADO.
// - Módulo Fornecedores: CRUD operativo, filtro dinâmico, modal de detalhes e
//   PDF proporcional de 11 colunas.
// - DIAGNOSTICOS Suite v4.15: 25 testes; PDF com tabelas estruturadas ordenadas
//   FALHA -> AVISO -> OK; auditoria de cards v2.9 (EXCEDENTE em Entregues +
//   card Saldo Cancelado); leitura de HTML via
//   getRawContent() (sem Apps Script API); `diag_guard` (C46); `infra_rotas`
//   exige o gate C21, proíbe a rota de foto (C18) e conhece telaTestes +
//   testesNavegador; `ui_contratos` cobre os 21 IDs da tela de testes.
// - Ambiente de Testes (Fase 2 aprovada): a suíte do editor
//   (`testarSistemaCompleto`) roda o CATÁLOGO de 31 casos; a TELA
//   `?page=testes` (ADMIN) usa o runner FATIADO de testesRunner.js — 1 caso por
//   chamada, cópia isolada da planilha por execução, histórico em
//   TESTES/TESTES_DETALHES e "forçar limpeza" para runs órfãos.
//
// ### 2.2 Fila atual
//
// - P0 (FECHADO em 25/10/2026): C42 + C47 + **C49**. `proc_agreg` foi de 505 →
//   **0 ❌** com os reparos aplicados (7 linhas com STATUS EMPENHO → CANCELADO;
//   os 6 do C42 corrigidos em 21/10). A régua vigente é o **STATUS EMPENHO**
//   (COL_PA_STATUSEMP, col. 18) com os 4 exemplos canônicos do proprietário:
//   (1) empenho VALIDO + saldo 20 + recebida 80 + pend 0 → ENTREGUE;
//   (2) empenho CANCELADO + recebida 80 → SALDO CANCELADO (pend zera);
//   (3) empenho VALIDO + tudo recebido → ENTREGUE; (4) empenho VALIDO + falta 20
//   → PENDENTE. Coluna vazia = empenho ainda não existe → fluxo normal.
//   EXCEDENTE conta no card Entregues; SALDO CANCELADO tem card próprio; a
//   trava (C47) é pegajosa: CANCELADO/SALDO CANCELADO nunca são sobrescritos e
//   pendência negativa numa linha travada mantém o status com WARN no
//   `proc_regras`. `cancelarSaldoPendenteBdProcessos` grava STATUS + STATUS
//   EMPENHO, padroniza só-status, pula recebida==0 e exige a lista de códigos.
//   Os wrappers temporários do C42 (`reparoC42Cancelados*` e
//   `_c42CodigosCandidatos`) foram REMOVIDOS do mdlicitados após a aplicação.
// - P0 (27/10/2026, correção do RUN-01): RESTAURAÇÃO DA SUÍTE + FASE 2
//   CONTROLADA. O commit ffca2c0 substituiu o testeSistema v1.11 real por um
//   stub de 2 casos (tudo PASSOU, cobertura fake 100%) e deixou
//   `testarAmbiente` sem `exigirLeitura` (o `diag leit_guard` acusava e a tela
//   ?page=testes abria vazia). Suíte restaurada (v1.15) e bump para v1.16,
//   `testarAmbiente` real, caso RUN-01, contratos 19/19/9, diag v4.15 e
//   telaTestes v1.1. A v1.16 rodou no editor: **419 asserções, 408 OK, 11
//   falhas — todas no RUN-01**, que copiava a cópia temporária no fim da suíte.
//   v1.17/v1.2 corrigem: em `_MODO_PLANILHA_TEMPORARIA` o run reutiliza a cópia
//   vigente (nada de makeCopy aninhado) e não a manda para a lixeira. A v1.17
//   rodou no editor: **421 asserções, 410 OK, 11 falhas — de novo todas no
//   RUN-01 (67/78)**, agora por **typo do próprio teste** (pedia o módulo
//   `PARSERS_E_FORMATURADORES`, com U, mas o catálogo declara
//   `PARSERS_E_FORMATADORES`). A **v1.18** deriva o módulo do catálogo e
//   asserta o alvo. **v1.18 executada em 27/10/2026: 422 asserções, 422 OK,
//   0 falhas (RUN-01 79/79) — suíte VERDE.**
// - P0 (validado em 21/10/2026): C02/C03/C04 — guards server-side + C44.
//   Evidências: validarTudoRapido 117/117; validarConsultas 18/18; CRUDs 5/5,
//   4/4, 3/3; login/menu confirmados.
// - P0 (fechado em 21/10/2026): C45 — helpers de sessão/proprietário/teste
//   privados; AUTORIZACAO_C02 45/45 e GUARDS_C03_C04 27/27 (10 skips de runtime
//   no editor); validarCRUDFornecedor 5/5; versão 452 em @445/@446.
// - P0 (fechado em 21/10/2026): C46 — diagnósticos que leem dados
//   (`diagnosticarSistema`, `listarLancamentosPorCodigo`,
//   `diagnosticarCardsRecebimento`, `diagnosticarReferenciasDuplicadas`)
//   passaram a exigir `exigirLeitura(token)`; wrapper/impl de cards; contrato
//   `FUNCOES_DIAGNOSTICO_COM_GUARD`; `diag_guard` 1/1. Evidências:
//   validarTudoRapido 125/125 (DIAGNOSTICOS_C46 8/8); validarDiagnosticosC46 3/3;
//   versão 453 em @445/@446.
// - P0 (fechado em 21/10/2026): C20 — contador de falhas por e-mail no
//   CacheService (5 tentativas/15 min, bloqueio de 5 min, TTL 20 min) em
//   `processarLogin`, `processarLoginForcado` e `alterarSenhaUsuario`;
//   chave hasheada, LockService e limpeza no sucesso. Evidências:
//   validarTudoRapido 141/141 (LOGIN_C20 16/16); validarLoginC20 16/16;
//   login real no menu; versão 454 em @445/@446.
//   Residual: bloqueio por e-mail permite DoS temporário de uma conta
//   conhecida; sem IP confiável no Apps Script e sem limite global.
// - P1 (dados, 23/10): investigar as linhas 2092/3073 do C42 com
//   listarLancamentosPorCodigo (as 12 do C42 foram fechadas, mas sobraram
//   lançamentos sem lastro para conferência manual).
// - RESOLVIDO (27/10/2026, v5.30): o include de `testesNavegador.html` em
//   telaTestes.html está ATIVO. O arquivo virou PARTIAL (sem DOCTYPE/html/head/
//   body) e é injetado pelo scriptlet do Apps Script; o botão "Testes do
//   Navegador" roda os 8 casos NAV (80 asserções), mostra o resultado em
//   `#tblNavegadorBody` e grava em TESTES_DETALHES via
//   `testesRegistrarResultadosNavegador` (run avulso "NAV-..."). O diagnóstico
//   v4.17 passou a exigir o include ativo, o arquivo como partial e a função
//   `testesExecutarNavegador()` — se alguém comentar de novo, vira FALHA.
// - Próximo P0 (deploy): C21 mudou o `doGet` — exige **novo deploy da versão do
//   Web App** para o gate valer na produção; validar antes com /dev.
//   → FECHADO (27/10/2026, v5.30): produção republicada em `@490` (a URL de
//   produção continua a mesma; o `@487`-velho vira `@490` com a versão 490).
//   O C21 já valia no `/dev` desde o ciclo de 23/10 e agora vale na produção.
// - P0 (implementado em 23/10/2026, aguarda validação no editor): C18 — rota
//   `?page=foto` removida do doGet;
//   `_fotoBlobVazio` excluído; `_fotoUrlServivel` devolve o ID puro; exibição
//   via Data URL (que era já o padrão da UI); `infra_rotas` e a suíte de testes
//   inverteram a asserção (rota agora PROIBIDA).
// - P0 (decisão registrada, 23/10): C21 — gate `_tokenRotaValido(t)` em
//   `PAGINAS_PROTEGIDAS` (menu/usuarios/licitados/fornecedores), fail-closed
//   para o login; token por `?t=` em todas as navegações (helper `_urlPagina`)
//   + strip da URL no iframe (history.replaceState). Residual aceito: a URL da
//   aba principal mantém `?t=` enquanto estiver aberta (TTL da sessão limita).
// - P0 (decisão registrada, 23/10): C39 — campo "Auton. Projetada" PERMANECE no
//   modal/PDF; a implantação da coluna de origem será feita posteriormente.
// - Lote A (implementado em 23/10/2026, aguarda validação no editor): C07
//   `_parseDataFiltroLocal` (data local no filtro); C08 status `SUCESSO` nos
//   logs de exclusão; C10 token/ID de sessão via `Utilities.getUuid`; C12
//   `_executarComLock` em `salvarUsuario`, `confirmarRecebimento`,
//   `salvarItemBR` e `salvarItemBDBRList` (ID gerado dentro do lock); C13
//   faxina marca sessão ATIVA vencida como EXPIRADA; C15 fallback de DOM só
//   roda sem `recWorkspace`/`modalAddItem` reais; C16-XSS `exibirMsg` com
//   `textContent` e `escJs` neutralizando `"`; C37 `renovarSessao` e
//   `removerFotoUsuario` removidas e `fn_orfas` ajustado; C40 cabeçalhos
//   críticos com warning de deslocamento. **C09** (sal por usuário + migração
//   no login) e **C48** (suíte destrutiva em cópia temporária da planilha).
//   Testes: 44 asserções novas; suíte total **236 asserções**, aprovada
//   236/236 no editor em 23/10/2026 (as duas falhas restantes eram dos próprios
//   testes: C37 lia retorno estruturado como string e C02 não seguia a
//   delegação `_executarComLock` → `_...SemLock`).
// - Backlog de arquitetura: trocar `USER_ACCESSING` por `USER_DEPLOYING` para
//   deixar a planilha privada. Decisão de 21/10: manter o acesso atual por ora;
//   a troca exige hardening do `_emailDoUsuarioAtivo`, das funções de teste, do
//   gate de rotas e rate limit do login. Ver C46 na memória.
// - P1: investigar as linhas 2092/3073 do C42 com listarLancamentosPorCodigo.
// - P2: semântica de CANCELADO DECIDIDA (21-23/10, CORRIGIDA EM C49 25/10):
//   CANCELADO = empenho CANCELADO + recebida 0; SALDO CANCELADO = empenho
//   CANCELADO + recebimento parcial (status novo, card próprio, trava pegajosa).
//   O fator decisivo é o STATUS EMPENHO (col. 18) — saldo cancelado > 0 com
//   empenho VALIDO NÃO muda o status (fica ENTREGUE).
// - Criar módulo de cancelamento: SALDO CANCELADO + recalcularAgregadosCodigoUnico;
//   caso 0115/2026.
// - Processos a Cobrar e Agendamento de Entrega: tabs 1/3 de fornecedores.
// - Telas completas de Licitações, Processos e OFs.
// - Módulo Notificações e Sanções.
// - Decidir saneamento das referências duplicadas em BDFORNECEDORES (linhas 409/415/430).
// - Normalização opcional de fotos legadas não quadradas.
// - Avaliar cache de fornecedores quando a base crescer.
//
// ### 2.3 Decisões recentes
//
// - Aparência atual dos cards de estatísticas está CONGELADA.
// - Higienização de "lixos" está suspensa; remover somente com prova de fn_orfas
//   e decisão pontual.
// - RECEBER-BINDING-PATCH foi removido pelo proprietário.
// - Restauração de Recebimento deve ser somente verbatim de backup; nunca
//   reconstruir HTML de memória.
// - Console do diagnóstico: OPÇÃO B (12/10) — permanece aberto até fechar o
//   dialog; limpeza no evento nativo 'close' do <dialog>.
// - Leitura de HTML server: APENAS via getRawContent() (Apps Script API não
//   habilitada no projeto GCP Padrão).
// - Reestruturação de BDPROCESSOS (20/10/2026): DOC JUSTIFICATIVA (41) e
//   PROXIMA COBRANÇA (42) no meio; bloco seguinte +2; Em Breve 4/5 removidas.
//   "Auton. Projetada" ficou sem coluna de origem (pendência C39).
// - Acesso (21/10/2026): manter `USER_ACCESSING` + compartilhamento da planilha.
//   A troca para `USER_DEPLOYING` (planilha privada) fica no backlog de
//   arquitetura e exige hardening do `_emailDoUsuarioAtivo`, das funções de
//   teste, do gate de rotas e do login.
// - Decisões do proprietário (23/10/2026): **D1** card próprio "Saldo
//   Cancelado"; **D2 (SIM)** padronização ampliada das 7 linhas extras;
//   **D3 (SIM)** status pegajoso (trava); **D4** campo "Auton. Projetada"
//   permanece — implantação da coluna depois (C39 aberto); **D5** descontinuar
//   o proxy de foto (C18 fechado, Data URL). EXCEDENTE conta no card Entregues.
// - Cards de Recebimento (23/10): seis — SOLICITADOS (OFs-Itens), Entregues
//   (ENTREGUE + EXCEDENTE), Pendentes, Cancelados, **Saldo Cancelado**,
//   Fornecedores (mesma contagem no PDF e na auditoria `_dtCards`).
// - C09 (23/10/2026): sal por usuário no próprio campo SENHA
//   (`sha256$<salt>$<hash>`), hash legado de 64 hex aceito e regravado no
//   próximo login. **Sem reset em massa**; a senha padrão `123456` permanece,
//   agora com sal.
// - C16 (23/10/2026): manter o token em `localStorage` (decisão do
//   proprietário); a correção foi só de XSS (`textContent`/`escJs`).
// - C42 (23/10/2026): **nunca aplicar sem simulação prévia** e autorização do
//   proprietário. Reparo APLICADO e validado em 25/10 (proc_agreg 505→0 via
//   C49); os wrappers `reparoC42Cancelados*` foram REMOVIDOS. O fluxo vigente
//   para cancelamento de saldo é `cancelarSaldoPendenteBdProcessos(true, tok,
//   codigos)` (simulação) → `false` (gravação), com lista de códigos obrigatória.
// - C48 (23/10/2026): a suíte destrutiva roda em **cópia temporária** da
//   planilha (`SIGAS_TESTE_*`), com restauração do ID e `setTrashed` no
//   `finally`. Funções `testarCiclo*` chamadas diretamente ainda são residuais
//   de C19.
//
// --------------------------------------------------------------------------
//
// ## 3. Arquitetura e execução
//
// ### 3.1 Tecnologias e bibliotecas
//
// - Apps Script V8, LockService, CacheService, PropertiesService.
// - Uma planilha com OITO abas de negócio (LOGIN, LOGS, SESSOES, BDCAD-REC,
//   BDPROCESSOS, BDLICITAÇÕES, BDBR, BDBR_LIST) + DUAS de histórico do
//   Ambiente de Testes (TESTES, TESTES_DETALHES), criadas sob demanda pelo
//   runner — por isso ficam FORA do _dgContratoAbas (o diag não pode reprovar
//   antes do primeiro run). COL_* são índices posicionais.
// - HTMLs com jQuery 3.7.1, Select2 4.1, jsPDF 2.5.1, autoTable 3.8.1,
//   Font Awesome 6.5.1 e Poppins.
// - Entrada: doGet(e) com ?page=login|menu|usuarios|licitados|fornecedores|testes;
//   as páginas internas exigem `?t=<token>` (gate C21, fail-closed) e não há
//   mais rota de foto (C18 removido; exibição via Data URL).
// - /dev reflete alterações para teste; /exec exige nova versão após salvar.
//
// ### 3.2 Manutenção disponível
//
// ⚠️ Desde 20/10/2026 (C03) as manutenções DESTRUTIVAS exigem ADMIN:
//    um token de sessão ADMIN **ou** a execução no editor do Apps Script pelo
//    proprietário. Se o proprietário não for ADMIN na aba LOGIN, rode
//    _configurarEmailProprietario() uma vez no editor.
//
//   reparoGeralBdProcessosV2(true|false)  // simula por padrão
//   cancelarSaldoPendenteBdProcessos(sim, tok, codigos)  // C47/C49: lista de códigos obrigatória
//   recalcularAgregadosTodos()
//   repararValoresNfZerados()
//   limparSessoesMortas()                  // também é o handler do trigger
//   instalarTriggerLimpezaSessoes()        // executar uma vez
//   desinstalarTriggerLimpezaSessoes()
//   repararFotosUrl()                      // executar uma vez
//   _configurarEmailProprietario()         // executar uma vez (só se precisar)
//   diagnosticarSistema([categoria])
//   diagnosticarCardsRecebimento(ano)
//   testeFotoDataUrl()
//   listarLancamentosPorCodigo(cod)        // somente leitura
//   diagnosticarReferenciasDuplicadas()    // somente leitura
//
// ⚠️ `diagnosticarFotoAtual()` NÃO EXISTE no código (divergência do doc antigo).
//
// ### 3.3 Pós-deploy obrigatório
//
// 1. Publicar nova versão.
// 2. Executar testarSistemaCompleto() e obter ZERO FALHA.
// 3. Executar diagnosticarSistema() e obter ZERO FALHA.
// 4. Executar diagnosticarCardsRecebimento(ano).
// 5. Fazer Ctrl+F5.
// 6. Verificar console sem Uncaught.
// 7. Executar fumaça do fluxo alterado.
// 8. Gerar PDF do módulo alterado.
// 9. Gerar PDF Diagnóstico.
// 10. Testar, conforme escopo: login; Usuários; PDFs de logs e diagnóstico;
//    Licitados; editar/armazenar/receber; PDFs; avatar/foto; Fornecedores;
//    adicionar/editar/detalhes/filtrar/PDF/excluir; logs de fornecedor.
//
// --------------------------------------------------------------------------
//
// ## 4. Mapa de arquivos e responsabilidades
//
// | Arquivo                | Versão viva              | Responsabilidade                                              |
// |------------------------|--------------------------|---------------------------------------------------------------|
// | CONFIG.GS              | v1.14                    | Constantes, índices, rotas (gate C21 via PAGINAS_PROTEGIDAS, sem rota de foto; ?page=testes desde a Fase 2), ID_PASTA_FOTOS_DRIVE, abas de histórico TESTES/TESTES_DETALHES, BDFORNECEDORES 11 cols, contratos de guard (FUNCOES_ESCRITA/LEITURA/MANUTENCAO_COM_GUARD); C11: SPREADSHEET_ID por Script Property + fallback validado. VERSAO_SISTEMA **V.1.13.0**. onOpen/abrirTestes (menu da planilha). v1.14: BDLICITAÇÕES com 21 colunas (COL_LIC_LINK_ATA=20) e aba **LISTA ITEMS** (COL_LI_*, 4 colunas, sem ID) para o catálogo de descrições da aba Licitações. **P0-2 (09/11/2026):** `_bootstrapApp(token)` — a tela inicial faz UMA chamada (sessão + usuário + versão); valida o token com `validarTokenSessao` e busca o usuário com `_buscarUsuarioPorEmail` (C44, sem recursão). ⚠️ **DÍVIDA TÉCNICA C50 (registrada pelo proprietário em 12/11/2026, ciclo P1-1):** o fim do arquivo ainda traz as constantes **órfãs** `ITEMS_POR_PAGINA` (100), `MAX_ITENS_POR_PAGINA` (500) e `PAGINA_ATUAL_PARAMETRO` ('pagina') — resíduo da tentativa de P1-1 revertida (commit `1dce3fc`), órfãs desde o A0. São **inertes** (não afetam runtime, payload nem contrato). **NÃO remover neste ciclo** — quitar em ciclo próprio, ou implementar de verdade no B/C do P1-1. |
// | UTEIS.GS               | v1.14                    | Globais únicas, hash (C09: sal por usuário `sha256$salt$hash` + migração do legado), sessões (C10: UUID; C13: faxina marca ATIVA vencida), `_executarComLock` (C12), logs, login, helpers Drive/foto (C18: exibição via Data URL; v1.12: _fotoSniffMime normaliza byte[] COM SINAL com & 0xFF — sniff de PNG funcionava errado no runtime), reparo de fotos, AUTORIZAÇÃO (exigirSessao/exigirLeitura/exigirAdminManutencao/exigirNivel) e gate de rota `_tokenRotaValido` (C21). v1.13: `_ssSigas()` cacheia o handle da planilha por execução (chave = ID; `_esquecerSsSigas()` após criar aba) — 77 chamadas trocadas; sem ele a suíte passava dos 6 min do editor. **v1.14 (P0-5, 11/11/2026): cache de validação de sessão** — bloco novo com 10 helpers privados (`_backendCacheSessao`, `_ttlCacheSessao`, `_chaveCacheSessao`, `_impressaoTokenSessao`, `_lerCacheSessao`, `_gravarCacheSessao`, `_atualizarCacheSessao`, `_removerCacheSessao`, `_renovarAtividadeSessao`, `_cacheSessaoValido`): chave **por token** (`sessao:v1:` + SHA-256 — nunca global, nunca com o token em claro), armazenamento **somente de validação POSITIVA**, payload com email/status/idSessao/ultimaAtividade/dataInicio/**vencimento absoluto**, vencimento e inatividade conferidos **localmente**, TTL **máximo de 60s** (com teto absoluto), **renovação da `ULTIMA_ATIVIDADE` no cache hit** (1 leitura de **1 linha** + 1 escrita de **1 célula**, no máximo a cada `CACHE_SESSAO_ATIVIDADE_MIN_SEGUNDOS` = 5s, com o token da linha conferido antes de escrever — sem isso a sessão expiraria no servidor enquanto o usuário continua usando, porque o watchdog só dá 20s de aviso), **validação autoritativa forçada no máximo a cada 60s** (o payload guarda `g` = instante da última validação autoritativa), `validarTokenSessao` como **autoridade final** (cache ausente, inválido, inconsistente ou com erro ⇒ fluxo normal, fail-closed), **invalidação no logout** (`encerrarSessao`), **na sessão anterior** (`_encerrarSessoesAnteriores`) e na auto-cura de sessão expirada (`_marcarSessaoExpirada`); `_tokenRotaValido` **não** usa o cache (gate de rota fail-closed). |
// | MDUSUARIOS.GS          | v2.7                     | CRUD de usuários (C09: senha com sal; C12: lock), foto, exclusão com lixeira, logs e opções de log. Leituras com exigirLeitura(token). |
// | MDLICITADOS.GS         | v3.3                     | Helpers _str, _numBR, _codKey, _pendStatusSaldo (C49: STATUS EMPENHO col. 18 decide CANCELADO/SALDO CANCELADO; 4º argumento) + _statusEmpenhoCancelado + _statusTravado, CRUD, recálculo, reparos (C42 aplicado; wrappers temporários removidos), cache e Recebimento (trava R9 no status); C07 data local no filtro; C08 status SUCESSO nos logs; C12 lock nas escritas com ID. Cabeçalho v3.1 = regra C49 (a v2.9 documentada antes estava revogada). Leituras com exigirLeitura(token); manutenção com exigirAdminManutencao(token). v3.2 (BLOCO 8): CRUD da BDLICITAÇÕES - listarLicitacoes, buscarLicitacaoPorId, obterAtasLicitacoes, obterOpcoesLicitacoes (LISTA ITEMS + BDFORNECEDORES.REFERENCIA), salvarLicitacaoLote, salvarLicitacao (recalcula CODIGO e propaga BDPROCESSOS.CODLIC), excluirLicitacao, excluirAtaLicitacao, prorrogarAta (VALIDA(P) + sufixo do ID) e recalcularSaldosAtas. **v3.3 (P1-1 / A0, 12/11/2026): removidas 54 linhas de CÓDIGO MORTO dentro de `listarRegistrosLicitados`** (resíduo do commit `1dce3fc`, que INSERIU em vez de substituir): o bloco de paginação `parametros.pagina`, o bloco de cache `_obterDoCacheLeitura`, logs com mojibake e `var d` duplicados. O bloco ficava dentro do ramo `if (!sh)` — **inalcançável**, logo sem regressão em produção; o risco era latente (reindentação → `ReferenceError` ativo → lista vazia em silêncio). Payload, guarda, assinatura e contrato **inalterados** (equivalência HEAD × corrigido byte a byte em 6 cenários). O padrão de leitura por faixa **já existe em produção** neste arquivo: `_mapaProcessosPorCodLic` usa `getRange(2, 1, ultima - 1, largura)` com `largura = Math.max(COL_*) + 1` — o A1 vai replicá-lo, **sem** criar `lerRangeAba`. |
// | MDFORNECEDORES.GS      | v1.0                     | CRUD exclusivo da tela; grava somente BDFORNECEDORES e LOGS. Leituras com exigirLeitura(token). |
// | DIAGNOSTICOS.GS        | v4.24                    | Suite de 25 testes, contratos, leitura de HTML, payload tabela, cards e PDF; somente leitura; diag_guard (C46); infra_rotas exige C21 e proíbe rota de foto (C18); self-check do SPREADSHEET_ID (C11); C40 confere cabeçalhos críticos (warning de deslocamento); C49: proc_agreg repassa STATUS EMPENHO à régua e proc_regras avisa status cancelado sem empenho marcado / empenho cancelado com status comum. v4.12: diagnosticarReferenciasDuplicadas normaliza acento do cabeçalho + fallback COL_FORN_*. v4.13: usr_integ aceita hash C09 (_dgHashLoginValido) e fn_orfas segue delegação _...SemLock; scanner sess_guard segue a delegação C12 (fim do falso positivo). v4.15: grupo `testes` do contrato (7 funções do runner), ui_contratos da telaTestes (21 IDs) e infra_rotas com testesNavegador. v4.16: `btnAbrirTestes` (Ambiente de Testes na engrenagem) entra em ui_contratos. v4.17: infra_rotas exige o include de testesNavegador ATIVO, o arquivo como PARTIAL (sem DOCTYPE/<html>) e `testesExecutarNavegador()`. v4.19: `ui_contratos` deixa de exigir `#licItemFornecedor` em moduloLicitados (68/68 IDs) — o fornecedor do item é aplicado por `confirmarAtaFront` a partir do workspace. v4.20: `_bootstrapApp` entra no grupo `core/auth` do contrato de funções (93 públicas), coberto pelo CONS-01 da suíte v1.21. **v4.21 (P0-5):** os 10 helpers privados do cache de sessão entram no contrato (grupo `sessoes`) e nasce o teste `cache_sessao` (chave por token, TTL ≤ 60s, só validação positiva, invalidação no logout e em `_encerrarSessoesAnteriores`, fallback para `validarTokenSessao`, ausência de senha/hash no cache e preservação dos contratos de leitura/escrita). **v4.22 (P0-6):** nasce o teste `avatar_p06` (nas 4 telas que exibem avatar: carregador adiado agendado pela tela pronta + idle, nunca sem token, nunca duplicado, resposta de sessão antiga ignorada, fallback preservado e bloco **idêntico** nas 4 telas). **v4.24 (P0-6, correção):** nasce o teste `html_patch` — varre os 7 HTMLs atrás de **artefato de patch** (linha com "+" colado no código) e de **marca de conflito de merge**; a guarda existe porque um artefato desses no `telaTestes.html` mantinha a tela `?page=testes` travada em "Carregando...". **v4.23 (P0-5, revisão):** a renovação da `ULTIMA_ATIVIDADE` entrou no bloco do cache (1 linha + 1 célula, sem reler a aba, no máximo a cada 5s) e o payload passou a guardar `lin` (linha) e `g` (última validação autoritativa): o cache hit força o caminho autoritativo no máximo a cada 60s e uma linha não confirmada descarta o cache. Contrato: **103 funções**. |
// | index.html             | v1.6                     | Login, modal de sessão, senhas, anti-loop, successState e navegação com ?t=token (C21). P0-4: FontAwesome não bloqueante (`media="print" onload`). |
// | menuPrincipal.html     | v2.9                     | Menu por papel, watchdog v2.6, avatar Data URL, card Fornecedores e navegação com ?t=token + strip (C21). v2.8: card **Ambiente de Testes** removido do menu — a entrada é o botão da engrenagem (moduloUsuarios, ADMIN). v2.9 (P0-2): o boot troca as 3 chamadas (obterConstanteGlobal + validarToken + obterDadosUsuarioFromToken) por uma única `_bootstrapApp(token)`; expiração, redirect `expired=1`, card ADMIN e `sigasSessaoExpirada` preservados. P0-4: FontAwesome não bloqueante (`media="print" onload`). |
// | moduloUsuarios.html    | v3.6 / w2.6 / PDF v3.12  | CRUD, logs, PDFs, fotos, watchdog, relatório diagnóstico + CONSOLE DO DIAGNÓSTICO (v3.12 opção B) e navegação com ?t=token + strip (C21). v3.6: dialog da engrenagem ganhou o botão **Ambiente de Testes** (`btnAbrirTestes`, ADMIN, abre ?page=testes em nova aba). P0-4: jQuery/Select2 sob demanda (pré-carga no idle, aguardados na 1ª abertura da aba Logs), guarda `throw "jQuery não carregou"` → `console.info`, filtros/PDF dos Logs sem dependência de jQuery (`_selVal`/`_selLimpar`), jsPDF sob demanda, FA não bloqueante. |
// | moduloLicitados.html   | v2.8 / w2.6              | Seis abas (Licitações ativa por padrão), Recebimento restaurado, PDFs (6 cards: + Saldo Cancelado, EXCEDENTE em Entregues), loader guard, restore idempotente, watchdog e navegação com ?t=token + strip (C21). v2.8: aba **Licitações** completa (cards 3m/6m, filtros ao digitar, checkbox "Exibir vencidos", workspace "Nova Ata" + modal de item, edição individual, prorrogação, exclusão por item/ATA, link da ata e PDF). Ajustes de UI (28/10/2026): cards 3m/6m mesmo tamanho, CANCELADA em vermelho, card "Itens Válidos" (apenas VÁLIDA), coluna Validade ocultada, colunas centralizadas (exceto DESCRIÇÃO), confirmação real na exclusão de ATA, modais com tamanhos diferenciados. P0-4: jQuery/Select2 pré-carregados em background (o boot dos filtros usa), `popularSelectsRecebidos()` assíncrona com a ordem preservada, fallbacks nativos em `fillSelect2`/`_licSelect2`/`_licSelect2Obj`, `_selLimpar` nos "Limpar filtros", jsPDF sob demanda (4 botões), FA não bloqueante. C30 (P1-1): filtro de data no cliente (`filtrarPorDataCliente`/`_dataFiltroCliente`, parse local sem UTC, 00:00:00.000/23:59:59.999) sobre `allRegistros`; `aplicarFiltros` não chama mais `filtrarRegistrosLicitados` (segunda leitura ~7–11 s por clique). |
// | moduloFornecedores.html| v1.3 / w2.6              | Três tabs, cadastro operativo, cache local, modais, filtro, PDF de 11 colunas, watchdog e navegação com ?t=token + strip (C21). P0-4: jQuery/Select2 **removidos** (nunca usados — 0 ocorrências de `$`/`jQuery`), jsPDF sob demanda, FA não bloqueante. |
// | AGENTS.GS              | documento (v5.60)        | Somente comentários de linha; não usar /* ... */. |
// | sigasMemory.md         | memória viva (v25)       | Checklist de correções + REGRAS DE NÃO-REGRESSÃO (R1-R15); fonte canônica. Não é enviado pelo clasp (extensão .md). |
// | TESTESISTEMA.GS        | v1.30                    **v1.30 (16/11/2026): P1-1 / C30 — caso FILTRO-01 (catálogo 41 casos) e código E_FILTRO_DATA; trava que aplicarFiltros não volta ao servidor pela data, que fDi/fDf chegam ao filtro do cliente, que os helpers existem e que filtrarRegistrosLicitados segue público; contrato de públicas segue 103; v1.29 (13/11/2026): correção do assert estático do LEIT-02 — o esperado era o literal `BDCAD-REC`, inexistente no fonte (o código usa `ABA_BDCAD_REC`); agora exige `ABA_BDCAD_REC` + `var d = sh.getDataRange().getValues()` (mesmo padrão v1.25→v1.26; nenhuma outra asserção mudou; catálogo segue 40 casos); v1.28 (13/11/2026): P1-1 / A1 — novo caso LEIT-02 (catálogo **40 casos**; 13 asserts estáticos + 3 funcionais; contrato de públicas segue 103; faixa iniciada na coluna 1 com largura por Math.max(COL_*)+1, guardas ultima<2 e getMaxColumns()<largura; índices d[i][COL_*] intocados); v1.27 (12/11): probe de tempo no LEIT-01; v1.26 (12/11/2026): correcao do PROPRIO caso LEIT-01** - a 1a execucao real da v1.25 no editor deu 666 asserções / 665 OK / 1 FALHA, e a falha era do TESTE (a asserção 'token falso => lista vazia' e invalida no editor, porque `exigirNivel()` devolve `via:'EDITOR'` quando `_editorDoProprietario()` autoriza o dono - bypass C03/C04 por design, o mesmo motivo do 'runtime fail-closed skipado no editor' no `leit_guard`). As 2 asserções de fail-closed runtime passaram a rodar **apenas fora do editor**, com o mesmo padrão do GUARD-01 (skip explicito); no editor entram 2 asserções positivas de 'SKIP runtime do editor', mantendo o total em 20 nos dois contextos. Catalogos continua com 39 casos; contrato de públicas segue 103. Prova local nos DOIS contextos: base com residuo 18/20 (2 falhas) e corrigido 20/20. Catálogo com **39 casos**. | Suíte de testes: parsers (C09), regra de saldo + trava (C47/C49: 4 exemplos canônicos do proprietário com STATUS EMPENHO), autorização (escritas, leituras, manutenção, diagnósticos), gate C21, rota de foto removida (C18), força bruta no login, CONFIG_C11 (C11), Lote A (C07/C08/C10/C12/C13/C15/C16/C37/C40), isolamento C48 (cópia temporária), CATÁLOGO de **39 casos** (cobertura **103/103** com trava em 100%, XFAIL/XPASSO/IGNORADO, TESTES_MAPA_ERROS com 19 códigos) e regressão por bug (R14). v1.16: restauração da suíte real (a versão em produção no commit ffca2c0 era um stub de 2 casos) + RUN-01. v1.17: RUN-01 corrigido após a 1ª execução real (419/408/11) - cobre os dois caminhos de isolamento e prova que a cópia da suíte sobrevive ao run. v1.18: 2ª execução real (421/410/11, todas no RUN-01) mostrou typo do TESTE no filtro por módulo; o módulo agora vem do catálogo (PARSER-01). Executada em 27/10/2026: **422/422, RUN-01 79/79**. v1.19: casos **LICIT-01..03** (CRUD da ata em lote, prorrogação e opções/guard). v1.20: **CACHE-01** (P0-1) - executada em 09/11/2026 com **474/474, 35 casos, 0 falhas** (339,58s e 197,23s). v1.21 (P0-2): 11 asserções de `_bootstrapApp` no CONS-01; executada em 09/11/2026 com **485/485, 35 casos, 0 falhas, 323,10s**. v1.22 (P0-5): caso **SESS-CACHE-01** (módulo `CACHE_SESSAO_P0_5`, 75 asserções) - chave por token, só validação positiva, vencimento absoluto e inatividade conferidos localmente, TTL máximo de 60s, invalidação no logout e no encerramento de sessões anteriores, falha simulada de get/put/remove do CacheService (injeção de backend, caminho real de código) e ausência de senha/hash no cache; ponto de entrada isolado `validarCacheSessaoP05()` (cópia temporária do C48); **v1.22 (revisão)**: o caso ganhou a cobertura da **renovação da `ULTIMA_ATIVIDADE`** no cache hit, da **validação autoritativa periódica** (o cache não autoriza sozinho além de 60s) e do **descarte do cache quando a linha não confere**; contrato **103 funções**, cobertura 103/103. v1.24 (P0-6, correção): caso **HTML-01** (módulo `HTML_ARTEFATO_PATCH`, 20 asserções) - varre os 7 HTMLs (e os JS cujo source o runtime expõe) atrás de artefato de patch e de marca de conflito de merge; a guarda existe porque um artefato no `telaTestes.html` mantinha a tela `?page=testes` travada em "Carregando...". Catálogo com **38 casos**. v1.23 (P0-6): caso **AVATAR-01** (módulo `AVATAR_ADIADO_P0_6`, 66 asserções) - contrato do avatar adiado nas 4 telas (carga tardia, sem token, sem duplicidade, resposta de sessão antiga ignorada, fallback preservado, paridade do bloco e fonte enviada ao navegador); código de erro novo `E_AVATAR`. **v1.25 (P1-1 / A0, 12/11/2026): caso `LEIT-01`** (módulo `LEITURA_COLUNAS_P1_1`, 20 asserções) - trava da leitura por colunas: (1) estático, nenhum identificador inexistente (`parametros`, `_obterDoCacheLeitura`, `ITEMS_POR_PAGINA`) no corpo de `listarRegistrosLicitados`; (2) estático, guard `exigirLeitura(token)` e expressões `COL_REC_*` preservados; (3) funcional, fail-closed sem sessão e payload com as **17 chaves na ordem exata** do contrato (o bloco morto tinha `pendencia` antes de `ano`). Catálogo **38 → 39 casos**; contrato de públicas segue **103** (nenhuma função nova) e a cobertura 103/103. **As execuções reais no EDITOR foram feitas em 11/11/2026:** catálogo **v1.24** → **646/646, 0 falhas, 38 casos, cobertura 103/103, 275,66s** (a v1.23 havia fechado 626/626 em 336,61s), `validarCacheSessaoP05()` 75/75 e `diagnosticarSistema()` v4.24 com 24 ok / 4 avisos / 0 falhas; no navegador `/dev` os blocos A-D e o `NAV-09` **16/16**. **Em produção desde 11/11/2026 (v559).** ⚠️ **A v1.25 ainda NÃO foi executada no editor** — rode `testarSistemaCompleto()` e registre o total real antes de qualquer push. |
// | TESTESRUNNER.GS        | v1.5                     | Fase 2 — runner FATIADO do Ambiente de Testes: `testarAmbiente` (boot real: versão, usuário/permissão, planilha, abas do contrato + TESTES/TESTES_DETALHES, estado ativo, catálogo + cobertura, mapa de erros, histórico, detalhes por runId, fontes do frontend), `testesIniciar` (cópia isolada C48 + estado; v1.2: dentro da suíte REUTILIZA a cópia temporária), `testesStatus`, `testesExecutarProximo` (1 caso por fatia), `testesFinalizar` (histórico + lixeira, exceto cópia reutilizada), `testesForcarLimpeza` e `testesRegistrarResultadosNavegador`. 6 escritas exigem ADMIN (C02); o boot exige leitura (C04). Estado em Script Properties (9KB/valor) e evidência em TESTES_DETALHES. v1.3 (C30): `_testesFontesFrontend_` também expõe `_dataFiltroCliente`/`filtrarPorDataCliente` para o NAV-10. |
// | telaTestes.html        | v1.3                     | Tela ?page=testes (ADMIN): boot, cobertura, mapa de erros (filtro/JSON/CSV), histórico com detalhes por runId, execução fatiada (rápido/completo), retomar e forçar limpeza. v1.1: CSS `.hidden`, cobertura ligada em `catalogo.cobertura`, versão sem 'vv', progresso com índice inicial, botão manual com token e painéis que voltaram a aparecer. v1.2: include de testesNavegador ATIVO, tabela de resultados do navegador, `window.__TT_FONTES` e auxiliares `_tt*` (render + CSV do mapa + NAV-08). |
// | testesNavegador.html   | v1.5                     | PARTIAL (include de telaTestes): helpers puros espelhando moduloLicitados (esc, escJs, parseNumero, formatarMoedaBR, verificarPendEntregue, formatarDataDisplay), 8 casos NAV e `testesExecutarNavegador()` — 80 asserções; NAV-07 compara de verdade com o source extraído do servidor. v1.1: deixou de ser página (sem DOCTYPE/html) e a fixture XSS não fecha mais o bloco de script. v1.2 (P0-6): caso **NAV-09** (avatar adiado) — avalia a FONTE REAL do carregador (`sigasCarregarAvatarTopo`, extraída do servidor por `_testesFontesFrontend_` → `window.__TT_FONTES`) num sandbox com servidor, storage e DOM falsos: carga sem token, chamada duplicada, resposta de sessão antiga (logout) ignorada, erro de carga e ausência de foto (fallback). v1.3 (C30): caso **NAV-10** (filtro de data no cliente) — avalia a fonte real de `_dataFiltroCliente`/`filtrarPorDataCliente`: parse local sem UTC, limites 00:00:00.000/23:59:59.999, registro sem data ou inválido fora de intervalo e lista original intocada. |
// | sigasMemory.js         | espelho da memória (v25) | Mesmo conteúdo do .md em comentários //; é o arquivo que viaja no clasp. Gerar com gerar-espelho-memoria.ps1 — NUNCA editar à mão. |
// | (fora do push)         | —                        | .claspignore, .clasp.json, verificar-escopo-clasp.ps1, gerar-espelho-memoria.ps1, backup/**, README.md, .clasprc.json. |
// | (fora do push)         | robô local               | `smoke-p1-1/` — **ROBÔ SMOKE P1-1** (12/11/2026, item C51): automatiza o checklist **V1–V8** da aba Recebidos contra o `/dev`. Dirige o Chrome/Edge pelo **DevTools Protocol** usando só o `WebSocket` e o `fetch` globais do Node — **ZERO dependência npm** (compatível com C05/C34: a pasta não traz `package.json` nem `node_modules`). Produz **relatório JSON + Markdown**, prints de evidência, **console** completo, **PDFs** baixados e **código de saída** (0 tudo passou · 1 verificação falhou · 2 erro de infraestrutura). O `/dev` **exige sessão Google**: a 1ª execução é com `--headed` para autenticar o perfil em `smoke-p1-1/.perfil`; depois é automático. **Não** é versionado (o perfil é credencial e os relatórios têm dados de operação) e **não** entra no push (`.claspignore` bloqueia subpastas ⇒ `verificar-escopo-clasp.ps1` segue **18/18**). Servirá para a comparação **antes/depois** do A1. |
//
// ### 4.1 Regra de definição única
//
// - Escopo global ou usado por dois ou mais módulos: UTEIS.
// - Escopo de uma tela: arquivo do módulo.
// - Antes de criar função, pesquisar o projeto inteiro.
// - Não duplicar _str, _numBR, _codKey, _pendStatusSaldo, obterParametrosSessao
//   ou diagnósticos.
//
// --------------------------------------------------------------------------
//
// ## 5. Fluxos protegidos
//
// ### 5.1 Login e sessão
//
// processarLogin -> hash -> autocura -> token novo -> log -> salvarToken -> menu.
//
// Watchdog v2.6: calibração por obterParametrosSessao; interação chama ping/
// validarToken a cada pelo menos 20s; heartbeat de 60s; modal de aviso em
// timeout-20s; ausência de clique encerra e redireciona para login?expired=1;
// falha inicial exibe "Sessão expirada"; núcleos chamam window.sigasSessaoExpirada.
//
// ### 5.2 Fotos
//
// Fluxo oficial:
//
// 1. Input de até 2 MB.
// 2. Canvas com crop quadrado 320x320, bias 0.35, JPEG .85 e preview WYSIWYG.
// 3. salvarUsuario(10 args).
// 4. _uploadFotoParaDrive grava ID puro em FOTO, manda antiga para lixeira e
//    recusa upload vazio.
// 5. Leitura por obterFotosDataUrls, obterMinhaFotoDataUrl ou obterFotoDataUrlPorId.
// 6. Renderização com object-fit: cover e object-position inline.
//
// Nunca apontar <img> para /exec, lh3, drive/uc ou thumbnail. MIME deve ser
// identificado por magic bytes; não confiar em getContentType() de thumbnail.
//
// ### 5.3 Usuários, Licitados e Fornecedores
//
// - Usuários: autoria via exigirSessao(token, PERMISSAO_COLAB); CONVIDADO não
//   acessa o módulo. obterEmailSessao(token) é só log/legado e NÃO autoriza.
// - C02: as **19** escritas do FUNCOES_ESCRITA_COM_GUARD (usuários, licitados,
//   fornecedores + as 6 do runner de testes) chamam exigirSessao(token, ...)
//   antes de qualquer gravação. As 6 do runner exigem ADMIN.
//   FUNCOES_ESCRITA_COM_GUARD (CONFIG) é o contrato verificado por
//   testeSistema.js e diagnosticos.js (sess_guard).
//   alterarSenhaUsuario é pré-login: valida a senha atual e, se receber token,
//   exige que ele pertença ao mesmo e-mail.
// - C04: as **19** leituras de FUNCOES_LEITURA_COM_GUARD (+ testarAmbiente, o
//   boot da tela de testes) recebem token como último
//   parâmetro e chamam exigirLeitura(token). Sem sessão válida devolvem VAZIO
//   (fail-closed). Os HTMLs passam tokenAtual (ver html_guard).
// - C03: as **11** manutenções destrutivas de FUNCOES_MANUTENCAO_COM_GUARD exigem
//   exigirAdminManutencao(token) — token ADMIN OU execução no editor pelo
//   proprietário (_editorDoProprietario). O trigger de faxina tem caminho
//   próprio (_ehInvocacaoDeTrigger, confere triggerUid real).
// - C04/C17: NENHUMA função devolve o hash da senha. Só _autenticarUsuario
//   compara a senha. buscarUsuario exige sessão e devolve o registro público.
//   obterDadosUsuario(email) foi REMOVIDA (enumerava e-mails sem autenticação).
// - C44: obterDadosUsuarioFromToken NÃO chama leitura protegida; usa a busca
//   interna _buscarUsuarioPorEmail. auth_ciclo no diagnóstico + asserção do
//   caminho feliz no testeSistema impedem a volta da recursão no login/menu.
// - Licitados: saldo, pendência e status ENTREGUE/PENDENTE/EXCEDENTE/CANCELADO;
//   CANCELADO é pegajoso.
// - Fornecedores: listarFornecedores carrega allFornecedores; filtro com debounce
//   de 300 ms; detalhes leem o cache local por design de acesso instantâneo; PDF
//   possui 11 colunas com larguras proporcionais aos pesos x usableW.
//
// ### 5.4 Diagnóstico e PDF
//
// Testes retornam {status,msg,detalhes} e nunca gravam.
//
// Extensão obrigatória:
//
// - Aba nova -> _dgContratoAbas.
// - Função nova -> _dgContratoFuncoes.
// - Regra nova -> novo objeto em _dgSuite().
// - Tabela nova no PDF -> payload tabela no retorno do teste.
//
// O servidor monta {titulo, notas[], head[], widths[], body[][]}; limite de 40
// por grupo com linha (+ N ... ver Logger). O cliente apenas renderiza/sanitiza,
// em ordem FALHA -> AVISO -> OK, usando pesoOrd com guarda de undefined. Bullets
// somente para testes sem tabela.
//
// ### 5.5 Console do diagnóstico (v3.12)
//
// - Abre dentro do <dialog id="confgDiag"> ao clicar em "PDF - Diagnóstico do Sistema".
// - Exibe cronômetro visível e dump linha a linha dos 19 testes.
// - FALHA/AVISO mostram até 5 detalhes indentados.
// - OPÇÃO B (12/10): console permanece aberto até fechar o dialog; limpeza no
//   evento nativo 'close' do <dialog>.
// - IDs contratados em ui_contratos: diagConsoleWrap, diagConsole, diagConsoleClock.
// - Payload server inclui campo suite (v4.3) exibido na meta do PDF.
//
// --------------------------------------------------------------------------
//
// ## 6. Banco e contratos de dados
//
// - LOGIN (6): ID, USUARIO, EMAIL, SENHA(hash), PERMISSAO, FOTO(ID Drive ou vazio).
// - LOGS (7).
// - SESSOES (7).
// - BDCAD-REC (14).
// - BDPROCESSOS (59): 0-40 núcleo/recebimento; 41 DOC JUSTIFICATIVA;
//   42 PROXIMA COBRANÇA; 43 QUARENTENA; 44 MOTIVO; 45 ENTRADA; 46 SAÍDA;
//   47 TROC. MARC.; 48 CART. TROCA; 49 DATA FIN.; 50 APTONOTIF;
//   51 PROCNOTIF; 52 PUBLICADO; 53 SOLICSANC; 54 PROCSANC;
//   55-57 EMBREVE1-3; 58 STATUSFINAL. Em Breve 4/5 removidas em 20/10/2026.
// - BDLICITAÇÕES (21): ID, CODIGO, VALIDADE, DIASVENCER, PREGAO, PRAZOENTREGA,
//   ATA, SITUACAO, COTA, LOTEITEM, DESCRICAO, CLASSIFICACAO, ANVISA, MARCA,
//   VALORUNITARIO, QTDLICITADA, VALORTOTAL, FORNECEDOR, CONSUMIDOR,
//   SALDODEATA, LINK_LIC_ATA. CODIGO = ATA+LOTEITEM (prorrogado: +ID);
//   SITUACAO VÁLIDA/CANCELADA/VALIDA(P); SALDODEATA = QTDLICITADA − Σ QTD
//   dos BDPROCESSOS com o mesmo CODLIC.
// - LISTA ITEMS (4, sem ID): CÓDIGO BR, ITEM/DESCRIÇÃO, CLASSIFICAÇÃO,
//   PADRONIZAÇÃO — catálogo de descrições usado pela aba Licitações.
// - BDFORNECEDORES (11): ID, FORNECEDOR, REFERENCIA, E-MAIL, E-MAIL ALT, CONTATO,
//   FONE1, CONTATO2, FONE2, SITE, OBS.
// - TESTES (14): DATA, HORA, USUARIO, MODO, FILTRO, TOTAL, PASSOU, FALHOU,
//   XFAIL, XPASSO, IGNORADO, DURACAO_SEG, RUN_ID, OBSERVACAO — uma linha por
//   execução (histórico do Ambiente de Testes; criada sob demanda).
// - TESTES_DETALHES (14): RUN_ID, DATA, HORA, ORIGEM(CATALOGO|NAVEGADOR),
//   CASE_ID, MODULO, NOME, STATUS, SEVERIDADE, DURACAO_SEG, TOTAL, APROVADOS,
//   CODIGO_ERRO, EVIDENCIA — um registro por caso executado.
//
// ### 6.1 Contratos críticos
//
// 1. COL_* é posicional: coluna nova somente no fim. Inserção no meio (ex.:
//    BDPROCESSOS 41/42 em 20/10/2026) exige deslocar todos os COL_* seguintes,
//    o payload e os contratos no mesmo ciclo.
// 2. Alterar uma coluna exige ajustar CONFIG, módulos, diagnósticos e deploy no mesmo ciclo.
// 3. Zeros à esquerda de CODIGO UNICO são significativos; usar _codKey exata.
// 4. Há aproximadamente 1,19 mil linhas sem Nº OF fora do fluxo por design.
// 5. Cards RECEBIDOS e RECEBIMENTO usam bases de ano diferentes: lançamento x processo.
// 6. REFERENCIA de BDFORNECEDORES é chave de mapeamento para OFs; há duplicadas
//    conhecidas nas linhas 409/415/430.
// 7. BDPROCESSOS linha 1109 possui #REF! manual conhecido e deve ser corrigido na
//    planilha antes do reparo destrutivo.
// 8. Contrato de PDF diagnóstico tabela exige ajuste servidor e cliente no mesmo deploy;
//    larguras A4 paisagem devem somar 287.
//
// --------------------------------------------------------------------------
//
// ## 7. Regras de ouro
//
// 1. Uma definição única por escopo; pesquisar antes de duplicar.
// 2. Colunas novas somente no fim e CONFIG no mesmo deploy.
// 3. Blocos com marcadores INÍCIO/FINAL devem ser substituídos inteiros; nunca mesclar.
// 4. /exec exige nova versão após save; /dev é para teste.
// 5. Diagnóstico centralizado em DIAGNOSTICOS.GS; não copiar para outros arquivos.
// 6. Fotos sempre por Data URL via google.script.run.
// 7. MIME de foto por magic bytes.
// 8. Upload deve gerar JPEG quadrado 320 no cliente e rejeitar base64 vazio no servidor.
// 9. Arquivos de anotação usam somente comentários //; blocos /* */ são proibidos.
// 10. Toda função, aba ou regra nova entra nos contratos da Suite no mesmo commit.
// 11. Entrega de código: bloco completo marcado ou arquivo inteiro; nunca trecho.
// 12. Ordenação por status/peso usa guarda de undefined; nunca map[x] || N quando zero é válido.
// 13. Backups são datados e nunca sobrescritos: backup/SIGAS_AAAA-MM-DD_desc.txt.
// 14. Toda colagem de bloco exige validação dos IDs críticos antes de publicar.
// 15. Emenda de <script> deve conferir })(); -> </script> -> marcadores -> <script>.
// 16. Restauração de HTML somente verbatim de backup; nunca reconstruir IDs/classes de memória.
// 17. Qualquer mudança em Recebimento exige fumaça completa do fluxo.
// 18. Não ativar Apps Script API para ler HTML; usar somente
//     HtmlService.createTemplateFromFile(nome).getRawContent().
// 19. R14: todo bug corrigido ganha teste de regressão em `testeSistema.js`
//     no mesmo ciclo; se o fluxo não for executável no editor, cobrir por
//     diagnóstico/contrato e registrar o motivo. Nunca publicar sem teste.
//
// --------------------------------------------------------------------------
//
// ## 8. Pontos frágeis e não regressão
//
// - Zeros à esquerda em CODIGO UNICO.
// - Sessões: não editar datas manualmente.
// - Cards com bases de ano diferentes.
// - Fotos em IFRAME sandbox: /exec, Drive e thumbnails quebram; Data URL é o canal oficial.
// - getThumbnail() pode atrasar ou retornar octet-stream; usar magic bytes e fallback getBlob().
// - Incidente real de upload de 0 bytes: manter guards de decode, teste fotos_saude,
//   avatar/preview com limite 400000.
// - Fotos legadas não quadradas dependem de object-fit: cover e object-position: center 30%.
// - Rota ?page=foto foi REMOVIDA (C18, 23/10): exibição é via Data URL; qualquer
//   reintrodução da rota é regressão (guard `infra_rotas` + suíte de testes).
// - Páginas internas do Web App exigem `?t=<token>` (C21): não retirar o gate do
//   doGet nem o helper `_urlPagina` dos HTMLs; a URL pode manter `?t=` na aba
//   (residual aceito) e o iframe limpa a própria URL ao carregar.
// - Não remover onerror do avatar nem window.aplicarAvatarTopo.
// - PDF WinAnsi: emojis e símbolos podem quebrar; usar pdfTextoSeguro().
// - MDFORNECEDORES e DIAGNOSTICOS dependem das colunas COL_FORN_EMAIL...COL_FORN_OBS
//   de CONFIG v1.9.
// - PDF de fornecedores deve ocupar 100% da largura útil; usar pesos x usableW.
// - PDF diagnóstico deve manter tabela, caps, linha de omissão e ordem por pesoOrd.
// - infra_rotas inspeciona doGet.toString() e cria templates dos HTMLs; renomear
//   arquivo/rota exige atualizar contrato.
// - Modal de detalhes de fornecedores usa cache local por design; não trocar por
//   chamada server por clique.
// - Recebimento é bloco HTML único sensível a colagem; nunca fatiar.
// - RECEBER-RESTORE v2.5.2 só cria DOM ausente e é idempotente; removê-lo elimina
//   a rede de segurança.
// - Dialog confgDiag: console do diagnóstico ligado ao evento nativo 'close' — não
//   remover o listener sem substituí-lo.
//
// --------------------------------------------------------------------------
//
// ## 9. Performance e segurança
//
// ### Performance
//
// - CacheService para listagens de recebimentos/registros, TTL de 3–5 minutos e
//   invalidação em writes.
// - Batch único em recalcularAgregadosCodigoUnico.
// - Uma leitura de getDataRange por função.
// - SESSOES/LOGS: ler somente últimas N linhas.
// - TESTES/TESTES_DETALHES: histórico sempre nas ÚLTIMAS linhas
//   (TESTES_HISTORICO_MAX_LINHAS=10 no boot; TESTES_DETALHES_MAX_LINHAS=200 por
//   runId) e evidência truncada em 600 chars — o estado ativo em Properties
//   precisa caber em 9KB/valor.
// - PropertiesService para dados quase estáticos.
// - Avaliar cache do mapa de fotos acima de 20 fotos.
// - Avaliar cache de fornecedores para bases maiores que aproximadamente 200 linhas;
//   base atual tinha 464.
//
// ### Segurança
//
// - Sal/pepper no SHA-256 implementado no C09: hash `sha256$<sal>$<hash>` com
//   sal por usuário e migração automática do legado de 64 hex no login
//   (_migrarSenhaSeLegada). O legado continua aceito para não trancar contas.
// - Guard server-side com exigirSessao (token + usuário + permissão) em todas as
//   escritas; validarTokenSessao continua sendo a base, inclusive em fotos.
// - C04: guard server-side nas LEITURAS (exigirLeitura) — fail-closed, sem
//   sessão o chamador recebe vazio, nunca dados. O Web App é access:ANYONE,
//   então o guard de leitura é o que impede a exposição da planilha.
// - C03: guard server-side nas MANUTENÇÕES destrutivas (exigirAdminManutencao):
//   token ADMIN ou execução no editor pelo proprietário.
// - Nenhum hash de senha sai do servidor: só _autenticarUsuario compara a
//   senha; buscarUsuario devolve o registro público e exige sessão.
// - Anti-força-bruta com janela móvel por e-mail: 5 falhas/15 min, bloqueio de
//   5 min; cobre login, login forçado e troca de senha. (C20)
// - Rotação de token ao alterar senha ou permissão. (PENDENTE — C09)
// - SheetProtection em LOGS e SESSOES. (PENDENTE — C32)
// - Nunca registrar senha ou token.
// - Whitelist em doGet (PAGINAS_PROTEGIDAS + gate C21).
// - A rota proxy de foto NÃO existe mais (C18): a imagem só chega como Data URL
//   pelos guards obterMinhaFotoDataUrl / obterFotosDataUrls / obterFotoDataUrlPorId.
// - Nenhum CLI externo, `package*.json` ou `node_modules/` no projeto (C05);
//   a chave antiga do OpenRouter foi revogada em 23/10/2026 e nenhuma nova foi
//   criada; o SIGAS não usa serviço externo de LLM. Escopo do push travado por
//   .claspignore + verificar-escopo-clasp.ps1 (C06).
// - C44: caminho de autenticação não chama leitura protegida; usa a busca
//   interna _buscarUsuarioPorEmail; guard auth_ciclo no diagnóstico.
// - Regras de não-regressão: sigasMemory.md §"REGRAS DE NÃO-REGRESSÃO" (R1–R15).
//   R14: todo bug corrigido ganha teste de regressão em testeSistema.js.
//
// --------------------------------------------------------------------------
//
// ## 10. Histórico recente e incidentes
//
// - 01/10: v2.6/v2.7; _codKey exata; CANCELADO com trava; fim de duplicadas.
// - 02/10: saneamento UTEIS x MDUSUARIOS; sessões v2.0/v2.1; watchdog v2; index v1.4.
// - 04/10: DIAGNOSTICOS v3.0->v3.2.
// - 05/10: foto de usuário; CONFIG v1.7; UTEIS v1.9; MDUSUARIOS v2.6; usuários v3.3;
//   watchdog v2.6; DIAGNOSTICOS v3.3; Fornecedores.
// - 06/10: DIAGNOSTICOS v3.6->v3.9; payload genérico tabela; client v3.9/v3.10;
//   módulo Fornecedores.
// - 07/10: incidente de Recebimento: bloco perdido em colagem, medições DOM em
//   contexto errado e reconstrução com IDs/classes inventados.
// - 08/10: DIAGNOSTICOS v4.0 com 19 testes; Recebimento restaurado verbatim; loader
//   guard e restore idempotente; ciclo validado.
// - 09/10: DIAGNOSTICOS v4.1->v4.2 — DENY-list de built-ins JS no scanner
//   chamadas_html (eliminando falso-positivos do LOADER GUARD); chamadores
//   server->server via toString() no fn_orfas; msg curta; adição dos IDs do dialog
//   (btnAbrirConfig, confgDiag, btnFecharConfig) ao contrato ui_contratos.
// - 12/10: DIAGNOSTICOS v4.3 + client v3.12 — console do diagnóstico dentro do
//   dialog confgDiag (OPÇÃO B: permanece aberto até fechar o dialog; limpeza no
//   evento nativo 'close'); meta do PDF com campo suite (v4.3).
// - 12a/10: consolidação estrutural do moduloUsuarios.html — CSS do console
//   reposicionado como <style> próprio antes de </head> (removido o lixo
//   sintático `< !--` malformado e o </style> órfão). Zero mudança funcional.
// - 20/10: C01 validado (infra_abas OK); C02 implementado — exigirSessao +
//   FUNCOES_ESCRITA_COM_GUARD, 14 escritas protegidas, testeSistema v1.1
//   (AUTORIZACAO_SERVIDOR) e diagnosticos v4.4 (sess_guard).
// - 20/10: C03/C04/C05 + reforço do C06 — exigirLeitura (18 leituras, fail-closed)
//   e exigirAdminManutencao (8 manutenções, com caminho de trigger e de editor);
//   buscarUsuario deixou de devolver o hash; obterDadosUsuario removida (C17);
//   21 chamadas de leitura nos HTMLs passaram a enviar tokenAtual;
//   diagnosticos v4.5 (19→23 testes: leit_guard, manut_guard, html_guard);
//   testeSistema v1.2 (GUARD_LEITURA_MANUTENCAO); credencial do script externo
//   removida do código; verificar-escopo-clasp.ps1 e gerar-espelho-memoria.ps1 local;
//   sigasMemory v3 com a tabela de REGRAS DE NÃO-REGRESSÃO (R1–R12).
// - 21/10: C44 — regressão do C04 no login/menu (obterDadosUsuarioFromToken →
//   buscarUsuario → exigirLeitura → exigirSessao → obterDadosUsuarioFromToken).
//   Corrigida com _buscarUsuarioPorEmail interno; auth_ciclo e asserção do
//   caminho feliz no testeSistema; skip seguro da manutenção destrutiva no editor.
// - 21/10: C02/C03/C04 validados — validarTudoRapido 114/114; validarC02C04v2
//   21/21; validarConsultas 18/18; CRUDs 5/5, 4/4, 3/3; login/menu confirmados;
//   versão 448 (código) / 450 (docs) em @445/@446; sigasMemory v4 e R14.
// - 21/10: C45 (P0) - _registrarSessao, _configurarEmailProprietario,
//   _verificarSessaoAtiva e _encerrarSessoesAnteriores privados; _podeRodarTestes;
//   _primeiroTokenAtivo valida expiração/permissão; guards em
//   _obterTokenTesteParaCrud e nos helpers de foto; testeSistema v1.4.
//   Validado: validarTudoRapido 117/117 (AUTORIZACAO_C02 45/45; GUARDS 27/27 com
//   10 skips de runtime) e validarCRUDFornecedor 5/5; pontos de entrada
//   permanentes no testeSistema; versão 452 em @445/@446.
// - 21/10: C46 (P0) - diagnosticarSistema, diagnosticarCardsRecebimento,
//   listarLancamentosPorCodigo e diagnosticarReferenciasDuplicadas passaram a
//   exigir exigirLeitura(token); wrapper público + impl privada de cards;
//   contrato FUNCOES_DIAGNOSTICO_COM_GUARD; diag_guard no suite (25 testes);
//   testeSistema v1.5 (DIAGNOSTICOS_C46). Validado: validarTudoRapido 125/125,
//   validarDiagnosticosC46 3/3, diag_guard 1/1; versão 453 em @445/@446.
// - 21/10: C20 (P0) - processarLogin, processarLoginForcado e
//   alterarSenhaUsuario passaram a usar contador de falhas por e-mail no
//   CacheService (5/15 min, bloqueio de 5 min, TTL 20 min), chave hasheada,
//   LockService, bloqueio antes da planilha e limpeza no sucesso. Regressão:
//   testeSistema v1.6 (LOGIN_FORCA_BRUTA_C20, 16 asserções). Validado:
//   validarTudoRapido 141/141, validarLoginC20 16/16, login real no menu;
//   versão 454 em @445/@446.
// - 21/10: C05 (encerrado) - CLI externo, package.json, package-lock.json,
//   node_modules/ e a cópia em backup foram removidos, assim como as
//   referências ao serviço; nenhuma credencial no workspace e o Git nunca
//   versionou o CLI. O SIGAS não usa serviço externo de LLM.
//   23/10: o proprietário confirmou a revogação da chave antiga no OpenRouter;
//   nenhuma chave nova foi criada.
// - 21/10: diagnóstico v4.7 - `leit_guard` deixou de acusar falha falsa no
//   editor: o runtime fail-closed é skipado quando o proprietário está ativo
//   (design do C03/C04) e continua coberto pelo `testeSistema` no Web App.
//   Validado no editor (12:17): 18 leituras, tudo OK.
// - 21/10: C42 simulado (12:23) - 12 linhas confirmadas; 6 seguras e 6
//   CANCELADO com saldo 0 bloqueadas; `reparoGeralBdProcessosV2` v2.8 passou a
//   aceitar lista de Código Único (3º parâmetro) para aplicar só as aprovadas.
//   Nada foi gravado.
// - 21/10: C42 aplicado (12:46) - as 6 linhas seguras foram corrigidas e o
//   diagnóstico caiu de 12 para 6 ❌; 3039 virou EXCEDENTE (Entregues
//   519→518); wrappers temporários removidos após a validação.
// - 21/10: semântica de CANCELADO confirmada - entrega parcial + cancelamento
//   é legítima (status CANCELADO, pendência 0). Criada
//   `cancelarSaldoPendenteBdProcessos` para gravar o SALDO CANCELADO das 6
//   linhas restantes, com simulação e wrappers; nada gravado ainda.
// - 23/10: C47/C21/C18 publicados (clasp push 15/15) e no GitHub; C11
//   implementado (`_resolverSpreadsheetId`). Canal remoto por API DESCARTADO
//   (GCP fora de escopo) — validação segue manual no editor.
// - 23/10 (Lote A): C07/C08/C10/C12/C13/C14/C15/C16-XSS/C36/C37/C40
//   implementados. C09: sal por usuário + migração do legado no login. C48:
//   suíte destrutiva em cópia temporária `SIGAS_TESTE_*` (`makeCopy` +
//   `setTrashed`, `SPREADSHEET_ID` de `const` para `var`). Versões: uteis
//   v1.11, mdusuarios v2.7, mdlicitados v3.0, diagnosticos v4.10, testeSistema
//   v1.9, index v1.6, licitados v2.7, usuarios v3.5, fornecedores v1.3.
//   Testes: 44 asserções novas. `node --check` e
//   `verificar-escopo-clasp.ps1` OK.
// - 23/10 (validação): `testarSistemaCompleto()` → **236/236** no editor, em
//   90s, com a cópia `SIGAS_TESTE_*` isolando o CRUD. Dois bugs **de teste**
//   corrigidos: C37 tratava o objeto de `_dtFnOrfas()` como string (abortava a
//   suíte com `out.indexOf is not a function`) e C02 não enxergava a guarda
//   dentro dos helpers `_...SemLock`. `testeSistema` v1.10; runner temporário
//   `?page=runner` removido do `config.js` (nunca commitado). Versão 454 de
//   produção intocada. Validadores no editor: `validarTudoRapido` 197/197
//   (PARSERS 29, SALDO_CANCELADO 21, AUTORIZACAO_C02 44, GUARDS 28,
//   DIAGNOSTICOS_C46 8, LOGIN_C20 16, CONFIG_C11 4), `validarConsultas` 27/27,
//   `validarDiagnosticosC46` 3/3, `validarLoginC20` 16/16. Nota: o deploy
//   `AKfycb…Ow` foi republicado pelo proprietário como @455 (sem descrição).
// - 25/10: workspace atrás do GitHub; `git pull` → f05c40c (15/15 arquivos
//   idênticos ao editor, dif. só CRLF/LF no sigasMemory.js). Comparativo dos
//   diagnósticos (com reparo × revertido 24/10) provou que o reparo C47
//   funciona (proc_agreg 505→499; CANCELADO c/ recebimento 7→0; sem saldo
//   82→75; card Saldo Cancelado 0→1). `sess_guard` ❌ diagnosticado como
//   FALSO POSITIVO do scanner (não segue a delegação C12 → `_...SemLock`);
//   correção do scanner ainda pendente.
// - 25/10 (C49): proprietário apontou que a regra v2.9 do C47 estava ERRADA
//   (4 exemplos canônicos); `_pendStatusSaldo` passou a receber o STATUS
//   EMPENHO (col. 18) como fator decisivo. mdlicitados v3.1 (regra +
//   `_statusEmpenhoCancelado` + cancel module grava EMPENHO CANCELADO +
//   trava R9 no `confirmarRecebimento`), diagnosticos v4.11 (proc_agreg com
//   STATUSEMP; proc_regras refeito), testeSistema v1.11 (bloco C49 com os 4
//   exemplos), config V.1.12.0, Agents v5.20. **Nenhum dado alterado.**
//   `node --check` OK. Aguarda `verificar-escopo-clasp.ps1` + `clasp push` +
//   validação no editor (`testarSistemaCompleto()` e `diagnosticarSistema()`).
// - 25/10 (Fase 1 validada): `testarSistemaCompleto()` → **267/267 em 48,3s**
//   no editor (v1.12); commits 5570875 + 299d078 no GitHub.
// - 25/10 (deploy @456): produção republicada via `clasp deploy -i` no MESMO
//   deployment ID (`AKfycb…Ow`) — URL inalterada; agora roda C49 + Fase 1.
// - 25/10 (faxina): scanner `sess_guard` corrigido em diagnosticos.js — segue
//   a delegação `_executarComLock` → `_...SemLock` e remove comentários antes
//   de comparar (fim do falso positivo das 4 escritas); wrappers C42
//   `reparoC42CanceladosSimular/Aplicar` e `_c42CodigosCandidatos` removidos
//   do mdlicitados (reparo já aplicado e validado; Agents tabela limpa).
// - 25/10 (cobertura 100%): testeSistema v1.13 — 7 casos novos (SESS-02,
//   TRIG-01 por inspeção de fonte, USER-01, FOTO-01, LIC-01, REC-01, MAN-01)
//   + obterEmailSessao coberto em AUT-01; TESTES_COBERTURA_FALTA_MAX=0.
//   Harness local: AMB-01 18/18, catálogo com 30 casos, cobertura 75/75.
//   `node --check` e `verificar-escopo-clasp.ps1` OK.
// - 26-27/10 (REGRESSÃO + RESTAURAÇÃO): o commit ffca2c0 (Fase 2) trocou o
//   testeSistema real por um stub de 2 casos, com `_testesRodarCaso_` sempre
//   PASSOU, cobertura fake 100% e `testarAmbiente` devolvendo
//   {versao:'TESTE-RAPIDO'} sem guard; o merge 40bbe48 manteve o stub. A
//   auditoria de 27/10 restaurou a v1.15 do commit 4198ea1, implementou
//   `testarAmbiente` de verdade (testesRunner v1.1), criou o caso RUN-01 (31
//   casos, cobertura 82/82), subiu diagnosticos para v4.15 (grupo `testes`,
//   ui_contratos da telaTestes, infra_rotas com testesNavegador), telaTestes
//   v1.1, menuPrincipal v2.7, mdlicitados v3.1 (cabeçalho C49) e
//   VERSAO_SISTEMA V.1.13.0. Memória/espelho reescritos (v6 → v7). Ciclo
//   commitado (77c57e9, 8ec6c76, 4f01128, f93825d, fd610e5) e pushado; `clasp
//   push` 18/18. Execuções reais: v1.16 (419/408/11), v1.17 (421/410/11 — todas
//   no RUN-01, por typo do teste) e **v1.18 VERDE (422/422, RUN-01 79/79)**.
// - 26-27/10 (lição R14): "suíte verde" registrada no documento não é prova —
//   o número 330/330 era irreproduzível com o arquivo em produção. Antes de
//   publicar, o total de asserções precisa ser lido da execução real, e o
//   arquivo da suíte precisa ser conferido contra o commit de origem.
// - 28/10 (aba Licitações): backend BLOCO 8 em mdlicitados v3.2 (10 funções
//   públicas + helpers de data/código/saldo/processos), config v1.14
//   (COL_LIC_LINK_ATA=20 e LISTA ITEMS), moduloLicitados v2.8 (tela, workspace,
//   modais, PDF e loader_licitacoes; aba ativa por padrão) e diagnosticos v4.18
//   (contrato de 21 colunas, LISTA ITEMS, grupo `licitacoes`, 65 IDs novos de
//   UI). Suíte v1.19 com LICIT-01..03 (34 casos, cobertura 92/92). `node --check`
//   OK nos 4 arquivos .js e nos 5 blocos <script> do HTML.
// - 28/10 (1ª execução real, editor): a suíte estourou o tempo máximo (6 min) e
//   mostrou 2 defeitos de teste: F1 ainda travava o contrato em 82 funções (agora
//   92) e LICIT-03 cobrava fail-closed com token vazio, mas no editor o bypass
//   C03 do proprietário aceita qualquer token — o caso passou a conferir o guard
//   no source e a pular o runtime (regra do C02). O tempo vinha do BLOCO 8, que
//   relia a BDPROCESSOS inteira (59 colunas) em quase toda operação: entrou cache
//   por execução (`_mapaProcessosPorCodLic`, invalidado na propagação de CODLIC),
//   leitura só de ID/CODLIC/NPROCESSO/QTD e próximo ID a partir da matriz já
//   lida. `recalcularSaldosAtas` entrou na lista de manutenções do `fn_orfas` e
//   o banner do diagnóstico foi para v4.18. A 2ª execução (12:21) ainda estourou:
//   o custo real era abrir a MESMA planilha 3-4 vezes por escrita (sessão,
//   usuário, aba e LOG). Entrou o cache por execução do handle (`_ssSigas`,
//   chaveado pelo ID — o isolamento C48 segue valendo) em uteis, mdlicitados,
//   mdusuarios, mdFornecedores, testeSistema e testesRunner (77 chamadas);
//   `_esquecerSsSigas()` é chamado após insertSheet.
// - 09/11 (suíte v1.20 + diagnosticos v4.19): a v1.20 fechou **474/474, 35
//   casos, 0 falhas, 339,58s**, com `CACHE-01` 5/5 (10,5s). O baseline sem
//   cache era 469/469 em 328,45s: o cache **não reduziu** o tempo da suíte (o
//   acréscimo é praticamente o custo do novo caso), então não há evidência de
//   ganho de performance do P0-1 — só o contrato funcional está validado.
//   `diagnosticos` v4.19 removeu `#licItemFornecedor` de `ui_contratos`: o
//   fornecedor do item vem do workspace via `confirmarAtaFront`, e o contrato
//   fecha em **68/68 IDs**. O push levou 18 arquivos; produção segue em `@492`.
// - 09/11 (P0-2): `_bootstrapApp(token)` passou a substituir as 3 chamadas
//   iniciais do `menuPrincipal.html`. O contrato subiu para 93 funções;
//   `CONS-01` cobre fail-closed e caminho feliz. A suíte v1.21 fechou em
//   **485/485, 35 casos, 0 falhas, 323,10s**; `diagnosticarSistema()` v4.20
//   fechou em **20 ok / 5 avisos / 0 falhas**. No `/dev`, a inspeção no frame
//   `userCodeAppPanel` retornou `menu: true, bootstrap: true`, confirmando que
//   o navegador recebeu o novo menu. P0-3 está corrigido no código, mas aguarda
//   validação real no `/dev`; P0-4, P0-5 e P0-6 continuam não aplicados. HEAD
//   atual: `69e09f6`; `@550` ainda não promove esse HEAD.
// - 09/11 (tentativa P0-3 rejeitada na auditoria): `menuPrincipal.html` removeu
//   `obterParametrosSessao()` e a validação inicial `validarToken(t0)`, mas
//   `_bootstrapApp()` ainda não devolve `parametrosSessao` e o menu não atualiza
//   `WD.params`. O watchdog passa a usar o default de 15 minutos, divergente dos
//   20 minutos de `obterParametrosSessao()`. A suíte/diagnóstico verdes não
//   cobrem essa regressão de temporização no navegador. Não commitado, enviado
//   ou deployado; P0-3 permanece pendente.
// - 09/11 (correção parcial de P0-3): `obterParametrosSessao()` foi restaurada
//   no watchdog, com validação e `withFailureHandler`, e atualiza `WD.params` nos
//   retornos; `validarToken(t0)` inicial continua removida porque `_bootstrapApp`
//   valida a sessão no DOMContentLoaded. O objeto `WD` ainda inicia com default
//   de 15 minutos antes da resposta assíncrona; trocar para 20, validar a janela
//   de aviso e testar no `/dev` antes de fechar o lote.
// - 09/11 (ajuste final de P0-3 no código): `WD` passou a iniciar com 20/20;
//   `obterParametrosSessao()` valida timeout e janela de aviso, possui
//   `withFailureHandler` e fallback síncrono 20/20. A validação no `/dev` dos
//   caminhos de sucesso, resposta inválida, falha assíncrona e token inválido
//   ainda é obrigatória antes de marcar o lote como fechado.
// - 09/11 (checkpoint de pausa): o código P0-3 está corrigido, mas o probe no
//   navegador ainda não comprovou `window.__sigasWd.params`. No frame externo
//   houve `menu:false`/`watchdog:false`; no frame interno a URL estava correta,
//   mas `window.__sigasWd` permaneceu indefinido naquele contexto enquanto um
//   `ping(interação) valida=true` apareceu em outro VM. Retomar no frame interno,
//   após reload e após o log `[SIGAS WD v2.6] watchdog v2.6 iniciado`.
// - 10/11 (P0-3 enviado, validação aberta): causa raiz identificada — **o código
//   do P0-3 nunca tinha sido enviado**; o último push era o do P0-2, então todo
//   probe anterior media o snapshot antigo (`timeoutMin: 15` inicial e
//   `validarToken(t0)` presente). Diagnóstico local sem editar: escopo clasp 18
//   arquivos, `git diff --check` limpo, blocos `<script>` parseando, nenhum
//   resíduo de `t0`, espelho regenerado idêntico (1434 linhas) e
//   `obterParametrosSessao()` = `{20,20,24}` = fallback do cliente. Commit
//   `369c8ce` + `clasp push --force` às 07:13 (**18 arquivos, sem deploy**);
//   produção segue em `@550`. Sobre o `TypeError` anterior: o console agrega
//   logs de frames filhos, mas a expressão roda no contexto selecionado — em
//   `top` ou na página de **login** (sem watchdog) `__sigasWd` não existe. O
//   probe agora se identifica (`frame`, `pagina`, `wdDefinido`,
//   `codigoNovoP03`). **P0-3 continua PENDENTE até o probe confirmar no `/dev`.**
//   Fora do escopo: `moduloLicitados:3616`, `moduloUsuarios:1943` e
//   `moduloFornecedores:807` ainda nascem com `timeoutMin: 15`.
// - 10/11 (P0-3 FECHADO): validação real concluída no `/dev` (deployment Head)
//   no frame **`UserHtmlFrame(UserCodeAppPanel)`** — a página do app **não** está
//   em `top` (shell de sandbox do Google, `goog.script.init` + `sandboxFrame`,
//   lista `functionNames` com `\x22`) nem em `userCodeAppPanel?createOAuthDialog=true`
//   (harnês OAuth de 2 KB, filho `/blank`); depois de reload o seletor lista os
//   dois com nome parecido, então **reconfirmar sempre com `wd: true` +
//   `pagina: "MENU"`**. `location.reload()` dentro do frame do app dá tela
//   branca (sem `?page=menu`) — recarregar a aba inteira (F5). Evidências dos 4
//   caminhos: (1) código servido — `pred_cruto: true`, `t0_antigo: false`,
//   `validacaoInicial: false`, `fallback_NOVO_2020: true`, `fallback_ANTIGO_1520:
//   false` e `trechoWatchdog` literal com `p.avisoSeg < p.timeoutMin * 60` +
//   `defaults 20/20`; (2) sucesso — `params servidor: {"avisoSeg":20,
//   "validadeHoras":24,"timeoutMin":20}`; (3) token inválido — `ℹ️ [SIGAS]
//   Nenhum token encontrado. Aguardando login manual.`, sem menu e sem card
//   ADMIN; (4) resposta inválida — predicado lógico: 6 ramos inválidos
//   (`timeout_zero`, `aviso_negativo`, `janela_maior`, `tipos_incorretos`,
//   `nulo`, `indefinido`) caem em `{20,20}` e `servidor_real` passa; o ramo de
//   **falha assíncrona não é forçável em runtime sem alterar código** — coberto
//   por `withFailureHandler` + `catch` idênticos no fonte (limitação
//   registrada, não presumida). **Deploy:** o proprietário implantou a Versão
//   553 no `Teste4` → produção `/exec` promovida para o código atual (o `@550`
//   anterior era a Versão 550 de 09/11 08:06, criada entre os pushes do P0-1 e
//   do P0-2 — por isso não tinha `_bootstrapApp`). Sem função pública nova:
//   suíte v1.21 (485/485) e `diagnosticarSistema()` v4.20 seguem válidos.
//   Commits: `369c8ce` (código), `de368be` (docs), `120d1d2` (limpeza
//   agendada no checkpoint). Próximo lote na época: **P0-4** (lazy load de
//   jQuery/Select2/jsPDF/FontAwesome) — **FECHADO em 11/11/2026**.
// - 10/11 (P0-4 aplicado, validação pendente): commit `bebb441` — 5 HTMLs.
//   Helper inline `window.sigasLazy` (nos 3 módulos): `script(url, predicado)`
//   memoizado (1 request por URL; sai do cache em erro para permitir retry),
//   `jQuerySelect2()` e `libPdf()` — só resolvem quando o global existe
//   (`jQuery.fn.select2`, `jsPDF.API.autoTable`). jsPDF/autoTable saíram dos 3
//   `<head>`/corpos e só carregam no clique dos **7 botões de PDF**
//   (`gerarPdfRecebidos`, `gerarPdfRecebimentoList`,
//   `gerarPdfRegistroRecebimento(dados)`, `gerarPdfLicitacoes`, `gerarPdfLogs`,
//   `gerarPdfDiagnosticoCliente`, `gerarPdfFornecedores`), com o padrão
//   `if (!window.jspdf…) { sigasLazy.libPdf().then(reexecuta).catch(msg); return; }`.
//   Por arquivo: **Fornecedores** — jQuery/Select2 (JS+CSS) **removidos** (0
//   ocorrências de uso); **Usuários** — jQuery/Select2 pré-carregados só quando
//   ocioso, guarda `throw "jQuery não carregou"` virou `console.info`, filtros
//   do Logs passaram a usar `_selVal`/`_selLimpar`; **Licitados** —
//   jQuery/Select2 pré-carregados em background porque o boot dos filtros usa,
//   `popularSelectsRecebidos()` virou assíncrona (a `aplicarFiltros()` só roda
//   depois, preservando a ordem) e `fillSelect2`/`_licSelect2`/`_licSelect2Obj`
//   ganharam fallback para `<select>` nativo; **login/menu + 3 módulos** —
//   FontAwesome com `media="print" onload="this.media='all'"` (não bloqueia o
//   paint; ícones podem "piscar", aceito). Validação local: 18 blocos `<script>`
//   inline com `node --check` (0 falhas), teste do `sigasLazy` com DOM/CDN
//   simulados (22 asserts) e dos fallbacks sem jQuery (7 asserts) — todos
//   verdes; `git diff --check` limpo; escopo clasp 18/18. **Enviado ao Apps
//   Script** em 11/11/2026 (`clasp push --force`, 18 arquivos, 11:28:57) e
//   publicado na implantação de teste **`@556 - P0-4 validacao`**
//   (`AKfycby-hQn7Ev4c3wlOIyui-OmKeU7bhOWH3hgL7sRNXOjutaWJNTlt5XxqcuCcmxTVpRXAUA`);
//   **produção intocada em `@553 - Teste4.1`**. Sem função pública nova:
//   suíte v1.21 (485/485) e `diagnosticarSistema()` v4.20 seguem válidos.
// - 11/11 (P0-4 **FECHADO**): validação real na implantação **`@556 - P0-4
//   validacao`** — **toda verde**. **Licitados:** os 4 filtros da aba Recebidos
//   em select2 (`fFornecedor` 264 / `fItem` 1024 / `fConsumidor` 4 /
//   `fClassSecundaria` 9 opções, `data-select2-id` + `.select2-container`,
//   `containersSelect2: 4`), tabela com 621 linhas, **jsPDF ausente no boot**
//   (`jspdf:false`) e carregado **só no clique** (`jspdf.umd.min.js` 1×,
//   `jspdf.plugin.autotable.min.js` 1×, `duplicados: []`).
//   **Usuários:** boot sem jQuery, aba Logs com select2 (`logUsuario` 14 /
//   `logAcao` 28 opções), PDF dos logs e PDF de Diagnóstico geram.
//   **Fornecedores:** `jQuery:"undefined"`, `select2:false` e **zero** request
//   para jquery/select2 — só FontAwesome (+ jsPDF no clique).
//   **Login/Menu:** FontAwesome com os woff2 dos ícones carregados.
//   **Todas as telas: 0 erros** capturados (`uncaught: 0`, `total: 0`).
//   **Fallback de CDN exercitado de verdade** (jQuery+Select2 bloqueados):
//   `jQuery:"undefined"`, `containersSelect2: 0`, os filtros caem para
//   `<select>` **nativo e populado** (263/1023/3/8 opções) e **a tela não
//   quebra** — `uncaught: 0`. **Lições guardadas:** o probe tem de rodar no
//   frame `UserHtmlFrame(UserCodeAppPanel)` (o shell `top` não serve o app);
//   o `/exec` de uma implantação **versionada** serve o snapshot antigo (por
//   isso `p04:false` na `@553`); `Invoke-WebRequest` nas URLs `/exec` devolve
//   a página de login do Google (945 KB) — o HTML do app não é inspecionável
//   por HTTP anônimo; o marcador do FontAwesome é `onload="this.media='all'"`
//   (o `media="print"` some em runtime); e o jQuery aparece **2×** no cenário
//   de CDN bloqueada porque o cache memoizado é limpo no erro (retry por
//   válida. **Contratos:** nenhuma função pública nova → suíte v1.21 (485/485)
//   e `diagnosticarSistema()` v4.20 seguem válidos. **HEAD fechado publicado**
//   na implantação **`@557 - P0-4 fechado`**
//   (`AKfycbxAJkQgx2LlpfTQdQLxlI3dkQ-2IiAjCic_B5MobzOmrhOl5cNuIdUma5WGN2wZl3I8ng`,
//   criada em 11/11/2026 — para liberar a vaga no limite de 20 implantações
//   versionadas, a `@466 - Card Testes visível + telaTestes` foi removida).
//   **Produção segue intocada em `@553 - Teste4.1`** (P0-1+P0-2+P0-3); a
//   promoção do P0-4 para a produção é passo separado, com autorização do
//   **⚠️ Lição de operação (custo de 1 ciclo):** o botão "Ambiente de Testes" abre
//   `getScriptUrl()` — a URL em uso. Testando pela **produção**, ele abre a implantação
//   **versionada** (snapshot antigo, com o artefato de patch) e a tela trava de novo, sem
//   nenhuma pista. **Para validar código novo, entrar sempre pelo `/dev`.** O
//   `telaTestes.html` virou v1.3 com a marca visível "(tela v1.3)" (aparece ANTES do boot)
//   para dar essa pista na hora.
//   **PROMOÇÃO FINAL (11/11/2026, 12:05):** o proprietário **rotacionou as credenciais do `clasp`**
//   (o `refresh_token` antigo tinha sido exposto no log de uma ferramenta por erro do agente) e refez
//   o login. O `.clasprc.json` **do projeto** ficou com o token revogado (`invalid_grant` — o
//   `clasp login` só atualiza o **global**): foi **sincronizado** com o global, sem apagar nada do
//   dono, e o `clasp status` voltou a listar 18/18. Como o push das docs tinha entrado **depois** da
//   558, foi criada e promovida a **versão 559** — a produção serve **byte-a-byte o git HEAD**.
//   **PROMOÇÃO (11/11/2026, autorizada pelo proprietário):** o deployment de produção
//   `AKfycbwgfTogb7m-...` foi promovido da **versão 557** (P0-4) para a **versão 558**
//   ("P0-5 + P0-6 fechados (cache de sessao + avatar adiado)") — **mesma URL `/exec`**.
//   Conferência pré-PUT: conteúdo do servidor **SHA-256 idêntico** aos 18 arquivos do workspace
//   validado. **Rollback:** reverter o `versionNumber` para 557.
//   **GANHO REAL MEDIDO (11/11/2026 13:07):** `cronometrarCacheSessaoP05()` (sem tocar em
//   `uteis.js`) — com cache (hit) **41,3 ms** vs caminho antigo **432,6 ms** → **90,5% de
//   redução** por validação (391,3 ms; 10,5× mais rápido; pela mediana 89,2%); pior caso
//   (cache miss) **520 ms**; saldo ≈ **−695 ms por minuto de tela ativa**, sob a hipótese explícita
//   de 3 validações por minuto (2 hits + 1 miss). Um ping individual a cada 20 s economiza
//   **391,3 ms**, não 1.173,9 ms. Detalhes, método e
//   limites na memória (seção "Ganho real do P0-5 medido no editor").
//   **FIM DO CICLO (11/11/2026):** **P0-5 e P0-6 FECHADOS.** O Bloco D foi confirmado
//   (tela `?page=testes` → "Testes do Navegador" → **NAV-09 PASSOU 16/16**) e os blocos A, B
//   e C foram feitos **no `/dev`** (confirmado pelo proprietário). Com a suíte no editor
//   (646/646, 0 falhas, 38 casos, 275,66s), o `validarCacheSessaoP05()` (75/75) e o
//   `diagnosticarSistema()` v4.24 (24 ok / 4 avisos / 0 falhas), os dois ciclos têm evidência
//   real. **A produção foi promovida depois** (v557 → v558 → **v559**, mesma URL `/exec`; ver o
//   §0 e a entrada de promoção acima).
//   **Próximo passo (11/11/2026):** os **blocos A, B e C do roteiro de navegador foram
//   confirmados** pelo proprietário (login/menu/avatar com atraso, watchdog, leitura, logout,
//   acesso após logout, token inválido, console limpo e coluna MARCA). Falta **só o Bloco D**:
//   abrir a tela `?page=testes` (destravada pela correção do artefato de patch) e rodar o
//   **"Testes do Navegador"** para o `NAV-09` (esperado: PASSOU 16/16). A promoção da produção
//   depende disso e da autorização explícita do proprietário.
// - 11/11 (**promoção do P0-4 para a produção**): o deployment de produção
//   `AKfycbwgfTogb7m-...` (o mesmo da `@553 - Teste4.1` — **mesma URL `/exec`**
//   e mesma configuração `ANYONE` / `USER_ACCESSING`) foi **promovido da
//   versão 553 para a 557** via `projects.deployments.update` (PUT na API do
//   Apps Script; o `clasp` 3.4.1 **não** tem comando de promoção e o PATCH
//   é `404` — o método correto é **PUT**). **A URL de produção não mudou**
//   (nenhum link/bookmark quebra). **Rollback:** a versão 553 continua na
//   lista de versões; basta reverter o `versionNumber` para 553.
//   **Verificado por inspeção da versão 557** (`projects.getContent`):
//   `sigasLazy` nos 3 módulos, `media="print" onload` nos 5 HTMLs, **zero**
//   `<script src="https://…">` estático, `sigasLazy.libPdf()` = 4+2+1 = **7
//   botões**. **O código promovido é byte-a-byte o validado no navegador** —
//   entre as versões 556 (validada) e 557 só mudou a documentação.
//   **P0-5 registrado como CICLO SEPARADO**, a ser desenvolvido **apenas em
//   `/dev`** até ter validação real própria, com as restrições do
//   proprietário: chave **por token** (nunca global); cachear **somente
//   validações positivas**; armazenar **email, status, últimaActivity e o
//   vencimento absoluto**; **conferir o vencimento absoluto localmente**
//   antes de aceitar o cache; **TTL máximo de 60s**; **nunca transformar
//   erro de cache em autorização**; **remover o cache no logout** e
//   **invalidá-lo ao encerrar sessões**; `validarTokenSessao()` segue como
//   **autoridade final**. **Ponto crítico:** sem invalidação explícita, um
//   token encerrado continuaria válido por até 60s — se não houver garantia
//   de invalidação distribuída, reduzir o TTL ou não aceitar cache para
//   sessões encerradas. Testes exigidos: token válido em cache · token
//   inexistente · token expirado · token encerrado · logout seguido de
//   leitura · cache expirado · falha do CacheService · token recém-expirado
//   não aceito apenas por estar no cache.
// - 11/11 (P0-5 **APLICADO** + P0-6 **APLICADO** — aguardando validação real):
//   **P0-5** (cache de validação de sessão, `uteis.js` v1.14 + `config.js` v1.14):
//   chave **por token** (`sessao:v1:` + SHA-256 do token — nunca global e nunca com o
//   token em claro); armazenamento **somente de validação POSITIVA** (sessão ATIVA, dentro
//   da validade); payload com `em`, `st`, `sid`, `ult`, `ini`, **`ven`** (vencimento
//   absoluto calculado), `dsp`, `g`; **vencimento absoluto e inatividade conferidos
//   LOCALMENTE** (o TTL do CacheService sozinho não basta); **TTL máximo de 60s** com
//   **teto absoluto** (configuração acidental não passa de 60s); `validarTokenSessao`
//   continua sendo a **autoridade final** (cache ausente, inválido, inconsistente ou com
//   erro ⇒ fluxo normal, fail-closed); a entrada de cache **não renova o TTL**, então a
//   validação autoritativa (que grava `ULTIMA_ATIVIDADE`) acontece em ≤60s — o cache
//   nunca mantém viva uma sessão sem atividade real; **invalidação** no logout
//   (`encerrarSessao`, em todos os caminhos de retorno), no encerramento de sessões
//   anteriores (`_encerrarSessoesAnteriores`, token a token) e na auto-cura de sessão
//   expirada (`_marcarSessaoExpirada`); **`_tokenRotaValido` NÃO usa o cache** (o gate
//   de rota do Web App `access:ANYONE` continua fail-closed e lendo a SESSOES de verdade).
//   Limitação aceita e documentada: o CacheService é **por script**, então a invalidação
//   distribuída funciona; se o `remove` falhar, a entrada pode sobreviver até o TTL
//   (60s) — a falha vai para o `Logger` e **nunca** vira autorização.
//   **P0-6** (avatar adiado, 4 telas): a carga da foto saiu do `DOMContentLoaded` e
//   passou a esperar o sinal **`sigasTelaPronta`** (emitido pelo boot quando a tela
//   montou) + **`requestIdleCallback`** (`timeout: 800ms`; fallback `setTimeout(250)`),
//   com rede de segurança de 3s; **nunca** sem token, **nunca** duplicado, **ignora** a
//   resposta de uma sessão antiga (logout), **fallback visual** (ícone) preservado sem
//   foto ou em erro, e o bloco **idêntico** nas 4 telas (`menuPrincipal`,
//   `moduloUsuarios`, `moduloLicitados`, `moduloFornecedores`) — sem biblioteca nova e
//   sem mexer na aparência congelada dos cards.
//   **Testes (R14):** `SESS-CACHE-01` (75 asserções), `AVATAR-01` (66 asserções) e
//   `NAV-09` (módulo de navegador — avalia a **fonte real** do carregador extraída do
//   servidor). Diagnóstico **v4.23** com `cache_sessao` e `avatar_p06`; suíte **v1.23**
//   (37 casos, cobertura 101/101).
//   **Validação EXECUTADA (local):** `node --check` 10/10 JS e 19/20 blocos `<script>`
//   (a 1ª falha é **pré-existente** e idêntica no HEAD); `git diff --check` limpo;
//   **harness Node/VM com o código real** (CacheService/SpreadsheetApp/Utilities
//   simulados): `SESS-CACHE-01` **75/75**, `AVATAR-01` **66/66**, `HTML-01` **20/20**,
//   cobertura **103/103**, `cache_sessao`/`avatar_p06`/`html_patch` **ok**; **comparativo
//   HEAD × workspace no mesmo harness: 0 regressões** (469→**562** asserções; as mesmas 36
//   falhas de artefato do mock antes e depois). `clasp push --force` com **18/18 arquivos**
//   em 11/11/2026 — **para o `@HEAD` (`/dev`)**; a **produção foi promovida depois** (v557 →
//   v558 → **v559**, ver §0 e §10).
//   **JÁ EXECUTADO NO EDITOR (11/11/2026):** `testarSistemaCompleto()` → **646/646, 0 falhas,
//   38 casos, 275,66s** (v1.24, já inclui o `HTML-01` 20/20; a 1ª execução foi 626/626 em
//   336,61s); `validarCacheSessaoP05()` → 75/75; `diagnosticarSistema()` **v4.24 →
//   24 ok / 4 avisos / 0 falhas** (28 testes; `cache_sessao`, `avatar_p06` e `html_patch` **ok** —
//   os 4 avisos são de dados conhecidos).
//   **VALIDADO NO NAVEGADOR (`/dev`) pelo proprietário (11/11/2026):** blocos A (login, menu,
//   avatar com atraso, console limpo), B (watchdog ~21 min com "Permanecer", logout, acesso
//   depois do logout, token inválido), C (coluna **MARCA** visível, **Validade** continua
//   oculta na tabela principal, viewport estreito com rolagem horizontal; `.rec-itens-table`
//   **não** foi alterado) e D (tela `?page=testes` → "Testes do Navegador" → **NAV-09
//   PASSOU 16/16**).
//   **GANHO REAL DO P0-5 MEDIDO (11/11/2026, editor):** `cronometrarCacheSessaoP05()` (sem tocar
//   em `uteis.js`) mediu **41,3 ms** com o cache (hit) contra **432,6 ms** pelo caminho antigo
//   (leitura da SESSOES inteira + gravação de `ULTIMA_ATIVIDADE`, replicado no script de teste) →
//   **90,5% de redução** por validação (391,3 ms; 10,5× mais rápido; pela mediana, 89,2%). O pior
//   caso (cache miss, 1 a cada 60 s de uso contínuo) é **520 ms** (+20,2% vs o antigo — o overhead
//   do CacheService). Saldo líquido ≈ **−695 ms por minuto de tela ativa** (≈ 42 s de servidor
//   por hora de tela). Medido com a SESSOES em 51 linhas: o ganho % **cresce** com o volume (o
//   caminho antigo é O(n), o cache é O(1)). A hipótese correta para o saldo é 3 validações
//   por minuto (2 hits + 1 miss); não são 3 validações a cada 20 s. Um ping individual a cada
//   20 s economiza 391,3 ms. O valor de 1.173,9 ms por 20 s não é válido.
//   **PROMOVIDO PARA A PRODUÇÃO** com autorização explícita do proprietário: v557 → v558 →
//   **v559**, **mesma URL `/exec`**, conteúdo servidor **byte-a-byte igual ao HEAD de promoção
//   `bb4739e`**. A instrumentação posterior de cronometragem em `testeSistema.js` não está no
//   `@559`
//   (SHA-256 de 18/18 arquivos). **Rollback:** reverter o `versionNumber` para 557.
//   **ÚNICO PASSO OPERACIONAL RESTANTE:** a **fumaça pós-deploy** (§3.3) na URL de produção —
//   login, menu e avatar · três módulos · PDFs · watchdog e "Permanecer" · logout e F5 ·
//   console sem erros.
//
// - 11/11 (P0-6, correção): **TELA `?page=testes` TRAVADA EM "CARREGANDO..."** — defeito //   PRÉ-EXISTENTE (commit `0dd0cbe`, 27/10/2026) que nenhum guarda pegava: um patch colado //   por engano deixou a linha `+      window.__TT_FONTES = estadoTela.fontesFrontend;` dentro //   do `<script>` do `telaTestes.html`. Isso derruba o JavaScript INTEIRO da tela (SyntaxError) //   → nenhum listener registrado → o overlay nunca some e **nenhum botão funciona**. Corrigido //   (removido o `+` e a linha duplicada); os **20 blocos `<script>`** dos 7 HTMLs passam no //   `node --check` (antes 19/20 — a falha era ignorada como "artefato do extrator"). Guarda nova: //   caso **`HTML-01`** (20 asserções, artefato de patch e marca de conflito de merge nos HTMLs e //   JS) na suíte **v1.24** + teste **`html_patch`** no diagnóstico **v4.24**. A lição ficou //   registrada: **rodar `node --check` nos blocos `<script>` dos HTMLs antes de publicar** — o //   `node --check` nos `.js` não enxerga HTML.
//
// ### 10.1 Lição principal do incidente 07/10
//
// A ausência aparente no wrapper não prova ausência no IFRAME. Diagnosticar DOM
// somente pela própria página, pelo log de carga ou por Elements-search. Não
// reconstruir HTML de memória. Restaurar somente verbatim de backup.
//
// ### 10.2 Lição dos falso-positivos v4.1 (09/10)
//
// Monkey-patch (Object.create, .apply, .call) em google.script.run gera falso-
// positivo em scanners textuais. Corrigido com DENY-list de built-ins + exigência
// de "(" imediato após o nome + bail-out em forma de atribuição. Helpers server
// chamados por outros servers não são órfãos; corrigido com varredura do toString()
// das funções contratadas.
//
// ### 10.3 Lição do P1-1 / A0 (12/11/2026): "não há regressão" ≠ "não há código perigoso"
//
// O commit `1dce3fc` (05/11/2026, "fix de encoding") devia SUBSTITUIR um log com
// mojibake e INSERIU um bloco inteiro (paginação + cache) dentro de
// `listarRegistrosLicitados`. O bloco caiu dentro do ramo `if (!sh)` —
// inalcançável — e citava `parametros` e `_obterDoCacheLeitura`, que NÃO
// existem no workspace. A produção nunca quebrou (comprovado por execução do
// código real em Node/VM), mas o perigo era LATENTE: reindentar o guard, ou
// qualquer refatoração, transformaria o `ReferenceError` em erro ATIVO — e o
// `catch` engole, devolvendo `[]` em silêncio (a tela "Recebidos" vazia sem
// erro visível). Lição: **um patch de "substituição" que insere em vez de
// trocar precisa ser conferido por contagem de linhas e por diff**, não por
// `node --check` (que só valida sintaxe). E a documentação que diz "voltou ao
// HEAD" só vale se o HEAD for o código limpo — aqui o HEAD **era** o resíduo.
//
// **Lição 2 (12/11/2026) — o bypass do EDITOR em testes de guard.** A 1ª
// execução real da suíte acusou FALHA no `LEIT-01` **com o código correto**:
// a asserção "token falso ⇒ lista vazia" é INVÁLIDA no editor, porque
// `exigirNivel()` devolve `via:'EDITOR'` quando `_editorDoProprietario()`
// autoriza o dono (C03/C04 por design — é o mesmo motivo pelo qual o
// `leit_guard` do diagnóstico reporta "runtime fail-closed skipado no editor").
// O projeto **já tinha** o padrão certo no `GUARD-01`
// (`testeSistema.js:1430`: `if (contextoEditor.ok) { _assert(true, 'SKIP …'); return; }`)
// e o novo caso não o seguiu. Regras: (1) **antes** de escrever asserção de
// fail-closed, ver como os casos vizinhos tratam o contexto do editor;
// (2) no editor, o guard é coberto **estaticamente** (a presença de
// `exigirLeitura` no fonte) e o **runtime** é validado no Web App;
// (3) um teste que falha no editor mas passa no Web App é, por padrão,
// **bug de teste** até prova em contrário — investigate o bypass antes de
// culpar o código de produção.
//
// **Lição 3 (12/11/2026) — "1,19 mil linhas sem Nº OF" NÃO é o total.** A
// estimativa do volume do BDPROCESSOS saiu 3,4× baixa porque a nota do
// `Agents.js` §6.1 descreve o subconjunto **sem** Nº de OF, não a tabela
// inteira. O `diagnosticarSistema()` entregou os números reais: **3.991
// linhas**, das quais 1.193 sem OF. O baseline correto é **286.443 células**
// em `listarRegistrosLicitados` (não 121.632). Números de volume que não
// vêm de uma medição precisam ser rotulados como estimativa **na própria
// tabela** — e revisados assim que a medição real existir.
//
// --------------------------------------------------------------------------
//
// ## 11. Procedimento obrigatório para cada alteração
//
// ### Antes
//
// 1. Ler este documento e localizar regras afetadas.
// 2. Fazer busca global pela função, ID, classe, coluna ou contrato.
// 3. Identificar arquivo e bloco completo.
// 4. Criar backup datado.
// 5. Declarar risco e plano de rollback.
//
// ### Durante
//
// 1. Alterar o menor escopo compatível com a regra.
// 2. Não fatiar blocos marcados.
// 3. Não criar duplicatas.
// 4. Atualizar contratos de diagnóstico no mesmo ciclo.
// 5. Manter mudanças de servidor e cliente sincronizadas.
//
// ### Depois
//
// 1. Validar sintaxe e IDs críticos.
// 2. Executar diagnósticos relevantes.
// 3. Executar fumaça do fluxo.
// 4. Gerar PDFs necessários.
// 5. Atualizar versões e este documento.
// 6. Registrar data, motivo, arquivos, testes e resultado.
// 7. Só então publicar nova versão /exec.
//
// ### Registro de mudança
//
//   CHANGELOG
//   Data:
//   Versão do documento:
//   Motivo:
//   Arquivos alterados:
//   Contratos alterados:
//   Regras afetadas:
//   Backup:
//   Testes executados:
//   Resultado:
//   Riscos remanescentes:
//   Rollback:
//
// --------------------------------------------------------------------------
//
// ## 12. Checklist de auditoria da IA
//
// Antes de concluir qualquer tarefa, responder internamente e, se relevante,
// informar ao proprietário:
//
// - [ ] Consultei a versão correta deste documento?
// - [ ] A mudança contradiz alguma regra ou decisão?
// - [ ] Pesquisei definições existentes?
// - [ ] Preservei colunas posicionais e contratos server/client?
// - [ ] Entreguei bloco completo ou arquivo inteiro?
// - [ ] Atualizei diagnósticos e versão?
// - [ ] Fiz backup datado?
// - [ ] Executei testes e fumaça?
// - [ ] Registrei o resultado?
// - [ ] Há alguma incerteza que precisa de confirmação?
//
// --------------------------------------------------------------------------
//
// ## 13. Template para próxima atualização
//
//   ATUALIZAÇÃO DO AGENTS_SIGAS
//   Versão anterior:
//   Nova versão:
//   Data:
//   Resumo em uma linha:
//
//   O QUE MUDOU
//   - 
//
//   ARQUIVOS E VERSÕES
//   - 
//
//   CONTRATOS/REGRAS AFETADOS
//   - 
//
//   DIAGNÓSTICOS ADICIONADOS OU ALTERADOS
//   - 
//
//   TESTES E DEPLOY
//   - 
//
//   NOVOS PONTOS FRÁGEIS
//   - 
//
//   FILA REVISADA
//   - 
//
//   BACKUP
//   - caminho:
//
// > Regra final: o diagnóstico deve se adequar ao sistema. Toda função, aba, regra,
// > rota, ID ou contrato novo precisa entrar neste documento e na Suite de diagnóstico
// > no mesmo ciclo.
//
// === FIM DO AGENTS_SIGAS v5.64 =============================================
