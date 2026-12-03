# Prompt de execução sênior — próximo ciclo P1-1 do SIGAS

Você é o agente sênior responsável pelo ciclo **P1-1 — leitura por colunas e paginação** do SIGAS.

## Estado confirmado

- P0-1 a P0-6 estão fechados e validados no editor, no `/dev` e na produção `@559`.
- A fumaça pós-deploy foi executada em 12/11/2026 sem divergências observadas.
- Não reabrir nem refatorar os lotes P0.
- A tentativa anterior de P1-1 foi revertida: usava `lerRangeAba`, que não existe no workspace, e índices incorretos. Não restaurar aquele patch.
- Os quatro avisos de `diagnosticarSistema()` são backlog conhecido de dados/conformidade e não fazem parte deste lote.

## Leitura obrigatória antes de agir

Leia integralmente, nesta ordem:

1. `../../AGENTS.md`;
2. `../../Agents.js`;
3. `../../sigasMemory.md`;
4. `../relatorios/RELATORIO_PROBLEMAS_MELHORIAS_SIGAS.md`;
5. `../relatorios/RELATORIO_PROBLEMAS_MELHORIAS_SIGAS_V2_EXECUCAO_CONTROLADA.md`;
6. `../relatorios/RELATORIO_PERFORMANCE_SIGAS.txt`;
7. `../checkpoints/CHECKPOINT_CONTINUIDADE_P0-1_2026-11-06.md`;
8. estado do Git, diff e commits recentes.

Não considere documentação histórica suficiente para provar o estado atual: confirme cada hipótese no código real.

## Objetivo do lote

Reduzir leituras excessivas de planilhas nas listagens de maior custo, preservando exatamente os contratos, filtros, ordenação, agregações, permissões e payloads já existentes.

O lote deve começar por diagnóstico e medição. Não implemente paginação ou leitura por colunas por suposição.

## Escopo inicial permitido

- `../../mdlicitados.js`;
- `../../mdusuarios.js`;
- `../../mdFornecedores.js`;
- HTML do módulo realmente afetado, somente se o contrato exigir;
- `../../testeSistema.js`;
- `../../diagnosticos.js`, se houver novo contrato/guarda;
- `../../Agents.js`, `../../sigasMemory.md` e `../../sigasMemory.js` para documentação do ciclo.

Não alterar `../../config.js` ou estruturas de colunas sem demonstrar necessidade e atualizar todos os consumidores no mesmo ciclo.

## Diagnóstico obrigatório antes da implementação

Produza um relatório curto com:

- funções e telas que usam `getDataRange().getValues()`;
- abas, número de colunas e volume real lido por função;
- campos efetivamente usados por filtro, ordenação, cálculo e renderização;
- chamadas repetidas dentro da mesma operação;
- possibilidade real de leitura por intervalos/colunas sem quebrar índices;
- necessidade de paginação no servidor, no cliente ou nas duas camadas;
- baseline de tempo e quantidade de células lidas;
- arquivos e contratos que seriam afetados;
- risco, rollback e plano de validação.

Pare e reporte `CONFLITO DETECTADO` se `../../Agents.js`, memória, código, testes ou dados divergirem.

## Restrições técnicas

- Não criar `lerRangeAba` sem contrato, teste e implementação comprovada.
- Não inventar índices; usar exclusivamente `COL_*` de `../../config.js`.
- Não mudar nomes de abas, posições de colunas, zeros à esquerda ou semântica de `STATUS EMPENHO`.
- Preservar `exigirLeitura(token)`, guards de escrita e manutenção, C21, C48 e C49.
- Não carregar dados de negócio no bootstrap de autenticação.
- Não retornar senha, hash, token ou dados de outros usuários.
- Não alterar regras de saldo, `CANCELADO` ou `SALDO CANCELADO`.
- Não introduzir `require`, `fs`, `process`, npm ou dependências incompatíveis com Apps Script.
- Não fazer deploy de produção sem autorização explícita.
- Não apagar, sobrescrever ou resetar backups e alterações do proprietário.

## Critério para escolher a solução

Escolha a menor mudança que produza ganho mensurável e preserve compatibilidade. Se leitura por colunas e paginação forem independentes, separe em sublotes. Se a paginação exigir alteração de payload ou fluxo visual, classifique como P1 separado e não a misture automaticamente.

## Validação obrigatória

Para cada sublote:

1. teste estático das colunas e contratos;
2. regressão específica em `../../testeSistema.js`;
3. `testarSistemaCompleto()` no editor;
4. `diagnosticarSistema()` sem falhas;
5. `../../verificar-escopo-clasp.ps1`;
6. `node --check` nos JS e em todos os blocos `<script>` dos HTMLs afetados;
7. comparação de tempo, células lidas e payload antes/depois;
8. validação no `/dev` das telas, filtros, ordenação, totais, PDFs e mensagens de erro afetadas;
9. atualização sincronizada de `../../Agents.js`, `../../sigasMemory.md` e `../../sigasMemory.js`;
10. checkpoint com evidências reais, limitações e rollback.

Se qualquer teste obrigatório falhar, o lote permanece pendente e não deve ser publicado.

## Formato da primeira resposta do agente

```text
DIAGNÓSTICO P1-1
Estado do Git:
Funções candidatas:
Abas e volumes medidos:
Baseline:
Arquivos autorizados:
Contratos afetados:
Riscos:
Rollback:
Testes planejados:
Decisão proposta:
Confirmação necessária para editar: sim
```

Comece somente pelo diagnóstico e pela medição. Não altere código até apresentar esse diagnóstico.
