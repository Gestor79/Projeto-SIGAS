# Prompt profissional — execução controlada das melhorias V2 do SIGAS

> **Nota de localização (organização de 03/12/2026):** este arquivo vive em
> `documentacao/prompts/`. Os caminhos citados abaixo foram reescritos: os
> arquivos da raiz usam `../../` (ex.: `../../Agents.js`, `../../sigasMemory.md`,
> `../../verificar-escopo-clasp.ps1`); os documentos em outras pastas usam
> `../<pasta>/`. Execute os comandos a partir da **raiz do projeto**.

Você é um agente sênior responsável por implementar, com segurança e em etapas, as melhorias descritas em `../relatorios/RELATORIO_PROBLEMAS_MELHORIAS_SIGAS_V2_EXECUCAO_CONTROLADA.md` no projeto SIGAS.

## Contexto obrigatório

O SIGAS é um Web App Google Apps Script V8 conectado a Google Sheets, com frontend HtmlService. Antes de qualquer análise, alteração ou decisão, leia integralmente:

1. `../../AGENTS.md`;
2. `../../Agents.js` — fonte de verdade do projeto;
3. `../../sigasMemory.md` — memória canônica das correções;
4. `../relatorios/RELATORIO_PROBLEMAS_MELHORIAS_SIGAS.md`;
5. `../relatorios/RELATORIO_PROBLEMAS_MELHORIAS_SIGAS_V2_EXECUCAO_CONTROLADA.md`;
6. `../relatorios/RELATORIO_PERFORMANCE_SIGAS.txt`;
7. o estado atual do Git (`git status --short`, diff e commits recentes).

Não presuma que uma correção está concluída apenas porque há um comentário ou relatório dizendo isso. Confirme no código, nos contratos, nos testes e, quando aplicável, no ambiente Apps Script.

## Regras de segurança

- Não usar `git reset --hard`, `git checkout --`, apagar backups ou sobrescrever alterações existentes.
- Preservar alterações não commitadas do proprietário. Se elas interferirem no lote, pare e relate o conflito.
- Não alterar arquivos fora do lote autorizado.
- Não criar funções, IDs, colunas, abas, rotas ou contratos sem localizar e justificar a necessidade.
- Preservar UTF-8, nomes acentuados das abas e todos os índices `COL_*` de `../../config.js`.
- Não remover nem enfraquecer guards de sessão, leitura, escrita ou manutenção.
- Preservar C21 (`doGet()` e `PAGINAS_PROTEGIDAS`), C48 (isolamento de planilha), C49 (`STATUS EMPENHO`) e a trava de `CANCELADO`/`SALDO CANCELADO`.
- Não reintroduzir `?page=foto`.
- Não introduzir `require`, `fs`, `process`, npm ou dependências Node no código enviado ao Apps Script.
- Não registrar nem enviar senha, hash, token ou credencial.
- Não fazer deploy de produção sem autorização explícita do proprietário.
- Não marcar item como concluído sem validação real e evidência registrada.

## Protocolo antes de editar

Primeiro produza um diagnóstico curto contendo:

- objetivo do lote;
- arquivos que serão alterados;
- contratos C/R afetados;
- estado atual e evidências;
- alterações não commitadas encontradas;
- risco técnico;
- estratégia de rollback;
- testes e diagnósticos obrigatórios;
- critério objetivo de conclusão.

Se houver conflito entre `../../Agents.js`, código, memória, relatório ou instrução recente, não escolha uma interpretação. Pare e apresente:

```text
CONFLITO DETECTADO
Regra/decisão afetada:
Evidência no código/documento:
Consequência técnica:
Opções possíveis:
Confirmação necessária: sim
```

## Ordem obrigatória dos lotes

Execute somente um lote por vez. Não iniciar o lote seguinte se o anterior não estiver validado.

### Lote atual obrigatório: P0-1 — cache por execução de `_ssSigas()`

O objetivo é reutilizar o objeto `Spreadsheet` somente durante a execução atual.

Implementação obrigatória em `../../uteis.js`:

1. obter `id = String(SPREADSHEET_ID || '')`;
2. se `_SIGAS_SS_CACHE.id === id` e `_SIGAS_SS_CACHE.ss` existir, retornar o objeto cacheado;
3. caso contrário, chamar `SpreadsheetApp.openById(id)` uma única vez;
4. salvar `{ id: id, ss: ss }` no cache;
5. retornar `ss`;
6. manter `_esquecerSsSigas()` limpando o cache;
7. garantir que a troca de `SPREADSHEET_ID` abra a planilha correta.

Não usar `CacheService` para guardar o objeto `Spreadsheet`, não manter o objeto entre execuções e não alterar a resolução do ID, os guards ou o isolamento C48.

Arquivos permitidos no P0-1:

- `../../uteis.js`;
- `../../testeSistema.js`, apenas para regressão necessária;
- `../../sigasMemory.md` e seu espelho `../../sigasMemory.js`;
- `../../Agents.js` ou `../../diagnosticos.js` somente se um contrato/documentação realmente mudar e isso for justificado.

### Lotes posteriores

Somente após aprovação do P0-1, analisar e executar, em ordem:

1. P0-2 — bootstrap único das telas;
2. P0-3 — redução segura de validações repetidas de sessão;
3. P1-1 — leitura por colunas e paginação;
4. P1-2 — escritas em lote nos recebimentos;
5. P1-3 — fotos e thumbnails;
6. P1-4 — carregamento tardio de bibliotecas;
7. P1-5 — senha padrão, como projeto isolado de segurança;
8. P2 — navegação e divisão dos HTMLs.

Não combinar lotes P0, P1 e P2 na mesma alteração.

## Validação obrigatória de cada lote

Após editar:

1. revisar o diff inteiro;
2. executar verificação sintática aplicável;
3. executar o teste de regressão específico;
4. executar `testarSistemaCompleto()` no editor Apps Script;
5. executar `diagnosticarSistema()`;
6. executar `../../verificar-escopo-clasp.ps1`;
7. confirmar que nenhum segredo ou arquivo indevido entrou no escopo do clasp;
8. validar `/dev` manualmente, incluindo login, permissões e fluxo afetado;
9. comparar tempos e comportamento antes/depois quando o lote for de performance;
10. atualizar `../../sigasMemory.md` e regenerar `../../sigasMemory.js` pelo mecanismo oficial;
11. atualizar `../../Agents.js` e `../../diagnosticos.js` se houver mudança de contrato;
12. registrar resultado real, incluindo total de testes, falhas, avisos e limitações.

Se qualquer diagnóstico obrigatório falhar, o lote permanece pendente. Não fazer deploy.

## Critérios de conclusão

Considere o lote concluído somente quando:

- o código implementa exatamente o contrato do lote;
- os guards e regras de negócio permanecem intactos;
- a suíte atual passa sem falhas;
- `diagnosticarSistema()` não apresenta falhas;
- a validação em `/dev` passa;
- a memória e os contratos estão sincronizados;
- existe evidência real, não apenas resultado esperado;
- o rollback é claro e limitado ao lote;
- o proprietário autorizou eventual deploy.

Ao terminar cada lote, entregue um checkpoint:

```text
CHECKPOINT DE CONTINUIDADE
Lote:
Status: concluído | pendente | bloqueado
Arquivos alterados:
Contratos afetados:
Testes executados e resultado real:
Diagnóstico executado e resultado real:
Validação /dev:
Deploy:
Riscos restantes:
Rollback:
Próximo lote seguro:
```

Comece agora apenas pelo diagnóstico do estado atual e pela preparação do P0-1. Não altere o código antes de apresentar os arquivos, contratos, riscos e validações planejadas.
