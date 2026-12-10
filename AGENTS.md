# Regras de contexto

> Fonte de verdade do projeto: `Agents.js` (AGENTS_SIGAS, dentro do Apps Script).
> Este `AGENTS.md` é só a instrução local para a IA deste repositório — não
> duplica regras do projeto; em caso de conflito, vale o `Agents.js`.

Mapa do repositório após a reorganização de 03/12/2026: `documentacao/LEIA-ME.md`.
A documentação histórica vive em `documentacao/`; os 19 arquivos do contrato do
clasp e os scripts oficiais (`verificar-escopo-clasp.ps1`,
`gerar-espelho-memoria.ps1`) permanecem na raiz.

> **Estado atual (10/12):** produção em **@616** — aba **Processos** completa no padrão
> do sistema (commit `c4f5019`): 6 cards clicáveis, filter-bar, tabela 15 colunas,
> workspace e CRUD backend em BDPROCESSOS (escrita só colunas 0..21; STATUS OF e
> 23..58 preservados para as abas OFS/Recebimento). Card de menu fantasma removido.
> Smoke 8/8 PASSOU. Rollback = 603. ⚠️ Todo deploy exige `clasp push --force` antes de
> `clasp version`/`clasp deploy`. Ver `sigasMemory.md` § 10/12.

> **Ajustes finos Processos (10/12, IMPLEMENTADOS LOCALMENTE — sem deploy):** ano padrão
> dinâmico, caixas independentes (tramitação `ARQUIVADO` × STATUSFINAL 58 `ARQUIVADO` ×
> geral `CANCELADO`; cards na base filtrada), filtro EMPENHO, botões à direita, Select2
> no Item/Descrição (`#procWorkspace`) e múltiplos itens 1 linha/item via
> `salvarProcessoAquisicaoLote` (com validação prévia, preserva 22..58; rollback em falha parcial pendente). Decisões do proprietário:
> tramitação só `ARQUIVADO`; sem mudança de schema. Suíte v1.43/51 (PROC-01), diag.
> v4.25/119, NAV-11. **Produção segue @616** — nenhum push/deploy sem autorização.

> **Retomada 10/12:** commit local 7c8c450, sem deploy; produção @616.
> Pendências: Limpar deve restaurar o ano atual; edição deve carregar todos os itens
> do processo; gravação item a item não garante rollback de lote parcial.
> Ver sigasMemory.md e checkpoint mais recente.
>> **Estado anterior (09/12):** produção em **@603** — lupa de Consulta Anvisa ao lado do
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
