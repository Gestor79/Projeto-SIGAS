# Regras de contexto

> Fonte de verdade do projeto: `Agents.js` (AGENTS_SIGAS, dentro do Apps Script).
> Este `AGENTS.md` é só a instrução local para a IA deste repositório — não
> duplica regras do projeto; em caso de conflito, vale o `Agents.js`.

Mapa do repositório após a reorganização de 03/12/2026: `documentacao/LEIA-ME.md`.
A documentação histórica vive em `documentacao/`; os 19 arquivos do contrato do
clasp e os scripts oficiais (`verificar-escopo-clasp.ps1`,
`gerar-espelho-memoria.ps1`) permanecem na raiz.

> **Estado atual (09/12):** produção em **@602** — ajuste manual do botão "Consultar"
> da Consulta Anvisa (CSS `.btn-filter`), sincronizado via `clasp clone` (commit `a8451b1`).
> @601 trouxe o botão "Consulta Anvisa" ao modal Recebimento (commit `abdc12d`),
> validado em navegador real (visível, modal abre, filtro "Registro" padrão) + smoke 8/8.
> Rollback = 601. ⚠️ Todo deploy exige `clasp push --force` antes de
> `clasp version`/`clasp deploy`.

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
