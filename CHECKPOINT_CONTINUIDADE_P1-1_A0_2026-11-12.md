# CHECKPOINT DE CONTINUIDADE — P1-1 / A0 (12/11/2026)

> Ciclo **P1-1 — leitura por colunas e paginação**. Sub-lote **A0** concluído e
> commitado. **A1 NÃO foi iniciado** (aguardando a validação real do A0 no
> editor e o checkpoint do proprietário).
> Fonte de verdade: `Agents.js` v5.53 · `sigasMemory.md` v40 · `config.js` v1.14.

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

> **A PREENCHER pelo proprietário** (os comandos exatos estão na §6).

| Item | Valor |
|---|---|
| `testarSistemaCompleto()` — data/hora | _pendente_ |
| — casos / asserções / falhas | _pendente_ |
| — `LEIT-01` | _pendente_ |
| `diagnosticarSistema()` — data/hora | _pendente_ |
| — ok / avisos / falhas | _pendente_ |
| — `semOF` real do BDPROCESSOS | _pendente_ |
| `/dev` Recebidos — tabela, badge, selects, cards | _pendente_ |
| `/dev` filtro com data (V5) | _pendente_ |
| `/dev` console (V7) | _pendente_ |
| Veredito do proprietário | _pendente_ |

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

**Alvo:** `listarRegistrosLicitados` (`mdlicitados.js`) — 3 leituras /
**121.726 células** hoje (BDCAD-REC 43.036 + BDPROCESSOS 70.269 +
BDLICITAÇÕES 8.421), das quais só **3** colunas do BDPROCESSOS e **2** da
BDLICITAÇÕES são usadas.

**Modo conservador (aprovado):**
- **BDPROCESSOS**: `getRange(2, 1, ultima - 1, largura)` com
  `largura = Math.max(COL_PA_CODLIC, COL_PA_CODUNICO, COL_PA_CCUSTO) + 1` (= 4)
  → 1190 × 4 = **4.760** células (vs. 70.269). Índice `d[i][COL_PA_*]` **intacto**.
- **BDLICITAÇÕES**: `getRange(2, 1, ultima - 1, COL_LIC_CLASSIFICACAO + 1)` (= 12)
  → 400 × 12 = **4.800** células (vs. 8.400). Índice `d[i][COL_LIC_*]` **intacto**.
- **BDCAD-REC**: usa as **14/14** colunas → **manter `getDataRange()`** (não há ganho).
- **Resultado:** 121.632 → **52.582 células (−56,8 %)** com as **mesmas 3 chamadas**.
- **Guardas obrigatórias:** `ultima < 2` (aba vazia) e
  `sh.getMaxColumns() < largura` (aba mais estreita → fallback para `getDataRange()`).
- **Payload, guarda, assinatura e contrato público: inalterados.**
- **Testes a estender no `LEIT-01`:** (a) largura da faixa de BDPROCESSOS ≤ 4 e
  da BDLICITAÇÕES ≤ 12, lida do **fonte real**; (b) equivalência campo a campo
  do payload; (c) `getLastRow()`/`getMaxColumns()` quando a aba estiver vazia
  ou mais estreita que o contrato.

**Ganho por tela (projeção, com A1 apenas):** Recebidos 164.654 → **92.531
(−43,8 %)** · Recebimento 140.420 → 140.420 (sem efeito) · filtro com data
121.632 → **52.582 (−56,8 %)**.

**Ordem:** A0 → validação → A1 → validação → A2–A4 (conjunto ou sublotes
pequenos) → T3/medição → decisão sobre A5.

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

1. **O proprietário roda no editor** `testarSistemaCompleto()` (catálogo v1.25,
   **39 casos**, esperado ≈666 asserções / 0 falhas / `LEIT-01` 20/20) e
   `diagnosticarSistema()` (esperado 24 ok / 4 avisos / 0 falhas), e anota o
   `semOF` real. Instruções e valores esperados na **§6.1**.
2. **O proprietário valida no `/dev`** o fluxo **Recebidos** e o filtro
   relacionado (em especial o **filtro com data**, que é o caminho do servidor
   que o A1 vai otimizar). Checklist na **§6.2** (V1–V8).
3. **Eu registro** os resultados no **§7** deste checkpoint.
4. **Só então** o **A1** é iniciado — modo conservador, conforme a **§9**.
   Nada de A1 antes da evidência.

**Rollback do A0 (se for preciso):** `git revert 9e0209e` (ou
`git checkout 93b5e1d -- mdlicitados.js testeSistema.js Agents.js sigasMemory.md
sigasMemory.js`), seguido de **reenviar** ao `@HEAD` (`clasp push --force`) e
reexecutar a suíte e o diagnóstico. Não usar `git reset --hard`; não apagar
backups. Em produção, **nada foi publicado** — o rollback de produção continua
sendo reverter o `versionNumber` de `@559` para `557`.
