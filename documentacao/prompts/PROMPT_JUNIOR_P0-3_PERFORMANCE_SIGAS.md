# Handoff para o agente júnior — SIGAS P0-3

> **Nota de localização (organização de 03/12/2026):** este arquivo vive em
> `documentacao/prompts/`, junto dos prompts irmãos. Os caminhos citados abaixo
> foram reescritos: arquivos que ficaram na raiz usam o prefixo `../../`,
> documentos em outras pastas usam `../<pasta>/`. Comandos devem ser executados
> a partir da **raiz do projeto** (ex.: `powershell -File verificar-escopo-clasp.ps1`).

## Objetivo

Continuar o programa de melhorias de performance do SIGAS implementando, se a análise confirmar benefício e segurança, somente o lote **P0-3**.

O P0-1 e o P0-2 já estão concluídos. O próximo lote não autoriza alterar o backend inteiro, fazer paginação, carregar bibliotecas tardiamente, alterar fotos ou criar cache de sessão. Esses trabalhos pertencem a outros lotes e não podem ser misturados.

## Estado confirmado antes de iniciar

- Projeto: Web App Google Apps Script V8, HtmlService e Google Sheets.
- Fonte de verdade das regras: `../../Agents.js`.
- Memória canônica: `../../sigasMemory.md`; espelho enviado pelo clasp: `../../sigasMemory.js`.
- HEAD local registrado: `69e09f6`.
- Confirme a distância para `origin/main` com `git rev-list --count origin/main..HEAD`.
- Há alterações documentais não commitadas e artefatos não rastreados no workspace. Preserve-os. Não faça limpeza automática.
- O deployment de produção informado é `@550`, mas ele ainda não promoveu o HEAD atual. Não fazer deploy sem autorização explícita do proprietário.

### P0-1 já fechado

- `_ssSigas()` reutiliza o handle por ID somente durante a execução atual.
- `_esquecerSsSigas()` invalida o cache.
- O isolamento C48 continua usando o ID da planilha temporária.
- Suíte v1.20: **474/474**, 35 casos, 0 falhas.
- `CACHE-01`: **5/5**.
- Diagnóstico v4.19: **0 falhas**.

### P0-2 já fechado

- `../../config.js` possui `_bootstrapApp(token)`.
- `../../menuPrincipal.html` v2.9 usa uma chamada inicial a `_bootstrapApp(token)`.
- A resposta contém sessão, usuário e versão.
- `../../diagnosticos.js` v4.20 possui 93 funções públicas no contrato.
- `../../testeSistema.js` v1.21 cobre `_bootstrapApp` em `CONS-01`.
- Suíte v1.21: **485/485**, 35 casos, 0 falhas, 323,10 s.
- Cobertura: **93/93 (100%)**.
- Diagnóstico v4.20: **0 falhas**; os avisos registrados são de dados ou funções órfãs conhecidas.
- Validação real em `/dev`: no frame `userCodeAppPanel`, `{ menu: true, bootstrap: true }`, com sessão válida.
- Token inválido foi rejeitado sem exibir o menu.

## O que P0-3 significa neste estado

O relatório antigo descrevia P0-3 como “paralelizar `validarToken`, `obterDadosUsuarioFromToken`, `obterParametrosSessao` e `obterConstanteGlobal`”. Essa descrição não pode ser aplicada literalmente: as três chamadas iniciais do boot principal já foram substituídas pelo `_bootstrapApp` no P0-2.

O código atual ainda contém, no bloco do watchdog de `../../menuPrincipal.html`:

- uma chamada inicial separada a `obterParametrosSessao()`;
- uma segunda validação inicial separada a `validarToken(t0)`;
- pings periódicos de `validarToken(token)`, que são parte do watchdog e não devem ser removidos sem preservar a proteção de expiração;
- carregamento do avatar por `obterMinhaFotoDataUrl(token)` em bloco separado.

O P0-3 atual deve ser tratado como:

> reduzir chamadas/validações redundantes no boot e coordenar o watchdog com o resultado do `_bootstrapApp`, sem criar uma janela de acesso com sessão inválida e sem implementar ainda o P0-5.

## Regra de não presunção

Não assuma que uma chamada assíncrona é serial ou paralela apenas pela ordem visual do código. Primeiro meça e descreva:

1. quais chamadas realmente acontecem no carregamento;
2. quais iniciam antes/depois do `DOMContentLoaded`;
3. quais fazem leitura da aba `SESSOES`;
4. quais são necessárias para mostrar o menu;
5. quais pertencem ao watchdog contínuo;
6. quais pertencem ao avatar e devem ficar fora deste lote;
7. se o Network do HtmlService expõe o nome da função ou apenas o endpoint genérico do iframe.

O Network pode ser opaco no Apps Script. Confirme também pelo código carregado e pelos logs, sem declarar ausência de função somente porque o nome não apareceu na requisição.

## Leitura obrigatória antes de qualquer edição

Leia integralmente:

1. `../../AGENTS.md`;
2. `../../Agents.js`;
3. `../../sigasMemory.md`;
4. `../../sigasMemory.js`;
5. `../relatorios/RELATORIO_PERFORMANCE_SIGAS.txt`;
6. `PROMPT_AGENTE_EXECUCAO_V2_SIGAS.md`;
7. `PROMPT_ORIENTACAO_AGENTE_ESTABILIZACAO_SIGAS.md`;
8. este arquivo;
9. `git status --short`, `git diff`, `git diff --check` e os commits recentes.

Se houver conflito entre qualquer fonte, pare e entregue:

```text
CONFLITO DETECTADO
Regra afetada:
Evidência no código/documento:
Consequência técnica:
Opções possíveis:
Confirmação necessária: sim
```

## Fase 0 — diagnóstico, sem editar

Antes de modificar arquivos, produza um relatório contendo:

- estado do Git e commits recentes;
- arquivos modificados e não rastreados;
- confirmação de que P0-1 e P0-2 permanecem intactos;
- chamadas do watchdog e do boot encontradas no código;
- número de chamadas e ordem observada no `/dev`;
- leitura de `SESSOES` por chamada;
- arquivos que seriam alterados;
- contratos C/R afetados;
- risco de segurança e risco funcional;
- medição de baseline;
- plano de rollback;
- testes e validações obrigatórios;
- critério objetivo de conclusão.

Não altere código, não faça commit, não faça `clasp push` e não faça deploy durante esta fase.

## Decisão técnica obrigatória antes da implementação

Depois do diagnóstico, proponha uma única estratégia principal e uma alternativa de rollback. A estratégia deve responder explicitamente:

- `_bootstrapApp` continuará sendo a única fonte da validação inicial?
- `obterParametrosSessao()` será incluído na resposta do bootstrap ou continuará independente?
- como o watchdog receberá os parâmetros sem depender de uma corrida entre os blocos `<script>`?
- a validação inicial `validarToken(t0)` será removida, reaproveitada ou mantida? Por quê?
- como será evitado que o watchdog faça ping antes de o bootstrap decidir que a sessão é válida?
- como logout, expiração, token falso e falha de servidor continuarão funcionando?
- o avatar continuará fora do P0-3?
- haverá mudança na forma da resposta de `_bootstrapApp`? Se houver, quais testes e documentação mudam?

Não implemente a estratégia se ela exigir alterar regras de sessão, guards ou contratos sem apresentar o impacto e obter confirmação do proprietário.

## Escopo permitido

Arquivos potencialmente permitidos, somente se o diagnóstico justificar:

- `../../menuPrincipal.html` — coordenação do boot/watchdog;
- `../../config.js` — somente se for indispensável ajustar a resposta do bootstrap;
- `../../testeSistema.js` — testes da mudança, preferencialmente dentro de caso já existente quando não surgir nova função pública;
- `../../diagnosticos.js` — somente se houver mudança real de contrato;
- `../../Agents.js`;
- `../../sigasMemory.md` e `../../sigasMemory.js`.

Não alterar neste lote:

- `../../mdlicitados.js`;
- `../../mdusuarios.js`, salvo conflito comprovado diretamente causado pelo lote;
- `../../mdFornecedores.js`;
- `../../moduloLicitados.html`;
- colunas, abas, rotas, IDs de UI ou regras de negócio;
- P1-1, P1-2, P1-3, P1-4, P1-5 ou P2;
- P0-4, P0-5 e P0-6.

## Guardas e regras que não podem regredir

Preserve integralmente:

- C02/C03/C04/C46: guards de escrita, manutenção, leitura e diagnóstico;
- C10/C13/C20/C44: token, ciclo, força bruta e autenticação;
- C21: gate de rota e `?t=`;
- C48: isolamento em planilha temporária;
- C49: regra de `STATUS EMPENHO` para `CANCELADO` e `SALDO CANCELADO`;
- fail-closed para token vazio, falso, expirado ou sessão revogada;
- `sigasSessaoExpirada`, logout, redirecionamento para login e remoção dos tokens locais;
- card ADMIN, nome, permissão, versão e loader do menu;
- nenhum token, senha, hash ou credencial em log/documentação.

Não usar `git reset --hard`, `git checkout --`, exclusão recursiva ou restauração integral de arquivo. Para rollback, use somente patch reverso controlado ou `git revert` do commit exclusivo do P0-3.

## Testes mínimos da implementação

Se o lote for implementado, os testes devem cobrir, no mínimo:

- token vazio;
- token inexistente;
- token válido;
- sessão expirada;
- sessão revogada;
- usuário removido do LOGIN;
- falha da chamada do bootstrap;
- logout durante ou logo após o boot;
- atualização/recarregamento do menu;
- usuário ADMIN e usuário não ADMIN;
- watchdog após o bootstrap;
- ping periódico e ping por interação;
- ausência de exposição de dados quando o bootstrap falha.

Se `_bootstrapApp` mudar o payload, acrescente asserções determinísticas no `CONS-01` ou caso equivalente. Não crie uma função pública sem atualizar o contrato e a cobertura.

## Validação obrigatória após editar

Execute, nesta ordem:

1. revisar o diff completo;
2. `git diff --check`;
3. `node --check` em todos os JavaScript afetados;
4. validação dos blocos `<script>` HTML pelo mecanismo já usado no projeto;
5. teste específico do P0-3;
6. `testarSistemaCompleto()` no editor Apps Script;
7. `diagnosticarSistema()` no editor;
8. `../../verificar-escopo-clasp.ps1`;
9. confirmar que o clasp continua com 18 arquivos e sem artefatos;
10. validação real em `/dev`.

Para medir performance, compare pelo menos três carregamentos antes e três depois, registrando:

- tempo até o menu ficar visível;
- tempo até nome/permissão/versão aparecerem;
- chamadas iniciais observadas;
- pings do watchdog separados do boot;
- erros no Console;
- comportamento com token válido e inválido.

Não conclua ganho de performance por uma única execução da suíte. Os tempos da suíte variaram muito no ciclo P0-1 e não provaram ganho do cache.

## Critério de conclusão do P0-3

O P0-3 só pode ser marcado como concluído quando:

- a mudança estiver limitada ao lote;
- a solução tiver sido justificada após medição;
- o bootstrap continuar fail-closed;
- o watchdog continuar protegendo expiração e logout;
- a suíte completa passar sem falhas com total real registrado;
- `diagnosticarSistema()` tiver zero falhas;
- o `/dev` passar nos fluxos normal, inválido, expirado e ADMIN/não ADMIN;
- houver comparação de performance antes/depois;
- `../../sigasMemory.md` e `../../sigasMemory.js` estiverem sincronizados;
- `../../Agents.js` e contratos estiverem atualizados quando necessário;
- não houver deploy sem autorização explícita.

Se não houver ganho mensurável, registre “implementação funcional sem ganho quantitativo comprovado” e não force o status de melhoria de performance.

## Formato obrigatório da entrega

### Diagnóstico inicial

```text
Lote: P0-3
Estado do Git:
P0-1/P0-2 confirmados:
Chamadas atuais do boot:
Chamadas atuais do watchdog:
Leituras de SESSOES:
Baseline /dev:
Arquivos que serão alterados:
Contratos afetados:
Riscos:
Rollback:
Confirmação necessária:
```

### Checkpoint final

```text
CHECKPOINT DE CONTINUIDADE
Lote: P0-3
Status: CONCLUÍDO | PENDENTE | BLOQUEADO
Arquivos alterados:
Testes específicos:
Suíte completa: resultado real
Diagnóstico: resultado real
Validação /dev:
Medição antes/depois:
Memória/espelho:
Deploy:
Riscos restantes:
Rollback:
Próximo lote seguro:
```

Comece exclusivamente pela **Fase 0 — diagnóstico, sem editar**. Aguarde a decisão do proprietário se o diagnóstico revelar alteração de contrato ou mais de uma interpretação segura para o watchdog.

