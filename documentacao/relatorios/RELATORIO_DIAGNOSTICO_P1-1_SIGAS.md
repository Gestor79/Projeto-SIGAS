# DIAGNÓSTICO P1-1 — SIGAS (leitura por colunas e paginação)

> Ciclo **P1-1**. Este documento é o **diagnóstico e a medição** exigidos pelo
> `../prompts/PROMPT_SENIOR_P1-1_SIGAS.md`. **Nenhum arquivo de código foi alterado.**
> Fonte de verdade: `../../Agents.js` (v5.52) · `../../sigasMemory.md` (v40) · `../../config.js` (v1.14).
> Data: 12/11/2026 · HEAD `93b5e1d` · branch `main` (ahead 51 de `origin/main`).

---

```text
DIAGNÓSTICO P1-1
Estado do Git:
Funções candidatas:
Abas e volumes medidos:
Baseline:
Arquivos autorizados:
Contratos afetados:
Riscos:
Rollback:
Testes planejados:
Decisão proposta:
Confirmação necessária para editar: sim
```

---

## 0. CONFLITO DETECTADO (bloqueante para o lote — ver §2)

O prompt e a memória afirmam que *"a tentativa anterior de P1-1 foi revertida"* e que
o `../../mdlicitados.js` *"voltou a ficar igual ao HEAD"*. **Isso é verdade apenas em
relação ao HEAD — e o HEAD contém o resíduo da tentativa, não o código limpo.**

O commit `1dce3fc` ("fix: encoding UTF-8 do ../../config.js (mojibake) + memória v10",
05/11/2026) deveria **substituir** um log com mojibake, mas **inseriu** um bloco
inteiro de código no meio de `listarRegistrosLicitados`. Esse bloco:

- chama `parametros.pagina` — **`parametros` não existe em nenhum arquivo do projeto**;
- chama `_obterDoCacheLeitura(...)` — **a função não existe**;
- usa `cacheProc` / `cacheLic` **antes** de declarados;
- usa `d.length` **antes** de `var d = ...`;
- e o `../../config.js` (linhas 607-611) ficou com as constantes órfãs
  `ITENS_POR_PAGINA`, `MAX_ITENS_POR_PAGINA`, `PAGINA_ATUAL_PARAMETRO`
  — **referenciadas apenas por esse bloco morto**.

**Estado real (medido, não suposto):** o bloco inteiro está **dentro** do ramo
`if (!sh) { ... }` ("aba não encontrada"), logo é **inalcançável** quando a aba
existe. Executei o código real em Node/VM com planilhas simuladas:

```text
listarRegistrosLicitados("tok")  -> array(3)   [OK]  3 leituras, 74 células
filtrarRegistrosLicitados({ano})  -> array(3)   [OK]
```

**Conclusão: NÃO é regressão em produção.** A produção `@559` funciona. É
**código morto** — uma mina: qualquer reindentação, refatoração ou remoção do
guard `if (!sh)` transforma o `ReferenceError` em erro **ativo**, e a leitura
passa a devolver `[]` silenciosamente (o `catch` engole e devolve lista vazia).

**Impacto no P1-1:** o lote **precisa** remover esse resíduo antes de tocar
`listarRegistrosLicitados` — é literalmente o patch que o prompt proíbe
("não restaurar aquele patch") e é a mesma função que será otimizada.

**Não é CONFLITO que exija decisão de escopo**: a correção é a remoção de
código morto, sem mudança de contrato. Mas ela **precisa de autorização
explícita**, porque toca a função-alvo do lote.

---

## 1. Estado do Git

| Item | Valor |
|---|---|
| HEAD | `93b5e1d` — "docs: fechar smoke e preparar ciclo P1-1" |
| Branch | `main` (ahead 51 de `origin/main`) |
| Árvore rastreada | **limpa** na época (`git status --short` só mostrava 10 itens não rastreados pré-existentes). Em 03/12/2026 esses itens e a documentação rastreada foram reorganizados; ver `../LEIA-ME.md` |
| Commit que introduziu o resíduo | `1dce3fc` (05/11/2026) |
| Último commit que tocou `../../mdlicitados.js` | `1dce3fc` (05/11/2026) |
| `node --check` (9 JS) | **9/9 OK** |
| `../../verificar-escopo-clasp.ps1` | **OK — 18 arquivos** (não mexer; `*.md` fora do push) |
| Deploy em produção | `@559` (`AKfycbwgfTogb7m-…`), mesma URL `/exec`; rollback = reverter `versionNumber` para 557 |
| Documentos lidos (obrigatórios) | `../../AGENTS.md`, `../../Agents.js` (1359 l.), `../../sigasMemory.md` (1836 l.), `RELATORIO_PROBLEMAS_MELHORIAS_SIGAS.md`, `RELATORIO_PROBLEMAS_MELHORIAS_SIGAS_V2_EXECUCAO_CONTROLADA.md`, `RELATORIO_PERFORMANCE_SIGAS.txt`, `../checkpoints/CHECKPOINT_CONTINUIDADE_P0-1_2026-11-06.md`, estado do Git/diff/commits |

### Divergências doc ↔ código encontradas (as 3 checagens do prompt)

| # | Documento diz | Código real diz | Veredicto |
|---|---|---|---|
| D1 | "P1-1 revertido; `../../mdlicitados.js` voltou a ficar igual ao HEAD" | o **HEAD** tem o resíduo morto (`1dce3fc`) | **divergência real** (§0) |
| D2 | "a tentativa usava `lerRangeAba`, que não existe" | `lerRangeAba` **realmente não existe**; os resíduos vivos são `parametros` e `_obterDoCacheLeitura` | **memória parcialmente incorreta** — o nome cited no log não é o que sobrou no código |
| D3 | `../../config.js` "somente se forem necessárias constantes de paginação" (`RELATORIO…V2` §7) | `../../config.js` **já tem** `ITEMS_POR_PAGINA`/`MAX_ITENS_POR_PAGINA`/`PAGINA_ATUAL_PARAMETRO` (órfãs, §0) | **resíduo a remover** |

---

## 2. Funções candidatas

### 2.1 Inventário real (`getDataRange().getValues()`)

| Arquivo | Ocorrências | Onde |
|---|---|---|
| `../../mdlicitados.js` | **44** | BLOCO 2 (Recebidos), BLOCO 3 (recálculos), BLOCO 4 (cache/OF), BLOCO 5 (Recebimento), BLOCO 6/7 (BDBR), BLOCO 8 (Licitações) |
| `../../uteis.js` | 12 | sessão, LOGIN, SESSOES, logs, fotos |
| `../../mdusuarios.js` | 7 | LOGIN, LOGS |
| `../../mdFornecedores.js` | 3 | BDFORNECEDORES |
| `../../diagnosticos.js` | 14 | diagnóstico (fora do escopo do lote) |
| `../../testeSistema.js` / `../../testesRunner.js` | 16 | testes (fora do escopo) |

### 2.2 Funções **de produção** que chamam o frontend (`google.script.run`)

| Função | Arquivo:linha | Chamada por | Colunas realmente usadas |
|---|---|---|---|
| `listarRegistrosLicitados` | `../../mdlicitados.js:171` | aba **Recebidos** (abrir) e a cada `carregarRegistros()` (salvar/excluir/armazenar) | BDCAD-REC **14/14** · BDPROCESSOS **3/59** · BDLICITAÇÕES **2/21** |
| `filtrarRegistrosLicitados` | `../../mdlicitados.js:471` | aba **Recebidos**, **só quando há filtro de data** | delega a `listarRegistrosLicitados` → mesma leitura + filtro de 7 campos |
| `obterAnosLicitados` | `../../mdlicitados.js:432` | aba **Recebidos** (popular `fAno`) | BDCAD-REC **1/14** (`COL_REC_ANO`) |
| `listarRecebimentos` | `../../mdlicitados.js:995` | aba **Recebimento** (abrir) | BDPROCESSOS **21/59** |
| `obterAnosRecebimento` | `../../mdlicitados.js:1175` | aba **Recebimento** (popular `fRAno`) | BDPROCESSOS **1/59** (`COL_PA_ANOPROCESSO`), mas via `listarRecebimentos` → **59/59** |
| `getOfRecebimentoCompleta` | `../../mdlicitados.js:942` | **abrir 1 OF** | delega `listarRecebimentos` (59) + `_mapLicitacoes` (21) + `_mapaFornecedores` (11) |
| `getDadosOfRecebimento` | `../../mdlicitados.js:1036` | (servidor; não usado pelo HTML atual) | BDFORNECEDORES **2/11** + `listarRecebimentos` (59) |
| `getItensOfRecebimento` | `../../mdlicitados.js:1071` | (servidor; não usado pelo HTML atual) | idem |
| `listarLicitacoes` | `../../mdlicitados.js:1785` | aba **Licitações** | BDLICITAÇÕES **19/21** + `_mapaProcessosPorCodLic` (**já lê só 12/59**) |
| `obterAtasLicitacoes` | `../../mdlicitados.js:1882` | modal de prorrogação | BDLICITAÇÕES **3/21** |
| `obterOpcoesLicitacoes` | `../../mdlicitados.js:1910` | selects da aba Licitações | LISTA ITEMS **4/4** · BDFORNECEDORES **1/11** · BDLICITAÇÕES **2/21** |
| `listarUsuarios` | `../../mdusuarios.js:12` | aba **Cadastro** | LOGIN **5/6** (pula `SENHA`) |
| `listarLogs` | `../../mdusuarios.js:173` | aba **Logs** | LOGS **dinâmico** (cabeçalhos lidos em runtime) → **não dá para projetar colunas** |
| `getLogOptions` | `../../mdusuarios.js:217` | aba **Logs** (2º select) | idem |
| `listarFornecedores` | `../../mdFornecedores.js:20` | aba **Cadastro** | BDFORNECEDORES **11/11** → **sem ganho possível** |

### 2.3 A técnica **já existe e está em produção** (precedente interno)

`../../mdlicitados.js:1674` — `_mapaProcessosPorCodLic()`:

```js
var largura = Math.max(COL_PA_ID, COL_PA_CODLIC, COL_PA_NPROCESSO, COL_PA_QTD) + 1;
var d = sh.getRange(2, 1, ultima - 1, largura).getValues();
```

Já lê BDPROCESSOS em **12/59 colunas**, cacheia em `_LIC_CACHE.PROCESSOS` e
invalida em `_invalidarCacheProcessosLicitacao()` (chamado em `../../mdlicitados.js:2129`
e `:2326`, nas escritas que mexem em `CODLIC`). **É exatamente a ação pedida no
backlog C22** (`../../sigasMemory.md:1553-1555`: *"`getRange(2,1,lastRow-1,lastCol)` e
projeção das colunas usadas"*).

**Consequência:** o P1-1 **não precisa inventar `lerRangeAba`** — basta replicar
o padrão já validado no mesmo arquivo. Nenhuma função nova, nenhum contrato novo.

---

## 3. Abas e volumes medidos

### 3.0 Volumes REAIS (medidos no editor em 12/11/2026 — substituem as estimativas)

> **As medições reais invalidaram a estimativa mais pessimista do diagnóstico.**
> Eu tinha lido "1,19 mil linhas sem Nº OF" (`../../Agents.js:669`) como se fosse o
> **total** do BDPROCESSOS. **Não é**: é o subconjunto **sem** Nº de OF. O
> total real é **3.991 linhas** — **3,4× maior** que a estimativa. Isso
> **eleva** o ganho esperado do A1 (ver §5).

| Aba | Linhas (dados) | Colunas | Células | Fonte da medição real (12/11/2026) |
|---|---|---|---|---|
| BDCAD-REC | **3.041** | 14 | 42.574 | `rec_integ`: "BDCAD-REC íntegro: **3041 IDs únicos**" · "Linhas BDCAD-REC com ANO='2026': **621**" |
| BDPROCESSOS | **3.991** | 59 | **235.469** | `cards` v2.9: "Linhas BDPROCESSOS (sem header): **3991**" · "Linhas com Nº DA OF VAZIO: **1193**" (ignoradas por `listarRecebimentos`) · `proc_agreg`: "linhas sem OF: **1193**" |
| BDLICITAÇÕES | **~400 (ESTIMATIVA)** | 21 | ~8.400 | **ainda não medida** — a aba não aparece no diagnóstico. É a única estimativa que restou |
| BDFORNECEDORES | **466** | 11 | 5.126 | `forn_integ`: "**466 fornecedor(es)**" |
| LOGS | **856** | 7 | 5.992 | `logs_saude`: "LOGS: **856 linha(s)**, 27 ações distintas" |
| LOGIN | **9** | 6 | 54 | `usr_integ`: "LOGIN íntegro: **9 usuário(s)**" |
| SESSOES | **30** | 7 | 210 | `sess_saude`: "SESSOES saudável: **30 linha(s)**" |

**Erros de estimativa que os números reais expuseram** (a lição vale para o
próximo ciclo):

| Aba | Minha estimativa | Real | Erro |
|---|---|---|---|
| BDPROCESSOS | ~1.190 | **3.991** | **−70 % (subestimou)** — confundi "linhas sem OF" com o total |
| BDCAD-REC | 3.073 | 3.041 | +1 % (boa) |
| BDFORNECEDORES | 464 | 466 | boa |
| LOGS | ~4.000 | 856 | +367 % (superestimou) |
| LOGIN | 16 | 9 | +78 % (superestimou) |
| SESSOES | 43 | 30 | +43 % (superestimou) |

> **Nota de honestidade:** as % de **redução** do A1 são **razão de colunas** e
> não dependem da contagem de linhas — então a projeção abaixo continua válida
> como *percentual*. O que mudou foram os **absolutos**, que cresceram (BDPROCESSOS)
> ou encolheram (LOGS/LOGIN) em relação à projeção inicial.

### 3.1 Proveniência das estimativas originais (superadas)


| Aba | Linhas | Colunas | Células | Origem do número |
|---|---|---|---|---|
| BDCAD-REC | 3.073 | 14 | 43.022 | linhas 2092 e 3073 citadas (`../../Agents.js:350,397`) · 1.024 ITENS distintos (`CHECKPOINT:417`) · 621 linhas no ano corrente (`tblBody`, `CHECKPOINT:420`) |
| BDPROCESSOS | **~1.190** | 59 | ~70.210 | "≈1,19 mil linhas sem Nº OF" (`../../Agents.js:669`) + linha 1109 citada · **ESTIMATIVA — confirmar `getLastRow()` no editor** |
| BDLICITAÇÕES | **~400** | 21 | ~8.400 | **ESTIMATIVA** (aba nova em 28/10) — confirmar no editor |
| BDFORNECEDORES | 464 | 11 | 5.104 | "base atual tinha 464" (`../../Agents.js:756`) |
| LOGS | ~4.000 | 7 | ~28.000 | **ESTIMATIVA** (sem expurgo — backlog C28) |
| LOGIN | 16 | 6 | 96 | 14 usuários (`CHECKPOINT:422`) |
| SESSOES | 43 | 7 | 301 | `CHECKPOINT:175` ("SESSOES saudável: 43 linhas") |

> **As % de redução são independentes da contagem de linhas** (razão de colunas).
> Os números absolutos de células escalam com a contagem real — por isso
> **A0 (medição real no editor) é obrigatória antes de qualquer implementação**.

### 3.2 Como medir a verdade no editor (A0, ~5 min, sem tocar em regra)

`../../diagnosticos.js:837` já publica o número de linhas sem OF na mensagem do
`proc_agreg` ("linhas sem OF: N"). Rodar `diagnosticarSistema()` no editor entrega:

- `semOF` real do BDPROCESSOS;
- os avisos do `infra_abas` (nº de colunas por aba).

Complementar com `getLastRow()` / `getMaxColumns()` das 6 abas num ponto de
entrada temporário **no editor** (não no push) → tabela de volumes exata.

---

## 4. Baseline

Medido com **harness Node/VM que executa o código real** (`../../config.js` + `../../uteis.js`
+ `../../mdlicitados.js` + `../../mdusuarios.js` + `../../mdFornecedores.js` carregados e instrumentados;
`getDataRange()`/`getRange()` contados; guards substituídos para isolar o custo de
negócio). Planilhas simuladas com os volumes da §3.1.

### 4.1 Por função

| função | chamadas de aba | **células lidas** | payload (est.) | por aba |
|---|---|---|---|---|
| `listarRegistrosLicitados` | 3 | **121.632** | ~1,3 MB | REC 43.022 · PROC 70.210 · LIC 8.400 |
| `filtrarRegistrosLicitados` | 3 | **121.632** | idem | idem |
| `obterAnosLicitados` | 1 | **43.022** | ~59 KB | REC 43.022 |
| `listarRecebimentos` | 1 | **70.210** | ~0,6 MB | PROC 70.210 |
| `obterAnosRecebimento` | 1 | **70.210** | ~4 KB | PROC 70.210 |
| `getOfRecebimentoCompleta` | 3 | **83.610** | — | PROC 70.210 · LIC 8.400 · FORN 5.000 |
| `getDadosOfRecebimento` | 2 | **75.310** | — | PROC 70.210 · FORN 5.100 |
| `listarLogs` | 1 | 28.000 | ~574 KB | LOGS 28.000 |
| `getLogOptions` | 1 | 28.000 | ~4 KB | LOGS 28.000 |
| `listarFornecedores` | 1 | 5.104 | ~163 KB | FORN 5.104 |
| `listarUsuarios` | 1 | 96 | ~2 KB | LOGIN 96 |

> ⚠️ **TABELA SUPERADA em 12/11/2026** pelos volumes REAIS (§3.0): o BDPROCESSOS
> tem **3.991** linhas (não ~1.190), então `listarRegistrosLicitados` lê
> **286.443** células (não 121.632) e `listarRecebimentos` lê **235.469**
> (não 70.210), com payload de ~2,7 MB. **A §5.0 é a tabela válida.**
> O baseline real, por função (mesmo harness, com os volumes reais):
>
> | função | chamadas | **células reais** | por aba |
> |---|---|---|---|
> | `listarRegistrosLicitados` | 3 | **286.537** | REC 42.588 · PROC 235.528 · LIC 8.421 |
> | `filtrarRegistrosLicitados` | 3 | **286.537** | idem |
> | `obterAnosLicitados` | 1 | **42.588** | REC 42.588 |
> | `listarRecebimentos` | 1 | **235.528** | PROC 235.528 (payload ~2,7 MB) |
> | `obterAnosRecebimento` | 1 | **235.528** | PROC 235.528 |
> | `getOfRecebimentoCompleta` | 1 | **235.528** | PROC 235.528 |
> | `getItensOfRecebimento` | 2 | **243.949** | PROC 235.528 · LIC 8.421 |
> | `getDadosOfRecebimento` | 1 | **235.528** | PROC 235.528 |
> | `listarLicitacoes` | 2 | **56.313** | LIC 8.421 · PROC 47.892 (12 col — já é faixa) |
> | `listarLogs` / `getLogOptions` | 1 | **5.999** | LOGS 5.999 |
> | `listarFornecedores` | 1 | **5.137** | FORN 5.137 |
> | `listarUsuarios` | 1 | **60** | LOGIN 60 |


### 4.2 Por tela (abertura)

| Tela / operação | chamadas | **células hoje** |
|---|---|---|
| Licificados → aba **Recebidos** (abrir) | 4 | **164.654** |
| Licificados → aba **Recebimento** (abrir) | 2 | **140.420** |
| Licificados → **abrir 1 OF** | 3 | **83.610** |
| Licificados → **filtro com data** (1ª vez) | 3 | **121.632** |
| Licificados → Recebidos + Recebimento (soma) | 6 | **305.074** |
| Usuários → aba **Logs** (abrir) | 2 | **56.000** |

### 4.3 Chamadas repetidas dentro da mesma operação (backlog C30)

| Padrão | Onde | Custo |
|---|---|---|
| `filtrarRegistrosLicitados` → `listarRegistrosLicitados` | `../../mdlicitados.js:474` | **re-read completo (121.632 células)** a cada filtro de data |
| `getOfRecebimentoCompleta` → `listarRecebimentos` | `../../mdlicitados.js:945` | re-read de 70.210 células para **uma** OF |
| `getItensOfRecebimento` / `getDadosOfRecebimento` → `listarRecebimentos` | `:1038`, `:1073` | idem (funções sem chamador no HTML atual) |
| `obterAnosRecebimento` → `listarRecebimentos` | `../../mdlicitados.js:1178` | 70.210 células para devolver **~5 strings** |
| `listarRegistrosLicitados` após cada escrita | `../../moduloLicitados.html:3959/3969/…` | 121.632 células por salvar/excluir/armazenar |

### 4.4 Custos **fora** do escopo (não mexer neste lote)

- Guard de sessão: com o **P0-5** o `validarTokenSessao` lê **1 linha** da SESSOES
  (renovação a cada 5 s) e só relê a aba a cada 60 s → **overhead pequeno**.
  `_buscarUsuarioPorEmail` lê LOGIN inteiro (96 células) → irrelevante.
- `listarLogs`/`getLogOptions`: cabeçalhos lidos em runtime → **projeção de
  colunas é impossível**; a correção é limitar **linhas** → muda payload → **P1 separado**.
- `listarFornecedores`: usa as 11 colunas → **ganho zero** por projeção.

---

## 5. Projeção (medida, com o código real em VM — **volumes reais**)

> ⚠️ **ATENÇÃO — o que estes números são e o que NÃO são.** Todas as % abaixo
> são **projeções de LEITURA** (células que deixam de ser transferidas do
> Sheets para o Apps Script). **NÃO são ganho de tempo.** O tempo depende da
> latência da API, do volume de dados realmente gravado nas células e do
> payload montado — só existe depois de **medido em tempo real no editor**.
> O `LEIT-01` já traz um **probe de tempo** (suíte v1.27) justamente para isso:
> ele cronometra `listarRegistrosLicitados` e `filtrarRegistrosLicitados` e
> registra no Logger — a mesma execução serve de linha de base antes do A1 e
> de comparação depois dele. **Só depois desses três números (antes / depois /
> diferença) é que se pode afirmar ganho de tempo.**

### 5.0 Modo **CONSERVADOR** (o aprovado pelo proprietário: faixa a partir da coluna 1, largura por `Math.max(COL_*)`, expressões `d[i][COL_*]` intactas)

| função | ATUAL (células) | A1–A4 conservador | Δ | + A5 (faixas) | Δ |
|---|---|---|---|---|---|
| `listarRegistrosLicitados` | 286.443 (3 cham.) | **63.338** (3) | **−77,9 %** | 63.338 (3) | −77,9 % |
| `filtrarRegistrosLicitados` | 286.443 (3) | **63.338** (3) | **−77,9 %** | 63.338 (3) | −77,9 % |
| `obterAnosLicitados` (A2) | 42.574 (1) | 39.533 (1) | −7,1 % | 3.041 (1) | −92,9 % |
| `obterAnosRecebimento` (A3) | 235.469 (1) | 83.811 (1) | **−64,4 %** | 7.982 (1) | −96,6 % |
| `listarRecebimentos` (A5) | 235.469 (1) | 235.469 (1) | 0 % | 83.811 (7) | −64,4 % |
| `getDadosOfRecebimento` (A4) | 240.595 (2) | 236.867 (2) | −1,5 % | 85.209 (2) | −64,6 % |
| `getOfRecebimentoCompleta` | 248.995 (3) | 245.267 (3) | −1,5 % | 93.609 (3) | −62,4 % |
| `listarLogs` / `getLogOptions` | 5.992 (1) | 5.992 (1) | 0 % | 5.992 (1) | 0 % |
| `listarFornecedores` | 5.126 (1) | 5.126 (1) | 0 % | 5.126 (1) | 0 % |

| tela / operação | ATUAL | A1–A4 conservador | Δ | + A5 | Δ |
|---|---|---|---|---|---|
| **Recebidos (abrir)** | 329.017 | **102.871** | **−68,7 %** | 66.379 | −79,8 % |
| **Recebimento (abrir)** | 470.938 | **319.280** | **−32,2 %** | 91.793 | −80,5 % |
| **filtro com data** | 286.443 | **63.338** | **−77,9 %** | 63.338 | −77,9 % |
| **abrir 1 OF** | 248.995 | 245.267 | −1,5 % | 93.609 | −62,4 % |
| Recebidos + Recebimento | 799.955 | **422.151** | **−47,2 %** | 158.172 | −80,2 % |
| Usuários > Logs | 11.984 | 11.984 | 0 % | 11.984 | 0 % |

> **O A1 sozinho já entrega −77,9 %** em `listarRegistrosLicitados` (3.991
> linhas × 59 colunas → 3.991 × 4 colunas no BDPROCESSOS) e leva a aba
> **Recebidos de 329.017 para 102.871 células (−68,7 %)**.

### 5.1 Projeção com as estimativas antigas (SUPERADA — mantida só para comparação)

| função | ATUAL | **A1..A4 (índices preservados)** | Δ | A1..A4 + A5 (21 faixas) | Δ |
|---|---|---|---|---|---|
| `listarRegistrosLicitados` | 121.632 | **52.582** (3 cham.) | **−56,8 %** | 52.582 (3) | −56,8 % |
| `filtrarRegistrosLicitados` | 121.632 | **52.582** (3) | **−56,8 %** | 52.582 (3) | −56,8 % |
| `obterAnosLicitados` | 43.022 | 39.949 (1) | −7,1 % | 3.073 (1) | **−92,9 %** |
| `obterAnosRecebimento` | 70.210 | 24.990 (1) | −64,4 % | 2.380 (1) | **−96,6 %** |
| `listarRecebimentos` | 70.210 | 70.210 (1) | 0 % | 24.990 (7) | **−64,4 %** |
| `getDadosOfRecebimento` | 75.310 | 71.138 (2) | −5,5 % | 25.918 (2) | −65,6 % |
| `getOfRecebimentoCompleta` | 83.610 | 79.538 (3) | −5,0 % | 34.318 (3) | −59,0 % |
| `listarLogs` / `getLogOptions` | 28.000 | 28.000 | 0 % | 28.000 | 0 % |
| `listarFornecedores` | 5.104 | 5.104 | 0 % | 5.104 | 0 % |

### 5.2 Por tela

| Tela / operação | ATUAL | A1..A4 (índices preservados) | Δ | + A5 (agressivo) | Δ |
|---|---|---|---|---|---|
| Recebidos (abrir) | 164.654 | **92.531** | **−43,8 %** | 55.655 | **−66,2 %** |
| Recebimento (abrir) | 140.420 | **95.200** | **−32,2 %** | 27.370 | **−80,5 %** |
| Filtro com data | 121.632 | **52.582** | **−56,8 %** | 52.582 | −56,8 % |
| Abrir 1 OF | 83.610 | 79.538 | −5,0 % | 34.318 | −59,0 % |
| Recebidos + Recebimento | 305.074 | **187.731** | **−38,5 %** | 83.025 | **−72,8 %** |
| Usuários > Logs | 56.000 | 56.000 | 0 % | 56.000 | 0 % |

---

## 6. Arquivos autorizados (propostos)

| Arquivo | Mudança | Justificativa |
|---|---|---|
| `../../mdlicitados.js` | **sim** | alvo principal (A1, A2, A3, A4) + remoção do resíduo morto |
| `../../config.js` | **não** (só remover 3 constantes órfãs, se o dono autorizar) | prompt: "não alterar `../../config.js` sem necessidade demonstrada"; A1..A4 **não** precisam de constante nova |
| `../../mdusuarios.js` | **não neste lote** | `listarLogs` exige limite de linhas (payload) → P1 separado; `listarUsuarios` = ganho de 16 células |
| `../../mdFornecedores.js` | **não** | ganho zero |
| `../../moduloLicitados.html` | **não** (só se o lote B — paginação — for aprovado) | A1..A4 **não** tocam o frontend |
| `../../testeSistema.js` | **sim** (caso de regressão novo) | R14 |
| `../../diagnosticos.js` | **só se** entrar função/aba/regra nova (R11) — A1..A4 **não** criam função pública |
| `../../Agents.js`, `../../sigasMemory.md`, `../../sigasMemory.js` | **sim** | documentação do ciclo (mesmo commit) |
| `RELATORIO_DIAGNOSTICO_P1-1_SIGAS.md` | **novo** | este relatório (fora do push: `*.md` está no `../../.claspignore`) |

---

## 7. Contratos afetados

### 7.1 Por função (contrato de **payload** e de **guard**) — a decidir

| # | Sub-lote | Função | Payload muda? | Guard muda? | Contrato público muda? |
|---|---|---|---|---|---|
| **A0** | medir volumes reais no editor | — | não | não | não |
| **A0b** | remover o **resíduo morto** de `listarRegistrosLicitados` (linhas 176-233) + as 3 constantes órfãs do `../../config.js` | — | não | não | **não** (comportamento observável idêntico: hoje o bloco é inalcançável) |
| **A1** | `listarRegistrosLicitados` + `filtrarRegistrosLicitados`: BDPROCESSOS 59→**4** colunas; BDLICITAÇÕES 21→**12** colunas | — | **não** (mesmos campos, mesma ordem, mesmos valores) | não (`exigirLeitura` intacto) | **não** |
| **A2** | `obterAnosLicitados`: BDCAD-REC 14→**1** coluna (`COL_REC_ANO`) | — | não (array de anos) | não | não |
| **A3** | `obterAnosRecebimento`: BDPROCESSOS 59→**2** colunas (`COL_PA_NUMOF`, `COL_PA_ANOPROCESSO`) | — | não (array de anos) — **preservar o filtro `if (!numOF) continue`** | não | não |
| **A4** | `getDadosOfRecebimento`: BDFORNECEDORES 11→**3** colunas | — | não | não | não |
| **A5** | `listarRecebimentos`: BDPROCESSOS 59→**21** colunas em **7 faixas** | — | não | não | não — **mas 7 chamadas de API** (ver §8) |
| **B** | paginação | — | **SIM** | não | **SIM** — ver §9 |

### 7.2 Contratos que **NÃO** podem ser tocados (R1–R15)

`exigirLeitura(token)` · `FUNCOES_LEITURA_COM_GUARD` (22 funções) · `FUNCOES_ESCRITA_COM_GUARD` (25) ·
`FUNCOES_MANUTENCAO_COM_GUARD` (9) · C21 (`_tokenRotaValido`, `PAGINAS_PROTEGIDAS`) ·
C48 (cópia temporária) · C49/`_pendStatusSaldo` · `_statusTravado` (CANCELADO/SALDO CANCELADO pegajosos) ·
`_codKey` (zeros à esquerda) · R5 (hash nunca sai) · R7 (`COL_*` posicional) · R11 (contrato do diagnóstico).

**Nenhuma função pública nova é criada em A0b..A5 ⇒ `../../config.js` e `../../diagnosticos.js`
não precisam de guarda nova (R11).** Isso é proposital: **minimiza o risco**.

---

## 8. Riscos

| # | Risco | Prob. | Sev. | Mitigação |
|---|---|---|---|---|
| R-1 | **Reindexação**: ler uma faixa estreita quebra `d[i][COL_X]` | **Alta** se feito às cegas | **Alta** | Regra do lote: **nunca mudar a expressão de índice**. Usar `getRange(2, 1, n, largura)` (começando na coluna 1) para que `COL_*` continue válido; a largura vem de `Math.max(COL_*)`, como já em `_mapaProcessosPorCodLic`. Onde a faixa precisa começar depois da coluna 1 (A2/A3), **sub-lote separado** com teste dedicado. |
| R-2 | **`getRange` mais largo que a aba real** → `#REF!` | Média | **Alta** (quebra a tela) | Guarda `sh.getMaxColumns() < largura` → fallback para `getDataRange()` + log. `infra_abas` (C40) já valida a contagem de colunas. |
| R-3 | **Aba vazia** (`getLastRow() === 0`) → intervalo inválido | Baixa | Média | Guarda `ultima < 2` (igual a `_mapaProcessosPorCodLic`). |
| R-4 | **Payload muda** por omissão de campo | Média | **Alta** | Teste de regressão que compara o payload **campo a campo** antes/depois (não só tamanho). |
| R-5 | **A5 (7 chamadas) é mais lento** que 1 chamada, apesar de ler 64 % menos células | **Alta** | Média | A5 **só entra após medição de tempo real no editor** (§10, teste T3). Regra de decisão: se 7 faixas × latência > leitura integral, **A5 não é implementado** e o ganho fica só em A1..A4. |
| R-6 | `obterAnosRecebimento` passa a devolver anos de linhas **sem** `NUMOF` | Média | Média | Preservar literalmente o `if (!numOF) continue;` (A3 lê `COL_PA_NUMOF` **junto**). |
| R-7 | Remoção do resíduo morto altera o `Logger.log` do ramo "aba não encontrada" | Baixa | Baixa | Preservar a mensagem "aba não encontrada" (sem mojibake) no único `if (!sh)` válido. |
| R-8 | **Paginação no servidor** quebra os cards, o badge "X de Y" e os selects de filtro | — | **Alta** | **Fora do lote A.** Ver §9. |
| R-9 | C48: `getRange` sobre a cópia temporária | Baixa | Média | `_executarComPlanilhaTemporaria` continua valendo; `getRange` respeita o `SPREADSHEET_ID` re-apontado. |
| R-10 | Coluna nova / nome de aba / `COL_*` alterado | — | **Alta** | Nenhuma mudança de coluna neste lote (R7). |

---

## 9. Paginação — por que fica **fora** do lote A

O prompt manda: *"Se a paginação exigir alteração de payload ou fluxo visual,
classifique como P1 separado e não a misture automaticamente."*

**Verificação no código real:** `../../moduloLicitados.html` **precisa do conjunto
inteiro** de `listarRegistrosLicitados`:

| Consumidor | O que exige do conjunto completo |
|---|---|
| `popularSelectsRecebidos()` (`:4006-4025`) | popula `#fFornecedor` (264 opções), `#fItem` (1.024), `#fConsumidor` (4), `#fClassSecundaria` (9) a partir de `allRegistros` — com paginação, os selects só conheceriam a página |
| `aplicarFiltrosCliente()` (`:4082-4106`) | 13 filtros aplicados **no cliente** sobre `allRegistros` |
| `renderTabela()` (`:4171-4233`) | badge `filteredRegistros.length + ' de ' + allRegistros.length` (`:4174`) + 6 cards (OFs distintas, itens no filtro, fornecedores distintos, grupos pendentes, armazenados, financeiro) — todos sobre o conjunto **filtrado** |
| `calcularPendencias()` (`:4046-4065`) | agrupa por `codigo|of|empenho|item` — agrupamento **global** |

Paginar no servidor exigiria: filtro server-side dos 13 campos, contagem total,
soma do financeiro no servidor, conjuntos distintos de fornecedor/item/consumidor/
classificação para os selects, e reescrita do render. **Isso é mudança de payload
e de fluxo visual = P1 separado (contrato de UI + PDF + 4 cards).**

**Alternativa recomendada para a paginação (P1-1b, contrato de UI preservado):**
**paginação no cliente** — manter o payload atual e renderizar 100 linhas por
página (ou virtualização). Resolve o congelamento do DOM sem tocar em nenhum
contrato server-side. **C29** do backlog ("Tabela sem paginação") — está
registrado como pendente e é o menor caminho para o ganho percebido.

**Custo do payload (medido):** `listarRegistrosLicitados` devolve ~1,3 MB
(3.073 registros × 16 campos) num único `google.script.run`. A paginação de
servidor com filtro server-side é a única forma de cortar isso — mas é o lote
caro. **Ordem recomendada: A1..A5 (barato, sem contrato) → medir → decidir
B (caro, com contrato).**

---

## 10. Rollback

- **Nenhum** `git reset --hard`, nenhuma remoção de backup (R12).
- Como o lote A **não muda contrato de payload nem de UI**, o rollback é
  **restaurar os arquivos do lote** (`git checkout -- <arquivo>`) e reexecutar
  a suíte + o diagnóstico. Cada sub-lote fica em **1 commit próprio**, com o
  diff isolado.
- Se algo escorregar em produção: reverter o `versionNumber` do deployment
  `AKfycbwgfTogb7m-…` de `@559` para `557` (já documentado no ciclo P0-5/P0-6).
- C48 preservado: a suíte destrutiva continua rodando na cópia temporária
  `SIGAS_TESTE_*`.

---

## 11. Testes planejados

| # | Teste | Onde | Critério |
|---|---|---|---|
| **T0** | Teste estático: nenhuma função de leitura pode conter `getDataRange()` onde a projeção foi aplicada; nenhum `COL_*` trocado de posição; nenhum índice reescrito | `../../testeSistema.js` (novo caso) | passa |
| **T1** | Regressão de **payload**: `listarRegistrosLicitados` / `filtrarRegistrosLicitados` / `listarRecebimentos` / `obterAnosLicitados` / `obterAnosRecebimento` / `getDadosOfRecebimento` devem devolver **exatamente** os mesmos campos, valores e ordem que antes | `../../testeSistema.js` (caso `COLS-01`) | passa |
| **T2** | Regressão de **regra**: `_pendStatusSaldo`, `_statusTravado`, `_codKey` (zeros à esquerda), `STATUS EMPENHO` — intocados | já cobertos (`REGRA_SALDO_CANCELADO`, `CODIGO_UNICO`) | 0 falhas |
| **T3** | **Medição de tempo no editor**: `Date.now()` em volta de cada leitura, para `listarRecebimentos` (1 chamada × 59 col × N linhas) vs (7 chamadas × 21 col) | editor, script temporário **não enviado** | tabela antes/depois |
| **T4** | Guard fail-closed intacto: token falso → `[]` em todas as funções tocadas | já coberto (`GUARD-01`, `CONS-01`) | 0 falhas |
| **T5** | Isolamento C48 | já coberto | 0 falhas |
| **T6** | `testarSistemaCompleto()` no editor | editor | **0 falhas** (baseline atual: 646/646, 38 casos, cobertura 103/103) |
| **T7** | `diagnosticarSistema()` | editor | **0 falhas** (baseline: v4.24 → 24 ok / 4 avisos / 0 falhas; os 4 avisos são backlog de dados, fora do lote) |
| **T8** | `../../verificar-escopo-clasp.ps1` | local | 18/18 |
| **T9** | `node --check` nos JS + em **todos** os blocos `<script>` dos HTMLs afetados | local | 0 falhas |
| **T10** | `git diff --check` | local | limpo |
| **T11** | Comparativo de **células lidas e tempo** antes/depois (o harness desta §4 é re-executável e serve de referência) | local + editor | tabela anexada ao checkpoint |
| **T12** | Validação no `/dev`: abas Recebidos/Recebimento/Licitações, os 13 filtros, ordenação, os 6 cards, badge "X de Y", PDFs de Recebidos/Recebimento/Licitações, mensagens de erro, selects de filtro (264/1024/4/9 opções), export de PDF de registro | navegador `/dev` | tudo verde, console sem `Uncaught` |
| **T13** | `../../sigasMemory.md` + `../../sigasMemory.js` regenerados pelo `../../gerar-espelho-memoria.ps1` (**nunca à mão**) + `../../Agents.js` atualizado | mesmo commit | sincronizados |
| **T14** | Checkpoint com evidências reais, limitações e rollback | arquivo | fechado |

**Guards que não podem regredir:** `sess_guard` · `leit_guard` · `manut_guard` ·
`html_guard` · `fn_orfas` · `infra_abas` · `infra_rotas` · `ui_contratos` ·
`auth_ciclo` · `proc_agreg` · `proc_regras` · `cards` · `forn_integ` · `rec_integ`.

---

## 12. Decisão proposta

### 12.1 Separação obrigatória (prompt §"Critério para escolher a solução")

> *"Se leitura por colunas e paginação forem independentes, separe em sublotes.
> Se a paginação exigir alteração de payload ou fluxo visual, classifique como
> P1 separado e não a misture automaticamente."*

| Lote | Conteúdo | Tipo | Risco | Depende |
|---|---|---|---|---|
| **A0** | Medição real dos volumes no editor (T3 parcial) + **remoção do resíduo morto** (§0) e das 3 constantes órfãs do `../../config.js` | **pré-requisito** | baixo | autorização do dono |
| **A1** | `listarRegistrosLicitados` (+ `filtrarRegistrosLicitados` por consequência): BDPROCESSOS 59→4 col, BDLICITAÇÕES 21→12 col — **índices e payload 100 % preservados** | leitura por colunas | **baixo** | A0 |
| **A2** | `obterAnosLicitados`: BDCAD-REC 14→1 col (`COL_REC_ANO`) | leitura por colunas | médio (reindexa) | A0 |
| **A3** | `obterAnosRecebimento`: BDPROCESSOS 59→2 col (`COL_PA_NUMOF`+`COL_PA_ANOPROCESSO`) | leitura por colunas | médio (reindexa) | A0 |
| **A4** | `getDadosOfRecebimento`: BDFORNECEDORES 11→3 col | leitura por colunas | baixo | A0 |
| **A5** | `listarRecebimentos`: BDPROCESSOS 59→21 col em 7 faixas | leitura por colunas | **médio** (7 chamadas vs 1) | **T3 obrigatório** |
| **B** | Paginação no **cliente** (C29) — payload server inalterado | **P1 separado** | médio | A1 medido |
| **C** | Paginação no **servidor** (payload + 13 filtros server-side + cards + selects) | **P1 separado** | **alto** | B medido + decisão do dono |
| **D** | `listarLogs`/`getLogOptions`: limitar linhas (C28) | **P1 separado** (payload) | médio | decisão do dono |
| **E** | `buscar*PorId`: busca linear → índice/`TextFinder` (C24) | P2 | médio | — |

### 12.2 Sequência proposta

```text
A0  medir no editor + remover o resíduo morto            (commit 1)
A1  listarRegistrosLicitados por colunas                 (commit 2)  ← maior ganho, menor risco
A2  obterAnosLicitados por coluna                         (commit 3)
A3  obterAnosRecebimento por 2 colunas                     (commit 4)
A4  getDadosOfRecebimento por 3 colunas                    (commit 5)
T3  medir tempo real (7 faixas × 1 faixa)                 (decisão)
A5  listarRecebimentos por faixas  — SÓ se o T3 provar ganho de tempo
B   paginação no cliente (C29)                             (P1 separado)
```

**Ganho acumulado esperado (A1..A4, com volumes reais a confirmar):**
- aba **Recebidos**: −43,8 % (→ −66,2 % se A2 for aprovado na versão agressiva)
- aba **Recebimento**: −32,2 % (→ −80,5 % com A5 aprovado)
- **filtro com data**: −56,8 %
- payload e contrato: **inalterados**

### 12.3 O que **não** será feito neste lote

- ❌ paginação no servidor (contrato de payload/UI) → P1 separado;
- ❌ `listarLogs` (payload) → P1 separado;
- ❌ qualquer alteração de coluna, nome de aba, `COL_*`, `STATUS EMPENHO`,
  `CANCELADO`/`SALDO CANCELADO`, `_codKey`, `exigirLeitura`, C21, C48;
- ❌ `../../config.js` com constantes novas (A1..A5 **não** precisam de nenhuma);
- ❌ deploy de produção sem autorização explícita;
- ❌ tocar `../../uteis.js`, `../../diagnosticos.js`, `../../mdusuarios.js`, `../../mdFornecedores.js`
  e os HTMLs — **não são necessários** para A0..A5.

### 12.4 Perguntas ao dono (bloqueiam o início da edição)

1. **A0b — remover o resíduo morto** de `listarRegistrosLicitados` (176-233) e as
   3 constantes órfãs do `../../config.js`? *(hoje é código inalcançável; amanhã pode
   ser um `ReferenceError` ativo)*
2. **A2/A3 — aceitar a variante "agressiva"** (1 e 2 colunas, com reindexação
   documentada: `d[i][0]` dentro de um bloco de 1 coluna, posição calculada por
   `COL_REC_ANO + 1` / `COL_PA_NUMOF + 1`) **ou** a variante "conservadora"
   (faixa a partir da coluna 1, `COL_*` intocado, ganho menor)?
   *Recomendação: aprovar as duas, mas em commits separados (A2 e A3), de modo
   que cada uma possa ser revertida isoladamente.*
3. **A5** — só após T3 (medição de tempo real no editor). Sem a medição, **não
   implementar** (risco R-5).
4. **B** — iniciar a paginação **no cliente** (C29) como o P1 seguinte, ou
   prefere tratar a paginação no **servidor** (C)?

---

## 13. Arquivos de evidência desta análise

Harnesss de medição (fora do repositório, em `%TEMP%\opencode\`, **não entram no Git nem no push**):

| Arquivo | O que faz |
|---|---|
| `harness-ler.js` | executa `../../mdlicitados.js` real em VM e **prova** que o resíduo da §0 é inalcançável |
| `baseline-p1-1.js` | mede **células lidas / chamadas / payload** por função (§4.1) |
| `colunas-p1-1.js` | extrai do código real as **colunas usadas** por função e calcula a projeção (§5) |
| `projecao-p1-1.js` | consolida antes/depois por função e por tela (§5.1, §5.2) |

**Nenhum arquivo do repositório foi alterado nesta análise.**
