# CHECKPOINT DE RETOMADA — 02/12/2026

> **PONTO DE PARADA.** Tudo commitado, publicado no `@HEAD` e conferido
> SHA-256 a SHA-256 (19/19). **Produção: @589.**
> Atualizado em 02/12: consulta Anvisa migrada para servidor (sem extensão). Continuar a partir deste
> arquivo + `../../sigasMemory.md` + `../../Agents.js`.

## 1. Estado final

| Item | Valor |
|---|---|
| Produção (`/exec`, 26/11) | **@589** — deployment `AKfycbwgfTogb7m-...` (mesma URL) |
| `@HEAD` / `/dev` | **@589** — sincronizado com a produção |
| Git ↔ clasp | **19/19 SHA-256 idênticos** (inclui `../../anvisa.js`) |
| Suíte (`--suite --diag`, /dev) | **50 casos · 823/823 · 0 falhas** |
| Diagnóstico D1 | **26 ok / 2 avisos / 0 falhas** (28 executados) |
| Smoke pós-deploy `/exec` @589 | **V1–V8 + D1 = 9/9** |
| Escopo clasp | 19 arquivos (`../../verificar-escopo-clasp.ps1` OK) |

**Commits (25–26/11, ordem):** `d1e5612` → `fb8ca02` → `6d57af9` → `a0a5552`
→ `7f0c09d` → `8afdb8e` → `3e28d9c` → `40e3172` → `a345314` → `ac69307` →
`07be626` → `4031a5e` → `65c4b2b` → `e983120` → `3b0846c` → `4ca6c08` →
`edf8ff6` → `54f12cd`.

## 1.1 Consulta Anvisa (27/11) — estado da implantação

- **Implementada e publicada no `@HEAD`** (ainda sem deploy de produção).
  ⚠️ **ATUALIZADO 02/12:** `anvisa.js` **v3** migrou a consulta para 100%
  server-side (sem extensão); `clasp push` de 19 arquivos feito em 02/12.
  Produção documentada em **@589** — não há registro de @590 até 04/12.
- 19º arquivo: `../../anvisa.js` v2 **(superado pela v3 em 02/12)** — servidor apenas valida `exigirLeitura(token)`,
  normaliza os 6 filtros e devolve `preparacao`; credenciais no `PropertiesService`.
- A API bloqueia `UrlFetchApp` (Cloudflare 403). A consulta roda no navegador
  via extensão local `C:\sigas-anvisa-bridge` (ID `adhakknnpiincklianjbcbhlohbebcpb`).
- **Teste real validado**: token **200** + consulta **200**, com registros de
  "MÁSCARA". Endpoints oficiais dos tutoriais do portal:
  `https://acesso.prd.apps.anvisa.gov.br/auth/realms/externo/protocol/openid-connect/token`
  e `https://api-gateway.prd.apps.anvisa.gov.br/consultas-externas-api/api/v1/saude`.
- UI: botão "Consulta Anvisa" após "Gerar Relatório" em Recebimento, modal com
  6 filtros, tabela e PDF gerado no cliente (jsPDF).
- `../../appsscript.json` com `oauthScopes` explícitos; reautorização feita no `/dev`.
- **Validação concluída (27/11 15:45)**: suíte `--suite --diag` = **51 casos,
  838/838 asserções, 0 falhas**; `ANVISA-01` **13/13**; D1 **25 ok / 3 avisos /
  0 falhas**. `@HEAD`/`/dev` sincronizado com 19 arquivos; `../../verificar-escopo-clasp.ps1` OK.
- **Deploy de produção NÃO feito** — aguardando autorização do proprietário
  (afirmação de 27/11; ver nota de 02/12 acima — `clasp push` ≠ `versionNumber`).

### 1.2 Retomada 28/11 — ampliar a busca (decisão do proprietário)

- O proprietário quer que a consulta abranja **medicamentos e produtos para
  saúde**, retornando os 8 campos atuais: Produto, Razão Social, CNPJ, Nº do
  processo, Registro, Nº do registro, Situação e Validade. A fonte pode ser
  outra, desde que confiável.
- **Limitação descoberta na API em tempo real**: o gateway só filtra por
  `nomeProduto`, `razaoSocial`, `cnpj` e `numeroProcesso`. `registro` é
  **ignorado** (devolve os 193.906 registros todos) e `numeroRegistro` dá 404.
  **404 = nenhum resultado** nessa API (confirmado com termo inexistente).
- O número de teste `1037006910011` é registro de **medicamento** (Cloridrato
  de Prometazina 25 mg, Teuto) e **não existe** na base de Produtos para Saúde
  (busca por `PROMETAZINA` → 404). A ideia de filtrar depois do retorno da API
  não resolve: o registro não está nessa base.
- **Fontes oficiais já localizadas e baixadas** (Dados Abertos da Anvisa,
  atualizados em 27/11/2026, em `C:\Users\S M S\AppData\Local\Temp\opencode\`):
  - `medicamentos-anvisa.csv` (46,1 MB) — de
    `https://dados.anvisa.gov.br/dados/DADOS_ABERTOS_MEDICAMENTOS.csv`.
    Colunas: `TIPO_PRODUTO;NOME_PRODUTO;DATA_FINALIZACAO_PROCESSO;CATEGORIA_REGULATORIA;NUMERO_REGISTRO_PRODUTO;DATA_VENCIMENTO_REGISTRO;NUMERO_PROCESSO;CLASSE_TERAPEUTICA;EMPRESA_DETENTORA_REGISTRO;SITUACAO_REGISTRO;PRINCIPIO_ATIVO`.
    `EMPRESA_DETENTORA_REGISTRO` vem como `CNPJ - RAZAO SOCIAL` (separar por
    `" - "`); o CNPJ está sem pontuação.
  - `produtos-saude-anvisa.csv` (53,6 MB) — de
    `https://dados.anvisa.gov.br/dados/CONSULTAS/PRODUTOS/TA_CONSULTA_PRODUTOS_SAUDE.CSV`.
    Colunas: `NU_PROCESSO;NO_RAZAO_SOCIAL_EMPRESA;NU_CNPJ_EMPRESA;NO_PRODUTO;NU_REGISTRO_PRODUTO;CO_SEQ_PRODUTO;CO_SEQ_SITUACAO_ASSUNTO_DOC;DT_PUBLICACAO;DS_SITUACAO_ASSUNTO_DOC;DT_VENCIMENTO_PRODUTO;NU_RESOLUCAO;DS_MOTIVO;CO_SEQ_SITUACAO_PRODUTO;TP_SITUACAO_PRODUTO;CANCELAMENTO;DT_CANCELAMENTO;DT_INICIO_VIGENCIA;SG_RISCO_PRODUTO;TIPOASSUNTO;DS_OBSERVACAO;CO_TIPO_PRODUTO;DT_VENCIMENTO_REGISTRO;SITUACAO_REGISTRO;DT_CARGA_ETL`.
  - Ambos usam `;` como separador e encoding com `?` no lugar de acentos
    (conferir cp1252/latin1 na importação).
- **Próximo passo**: rotina agendada/importação para gravar as duas bases em
  aba oculta do Sheets ou JSON no Drive; `anvisaConsultarRegistros` passa a
  consultar também essas bases em memória, aplicando os 6 filtros e mapeando
  para os 8 campos. Manter a ponte em tempo real para Produtos para Saúde e o
  PDF gerado no cliente.
- Ambiente de teste: Chrome com CDP no perfil copiado `C:\sigas-profile`
  (Chrome 136+ recusa depuração no perfil padrão); extensão em
  `C:\sigas-anvisa-bridge`, ID `adhakknnpiincklianjbcbhlohbebcpb`.

## 2. O que foi entregue hoje

### 2.1 Dados brutos (BDPROCESSOS)
- Deslocamento de UMA linha no bloco `NUM OF / QTD RECEBIDA / SALDO CANCELADO
  / QTD PENDÊNCIA / STATUS ENTREGA` nas linhas **1763–3191**.
- Realinhamento aplicado (1.428 linhas deslocadas, 1.241 mudaram) + reparo
  de agregados (30 linhas). `proc_agreg`: 1.079 divergências → **OK**.
- OF × código: 1.906 → **2.813** alinhadas; deslocadas 793 → **0**.
- Criada a correção **repetível** `corrigirDadosImportados(simular, token)`:
  detecta a envelope sozinha, simula, valida, faz backup em
  `BKP_BDPROCESSOS_<data_hora>` (3 mais recentes), realinha e recalcula.
  **Idempotente**: dados alinhados → `nadaFazer`, sem gravar. Botão na Tela de
  Testes: *Corrigir Dados Importados*.
- Rollback antigo: `snapshot-bdprocessos-2026-11-25.json` (3.991 linhas).

### 2.2 Performance / fases 0–4 (confirmadas concluídas)
- As **5 fases (0 a 4)** que o proprietário listou estão fechadas e validadas.
- **P0-2B** (`obterBootstrapTela`): 4 telas com sessão passaram de 3–4 chamadas
  no boot para **1**. Avatar continua adiado (P0-6); `foto` volta vazia.
- **P0-2C** (modal de edição de Licitações): 11,6–13,5 s → **24 ms** medidos
  no `/dev`. Três causas corrigidas:
  1. `alternarDetalheLic(...,event)` ignora cliques em `button/a/input/select`
     (Editar não expande mais o acordeão);
  2. `buscarLicitacaoPorId` com leitura estreita + `_somaProcessosPorCodLicUnico`;
  3. `_licPreencherSelect` monta array e grava `innerHTML` uma vez (era `+=`
     em loop com 1.173 descrições → O(n²) ≈ 4,5 s).
  Abertura otimista com `licAllRows` + confirmação em segundo plano; se o
  usuário digitar nesse intervalo, `_licCapturarFormularioEditar` preserva.

### 2.3 Limpeza de avisos (publicada em @584)
- `fn_orfas`: **não removi funções**. Eram falsos positivos (chamadas por
  `../../testeSistema.js`/`../../testesRunner.js`). Scanner passou a considerar chamadas
  de teste.
- `infra_abas`: contrato C40 aceita os cabeçalhos reais de BDPROCESSOS e
  `colsExtrasAceitos` para BDLICITAÇÕES (+1) e BDBR (+2) — sem tocar na planilha.
- Resultado: 4 avisos → 2.

### 2.4 Deploy
- Versão **583** criada com conteúdo validado (18/18 via
  `clasp pull --versionNumber 583`), deployment de produção atualizado na
  mesma URL `/exec`. Smoke de produção **9/9**.
- Versão **584** (26/11) com a limpeza de avisos — conteúdo conferido 18/18,
  mesmo deployment. Smoke `--exec --diag`: **V1–V8 + D1 = 9/9**; D1
  **26 ok / 2 avisos / 0 falhas** (1ª tentativa falhou só por timeout CDP;
  repetida com `--timeout 480`).
- Versão **585** (26/11, P1-5) — conteúdo conferido 18/18, mesmo deployment.
  Smoke `/exec --diag`: **V1–V8 + D1 = 9/9**; D1 **25 ok / 3 avisos / 0 falhas**.
  Aviso extra `sess_saude` é dado temporário (sessão vencida por inatividade).
- Versão **586** (26/11, P1-6) — conteúdo conferido 18/18, mesmo deployment.
  Smoke `/exec --diag`: **V1–V8 + D1 = 9/9**; D1 **25 ok / 3 avisos / 0 falhas**.
- Versão **587** (26/11, P1-7) — conteúdo conferido 18/18, mesmo deployment.
  Smoke `/exec --diag`: **V1–V8 + D1 = 9/9**; D1 **26 ok / 2 avisos / 0 falhas**.
- Versão **588** (26/11, P1-8) — conteúdo conferido 18/18, mesmo deployment.
  Smoke `/exec --diag`: **V1–V8 + D1 = 9/9**; D1 **26 ok / 2 avisos / 0 falhas**.
- Versão **589** (26/11, P1-9) — conteúdo conferido 18/18, mesmo deployment.
  Smoke `/exec --diag`: **V1–V8 + D1 = 9/9**; D1 **26 ok / 2 avisos / 0 falhas**.
- **Rollback @588 → @587**, **rollback @589 → @588**:
  `clasp update-deployment AKfycbwgfTogb7m-... -V <versão anterior>`.

### 2.5 P1-5 a P1-9 (26/11)

- **P1-5:** login com `123456` devolve `trocarSenha:true`; `../../index.html` abre
  modal de troca obrigatória (Cancelar oculto, não fecha) antes do menu.
  Sem novo campo, sem reset em massa e sem trocar o literal. Publicado @585.
- **P1-6:** históricos trocados ao clicar rápido entre ATAs. Dado bruto e
  servidor conferidos corretos; causa foi corrida assíncrona no render do
  detalhe. Guard por `data-id` adicionado; verificado no /dev clicando
  173 → 174 → 173 (cada uma manteve seu histórico).
  **Depois o proprietário confirmou que o erro era dos dados** e corrigiu
  `HISTCOBR` manualmente. Auditoria pós-correção: 174 (CIR. SERRA MAR) com
  histórico "Em 25/08…", 173 (MEDILAR) com "Em 30/09…" e menções a Medilar
  apenas nela. Nenhum dado foi gravado pela IA.
- **P1-7:** `corrigirDadosImportados` também detecta CANCELADO com entrega
  parcial e padroniza para SALDO CANCELADO (pend 0, empenho CANCELADO), antes
  do reparo. Backup com 8 colunas. Parser de milhar corrigido
  (`_parseQtdSeguro`) — sem isso a simulação queria corromper 1.650 linhas.
  Simulação: 3 cancelamentos + 4 reparos.
  Aplicado depois: backup `BKP_BDPROCESSOS_20261126_110216`, 3 cancelamentos
  e 4 reparos gravados; D1 `proc_agreg` **OK**, 0 falhas.
- **P1-8:** `_numBR` reconhece milhar (`12.731` → 12731) mantendo decimais com
  vírgula. Auditoria: 0 quantidades fracionárias nas 3 abas; saldo da ATA
  001/2026 item 12 corrigido para 87.390.
- **P1-9:** V. TOTAL arredondado a 2 casas (antes 78 registros com 3–4 casas);
  V. UNIT. segue com 4. Planilha não alterada.

## 3. Pendências deliberadas (NÃO foram feitas)

O proprietário decidiu **verificar manualmente depois**:

1. **`proc_regras`** — proprietário optou por verificar manualmente e nada foi
   padronizado pela IA. Hipótese dele: erro no código que grava em `BDCAD-REC`
   (falta do `0` à esquerda) e/ou recebimentos anteriores à existência de
   `BDPROCESSOS DE AQUISIÇÃO`. Grupos em aberto:
   - 7 CANCELADO com recebimento > 0 (linhas 89, 158, 243, 1093, 1595, 2003 + 1);
   - 29 CANCELADO sem empenho marcado (col. 18);
   - 3 empenho CANCELADO com status vazio (linhas 2039, 2308, 2524).
   A trava C47/R9 continua protegendo os status — não contornar.
2. **`forn_integ`** — o proprietário vai conferir o cadastro e excluir as
   duplicatas manualmente. Pares idênticos (só `id`/`linha` diferentes):
   - PHBR MEDICAL: 381/id394 e 409/id422
   - PÉROLA: 398/id411 e 415/id428
   - CDF: 429/id442 e 430/id443
3. ~~**P2** (divisão dos HTMLs / SPA parcial)~~ — **ENCERRADO POR DECISÃO DO
   PROPRIETÁRIO (27/11)**: manter a navegação completa atual. P2-0 mediu o
   custo (3–4 s), P2-1 mostrou que iframe filha perde acesso ao Drive; o
   proprietário optou por **não trocar**. Nenhuma melhoria de navegação será
   perseguida. Mudanças experimentais seguem em stash apenas como histórico.
   **P1-5 já foi feito e publicado
   na @585** (troca obrigatória de senha padrão).
4. ~~Promover a limpeza para produção~~ — **feito na @584**. Histórico de
   versões em 2.4. Nada mais pendente de deploy. Nenhum lote de código em aberto.

## 3.1 Comparativo com projeto modelo (27/11)

Projeto externo clonado em `../../projetos/modelSistemPerformance/` (ID
`1oMYVwXFlnf1kfNPvHHFGNcf9l_AHqg9g9CfIE9CAgnlav-DQU2MYu1LW`) **apenas para
análise** — nenhum código alterado. Relatório:
`C:\Users\S M S\AppData\Local\Temp\opencode\comparativo-performance-modelo-sigas.md`.

- Modelo parece mais rápido por tela única (Dashboard 620 KB / 107 chamadas),
  leitura grande única + filtro no cliente, endpoints em lote e cache client
  (Map com TTL + dedupe em voo) — e porque **não tem guards de sessão**.
- SIGAS já tem as mesmas técnicas (P0-1 a P0-6, Fases 0–4, P0-2B/2C) e é
  superior em leitura por colunas, segurança, paginação e reparo de dados.
- Maior gap restante: **P2** (SPA parcial/divisão dos HTMLs), mantendo C21.

## 4.3 P2-1 — tentativa abortada (27/11)

Implementado o shell de iframes no Menu (show/hide, 9–6 ms por troca) mas
**rejeitado na validação remota**: a iframe filha carrega a rota com token, porém
o Apps Script executa como `USER_ACCESSING` e a identidade do Google dentro da
iframe filha não tem acesso ao Drive — página **"Acesso negado"** (conta
`gestor.planilhas.ctsmc@gmail.com`), enquanto a aba principal funciona.
`contentDocument` também é bloqueado por cross-origin.

Decisão: **não publicar**. As 3 alterações (`../../menuPrincipal.html`,
`../../diagnosticos.js`, `../../testeSistema.js`) foram guardadas em stash
(`P2-1 abortado: iframe filha perde acesso ao Drive`) e o `@HEAD` voltou ao
commit `3961612`, estável e em produção @589.

Próximo caminho para P2 deve usar **troca de conteúdo no mesmo documento**
(sem iframe filha), preservando C21 — ou manter a navegação atual como definitiva.
O ganho de 3–4 s por troca não justifica quebrar autorização/Drive.

## 4.2 P2-0 — spike e baseline (27/11)

- Baseline de navegação (CDP, reload completo): menu **4.099 ms**, licitados
  **3.240 ms**, usuários **3.010 ms**, fornecedores **3.317 ms** (média ≈3,4 s).
- Spike de iframe filha apontando para `/dev?page=...&t=...`: **carrega**,
  `contentWindow` acessível, `postMessage` sem erro, **sem exceções**;
  `contentDocument` bloqueado por cross-origin.
- Conclusão: arquitetura de iframes show/hide é viável, mas o pai não chama
  diretamente funções do módulo — ações "voltar ao menu" mantêm reload como
  fallback na 1ª versão. Relatório:
  `C:\Users\S M S\AppData\Local\Temp\opencode\p2-0-spike-baseline.md`.
- Nenhum arquivo do SIGAS alterado neste spike.

## 4.1 Auditoria de estado em 27/11 (somente leitura)

- Git: `f9da9dc` no topo, working tree limpo nos arquivos do projeto.
- clasp: **18/18 SHA-256** idênticos; produção **@589**, `@HEAD` alinhado.
- Suíte `--suite --diag`: **50 casos · 823/823 · 0 falhas**;
  D1 **26 ok / 2 avisos / 0 falhas** (`forn_integ`, `proc_regras`).
- Auditoria remota (Chrome CDP): 2.641 licitações tela × servidor com
  **0 divergências**; 0 quantidades fracionárias em licitações, registros,
  recebimentos e processos em cache. As 318 "divergências" de saldo no cache
  são processos filtrados (CANCELADO/não-TRAMITADO) — 8/8 amostras conferem
  com o servidor.
- Nada foi gravado em planilha nesta auditoria.

## 3.2 Backlog de higiene revisado em 27/11

A memória (`../../sigasMemory.md`, seções P2/P3) teve os checkboxes atualizados
contra o código real:

- **Concluídos marcados [x]:** C23 (`_ssSigas()`), C25 (escritas em lote),
  C26 (cache de sessão P0-5), C28 (janela de LOGS), C30 (filtro no cliente),
  C35 (duplicado e pasta vazios), C51 (robô smoke).
- **Abertos com status registrado:** C22 (parcial — faixas nas leituras
  críticas), C24 (busca linear), C27 (limite de 100 KB / A5 rejeitado),
  C29 (paginação feita, SRI não), C31 (acesso por decisão), C32
  (`SheetProtection`), C38 (PDF/CDN), C39 (campo adiado por D4), C41
  (colunas 41/42), **C50** (dívida técnica das 3 constantes órfãs).
- Os 2 avisos de diagnóstico (`forn_integ`, `proc_regras`) seguem com
  verificação manual do proprietário.

## 4. Como retomar em 27/11

1. Ler este arquivo + `CHECKPOINT_CONTINUIDADE_FASE4_2026-11-24.md` +
   `../../sigasMemory.md` + `../../Agents.js` + o comparativo do projeto modelo.
2. Confirmar `git status --short`, `git log -3 --oneline`, `clasp deployments`
   (produção **@589**, `@HEAD` alinhado).
3. ~~Próximo lote candidato: P2~~ — **SUPERADO em 27/11**: P2 encerrado por
   decisão do proprietário; navegação completa atual é definitiva (ver
   `../../sigasMemory.md:49-50,64-65`). Não persistir SPA/iframe.
4. Validar com `node smoke-p1-1\robo-smoke.mjs --suite --diag` (token via
   `SIGAS_TOKEN`; token novo lido em `http://127.0.0.1:9222/json/list`).
5. **Nunca** gravar dado sem simulação + autorização. Nunca deploy de produção
   sem autorização explícita. Rollback = versão anterior, nunca `reset --hard`.

### Ferramentas úteis
- Bridge: `C:\Users\S M S\AppData\Local\Temp\opencode\sigas-shots\call-app.mjs`
  (`node call-app.mjs <funcao> '<json>'`, aceita `@arquivo.json` e `__TOKEN__`).
- Diagnóstico: `call-app.mjs obterRelatorioDiagnostico '@args-diag.json'`.
- CDP: Chrome remoto `--remote-debugging-port=9222 --user-data-dir="C:\sigas-cdp"`.
- Relatório da última suíte: `../../smoke-p1-1/relatorios/2026-11-25T15-07-25/relatorio.json`.
