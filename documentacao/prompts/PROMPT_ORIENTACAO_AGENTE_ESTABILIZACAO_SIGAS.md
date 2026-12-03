# TAREFA PARA O AGENTE — ANÁLISE, ESTABILIZAÇÃO E VALIDAÇÃO DO SIGAS

> **Nota de localização (organização de 03/12/2026):** este arquivo vive em
> `documentacao/prompts/`. Os caminhos citados abaixo foram reescritos: os
> arquivos da raiz usam `../../` (ex.: `../../AGENTS.md`, `../../Agents.js`,
> `../../sigasMemory.md`, `../../verificar-escopo-clasp.ps1`); os documentos em
> outras pastas usam `../<pasta>/`. Execute os comandos a partir da **raiz do projeto**.

Você é o agente responsável por recuperar e estabilizar o projeto SIGAS antes de qualquer nova melhoria. O objetivo inicial não é implementar P1-1, P0-2 ou outras otimizações: é analisar o projeto, identificar exatamente o que está no workspace, separar alterações válidas de alterações indevidas e deixar o P0-1 pronto para validação real sem quebrar o sistema.

## REGRA MAIS IMPORTANTE

Comece obrigatoriamente pela análise do projeto.

Não edite código, não crie testes, não atualize a memória, não faça commit, não faça clasp push e não faça deploy antes de concluir a análise inicial e apresentar o diagnóstico ao proprietário.

Sua primeira entrega deve conter:

- arquivos e documentos lidos;
- estado do Git;
- alterações não commitadas;
- arquivos não rastreados;
- estado de cada lote P0/P1/P2;
- contratos e regras afetados;
- problemas confirmados no código;
- riscos;
- proposta de estabilização;
- arquivos que pretende alterar e arquivos que não pretende alterar;
- testes e validações necessários;
- plano de rollback.

Se encontrar conflito, pare e peça decisão. Não resolva conflitos por interpretação própria.

## 1. CONTEXTO OBRIGATÓRIO

Antes da análise, leia integralmente:

1. ../../AGENTS.md;
2. ../../Agents.js — fonte de verdade do projeto;
3. ../../sigasMemory.md — memória canônica;
4. ../../sigasMemory.js — espelho enviado pelo clasp;
5. ../relatorios/RELATORIO_PROBLEMAS_MELHORIAS_SIGAS.md;
6. ../relatorios/RELATORIO_PROBLEMAS_MELHORIAS_SIGAS_V2_EXECUCAO_CONTROLADA.md;
7. ../relatorios/RELATORIO_PERFORMANCE_SIGAS.txt;
8. este arquivo;
9. ../../README.md;
10. o diff e os commits recentes.

A fonte de verdade das regras do projeto é ../../Agents.js. Em caso de conflito, preserve a regra documentada e relate o conflito.

## 2. COMANDOS DA ANÁLISE INICIAL

Execute sem modificar arquivos:

    git status --short
    git diff --stat
    git diff --name-only
    git diff --check
    git log -10 --oneline --decorate

Depois examine:

    rg --files
    rg -n "^function _ssSigas|^function _esquecerSsSigas|^var _SIGAS_SS_CACHE" ../../uteis.js
    rg -n "describe\\(|it\\(|expect\\(" *.js
    rg -n "P0-1|P0-2|P0-3|P1-1|lerRangeAba|lerColunaAba|contarLinhaAba" *.js *.md

Faça também:

    node --check ../../uteis.js
    node --check ../../mdlicitados.js
    node --check ../../testeSistema.js
    powershell -ExecutionPolicy Bypass -File ..\..\verificar-escopo-clasp.ps1

A verificação de escopo não prova que o código está correto. Não faça push.

## 3. ESTADO CONHECIDO A CONFIRMAR

### 3.1 P0-1

A implementação esperada em ../../uteis.js é:

    var id = String(SPREADSHEET_ID || '');
    if (_SIGAS_SS_CACHE.id === id && _SIGAS_SS_CACHE.ss) {
      return _SIGAS_SS_CACHE.ss;
    }
    var ss = SpreadsheetApp.openById(id);
    _SIGAS_SS_CACHE = { id: id, ss: ss };
    return ss;

_esquecerSsSigas() deve continuar fazendo:

    _SIGAS_SS_CACHE = { id: '', ss: null };

Não use CacheService para armazenar o objeto Spreadsheet. O cache deve existir somente durante a execução atual e respeitar a troca de SPREADSHEET_ID no isolamento C48.

### 3.2 Alterações indevidas do P1-1

Já foram encontradas tentativas de alterar ../../mdlicitados.js e ../../uteis.js com:

- lerRangeAba();
- lerColunaAba();
- contarLinhaAba();
- mudanças em _mapLicitacoes();
- mudanças em _mapaFornecedores();
- endRow = 9999;
- índices manuais de colunas.

Essas alterações não pertencem ao lote atual. Depois de confirmar que foram introduzidas neste ciclo e não pertencem ao proprietário, remova-as por hunks controlados, restaurando somente o comportamento anterior dessas funções.

Não use git checkout -- arquivo, git reset, restauração integral ou qualquer operação que possa apagar alterações legítimas.

### 3.3 Teste incompatível com Apps Script

Se ainda existir um bloco semelhante a:

    describe(...);
    it(...);
    expect(...);

remova somente esse bloco. O SIGAS não possui framework Jest/Mocha no Apps Script.

Não substitua por outro framework. Os testes devem usar os helpers, catálogo, _assert e padrões existentes em ../../testeSistema.js.

Além disso, _ssSigas() não recebe ID como parâmetro. Qualquer teste que faça _ssSigas('id') está conceitualmente errado. O teste deve controlar SPREADSHEET_ID com segurança e restaurá-lo em finally, respeitando C48.

### 3.4 Memória

../../sigasMemory.md é a fonte canônica e ../../sigasMemory.js é o espelho.

Até a execução real, o status deve ser:

    P0-1 — implementação presente; validação real pendente.

Depois de qualquer alteração:

- mantenha os dois arquivos sincronizados;
- preserve a estrutura Markdown;
- remova whitespace acidental;
- não insira seção no meio de parágrafo ou tabela;
- gere o espelho pelo mecanismo oficial;
- nunca edite o espelho manualmente.

## 4. REGRAS DE PRESERVAÇÃO

- Não usar git reset --hard.
- Não usar git checkout -- para apagar alterações.
- Não apagar backups.
- Não sobrescrever alterações do proprietário.
- Não modificar ../../moduloLicitados.html neste ciclo, salvo autorização explícita.
- Não alterar ../../config.js, ../../diagnosticos.js, ../../Agents.js ou HTMLs para implementar P0-1.
- Não implementar P0-2, P0-3, P1-1, P1-2, P1-3, P1-4, P1-5 ou P2.
- Não criar endpoints, IDs, colunas, abas, rotas ou contratos.
- Preservar C21, C48, C49, R14, índices COL_*, nomes das abas e rota de foto desativada.
- Não introduzir require, fs, process, npm ou bibliotecas Node no código Apps Script.
- Não registrar senhas, hashes, tokens ou credenciais.
- Não fazer clasp push, versão, publicação ou deploy.

## 5. PLANO AUTORIZADO

### Fase A — Diagnóstico e decisão

1. Apresente o relatório inicial.
2. Liste os hunks pertencentes ao P0-1.
3. Liste os hunks pertencentes ao P1-1 indevido.
4. Liste os hunks de memória e testes.
5. Aguarde confirmação se houver sobreposição com alterações do proprietário.

### Fase B — Limpeza controlada

1. Remova o bloco describe/it/expect, se existir.
2. Remova somente os helpers e chamadas P1-1 introduzidos neste ciclo.
3. Restaure _mapLicitacoes() e _mapaFornecedores() ao comportamento anterior.
4. Preserve somente a implementação isolada de _ssSigas().
5. Não altere o HTML de Licitações nem artefatos não relacionados.

### Fase C — Verificação estrutural

Confirme:

- uma única _SIGAS_SS_CACHE;
- uma única _ssSigas();
- uma única _esquecerSsSigas();
- nenhum describe, it ou expect no Apps Script;
- nenhum helper P1-1 novo sem autorização;
- nenhuma referência P1-1 em ../../mdlicitados.js;
- ../../menuPrincipal.html sem bootstrap experimental;
- sintaxe de todos os JS afetados passando;
- memória e espelho sem corrupção estrutural.

### Fase D — Regressão compatível

Somente se necessário, adicione ao padrão existente de ../../testeSistema.js um caso de regressão do P0-1.

O teste deve comprovar no Apps Script:

1. duas chamadas com o mesmo ID não abrem duas vezes a planilha;
2. trocar SPREADSHEET_ID abre a planilha correspondente;
3. _esquecerSsSigas() força nova abertura;
4. C48 restaura o ID original e isola a cópia temporária.

Não declare o teste aprovado por node --check. Se não puder executar o editor, registre validação real pendente.

### Fase E — Memória

Atualize ../../sigasMemory.md apenas com fatos comprovados. Mantenha o P0-1 como “implementação presente; validação real pendente” até existir resultado real. Regenere ../../sigasMemory.js pelo mecanismo oficial e confira equivalência linha a linha.

## 6. VALIDAÇÃO OBRIGATÓRIA

Depois da estabilização, execute nesta ordem:

1. revisão completa do diff;
2. git diff --check;
3. node --check dos JS afetados;
4. teste específico do P0-1;
5. testarSistemaCompleto() no editor Apps Script;
6. diagnosticarSistema() no editor;
7. ../../verificar-escopo-clasp.ps1;
8. validação em /dev;
9. conferência de ausência de segredos e artefatos indevidos no clasp.

Se qualquer etapa real não puder ser executada, informe “não executada” e não invente números. node --check OK não autoriza declarar o lote concluído.

## 7. CRITÉRIOS DE PARADA

Pare e informe o proprietário se:

- houver conflito de autoria;
- for necessário alterar arquivo fora do P0-1;
- a suíte falhar;
- o diagnóstico apresentar falha;
- C48 não puder ser comprovado;
- surgir erro de encoding;
- houver necessidade de deploy;
- houver dúvida sobre regra de ../../Agents.js.

## 8. CONCLUSÃO

O P0-1 só pode ser concluído quando:

- o diff contém somente o lote autorizado;
- a sintaxe passa;
- não há P1-1 residual;
- a regressão compatível passa;
- testarSistemaCompleto() passa com contagem real;
- diagnosticarSistema() não apresenta falhas;
- C48 continua isolado;
- /dev foi validado;
- memória e espelho estão sincronizados;
- não houve push/deploy sem autorização.

Até lá, o status é PENDENTE.

## 9. FORMATO OBRIGATÓRIO DA RESPOSTA

### ANÁLISE INICIAL

    Arquivos lidos:
    Estado do Git:
    Arquivos modificados:
    Arquivos não rastreados:
    P0-1:
    P0-2/P0-3:
    P1-1:
    Testes incompatíveis:
    Memória:
    Contratos afetados:
    Riscos:
    Arquivos autorizados:
    Arquivos proibidos:
    Plano:
    Confirmação necessária:

### CHECKPOINT FINAL

    Arquivos alterados:
    Alterações removidas:
    P0-1 — implementação:
    P0-1 — teste local:
    Suíte Apps Script — resultado real:
    Diagnóstico — resultado real:
    Validação /dev:
    Escopo clasp:
    Memória/espelho:
    Deploy:
    Riscos restantes:
    Status: CONCLUÍDO | PENDENTE | BLOQUEADO
    Próxima ação segura:

Comece exclusivamente pela ANÁLISE INICIAL. Não edite nem publique antes de apresentar essa análise.

