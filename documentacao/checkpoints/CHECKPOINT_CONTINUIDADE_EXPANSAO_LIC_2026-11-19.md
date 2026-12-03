# CHECKPOINT DE CONTINUIDADE — Expansão de Licitações + pré-carregamento (19/11/2026)

> **PONTO DE PARADA.** Tudo implementado, validado, publicado e sincronizado.
> Produção **@581** (código validado). Git HEAD, `@HEAD` e produção alinhados
> (18/18 SHA-256). **Não havia nada pendente ao encerrar.**
>
> Próximo ciclo (ainda NÃO implementado): **pré-carregamento híbrido dos módulos**
> — análise e recomendação na seção 6.

---

## 1. Estado atual

| Item | Valor |
|---|---|
| Produção | **@581** (mesmo deployment `AKfycbwgfTogb7m-…`, URL `/exec` inalterada) |
| Rollback | `versionNumber` **580** (ou 579/578/577/576 por lote) |
| Suíte | **49 casos · 801/801 · 0 falhas** (`../../testeSistema.js` v1.42) |
| Diagnóstico | **24 ok / 4 avisos / 0 falhas** (D1 do robô) |
| Smoke `/exec` | **8/8 + D1** |
| Escopo clasp | **18 arquivos**, `../../verificar-escopo-clasp.ps1` OK |
| Sincronização | Git ↔ `@HEAD`: **0 divergências em 18/18 SHA-256** |
| D1 do robô | corrigido: chave `ok` duplicada e `rotulo` textual (`OK`/`AVISO`/`FALHA`) |

---

## 2. O que foi entregue hoje

| Lote | Conteúdo | Versão |
|---|---|---|
| **L1** | `obterProcessosDaAta(codigo, token)` — processos por `CODLIC`, filtros `STATUS GERAL != CANCELADO` e `TRAMITAÇÃO = TRAMITADO`, 2 faixas de BDPROCESSOS, payload de 6 campos | @576 |
| **L2** | `listarControleProrrogacao(codigo, diasVencer, token)` — lê só `BdProrrogAta`, status por dias, DIAS dinâmico/congelado | @577 |
| **L3/L4** | Expansão da linha em `renderLicitacoes` (acordeão) + `salvarControleProrrogacao` / `excluirControleProrrogacao` (somente `BdProrrogAta`) | @578 |
| **Refino UX** | Cards modernos, pré-carga em lote (`obterDetalhesLicacoes`), HISTÓRICO completo, texto "Nenhum Processo encontrado!" | @579 |
| **UX-2** | Ordenação por pendência, card AÇÕES, filtro "Exibir Vencidos", cards do topo clicáveis | @580 |
| **Correção visual** | Card VALIDADE DA Ata em coluna, campos/botões no padrão do sistema | **@581** |

Commits (ordem): `0169697`, `0bb5b31`, `8685879`, `b50890e`, `63f9a89`, `48b6f09`,
`c92f776`, `b6245ea`, `55aacc9`, `012c078`, `3af9662`, `79242bd`, `7a1291a`,
`32b8732`, `f948b15`, `1501fea`.

---

## 3. Decisões travadas (não reabrir sem pedido)

- **`BdProrrogAta` já existe**; nenhuma aba da planilha foi criada/alterada.
- **Prorrogação existente intocada**: `prorrogarAta()`, novas linhas em
  `BDLICITAÇÕES`, `SITUACAO = VALIDA(P)` e saldos não são alterados nem
  disparados. `LICIT-02` segue 11/11. O card é **paralelo e registral**.
- Filtro de processos: `STATUS GERAL != 'CANCELADO'` **apenas** (não exclui
  `SALDO CANCELADO`) e `TRAMITAÇÃO = 'TRAMITADO'`.
- Status: `>90 dias → VALIDA` (botões desabilitados); `≤90 → Solicitar
  Prorrogação`; gravar → `Prorrogação solicitada`; editar retorno →
  `Prorrogação Aceita` / `Prorrogação Rejeitada` (grafia correta) e DIAS congela.
- `DATA DA SOLICITAÇÃO`: gravada como `Date` formatado `dd/mm/yyyy` (filtrável),
  preservada nas edições. `ID`: automático e oculto.
- Ordenação dos processos: **pendência decrescente**, pendência 0 por último,
  desempate por **Nº do Processo**.
- Card **AÇÕES** na 3ª coluna: QTD × V. Unit. em **2 casas**; botão
  **SOLICITAR** habilitado que só avisa "Funcionalidade prevista para
  implantação futura" (implantação futura de verdade).
- Filtro renomeado para **"Exibir Vencidos"**; cancelados aparecem sempre;
  o filtro do card prevalece sobre o checkbox.
- Cards do topo de **Licitações** todos clicáveis (3m, 6m, Válidos, Vencidos,
  Cancelados, Prorrogados). O padrão foi escrito para ser reaproveitado nas
  outras abas no futuro — mas **por enquanto só Licitações**.

---

## 4. Estado da interface (para conferir ao voltar)

Ao clicar numa linha da tabela de Licitações, a expansão mostra 3 colunas:

1. **PROCESSOS VINCULADOS** — cards com Processo, QTD, OF, Entregue, Pendente
   e `HISTÓRICO` completo (sem corte), ordenados por pendência.
2. **VALIDADE DA ATA** — pílula de status, KPI de dias, linha de solicitação
   e formulário em coluna (Status, Retorno, Salvar/Remover Ação).
3. **AÇÕES** — QTD, Valor calculado e botão SOLICITAR.

A pré-carga `obterDetalhesLicacoes` roda junto com a tabela; o clique usa
`licDetalhesCache` e não chama o servidor.

---

## 5. Contratos e testes

- `../../config.js`: `ABA_BDPRORROGATA`, `COL_PR_*` (0–5), 6 funções novas nos
  contratos de leitura/escrita. Contrato de públicas: **103 → 108**.
- `../../diagnosticos.js`: aba `BdProrrogAta` no `_dgContratoAbas`, grupo
  `licitacoes` com as funções novas, `ui_contratos` com os IDs novos.
- `../../testeSistema.js`: casos novos `LIC-04`, `LIC-05`, `LIC-06`, `LIC-07`;
  `AMB-01` atualizado para 108 funções. Versão **v1.42**.
- Guards R1/R2/R7/R11/R14 preservados; nenhum guard desligado.

---

## 6. PRÓXIMO CICLO (não implementado) — pré-carregamento híbrido dos módulos

O proprietário perguntou se o módulo inteiro pode carregar de uma vez para
acelerar a troca de abas. Resposta dada: **sim, mas de forma híbrida**.

Medições reais (`--probe`, 19/11):

| Aba | Chamada | Tempo | Payload |
|---|---|---|---|
| Licitações | `listarLicitacoes` | ~10,6 s | ~1,4 MB |
| Licitações | `obterOpcoesLicitacoes` | ~4,5 s | 0,25 MB |
| Licitações | `obterAtasLicitacoes` | ~7,4 s | 0,1 MB |
| Recebidos | `listarRegistrosLicitados` | ~9,4 s | ~1,2 MB |
| Recebimento | `listarRecebimentos` | ~6,8 s | ~1,46 MB |
| Itens | `listarItensBR` | ~2,7 s | ~0,3 MB |

**Prós:** troca de aba instantânea; menos chamadas repetidas; sensação de app;
cache genérico reutilizável nas outras telas.

**Contras:** carregamento inicial de 25–35 s; ~4–5 MB de payload e DOM
(Licitações tem 2.527 linhas **sem paginação** → risco de travar o navegador);
dados velhos nas abas não visitadas; limites de chamadas/concorrência do Apps
Script; necessidade de TTL, invalidação em escrita e fallback por aba.

**Plano recomendado (a aprovar ao voltar):**
1. Renderizar a aba ativa primeiro.
2. Pré-carregar as demais em **background sequencial** (`requestIdleCallback`),
   com `window.__moduloCache[aba]`.
3. **Antes** de incluir Licitações no pré-carregamento, paginar/virtualizar a
   tabela dela (o C29 já foi feito só em Recebidos).
4. TTL curto + invalidação em toda escrita; fallback para chamada por aba.
5. Medir com `--probe` antes/depois; só depois estender para Usuários/Fornecedores.

---

## 7. Como retomar

1. Ler este checkpoint, `../../AGENTS.md`, `../../Agents.js`, `../../sigasMemory.md`.
2. Se o proprietário quiser o pré-carregamento, seguir a seção 6 (com medição
   antes de qualquer implementação).
3. Validar sempre com `node smoke-p1-1\robo-smoke.mjs --suite --diag` e depois
   `--exec --diag` na produção; manter Git, `@HEAD` e produção sincronizados
   18/18.
4. Rollback de qualquer lote: `git revert` do commit correspondente (nunca
   `reset --hard`) + `versionNumber` anterior.
