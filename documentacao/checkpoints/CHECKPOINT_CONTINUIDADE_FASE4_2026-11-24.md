# CHECKPOINT DE CONTINUIDADE — Fase 4 (extensão total) (24/11/2026)

> **ATUALIZAÇÃO 25/11 (fim de sessão):** ponto de parada completo em
> `CHECKPOINT_RETOMADA_2026-11-25.md`. Produção **@583**; `@HEAD` dois commits
> à frente; 18/18 sincronizado; 818/818; D1 26 ok / 2 avisos / 0 falhas.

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

### Licitados (`../../moduloLicitados.html`)
- Recebimento: `PAGINA_REC_TAM = 1000`, `paginaRec`, `ordenadosRec`,
  `renderControlesPaginacaoRec()`, `irParaPaginaRec(p)`, container
  `paginacaoRecebimento`. Reset em `aplicarFiltrosRec()` / `limparFiltrosRec()`.
- Itens: `PAGINA_ITENS_TAM = 1000`, `paginaItens`, `ordenadosItens`,
  `renderControlesPaginacaoItens()`, `irParaPaginaItens(p)`, container
  `paginacaoItens`. Reset em `aplicarFiltrosItens()`.

### Usuários (`../../moduloUsuarios.html`)
- `__moduloCache` + TTL 60s em `carregarUsuarios()` e `carregarLogs()`.
- Invalidação em `salvarUsuario`, `resetarSenhaUsuario`, `excluirUsuario`.
- Paginação: `PAGINA_USU_TAM = 500` (`paginacaoUsuarios`) e
  `PAGINA_LOGS_TAM = 500` (`paginacaoLogs`), com controles e reset nos filtros.

### Fornecedores (`../../moduloFornecedores.html`)
- `__moduloCache` + TTL 60s em `carregarFornecedores()`.
- Invalidação em `salvarFornecedor`, `excluirFornecedor`.
- Paginação: `PAGINA_FORN_TAM = 500` (`paginacaoFornecedores`).

### Contratos (`../../diagnosticos.js`)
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

### ✅ DESLOCAMENTO CONFIRMADO — a falha é em BDPROCESSOS, não em BDCAD-REC (25/11)

Funções de leitura criadas (SOMENTE LEITURA, nada gravado) em `../../mdlicitados.js`:
`listarLancamentosBDCAD(codigo, token)`, `listarContextoBDCAD(codigo, token, antes, depois)`,
`lerLinhasBdProcessos(linhas, token)` e `diagnosticoOfAbas(token)` (+ helpers
`_linhaBdcadRec`, `_ofEsperadaDoCodigo`, `_ofNormalizada`). Chamadas via bridge
(`C:\Users\S M S\AppData\Local\Temp\opencode\sigas-shots\call-app.mjs <funcao> '<json>'`).
**O `google.script.run` só conhece funções novas depois de recarregar o `/dev`**
(o script `call-app.mjs` já faz isso sozinho).

**BDCAD-REC está íntegro.** O Código Único codifica a OF: 4 primeiros dígitos +
lote/item + ano (ex.: `0397112026` = OF 0397, item 11, 2026). Conferindo a coluna
OF contra o próprio código:

| Aba | Lançamentos/linhas | OF confere | OF divergente |
|---|---|---|---|
| BDCAD-REC | 3.201 (3.199 com OF) | **3.191 (99,75%)** | 8 |
| BDPROCESSOS | 3.992 (2.857 com código) | 1.906 | **817** |

As 8 divergências do BDCAD-REC são inofensivas: 4 sem zero à esquerda
(`449/2024` vs `0449/2024`) e 4 com ano de emissão anterior
(`0346/2023`, `0601/2023`, `0006/2025`, `0354/2025`, `0301/2025`) — OF emitida no
ano anterior, legítimo.

**Em BDPROCESSOS, 793 das 817 divergências (97%) são a OF da linha SEGUINTE** →
deslocamento de uma linha. Faixas de linhas afetadas: **1764 → 3190**
(~140 blocos; `faixasDeslocadas` em `call-diagnosticoOfAbas.json`).

Colunas deslocadas (valor da linha N pertence ao código da linha N+1):
`NUM OF` (19), `QTD RECEBIDA` (25), `SALDO CANCELADO` (26), `QTD PENDÊNCIA` (27),
`STATUS ENTREGA` (28).

Provas:
- Linha 3186 (sem código) carrega `6000` → pertence a `055132026` (linha 3187).
- Linha 3188 (`0550222026`) tem OF `0552/2026` → OF de `055212026` (linha 3189).
- Linha 1764 (`0455292025`) tem QTD RECEBIDA `100` = QTD SOLICITADA da linha 1765.
- 933 linhas têm QTD RECEBIDA igual à soma do **código seguinte**; 1.651 igual à
  soma do próprio código; 198 não casam com nenhum.

Colunas **NÃO** deslocadas (conferem com o código): Código Único, codLic, Item,
Descrição, QTD Solicitada, Fornecedor, Processo, Empenho. Verificado pelo item
embutido no código e pelo sufixo de item do `codLic`.

**Consequência:** a regra (que soma BDCAD-REC por Código Único) está CERTA. O
reparo existente recomputa QTD RECEBIDA/PENDÊNCIA/STATUS a partir do código, então
é seguro e corrige o deslocamento — mas **não** toca em `NUM OF`
(`shProc.getRange(2, COL_PA_QTDRECEBIDA + 1, n, 4)`), que continuaria errado em
793 linhas (afeta o "sem OF"/cor dos cards).

Simulação do reparo completo (25/11, somente leitura):
`reparoGeralBdProcessosV2(true, token, null)` → **1081 linha(s) afetada(s)**.

### ⚠️ DECISÕES PENDENTES (proprietário)

1. Aplicar `reparoGeralBdProcessosV2(false, token, null)` — 1.081 linhas.
2. Criar reparo específico de `NUM OF` (copiar a OF do lançamento em BDCAD-REC
   para a linha do código), simulando antes — corrige as 793.
3. 131 linhas sem OF e as 8 OFs "estranhas" do BDCAD-REC: deixar como estão.

### 🔎 REFINAMENTO (25/11, tarde) — o reparo sozinho NÃO pode ser aplicado

Teste do SALDO (`diagnosticoSaldoProcessos`): para linha ENTREGUE a identidade é
`saldo = QTD solicitada − recebido real`. Resultado:

| Onde | Linhas com saldo>0 | saldo do próprio código | saldo do código seguinte |
|---|---|---|---|
| Fora de 1764–3190 | 335 | **333** | 1 |
| Dentro de 1764–3190 | 177 | 3 | **174 (98%)** |

Ou seja: **SALDO CANCELADO também está uma linha acima do código**. As 198 linhas
da faixa com saldo>0 são TODAS `ENTREGUE`, então o valor é derivável
(`qtd − recebido`).

Conferência manual (com os valores da planilha, não do BDCAD):

| Linha | código | qtd | rec (célula) | saldo (célula) | conta |
|---|---|---|---|---|---|
| 1783 | 043042025 | 30 | 62580 | 1316 | `qtd(1784) 63896 − rec 62580 = 1316` ✓ |
| 1784 | 044412025 | 63896 | 89985 | 15 | `qtd(1785) 90000 − rec 89985 = 15` ✓ |
| 1945 | 0550102025 | 1000 | 1444940 | 60 | `qtd(1946) 1445000 − 1444940 = 60` ✓ |
| 2481 | 0082212026 | 15000 | 741000 | 235 | `qtd(2482) 741235 − 741000 = 235` ✓ |
| 2643 | 017852026 | 3500 | 14500 | 60 | `qtd(2644) 14560 − 14500 = 60` ✓ |
| 3030 | (sem código) | 212000 | 129990 | 10 | `qtd(3031) 130000 − 129990 = 10` ✓ |

Colunas alinhadas ao código (confirmado por item/codLic): Código Único, codLic,
Item, Descrição, **QTD solicitada**, Fornecedor, Processo, Empenho.

Conclusão: o bloco **NUM OF / QTD RECEBIDA / SALDO CANCELADO / QTD PENDÊNCIA /
STATUS ENTREGA** das linhas **1763 → ~3191** está deslocado **uma linha acima**
(os valores pertencem ao código da linha de baixo). Os valores em si estão
certos — só estão na linha errada.

**Por isso `reparoGeralBdProcessosV2` não pode ser aplicado sozinho:** ele usa
`saldo` da própria linha; com o saldo deslocado, gravaria PENDÊNCIA/STATUS
errados em ~198 linhas. O correto é **realinhar (deslocar o bloco uma linha para
baixo)** e só então recalcular.

Achados adicionais:
- A linha **1763** está com colunas deslocadas horizontalmente (ccusto contém
  `16/05/2026`, item contém `MÉDIA`, codLic em `codigoUnico`…), sinal de colagem
  mal feita na origem. É exatamente onde o deslocamento vertical começa.
- O fim da faixa (3186→3192) tem linhas em preenchimento manual (código vazio,
  status/OF vazios), então o limite inferior do realinhamento precisa ser
  confirmado visualmente.
- 1.071 das 1.079 linhas divergentes estão DENTRO da faixa; só 8 fora.

### ⚡ P0-2C — modal de edição de Licitações (25/11)

- Clique em Editar abria o acordeão da linha (borbulhamento do `<tr onclick>`):
  `alternarDetalheLic(...,event)` agora ignora cliques em `button/a/input/select`.
- `buscarLicitacaoPorId`: leitura estreita (coluna A → linha → 21 células) e
  `_somaProcessosPorCodLicUnico` (2 colunas). Antes: ~53 mil + ~36 mil células.
- `_licPreencherSelect`: monta array + `innerHTML` uma vez (era `+=` no loop,
  O(n²) com 1.173 descrições ≈ 4,5 s).
- Abertura otimista com `licAllRows`; confirmação em segundo plano preserva a
  digitação do usuário (`_licCapturarFormularioEditar`).
- **Medido no /dev:** modal 11,6–13,5 s → **23 ms**; acordeão não abre mais.

### ✅ P0-2B — bootstrap único nas 4 telas com sessão (25/11)

- **Escopo autorizado pelo proprietário** após conflito resolvido: P0-2 estava
  marcado como fechado em `../../Agents.js` (só o menu, com `_bootstrapApp`), enquanto
  o relatório V2 pedia `obterBootstrapTela` para 6 telas. Decisão: manter P0-2
  fechado e abrir **P0-2B** nas 4 telas que têm sessão.
- `../../config.js`: `obterBootstrapTela(token, pagina)` reaproveita `_bootstrapApp`
  devolve `{sucesso, valida, versao, usuario, parametrosSessao, foto:'', pagina}`.
  `pagina` validada em `PAGINAS_BOOTSTRAP`. **Avatar continua adiado (P0-6)** —
  `foto` volta vazia de propósito.
- Telas: `menuPrincipal`, `moduloFornecedores`, `moduloUsuarios`,
  `moduloLicitados` — 3–4 chamadas no boot viraram **1**. `ping()` e a
  validação inicial do watchdog preservados; `WD.params` vem do bootstrap
  (defaults 20/20, com validação da janela de aviso).
- Contratos: `core/auth` + 1 função (111 públicas); `CONS-01` cobre fail-closed,
  `pagina` inválida, parâmetros e ausência de senha/hash.
- Validação no `/dev` por bridge: `obterBootstrapTela(token,'licitados')` →
  `valida:true, sucesso:true, pagina:'licitados', foto:''`, versão e usuário OK.

### ⏸️ DECISÃO DO PROPRIETÁRIO (25/11) — dados brutos ficam para verificação manual

O proprietário decidiu **verificar manualmente depois** e pediu que nada seja
alterado agora:

- **`proc_regras`:** pode haver erro no código que grava em `BDCAD-REC`
  (ex.: falta do `0` à esquerda) e/ou recebimentos feitos **antes** de existir
  `BDPROCESSOS DE AQUISIÇÃO` (o que explicaria CANCELADO com recebimento e
  status sem empenho). Não padronizar, não marcar coluna 18, não aplicar reparo.
  Evidência de apoio: o `diagnosticoOfAbas` já mostrava 8 OFs divergentes em
  BDCAD-REC (4 sem zero à esquerda e 4 de ano anterior) — inofensivas para a
  regra, mas coerentes com a hipótese.
- **`forn_integ`:** o cadastro será conferido e as duplicatas **excluídas
  manualmente pelo proprietário depois**. Não excluir, não renomear REFERENCIA.

Estado: os 2 avisos permanecem **em aberto de propósito**. O sistema está
operacional; a trava C47/R9 continua protegendo os status de cancelamento.
Quando houver decisão, simular antes de gravar (como sempre).

### 🧹 Limpeza segura (25/11)

- `fn_orfas`: **não removi funções**. As 3 eram falsos positivos (chamadas por
  testes: `obterEmailSessao` em AUT-01, `filtrarRegistrosLicitados` em LIC-01/
  LEIT-01 e `testesFinalizar` no runner). Scanner passa a ignorar chamadas de teste.
- `infra_abas`: contrato C40 aceita os cabeçalhos reais de BDPROCESSOS e tolera
  colunas extras conhecidas em BDLICITAÇÕES (+1) e BDBR (+2) via
  `colsExtrasAceitos` — sem mexer na planilha.
- Resultado: ambos viraram **OK**. Restam 2 avisos que exigem decisão sua.

### 🚀 PRODUÇÃO @583 (25/11)

- Autorizado pelo proprietário após confirmar que as **5 fases (0–4)** estavam concluídas.
- `clasp version 583` → conteúdo conferido 18/18 SHA-256 idêntico ao workspace →
  `clasp update-deployment AKfycbwgfTogb7m-... -V 583`. Mesma URL `/exec`.
- **Rollback:** `clasp update-deployment AKfycbwgfTogb7m-... -V 582`.
- Entrou em produção: correção de dados BDPROCESSOS + reparo pós-importação,
  bootstrap das 4 telas (P0-2B) e modal de edição em ~24 ms (P0-2C).
- Suíte pré-deploy: 50 casos / 818/818 / 0 falhas; D1 24 ok / 4 avisos / 0 falhas.

### 🔁 PROCEDIMENTO PÓS-IMPORTAÇÃO ( repetível — usar nas próximas importações )

1. Abrir **Ambiente de Testes** (`?page=testes`).
2. Clicar em **"Corrigir Dados Importados"**.
3. A tela simula e mostra: nº de blocos, OF alinhadas antes→depois,
   deslocadas antes→depois, linhas que o reparo vai tocar.
4. Confirmar → grava backup `BKP_BDPROCESSOS_<data_hora>` + realinha + recalcula.
   **Se os dados já estiverem bons, a tela diz "Nada a corrigir" e não grava.**
5. Rodar a suíte (`--suite --diag`) e conferir D1 `proc_agreg` = OK.

Detalhes técnicos em `../../mdlicitados.js` → `corrigirDadosImportados`. A detecção
cobre deslocamento de UMA linha; outros padrões fazem a função abortar (não
grava). Backup das 7 colunas em `BKP_BDPROCESSOS_<data_hora>` (últimos 3).

### ✅ EXECUTADO (25/11, autorizado) — realinhamento + reparo

1. `realinharRecebimentosBdProcessos(false, token, 1763, 3190)`:
   `linhasDeslocadas: 1428 · linhasQueMudam: 1241 · comCódigo: 1217`.
2. Verificação intermediária (`diagnosticoOfAbas`): OF casam **1.906 → 2.813**,
   divergem **817 → 24**, `deslocada` **793 → 0**, `semOF` 131 → 17.
   QTD: `igualProprio` 1.651 → 2.692, `igualProxima` 933 → 1.
3. `reparoGeralBdProcessosV2(false, token, null)` → **30 linhas afetadas**.
4. D1 `proc_agreg` → **OK** ("100% coerentes com _pendStatusSaldo + trava").
5. `proc_regras` continua com 3 pontos: 7 CANCELADO c/ recebimento, 29 cancelado
   sem empenho marcado, 3 empenho CANCELADO com status comum → próxima decisão
   (usar `cancelarSaldoPendenteBdProcessos` exige lista de códigos).

Pendências de dados (menores, sem afetar a regra):
- 24 linhas com OF divergente fora da faixa (suspeita: código sem zero à
  esquerda, ex. `504242026` em vez de `0504242026`).
- 17 linhas sem OF.
- Linha **1763** com colunas trocadas na horizontal (colagem) — corrigir à mão.
- 8 OFs "estranhas" em BDCAD-REC (ano anterior / sem zero à esquerda).

Snapshot completo das colunas (../../backup/rollback):
`C:\Users\S M S\AppData\Local\Temp\opencode\snapshot-bdprocessos-2026-11-25.json`
(3.991 linhas × [linha, código, rec, saldo, pend, status, OF]).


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
`CHECKPOINT_CONTINUIDADE_EXPANSAO_LIC_2026-11-19.md`, `../../AGENTS.md`, `../../Agents.js`,
`../../sigasMemory.md`. **Primeiro**: verificar os dados brutos (seção 3). Validar com
`node smoke-p1-1\robo-smoke.mjs --suite --diag` (token via `SIGAS_TOKEN`).
Manter Git ↔ `@HEAD` 18/18. Promoção só com autorização.
