# SIGAS — Relatório de problemas, melhorias e orientação para agentes de IA

**Data da auditoria:** 05/11/2026  
**Escopo:** leitura completa do código-fonte e da documentação local, sem alteração dos arquivos existentes.  
**Arquivo criado:** este relatório.  
**Fonte de verdade do projeto:** `../../Agents.js`; em caso de conflito, seguir `../../Agents.js` e `../../sigasMemory.md`.

## 1. Como interpretar este relatório

Este documento separa quatro situações:

- **CORRIGIDO:** há evidência no código e/ou na memória do projeto de que o problema foi tratado.
- **PARCIAL:** houve melhoria, mas ainda existe risco ou parte do problema permanece.
- **PENDENTE:** o problema ainda aparece no código atual ou não foi validado.
- **NÃO CONFIRMADO:** a documentação diz que foi corrigido, mas falta uma execução real atual que prove isso.

Um agente não deve marcar um item como corrigido apenas porque existe um comentário dizendo que ele foi corrigido. Deve conferir a implementação, o contrato, o teste de regressão e, quando necessário, o deploy real.

## 2. Estado geral atual

O SIGAS é um Web App Google Apps Script V8 vinculado a uma planilha. O frontend é formado por HTML/CSS/JavaScript e o Google Sheets funciona como banco de dados. O Google Drive armazena fotos.

O projeto está tecnicamente avançado e possui:

- autenticação por e-mail e senha;
- hash de senha com salt para novas senhas;
- sessões com token, expiração e encerramento;
- permissões `ADMIN`, `COLAB` e `CONVIDADO`;
- proteção server-side para leituras, escritas e manutenções;
- logs;
- proteção contra força bruta;
- `LockService` para operações concorrentes;
- diagnósticos de infraestrutura, UI e regras de negócio;
- suíte automatizada e ambiente de testes fatiado;
- contratos para impedir regressões.

A classificação geral é:

> **Segurança e contratos: bons e bem protegidos. Funcionalidade: ampla. Desempenho: principal dívida técnica. Operação/deploy: exige validação real após cada mudança.**

## 3. Correções já encontradas na segunda auditoria

Estas necessidades apareciam como problemas no levantamento anterior, mas foram tratadas ou registradas como tratadas no estado atual:

### 3.1 Encoding dos nomes das abas — CORRIGIDO

O histórico registra que os nomes de `BDLICITAÇÕES` e `BDPROCESSOS DE AQUISIÇÃO` estavam corrompidos por encoding. `../../config.js` foi reescrito em UTF-8 e os nomes atuais estão acentuados corretamente.

**Não refazer essa correção.** Antes de editar textos acentuados, preservar UTF-8 e verificar os nomes reais das abas.

### 3.2 IDs obrigatórios da UI de licitações — CORRIGIDO

O histórico registra que `#statLicVencidos` e `#licItemFornecedor` haviam desaparecido do HTML e foram restaurados. O contrato atual de UI em `../../diagnosticos.js` deve continuar sendo usado para detectar novas remoções.

### 3.3 Gate de sessão C21 no deploy — CORRIGIDO segundo a documentação

`PAGINAS_PROTEGIDAS` inclui `menu`, `usuarios`, `licitados`, `fornecedores` e `testes`. `doGet()` chama `_tokenRotaValido()` antes de entregar páginas internas.

`../../Agents.js` registra a publicação da versão 490 no deployment de produção. Ainda assim, qualquer alteração futura em `doGet()` exige novo deploy e teste no `/dev` e no `/exec`.

### 3.4 Suíte principal de testes — CORRIGIDA/VALIDAÇÃO HISTÓRICA

`../../Agents.js` registra execução real da v1.18 com 422/422 asserções, 31/31 casos e RUN-01 aprovado. O código atual também contém a evolução v1.19 com novos casos de licitações, mas a previsão de resultado da v1.19 não equivale a uma execução comprovada.

**Status operacional:** a v1.18 tem evidência histórica; a versão atual precisa ser executada novamente após mudanças relevantes.

### 3.5 Regra de saldo/cancelamento — CORRIGIDA segundo contratos atuais

O código atual usa `STATUS EMPENHO`, `_pendStatusSaldo()` e a trava de status cancelado. Não substituir essa régua por uma interpretação baseada somente em `STATUS ENTREGA`.

### 3.6 Escopo do clasp — OK

`../../verificar-escopo-clasp.ps1` foi executado e confirmou 18 arquivos destinados ao Apps Script. O `../../.claspignore` exclui backups, dependências Node, credenciais e documentação não suportada.

Não remover o `../../.claspignore` nem adicionar arquivos automaticamente ao push.

## 4. Problemas pendentes e ajustes recomendados

### P0 — Cache do objeto Spreadsheet desativado — PENDENTE

**Evidência:** `../../uteis.js`, `_ssSigas()`, atualmente limpa `_SIGAS_SS_CACHE` no início de toda chamada e executa `SpreadsheetApp.openById()` novamente.

**Impacto:** quase todas as funções reabrem a mesma planilha várias vezes na mesma execução. Isso aumenta a latência e o risco de atingir limites de tempo.

**Ajuste recomendado:**

1. Se `_SIGAS_SS_CACHE.id === SPREADSHEET_ID` e o objeto existir, retornar o objeto cacheado.
2. Abrir a planilha apenas quando o ID mudar ou não houver cache.
3. Manter `_esquecerSsSigas()` para invalidar o cache após `insertSheet()`, mudança de `SPREADSHEET_ID` ou isolamento C48.
4. Não usar cache entre execuções; o cache deve ser somente por execução.
5. Criar teste de regressão que confirme reutilização na mesma execução e troca correta quando o ID muda.

**Cuidado:** não remover o isolamento da suíte temporária. O cache deve ser indexado pelo ID da planilha.

**Critério de aceitação:** diagnóstico/teste confirma que duas chamadas na mesma execução não fazem dois `openById()` desnecessários e que a suíte C48 continua usando a cópia correta.

### P0 — Bootstrap fragmentado das telas — PENDENTE

**Evidência:** os HTMLs fazem chamadas separadas para token, parâmetros da sessão, versão, usuário e avatar. Algumas chamadas são aninhadas ou sequenciais.

**Impacto:** o usuário espera várias viagens ao Apps Script antes de ver a tela.

**Ajuste recomendado:** criar um bootstrap server-side pequeno, por exemplo `obterBootstrapTela(token, modulo)`, que devolva apenas:

- versão;
- usuário público;
- permissão;
- parâmetros de sessão;
- identificador ou thumbnail pequena da foto;
- informações mínimas do módulo.

O bootstrap deve chamar os guards apropriados e nunca devolver hash de senha, token de terceiros ou dados desnecessários.

**Critério de aceitação:** login/menu e cada módulo reduzem as chamadas iniciais sem alterar os contratos de autorização.

### P0 — Validação repetida de sessão — PENDENTE

**Evidência:** `validarTokenSessao()` e `_tokenRotaValido()` leem `SESSOES` inteira. `exigirLeitura()` pode validar sessão e usuário antes de a função de negócio ler sua própria tabela. Os watchdogs fazem pings periódicos.

**Ajuste recomendado:**

- usar cache curto e não sensível no `CacheService` para o resultado de validação, com TTL pequeno;
- invalidar o cache no logout, expiração, encerramento e troca de senha/permissão;
- manter a validação server-side;
- nunca aceitar o cache como autorização definitiva depois de um logout explícito;
- medir se o ganho compensa a complexidade.

**Critério de aceitação:** chamadas normais reduzem leituras de `SESSOES`, enquanto token expirado ou encerrado continua sendo recusado.

### P1 — Leitura de abas inteiras — PENDENTE

**Evidência:** `../../mdlicitados.js` e `../../uteis.js` usam repetidamente `getDataRange().getValues()`. `BDPROCESSOS DE AQUISIÇÃO` possui 59 colunas.

**Impacto:** alto consumo de tempo, memória e tráfego; piora conforme a base cresce.

**Ajuste recomendado:**

- ler somente as colunas necessárias;
- limitar linhas quando houver filtro;
- criar funções de acesso por intervalo;
- centralizar a definição dos intervalos para não quebrar os índices;
- evitar carregar dados completos para descobrir apenas anos ou contadores;
- paginar consultas grandes no servidor.

**Critério de aceitação:** cada função documenta quais colunas precisa e os testes comprovam que o payload mantém o mesmo contrato.

**Cuidado:** os índices de `../../config.js` são contratos centrais. Alterar uma coluna exige ajustar módulo, diagnóstico, teste, memória e deploy no mesmo ciclo.

### P1 — Filtros depois do carregamento completo — PENDENTE

**Evidência:** `filtrarRegistrosLicitados()` chama `listarRegistrosLicitados()` e só depois filtra em memória.

**Impacto:** o filtro não economiza a leitura da planilha e pode transferir grandes payloads ao navegador.

**Ajuste recomendado:** implementar filtros no servidor, retornando somente as linhas necessárias. Para tabelas muito grandes, usar:

- filtro + paginação;
- cursor ou página por índice;
- limite explícito de registros;
- ordenação estável.

**Critério de aceitação:** filtrar por OF, fornecedor, NF, empenho, item, ano e datas mantém o resultado atual e reduz volume lido/devolvido.

### P1 — Recebimentos com escritas individuais — PENDENTE

**Evidência:** `confirmarRecebimento()`/`_confirmarRecebimentoSemLock()` fazem operações por item e várias atualizações individuais em `BDCAD-REC` e `BDPROCESSOS DE AQUISIÇÃO`.

**Impacto:** um recebimento com muitos itens pode consumir centenas de chamadas ao Sheets.

**Ajuste recomendado:**

1. Validar todos os itens primeiro.
2. Montar uma matriz completa em memória.
3. Gravar os lançamentos em lote com `setValues()` ou uma única inserção compatível.
4. Atualizar as linhas de processos em lote.
5. Manter o `LockService` envolvendo a operação.
6. Preservar a regra de saldo cancelado e os logs.

**Critério de aceitação:** o resultado final é idêntico ao atual, com quantidade de chamadas significativamente menor e rollback/erro claramente tratado.

### P1 — Recálculo unitário — PENDENTE

**Evidência:** `recalcularAgregadosCodigoUnico()` executa múltiplos `setValue()` por linha, enquanto o recálculo geral já usa padrão mais próximo de lote.

**Ajuste recomendado:** montar os valores finais e executar uma escrita agrupada, sem perder a trava de status cancelado.

### P1 — Fotos em Data URL — PENDENTE

**Evidência:** `obterFotosDataUrls()` percorre usuários e baixa fotos do Drive, convertendo-as para Base64.

**Impacto:** resposta grande, maior tempo de execução e consumo de memória no navegador.

**Ajuste recomendado:**

- guardar somente o ID do arquivo na planilha;
- gerar thumbnail pequena;
- carregar avatar do usuário logado separadamente;
- carregar fotos da lista sob demanda;
- aplicar cache curto para thumbnails;
- limitar tamanho e MIME no upload;
- manter a rota legada `?page=foto` desativada conforme C18.

**Critério de aceitação:** a lista de usuários abre sem baixar todas as fotos originais.

### P1 — Navegação com recarregamento completo — PENDENTE

**Evidência:** os módulos usam `window.top.location.href` e recriam o iframe a cada mudança de página.

**Impacto:** HTML, CSS, bibliotecas e dados são carregados novamente.

**Ajuste recomendado:** como primeira etapa, manter a arquitetura atual e reduzir bootstrap/chamadas. Só depois avaliar uma SPA parcial. Não remover o gate C21 do `doGet()`.

**Critério de aceitação:** navegação mais rápida sem enfraquecer o controle de acesso.

### P1 — Bibliotecas pesadas carregadas sempre — PENDENTE

**Evidência:** jQuery, Select2, jsPDF e AutoTable são carregados nos módulos mesmo quando a ação correspondente não foi usada.

**Ajuste recomendado:** carregamento sob demanda para PDF e componentes Select2, com fallback e teste em navegador.

**Cuidado:** manter versões fixas e testar compatibilidade com o sandbox do HtmlService.

### P1 — HTMLs monolíticos — PENDENTE

`../../moduloLicitados.html` concentra milhares de linhas, várias telas, tabelas, modais, PDFs e lógica de navegação.

**Ajuste recomendado:** não fazer uma grande reescrita de uma vez. Separar por fases:

1. extrair utilidades frontend sem alterar IDs;
2. centralizar chamadas server-side;
3. medir cada aba;
4. somente depois dividir templates, se o Apps Script continuar suportando o fluxo.

## 5. Segurança e operação

### S5 — Web App com acesso `ANYONE` — PARCIAL

O acesso público é compensado pelo login e pelos guards, mas aumenta a superfície de ataque.

**Melhoria recomendada:** manter o acesso atual apenas se for requisito operacional. Fortalecer:

- rate limiting;
- logs de tentativas;
- monitoramento de erros;
- validação de todos os pontos públicos;
- testes negativos para cada função exposta.

Nunca confiar apenas na ocultação de botões no HTML.

### S6 — Senha padrão `123456` — PENDENTE

`SENHA_PADRAO` e o reset usam `123456`.

**Melhoria recomendada:** gerar senha temporária aleatória, exigir troca no primeiro login e nunca registrar a senha em logs. Se a compatibilidade exigir manter o valor atual, tratar a mudança como projeto separado, com migração e comunicação aos usuários.

### S7 — IDs e configurações fixos — PARCIAL

Há IDs fixos para a planilha container e pasta do Drive. O uso de Script Properties para `SIGAS_SPREADSHEET_ID` é positivo, mas o fallback fixo continua sendo dependência de ambiente.

**Melhoria recomendada:**

- manter IDs fora do frontend;
- preferir Script Properties para ambiente;
- validar IDs e abas no diagnóstico;
- documentar explicitamente quais IDs são de produção e quais são de teste;
- nunca colocar tokens ou credenciais em código.

### S8 — `../../.clasprc.json` — CUIDADO OPERACIONAL

O arquivo local contém uma propriedade `tokens`. Ele deve continuar fora do Git e fora do push.

**Ação recomendada:** confirmar que `../../.gitignore` e `../../.claspignore` continuam bloqueando o arquivo. Se tokens vazarem, revogar e autenticar novamente.

### S9 — CDNs sem SRI — MELHORIA RECOMENDADA

As telas dependem de CDNs externos e não apresentam Subresource Integrity.

**Ajuste recomendado:** adicionar `integrity` e `crossorigin` quando compatível, ou hospedar versões controladas dentro de uma estratégia aprovada para Apps Script.

### S10 — Uso de `innerHTML` — REVISÃO RECOMENDADA

O frontend usa `innerHTML` em vários pontos. Existem testes de XSS, o que é positivo, mas toda nova entrada deve ser tratada como não confiável.

**Ajuste recomendado:** preferir `textContent`, escaping centralizado e criação segura de nós. Manter teste C16 para regressão.

## 6. Dados e integridade

O banco não possui chaves estrangeiras reais. As relações são feitas por IDs, códigos, OFs, processos, empenhos e referências.

**Riscos:**

- códigos duplicados;
- zeros à esquerda perdidos;
- fornecedores com `REFERENCIA` duplicada;
- linhas órfãs entre `BDCAD-REC` e `BDPROCESSOS DE AQUISIÇÃO`;
- divergência entre saldo gravado e soma dos lançamentos;
- alterações manuais de cabeçalhos ou colunas.

**Melhorias recomendadas:**

- manter diagnósticos de órfãos e duplicidades;
- usar normalização exata com `_codKey()`;
- criar validações antes de gravar;
- gerar relatórios de inconsistência sem corrigir automaticamente;
- só executar reparos destrutivos com ADMIN e backup verificável;
- criar testes para cada regra financeira/de quantidade.

## 7. Protocolo obrigatório para futuros agentes

Antes de editar:

1. Ler `../../Agents.js`.
2. Ler `../../sigasMemory.md`.
3. Conferir se o problema já está marcado como corrigido.
4. Identificar arquivos afetados.
5. Identificar contratos C01–C49 e regras R1–R15 afetados.
6. Definir risco, rollback e teste.
7. Verificar o estado do Git.

Durante a alteração:

- preservar UTF-8;
- preservar nomes de abas e índices;
- não remover guards;
- não devolver hashes, tokens ou dados sem autorização;
- não alterar IDs HTML contratados;
- não executar reparos destrutivos sem autorização ADMIN;
- não adicionar Node, `require`, `fs`, `process` ou npm ao código enviado ao Apps Script;
- usar `apply_patch` para edição controlada.

Depois da alteração:

1. Adicionar teste de regressão em `../../testeSistema.js`, quando aplicável.
2. Atualizar `../../diagnosticos.js` se contrato, aba, coluna, rota ou UI mudou.
3. Atualizar `../../sigasMemory.md`.
4. Regenerar `../../sigasMemory.js` pelo script próprio.
5. Rodar verificação sintática.
6. Rodar `../../verificar-escopo-clasp.ps1`.
7. Executar a suíte real no editor.
8. Executar `diagnosticarSistema()`.
9. Validar `/dev`.
10. Criar novo deploy quando a alteração for para produção.
11. Revalidar `/exec`, login, permissões, CRUD, PDFs e sessão.

## 8. Ordem recomendada de execução

### Fase 1 — Baixo risco e alto retorno

1. Corrigir o cache de `_ssSigas()`.
2. Medir tempo de abertura de cada tela.
3. Consolidar bootstrap inicial.
4. Paralelizar chamadas independentes.
5. Adiar avatar e carregamento de fotos.

### Fase 2 — Ganho estrutural

1. Paginação server-side.
2. Filtros no servidor.
3. Leitura de intervalos/colunas específicas.
4. Cache curto de leituras com invalidação nas escritas.
5. Escritas em lote em recebimentos e recálculos.

### Fase 3 — Reestruturação controlada

1. Lazy load por aba.
2. Lazy load de bibliotecas.
3. Thumbnails de fotos.
4. Redução dos HTMLs monolíticos.
5. Avaliação de SPA parcial.

## 9. Critérios de conclusão do plano

O sistema pode ser considerado estabilizado quando:

- a suíte real atual passar sem falhas;
- o diagnóstico não apresentar falhas de infraestrutura, UI ou contratos;
- o cache de planilha estiver comprovadamente funcionando por execução;
- listagens grandes tiverem paginação ou limite;
- filtros não carregarem a tabela completa sem necessidade;
- recebimentos utilizarem gravação em lote;
- fotos não bloquearem a lista de usuários;
- o login e os módulos tiverem métricas de tempo registradas;
- o `/exec` estiver apontando para a versão validada;
- nenhum segredo ou token estiver no escopo do clasp;
- cada correção tiver teste ou diagnóstico de regressão.

## 10. Conclusão

Não se deve reabrir os problemas de encoding, contratos básicos da UI, gate C21 ou correções históricas da suíte sem evidência de regressão. Eles já foram tratados ou possuem evidência histórica de correção.

O próximo trabalho prioritário é desempenho: o cache de `_ssSigas()` continua desativado, as leituras de planilhas continuam amplas, os filtros ainda carregam dados demais, as telas fazem chamadas sequenciais e as fotos são pesadas. Essas melhorias devem ser feitas em pequenos lotes, sempre mantendo os guards de autorização, as regras de saldo, os índices de colunas e os testes de regressão.
