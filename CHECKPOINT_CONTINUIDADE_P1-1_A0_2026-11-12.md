# CHECKPOINT DE CONTINUIDADE — P1-1 / A0 (12/11/2026)

> Ciclo **P1-1 — leitura por colunas e paginação**. Sub-lote **A0** concluído e
> commitado. **A1 NÃO foi iniciado** (aguardando a validação real do A0 no
> editor e o checkpoint do proprietário).
> Fonte de verdade: `Agents.js` v5.53 · `sigasMemory.md` v40 · `config.js` v1.14.

---

## 1. Estado

| Item | Valor |
|---|---|
| HEAD | `9e0209e` — `fix(P1-1/A0): remover o código morto de listarRegistrosLicitados` |
| HEAD~1 | `c22fd7b` — `docs: diagnóstico e medição do ciclo P1-1` |
| Base | `93b5e1d` — `docs: fechar smoke e preparar ciclo P1-1` (estado recebido) |
| Branch | `main` (ahead 53 de `origin/main`) |
| Árvore | **limpa** — só os 10 itens **não rastreados** pré-existentes (`.opencode/`, `PROMPT_*.md`, `Documentação_consulta_*.txt`, `Skill1.0/…`, `extract.ps1`, `fix_dup.ps1`, `test-gateway.mjs`), **intactos** |
| Arquivos tocados pelo A0 | `mdlicitados.js`, `testeSistema.js`, `Agents.js`, `sigasMemory.md`, `sigasMemory.js` (5) |
| Push / deploy | **NENHUM.** `clasp push` não foi executado; produção segue `@559` |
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

## 5. Pendente (depende do editor — não executável daqui)

| # | Ação | Onde |
|---|---|---|
| P1 | `testarSistemaCompleto()` — catálogo v1.25, **39 casos**; registrar o total real de asserções | editor |
| P2 | `diagnosticarSistema()` — **0 falhas** (baseline: v4.24 → 24 ok / 4 avisos / 0 falhas; os 4 avisos são backlog de dados) | editor |
| P3 | `/dev`: abas **Recebidos**, **Recebimento** e **Licitações**; filtros; ordenação; cards; badge "X de Y"; PDFs; console sem `Uncaught` | navegador `/dev` |
| P4 | Registrar o **número real de linhas sem Nº OF** (`semOF` na mensagem do `proc_agreg`) para fechar os volumes de BDPROCESSOS | editor |
| P5 | `clasp push` + validação no `/dev` — **só com nova autorização** | — |

---

## 6. Decisões já tomadas (não reabrir)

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

## 7. Sequência do A1 (próximo sub-lote, **não iniciado**)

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

## 8. Riscos / pontos frágeis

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

## 9. Última validação executada

- Harness local (Node/VM, código real): E1–E4, E10 → **todas verdes**.
- `node --check` 9/9 JS + 20/20 `<script>` (E5, E6) → **verde**.
- `git diff --check` (E7) → **limpo**.
- `verificar-escopo-clasp.ps1` (E8) → **18/18**.
- Espelho da memória (E9) → **idêntico**.
- **Não executado (exige o editor):** `testarSistemaCompleto()`,
  `diagnosticarSistema()`, validação no `/dev`, `clasp push`, deploy.

---

## 10. Próxima ação segura

1. O proprietário roda `testarSistemaCompleto()` no editor (catálogo v1.25,
   39 casos) e `diagnosticarSistema()`, e registra os números reais.
2. O proprietário valida no `/dev` as telas **Recebidos**, **Recebimento** e
   **Licitações** (filtros, ordenação, cards, badge, PDFs, console).
3. Com a evidência em mãos (e **nova autorização**), decide-se:
   - `clasp push` + validação no `/dev` do A0; e/ou
   - iniciar o **A1** no modo conservador.

**Rollback do A0 (se for preciso):** `git revert 9e0209e` (ou
`git checkout 93b5e1d -- mdlicitados.js testeSistema.js Agents.js sigasMemory.md
sigasMemory.js`), seguido de reexecutar a suíte e o diagnóstico. Não usar
`git reset --hard`; não apagar backups. Em produção, nada foi publicado — o
rollback de produção continua sendo reverter o `versionNumber` de `@559` para
`557`.
