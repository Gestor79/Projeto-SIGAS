# CHECKPOINT DE CONTINUIDADE — P0-1 / Licitações

**Data:** 06/11/2026  
**Objetivo:** preservar o estado atual e impedir retrabalho ou alterações fora do escopo.

## Estado do repositório

- `HEAD` no início deste checkpoint: `ebd1b84` (`docs: adicionar relatorios de problemas e plano controlado`).
- Este checkpoint foi commitado em `8458c04` (`docs: registrar checkpoint de continuidade do P0-1`).
- Existem alterações locais não commitadas nos arquivos:
  - `../../uteis.js`
  - `../../testeSistema.js`
  - `../../moduloLicitados.html`
  - `../../sigasMemory.md`
  - `../../sigasMemory.js`
- Não foram feitos `clasp push`, versionamento Apps Script ou deploy após essas alterações.
- O escopo local do clasp continua com 18 arquivos e a verificação de escopo passa.
- Arquivos não rastreados de ferramentas/documentos permanecem fora deste checkpoint e não devem ser enviados automaticamente.

## O que já foi feito

### P0-1 — cache por execução de `_ssSigas()`

Implementação presente em `../../uteis.js`:

- reutiliza o objeto `Spreadsheet` quando o `SPREADSHEET_ID` é o mesmo;
- abre outra planilha quando o ID muda;
- `_esquecerSsSigas()` invalida o cache;
- não usa `CacheService` para armazenar o objeto `Spreadsheet`.

### Regressão `CACHE-01`

`../../testeSistema.js` está na versão **v1.20** e possui o caso `CACHE-01`, com três asserções para:

- abrir a planilha configurada;
- reutilizar o mesmo handle na mesma execução;
- abrir novamente após `_esquecerSsSigas()`.

O teste é compatível com o padrão Apps Script do projeto; o bloco inválido `describe/it/expect` foi removido.

### Remoção das tentativas indevidas do P1-1

As alterações experimentais em `../../mdlicitados.js` foram revertidas. Não reintroduzir neste ciclo:

- `lerRangeAba()`;
- `lerColunaAba()`;
- `contarLinhaAba()`;
- `endRow = 9999`;
- índices manuais novos em `_mapLicitacoes()` ou `_mapaFornecedores()`.

### Ajustes estruturais do modal

Em `../../moduloLicitados.html`:

- o `.form-actions` duplicado foi removido;
- o `</div>` extra foi removido;
- Consumidor e Cota permanecem dentro do `.form-grid`;
- o seletor de validade foi escopado para `#licListWrap .tbl-wrap > table`, preservando a coluna MARCA da tabela de Itens da Ata;
- `#statLicVencidos` permanece presente;
- `#licItemFornecedor` foi removido do modal “Adicionar Item” por decisão funcional aprovada.

## Decisão funcional aprovada

O fornecedor não deve ser escolhido no modal “Adicionar Item”. O fornecedor do workspace da ATA é aplicado por `confirmarAtaFront` aos itens que ainda não possuem fornecedor.

Não restaurar `#licItemFornecedor` apenas para silenciar o diagnóstico.

## Pendência de contrato

`../../diagnosticos.js` ainda exige `#licItemFornecedor` em `ui_contratos`. Isso é uma divergência de contrato, não motivo para restaurar o campo removido.

Próximo ciclo autorizado:

1. confirmar no código que nenhum fluxo válido depende desse ID;
2. remover `#licItemFornecedor` de `ui_contratos` em `../../diagnosticos.js`;
3. ajustar teste/contagem do contrato, se necessário;
4. atualizar `../../Agents.js`, `../../sigasMemory.md` e `../../sigasMemory.js` no mesmo ciclo;
5. executar `diagnosticarSistema()` e confirmar `ui_contratos` sem falhas;
6. validar visualmente o modal e o salvamento da ATA.

## O que ainda não foi validado

- `testarSistemaCompleto()` v1.20 no editor Apps Script;
- `diagnosticarSistema()` no editor;
- validação em `/dev`;
- validação visual do modal “Adicionar Item”;
- validação visual da coluna MARCA no workspace;
- troca real do `SPREADSHEET_ID` no teste do cache;
- qualquer novo deploy.

## Regras para o próximo agente

- Começar lendo `../../Agents.js`, `../../sigasMemory.md`, este checkpoint e os relatórios V2.
- Analisar o estado antes de editar.
- Não refazer P0-1 nem P1-1.
- Não implementar P0-2, P0-3 ou qualquer P1 sem autorização separada.
- Não restaurar `#licItemFornecedor`; atualizar o contrato em ciclo próprio.
- Não tocar em `../../config.js`, regras de saldo, guards, C21, C48, C49, índices `COL_*` ou rota de foto.
- Não fazer commit de código, `clasp push` ou deploy sem as validações reais obrigatórias.
- Preservar alterações do proprietário e não usar `git reset --hard` ou `git checkout --`.

## Critério de conclusão do ciclo atual

O P0-1 permanece **PENDENTE**, apesar de a implementação local estar presente, até que a suíte v1.20, o diagnóstico e `/dev` sejam executados com resultados reais registrados.

O status só pode mudar para concluído após validação real, sem falhas, e atualização coerente da memória e dos contratos.

## Adendo 09/11/2026 — ordem de execução corrigida

O P0-1 continua **PENDENTE** e o código atual **ainda não subiu** (`clasp push`
nem colagem manual). Portanto `/dev` também não reflete as alterações: a
validação de interface só é possível depois do push.

Antes do push, foi feita apenas a higiene local em `../../testeSistema.js`:

- `_executarComPlanilhaTemporaria()` chama `_esquecerSsSigas()` no `finally`;
- `CACHE-01` prova a invalidação pelo cache vazio (id `''` + handle nulo) e o
  repovoamento na reabertura, sem depender da identidade do objeto devolvido por
  `openById`. O caso passou de **3 para 5 asserções**: abrir, reutilizar o
  handle, cache limpo, reabrir e repovoar com o ID corrente.

Ordem aprovada para o restante do ciclo:

1. `node --check` e validações locais (feitas);
2. `clasp push`/colagem no Apps Script (autorização do proprietário);
3. `testarSistemaCompleto()` e `diagnosticarSistema()` no editor — registrar o
   total real de casos e asserções, substituindo as previsões;
4. validação visual em `/dev`;
5. somente então remover `#licItemFornecedor` de `ui_contratos`, subir
   `../../diagnosticos.js` (v4.19), `../../Agents.js` e memória para **68/68 IDs
   presentes**;
6. repetir testes, esperando **0 falhas** (a confirmar, não presumir);
7. iniciar P0-2 apenas depois disso.

Nenhum item acima dispensa a validação real; previsão de casos/asserções não é
evidência.

### Execução de 09/11/2026 07:06 — não valida o P0-1

O editor executou **catálogo v1.19**: 34 casos, **469 asserções**, 0 falhas,
328,45s. O banner `v1.19`, o JSON `"suite": "SIGAS v1.19"` e a **ausência do
caso `CACHE-01`** provam que o snapshot em execução é anterior ao push. Logo,
esses 469/469 são o **baseline real pré-P0-1**, não a validação da v1.20.

- Diagnóstico às 07:13: **20 ok / 4 avisos / 1 falha** — a falha é
  `ui_contratos` (`#licItemFornecedor`), como esperado antes do ajuste de
  contrato.
- O log registrou `lerRangeAba: erro O número de colunas no intervalo precisa
  ser pelo menos 1`; **`lerRangeAba` não existe no working tree**. O snapshot
  remoto ainda contém o experimento P1-1 que foi revertido — confirmar que o
  erro desaparece após o push.
- Expectativa derivada para a v1.20 após o push: **35 casos / 474 asserções**
  (469 + 5 do CACHE-01). Continua sendo expectativa até a execução real.

### Validação real da v1.20 — 09/11/2026 07:30

- **Suíte: 474 asserções, 35 casos, 0 falhas, 339,58s.** `CACHE-01` 5/5 em
  10,5s. `lerRangeAba` não apareceu mais — o push substituiu o snapshot com o
  P1-1 revertido. Expectativa (474/35) **confirmada**.
- **Diagnóstico (07:29): 19 ok / 5 avisos / 1 falha.** A falha continua sendo
  `ui_contratos` (`#licItemFornecedor`), que só sai no passo 6. O 5º aviso é
  `sess_saude` (1 sessão ATIVA vencida aguardando auto-cura) — dado
  transitório, não regressão de código.
- **Performance:** o tempo total ficou ~11s acima do baseline sem cache; o
  acréscimo corresponde ao próprio `CACHE-01` (10,5s). **Não há evidência de
  ganho de tempo da suíte com o P0-1** — o contrato funcional está validado, o
  ganho de performance não.
- **P0-1:** validação técnica concluída. Falta apenas a conferência visual em
  `/dev` (modal “Adicionar Item” e coluna MARCA) antes de mexer no contrato.

### Fechamento real do P0-1 — 09/11/2026 08:06 / 08:11

- **Diagnóstico (08:06, banner v4.19): 21 ok / 4 avisos / 0 falhas**, 25 testes.
  `ui_contratos` → "UI íntegra: 6 HTML(s) com todos os IDs contratados
  presentes". `sess_saude` voltou a ✅ ("SESSOES saudável: 43 linhas, trigger da
  faxina instalado") — era dado transitório.
- **Suíte repetida (08:08-08:11): 474 asserções, 35 casos, 0 falhas, 197,23s**;
  `CACHE-01` 5/5 em 10,6s. 34 dos 35 casos verdes, nenhum teardown residual no
  log.
- **Performance — leitura corrigida:** três medições (328,45s sem cache;
  339,58s e 197,23s com cache). A diferença entre duas execuções com o MESMO
  código (142s) é maior que o custo do `CACHE-01`, então **a suíte não serve
  para medir o efeito do cache**. Fica registrado: sem evidência de ganho; sem
  evidência de regressão.
- **Restam apenas avisos de DADOS:** `infra_abas` (headers), `forn_integ` (3
  referências duplicadas), `proc_regras` (CANCELADO × empenho) e `fn_orfas`
  (`obterEmailSessao`, `testesFinalizar`). Nenhum é falha de código.
- **P0-1: CONCLUÍDO.** Próximo item: **P0-2** (`_bootstrapApp()` em `../../config.js`
  + 1 chamada em `../../menuPrincipal.html`), ainda não iniciado.

## P0-2 — bootstrap único (implementado em 09/11/2026, em validação)

- **Commit exclusivo do P0-1:** `5d65260` (8 arquivos: `../../diagnosticos.js` v4.19,
  `../../testeSistema.js` v1.20, `../../moduloLicitados.html`, `../../uteis.js`, `../../Agents.js`,
  memória v13, espelho e este checkpoint). Nada do P0-2 entrou nele.
- **`../../config.js`:** `_bootstrapApp(token)` devolve, numa única resposta,
  `{ valida, sucesso, versao, usuario:{nome,email,permissao,foto} }`.
  Usa `validarTokenSessao` (1 leitura de SESSOES) + `_buscarUsuarioPorEmail`
  (C44, sem recursão). Sem token/expirado → `valida:false`; sessão válida sem
  usuário no LOGIN → `valida:true, sucesso:false` (mesmo efeito de antes).
- **`../../menuPrincipal.html` v2.9:** o `DOMContentLoaded` troca
  `obterConstanteGlobal` + `validarToken` + `obterDadosUsuarioFromToken` por uma
  única `._bootstrapApp(token)`. Preservados: `sigasSessaoExpirada`,
  `redirecionarComAviso('login','expired=1')`, remoção do token, card ADMIN,
  loader e a versão sem tags HTML.
- **`../../diagnosticos.js` v4.20:** `_bootstrapApp` no grupo `core/auth` do contrato —
  **93 funções públicas**.
- **`../../testeSistema.js` v1.21:** 11 asserções novas no caso CONS-01 (fail-closed
  com token vazio/inexistente + caminho feliz com token real, permissão e
  versão idêntica a `obterConstanteGlobal()`); `cobre` inclui `_bootstrapApp`.
  Catálogo continua em 35 casos; **previsão 485 asserções** (474 + 11).
- **Push:** `clasp push --force` em 09/11/2026 08:36 e 09:05 — 18 arquivos, **sem
  deploy** (produção segue em `@550`).
- **Confirmado no editor (09:07-09:13):** `testarSistemaCompleto()` **485/485,
  35 casos, 0 falhas, 323,10s**, cobertura **93/93 (100%)**. `AMB-01` 18/18 (o
  hardcoded 92→93 foi corrigido no commit `dedeaf5`). `CONS-01` 38/38 — o
  `_bootstrapApp` funciona: fail-closed com token vazio/inexistente, caminho
  feliz com token real (usuário da própria sessão, permissão, versão idêntica a
  `obterConstanteGlobal()`).
- **Confirmado no editor (09:00):** `diagnosticarSistema()` banner **v4.20**,
  **20 ok / 5 avisos / 0 falhas** (25 testes). `infra_funcoes` → 93 funções.
  `ui_contratos` → UI íntegra (6 HTMLs). Os 5 avisos são de DADOS
  (`infra_abas`, `forn_integ`, `proc_regras`, `sess_saude`, `fn_orfas`).

## P0-2 — FECHADO (09/11/2026)

- **`../../config.js`:** `_bootstrapApp(token)` devolve `{ valida, sucesso, versao, usuario:{nome,email,permissao,foto} }` numa única resposta. Usa `validarTokenSessao` + `_buscarUsuarioPorEmail` (C44, sem recursão).
- **`../../menuPrincipal.html` v2.9:** uma única `._bootstrapApp(token)` substitui as 3 chamadas iniciais. Preservados: `sigasSessaoExpirada`, `redirecionarComAviso('login','expired=1')`, remoção do token, card ADMIN, loader, versão sem tags HTML.
- **`../../diagnosticos.js` v4.20:** `_bootstrapApp` no grupo `core/auth` — contrato de **93 funções públicas**.
- **`../../testeSistema.js` v1.21:** 11 asserções novas no `CONS-01`; cobertura segue 100%.
- **Confirmado no navegador `/dev` (09/11/2026, após push 09:19):** execução do snippet no console do menu retornou `{frame: '(sem nome)', url: 'https://n-6trzge5yxen2nqt4kucghkqgjeqvmt5y37wyqbi-…ntent.com/userCodeAppPanel?createOAuthDialog=true', menu: true, bootstrap: true}`. Isso confirma: frame correto, menu carregado (`menu: true`), `../../menuPrincipal.html` servido com `_bootstrapApp` presente (`bootstrap: true`), sessão válida (menu não redirecionou para login). Token inválido anteriormente já foi rejeitado pelo fail-closed do `_bootstrapApp`.
- **Git:** P0-1 no commit `5d65260`; P0-2 nos commits `dedeaf5` (fix 92→93) e `6698d68` (bootstrap).
- **Pendente:** deploy de produção para promover o HEAD atual para `@550` (o usuário informa que o deployment real já é `@550`; promover quando autorizado).
- **Observação (fora do escopo do P0-2):** o watchdog ainda faz uma segunda validação de sessão no load (`validarToken(t0)`, linha ~947) e o avatar consulta a foto 1s depois. Candidato natural a P0-3/P0-5.

### Passo 6 aplicado — contrato `ui_contratos` (09/11/2026)

- `../../diagnosticos.js` **v4.19**: removido `'licItemFornecedor'` de
  `_dgContratoUi()` (moduloLicitados). Contrato em **68/68 IDs**; 25 testes
  inalterados.
- `../../Agents.js`: linha `DIAGNOSTICOS.GS` para v4.19 e nota da decisão funcional
  (fornecedor do item vem do workspace por `confirmarAtaFront`).
- `../../sigasMemory.md` v13 e espelho regenerado.
- **Confirmado no editor (08:06):** banner **v4.19**, **21 ok / 4 avisos /
  0 falhas**. Os 4 avisos restantes são de DADOS (`infra_abas`, `forn_integ`,
  `proc_regras`, `fn_orfas`), não falhas.
- **`clasp push --force` executado em 09/11/2026 08:02 — 18 arquivos, sem
  deploy.** Produção permanece em `@550`.
- **`clasp push` executado em 09/11/2026 07:17 e 07:18 — 18 arquivos, sem deploy.**
  O Web App de produção segue no deployment `@550` até promoção explícita.
  A execução de 07:30 validou a v1.20 (474/474).

## Atualização final — 09/11/2026

- **P0-2 fechado e validado:** `_bootstrapApp(token)` em `../../config.js`, uma chamada
  no `../../menuPrincipal.html` v2.9, contrato v4.20 com 93 funções e CONS-01 cobrindo
  fail-closed/caminho feliz.
- **Suíte v1.21:** 485/485, 35 casos, 0 falhas, 323,10s; cobertura 93/93.
- **Diagnóstico v4.20:** 20 ok / 5 avisos / 0 falhas. Os avisos são de dados ou
  funções órfãs conhecidas, não falhas do lote P0-2.
- **Validação `/dev`:** no frame `userCodeAppPanel`, o menu retornou
  `menu: true` e `bootstrap: true`; o teste com token inválido foi rejeitado.
- **Estado Git:** HEAD `69e09f6`; o último commit normalizou o cabeçalho de
  `../../config.js` e sincronizou o espelho v15. O HEAD ainda não foi publicado em
  produção; o deployment existente é `@550`.
- **Próximo lote:** P0-3, mas a proposta antiga de paralelizar as três chamadas
  iniciais precisa ser reavaliada porque o P0-2 já as fundiu. O foco restante é
  a validação duplicada do watchdog e os parâmetros de sessão. P0-4/P0-5/P0-6
  continuam pendentes.

## Checkpoint de pausa — P0-3 — 09/11/2026

- **P0-1:** fechado e validado anteriormente: `CACHE-01` 5/5; suíte v1.20
  `474/474`; diagnóstico v4.19 sem falhas.
- **P0-2:** fechado e validado anteriormente: `_bootstrapApp(token)` no menu;
  suíte v1.21 `485/485`, 35 casos, 0 falhas; diagnóstico v4.20 sem falhas;
  navegador confirmou `menu: true` e `bootstrap: true` no frame interno.
- **P0-3 — código:** corrigido em `../../menuPrincipal.html`. O watchdog inicia com
  `{timeoutMin: 20, avisoSeg: 20}`; `obterParametrosSessao()` valida
  `timeoutMin > 0`, `avisoSeg >= 0` e `avisoSeg < timeoutMin * 60`; há
  `withFailureHandler` e `catch`, ambos com fallback 20/20. A validação inicial
  `validarToken(t0)` foi removida porque `_bootstrapApp(token)` valida a sessão.
- **P0-3 — validação ainda pendente:** o proprietário tentou consultar
  `window.__sigasWd.params`. No frame externo (`script.google.com/macros/...`),
  o resultado foi `menu:false` e `watchdog:false`. No frame interno, a URL foi
  confirmada como `script.googleusercontent.com/userCodeAppPanel`, mas a
  consulta direta ainda retornou `TypeError` (`window.__sigasWd` indefinido),
  enquanto aparecia um log `ping(interação) valida=true` de outro contexto/VM.
  A próxima retomada deve recarregar com DevTools aberto, selecionar o frame
  interno, aguardar `[SIGAS WD v2.6] watchdog v2.6 iniciado` e executar o
  diagnóstico seguro documentado na memória v20.
- **Validações locais:** `node --check` dos arquivos verificados e `git diff
  --check` passaram. Os números `485/485` e `diagnosticarSistema() = 0 falhas`
  foram informados pelo agente, mas a evidência final do parâmetro no navegador
  ainda não foi obtida.
- **Estado de publicação:** HEAD `69e09f6`; alterações atuais permanecem no
  working tree; não houve commit, `clasp push` ou deploy deste lote. Produção
  continua no deployment `@550`, sem promoção do HEAD atual.
- **Fora do escopo:** P0-4 (lazy load), P0-5 (cache curto de sessão) e P0-6
  (avatar não bloqueante) continuam pendentes. A validação visual da coluna
  MARCA também continua pendente no deploy.

## Push do P0-3 — 10/11/2026 07:13

> Este bloco **supera** a "Estado de publicação" acima: o lote P0-3 foi
> commitado e enviado em 10/11/2026.

- **Causa raiz da validação que nunca fechou:** o código do P0-3 **nunca tinha
  sido enviado**. O último `clasp push` era o do P0-2, então o `/dev` rodava o
  snapshot antigo (`timeoutMin: 15` inicial + `validarToken(t0)` presente).
  Todo probe anterior mediu código antigo.
- **Diagnóstico local (Fase 0, sem editar):** `../../verificar-escopo-clasp.ps1` → 18
  arquivos; `git diff --check` limpo; os 2 blocos `<script>` do
  `../../menuPrincipal.html` parseiam; nenhum resíduo de `var t0 = tok()` /
  `validarToken(t0)`; `../../gerar-espelho-memoria.ps1` regenerou o espelho idêntico
  (1434 linhas); `obterParametrosSessao()` (`../../uteis.js:183`) retorna
  `{timeoutMin:20, avisoSeg:20, validadeHoras:24}` (`../../config.js:262-264`),
  idêntico ao fallback do cliente — nenhum ramo altera a temporização.
- **Sobre o `TypeError: window.__sigasWd indefinido`:** o console agrega os logs
  dos frames filhos, mas a expressão roda no contexto selecionado. Em `top`
  (`script.google.com/macros/...`) ou na página de login (sem watchdog)
  `__sigasWd` não existe. O probe deve se identificar antes de medir.
- **Executado:** `git commit 369c8ce` (5 arquivos: `../../menuPrincipal.html`,
  `../../Agents.js` v5.40, `../../sigasMemory.md`/`.js` v22, este checkpoint) e
  **`clasp push --force` às 07:13 — 18 arquivos, sem deploy.** Produção segue
  em `@550`.
- **Próximo passo (obrigatório para fechar P0-3):** no `/dev`, recarregar com
  DevTools aberto, selecionar o frame `userCodeAppPanel` e executar o probe:
  esperado `pagina: 'MENU'`, `codigoNovoP03: true`, `semValidacaoT0: true`,
  `temBootstrapP02: true`, `wdDefinido: true`, `params` 20/20 com log
  `params servidor: {"timeoutMin":20,"avisoSeg":20,"validadeHoras":24}`. Depois:
  token inválido → fail-closed; e, opcionalmente, o consumidor ao vivo do
  intervalo. **Sem essa evidência o P0-3 continua PENDENTE.**
- **Fora do escopo, registrado:** `../../moduloLicitados.html:3616`,
  `../../moduloUsuarios.html:1943` e `../../moduloFornecedores.html:807` ainda nascem com
  `timeoutMin: 15` — mesma classe do problema, lote próprio.
- **Limpeza OBRIGATÓRIA no fechamento do P0-3 (junto com a evidência do probe):**
  ~~a linha da tabela **P0-3** em `../../sigasMemory.md:251` (e o espelho
  `../../sigasMemory.js:265`, gerado do .md) ainda diz *"não commitado, enviado ou
  deployado"*~~ → **FEITO em 10/11/2026:** linha da tabela, item **3** do
  "PLANO DE AÇÃO" e cabeçalho (v23/HEAD) atualizados no commit de fechamento.
  As entradas datadas de histórico (`../../Agents.js:963,969` e "Registro do estado
  atual — 09/11/2026") **não foram reescritas** — são verdadeiras para a data
  em que foram escritas.

## P0-3 — CONCLUÍDO (10/11/2026)

> Este bloco **supera** o "Próximo passo" acima: o P0-3 foi validado e fechado.

- **4 caminhos validados no `/dev` (deployment Head):**

  | Caminho | Evidência real |
  |---|---|
  | Código servido = P0-3 | `pred_cruto: true` · `t0_antigo: false` · `validacaoInicial: false` · `fallback_NOVO_2020: true` · `fallback_ANTIGO_1520: false` · `trechoWatchdog` literal com `p.avisoSeg < p.timeoutMin * 60` e `defaults 20/20` |
  | Sucesso | `[SIGAS WD v2.6] params servidor: {"avisoSeg":20,"validadeHoras":24,"timeoutMin":20}`; `WD.params` = `20/20/24` |
  | Token inválido | token inválido em `localStorage` → reload → `ℹ️ [SIGAS] Nenhum token encontrado. Aguardando login manual.`, sem menu, sem card ADMIN |
  | Resposta inválida | predicado: `timeout_zero`, `aviso_negativo`, `janela_maior`, `tipos_incorretos`, `nulo`, `indefinido` → **todos** `{20,20}`; `servidor_real` passa |
  | Falha assíncrona | não forçável em runtime sem alterar código — coberto por `withFailureHandler` + `catch` com fallback idêntico no fonte (limitação registrada, não presumida) |

- **Causa de todos os probes anteriores falharem (guardar):** a página do app
  está em **`UserHtmlFrame(UserCodeAppPanel)`**, não em `top` nem no frame de
  2 KB. `top` é o **shell de sandbox do Google** (`goog.script.init` +
  `sandboxFrame`, lista `functionNames` com `\x22`) — por isso devolvia
  `_bootstrapApp: true` sem `#cardsGrid`; e `userCodeAppPanel?createOAuthDialog=true`
  (2 KB, filho `/blank`) é o **harnês do OAuth**. Depois de reload o seletor
  lista os dois com nome parecido: **reconfirmar sempre com `wd: true` +
  `pagina: "MENU"`**. `location.reload()` dentro do frame do app dá tela
  branca (sem `?page=menu`) — recarregar a **aba inteira** (F5).
- **Deploy:** o proprietário implantou a **Versão 553** no `Teste4` (10/11) →
  **produção `/exec` promovida para o código atual** (P0-1 + P0-2 + P0-3).
  O `@550` anterior era a Versão 550 de 09/11 **08:06**, criada entre o push do
  P0-1 (08:02) e o do P0-2 (08:36) — por isso não tinha `_bootstrapApp`.
- **Contratos:** nenhuma função pública nova → suíte v1.21 (485/485) e
  `diagnosticarSistema()` v4.20 seguem válidos sem nova execução.
- **Limpeza aplicada:** linha da tabela **P0-3** em `../../sigasMemory.md` (o "não
  commitado, enviado ou deployado"), item **3** do PLANO DE AÇÃO, cabeçalho
  (memória **v23**) e `../../Agents.js` **v5.41**. Entradas datadas de histórico
  preservadas como estão.
- **Escopo:** `../../menuPrincipal.html` + documentação. `node --check`,
  `git diff --check` e escopo clasp **18/18** OK. Espelho regenerado pelo
  script (nunca editado à mão).
- **Próximo lote seguro:** **P0-4** (lazy load de jQuery/Select2/jsPDF/
  FontAwesome). P0-5 e P0-6 pendentes; validação visual da coluna MARCA no
  deploy pendente.

## P0-4 — FECHADO (11/11/2026)

> Commits **`bebb441`** (código), `2463e79` + `dc3d323` + `3e9e453` +
> `7e6bc77` + este (documentação). **Enviado ao Apps Script** (`clasp push
> --force`, 18 arquivos, 11/11/2026 11:28:57 e 11:31:23) e **validado em
> runtime na implantação de teste `@556 - P0-4 validacao`**
> (`AKfycby-hQn7Ev4c3wlOIyui-OmKeU7bhOWH3hgL7sRNXOjutaWJNTlt5XxqcuCcmxTVpRXAUA`).
> **Produção intocada em `@553 - Teste4.1`** — a promoção do HEAD é passo
> separado, com autorização do proprietário.

- **Mudanças:** helper inline `window.sigasLazy` nos 3 módulos (carregamento
  memoizado + predicado de prontidão: só resolve com `jQuery.fn.select2` e
  `jsPDF.API.autoTable` prontos; sai do cache em erro para permitir retry);
  jsPDF/autoTable **só no clique** dos 7 botões de PDF; jQuery/Select2 em
  background no Licitados (boot os usa) e **só na aba Logs** no Usuários;
  **removidos** do Fornecedores (nunca usados — 0 ocorrências de `$`/`jQuery`);
  FontAwesome não bloqueante (`media="print" onload`) nos 5 HTMLs.
- **Resiliência nova:** fallbacks para `<select>` nativo em `fillSelect2`,
  `_licSelect2`, `_licSelect2Obj` e `popularSelectsLogs`, e helpers
  `_selVal`/`_selLimpar` (leitura/gravação sem jQuery). Antes, uma falha de CDN
  quebrava o boot do Licitados e derrubava a página do Usuários
  (`throw "jQuery não carregou"`); agora a tela continua funcional.
- **Validação local (10/11):** 18 blocos `<script>` inline → `node --check` 0
  falhas; teste do `sigasLazy` extraído com DOM/CDN simulados → 22 asserts 0
  falhas (ordem jspdf→autotable, resolução só com globals, memoização); teste
  dos fallbacks sem jQuery → 7 asserts 0 falhas; `git diff --check` limpo;
  escopo clasp 18/18.
- **Evidência real no navegador (11/11/2026, implantação `@556`) — TODA VERDE:**

  | # | Tela | Verificação | Resultado |
  |---|------|-------------|-----------|
  | 1 | Licitados (Recebidos) | 4 filtros em select2 | `fFornecedor` 264 · `fItem` 1024 · `fConsumidor` 4 · `fClassSecundaria` 9 opções, todos com `data-select2-id` + `.select2-container` (`containersSelect2: 4`) |
  | 2 | Licitados | jsPDF ausente no boot | `jspdf:false`, `autotable:false`; requests = jquery + select2 (JS+CSS) + FA — **nenhum jspdf** |
  | 3 | Licitados | PDF no clique | `jspdf:true`, `autotable:true`; `jspdf.umd.min.js` **1×**, `jspdf.plugin.autotable.min.js` **1×**, `duplicados: []`; arquivo gerado |
  | 4 | Licitados | tabela | `tblBody` com **621 linhas** |
  | 5 | Usuários | boot sem jQuery | jQuery **sob demanda**; a guarda `throw "jQuery não carregou"` virou `console.info` (não derruba a página) |
  | 6 | Usuários (Logs) | select2 | `logUsuario` 14 opções · `logAcao` 28 opções — ambos `SELECT2` (`containersSelect2: 2`) |
  | 7 | Usuários | PDFs | PDF dos logs e PDF de Diagnóstico → `jspdf:true`, `autotable:true`, 1 request cada |
  | 8 | Fornecedores | zero requests de jQuery/Select2 | `jQuery:"undefined"`, `select2:false`; requests = **só** `all.min.css` + 2 woff2 (+ jsPDF no clique) |
  | 9 | Fornecedores | PDF no clique | `jspdf:true`, `autotable:true`, 1 request cada |
  | 10 | Login / Menu | FontAwesome não bloqueante | `all.min.css` + `fa-solid-900.woff2` + `fa-regular-400.woff2` carregados; marcador `onload="this.media='all'"` presente (`faNonBloqueante: true`) — os ícones renderizam |
  | 11 | Todas | console | **`uncaught: 0`**, `total: 0` — nenhum `Uncaught`/`TypeError`/`PROMISE_REJECT` |
  | 12 | **Fallback de CDN** | jQuery+Select2 bloqueados | `jQuery:"undefined"`, `containersSelect2: 0`; filtros caem para `<select>` **nativo e populado** (263/1023/3/8 opções); **a tela NÃO quebra**; `uncaught: 0` |

- **Observações honestas:** (a) o fallback tem **1 opção a menos** por select
  (263 vs 264) — o modo select2 acrescenta um `<option></option>` vazio
  (placeholder); é **cosmético**, o valor `''` = "todos" nos dois caminhos;
  (b) o jQuery aparece **2×** no cenário de CDN bloqueada — é o **retry por
  design** (o cache memoizado é apagado no erro); com a CDN no ar foi **1×**;
  (c) `p04_fa_async:false` nos primeiros probes era **falso negativo do
  marcador** (o `onload` troca `media` para `all` em runtime — o marcador
  correto é `onload="this.media='all'"`, que retornou `true`);
  (d) `selectsComSelect2:[]` num probe inicial era o probe rodando **antes**
  do servidor responder (filtros ainda vazios).
- **Preparação local verificada (11/11/2026):**
  `git status --short` → só arquivos **não rastreados** (nenhuma alteração
  rastreada pendente); `git diff --check` limpo; `node --check` OK em
  `../../config.js`, `../../diagnosticos.js`, `../../testeSistema.js`, `../../uteis.js` (e em
  `../../Agents.js` + `../../sigasMemory.js`); escopo clasp **18/18**; commit de código
  `bebb441` toca **exatamente** os 5 HTMLs do P0-4 (`../../index.html`,
  `../../menuPrincipal.html`, `../../moduloFornecedores.html`, `../../moduloLicitados.html`,
  `../../moduloUsuarios.html`) — nenhum outro arquivo.
- **Estado do servidor (HEAD, via `clasp pull`):** `window.sigasLazy` em
  `moduloLicitados:2542`, `moduloUsuarios:1391`, `moduloFornecedores:479`;
  `media="print" onload` nos 5 HTMLs; **zero** `<script src="https://…">`
  estático nos 5 HTMLs (todos as CDNs são dinâmicas); chamadas
  `sigasLazy.libPdf()` = **4** (Licitados) + **2** (Usuários) + **1**
  (Fornecedores) = **7 botões de PDF**; `../../Agents.js` **v5.42** com a tabela da
  memória coerente em **v24**.
- **Trampa do probe (registrada):** `Invoke-WebRequest` nas URLs `/exec`
  devolve a **página de login do Google** (945 KB, `accounts.google.com`) —
  o web app exige sessão, então o HTML do app **não** pode ser inspecionado
  por HTTP anônimo. A prova do conteúdo servido veio do `clasp pull` (feito)
  + dos probes no navegador.
- **Lições de depuração (guardar):**
  1. o probe tem de rodar no frame **`UserHtmlFrame(UserCodeAppPanel)`** (o
     app) — o shell `top` não serve o app (é o que dava `onde:"OUTRA"`);
  2. o `/exec` de uma implantação **versionada** serve o **snapshot antigo** —
     por isso a `@553` devolve `p04:false`; a URL que serve o código novo é a
     da implantação criada a partir do HEAD;
  3. ao medir selects, use o **container visual** (`.select2-container`) e o
     atributo `data-select2-id`, não só `.data('select2')` — o detector pode
     rodar antes da carga e dar falso negativo;
  4. para testar a falha de CDN, **bloquear por URL** (DevTools → Rede →
     clique direito → *Bloquear URL de solicitação*) e **marcar "Desativar
     cache"**, senão o Chrome serve o script do cache e a falha não ocorre.
- **Contratos:** sem função pública nova → suíte v1.21 (485/485) e
  `diagnosticarSistema()` v4.20 seguem válidos sem nova execução.
- **Estado da documentação:** memória **v25** (P0-4 FECHADO na tabela, no
  plano e no cabeçalho) e `../../Agents.js` **v5.43** (versão do documento, tabela
  de arquivos com a nota do P0-4 em cada HTML, histórico e próximo lote).
- **Promoção para a produção (11/11/2026):** o deployment de produção
  `AKfycbwgfTogb7m-...` (o mesmo da `@553 - Teste4.1` — **mesma URL `/exec`**,
  mesma configuração `ANYONE` / `USER_ACCESSING`) foi **promovido da versão
  553 → 557** via `projects.deployments.update` (**PUT** na API do Apps
  Script; o `clasp` 3.4.1 não tem comando de promoção e o PATCH dá 404).
  **A URL de produção não mudou** — nenhum link/bookmark quebra.
  **Rollback:** a versão 553 continua na lista de versões; basta reverter o
  `versionNumber` do deployment para 553.
  **Verificado por inspeção da versão 557** (`projects.getContent`): `sigasLazy`
  nos 3 módulos, `media="print" onload` nos 5 HTMLs, **zero** `<script
  src="https://…">` estático, `sigasLazy.libPdf()` = 4+2+1 = **7 botões**.
  **O código promovido é byte-a-byte o validado no navegador** — entre as
  versões 556 (validada) e 557 só mudou a documentação.
- **Próximo passo:** o **P0-5** (cache de validação de sessão, `../../uteis.js`) foi
  registrado como **ciclo separado**, a ser desenvolvido **apenas em `/dev`**
  até ter validação real própria, com as restrições definidas pelo
  proprietário (chave por token · só validações positivas · email/status/
  últimaActivity/vencimento absoluto · conferir o vencimento localmente ·
  TTL máximo 60s · erro de cache nunca vira autorização · remover/invalidate
  no logout e no encerramento de sessões · `validarTokenSessao()` como
  autoridade final) e os 8 testes exigidos. **Ponto crítico:** sem
  invalidação explícita, um token encerrado continuaria válido por até 60s.
