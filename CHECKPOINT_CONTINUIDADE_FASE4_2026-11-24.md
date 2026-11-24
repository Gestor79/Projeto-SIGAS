# CHECKPOINT DE CONTINUIDADE — Fase 4 (extensão total) (24/11/2026)

> **PONTO DE PARADA.** Fase 4 implementada e publicada no `@HEAD`. Suíte com
> 807/807 asserções. **D1 falhando por dado bruto recém-carregado** — verificação
> pendente, a fazer DEPOIS desta etapa (pedido explícito do proprietário).
> **Produção permanece @581.**

## 1. Estado atual

| Item | Valor |
|---|---|
| Produção | **@581** |
| `@HEAD` / `/dev` | Fase 4 publicada (11:41) |
| Suíte | **50 casos · 807/807 asserções · 0 falhas de caso** |
| D1 | **FALHOU** — `proc_agreg`: 989 linhas de BDPROCESSOS fora da regra única |
| Sintaxe | 7 HTML + 5 JS, 0 falhas |
| Escopo clasp | 18 arquivos |

## 2. O que foi entregue (Fase 4)

### Licitados (`moduloLicitados.html`)
- Recebimento: `PAGINA_REC_TAM = 1000`, `paginaRec`, `ordenadosRec`,
  `renderControlesPaginacaoRec()`, `irParaPaginaRec(p)`, container
  `paginacaoRecebimento`. Reset em `aplicarFiltrosRec()` / `limparFiltrosRec()`.
- Itens: `PAGINA_ITENS_TAM = 1000`, `paginaItens`, `ordenadosItens`,
  `renderControlesPaginacaoItens()`, `irParaPaginaItens(p)`, container
  `paginacaoItens`. Reset em `aplicarFiltrosItens()`.

### Usuários (`moduloUsuarios.html`)
- `__moduloCache` + TTL 60s em `carregarUsuarios()` e `carregarLogs()`.
- Invalidação em `salvarUsuario`, `resetarSenhaUsuario`, `excluirUsuario`.
- Paginação: `PAGINA_USU_TAM = 500` (`paginacaoUsuarios`) e
  `PAGINA_LOGS_TAM = 500` (`paginacaoLogs`), com controles e reset nos filtros.

### Fornecedores (`moduloFornecedores.html`)
- `__moduloCache` + TTL 60s em `carregarFornecedores()`.
- Invalidação em `salvarFornecedor`, `excluirFornecedor`.
- Paginação: `PAGINA_FORN_TAM = 500` (`paginacaoFornecedores`).

### Contratos (`diagnosticos.js`)
Novos IDs em `ui_contratos`: `paginacaoRecebimento`, `paginacaoItens`,
`paginacaoUsuarios`, `paginacaoLogs`, `paginacaoFornecedores`.

## 3. PENDENTE — verificação dos dados brutos (próxima etapa)

O proprietário atualizou **BDLICITAÇÕES** e **BDPROCESSOS DE AQUISIÇÃO** com
dados reais e atuais, sem os ajustes feitos nas implantações. O D1 já acusa:

- `proc_agreg` **FALHA**: 989 linha(s) de BDPROCESSOS fora da regra única.
- `proc_regras` **AVISO**: 3 pontos de atenção em OF/CANCELADO (era 2 antes).

**Não mexer no código até essa verificação.** O objetivo é identificar quais
regras de negócio (C47/C49 — STATUS EMPENHO, SALDO CANCELADO, EXCEDENTE etc.)
os dados brutos violam, e decidir com o proprietário se a correção é nos dados
da planilha ou no sistema.

### Verificação feita em 24/11 (somente leitura)

- Diagnóstico completo via bridge (`obterRelatorioDiagnostico`): 989 divergências
  em BDPROCESSOS. Amostrasmostram QTD RECEBIDA/PENDÊNCIA/STATUS divergentes da
  regra (ex.: linha 585, cod `042462024`: planilha 106/-6/"CONFERIR RECEBIMENTO
  EXCEDENDO O SOLICITADO" vs regra 100/0/ENTREGUE).
- Padrão suspeito nas linhas 1764–1785: valores da "regra" parecem **deslocados
  em uma linha** em relação à planilha → possível Código Único deslocado nos
  lançamentos de BDCAD-REC.
- `proc_regras`: 7 linhas CANCELADO com recebimento (→ SALDO CANCELADO), 9 linhas
  CANCELADO sem empenho marcado, 1 empenho CANCELADO com status comum.

### Simulações executadas (SOMENTE LEITURA — nada gravado)

- `reparoGeralBdProcessosV2(true, token, ['042462024'])` →
  `✅ SIMULAÇÃO: 1 linha afetada | modo selecionado: 1 código`. Confirma que o
  reparo corrigiria os 3 campos para a regra.
- `cancelarSaldoPendenteBdProcessos(true, token, ['042462024'])` →
  `0 linhas padronizadas` (linha ignorada: status ≠ CANCELADO). Correto.

### BDCAD-REC ATUALIZADO pelo proprietário (24/11) — revalidação

O proprietário atualizou BDCAD-REC. Suíte rerodada
(`C:\Users\S M S\AppData\Local\Temp\opencode\sigas-suite-bdcad-atualizado`):

- **807/807 asserções PASSARAM** (nenhuma regressão de código).
- `proc_agreg` **piorou: 989 → 1079 divergências** (+90).
- Diagnóstico completo (via bridge `obterRelatorioDiagnostico`) salvo em
  `C:\Users\S M S\AppData\Local\Temp\opencode\diag-agreg-body.json`
  (1900 linhas de divergência = `tabela.body` do `proc_agreg`).

Amostra completa extraída (1900 registros), agrupada por campo:

| Campo divergente | Qtd |
|---|---|
| QTD RECEBIDA | 1044 |
| STATUS ENTREGA | 467 |
| QTD PENDÊNCIA | 389 |

Padrões observados nas amostras:
1. **BDPROCESSOS desatualizado**: QTD RECEBIDA = 0 na planilha mas a regra
   calcula valor (ex.: linha 3187: `0 → 6000`; linha 3189: `0 → 1800`).
   → É o caso que `reparoGeralBdProcessosV2` corrige.
2. **Possível deslocamento de Código Único em BDCAD-REC**: linhas 1764–1785
   mostram valores da "regra" deslocados uma linha em relação à planilha
   (ex.: `100→10`, `200→100`, `100→200`, `300→100`).
   → Se confirmado, o reparo propagaria erro. **BLOQUEIA aplicação em massa.**
3. Exemplos antigos persistem: linha 585 (`042462024`: 106/-6/"CONFERIR
   RECEBIMENTO EXCEDENDO O SOLICITADO" vs 100/0/ENTREGUE); linha 1154
   (`0042462024`: 106/-100 vs 6/0).

### ⚠️ PONTO EXATO DE RETOMADA (amanhã)

**NÃO aplicar nenhum reparo ainda.** Nada foi gravado em dados ou código.

**Primeira tarefa de amanhã (autorizada pelo proprietário):** criar uma
**função de leitura SOMENTE-LEITURA** em `mdlicitados.js` que, dado um Código
Único, liste os lançamentos de BDCAD-REC (linha, código, qtd, NF, data etc.).
Objetivo: confirmar ou descartar o deslocamento de Código Único (padrão 2 acima)
antes de qualquer reparo.

- Sem gravar nada, sem promover versão de produção.
- Depois de confirmado: simular por código (`reparoGeralBdProcessosV2(true,
  token, [codigos])`) e aplicar em lotes pequenos, com autorização explícita.
- Para casos CANCELADO: `cancelarSaldoPendenteBdProcessos(true, token, [codigos])`.

Arquivos de trabalho úteis em
`C:\Users\S M S\AppData\Local\Temp\opencode\sigas-shots\`:
`diag-app.mjs` (diagnóstico pelo bridge do app), `diag-compare.mjs` (agrupa
divergências por campo), `sim-reparo.mjs` (simulações), `verify-fase4-*.mjs`.

Rollback de qualquer lote: `git revert` do commit, nunca `reset --hard`.

## 4. Decisões travadas

Todas as anteriores válidas. A5/CacheService rejeitado (cache aqui é só em
memória da página), paginação só no cliente, P2 fora do lote, produção só com
autorização explícita.

## 5. Como retomar

Ler este checkpoint + `CHECKPOINT_CONTINUIDADE_FASE3_2026-11-24.md` +
`CHECKPOINT_CONTINUIDADE_FASE2_2026-11-24.md` +
`CHECKPOINT_CONTINUIDADE_SELECT2_2026-11-24.md` +
`CHECKPOINT_CONTINUIDADE_FASE1_2026-11-23.md` +
`CHECKPOINT_CONTINUIDADE_EXPANSAO_LIC_2026-11-19.md`, `AGENTS.md`, `Agents.js`,
`sigasMemory.md`. **Primeiro**: verificar os dados brutos (seção 3). Validar com
`node smoke-p1-1\robo-smoke.mjs --suite --diag` (token via `SIGAS_TOKEN`).
Manter Git ↔ `@HEAD` 18/18. Promoção só com autorização.
