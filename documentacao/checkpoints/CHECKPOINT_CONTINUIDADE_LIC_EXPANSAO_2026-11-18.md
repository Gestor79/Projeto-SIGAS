# CHECKPOINT DE CONTINUIDADE — Expansão da aba Licitações + card BdProrrogAta (18/11/2026)

> **SITUAÇÃO:** planejamento FECHADO, **nenhuma linha de código funcional foi alterada**.
> Este checkpoint é a fonte de retomada para o próximo dia. O projeto segue em
> produção na **@574** (código @571 + docs), com suíte 737/737, diagnóstico
> 24 ok / 4 avisos / 0 falhas e smoke `/exec` 8/8 + D1.
>
> **REGRA DE OURO DESTE CICLO:** não alterar nem quebrar nada do que já
> funciona. A prorrogação existente e todas as abas da planilha ficam
> intocadas; `BdProrrogAta` é a única aba interagida.

---

## 1. Pedido do proprietário

Na tela **"SIGAS - Gestão de Licitados (Licitações)"**, ao clicar em um item,
a linha deve expandir para baixo e mostrar dois blocos (ver imagens em
`../../modelos/`):

1. **Processos vinculados** — um card por processo de `BDPROCESSOS DE AQUISIÇÃO`
   cujo `CODLIC` seja igual ao `COL_LIC_CODIGO` do item, filtrado por:
   - `STATUS GERAL != 'CANCELADO'` (**apenas** esse status; `SALDO CANCELADO`
     **não** é excluído);
   - `STATUS DE TRAMITAÇÃO = 'TRAMITADO'`.
   - Campos: Nº do Processo (`COL_PA_NPROCESSO`=4), QTD (`COL_PA_QTD`=11),
     Nº da OF (`COL_PA_NUMOF`=19), Entregue (`COL_PA_QTDRECEBIDA`=25),
     Pendente (`COL_PA_QTDPENDENCIA`=27), Histórico
     (`COL_PA_HISTCOBR`=39).
2. **Validade da ata** — card que lê/grava/edita/exclui em **`BdProrrogAta`**
   (já existente, cabeçalho exato:
   `ID | CODIGO LICITAÇÕES | DATA DA SOLICITAÇÃO | DIAS | RETORNO | STATUS`).

Visual de referência (imagens recebidas):
- `../../modelos/WhatsApp Image 2026-11-18 at 11.22.49.jpeg`
- `../../modelos/WhatsApp Image 2026-11-18 at 11.23.25.jpeg`
Layout "Raio-X": cards empilhados com fundo verde/vermelho por situação
(estilo "PENDÊNCIAS") e bloco "LICITAÇÕES ATIVAS / AÇÃO A TOMAR" com
seletor + botões "Salvar Ação" / "Remover Ação". Os demais blocos das imagens
(Estoque e Consumo, Documentação, Decisão de liberação) **não** fazem parte
deste pedido.

---

## 2. Decisões do proprietário (travadas — não reabrir)

| # | Decisão |
|---|---|
| 1 | `BdProrrogAta` **já existe** na planilha com o cabeçalho exato. Nenhuma aba será criada/alterada. |
| 2 | Status de tramitação literal: **`TRAMITADO`**. |
| 3 | Filtro de STATUS GERAL exclui **somente** `CANCELADO`; `SALDO CANCELADO` não é filtrado. |
| 4 | Grafia correta: **"Prorrogação Rejeitada"** (não "Regeitada"). |
| 5 | `DIAS` é **calculado na leitura** e fica dinâmico até o status se tornar `Prorrogação Aceita` ou `Prorrogação Rejeitada`; nesses estados a contagem **congela**. |
| 6 | O card aparece **sempre** que a linha for expandida. Se `diasVencer > 90`, o status é **`VALIDA`**; se `≤ 90` (inclusive vencido), **`Solicitar Prorrogação`**. |
| 7 | **Prorrogação existente intocada**: `prorrogarAta()`, novas linhas em BDLICITAÇÕES, `SITUACAO = VALIDA(P)` e saldos não são alterados nem disparados. O card é paralelo e somente registral. |

### Regras de status do card (consolidadas)

| Situação | Status |
|---|---|
| `diasVencer > 90` | `VALIDA` |
| `diasVencer ≤ 90` (inclusive vencido) | `Solicitar Prorrogação` |
| Já existe registro em `BdProrrogAta` | prevalece o gravado: `Prorrogação solicitada`, `Prorrogação Aceita` ou `Prorrogação Rejeitada` |

- `RETORNO` na criação = `Aguardando retorno do Fornecedor`; na edição = texto livre.
- `DATA DA SOLICITAÇÃO` = automática na criação e **preservada** nas edições.
- `ID` = automático, oculto, uso interno.
- `CODIGO LICITAÇÕES` = o `CODIGO` do item expandido.

---

## 3. Pontos do código real (âncoras para amanhã)

| Arquivo | Onde |
|---|---|
| `../../config.js` | `COL_LIC_*` ≈ linhas 208–228; `COL_PA_*` ≈ 147–205; `FUNCOES_ESCRITA_COM_GUARD` 306–316; `FUNCOES_LEITURA_COM_GUARD` 324–332 |
| `../../mdlicitados.js` | `listarLicitacoes()` ≈ 1850; `_calcDiasVencer()` ≈ 1696 (positivo = dias a vencer); `prorrogarAta()` ≈ 2358 (**não tocar**); `_somaProcessosPorCodLic()` (não tocar) |
| `../../moduloLicitados.html` | `licAllRows/licFiltered` ≈ 6033; `loader_licitacoes` ≈ 6168; `renderLicitacoes()` ≈ 6356; `gerarPdfLicitacoes()` ≈ 6813 (usa `licFiltered`, **não** o DOM) |
| `../../diagnosticos.js` | `_dgContratoAbas` ≈ 241; `_dgContratoFuncoes` ≈ 286 (grupo `licitacoes`); `_dgContratoUi` ≈ 1519 (IDs de `moduloLicitados`) |
| `../../testeSistema.js` | catálogo `LICIT-01/02/03` ≈ 481–483; versão **v1.36**, 45 casos, 737 asserções; `LICIT-02` cobre `prorrogarAta` — **manter inalterado e verde** |
| imagens | `../../modelos/*.jpeg` (2 arquivos listados acima) |

---

## 4. Garantias de não-regressão (verificar em cada lote)

- `listarLicitacoes`: payload, ordem das chaves, cards 3m/6m, filtros, ordenação e badge **intactos**. Novos dados vêm de **funções separadas**, chamadas só no clique.
- `renderLicitacoes`: só acrescentar `<tr class="lic-detalhe">` após a linha; manter `colspan=19`, sort/filtro e `tb.innerHTML` atual.
- PDF de Licitações continua usando `licFiltered` — expansões não entram no PDF.
- `prorrogarAta`, `recalcularSaldosAtas`, `_somaProcessosPorCodLic` e **todas as abas** intactos.
- CSS escopado por classe própria (`.lic-detalhe`); **nunca** usar seletor genérico `#viewLicitacoes table ... :nth-child(5)` — já quebrou a coluna MARCA no passado.
- Todo valor da planilha passa por `esc()` / `escJs()` antes de `innerHTML`.
- R1: escrita com `exigirSessao(token, PERMISSAO_COLAB)` + lock + `registrarLog` sem token.
- R2: leitura com `exigirLeitura(token)` e fail-closed.
- R6: escopo do clasp permanece 18 arquivos.
- R7/R11: novas funções entram em `../../config.js` (listas de guard) e `../../diagnosticos.js` (contrato de funções e, se houver novos IDs, `ui_contratos`) **no mesmo ciclo**.
- R14: todo lote ganha teste de regressão em `../../testeSistema.js`.
- Desempenho: medir com `--probe` antes/depois; **não** repetir o erro do A5 (reduzir células sem ganho de tempo).

---

## 5. Plano de implantação (L1 → L5)

| Lote | Escopo | Validação |
|---|---|---|
| **L1 — Leitura de processos** | `obterProcessosDaAta(codigo, token)`: lê só 9 colunas de BDPROCESSOS por `CODLIC`, aplica os dois filtros travados e devolve payload enxuto. Função separada do `listarLicitacoes`. | `exigirLeitura`; contratos em `../../config.js`/`../../diagnosticos.js`; `_probe_` de tempo |
| **L2 — Leitura do controle** | `listarControleProrrogacao(codigo, token)`: lê `BdProrrogAta`, aplica a tabela de status, calcula `DIAS` dinâmico e congela no terminal. | Mesmos guards; payload enxuto |
| **L3 — UI** | Expansão no clique: cards de processo (visual "PENDÊNCIAS") + card de validade com seletor e botões Salvar/Remover Ação (visual "AÇÃO A TOMAR"). Novos IDs em `ui_contratos`; CSS escopado; estado da expansão reaplicado ao filtrar. | NAV no `/dev`, `node --check` nos blocos `<script>` |
| **L4 — Escrita isolada** | `salvarControleProrrogacao` e `excluirControleProrrogacao`: ID automático, DATA na criação, RETORNO padrão, transições, lock, log. **Só `BdProrrogAta`**. | `exigirSessao` + lock, C02/R1 |
| **L5 — Testes e deploy** | Casos: filtro, payload, CRUD, transições, congelamento de DIAS, fail-closed, XSS, expansão; **teste provando que BDLICITAÇÕES/saldos não mudam**. Atualizar `../../Agents.js`, memória, espelho. Push `@HEAD`, versão, deploy, smoke `/exec`. | `--canonico`, `--diag`, smoke 8/8 + D1; rollback = versão anterior |

**Critério de conclusão:** suíte verde, diagnóstico sem falha nova, smoke verde, nenhum guard removido.
**Rollback por lote:** `git revert` (nunca `reset --hard`), backup datado e `versionNumber` anterior.

---

## 6. Dúvidas — RESPONDIDAS em 19/11/2026

1. **Literais:** ainda não há dados gravados em `BdProrrogAta`; usar os literais
   definidos (`VALIDA`, `Solicitar Prorrogação`, `Prorrogação solicitada`,
   `Prorrogação Aceita`, `Prorrogação Rejeitada`, `Aguardando retorno do Fornecedor`).
2. **Data:** aceitar `Date` do Sheets **ou** texto `dd/mm/aaaa`; gravar `Date`
   formatado `dd/mm/yyyy` para permitir filtro.
3. **Registros existentes:** nenhum — sem migração.
4. **>90 dias (VALIDA):** botão de salvar desabilitado; card só exibe. ✔
5. **Expansão:** acordeão, uma linha por vez. ✔
6. **`HISTCOBR`:** exibir somente o rótulo **HISTÓRICO** (valor truncado com tooltip). ✔
7. **Imagens:** apenas referência visual; não precisam ser reproduzidas. O selo
   "VALIDA" da imagem representa o status. ✔

1. **Literais gravados em `BdProrrogAta`**: confirmar se os valores já usados na aba são exatamente `VALIDA`, `Solicitar Prorrogação`, `Prorrogação solicitada`, `Prorrogação Aceita`, `Prorrogação Rejeitada`, `Aguardando retorno do Fornecedor` (caixa/acentuação). O código deve comparar com o que já está gravado.
2. **Formato de `DATA DA SOLICITAÇÃO`** na aba: valor `Date` do Sheets ou texto `dd/mm/aaaa`? Define o parser.
3. **Existe algum registro já gravado em `BdProrrogAta`?** Se sim, quantos e com quais status — para validar a leitura e o congelamento de DIAS.
4. **Quando `diasVencer > 90` (status `VALIDA`)**, o botão de salvar solicitação deve ficar desabilitado ou pode ser registrado manualmente? (Plano adota: **desabilitado**; o card apenas exibe o status.)
5. **Expansão múltipla ou acordeão?** (Plano adota: **uma linha expandida por vez** para não pesar o DOM.)
6. **Texto longo de `HISTCOBR`**: truncar com `title`/tooltip? (Plano adota: sim.)
7. **Alinhamento visual com as imagens**: nelas o selo "VALIDA" aparece até com 54 dias. A regra travada do proprietário prevalece (≤90 → "Solicitar Prorrogação"). Confirmar se deseja ajustar o visual depois.

---

## 7. Como retomar amanhã

1. Ler este checkpoint, `../../AGENTS.md`, `../../Agents.js`, `../../sigasMemory.md`.
2. Responder as dúvidas da seção 6.
3. Executar **L1** e, a cada lote, validar com `node --check`, `../../verificar-escopo-clasp.ps1`, `--canonico`, `--diag` e smoke.
4. Só promover ao deploy com autorização e gates verdes; manter Git, `@HEAD` e produção sincronizados (18/18 SHA-256).
