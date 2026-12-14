# Regras de contexto

> Fonte de verdade do projeto: `Agents.js` (AGENTS_SIGAS, dentro do Apps Script).
> Este `AGENTS.md` é só a instrução local para a IA deste repositório — não
> duplica regras do projeto; em caso de conflito, vale o `Agents.js`.

Mapa do repositório após a reorganização de 03/12/2026: `documentacao/LEIA-ME.md`.
A documentação histórica vive em `documentacao/`; os 19 arquivos do contrato do
clasp e os scripts oficiais (`verificar-escopo-clasp.ps1`,
`gerar-espelho-memoria.ps1`) permanecem na raiz.

> **Processos (14/12, deploy manual @639):** workspace reorganizado com cabecalho de dados comuns e campos de item dentro do modal `modalProcItem`; suporta varios itens e editar cada linha carregada. Modal original de Recebimento preservado. PROC-01 v1.46/52 e contrato UI atualizados. Suite no editor, diagnostico, navegador e smoke ainda nao executados. Deployment `AKfycbzoIYWtmSNN1a1Ub7jpOcEJ-jiWXFL-YXHa87DjwhHyrxJKKk6LzCGmIwtTvu87E5G2Iw` aponta para @639 (confirmado por `clasp deployments`); criado manualmente pelo proprietario para testes. Rollback anterior conhecido: @616; @639 ainda precisa de validação funcional.
> **Deploy anterior (10/12):** **@616** — aba **Processos** completa no padrão
> do sistema (commit `c4f5019`): 6 cards clicáveis, filter-bar, tabela 15 colunas,
> workspace e CRUD backend em BDPROCESSOS (escrita só colunas 0..21; STATUS OF e
> 23..58 preservados para as abas OFS/Recebimento). Card de menu fantasma removido.
> Smoke 8/8 PASSOU. Rollback = 603. ⚠️ Todo deploy exige `clasp push --force` antes de
> `clasp version`/`clasp deploy`. Ver `sigasMemory.md` § 10/12.

> **Ajustes finos Processos (10/12, IMPLEMENTADOS LOCALMENTE — sem deploy):** ano padrão
> dinâmico, caixas independentes (tramitação `ARQUIVADO` × STATUSFINAL 58 `ARQUIVADO` ×
> geral `CANCELADO`; cards na base filtrada), filtro EMPENHO, botões à direita, Select2
> no Item/Descrição (`#procWorkspace`) e múltiplos itens 1 linha/item via
> `salvarProcessoAquisicaoLote` (validação prévia, preserva 22..58). Decisões do
> proprietário: tramitação só `ARQUIVADO`; sem mudança de schema.
>
> **Retomada 14/12 (deploy manual @639):** pendências de 10/12 corrigidas:
> Limpar restaura o ano atual; edição carrega todos os itens do mesmo **nProcesso**
> (número embute o ano; chave vazia não agrupa); gravação em lote usa rollback por
> snapshot (`_gravarProcessoLoteComRollback`) em falha parcial, sem tocar STATUS OF
> (22)/23..58 — não chamada de atômica. Suíte **v1.44/52** (PROC-01 + PROC-02;
> 51 no HEAD), diag. v4.25/119, NAV-11. Validação local:
> harness 18/18, PROC-01 27/27, PROC-02 8/8. Depois da refatoração de UI,
> o proprietário fez deploy manual @639 para testar. `clasp deployments` confirmou
> o deployment; suíte no editor, diagnóstico, navegador e smoke ainda pendentes.
> Ver `sigasMemory.md` § 14/12 e checkpoint.
>
> **Ajustes 14/12 (2º lote, LOCAL — sem deploy):** Código Único com OF de 4 dígitos
> com zeros (frontend + servidor); AUTONOMIA (`COL_PA_PRIORIDADE`=13) da CMM
> (col. 26) pelo Código BR (LISTA ITEMS col. 0 → CMM col. 1; sem correspondência
> mantém o enviado); card Finalizados só com `COL_PA_DATAFINENT` (49); card
> Última OF = maior sequência numérica do ano filtrado (`—` sem OF no ano);
> filtros já dinâmicos (conferido). Suíte **v1.45/52** (PROC-01 estendido),
> diag. v4.25/119, **NAV-12**, runner/nav v1.5; harness local 30/30.
> ⚠️ Colisões de `nProcesso` entre CCUSTOs na base real **não verificadas**
> (sem acesso de leitura à planilha neste ambiente) — pendência registrada.
> **No registro do 2º lote, antes do deploy @639, a produção estava em @616.** Ver `sigasMemory.md` § 14/12 (2º lote).

> **Estado anterior (09/12):** produção em **@603** — lupa de Consulta Anvisa ao lado do
> campo Anvisa no Recebimento (commit `862eb17`): 1 resultado gera PDF direto, >1 abre
> lista, 0 avisa; botão antigo do modal permanece. PDF validado em navegador real +
> smoke 8/8. @602 = ajuste manual do botão "Consultar" (CSS `.btn-filter`); @601 =
> botão "Consulta Anvisa" no modal Recebimento. Rollback = 602. ⚠️ Todo deploy exige
> `clasp push --force` antes de `clasp version`/`clasp deploy`.

> **REGRA DE SINCRONIZAÇÃO (04/12/2026) — OBRIGATÓRIA:**
> Toda mudança de estado (item concluído, versão, contagem, deploy, próximo
> passo) deve ser refletida **no mesmo commit** em **todas** as fontes que a
> citam: `Agents.js` (fonte de verdade), `sigasMemory.md` (memória canônica),
> `sigasMemory.js` (espelho — **regenerado** por `gerar-espelho-memoria.ps1`,
> nunca editado à mão), `README.md`, `AGENTS.md` e o checkpoint mais recente.
> Antes de declarar algo como "pendente" ou "não implementado", **confira o
> código real** — um texto histórico desatualizado não é fonte de verdade.
> Divergência entre fontes é defeito de documentação, não interpretação.
> Validação: `node --check` + `git diff --check` + `verificar-escopo-clasp.ps1`.

Quando a conversa, o histórico ou a saída de uma ferramenta ficar grande, use a skill `eco-context-compression`.

Priorize deduplicação e referências recuperáveis. Preserve objetivos, restrições, números, negações, código, parâmetros, URLs, evidências e critérios de conclusão.

Não compacte destrutivamente código-fonte, credenciais, argumentos de ferramentas, contratos, políticas ou texto que precise ser reproduzido literalmente.
