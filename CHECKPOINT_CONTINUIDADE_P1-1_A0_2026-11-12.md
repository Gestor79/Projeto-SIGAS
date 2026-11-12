# CHECKPOINT DE CONTINUIDADE — P1-1 / A0 (12/11/2026)

> Ciclo **P1-1 — leitura por colunas e paginação**. Sub-lote **A0** concluído e
> commitado. **A1 NÃO foi iniciado** (aguardando a validação real do A0 no
> editor e o checkpoint do proprietário).
> Fonte de verdade: `Agents.js` v5.53 · `sigasMemory.md` v40 · `config.js` v1.14.

---

## 0. RETOMADA — o que fazer primeiro (12/11/2026, fim do dia)

**Estado em uma frase:** o A0 (remoção do código morto) está **implementado,
commitado, enviado ao `@HEAD` e validado no editor**; falta **uma** evidência
formal (a suíte 666/666) e o **A1** está pronto para começar assim que ela
aparecer.

### 0.1 Pendências do proprietário (2 comandos)

```powershell
# (1) suíte — esperado: 39 casos, 666 asserções, 666 OK, 0 falhas
#     anotar o número do probe: ⏱️ P1-1 — TEMPO DE LEITURA | listarRegistrosLicitados: X ms
testarSistemaCompleto()          # no editor do Apps Script

# (2) robô — 1ª execução COMPLETA do V1–V8 (o --selftest já passou: código 0)
$env:SIGAS_EMAIL  = "seu.email@dominio"
$env:SIGAS_SENHA = "sua senha"
node smoke-p1-1\robo-smoke.mjs
#     → smoke-p1-1/relatorios/<timestamp>/{relatorio.json, relatorio.md,
#                                       evidencias/V1..V8.png, pdfs/}
```

*(Sem senha: `$env:SIGAS_TOKEN = "<token de sessão ATIVA>"`.)*

### 0.2 O que eu faço com os resultados

| Resultado | Ação |
|---|---|
| suíte **666/666** + robô com os 8 verdes | **fecho o A0** (registro na §7), registro a linha de base do tempo e **inicio o A1 conservador** |
| suíte com falha | comparo com o baseline (646/646 em 38 casos) e corrijo o que for regressão minha |
| robô com alguma verificação vermelha | investigo com o `relatorio.json` (evidência + console + chamadas ao servidor) |
| `/dev` com Recebidos vazio | **paro**: é a assinatura do código morto ativo → reverto o A0 |

### 0.3 O A1 (pronto para executar, modo conservador)

| Item | Definição (aprovada pelo proprietário) |
|---|---|
| Alvo | `listarRegistrosLicitados` (`mdlicitados.js`) — 3 leituras, **286.443 células** hoje |
| BDPROCESSOS | `getRange(2, 1, ultima-1, 4)` com `largura = Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1` → 3991×4 = **15.964** (−93,2 %) |
| BDLICITAÇÕES | `getRange(2, 1, ultima-1, COL_LIC_CLASSIFICACAO + 1)` → 400×12 = **~4.800** |
| BDCAD-REC | usa 14/14 colunas → **manter `getDataRange()`** |
| Resultado | 286.443 → **63.338 células (−77,9 %)**, **mesmas 3 chamadas** |
| Guardas | `ultima < 2` (aba vazia) e `sh.getMaxColumns() < largura` (fallback para `getDataRange()`) |
| **Proibido** | reindexar `d[i][COL_*]`, A5, paginação, alteração de payload, `config.js` |
| Ganho por tela | Recebidos **329.017 → 102.871 (−68,7 %)** · Recebimento 470.938 → 319.280 (−32,2 %) · filtro com data 286.443 → 63.338 (−77,9 %) |
| Prova | `LEIT-01` estendido (largura da faixa ≤4 e ≤12 lida do **fonte real**; equivalência campo a campo) + **probe de tempo** (linha de base já colhida) + **robô** (relatórios antes/depois) |

### 0.4 Riscos abertos (do diagnóstico, sem mudança)

- **A5** (`listarRecebimentos` em 7 faixas) **não está decidido**: exige medição
  comparável no editor (tempo total, tempo por faixa, células lidas, payload,
  comportamento com/sem registros sem Nº OF). Hoje lê **235.469 células**
  (3991×59) para devolver ~2.798 linhas úteis (1.193 são ignoradas por não
  terem Nº de OF).
- **Paginação (A/B/C)** e **limite de LOGS (C28)** fora do ciclo.
- **Constantes órfãs do `config.js`** registradas como **C50** (dívida técnica),
  **não** removidas neste ciclo.
- **Volumes estimados ainda por confirmar:** BDLICITAÇÕES (~400 linhas) — as % de
  redução não dependem disso (são razão de colunas).

---

## 1. Estado

| Item | Valor |
|---|---|
| HEAD | `4be9ea3` — `docs: registrar as constantes órfãs do config.js como dívida técnica (C50)` |
| Commits do ciclo | `4be9ea3` (docs C50) · `d778c67` (checkpoint) · `9e0209e` (**A0 — código**) · `c22fd7b` (diagnóstico) |
| Base | `93b5e1d` — `docs: fechar smoke e preparar ciclo P1-1` (estado recebido) |
| Branch | `main` (ahead 55 de `origin/main`) |
| Árvore | **limpa** — só os 10 itens **não rastreados** pré-existentes (`.opencode/`, `PROMPT_*.md`, `Documentação_consulta_*.txt`, `Skill1.0/…`, `extract.ps1`, `fix_dup.ps1`, `test-gateway.mjs`), **intactos** |
| Arquivos tocados pelo A0 | `mdlicitados.js`, `testeSistema.js`, `Agents.js`, `sigasMemory.md`, `sigasMemory.js` (5) |
| Push | ✅ **`clasp push --force` — 18 arquivos em 12/11/2026 08:31:05** (só `@HEAD`; a árvore local não foi tocada na verificação) |
| Deploy de produção | ❌ **NENHUM.** `clasp push` não versiona nem implanta; a lista de versões continua terminando em 559 |
| Produção | ✅ **inalterada em `@559`** (`AKfycbwgfTogb7m-…`) |
| Backup | `backup/SIGAS_2026-11-12_P1-1_A0/` (mdlicitados.js, testeSistema.js, Agents.js, sigasMemory.md, sigasMemory.js) — gitignored, datado, nunca sobrescrito |

---

## 2. O que foi feito (A0)

**Remoção de código morto** em `mdlicitados.js` (`listarRegistrosLicitados`):
54 linhas — paginação `parametros.pagina`, cache `_obterDoCacheLeitura`,
`var d` duplicados, `return []` órfão e 2 `Logger.log` com mojibake.

O guard `if (!sh)` ficou **único e correto**, com o log
`'❌ ERRO: Aba "…" não encontrada!'` preservado **byte a byte** e `return []`
(fail-closed) na indentação certa.

**Teste de regressão (R14):** `testeSistema.js` **v1.25**, caso **`LEIT-01`**
(módulo `LEITURA_COLUNAS_P1_1`, 20 asserções):
1. **estático** — nenhum identificador inexistente no corpo da função;
2. **estático** — guard `exigirLeitura(token)` (C04) e expressões `COL_REC_*` (R7) preservados;
3. **funcional** — fail-closed sem sessão e payload com as **17 chaves na ordem exata**.

Catálogo **38 → 39 casos**; contrato de públicas segue **103** (cobertura 103/103).
`config.js` **não** foi tocado; `diagnosticos.js` **não** foi tocado; **nenhum HTML** foi tocado.

---

## 3. Fato central: **não havia regressão em produção**

O bloco removido estava **dentro** do ramo `if (!sh)` — inalcançável quando a aba
existe. Provado por execução do código real em Node/VM: no `93b5e1d`,
`listarRegistrosLicitados` devolvia os registros corretamente.

O risco era **latente**: reindentar o guard, ou qualquer refatoração, transformaria
o `ReferenceError` em erro **ativo**, e o `catch` engole → `[]` em silêncio
(a aba "Recebidos" vazia, sem erro visível).

**Única diferença observável do A0:** o caminho "aba ausente" deixou de emitir a
**segunda** linha de log com mojibake. O **valor de retorno é idêntico**.

---

## 4. Evidências (locais, com o código real)

| # | Verificação | Resultado |
|---|---|---|
| E1 | Equivalência `93b5e1d` × corrigido (harness Node/VM, 6 cenários: listar · filtrar por ano · filtrar sem match · filtrar por data · aba ausente em `listar` · aba ausente em `filtrar`) | ✅ payload **byte a byte idêntico** |
| E2 | Caso `LEIT-01` contra a base **com** o resíduo (`HEAD~1`) | ❌ **2 falhas** (`parametros`, `_obterDoCacheLeitura`) — o teste **detecta** |
| E3 | Caso `LEIT-01` contra o corrigido (via `_testesRodarCaso_`, mecanismo real da suíte) | ✅ **PASSOU · 20/20 · 0 falhas** |
| E4 | `AMB-01` (auto-teste do catálogo) | ✅ **18/18** · 39 casos · cobertura **103/103** |
| E5 | `node --check` nos JS | ✅ **9/9** |
| E6 | `node --check` nos blocos `<script>` dos 7 HTMLs | ✅ **20/20** |
| E7 | `git diff --check` | ✅ limpo |
| E8 | `verificar-escopo-clasp.ps1` | ✅ **18/18** |
| E9 | Espelho da memória (`gerar-espelho-memoria.ps1`) | ✅ **2114 linhas, 0 diferenças** vs. `sigasMemory.md` |
| E10 | Baseline de leituras re-medido após o A0 | ✅ **inalterado** (3 chamadas · 121.726 células · payload ~1,3 MB) |

Harnesss (fora do repositório, em `%TEMP%\opencode\`, **não entram no Git nem no push**):
`a0-remover-morto.js` (surgery com validação prévia) · `a0-equiv.js` (E1) ·
`a0-prova-teste.js` (E2/E3) · `a0-catalogo.js` (E4) · `baseline-p1-1.js` (E10) ·
`colunas-p1-1.js` · `projecao-p1-1.js` · `check-html-scripts.js` · `check-espelho.js`.

---

## 5. Envio ao `@HEAD` — **CONCLUÍDO** (12/11/2026, 08:31:05)

| Item | Resultado |
|---|---|
| `clasp push --force` | ✅ **18 arquivos** em 08:31:05 |
| Escopo do push | ✅ exatamente os 18 arquivos do contrato (`verificar-escopo-clasp.ps1`: 18/18 antes do push) |
| Deploy de produção | ❌ **NENHUM** — `clasp push` não versiona nem implanta |
| Produção | ✅ **inalterada em `@559`** (`AKfycbwgfTogb7m-eCGIJ4VSZtm9E3btdOWkeZcKIMDRJaZVtEzFvrfs9RC2E7HHvCpurHJ-OA`, descrição *"P0-5 + P0-6 fechados (docs do fechamento)"*) — continua sendo a última versão (a lista de versões vai até 559; **nenhuma 560 foi criada**) |
| `@HEAD` | ✅ deployment `AKfycbygVz44T4n_n189_LnmJa_qDeu8rMnf0SVoJ5mzSOYQ` — recebe o código novo (é o `/dev`) |
| Verificação do servidor | ✅ `clasp pull` numa pasta **temporária** (a árvore de trabalho não foi tocada) → **SHA-256 18/18 idênticos** ao HEAD local |
| Conteúdo remoto conferido | ✅ `mdlicitados.js` remoto **sem** `parametros.pagina`, **sem** `_obterDoCacheLeitura`, **sem** `ITEMS_POR_PAGINA`; **com** `exigirLeitura(token)` e as 17 chaves do payload · `testeSistema.js` remoto com `TESTES_VERSAO = 'v1.25'`, caso `LEIT-01` e `testarLeituraPorColunasP11` · `config.js` remoto **mantém** as 3 constantes órfãs (decisão C50) |
| Estado do Git | `4be9ea3` (docs C50) · `d778c67` (checkpoint) · `9e0209e` (A0) · `c22fd7b` (diagnóstico) — árvore limpa, só os 10 não rastreados pré-existentes |

---

## 6. Validação no editor + `/dev` — **PENDENTE (requer o proprietário)**

> **Por que não foi feita aqui:** o canal de execução remota (Apps Script API)
> está **DESCARTADO** por decisão do proprietário (23/10/2026) — `clasp run`
> devolve `NOT_FOUND` e vincular um projeto GCP ao script de produção está
> fora de escopo. `testarSistemaCompleto()` e `diagnosticarSistema()` rodam
> **no editor**; a validação de UI exige **navegador logado**.

### 6.1 No editor do Apps Script

**Passo 1 — suíte completa**

```text
Executar → testarSistemaCompleto()
```

| Métrica | Baseline (11/11, v1.24) | Esperado agora (v1.25) |
|---|---|---|
| Casos | 38 | **39** (o novo `LEIT-01`) |
| Asserções | 646 | **≈666** (646 + 20 do `LEIT-01`) |
| Falhas | 0 | **0** |
| `LEIT-01` | — | **PASSOU · 20/20 · 0 falhas** |
| Cobertura | 103/103 | **103/103** |
| Duração | 275,66 s | ≲ 6 min (limite do editor) |

**Passo 2 — diagnóstico**

```text
Executar → diagnosticarSistema()
```

Esperado: **v4.24 → 24 ok / 4 avisos / 0 falhas** (28 testes). Os 4 avisos
devem ser **os mesmos de dados** já conhecidos (`infra_abas`, `forn_integ`,
`proc_regras`, `fn_orfas`). Qualquer aviso ou falha **novo** ⇒ **o A0 volta**.

**Passo 3 (opcional, mas necessário para fechar os volumes)** — na mensagem do
`proc_agreg` vem o número real de linhas sem Nº OF (**`semOF`**). Esse número
fecha a estimativa de 1.190 linhas do BDPROCESSOS e, portanto, todos os
absolutos da §9. Sem ele, as % de redução continuam válidas (são razão de
colunas), mas os absolutos ficam estimados.

### 6.2 No `/dev` — fluxo **Recebidos** e filtro relacionado

URL: `…/dev?page=licitados&t=<token>`.

| # | Verificação | Resultado esperado |
|---|---|---|
| V1 | Aba **Recebidos** → a tabela lista registros | **NÃO pode estar vazia** — é exatamente o modo de falha que o código morto causaria se virasse ativo (`catch` engole → `[]` sem erro) |
| V2 | Badge `countBadge` | mostra `X de Y registro(s)` com **Y > 0** |
| V3 | Os 4 selects de filtro (`fFornecedor`, `fItem`, `fConsumidor`, `fClassSecundaria`) | populados (referência 11/11: **264 / 1024 / 4 / 9** opções) |
| V4 | Os 6 cards | `statOfs`, `statFiltrados`, `statFornecedores`, `statPendencias`, `statArmazenados`, `statFinanceiro` com valores |
| V5 | **Filtro com data** (`fDataIni`/`fDataFim` → *Filtrar*) | é o caminho que chama `filtrarRegistrosLicitados` **no servidor** — tem de **devolver linhas** (o filtro do servidor é o que a A1 vai otimizar) |
| V6 | Filtro por `fFornecedor` / `fItem` / `fAno` | filtra no cliente — contagem cai e o badge acompanha |
| V7 | Console | **sem `Uncaught` / `TypeError` / `PROMISE_REJECT`** |
| V8 | PDF de Recebidos (se houver) | gera sem erro |

**Atalho opcional para o console do frame `userCodeAppPanel`** (prova direta
de que a leitura devolve dados e as 17 chaves na ordem):

```js
google.script.run
  .withSuccessHandler(r => console.log('A0>', Array.isArray(r) ? r.length : r, r && r[0] ? Object.keys(r[0]) : []))
  .listarRegistrosLicitados(localStorage.getItem('token_sessao'));
```

Esperado: `A0> <N> [ "id","linhaIndex","codigo","of","fornecedor","empenho","item","fEmb","qtd","nf","valorNf","recebEm","ano","pendencia","armazenado","consumidor","classificacao" ]`
com **N > 0** e **nessa ordem exata**.

> **Não é preciso repetir a fumaça completa da produção** (não houve deploy nem
> mudança funcional intencional). A produção permanece em **`@559`**.

### 6.3 O que acontece com os resultados

| Resultado | Próximo passo |
|---|---|
| Tudo verde | registrar os números no **§7** deste checkpoint e **iniciar o A1** (modo conservador), já autorizado |
| Falha no `LEIT-01` | parar: o código remoto divergiu do local → `clasp pull` e comparar |
| Falha em outro caso | comparar com o baseline de 11/11 (646/646) — se a falha é nova, o A0 volta; se é do baseline, é dívida pré-existente |
| `/dev` com Recebidos **vazio** | **parar imediatamente**: é a assinatura do código morto ativo — reverter o A0 e reavaliar |

---

## 7. Resultados da validação no editor e no `/dev`

### 7.1 Execução real de `testarSistemaCompleto()` — 12/11/2026 08:32:39 → 08:36:42

| Métrica | Baseline (11/11, v1.24) | Execução real (12/11, v1.25) |
|---|---|---|
| Duração | 275,66 s | **243,02 s** |
| Casos | 38 | **39** ✅ (o novo `LEIT-01` entrou) |
| Asserções | 646 | **666** ✅ (exatamente 646 + 20 do `LEIT-01`) |
| Aprovadas | 646 | **665** |
| **Falhas** | 0 | **1** ❌ — **a falha era do MEU TESTE, não do código** (ver §7.3) |
| Cobertura | 103/103 | **103/103** ✅ |
| `LEIT-01` | — | **19/20 · FALHOU** (a asserção de fail-closed; as outras 19 OK) |
| Todos os outros 38 casos | ✅ | ✅ **todos PASSOU** (RUN-01 79/79, SESS-CACHE-01 75/75, AVATAR-01 66/66, HTML-01 20/20, LIC-01 15/15, REC-01 5/5, CONS-01 38/38, SEGU-01 56/56, GUARD-01 33/33, AMB-01 18/18 …) |

### 7.2 Execução real de `diagnosticarSistema()` — 12/11/2026 08:56:29 → 08:56:57

| Métrica | Baseline (11/11) | Execução real (12/11) |
|---|---|---|
| Versão | v4.24 | **v4.24** ✅ |
| ok / avisos / falhas | 24 / 4 / 0 | **24 / 4 / 0** ✅ **nenhuma falha, nenhum aviso novo** |
| Os 4 avisos | `infra_abas`, `forn_integ`, `proc_regras`, `fn_orfas` | **os mesmos 4** ✅ (dados) |
| Contrato de funções | 103 | **103 presentes em todos os módulos** ✅ |
| `leit_guard` | 23 leituras com `exigirLeitura()` | ✅ **23** — e o relatório avisa: *"runtime fail-closed skipado no editor"* |

**Conclusão: o A0 está tecnicamente validado.** A única falha da suíte é do
caso `LEIT-01` que **eu escrevi** — não do código de produção (§7.3).

### 7.3 A falha do `LEIT-01` — **bug do teste, não do código** (corrigido)

**Asserção que falhou:**

```text
❌ FALHA em [LEITURA_COLUNAS_P1_1]: listarRegistrosLicitados com token falso
   deve devolver lista vazia (fail-closed, C04)
```

**Causa raiz:** `exigirNivel()` (uteis.js) devolve `via:'EDITOR'` quando
`_editorDoProprietario()` autoriza o dono — **bypass C03/C04 por design no
editor**. O `catch` não estava em jogo: o log mostra
`🔍 [listarRegistrosLicitados] Iniciando...` **antes** da asserção, ou seja,
`exigirLeitura(token)` devolveu `ok:true` e a função executou de verdade. É o
mesmo motivo pelo qual o `leit_guard` do diagnóstico reporta *"runtime
fail-closed skipado no editor"*.

**O próprio projeto já tinha o padrão certo** e eu não segui:
`GUARD-01` (que **passou 33/33**) faz exatamente isto em `testeSistema.js:1430`:

```js
var contextoEditor = _editorDoProprietario();
if (contextoEditor && contextoEditor.ok) {
  _assert(true, 'SKIP runtime do editor: bypass C03 do proprietário ativo; ...', mod, rel);
  return;
}
```

**Correção aplicada (v1.26):** as 2 asserções de fail-closed runtime do
`LEIT-01` passam a rodar **apenas fora do editor**; no editor entram 2
asserções positivas de "SKIP runtime do editor" — **total mantido em 20** nos
dois contextos. O guard **estático** (`exigirLeitura` presente) continua
cobrindo a regra no editor, e o caminho real fail-closed é validado no Web App
e pelo `GUARD-01`.

**Prova (harness Node/VM, nos DOIS contextos):**

| Contexto | base com resíduo (`93b5e1d`) | corrigido |
|---|---|---|
| **Web App** (fail-closed vale) | 18/20 · **2 falhas** ✅ detecta | **20/20** ✅ |
| **Editor** (bypass por design) | 18/20 · **2 falhas** ✅ detecta | **20/20** ✅ |

### 7.4 Volumes REAIS (o diagnóstico entregou o que faltava)

| Aba | Estimativa minha | **REAL (12/11/2026)** | Fonte |
|---|---|---|---|
| BDCAD-REC | 3.073 | **3.041** | `rec_integ`: "3041 IDs únicos" |
| **BDPROCESSOS** | ~1.190 ❌ | **3.991** | `cards` v2.9: "Linhas BDPROCESSOS (sem header): 3991" |
| — linhas **sem** Nº de OF | ~1.190 | **1.193** | `cards`/`proc_agreg`: "linhas sem OF: 1193" |
| BDFORNECEDORES | 464 | **466** | `forn_integ`: "466 fornecedor(es)" |
| LOGS | ~4.000 ❌ | **856** | `logs_saude`: "LOGS: 856 linha(s)" |
| LOGIN | 16 | **9** | `usr_integ`: "9 usuário(s)" |
| SESSOES | 43 | **30** | `sess_saude`: "30 linha(s)" |
| BDLICITAÇÕES | ~400 | **~400 (ESTIMATIVA)** | não sai no diagnóstico |

**Erro meu:** li "1,19 mil linhas sem Nº OF" como se fosse o **total** do
BDPROCESSOS. É o subconjunto **sem** OF. O total é **3.991** — **3,4× maior**.
Como consequência o baseline real é **pior** do que projetei e o **ganho do A1
é maior**:

| função | ATUAL (real) | A1 conservador | Δ |
|---|---|---|---|
| `listarRegistrosLicitados` | **286.443** | **63.338** | **−77,9 %** |
| `obterAnosRecebimento` | 235.469 | 83.811 | −64,4 % |
| `listarRecebimentos` | 235.469 | 235.469 | 0 % (A5 pendente) |
| **aba Recebidos (abrir)** | **329.017** | **102.871** | **−68,7 %** |
| **aba Recebimento (abrir)** | **470.938** | **319.280** | **−32,2 %** |
| **filtro com data** | 286.443 | **63.338** | **−77,9 %** |

### 7.5 `/dev` — **V1–V8 PASSARAM (execução manual, 12/11/2026)**

| Verificação | Resultado |
|---|---|
| **V1** Recebidos não vazio | ✅ PASSOU |
| **V2** badge `X de Y` | ✅ PASSOU |
| **V3** 4 selects populados | ✅ PASSOU |
| **V4** 6 cards | ✅ PASSOU |
| **V5** filtro com data | ✅ PASSOU |
| **V6** filtros de texto | ✅ PASSOU |
| **V7** console | ✅ PASSOU |
| **V8** PDF | ✅ PASSOU |

> **Ressalva do proprietário (12/11/2026):** *"Esta execução foi manual e
> serve apenas para fechar o A0. A partir do próximo ciclo, V1–V8 devem ser
> executados por um robô automatizado, com relatório JSON/Markdown, evidências,
> console, downloads de PDF e código de saída de falha. **Não aceitar nova
> confirmação manual como critério único.**"*
> Por isso o **Robô Smoke P1-1** foi criado (aba 7.7). A execução manual
> **vale** como evidência do A0, mas **não** substitui o robô a partir de
> agora.

### 7.7 Robô Smoke P1-1 — **CRIADO** (12/11/2026), 1ª execução completa **PENDENTE**

**Onde:** `smoke-p1-1/` — **local, não rastreado, fora do escopo do clasp**
(`verificar-escopo-clasp.ps1` segue **18/18**). `robo-smoke.mjs` + `LEIA-ME.md`.

**Como:** dirige o **Chrome/Edge pelo DevTools Protocol** usando só o
`WebSocket` e o `fetch` globais do Node — **ZERO dependência npm** (sem
`package.json`, sem `node_modules`): compatível com C05/C34.

**Entrega:** relatório **JSON + Markdown**, **prints** por verificação,
**console** completo, **PDFs** baixados e **código de saída**
(`0` tudo passou · `1` verificação falhou · `2` erro de infraestrutura).

**Descoberta que moldou o desenho:** o `/dev` **exige sessão Google
autenticada** — sem ela o Chrome desvia para `accounts.google.com`. E o
**Google bloqueia login em navegador automatizado** (*"Esse navegador ou app
pode não ser segura"*), porque a porta de depuração e o headless são
sinais de automação. Por isso o login é feito em **2 tempos**: `--login-google`
abre uma **janela normal do Chrome, sem automação** (o proprietário faz login
e fecha a janela; o perfil guarda a sessão) e o robô depois reabre o **mesmo
perfil** com a porta de depuração — a sessão já existe e nada precisa ser
digitado. As execuções seguintes são automáticas e headless.

> **Atenção:** a 1ª tentativa de uso (`--headed` + login **dentro** do robô)
> foi **bloqueada pelo Google** — é justamente o caso bloqueado. Por isso a
> remediação passou a ser `--login-google` (janela normal), e não `--headed`.

**Prova do V5 sem instrumentar o servidor:** a janela de datas **impossível**
zera a tabela — e só o `filtrarRegistrosLicitados` (servidor) consegue isso,
porque o `aplicarFiltrosCliente` do front **não trata** `#fDataIni`/`#fDataFim`.
O hook das chamadas ao servidor é *best effort* e serve só ao relatório.

**Estado validado localmente (fim do dia 12/11/2026):**
- `--selftest` → **PASSOU, código 0**: encontra o app real e confirma o bridge
  `google.script.run` = **objeto** com `withSuccessHandler`;
- **login automatizado do SIGAS PROVADO** com credencial inválida: o app
  respondeu **"Usuário não encontrado"** ⇒ bridge, preenchimento do formulário
  e envio **funcionam**;
- sem sessão Google o robô sai com **código 2** e a remedição exata;
- **não deixa processo Chrome órfão** (duas execuções seguidas: zero
  remanescente); `node --check` OK.

**Descoberta decisiva — ONDE O APP REAL MORA (explica a lição do P0-4):**
o app fica a **TRÊS níveis** de iframe:
`main` (container `script.google.com/macros/s/<ID>/dev`) → `#sandboxFrame`
(`n-…-script.googleusercontent.com/userCodeAppPanel`) → **`#userHtmlFrame`
(o app)**. Cada nível é cross-origin ⇒ OOPIF ⇒ sessão CDP própria, e o
`userHtmlFrame` **não** aparece na árvore de frames da sessão principal.
**Solução:** anexar as sessões por `Target.getTargets` + `attachToTarget` e
avaliar **na sessão do app** — onde `document` é o DOM do app e `window` é a
janela do app. **Armadilha:** pelo `defaultView`/`contentWindow`,
`google.script.run` aparece como uma **STRING** (o proxy cross-origin não
expõe o bridge) — e nesta API ele é um **objeto**, não uma função.
**Outra armadilha:** o container entrega o HTML do app de forma
**intermitente** (iframe com o shell de ~4 KB): o robô detecta e recarrega
(até 3×).

**Pendências do robô (para amanhã):**
1. **O proprietário roda com credencial válida do SIGAS:**
   ```powershell
   $env:SIGAS_EMAIL  = "seu.email@dominio"
   $env:SIGAS_SENHA = "sua senha"
   node smoke-p1-1\robo-smoke.mjs
   ```
   → o relatório (`relatorio.json` + `relatorio.md` + `evidencias/` + `pdfs/`)
   é arquivado na §7.7.
   *(Alternativa sem senha: `$env:SIGAS_TOKEN = "<token de sessão ATIVA>"`.)*
2. **A1** — depois da execução completa do robô e da suíte 666/666.

**Lições da construção (registradas na memória):** `**/dev**` dentro de
comentário de bloco **encerra o comentário** (a sequência `*/`); o `fetch`
global (undici) impede o processo de encerrar → `process.exit` explícito; no
Windows, matar o Chrome pai não mata os subprocessos → `taskkill /T /F`; o
`DevToolsActivePort` pode estar obsoleto → apagá-lo antes; contexto CDP
fica obsoleto na navegação → tratar `executionContextDestroyed`.


### 7.6 Veredito — **A0 AINDA NÃO FECHADO** (decisão do proprietário, 12/11/2026)

| Aspecto | Veredito |
|---|---|
| Código do A0 | ✅ **validado** (665/666, todos os 38 casos anteriores verdes; diagnóstico 24/4/0; equivalência byte a byte) |
| Caso `LEIT-01` | ✅ **corrigido** (v1.26, agora v1.27 com o probe de tempo) — era bug do teste; falta **1 reexecução** |
| `/dev` V1–V8 | ✅ **PASSARAM todos** (execução **manual**, 12/11) — válido como evidência do A0, mas **não** como critério a partir de agora |
| **Robô Smoke P1-1** | 🛠️ **criado e validado localmente** — falta a 1ª execução completa (perfil Google + login do SIGAS) |
| **A0** | ⛔ **ABERTO** — falta a suíte **666/666** e a **1ª execução do robô** |
| **A1** | ⛔ **BLOQUEADO** |

> **Decisão do proprietário (12/11/2026):** *"O A0 ainda não deve ser
> considerado fechado porque faltam duas evidências finais: (1) reexecutar a
> suíte v1.26 após a correção do teste, esperando 666/666, 0 falhas; (2)
> validar no `/dev` o checklist V1–V8, principalmente V1 (Recebidos não vazio),
> V5 (filtro com data), filtros, ordenação, cards, badge, PDFs e console."*
> → **(2) foi cumprida** (V1–V8 passaram, à mão). → **(1) ainda falta** (a
> suíte v1.27 com 666/666).
> *"Antes de iniciar o A1, o próximo trabalho deve ser criar o robô Smoke P1-1
> automatizado no `/dev`, somente leitura. Depois o mesmo robô será
> reutilizado para comparar o A1 antes/depois."* → **feito** (§7.7).
> *"Se ambos passarem, considere o A0 fechado e prepare o A1 conservador."*

**A1 — condições (do proprietário):** preservar os índices `d[i][COL_*]`, usar
faixas iniciadas na coluna 1, **não** incluir A5, **não** incluir paginação,
**não** alterar payload.

---



## 8. Decisões já tomadas (não reabrir)

- **A0** (remoção do código morto) — **aplicado e commitado**.
- **A1–A4** — aprovados **somente no modo conservador**: faixa a partir da
  **coluna 1**, largura por `Math.max(COL_*)`, expressões `d[i][COL_*]`
  **intactas**. Nenhuma função nova (`lerRangeAba` **não** será criada: o padrão
  já existe em produção em `_mapaProcessosPorCodLic`, `mdlicitados.js:1674`).
- **Modo agressivo** (remapeamento de índices, ex. `d[i][0]` com posição
  calculada por `COL_* + 1`) — **NÃO aprovado**; fica como experimento posterior,
  em commit separado, **somente** com teste campo a campo e ganho comprovado.
- **A5** (`listarRecebimentos` em faixas) — **NÃO decidir** sem medição
  comparável no editor: caminho atual × caminho em faixas, medindo **tempo
  total**, **tempo de cada faixa**, **células lidas**, **payload final** e
  **comportamento com e sem registros sem Nº OF**. Só implementar se o ganho real
  compensar o custo de múltiplas chamadas.
- **Fora do ciclo:** paginação (A/B/C) e limite de LOGS (C28).
- **Não alterar** `config.js` (as 3 constantes órfãs `ITEMS_POR_PAGINA`,
  `MAX_ITENS_POR_PAGINA`, `PAGINA_ATUAL_PARAMETRO` permanecem **inertes** até
  um ciclo autorizado), `diagnosticos.js`, HTMLs nem payloads.

---

## 9. Sequência do A1 (próximo sub-lote, **não iniciado**)

> **Decisão do proprietário (12/11/2026):** o A1 só é preparado/executado
> **depois** de (1) a suíte v1.27 com **666/666 e 0 falhas** e (2) o checklist
> **V1–V8** no `/dev` com evidência registrada. O A1 deve:
> - **preservar** as expressões `d[i][COL_*]` (nenhum reindexamento);
> - usar **faixas iniciadas na coluna 1**, com largura por `Math.max(COL_*)`;
> - **não** incluir A5, **não** incluir paginação e **não** alterar payload.
> **Os números de redução de células são PROJEÇÃO DE LEITURA, não ganho de
> tempo** — só passam a ser ganho depois de medidos em tempo real no editor.

**Alvo:** `listarRegistrosLicitados` (`mdlicitados.js`) — 3 leituras /
**286.443 células** hoje (BDCAD-REC 42.574 + BDPROCESSOS **235.469** +
BDLICITAÇÕES ~8.400), das quais só **3** colunas do BDPROCESSOS e **2** da
BDLICITAÇÕES são usadas.

**Modo conservador (aprovado):**
- **BDPROCESSOS**: `getRange(2, 1, ultima - 1, largura)` com
  `largura = Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1` (= 4)
  → 3.991 × 4 = **15.964** células (vs. 235.469). Índice `d[i][COL_PA_*]` **intacto**.
- **BDLICITAÇÕES**: `getRange(2, 1, ultima - 1, COL_LIC_CLASSIFICACAO + 1)` (= 12)
  → ~400 × 12 = **~4.800** células (vs. ~8.400). Índice `d[i][COL_LIC_*]` **intacto**.
- **BDCAD-REC**: usa as **14/14** colunas → **manter `getDataRange()`** (não há ganho).
- **Resultado (PROJEÇÃO DE LEITURA, não ganho de tempo):** 286.443 → **63.338
  células (−77,9 %)** com as **mesmas 3 chamadas**.
- **Guardas obrigatórias:** `ultima < 2` (aba vazia) e
  `sh.getMaxColumns() < largura` (aba mais estreita → fallback para `getDataRange()`).
- **Payload, guarda, assinatura e contrato público: inalterados.**
- **Testes a estender no `LEIT-01`:** (a) largura da faixa de BDPROCESSOS ≤ 4 e
  da BDLICITAÇÕES ≤ 12, lida do **fonte real**; (b) equivalência campo a campo
  do payload; (c) `getLastRow()`/`getMaxColumns()` quando a aba estiver vazia
  ou mais estreita que o contrato.

**Projeção por tela (leitura, não tempo):** Recebidos 329.017 → **102.871
(−68,7 %)** · Recebimento 470.938 → 470.938 (sem efeito) · filtro com data
286.443 → **63.338 (−77,9 %)**.

**⚠️ O que ainda falta para chamar isso de ganho — a medição de TEMPO:**

A redução de células é uma **projeção de leitura**. O ganho de tempo **só
existe se for medido**, e só pode ser medido no editor. O `LEIT-01` já traz
um **probe de tempo** (v1.27) que registra, no Logger:

```text
⏱️ P1-1 — TEMPO DE LEITURA (linha de base p/ o A1) | listarRegistrosLicitados: X ms
   | filtrarRegistrosLicitados: Y ms | registros: N | payload: B bytes
```

**Como usar (3 execuções da suíte):**

| # | Quando | O que registrar |
|---|---|---|
| 1 | **já feita** — v1.25, 12/11 | caso `LEIT-01` = **23,7 s** (⚠️ incluiu 4 leituras completas: as 2 de token falso também executaram, por causa do bypass do editor) |
| 2 | **v1.27**, antes do A1 | `X ms` / `Y ms` do probe + duração do caso `LEIT-01` → **linha de base** |
| 3 | **depois do A1** (mesmo caso, mesmo token, mesma planilha) | `X' ms` / `Y' ms` + nova duração do caso → **ganho medido** |

Sem a execução 2, o A1 não tem com o que se comparar. O probe fica **só no
teste** — nenhum código de produção é instrumentado.

**Ordem:** A0 → **validação (suite 666/666 + /dev V1–V8)** → A1 → validação
(suite + probe + /dev) → A2–A4 (conjunto ou sublotes pequenos) →
medição específica → decisão sobre A5.

---

## 10. Riscos / pontos frágeis

- **Reindexação** é o risco nº 1 do A1: qualquer largura que não preserve
  `d[i][COL_*]` desloca campos silenciosamente. Mitigação: leitura a partir da
  **coluna 1** + teste de equivalência campo a campo.
- **`getRange` mais largo que a aba real** → `#REF!` em runtime. Mitigação:
  guarda `getMaxColumns()` com fallback.
- **Aba vazia** (`getLastRow() === 0`) → intervalo inválido. Mitigação:
  guarda `ultima < 2` (como em `_mapaProcessosPorCodLic`).
- **Volumes de BDPROCESSOS/BDLICITAÇÕES/LOGS são ESTIMATIVAS** — as % de
  redução são independntes da contagem de linhas, mas os absolutos escalam.
  Fechar com P4.
- **A5 pode ser mais lento** apesar de ler menos células (7 chamadas × latência).
  Não decidir sem a medição T3.
- O **`LEIT-01`** só cobre `listarRegistrosLicitados`/`filtrarRegistrosLicitados`;
  as funções de A2–A4 precisarão de asserções próprias.

---

## 11. Última validação executada

- Harness local (Node/VM, código real): E1–E4, E10 → **todas verdes**.
- `node --check` 9/9 JS + 20/20 `<script>` (E5, E6) → **verde**.
- `git diff --check` (E7) → **limpo**.
- `verificar-escopo-clasp.ps1` (E8) → **18/18**.
- Espelho da memória (E9) → **idêntico** (2141 linhas, 0 diferenças).
- **`clasp push --force`** → **18 arquivos** em 12/11/2026 08:31:05; escopo 18/18
  conferido antes; **sem deploy**.
- **`clasp pull` de verificação** numa pasta temporária → **SHA-256 18/18
  idênticos** ao HEAD local; no remoto, `mdlicitados.js` **sem** o código morto
  e **com** o guard + as 17 chaves; `testeSistema.js` com v1.25 + `LEIT-01`.
- **Não executado (exige o editor ou o navegador logado):**
  `testarSistemaCompleto()`, `diagnosticarSistema()`, validação no `/dev`,
  promoção de deploy.

---

## 12. Próxima ação segura

1. **O proprietário reexecuta a suíte** no editor: `testarSistemaCompleto()`
   (catálogo **v1.27**, **39 casos**, esperado **666 asserções / 666 OK /
   0 falhas**, ≤ 6 min) e registra o número do **probe de tempo**
   `⏱️ P1-1 — TEMPO DE LEITURA ...` (é a **linha de base** do A1) e a duração
   do caso `LEIT-01`.
2. **O propriedade autentica o perfil do robô** (uma vez):
   ```powershell
   node smoke-p1-1\robo-smoke.mjs --url "https://script.google.com/macros/s/AKfycbygVz44T4n_n189_LnmJa_qDeu8rMnf0SVoJ5mzSOYQ/dev" --headed --selftest
   ```
   e depois roda a **1ª execução completa** do checklist pelo robô
   (`SIGAS_EMAIL`/`SIGAS_SENHA` no ambiente) — o relatório é arquivado na §7.7.
3. **Eu registro** os dois resultados no **§7** deste checkpoint.
4. **Só então** o A0 é considerado **fechado** e o **A1** conservador é
   executado (§9), com as condições do proprietário: índices `d[i][COL_*]`
   intactos, faixas iniciadas na coluna 1, **sem** A5, **sem** paginação,
   **sem** alteração de payload — e com **medição de tempo antes/depois** pelo
   probe da suíte **e** pelo robô (relatórios antes/depois).

**Rollback do A0 (se for preciso):** `git revert 9e0209e` (ou
`git checkout 93b5e1d -- mdlicitados.js testeSistema.js Agents.js sigasMemory.md
sigasMemory.js`), seguido de **reenviar** ao `@HEAD` (`clasp push --force`) e
reexecutar a suíte e o diagnóstico. Não usar `git reset --hard`; não apagar
backups. Em produção, **nada foi publicado** — o rollback de produção continua
sendo reverter o `versionNumber` de `@559` para `557`.
