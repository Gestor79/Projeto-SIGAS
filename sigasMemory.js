// === SIGAS MEMORY â€” ESPELHO DE sigasMemory.md ===============================
//
// Este arquivo existe para que a memoria viaje com o projeto Apps Script
// (o clasp nao envia .md). A FONTE CANONICA e sigasMemory.md.
//
// REGRA: ao alterar sigasMemory.md, regenere este espelho no mesmo commit.
// NAO editar este arquivo manualmente.
//
// Se este arquivo veio de um clasp pull, recrie sigasMemory.md removendo o
// prefixo // de cada linha.
//
// Gerado por gerar-espelho-memoria.ps1 â€” mesmo conteudo do .md, linha a linha.
// ============================================================================
//
// # SIGAS — Memória de Correções
//
// **Versão:** v5 · **Criada em:** 20/10/2026 · **Atualizada em:** 23/10/2026 · **Agente:** OpenCode / DeepSeek V4.1 Flash
// **Fonte canônica:** `sigasMemory.md`
// **Espelho para clasp:** `sigasMemory.js` (mesmo conteúdo, cada linha com `// `)
//
// > **Regra obrigatória:** ler este arquivo antes de qualquer correção e atualizá-lo
// > no mesmo commit da alteração. Ver `Agents.js` §1.3.
// >
// > **Se você só tem o `sigasMemory.js`** (ex.: após um `clasp pull` limpo), o
// > conteúdo é o mesmo: recrie este `.md` removendo o prefixo `// ` de cada linha.
// >
// > **Numeração:** a reestruturação das abas está em **C01** (contrato de abas).
// > **C02** = autorização server-side das escritas · **C03** = manutenção
// > destrutiva · **C04** = leituras · **C05** = credencial exposta · **C06** = escopo
// > do push. Se a sua numeração for outra, ajuste aqui antes de continuar.
//
// ---
//
// ## Como usar
//
// 1. Escolha o menor ID pendente na maior prioridade (**P0 → P1 → P2 → P3**).
// 2. Antes de editar, declare: arquivos afetados, contratos afetados, risco e rollback.
// 3. Corrija, publique e valide: `diagnosticarSistema()` sem falha + fluxo afetado + PDF.
// 4. Marque `[x]`, registre data/agente no histórico e atualize `sigasMemory.js`.
// 5. Se a correção criar/remover função, aba, coluna, rota ou ID, atualize também
//    `diagnosticos.js` (contratos) e `Agents.js` no mesmo ciclo.
//
// ## Convenções
//
// | Símbolo | Significado |
// |---|---|
// | `[ ]` | pendente |
// | `[~]` | em andamento / implementado, **aguardando validação no editor** |
// | `[x]` | feito e validado |
// | `[!]` | bloqueado (depende de decisão externa) |
//
// Prioridades: **P0** bloqueador/segurança crítica · **P1** funcional/segurança ·
// **P2** desempenho/escala · **P3** higiene/governança.
//
// ---
//
// ## 🔒 REGRAS DE NÃO-REGRESSÃO (ler antes de mexer em qualquer coisa)
//
// > Estas regras existem para **não voltarmos aos problemas já solucionados**.
// > Cada regra tem um guarda automático: se alguém quebrar, o diagnóstico ou a
// > suíte de testes acusam. **Nunca desligue um guarda; em vez disso, atualize-o
// > no mesmo ciclo da mudança legítima.**
//
// | # | Regra | Guarda automático | Falha se |
// |---|---|---|---|
// | R1 | Toda **escrita** chama `exigirSessao(token, PERMISSAO_COLAB)` antes de gravar | `sess_guard` (diagnóstico) + `FUNCOES_ESCRITA_COM_GUARD` (testeSistema) | escrita sem guard |
// | R2 | Toda **leitura** recebe `token` e chama `exigirLeitura(token)`; sem sessão devolve **vazio** (fail-closed) | `leit_guard` + `FUNCOES_LEITURA_COM_GUARD` | leitura sem guard ou sem fail-closed |
// | R3 | Todo **HTML** passa `tokenAtual` nas leituras (nenhum `.listarX()` sem argumento) | `html_guard` (diagnóstico, varre o source real dos HTMLs) | chamada de leitura sem token no HTML |
// | R4 | Toda **manutenção destrutiva** exige ADMIN (token) ou execução no editor pelo proprietário; o trigger tem caminho próprio | `manut_guard` + `FUNCOES_MANUTENCAO_COM_GUARD` | manutenção sem guard |
// | R5 | **Nenhuma função devolve o hash da senha.** Só `_autenticarUsuario` compara a senha | `GUARD_LEITURA_MANUTENCAO` (testeSistema) | hash exposto por função de leitura |
// | R6 | O **push do clasp** envia exatamente 15 arquivos (nem backup, nem Node, nem credencial) | `verificar-escopo-clasp.ps1` (local) + `.claspignore` + `skipSubdirectories: true` | arquivo fora da lista no push |
// | R7 | `COL_*` é posicional: coluna nova **só no fim**, com `config.js` no mesmo deploy | `infra_abas` (diagnóstico) | coluna fora de ordem / contrato violado |
// | R8 | `_codKey` preserva zeros à esquerda; código único nunca é normalizado | `proc_agreg` + teste `CODIGO_UNICO` | normalização de código |
// | R9 | `CANCELADO` e `SALDO CANCELADO` são **pegajosos**: recálculo/reparo **nunca** sobrescreve (pendência negativa mantém o status + WARN) | `proc_agreg` + `proc_regras` (diagnóstico) + teste `REGRA_SALDO_CANCELADO` (`_statusTravado`) | status travado sobrescrito ou anomalia silenciosa |
// | R10 | `doGet` só serve rotas da **whitelist**; páginas internas exigem `?t=<token>` válido (C21, fail-closed); a rota de foto **foi removida** (C18) | `infra_rotas` (exige `_tokenRotaValido`, proíbe `page === 'foto'`) | gate ausente, rota de foto reintroduzida ou rota nova fora do contrato |
// | R11 | Toda função/aba/regra nova entra nos **contratos do diagnóstico** no mesmo ciclo | `infra_funcoes` + `ui_contratos` | função nova sem contrato |
// | R12 | Backups são **datados** e nunca sobrescritos (`backup/SIGAS_AAAA-MM-DD_desc/`) | revisão manual | backup sobrescrito |
// | R13 | Nenhum caminho de autenticação (`obterDadosUsuarioFromToken`/`exigirSessao`) chama leitura protegida; usar `_buscarUsuarioPorEmail` | `auth_ciclo` (diagnóstico) + asserção do caminho feliz no `testeSistema` | recursão infinita no login/menu |
// | R14 | Todo bug corrigido ganha um teste de regressão em `testeSistema.js` no mesmo ciclo; se o fluxo não for executável no editor, documentar o motivo e cobrir por diagnóstico/contrato | `validarTudoRapido` + revisão do commit | correção publicada sem teste de regressão |
// | R15 | Navegação para página interna monta a URL com `_urlPagina` (`?page=…&t=<token>`) e o iframe **limpa** `?t=` ao carregar (`history.replaceState`); sem token, o gate devolve o login | `infra_rotas` + teste C21 no `testeSistema` (`_tokenRotaValido` fail-closed, `doGet` sem `t` recusado) | navegação sem token, token não limpo ou gate removido |
//
// > **Regra de ouro:** se um guarda acusar regressão, **não desligue o guarda** —
// > corrija o código ou (se a mudança for legítima) atualize o guarda **e** este
// > quadro no mesmo commit.
//
// ---
//
// ## Estado atual (25/10/2026)
//
// > **▶️ FASE 1 DO AMBIENTE DE TESTES — ✅ ENCERRADA E VALIDADA (25/10/2026).**
// > `testeSistema.js` **v1.15** (plano `PROMPT_AMBIENTE_TESTES.md`): CATÁLOGO de
// > **30 casos** com metadados; estados PASSOU / FALHOU / FALHA_CONHECIDA (XFAIL)
// > / XPASSO / IGNORADO; `TESTES_MAPA_ERROS`; mapa de cobertura das 75 funções
// > públicas com trava de regressão em **100%** (`TESTES_COBERTURA_FALTA_MAX =
// > 0` — hoje **75/75**); relatório com tabela de casos + JSON copiável;
// > `validarCatalogoTestes()` em `testeSistema.js` **linha ~2260** (modo isolado
// > do AMB-01; no editor pode exigir F5 no seletor — e não é necessário: AMB-01
// > já roda dentro da suíte completa).
// > **✅ SUÍTE VERDE no editor: v1.14 = 330/330 asserções, 0 falhas** (14:01,
// > 224s; FOTO-01 16/16, MAN-01 6/6, todos os 30 casos ✅). A v1.13 havia feito
// > 322/329 — os 7 bugs (2 reais + 3 de teste + status do relatório) foram
// > corrigidos na v1.14. **R14 na prática:** suíte achou `_fotoSniffMime` (byte[]
// > COM SINAL — PNG saía como data:image/jpeg) e `diagnosticarReferenciasDuplicadas`
// > (cabeçalho `REFERÊNCIA` acentuado → {erro}).
// > **Diagnóstico v4.13** (14:06 em v4.12 achou 2 falsos positivos → corrigidos e
// > confirmados às 14:24): na
// > primeira execução apareceram **2 FALSOS POSITIVOS**, já corrigidos:
// > `usr_integ` só aceitava hash LEGADO (64 hex) e marcava como erro o formato
// > NOVO do C09 `sha256$sal$hash` — que o login grava sozinho ao migrar
// > (`_migrarSenhaSeLegada`; por isso o dono "virou erro" após logar no app);
// > `fn_orfas` não seguia a delegação C12 (`_uploadFotoParaDrive` é chamado por
// > `_salvarUsuarioSemLock`, fora do contrato — mesmo falso positivo do antigo
// > sess_guard). Helper `_dgHashLoginValido` + regressões no DIAG-01 (v1.15).
// > **✅ DIAG CONFIRMADO NO EDITOR (v4.13, 14:24): 20✅/5⚠️/0❌** — exatamente o
// > esperado; `usr_integ` ✅ ("LOGIN íntegro: 9 usuários") e `fn_orfas` listando
// > **só** `obterEmailSessao`. Os 5 avisos são todos legítimos/ conhecidos:
// > infra_abas (cabeçalhos C40), sess_saude (auto-cura linha 14), forn_integ
// > (3 refs), proc_regras (col.18 + linha 2327 — dados do dono) e `fn_orfas`
// > (`obterEmailSessao`, órfã conhecida do C37, mantida para a regressão do
// > AUT-01 até ser removida). `sess_guard` **✅ confirmado em runtime**
// > (13 escritas, delegação considerada); `proc_agreg` 100% coerente com C49;
// > aviso sess_saude linha 14 = auto-cura normal.
// > **⏳ Dados pendentes (só o dono)**: 8 linhas STATUS=CANCELADO com col. 18
// > não marcada (205, 530, 630, 631, 1225, 1256 + 2); linha 2327 padronizar
// > (simulação `reparoGeralBdProcessosV2`); 3 refs duplicadas (409/415/430);
// > 3 órfãos BDCAD-REC (294/327/667).
// > Fase 2 (próximo ciclo próprio): abas TESTES/TESTES_DETALHES, tela
// > `?tela=testes`, testes de navegador e execução fatiada.
// >
// > **▶️ PRODUÇÃO @456 (25/10/2026) — MESMA URL.** Redeploy via `clasp deploy -i`
// > no mesmo deployment ID (`AKfycb…Ow`): produção roda C49 + Fase 1.
// >
// > **▶️ FAXINA PÓS-C49 (25/10/2026).** Scanner `sess_guard` corrigido em
// > `diagnosticos.js` (segue a delegação `_executarComLock` → `_...SemLock` e
// > ignora comentários — fim do falso positivo das 4 escritas; esperado ✅ no
// > próximo `diagnosticarSistema()`). Wrappers C42 (`reparoC42Cancelados*` e
// > `_c42CodigosCandidatos`) **removidos** do `mdlicitados.js` (reparo já
// > aplicado e validado); nota do Agents.js limpa (v5.22).
// >
// > **▶️ C49 — REGRA CORRIGIDA (STATUS EMPENHO decide CANCELADO/SALDO CANCELADO).**
// > O proprietário apontou (25/10, com 4 exemplos canônicos) que a regra v2.9 do
// > C47 estava **ERRADA**: derivava CANCELADO/SALDO CANCELADO da coluna SALDO
// > CANCELADO e classificava ~499 linhas históricas ENTREGUE como SALDO
// > CANCELADO (proc_agreg ❌). A regra corrigida (`_pendStatusSaldo`, 4º
// > argumento = STATUS EMPENHO, col. 18) usa o **status do empenho** como fator
// > decisivo: empenho CANCELADO + recebimento parcial → SALDO CANCELADO (pend
// > zera); empenho CANCELADO sem recebimento → CANCELADO; empenho VALIDO (ou
// > coluna vazia = empenho ainda não existe) → ENTREGUE/PENDENTE/EXCEDENTE pela
// > conta normal, **mesmo com saldo cancelado > 0**. **Nenhum dado alterado.**
// > Versões: config V.1.12.0, diagnóstico v4.11 (proc_regras refeito), testes
// > v1.11 (bloco C49), mdlicitados v3.1, Agents v5.20.
// > **Sincronização:** workspace atualizado com `git pull` → `f05c40c`; 15/15
// > arquivos byte a byte iguais ao editor (dif. só CRLF/LF no sigasMemory.js).
// > **Comparativo validou o reparo C47** (com reparo × revertido): proc_agreg
// > 505→499; CANCELADO c/ recebimento 7→0; sem saldo 82→75; card Saldo
// > Cancelado 0→1. A planilha foi **revertida pelo proprietário para 24/10**
// > (reparo desfeito nos dados; wrappers temporários seguem no código).
// > **`sess_guard` ❌ = falso positivo** do scanner (C12 delegou as 4 escritas
// > para `_...SemLock`, que têm `exigirSessao`; o scanner só olha o `toString()`
// > público) — correção do scanner pendente.
// > **✅ Validado no editor (25/10, após `clasp push` 11:59:10):**
// > `testarSistemaCompleto()` **249/249** (236 + 13 do C49); `diagnosticarSistema()`
// > v4.11 + V.1.12.0 com **proc_agreg 505 → 3 ❌** (as ~502 divergências ENTREGUE ×
// > SALDO CANCELADO sumiram — regra C49 comprovada); `reparoC42CanceladosSimular()`
// > com os 7 candidatos exibindo "STATUS EMPENHO → CANCELADO".
// > **✅ Reparo APLICADO e validado (25/10 12:19, pelo proprietário):**
// > `reparoC42CanceladosAplicar()` gravou as 7 linhas (89, 158, 243, 1093, 1595,
// > 2002, 2779) — saldo, pendência 0, STATUS=SALDO CANCELADO, STATUS
// > EMPENHO=CANCELADO. Diagnóstico pós-reparo: **proc_agreg ✅ 100% coerente**
// > (505 → 0); cards 2026: Pendentes/Cancelados/Saldo Cancelado = **140/9/1**
// > (OF 0115/2026 saiu de CANCELADO e virou SALDO CANCELADO); aviso "CANCELADO
// > com recebimento > 0" = **0** (sumiu). Resumo do diagnóstico: **20 ✅ / 4 ⚠️ /
// > 1 ❌ (só o `sess_guard`, falso positivo conhecido)**.
// > **Avisos `proc_regras` restantes:** 8 "status cancelado sem empenho marcado"
// > (col. 18 decisão manual do dono — ex.: 205, 530, 630, 631, 1225, 1256); 1
// > "empenho CANCELADO com status comum" (linha 2327, padronizar com
// > `reparoGeralBdProcessosV2` simulação).
// > **Próximos passos:** novo deploy (C21) → corrigir scanner `_dtSessGuard` →
// > wrappers `reparoC42Cancelados*` podem ser removidos (reparo já aplicado) →
// > retomar `PROMPT_AMBIENTE_TESTES` (Fase 1 aguarda aprovação).
//
// - Abas conferidas em 20/10/2026: **BDLICITAÇÕES = 20 colunas** (ok);
//   **BDPROCESSOS = 59 colunas** com as novas `DOC JUSTIFICATIVA` (41) e
//   `PROXIMA COBRANÇA` (42), bloco seguinte deslocado +2 e Em Breve 4/5 removidas.
// - C01: **validado no Apps Script em 20/10/2026** — `infra_abas` OK, 8 abas
//   com o mínimo de colunas; `infra_funcoes`, `infra_rotas`, `infra_cache` e
//   `ui_contratos` também OK.
// - Diagnóstico global: **1 falha** em `proc_agreg` (12 linhas, C42) e avisos em
//   `forn_integ`, `proc_regras` e `fn_orfas`.
// - **Decisão do proprietário (20/10/2026):** erros de dados da planilha
//   (`proc_agreg`/C42 e avisos `forn_integ`, `rec_integ`, `proc_regras`) **não
//   serão corrigidos agora**; os dados serão atualizados manualmente depois.
//   Os testes que os identificam permanecem ativos. Foco atual: **lógica e
//   front-end**.
// - C06: **validado** — `clasp status` rastreia exatamente 15 arquivos;
//   `verificar-escopo-clasp.ps1` automatiza a conferência.
// - C02/C03/C04: **validados no servidor em 21/10/2026** — `validarTudoRapido`
//   114/114 (AUTORIZACAO_C02 32/32; GUARDS_C03_C04 37/37); `validarC02C04v2`
//   21/21; `validarConsultas` 18/18; `validarCRUDFornecedor` 5/5;
//   `validarCRUDItensBR` 4/4; `validarCRUDBDBRList` 3/3.
//   **C04 confirmado no menu do Web App em 21/10/2026** (login + menu OK).
//   Servidor: `exigirLeitura`, `exigirAdminManutencao`,
//   `exigirNivel`, `_ehInvocacaoDeTrigger`, `_editorDoProprietario`; contratos
//   `FUNCOES_LEITURA_COM_GUARD` e `FUNCOES_MANUTENCAO_COM_GUARD`; 18 leituras e
//   8 manutenções protegidas; `buscarUsuario` deixou de devolver o hash;
//   `obterDadosUsuario` (enumeração de e-mail) foi **removida**.
//   Diagnóstico v4.7: 19 → **25 testes** (`auth_ciclo` C44 e `diag_guard` C46);
//   `leit_guard` skipa o runtime fail-closed no editor (proprietário ativo) e
//   mantém o contrato estático das leituras — **validado no editor em 12:17**
//   (18 leituras, ✅).
//   `testeSistema` v1.5: módulo `GUARD_LEITURA_MANUTENCAO` com skip seguro no
//   editor, asserção do caminho feliz de `obterDadosUsuarioFromToken` e módulo
//   `DIAGNOSTICOS_C46`.
//   HTMLs: as 21 chamadas de leitura agora passam `tokenAtual`.
// - C44: **corrigido em 21/10/2026** — recursão infinita no login/menu causada
//   pela mudança do C04 (`obterDadosUsuarioFromToken` passou a chamar
//   `buscarUsuario(email, token)`, que chama `exigirLeitura` → `exigirSessao` →
//   `obterDadosUsuarioFromToken`). Correção: busca interna
//   `_buscarUsuarioPorEmail`, sem guard; `buscarUsuario` continua protegida;
//   `auth_ciclo` e asserção do caminho feliz no `testeSistema`. Versão 448
//   publicada em @445/@446.
// - C05: **encerrado em 21/10/2026; revogação confirmada em 23/10/2026** — o CLI
//   externo, `package.json`, `package-lock.json`, `node_modules/` e a cópia em
//   backup foram **removidos**, junto com as referências ao serviço. Nenhuma
//   chave no workspace/Git; o SIGAS não usa serviço externo de LLM. O proprietário
//   confirmou em 23/10/2026 a revogação da chave antiga no provedor; nenhuma
//   chave nova foi criada.
// - C45: **fechado em 21/10/2026** — `validarTudoRapido` 117/117 (PARSERS 24;
//   SALDO_CANCELADO 13; AUTENTICACAO 8; AUTORIZACAO_C02 **45/45**;
//   GUARDS_C03_C04 **27/27**, com 10 asserções de runtime intencionalmente
//   skipadas no editor); `validarCRUDFornecedor` 5/5 com teardown. Versão 452
//   em @445/@446.
// - **Ciclo 23/10/2026 (implementado, aguarda validação no editor + deploy):**
//   - **C47 (D1-D3 do proprietário):** status novo **`SALDO CANCELADO`** em
//     `_pendStatusSaldo` v2.9 *(⚠️ ramo corrigido pelo **C49** em 25/10: o fator
//     decisivo passou a ser o STATUS EMPENHO col. 18, não saldo>0)*; trava via
//     `_statusTravado` nos 3 recalculos/reparos + diagnóstico (R9 estendida);
//     **card próprio** "Saldo Cancelado" (HTML, contagem, badge
//     `.saldo-cancelado`, filtro, PDF 6ª coluna e auditoria `_dtCards`);
//     **EXCEDENTE conta em Entregues** (cards, `verificarPendEntregue` com
//     `pn <= 0` e `_dtCards`). `cancelarSaldoPendenteBdProcessos` reescrito:
//     grava `STATUS='SALDO CANCELADO'`, padroniza só-status quando o saldo já
//     está correto (as 7 linhas do D2), pula `recebida==0` mantendo CANCELADO e
//     avisa divergência col.QTDREC sem lançamentos; wrappers com descoberta
//     automática `_c42CodigosCandidatos()` (~13 candidatas esperadas).
//   - **C21 (decisão "maior segurança"):** gate `_tokenRotaValido(t)` no `doGet`
//     para `PAGINAS_PROTEGIDAS` (menu/usuarios/licitados/fornecedores),
//     fail-closed para o login; token via `?t=` em **todas** as navegações
//     (helper `_urlPagina` em index, menu e 3 módulos) + strip da URL no iframe
//     ao carregar. **Exige novo deploy do Web App.**
//   - **C18 (D5):** rota `?page=foto` **removida** do `doGet` e
//     `_fotoBlobVazio` excluído; `_fotoUrlServivel` devolve o ID puro; exibição
//     via Data URL (era já o padrão da UI). `infra_rotas` e a suíte de testes
//     passaram a **proibir** a rota.
//   - **C39 (D4):** campo "Auton. Projetada" **permanece** no modal/PDF;
//     implantação da coluna de origem será feita depois (item segue aberto).
//   - Versões: `diagnosticos` v4.10, `testeSistema` v1.10, `config` V.1.11.0,
//     `mdlicitados` v3.0, `uteis` v1.11, `mdusuarios` v2.7; HTMLs index v1.6,
//     licitados v2.7, usuarios v3.5 e fornecedores v1.3 (conforme §4 do
//     `Agents.js`, atualizado para v5.19).
//   - **C11 (23/10/2026, em validação):** `SPREADSHEET_ID` passou a ser resolvido
//     por `_resolverSpreadsheetId()` (Script Property `SIGAS_SPREADSHEET_ID` →
//     planilha ativa → container `1T6GIs8z…` validado pela aba LOGIN). Ganho
//     imediato: o script não quebra mais no load quando não há planilha ativa.
//     (O canal remoto via API foi testado e **descartado** por decisão do
//     proprietário: GCP fora de escopo.) A suíte passou de 141 para 145
//     asserções (chegou a **236** com o Lote A/C09/C48 e as correções de 23/10/2026).
//   - **Lote A (C07/C08/C10/C12/C13/C14/C15/C16-XSS/C36/C37/C40), C09 e C48
//     implementados e publicados no HEAD em 23/10/2026, com a suíte completa
//     validada em 236/236:**
//     - **C07:** `_parseDataFiltroLocal()` interpreta `AAAA-MM-DD` e `DD/MM/AAAA`
//       no fuso local; `filtrarRegistrosLicitados` usa o helper em início e fim
//       (não recua mais um dia em `America/Sao_Paulo`).
//     - **C08:** `excluirItemBR` e `excluirItemBDBRList` registram
//       `status='SUCESSO'` (antes gravavam `'ITEM BR'`/`'BDBRList'` no campo
//       status).
//     - **C10:** token de sessão e ID de sessão usam `Utilities.getUuid()`
//       (fim do `Math.random()`); o token continua com 64 hexadecimais.
//     - **C12:** helper `_executarComLock(fn, timeoutMs)` com `LockService`
//       envolvendo `salvarUsuario`, `confirmarRecebimento`, `salvarItemBR` e
//       `salvarItemBDBRList`; `_gerarProximoId` roda dentro do lock (o
//       `maxId + 1` e o `append` ficam atômicos).
//     - **C13:** `limparSessoesMortas` avalia as sessões `ATIVA` com
//       `avaliarSessaoLinha` e marca as vencidas como `EXPIRADA` via
//       `_marcarSessaoExpirada` (antes o `continue` incondicional as mantinha
//       para sempre), além do expurgo por idade já existente.
//     - **C15:** o fallback de DOM de `moduloLicitados.html` é **desativado**
//       quando `recWorkspace` e `modalAddItem` reais existem (`bindSafety()` é
//       chamado e o `init` retorna); o bloco antigo só roda quando o DOM real
//       falta.
//     - **C16 (parte segura):** `exibirMsg` dos 4 HTMLs passou a montar o ícone e
//       o `<span>` com `textContent` (nada de concatenar `txt` em `innerHTML`);
//       `escJs` neutraliza aspas duplas (`\x22`) e quebras de linha. O token
//       **continua** em `localStorage` por decisão do proprietário.
//     - **C37:** `renovarSessao` e `removerFotoUsuario` foram **removidas** do
//       servidor (o botão do modal apenas limpa a foto no fluxo de edição);
//       `obterEmailSessao` segue como API usada por teste; `fn_orfas` deixou de
//       acusar `avaliarSessaoLinha` (falso positivo — ela é chamada por
//       `validarTokenSessao`). Contratos de `config.js` e `diagnosticos.js`
//       ajustados.
//     - **C40:** `_dgContratoAbas` ganhou `heads` (colunas críticas por aba);
//       `_dgNormCabecalho`/`_dgCabecalhoConfere` normalizam acentos/pontuação;
//       cabeçalho vazio **falha** e nome divergente gera warning (possível
//       deslocamento de coluna). Conferir os warnings no editor.
//     - **C09:** hash novo `sha256$<32hex-salt>$<64hex>`; `validarSenha` aceita o
//       legado de 64 hex e `_autenticarUsuario` regrava com sal no próximo login
//       (`_migrarSenhaSeLegada`); `salvarUsuario`, `resetarSenhaUsuario` e
//       `alterarSenhaUsuario` já gravam com sal. Não houve reset em massa.
//     - **C48:** `testarSistemaCompleto`, `validarCRUDFornecedor`,
//       `validarCRUDItensBR` e `validarCRUDBDBRList` rodam em uma **cópia
//       temporária** da planilha (`DriveApp.makeCopy` + `SPREADSHEET_ID`
//       re-apontado); `_executarComPlanilhaTemporaria` restaura o ID de produção
//       no `finally` e manda a cópia para a lixeira (`setTrashed`). Para isso,
//       `SPREADSHEET_ID` passou de `const` para `var`. **Residual (C19):**
//       `testarCicloFornecedor`/`testarCicloItensBR`/`testarCicloBDBRList`
//       chamados **diretamente** no editor ainda gravam na produção.
//     - **Testes (R14):** módulos `FILTRO_DATA_C07` (4), `LOGS_C08` (2),
//       `TOKEN_SESSAO_C10` (4), `CONCORRENCIA_C12` (6 no runtime),
//       `SESSOES_C13` (4), `FALLBACK_DOM_C15` (1), `XSS_C16` (6),
//       `INFRA_ABAS_C40` (4), `FUNCOES_ORFAS_C37` (3), `C09` (5 dentro de
//       `PARSERS`) e `ISOLAMENTO_C48` (5); agregados em `testarRegressoesLoteA`.
//       Total esperado de `validarTudoRapido`: **197/197** (a suíte completa
//       `testarSistemaCompleto`, que inclui os ciclos de CRUD, tem 236).
// - **Próximo passo = sequência de retomada (executar na volta, no editor):**
//   1. `validarTudoRapido()` → **197/197**; `validarConsultas()` → 27/27;
//      `validarDiagnosticosC46()` → 3/3; `validarLoginC20()` → 16/16. *(Os quatro
//      já passaram em 23/10/2026; ver histórico.)*
//   2. `testarSistemaCompleto()` → **já passou 236/236 em 23/10/2026**; falta
//      confirmar no Drive que a cópia `SIGAS_TESTE_*` foi criada, usada e enviada
//      para a lixeira, e que a produção ficou **sem** fornecedor/item/lista novos.
//   3. Login real com usuário legado → conferir `LOGIN.SENHA` virou
//      `sha256$...`; validar C40 (warnings), C47 (6 cards), C21/C18/C11 (menu e
//      fotos).
//   4. C42: `reparoC42CanceladosSimular()` → conferir logs `[SIM]` →
//      `reparoC42CanceladosAplicar()` → `diagnosticarSistema()` (`proc_agreg`
//      **0 ❌**; `proc_regras` "CANCELADO sem saldo" 82 → 76) → remover os 3
//      wrappers temporários → **novo deploy do Web App** (o `doGet` mudou).
//   Depois: decidir C32/C35/C41 e iniciar o Lote D (performance). A troca para
//   `USER_DEPLOYING` permanece no backlog (decisão de 21/10/2026).
//
// ## Push do clasp (a partir desta rodada)
//
// Entram (15): `appsscript.json`, `config.js`, `uteis.js`, `Agents.js`,
// `mdusuarios.js`, `mdFornecedores.js`, `mdlicitados.js`, `diagnosticos.js`,
// `testeSistema.js`, `sigasMemory.js`, `index.html`, `menuPrincipal.html`,
// `moduloUsuarios.html`, `moduloFornecedores.html`, `moduloLicitados.html`.
//
// Ficam fora: `backup/**`, `node_modules/**` (se recriado), `.clasprc.json`,
// `*.md`, `verificar-escopo-clasp.ps1` e `gerar-espelho-memoria.ps1`.
//
// > `testeSistema.js` permanece no push de propósito: é `.js` do projeto; removê-lo
// > do push o apagaria do projeto remoto no próximo `updateContent`.
// >
// > **Antes de todo `clasp push`:** `powershell -File verificar-escopo-clasp.ps1`.
//
// ---
//
// ## GitHub (alinhamento das frentes)
//
// - **Repositório:** `https://github.com/Gestor79/Projeto-SIGAS` (**privado**),
//   branch `main`, identidade local `Gestor79 <Gestor79@users.noreply.github.com>`.
// - **Autenticação:** GitHub CLI (`gh`) instalado via winget e logado em
//   23/10/2026; o `git` usa as credenciais do `gh` (`gh auth setup-git`).
// - **Fluxo (a partir do ciclo 23/10/2026):** a cada ciclo fechado no workspace,
//   commitar e dar push no GitHub (o `clasp push` continua sendo feito à parte,
//   após validação no editor — regras R6/R15 não mudam).
// - **Último commit:** `94f8bdc` (23/10/2026) — ciclo C47/C21/C18; antes dele,
//   `b67a5af` (C42 preparado, 21/10/2026). Depois: `7bd215e` (card Saldo
//   Cancelado) e o commit do C11. Nada de segredos versionado:
//   `.clasprc.json`/`.env`/`backup/`/`node_modules/` estão no `.gitignore`.
//
// ---
//
// ## Canal de execução remota (Apps Script API) — DESCARTADO
//
// > **Decisão do proprietário (23/10/2026): GCP está fora de escopo.** Não usar.
// > A validação continua **manual, no editor**. O registro abaixo fica como
// > histórico para não se repetir a tentativa.
//
// - **Script:** `16cZijm7nDsAbwci7iPynHIolCA_ZJBWPHyoqxansGEyuSkelkzzYO3oz`
//   (container/planilha **BDGeral** `1T6GIs8znEd5U8-O34VN12jQ2BJj9WJ5-V9e_ooZXDIE`,
//   dono `gestor.planilhas.ctsmc@gmail.com`).
// - **`clasp run` NÃO funciona:** manda o `scriptId` e recebe `NOT_FOUND`.
// - **O que foi testado:**
//   - `POST /v1/scripts/<deployment @HEAD>:run` com `devMode:true` responde
//     `done:true` + `USER_ERROR` "reading from storage. Error code NOT_FOUND" —
//     **inclusive para função inexistente** e para a versão 454. Ou seja: o erro
//     acontece antes de resolver a função; não é o nosso código.
//   - Projeto **standalone de teste** com manifest `executionApi.access=MYSELF`,
//     versão e deployment criados como `EXECUTION_API` (via API, sem `entryPoint`
//     no corpo: o tipo é derivado do manifest) → `scripts.run` devolve
//     **403 PERMISSION_DENIED "The caller does not have permission"**.
//   - Causa: o cliente OAuth do clasp (Google) **não pertence ao projeto GCP do
//     script**. A API exige que o app chamador compartilhe o mesmo projeto GCP.
// - **Setup oficial necessário (só o proprietário faz, no navegador/console):**
//   1. Criar um projeto GCP + **ativar a Apps Script API** nele.
//   2. Vincular o projeto ao script (editor → Configurações do projeto → projeto
//      do Google Cloud).
//   3. Criar um **OAuth Client ID (Desktop)** + tela de consentimento.
//   4. `clasp login --creds client_secret.json` (consentimento no navegador).
//   5. Publicar como **API executable** (feito automaticamente quando o manifest
//      tem `executionApi`; o deployment via API já sai com `entryPoint`
//      `EXECUTION_API`).
// - **Custo/risco:** vincular um projeto GCP ao script de produção é mudança
//   real; não fazer sem decisão explícita.
// - **Retorno:** a API devolve só o valor de retorno (nada de `Logger.log`); as
//   funções de validação precisam **retornar** o relatório (já ajustado em
//   `cancelarSaldoPendenteBdProcessos`/wrappers; `validarTudoRapido` retorna `rel`).
// - **Limite:** UI (login, menu, cards, PDF) continua exigindo navegador logado.
// - **Pré-requisito de código (feito):** C11 (`_resolverSpreadsheetId`) — sem ele
//   o script quebra no load quando não há planilha ativa.
//
// ---
//
// ## P0 — Bloqueadores (corrigir primeiro)
//
// - [x] **C01 — Contrato de abas/colunas (`infra_abas`).**
//   **Causa original:** `COL_LIC_TOTALPENDENTE` não existia (`diagnosticos.js:114`).
//   **BDLICITAÇÕES (20 colunas):** confere com `config.js` (`COL_LIC_CONSUMIDOR = 19`).
//   **BDPROCESSOS (59 colunas), reestruturada em 20/10/2026:**
//   `41 DOC JUSTIFICATIVA` · `42 PROXIMA COBRANÇA` · `43 QUARENTENA` ·
//   `44 MOTIVO` · `45 ENTRADA` · `46 SAÍDA` · `47 TROC. MARC.` ·
//   `48 CART. TROCA` · `49 DATA FIN.` · `50 APTONOTIF` · `51 PROCNOTIF` ·
//   `52 PUBLICADO` · `53 SOLICSANC` · `54 PROCSANC` · `55-57 EMBREVE1-3` ·
//   `58 STATUSFINAL`. Em Breve 4/5 foram removidas.
//   **Feito:** `config.js` com os 59 índices; `_dgContratoAbas` usa
//   `COL_PA_STATUSFINAL + 1`; `listarRecebimentos` sem `emBreve4/5`.
//   **Validado em 20/10/2026 12:14 (Apps Script):** `infra_abas` OK — 8 abas
//   com o mínimo de colunas; `infra_funcoes`, `infra_rotas`, `infra_cache` e
//   `ui_contratos` também OK. Push de 15 arquivos; versão de segurança 444;
//   backup remoto em `backup/SIGAS_2026-10-20_pre_C01_remote`.
//   **Observação:** `clasp run` indisponível (`NOT_FOUND`); validação feita pelo
//   editor. A conferência visual de `trocaMarca`, `cartaTroca` e `emBreve1` fica
//   para o primeiro teste do modal de recebimento (não bloqueia o contrato).
//
// - [x] **C02 — Autorização só no cliente.**
//   `obterEmailSessao` (`uteis.js`) devolvia `SESSAO_DESCONHECIDA` e a função continuava.
//   **Feito (20/10/2026):** `exigirSessao(token, nivel)` em `uteis.js`;
//   `FUNCOES_ESCRITA_COM_GUARD` no `config.js`; as 14 escritas de usuários,
//   licitados e fornecedores exigem `PERMISSAO_COLAB` antes de gravar;
//   CONVIDADO fica somente leitura; `alterarSenhaUsuario` é pré-login e aceita
//   token opcional da mesma conta. `testeSistema.js` v1.1 (AUTORIZACAO_SERVIDOR)
//   e `diagnosticos.js` v4.4 (`sess_guard`) cobrem token vazio/falso, hierarquia
//   de permissão, contrato estático das escritas e não-gravação com token inválido.
//   **Validado em 21/10/2026 (editor):** `validarTudoRapido` AUTORIZACAO_C02
//   32/32; CRUDs reais 5/5 (fornecedor), 4/4 (itens BDBR) e 3/3 (BDBRList);
//   `validarC02C04v2` fail-closed OK. O teste com uma sessão CONVIDADO real não
//   foi executado; a hierarquia e o fail-closed cobrem o mesmo guard. Se o
//   proprietário quiser, criar um usuário CONVIDADO de teste e repetir depois.
//   **Escrita normal:** validada pelos três CRUDs acima.
//
// - [x] **C03 — Manutenção destrutiva exposta sem token.**
//   `recalcularAgregadosTodos`, `repararValoresNfZerados`, `reparoGeralBdProcessosV2`,
//   `recalcularAgregadosCodigoUnico`, `repararFotosUrl`, `instalarTriggerLimpezaSessoes`,
//   `desinstalarTriggerLimpezaSessoes` e `limparSessoesMortas` eram invocáveis
//   via `google.script.run`.
//   **Feito (20/10/2026):** `exigirAdminManutencao(token)` (ADMIN) com dois
//   caminhos legítimos — token ADMIN **ou** execução no editor pelo proprietário
//   (`_editorDoProprietario()`, via `Session.getActiveUser()`/`getEffectiveUser()`
//   + `SIGAS_OWNER_EMAIL` em Script Properties). O trigger de faxina tem caminho
//   próprio (`_ehInvocacaoDeTrigger(e)` confere o `triggerUid` contra os
//   triggers reais). `FUNCOES_MANUTENCAO_COM_GUARD` no `config.js`;
//   `manut_guard` no diagnóstico; asserções em `testeSistema`.
//   **Validado em 21/10/2026 (editor):** `validarC02C04v2` confirma
//   `exigirAdminManutencao('')` negando e `exigirAdminManutencao(token ADMIN)`
//   aceitando; `validarTudoRapido` GUARDS_C03_C04 37/37; `manut_guard` 8/8.
//   A manutenção destrutiva real **não** foi executada (C42 deferido). O teste
//   de guarda agora é skipado no editor quando o bypass do proprietário está
//   ativo, para nunca rodar `recalcularAgregadosTodos` com token falso.
//   Se o proprietário **não** for ADMIN na aba LOGIN, rodar
//   `_configurarEmailProprietario()` 1x no editor.
//
// - [x] **C04 — Leituras sem token.**
//   `listarUsuarios`, `listarLogs`, `getLogOptions`, `listarFornecedores`,
//   `listarRegistrosLicitados`, `filtrarRegistrosLicitados`, `listarRecebimentos`,
//   `listarItensBR`, `listarBDBRList`, `obterRelatorioDiagnostico` e demais
//   leituras devolviam dados a qualquer visitante do Web App (`access: ANYONE`).
//   **Feito (20/10/2026):** as 18 leituras de `FUNCOES_LEITURA_COM_GUARD`
//   recebem `token` como último parâmetro e chamam `exigirLeitura(token)`;
//   sem sessão válida devolvem o **valor vazio** (fail-closed). Os 4 HTMLs de
//   módulo passaram a enviar `tokenAtual` nas 21 chamadas de leitura.
//   `obterRelatorioDiagnostico` agora é `(token, categoria)`.
//   **`buscarUsuario` deixou de devolver o hash da senha** e `obterDadosUsuario`
//   (enumeração de e-mail, sem autenticação) foi **removida** — ver C17.
//   Guardas: `leit_guard` + `html_guard` no diagnóstico, módulo
//   `GUARD_LEITURA_MANUTENCAO` no `testeSistema`, `auth_ciclo` (C44) e asserção
//   do caminho feliz de `obterDadosUsuarioFromToken`.
//   **Validado no servidor em 21/10/2026:** `validarC02C04v2` 21/21 (token real:
//   9 usuários, 465 fornecedores, sem hash, diagnóstico com 6 testes);
//   `validarConsultas` 18/18; `validarTudoRapido` 114/114; `auth_ciclo` OK.
//   **Menu confirmado em 21/10/2026:** login e menu abriram corretamente após o
//   C44. C04 fechado.
//
// - [x] **C44 — Recursão infinita no login/menu (regressão do C04).**
//   **Causa:** o commit `e978d83` trocou, em `obterDadosUsuarioFromToken`,
//   `buscarUsuario(sessao.email)` por `buscarUsuario(sessao.email, token)`.
//   Como `buscarUsuario` passou a chamar `exigirLeitura` → `exigirNivel` →
//   `exigirSessao` → `obterDadosUsuarioFromToken`, o caminho feliz entrou em
//   recursão até o timeout de 6 min. Token inválido/expirado retornava antes de
//   `buscarUsuario`, por isso os testes fail-closed passavam; o caminho feliz
//   não era exercitado.
//   **Correção (21/10/2026):** `_buscarUsuarioPorEmail(email)` interno, sem
//   guard, usado por `obterDadosUsuarioFromToken` e `obterMinhaFotoDataUrl`;
//   `buscarUsuario(email, token)` continua protegida e delega para ele.
//   `auth_ciclo` no diagnóstico, asserção do caminho feliz em
//   `testarAutorizacaoServidor` e skip seguro da manutenção destrutiva no
//   editor (para não rodar `recalcularAgregadosTodos` com token falso quando o
//   bypass do proprietário está ativo).
//   **Validado em 21/10/2026:** `auth_ciclo` OK; `validarC02C04v2` 21/21;
//   `validarTudoRapido` 114/114; `validarConsultas` 18/18; CRUDs 5/5, 4/4, 3/3;
//   **login + menu do Web App confirmados**; versão 448 (código) / 450 (docs)
//   em @445/@446.
//
// - [x] **C45 — Exposição de helpers de sessão, proprietário e teste (P0).**
//   `registrarSessao`, `configurarEmailProprietario`, `verificarSessaoAtiva`
//   (devolvia o token da sessão de qualquer e-mail) e `encerrarSessoesAnteriores`
//   (DoS) eram públicas no `google.script.run`; `_obterTokenTesteParaCrud` criava
//   sessão ADMIN/COLAB sem contexto; `_primeiroTokenAtivo` devolvia token ATIVA
//   sem validar expiração; e `testeAvatarCompleto`/`testeFotoDataUrl` liam dados
//   com esse token.
//   **Feito (21/10/2026):** `_registrarSessao`, `_configurarEmailProprietario`,
//   `_verificarSessaoAtiva` e `_encerrarSessoesAnteriores` privados;
//   `_podeRodarTestes()` (proprietário ou ADMIN); `_obterTokenTesteParaCrud`
//   exige `_podeRodarTestes()`; `_primeiroTokenAtivo` valida via `exigirSessao`;
//   os dois helpers de foto exigem `_podeRodarTestes()`. Regressão em
//   `testeSistema` v1.4: nomes públicos ausentes, helpers com guarda e sessão
//   expirada ignorada.
//   **Validado em 21/10/2026:** `validarTudoRapido` 117/117 (PARSERS 24;
//   SALDO_CANCELADO 13; AUTENTICACAO 8; AUTORIZACAO_C02 **45/45**;
//   GUARDS_C03_C04 27/27 — 10 asserções de runtime skipadas no editor para não
//   executar manutenção destrutiva); `validarCRUDFornecedor` 5/5 com teardown do
//   ID 482. Pontos de entrada permanentes em `testeSistema`: `validarTudoRapido`,
//   `validarAutorizacaoC02`, `validarConsultas`, `validarCRUDFornecedor`,
//   `validarCRUDItensBR` e `validarCRUDBDBRList`. Versão 452 em @445/@446.
//
// - [x] **C46 — Diagnósticos públicos que ainda leem dados (P0).**
//   `diagnosticarSistema`, `diagnosticarCardsRecebimento`,
//   `listarLancamentosPorCodigo` e `diagnosticarReferenciasDuplicadas` eram
//   públicos e abriam a planilha sem sessão.
//   **Feito (21/10/2026):** os quatro chamam `exigirLeitura(token)` antes de abrir
//   dados; `diagnosticarCardsRecebimento` foi dividido em wrapper público com
//   guard + `_diagnosticarCardsRecebimentoImpl` privada; o `_dtCards` do suite usa
//   a impl (a chamada externa já foi autorizada). Novo contrato
//   `FUNCOES_DIAGNOSTICO_COM_GUARD` no `config.js`; teste `diag_guard` no
//   diagnóstico (24 → 25) e módulo `DIAGNOSTICOS_C46` no `testeSistema` v1.5
//   (8 asserções).
//   **Validado em 21/10/2026:** `validarTudoRapido` 125/125 (PARSERS 24;
//   SALDO_CANCELADO 13; AUTENTICACAO 8; AUTORIZACAO_C02 45; GUARDS 27;
//   DIAGNOSTICOS_C46 8); `validarDiagnosticosC46` 3/3 e `diag_guard` 1/1.
//   Versão 453 em @445/@446.
//   **Decisão (21/10/2026):** manter o acesso atual (`USER_ACCESSING` +
//   compartilhamento da planilha). A troca para `USER_DEPLOYING` (planilha
//   privada) fica como projeto separado, condicionada a hardening do
//   `_emailDoUsuarioAtivo` (remover fallback para `Session.getEffectiveUser`),
//   guarda das funções de teste, proteção da rota de fotos e rate limit do login.
//
// - [x] **C05 — Credencial exposta em script externo (encerrado em 21/10/2026; revogação confirmada em 23/10/2026).**
//   **Feito (20/10/2026):** a credencial hardcoded foi removida do código.
//   **Feito (21/10/2026):** o CLI externo, `package.json`, `package-lock.json`,
//   `node_modules/`, a cópia em backup e as referências ao serviço foram
//   removidos. Busca por chave no workspace/Git: nenhuma; o Git nunca versionou
//   o CLI. O SIGAS não usa serviço externo de LLM.
//   **Confirmado em 23/10/2026:** o proprietário revogou a chave antiga no
//   provedor; nenhuma chave nova foi criada. C05 fechado.
//   Avaliar também o token de refresh de `.clasprc.json` se a pasta circulou.
//
// - [x] **C06 — Push inseguro (backup/node_modules/scripts externos).**
//   **Feito:** `.claspignore` (whitelist + exclusões) + `skipSubdirectories: true`.
//   **Confirmado em 20/10/2026:** `clasp status` envia exatamente 15 arquivos.
//   **Reforçado em 20/10/2026:** `verificar-escopo-clasp.ps1` automatiza a
//   conferência (exit 1 se a lista divergir) — é o guarda da regra R6.
//
// - [x] **C07 — Filtro de data desloca 1 dia.**
//   `mdlicitados.js:370-385`: `new Date('AAAA-MM-DD')` é UTC e, em `America/Sao_Paulo`,
//   cai no dia anterior.
//   **Feito (23/10/2026):** `_parseDataFiltroLocal()` faz o parse manual
//   (`new Date(ano, mes-1, dia)`) e aceita `DD/MM/AAAA`; usado em início e fim do
//   filtro. Regressão `FILTRO_DATA_C07` (4 asserções). **Aguarda validação no
//   editor.**
//
// - [x] **C08 — `registrarLog` com argumentos trocados.**
//   `mdlicitados.js` (`'ITEM BR'` como status) e (`'BDBRList'` como status).
//   **Feito (23/10/2026):** as duas exclusões gravam
//   `registrarLog(acao, ator, acesso, 'SUCESSO', detalhe, alteracao)`. Regressão
//   `LOGS_C08` (2 asserções). **Aguarda validação no editor.**
//
// - [~] **C42 — Agregados divergentes em BDPROCESSOS (6 de 12 corrigidas; reparo final preparado).**
//   `proc_agreg` falhou em 20/10/2026 nas linhas 89, 158, 205, 1093, 1109, 1256,
//   1595, 2002, 2092, 2779, 3039 e 3073.
//   A linha 1109 tinha `#REF!`; o erro foi substituído manualmente por `123456`,
//   valor que **continuava divergente** da soma real dos lançamentos (`4520`).
//   **Decisão (20/10/2026, superada em 21/10/2026):** não corrigir agora; os
//   dados seriam atualizados manualmente depois. `proc_agreg` permaneceu ativo
//   como detector e orientou as correções de 21/10.
//   **Simulação (21/10/2026 12:23, nada gravado):** 12 linhas confirmadas.
//   **Seguras para aplicar (6):** 205, 1109, 1256, 2092, 3039 e 3073.
//   **Aplicado em 21/10/2026 12:46:** as 6 seguras foram corrigidas com os
//   wrappers temporários `reparoC42Simular()`/`reparoC42Aplicar()` (removidos
//   após a validação); `proc_agreg` caiu de 12 para **6 ❌**. Nada além disso foi
//   gravado.
//   **Bloqueadas (6):** 89, 158, 1093, 1595, 2002 e 2779 — todas CANCELADO com
//   SALDO CANCELADO=0; o reparo geral gravaria pendências de 130 a 460970 em
//   linhas canceladas, conflitando com a decisão pendente sobre CANCELADO (P2).
//   **Semântica confirmada pelo proprietário (21/10/2026) e status novo decidido
//   (D1-D3, 23/10/2026):** entrega parcial seguida de cancelamento (fornecedor
//   faliu/desistiu etc.) é legítima — o status passa a ser **`SALDO CANCELADO`**
//   (novo, com card próprio) e a pendência zera; `CANCELADO` puro fica para o
//   cancelamento total (recebida=0). As 6 restantes **e as 7 linhas** já
//   CANCELADO com recebimento>0 e saldo>0 migram (D2 = SIM).
//   **Correção reescrita em 23/10/2026 (C47):** `cancelarSaldoPendenteBdProcessos`
//   (`mdlicitados.js`, simula por padrão, lista de códigos obrigatória) grava
//   `SALDO CANCELADO = QTD − recebida`, zera a pendência **e grava
//   `STATUS='SALDO CANCELADO'`**; se o saldo já estiver correto, padroniza só o
//   status (as 7 do D2); pula linhas com `recebida==0` (mantém CANCELADO) e avisa
//   divergência quando a col.QTDREC não bate com BDCAD-REC. Wrappers temporários
//   agora com **descoberta automática**: `_c42CodigosCandidatos()` varre
//   BDPROCESSOS por CANCELADO com recebimento parcial (restrito a
//   proprietário/ADMIN) e alimenta `reparoC42CanceladosSimular` /
//   `reparoC42CanceladosAplicar` (~13 candidatas esperadas: 6 do C42 + 7 já com
//   saldo).
//   **Executar no editor (23/10/2026):** `reparoC42CanceladosSimular()` → conferir
//   os logs `[SIM]` (uma linha por candidata, com QTD/recebida/saldo novo/status)
//   → aprovado, `reparoC42CanceladosAplicar()` → `diagnosticarSistema()`:
//   esperado `proc_agreg` **0 ❌**; `proc_regras` deve zerar "CANCELADO com
//   recebimento > 0" e reduzir "CANCELADO sem saldo" de 82 para 76, mantendo só
//   os casos legítimos. Depois **remover os 3 wrappers temporários**
//   (`reparoC42CanceladosSimular`, `reparoC42CanceladosAplicar`,
//   `_c42CodigosCandidatos`).
//   **Efeito nos cards:** a 3039 virou `EXCEDENTE` (SALDO CANCELADO=-13, clamp da
//   regra); o card Entregues caiu de 519 para 518 itens (391→390 OFs) e a OF
//   0348/2026 entrou em A∖B como `EXCEDENTE(1)`. **Decisão (23/10):** EXCEDENTE
//   **conta no card Entregues** (pedido efetivo 100% recebido e mais).
//   **Filtro por Código Único (v2.8, permanece):**
//   `reparoGeralBdProcessosV2(true, null, [codigos])` para simular e
//   `reparoGeralBdProcessosV2(false, null, [codigos])` para aplicar (3º parâmetro
//   opcional; as demais linhas são preservadas). Função em `mdlicitados.js`
//   (~linha 568). O botão Executar do editor não aceita parâmetros; para um
//   próximo lote, criar wrapper temporário como os usados em 21/10.
//   ⚠️ Com o C03, `reparoGeralBdProcessosV2` exige ADMIN ou editor.
//
// - [~] **C47 — Status `SALDO CANCELADO`, card próprio e EXCEDENTE em Entregues (P0).**
//   **Decisões do proprietário (23/10/2026):** **D1** card próprio "Saldo
//   Cancelado" (não conta em Entregues nem Cancelados); **D2 (SIM)** padronização
//   ampliada das 7 linhas extras; **D3 (SIM)** status pegajoso (pendência
//   negativa mantém o status + WARN no `proc_regras`); EXCEDENTE **conta no card
//   Entregues**.
//   **Feito (23/10/2026):** `_pendStatusSaldo` v2.9 com o ramo
//   `pend==0 && saldo>0 && rec>0 → SALDO CANCELADO`; helper `_statusTravado`
//   aplicado nos 3 pontos de trava (recalc geral, recalc por código, reparo) e no
//   `proc_agreg`; `proc_regras` com 3 checagens novas (SALDO CANCELADO sem saldo
//   / sem recebimento / pendência negativa); card no `moduloLicitados.html`
//   (HTML, `atualizarStatsRec`, badge `.saldo-cancelado`, filtro
//   `fRStatusEntrega`, PDF 6ª coluna) **com identidade visual própria**
//   (`.stat-card.saldo-cancel` — teal `#0e7490`, distinto do cinza de Cancelados;
//   badge na mesma família) e auditoria `_dtCards` espelhando;
//   `verificarPendEntregue` com `pn <= 0`. Contratos (R11):
//   `_dgContratoUi.moduloLicitados += statRecSaldoCancel`,
//   `_dgContratoFuncoes.manutencao += cancelarSaldoPendenteBdProcessos`,
//   `FUNCOES_MANUTENCAO_COM_GUARD` += `cancelarSaldoPendenteBdProcessos`.
//   Testes (R14): `REGRA_SALDO_CANCELADO` v1.7 — Cenário 4 espera SALDO
//   CANCELADO, Cenário 7 (EXCEDENTE prevalece sobre o saldo) e Cenário 8 (trava).
//   **Validar:** `validarTudoRapido()` + conferir os 6 cards no Web App.
//
// ## P1 — Funcional e segurança
//
// - [~] **C09 — Hash de senha sem sal + senha padrão repetida.**
//   `uteis.js`; literais `'123456'` em `mdusuarios.js`.
//   **Feito (23/10/2026, aguarda login real):** hash novo
//   `sha256$<32hex-salt>$<64hex>` (`_gerarHashComSal`), com sal gerado por
//   `Utilities.getUuid()`; `validarSenha` aceita o legado de 64 hex e
//   `_autenticarUsuario` **regrava com sal no próximo login**
//   (`_migrarSenhaSeLegada`, falha de escrita não bloqueia o login);
//   `salvarUsuario`, `resetarSenhaUsuario` e `alterarSenhaUsuario` já gravam com
//   sal. **Não houve reset em massa.** A senha padrão `123456` permanece, agora
//   com sal.
//   ⚠️ O hash não pode mais **sair** de `_autenticarUsuario` (regra R5).
//
// - [x] **C10 — Token de sessão previsível.**
//   `uteis.js` usava `Math.random()`.
//   **Feito (23/10/2026):** `gerarTokenSessao` e `_registrarSessao` usam
//   `Utilities.getUuid()`; o token continua com 64 hexadecimais. Regressão
//   `TOKEN_SESSAO_C10` (4 asserções). **Aguarda validação no editor.**
//
// - [~] **C11 — `SPREADSHEET_ID` calculado no escopo global.**
//   `config.js` usava `getActiveSpreadsheet()` no load; fora do editor/planilha
//   ativa o script quebrava (`NOT_FOUND` na leitura de storage).
//   **Feito (23/10/2026, em validação):** `_resolverSpreadsheetId()` com ordem
//   Script Property `SIGAS_SPREADSHEET_ID` → planilha ativa → container
//   `1T6GIs8z…` validado pela aba LOGIN; erro claro se nada resolver. Contrato
//   em `diagnosticos` v4.9 (`core/auth` + `fn_orfas`) e teste de regressão
//   `CONFIG_C11` na suíte v1.8. Efeito colateral desejado: habilita a execução
//   remota via API (ver "Canal de execução remota").
//   **Pendente:** `clasp push` + validação manual no editor (o canal remoto foi
//   descartado; GCP fora de escopo).
//
// - [x] **C12 — Sem `LockService` na geração de ID.**
//   `_gerarProximoId`, `salvarUsuario` (novo) e `confirmarRecebimento` usam `maxId + 1`.
//   **Feito (23/10/2026):** `_executarComLock(fn, timeoutMs)` (wrapper de
//   `LockService.getScriptLock`) envolve `salvarUsuario`, `confirmarRecebimento`,
//   `salvarItemBR` e `salvarItemBDBRList`; `_gerarProximoId` é chamado dentro do
//   lock, então leitura do máximo e `append` ficam atômicos. Se o lock não for
//   obtido, a função devolve `{sucesso:false}` com mensagem de espera. Regressão
//   `CONCORRENCIA_C12` (6 asserções no runtime). **Aguarda validação no editor.**
//
// - [x] **C13 — Sessões `ATIVA` órfãs nunca são expurgadas.**
//   `limparSessoesMortas` ignorava `ATIVA` incondicionalmente.
//   **Feito (23/10/2026):** a faxina chama `avaliarSessaoLinha`; sessão `ATIVA`
//   vencida é marcada como `EXPIRADA` por `_marcarSessaoExpirada` (e removida nas
//   execuções seguintes, após a retenção). Regressão `SESSOES_C13`
//   (4 asserções). **Aguarda validação no editor.**
//
// - [~] **C14 — Versões divergentes.**
//   **Unificado em 23/10/2026 (Lote A):** `diagnosticos` v4.10, `testeSistema`
//   v1.9, `config` V.1.11.0, `mdlicitados` v3.0, `uteis` v1.11, `mdusuarios` v2.7
//   e rodapés dos HTMLs (index v1.6, menu v2.6, licitados v2.7, usuarios v3.5,
//   fornecedores v1.3) iguais à tabela §4 do `Agents.js` (v5.19).
//   **Ação restante:** conferir após o push/validação no editor.
//
// - [x] **C15 — Fallback de DOM divergente.**
//   `moduloLicitados.html:5006-5026` recriava `modalAddItem` com `addItem`, mas o
//   contrato usa `addItemNo` e vários campos.
//   **Feito (23/10/2026):** o `init()` do fallback agora verifica
//   `recWorkspace` + `modalAddItem` reais; se existirem, chama `bindSafety()` e
//   retorna — o fallback antigo **não roda** no DOM real. Regressão
//   `FALLBACK_DOM_C15` (1 asserção). **Aguarda validação no editor.**
//
// - [~] **C16 — `innerHTML` com dados do servidor + token em `localStorage`.**
//   `exibirMsg` injetava `r.mensagem`/`e.message`; `escJs` não escapava `"` e é
//   usado dentro de `onclick="..."` (XSS armazenado via nome de usuário).
//   **Feito (23/10/2026, parte segura):** `exibirMsg` dos 4 HTMLs monta ícone +
//   `<span>` com `textContent` (sem concatenar `txt` em `innerHTML`); `escJs`
//   neutraliza `"` como `\x22` e quebras de linha. Regressão `XSS_C16`
//   (6 asserções). **Decisão do proprietário:** o token **permanece** em
//   `localStorage` (não migrar para `sessionStorage`). **Aguarda validação no
//   editor.**
//
// - [x] **C17 — `obterDadosUsuario(email)` sem autenticação.**
//   Permitia enumerar e-mails de qualquer conta. **Removido em 20/10/2026**
//   (não tinha chamador). `obterDadosUsuarioFromToken(token)` é o caminho oficial.
//   A função `buscarUsuario` agora exige sessão e **não devolve o hash** (regra R5).
//
// - [~] **C18 — Proxy de foto sem autenticação de aplicação (descontinuado).**
//   `config.js` (`?page=foto&id=...`) só validava a pasta no Drive.
//   **Feito (23/10/2026, decisão D5 "CONCORDO"):** a rota foi **removida** do
//   `doGet` e `_fotoBlobVazio` excluído; `_fotoUrlServivel` devolve o ID puro do
//   Drive; a UI já usava Data URL (`obterMinhaFotoDataUrl`,
//   `obterFotosDataUrls`, `obterFotoDataUrlPorId`) e `testeAvatarCompleto`
//   valida o padrão ID. Guardas: `infra_rotas` **proíbe** `page === 'foto'` e a
//   suíte v1.7 assere a ausência da rota. **Aguarda validação no editor** (ciclo
//   23/10).
//
// - [~] **C19 — `testeSistema.js` grava em produção.**
//   Cria fornecedor/item/lista reais e registra logs.
//   **Parcialmente tratado (20/10/2026):** `_obterTokenTesteParaCrud` agora
//   **registra** a sessão temporária em SESSOES (antes devolvia um token não
//   registrado, que o guard C02/C04 rejeitaria) e faz teardown.
//   **Avanço (23/10/2026, C48):** `testarSistemaCompleto`, `validarCRUDFornecedor`,
//   `validarCRUDItensBR` e `validarCRUDBDBRList` rodam contra uma **cópia
//   temporária** da planilha (`_executarComPlanilhaTemporaria`), que é descartada
//   no `finally`.
//   **Residual:** `testarCicloFornecedor`, `testarCicloItensBR` e
//   `testarCicloBDBRList` chamados **diretamente** no editor ainda gravam na
//   produção; não usar esses entry points crus.
//
// - [x] **C20 — Sem proteção contra força bruta (P0).**
//   `processarLogin`, `processarLoginForcado` e `alterarSenhaUsuario` comparavam
//   a senha sem limitar tentativas.
//   **Feito (21/10/2026):** contador por e-mail no `CacheService` com chave
//   hasheada (`LOGIN_MAX_TENTATIVAS=5`, janela de 15 min, bloqueio de 5 min,
//   TTL de 20 min); `LockService` no incremento; bloqueio antes de abrir a
//   planilha; limpeza no sucesso; bloqueio vencido recomeça a contagem; tentativas
//   bloqueadas não geram log por chamada (anti-flood). Regressão em
//   `testeSistema` v1.6: módulo `LOGIN_FORCA_BRUTA_C20` (16 asserções).
//   **Validado em 21/10/2026:** `validarTudoRapido` 141/141 (LOGIN_C20 16/16);
//   `validarLoginC20` 16/16; login real no menu confirmado. Versão 454 em
//   @445/@446.
//   **Residual:** o bloqueio é por e-mail; como o Apps Script não expõe IP de
//   forma confiável, um atacante que conheça o e-mail pode causar DoS temporário
//   de 5 min. Sem limite global para não permitir bloquear todos os logins.
//
// - [~] **C21 — `doGet` entregava HTML interno sem checar sessão.**
//   `config.js` servia `menu`, `usuarios`, `licitados`, `fornecedores` a qualquer um.
//   **Decisão do proprietário (23/10/2026): opção mais segura** — gate de sessão
//   no servidor.
//   **Feito (23/10/2026):** `PAGINAS_PROTEGIDAS` + gate `_tokenRotaValido(t)` no
//   `doGet` (validação **somente leitura** de SESSOES — sem ping de atividade,
//   fail-closed: vazio/inexistente/expirado → `_paginaLoginPadrao()`); token
//   passado por `?t=` em todas as navegações via helper `_urlPagina` (index,
//   menuPrincipal, licitados, usuarios, fornecedores) e **limpo do iframe ao
//   carregar** (`history.replaceState`). Guardas (R10/R15): `infra_rotas` exige
//   `_tokenRotaValido` no `doGet`; teste C21 no `testeSistema` v1.7
//   (`_tokenRotaValido('')=false`, inexistente=false, token real=true, `doGet`
//   sem `t` recusado).
//   **Pendente:** validação no editor + **NOVO DEPLOY da versão do Web App**
//   (o `doGet` mudou — sem isso o gate não vale em produção). **Residual
//   aceito:** a URL da aba principal mantém `?t=` enquanto estiver aberta (o
//   iframe limpa a própria URL; a sessão expõe o token até 20 min de inatividade
//   / 24 h de validade máxima).
//
// - [ ] **C39 — "Auton. Projetada" sem coluna de origem.**
//   O campo lia `emBreve5` (antiga coluna 57), removida na reestruturação. O modal e
//   o PDF ainda exibem "Auton. Projetada", agora vazio.
//   **Decisão do proprietário (D4, 23/10/2026):** o campo **permanece** no
//   modal/PDF; a implantação da coluna de origem será feita **posteriormente**.
//   **Ação (adiada):** criar a coluna nova (só no fim — R7) e apontar o campo.
//
// ## P2 — Desempenho e escala
//
// - [ ] **C22 — `getDataRange()` em todas as leituras.**
//   Abas grandes são lidas inteiras, inclusive para 1 registro.
//   **Ação:** `getRange(2,1,lastRow-1,lastCol)` e projeção das colunas usadas.
//
// - [ ] **C23 — `SpreadsheetApp.openById` repetido.**
//   **Ação:** cachear `Spreadsheet`/`Sheet` por execução.
//
// - [ ] **C24 — Busca linear por ID.**
//   `buscar*PorId` e `excluir*` varrem a aba toda.
//   **Ação:** índice em memória por execução ou `TextFinder`.
//
// - [ ] **C25 — Escritas célula a célula e O(n·m) no recebimento.**
//   `confirmarRecebimento` faz `appendRow` + `setValue` por item e varre `BDPROCESSOS`
//   para cada item.
//   **Ação:** `setValues` em lote e índice por `codigoUnico`.
//
// - [ ] **C26 — Ping de sessão grava a cada validação.**
//   `validarTokenSessao` lê `SESSOES` inteira e escreve `ULTIMA_ATIVIDADE` a cada chamada.
//   **Ação:** throttle de 1 min por token.
//   ⚠️ **Amplificado pelo C04 (20/10/2026):** agora **toda leitura** também passa
//   por `exigirLeitura` → `validarTokenSessao` → 1 escrita em SESSOES por leitura.
//   Com o watchdog (ping a cada ~20 s) somado às leituras de tela, a aba SESSOES
//   cresce mais rápido. Prioridade sobe.
//
// - [ ] **C27 — Cache limitado a 100 KB e pouco usado.**
//   `_cacheSet` descarta acima de 100 KB; `listarRegistrosLicitados`
//   não usa `_mapLicitacoes`.
//   **Ação:** revisar TTL, tamanho e pontos de uso; invalidar em escrita.
//
// - [ ] **C28 — `LOGS` sem expurgo.**
//   `listarLogs` devolve a aba inteira.
//   **Ação:** expurgo por idade + filtro/limite no servidor.
//
// - [ ] **C29 — Tabela sem paginação + CDNs sem SRI.**
//   `renderTabela` monta todo o HTML; libs vêm de CDN.
//   **Ação:** paginação/virtualização e SRI (ou bundle local).
//
// - [ ] **C30 — Dupla leitura no filtro por data.**
//   `filtrarRegistrosLicitados` chama `listarRegistrosLicitados` de novo.
//   **Ação:** filtrar a lista já carregada no cliente.
//
// - [x] **C40 — `infra_abas` valida só a quantidade de colunas.**
//   A reestruturação manteve 59 colunas, então o teste não detectava ordem/nomes.
//   **Feito (23/10/2026):** `_dgContratoAbas` ganhou `heads` (colunas críticas por
//   aba); `_dgNormCabecalho`/`_dgCabecalhoConfere` normalizam acentos e pontuação;
//   cabeçalho vazio **falha**; nome divergente na coluna crítica gera **warning**
//   (indício de deslocamento). Regressão `INFRA_ABAS_C40` (4 asserções).
//   **Ação no editor:** conferir os warnings de nome — se forem só diferenças
//   cosméticas, ajustar os `termos`; se indicarem deslocamento, corrigir a aba.
//   **Aguarda validação.**
//
// ## P3 — Governança e higiene
//
// - [ ] **C31 — `executeAs: USER_ACCESSING` + `access: ANYONE` + planilha compartilhada.**
//   Qualquer usuário edita a planilha direto, fora do SIGAS.
//   **Mitigação parcial (20/10/2026):** com C02/C03/C04, um visitante anônimo
//   não consegue mais ler nem escrever pelo Web App. **Ação restante:** revisar
//   o modelo de acesso e documentar.
//
// - [ ] **C32 — Sem `SheetProtection`.**
//   **Ação:** proteger `LOGIN.SENHA`, `LOGS` e colunas calculadas.
//
// - [x] **C33 — Credencial e backups na pasta.**
//   `.clasprc.json` e `backup/` estão no `.gitignore` (20/10/2026); a
//   credencial continua local de propósito e nunca deve ser versionada.
//
// - [x] **C34 — Artefatos Node no projeto.**
//   `package.json`, `package-lock.json`, `node_modules/` e o CLI externo foram
//   removidos em 21/10/2026 (C05). Não há dependência Node no projeto; o clasp é
//   global. As exclusões do `.claspignore` permanecem como defesa.
//
// - [ ] **C35 — Backups sem retenção.**
//   `backup/` está fora do Git, mas cresce sem expurgo; `testeSisitema.js` é
//   duplicado com erro de digitação.
//   **Ação:** política de retenção e remoção do duplicado.
//
// - [x] **C36 — Tabela de arquivos do `Agents.js` desatualizada.**
//   **Tratada em 23/10/2026 (Lote A):** §4 atualizada para as versões do ciclo
//   (`uteis` v1.11, `mdusuarios` v2.7, `mdlicitados` v3.0, `diagnosticos` v4.10,
//   `testeSistema` v1.10, `index` v1.6, `licitados` v2.7, `usuarios` v3.5,
//   `fornecedores` v1.3) e documento em v5.19.
//
// - [x] **C37 — Funções sem chamador.**
//   Em 21/10/2026 o `fn_orfas` listou 4: `obterEmailSessao`, `renovarSessao`,
//   `avaliarSessaoLinha` e `removerFotoUsuario`.
//   **Feito (23/10/2026):** `renovarSessao` e `removerFotoUsuario` foram
//   **removidas** do servidor; `obterEmailSessao` é usada por teste (mantida como
//   API); `avaliarSessaoLinha` era **falso positivo** (é chamada por
//   `validarTokenSessao`) e o scanner/diagnóstico foi ajustado. Contratos de
//   `config.js` (`FUNCOES_ESCRITA_COM_GUARD`) e `diagnosticos.js`
//   (`_dgContratoFuncoes`) atualizados. Regressão `FUNCOES_ORFAS_C37`
//   (3 asserções). **Aguarda validação no editor.**
//
// - [ ] **C38 — PDFs dependem de CDN e do logo no DOM.**
//   Sem `jspdf`/`autotable`, o botão falha; o logo é rasterizado do SVG da sidebar.
//   **Ação:** avaliar bundle local e fallback de logo.
//
// - [ ] **C41 — Novas colunas sem uso no sistema.**
//   `DOC JUSTIFICATIVA` (41) e `PROXIMA COBRANÇA` (42) existem na aba, mas não têm
//   campo/UI. **Ação:** confirmar se são manuais ou se precisam de tela/relatório.
//
// - [~] **C48 — Ambiente de testes isolado (cópia temporária da planilha).**
//   Pedido do proprietário (23/10/2026): clonar a planilha no Drive e rodar a
//   suíte **destrutiva** contra a cópia (gravações, exclusões, recebimento,
//   reparos), para validar o sistema de ponta a ponta sem tocar a produção.
//   **Implementado em 23/10/2026:**
//   1. `SPREADSHEET_ID` passou de `const` para `var` (permite re-apontar em
//      runtime; o C11 continua resolvendo no load).
//   2. `_executarComPlanilhaTemporaria(fn)` faz
//      `DriveApp.getFileById(SPREADSHEET_ID).makeCopy('SIGAS_TESTE_<ts>')`,
//      guarda o ID original em `_PLANILHA_TESTE_ORIGINAL_ID`, liga
//      `_MODO_PLANILHA_TEMPORARIA` e re-aponta `SPREADSHEET_ID`.
//   3. `testarSistemaCompleto`, `validarCRUDFornecedor`, `validarCRUDItensBR` e
//      `validarCRUDBDBRList` são os entry points isolados; no `finally` o ID de
//      produção é restaurado e a cópia vai para a lixeira (`setTrashed(true)`).
//      Se a cópia não puder ser criada, o relatório falha com
//      `ISOLAMENTO_C48`.
//   4. `CONFIG_C11` compara com `_PLANILHA_TESTE_ORIGINAL_ID` no modo temporário.
//   **Limite honesto:** Apps Script não simula cliques nem renderiza HTML — a
//   cópia cobre tudo que é **server-side** (dados, guardas, cálculos, PDF payload,
//   contratos). UI/render continua exigindo navegador logado.
//   **Riscos/conferir no editor:** a cópia contém dados reais (fica privada e é
//   descartada ao fim); planilha grande perto do limite de 6 min; permissão de
//   Drive para copiar. Regressão `ISOLAMENTO_C48` (5 asserções).
//
// ---
//
// ## Histórico de execução
//
// | Data | Agente | O que foi feito | Próximo |
// |---|---|---|---|
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | v1 criada; `.claspignore` + `skipSubdirectories`; regra §1.3 no `Agents.js`; espelho `sigasMemory.js` | C01 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C01 corrigido (`COL_LIC_CONSUMIDOR + 1`); falta validar no Apps Script | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | BDPROCESSOS realinhada (41/42, bloco +2, Em Breve 4/5 removidas); BDLICITAÇÕES conferida (20); payload ajustado | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C01 validado no Apps Script (infra_abas OK; push 15 arquivos; versão 444); diagnosticada falha proc_agreg em 12 linhas (C42) | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | Decisão: erros de dados (C42/avisos) deferidos para atualização manual; testes mantidos; foco em lógica/front-end | C02 |
// | 20/10/2026 | OpenCode / DeepSeek V4.1 Flash | C02 implementado: exigirSessao + FUNCOES_ESCRITA_COM_GUARD; 14 escritas protegidas; testeSistema v1.1 e diagnosticos v4.4 (sess_guard) | Validar C02 no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | Memória v3: tabela de **regras de não-regressão** (R1–R12) com guard automático para cada item corrigido | — |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | C04 implementado: 18 leituras com `exigirLeitura` (fail-closed); 21 chamadas de leitura nos HTMLs passaram a enviar `tokenAtual`; `buscarUsuario` sem hash; `obterDadosUsuario` removida (C17) | Validar C04 no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | C03 implementado: `exigirAdminManutencao` (token ADMIN ou editor/proprietário) + caminho de trigger; 8 manutenções protegidas | Validar C03 no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | Diagnóstico v4.5 (19→23 testes: `leit_guard`, `manut_guard`, `html_guard`); `testeSistema` v1.2 (GUARD_LEITURA_MANUTENCAO) | Validar no editor |
// | 20/10/2026 | OpenCode / MiniMax M3.1 Flash | C05: credencial do script externo removida do código (nunca esteve no histórico Git); C06 reforçado com `verificar-escopo-clasp.ps1` (15 arquivos confirmados) | C06; C42 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C44: diagnosticada recursão no login (`obterDadosUsuarioFromToken` → `buscarUsuario` → `exigirSessao`); corrigida com `_buscarUsuarioPorEmail`; `auth_ciclo`; skip seguro da manutenção no editor; versão 448 em @445/@446 | Confirmar menu Web App; C42/C05/P0 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | Validação: `validarTudoRapido` 114/114; `validarC02C04v2` 21/21; `validarConsultas` 18/18; CRUDs 5/5, 4/4, 3/3; C02/C03 marcados; C04 aguarda menu | Confirmar menu; retomar C42 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | Menu do Web App confirmado; C04 fechado; **R14** adicionada: todo bug corrigido ganha teste de regressão em `testeSistema.js` no mesmo ciclo | C42/C05/P0 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C45 (P0): `_registrarSessao` e `_configurarEmailProprietario` privados; `_podeRodarTestes`; `_primeiroTokenAtivo` valida expiração; guards em `_obterTokenTesteParaCrud` e nos helpers de foto; `testeSistema` v1.4 | Validar no editor |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C45 validado: `validarTudoRapido` 117/117 (AUTORIZACAO_C02 45/45; GUARDS 27/27 com 10 skips de runtime); `validarCRUDFornecedor` 5/5; pontos de entrada permanentes no `testeSistema`; C45 fechado; versão 452 em @445/@446 | C46 (diagnósticos públicos); C42/1109; C05 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C46 validado: `validarTudoRapido` 125/125 (DIAGNOSTICOS_C46 8/8); `validarDiagnosticosC46` 3/3; `diag_guard` 1/1; diagnósticos com `exigirLeitura`; C46 fechado; versão 453 em @445/@446; decisão de manter `USER_ACCESSING` + compartilhamento | C42/1109; C05 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C20 validado: `validarTudoRapido` 141/141 (LOGIN_C20 16/16); `validarLoginC20` 16/16; login real no menu; contador por e-mail + bloqueio de 5 min em login, login forçado e troca de senha; C20 fechado; versão 454 em @445/@446 | C42/1109; C05; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C05: CLI externo, `package*.json`, `node_modules` e cópia em backup removidos; nenhuma credencial no workspace/Git; referências ao serviço eliminadas | Validar C42; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C05 encerrado (projeto sem serviço externo de LLM); diagnóstico v4.7: `leit_guard` skipa o runtime fail-closed no editor e deixa de acusar falha falsa; `testeSistema` alinhado à v4.7 | Validar no editor; C42 (simular antes de aplicar); C18/C07 |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | C05: proprietário confirmou a revogação da chave antiga no OpenRouter; nenhuma chave nova criada; projeto sem dependência de LLM externo | Validar C47/C21/C18 no editor; C42 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | `leit_guard` v4.7 validado no editor (12:17, ✅ 18 leituras); C42 simulado (12:23 e 12:40, nada gravado): 12 linhas, 6 seguras (205/1109/1256/2092/3039/3073) e 6 CANCELADO com saldo 0 bloqueadas; reparo v2.8 aceita lista de Código Único; wrappers `reparoC42Simular`/`reparoC42Aplicar` para o editor | Aplicar só as 6 seguras; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | C42 aplicado nas 6 seguras (12:46): diagnóstico 12 → 6 ❌; 3039 virou EXCEDENTE (Entregues 519→518, OF 0348/2026 em A∖B); wrappers temporários removidos; nenhuma outra gravação | Módulo de cancelamento (6 restantes); decidir card de EXCEDENTE; C18/C07 |
// | 21/10/2026 | OpenCode / DeepSeek V4.1 Flash | Semântica de CANCELADO confirmada (entrega parcial + cancelamento → pendência 0); criada `cancelarSaldoPendenteBdProcessos` para gravar `SALDO CANCELADO = QTD − recebida` nas 6 linhas restantes, com simulação e wrappers temporários; nada gravado ainda | Rodar `reparoC42CanceladosSimular` e, conferido, `Aplicar`; depois `diagnosticarSistema` |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | Decisões do proprietário D1-D5: card **Saldo Cancelado** próprio; padronização ampliada (7 linhas extras); status **pegajoso**; "Auton. Projetada" permanece (C39 adiado); **proxy de foto descontinuado**; EXCEDENTE conta em Entregues | Implementar tudo no mesmo ciclo |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **C47**: `_pendStatusSaldo` v2.9 (ramo SALDO CANCELADO) + `_statusTravado` nos 3 recalculos/`proc_agreg`; `proc_regras` com 3 checagens; reparo C42 reescrito com descoberta automática `_c42CodigosCandidatos`; cards/filtro/badge/PDF/`_dtCards` com Saldo Cancelado e EXCEDENTE em Entregues | Validar no editor (reparo + `validarTudoRapido`) |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **C21**: gate `_tokenRotaValido` no `doGet` (`PAGINAS_PROTEGIDAS`, fail-closed) + `_paginaLoginPadrao`; `_urlPagina` nas navegações dos 5 HTMLs + strip `?t=` no iframe; **C18**: rota `?page=foto` e `_fotoBlobVazio` removidos, `_fotoUrlServivel` devolve ID, `infra_rotas` exige o gate e proíbe a foto | Validar + **novo deploy do Web App** |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | Suíte `testeSistema` v1.7 (Cenário 4/7/8 de status, módulo C21, sem rota de foto, diag v4.8); diagnóstico v4.8; config V.1.10.0 (contratos + `PAGINAS_PROTEGIDAS`); memória e `Agents.js` (v5.14, §2.2/§4, R15) atualizados; espelho regenerado | Rodar reparo C42, `validarTudoRapido`, deploy |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **Sessão pausada a pedido do proprietário** — tudo implementado, sem push e sem deploy; testes pendentes | Na volta: retomar pela sequência de validação (reparo C42 → diagnóstico → `validarTudoRapido` → remover wrappers → deploy) |
// | 23/10/2026 | OpenCode / MiMo V2.6 Flash | **Git/GitHub alinhado:** repo `Gestor79/Projeto-SIGAS` (privado) descoberto com 17 commits; `gh` CLI instalado/logado; ciclo commitado e pushado (`b67a5af..94f8bdc`, 13 arquivos); memória com seção "GitHub" | Manter: commit+push a cada ciclo; `clasp push` só após validação |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | Retomada: Git local estava 2 commits atrás (`pull --ff-only` → `ac33a82`); remoto do Apps Script conferido byte a byte e estava em `b67a5af` (ciclo C47/C21/C18 não publicado); card **Saldo Cancelado** ganhou identidade visual própria (`.stat-card.saldo-cancel`, teal `#0e7490`, badge na mesma família); espelho regenerado; **`clasp push` feito e conferido (15/15 arquivos idênticos ao remoto)** | Validar no editor: `reparoC42CanceladosSimular` → Aplicar → `diagnosticarSistema` → `validarTudoRapido`; remover wrappers; **novo deploy do Web App** |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | **C11**: `_resolverSpreadsheetId()` (property/ativa/container validado) para não quebrar no load fora do editor; `cancelarSaldoPendenteBdProcessos`/wrappers devolvem o detalhe no retorno; diag v4.9 (contrato + self-check) e suíte v1.8 (`CONFIG_C11`). Canal remoto testado e **descartado** (GCP fora de escopo por decisão do proprietário); validação segue manual no editor | Rodar `reparoC42CanceladosSimular` → Aplicar → `diagnosticarSistema` → `validarTudoRapido` (145) |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | Registrado o pedido **C48** (ambiente de testes isolado: cópia temporária da planilha + suíte destrutiva contra a cópia, com `try/finally` restaurando o ID de produção e descartando a cópia); ressalva registrada de que UI/cliques não são testáveis server-side | Implementar C48 em ciclo próprio |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Lote A implementado:** C07 (`_parseDataFiltroLocal`), C08 (status SUCESSO), C10 (UUID), C12 (`_executarComLock` em 4 escritas), C13 (faxina marca ATIVA vencida), C15 (fallback desligado no DOM real), C16-XSS (`textContent` + `escJs` com `\x22`), C37 (`renovarSessao`/`removerFotoUsuario` removidas; `fn_orfas` ajustado), C40 (`heads` + normalização de cabeçalho), C36/C14 (versões §4); **C09** (sal por usuário + migração no login) e **C48** (suíte destrutiva em cópia `SIGAS_TESTE_*` com `makeCopy`/`setTrashed`). Regressões somam 44 asserções novas; `testarSistemaCompleto` esperado **236/236** (`validarTudoRapido` 197). `node --check` OK e `verificar-escopo-clasp.ps1` OK (15 arquivos). | `clasp push`; validar no editor (189/189, C48, login C09, deploy C21) |
// | 23/10/2026 | OpenCode / DeepSeek V4.1 Flash | **Suíte validada no editor: `testarSistemaCompleto()` 236/236 em 90s** (cópia `SIGAS_TESTE_*` isolando CRUD; teardowns OK). Dois bugs **de teste** corrigidos: (1) `FUNCOES_ORFAS_C37` tratava o retorno estruturado de `_dtFnOrfas()` como string e abortava a suíte com `out.indexOf is not a function`; (2) `AUTORIZACAO_SERVIDOR` não seguia a delegação `_executarComLock` → `_...SemLock` e dava falso negativo em `salvarUsuario`, `confirmarRecebimento`, `salvarItemBR` e `salvarItemBDBRList`. `testeSistema` v1.10; runner temporário `?page=runner` removido do `config.js` (nunca commitado); **validadores no editor: `validarTudoRapido` 197/197 (PARSERS 29, SALDO_CANCELADO 21, AUTORIZACAO_C02 44, GUARDS 28, DIAGNOSTICOS_C46 8, LOGIN_C20 16, CONFIG_C11 4), `validarConsultas` 27/27, `validarDiagnosticosC46` 3/3 e `validarLoginC20` 16/16**. | Conferir lixeira (`SIGAS_TESTE_*`); login legado (C09); C42 simular → aplicar → **novo deploy** |
// | 25/10/2026 | OpenCode / MiMo V2.6 Flash | Retomada: `git pull` → `f05c40c` (workspace estava 5 commits atrás do GitHub); 15/15 arquivos conferidos byte a byte contra o editor (dif. só CRLF/LF). Comparativo dos diagnósticos (reparo aplicado × planilha revertida 24/10) provou que o reparo C47 funciona: proc_agreg 505→499, CANCELADO c/ recebimento 7→0, sem saldo 82→75, card Saldo Cancelado 0→1. `sess_guard` ❌ = **falso positivo** do scanner (C12 delegou as 4 escritas para `_...SemLock` que têm `exigirSessao`; o scanner só olha o `toString()` público) | Corrigir scanner `_dtSessGuard` (seguir delegação) |
// | 25/10/2026 | OpenCode / MiMo V2.6 Flash | **C49 — proprietário apontou que a regra C47 v2.9 estava ERRADA** (4 exemplos canônicos): o fator decisivo de CANCELADO/SALDO CANCELADO é o **STATUS EMPENHO** (COL_PA_STATUSEMP, col. 18), não a coluna SALDO CANCELADO. `_pendStatusSaldo` ganhou o 4º argumento; coluna vazia = empenho ainda não existe → fluxo normal; acento/maiúsculas normalizados (`_statusEmpenhoCancelado`). **Nenhum dado alterado** — as ~499 linhas ENTREGUE estavam certas, a régua é que estava errada | ✅ `clasp push` 15 arquivos (25/10 11:59:10) + validado no editor: **249/249**, v4.11, V.1.12.0, **proc_agreg 505→3**, simulação 7 candidatos com "STATUS EMPENHO → CANCELADO" | ✅ Reparo aplicado pelo proprietário (25/10 12:19, 7 linhas): **proc_agreg 505→0**, cards 2026 140/9/1, resumo diag 20✅/4⚠️/1❌ (só sess_guard) |
// | 25/10/2026 | OpenCode / MiMo V2.6 Flash | **Fase 1 do Ambiente de Testes** (`PROMPT_AMBIENTE_TESTES.md`, aprovada): catálogo de 23 casos com metadados; estados XFAIL/XPASSO/IGNORADO; `TESTES_MAPA_ERROS`; cobertura das 75 funções públicas com trava de regressão (44/75 = 59%, falta 31); relatório com tabela de casos + JSON copiável; suíte completa itera o catálogo; novo `validarCatalogoTestes()`. Validado localmente (harness Node: AMB-01 18/18; 1 erro real pego e corrigido: `registrarLog`) | ✅ Validado no editor (25/10 12:50): **267/267** em 48,3s, 23 casos ✅, JSON copiável OK |
// | 25/10/2026 | OpenCode / MiMo V2.6 Flash | **Lote "executar todos os passos"**: (1) **deploy @456** via `clasp deploy -i` no mesmo deployment ID — URL de produção inalterada (webfetch confirmou @455 servindo login Google antes); (2) scanner `_dtSessGuard` corrigido (segue delegação C12 → `_...SemLock`, remove comentários — fim do falso positivo); (3) wrappers C42 `reparoC42Cancelados*`/`_c42CodigosCandidatos` **removidos** do `mdlicitados.js`; (4) **cobertura 100%**: `testeSistema` v1.13 com 7 casos novos (SESS-02, TRIG-01 por inspeção de fonte, USER-01, FOTO-01, LIC-01, REC-01, MAN-01) + `obterEmailSessao` em AUT-01; `TESTES_COBERTURA_FALTA_MAX = 0`. Harness local: AMB-01 18/18, catálogo 30 casos, cobertura **75/75**. Agents v5.22 | ✅ `clasp push` 15/15 (25/10 13:28:45) + commit `2de1f77`; suíte no editor **329 asserções / 322 ✅ / 7 ❌** — cobertura 75/75, teardowns OK, 175s; as 7 falhas diagnosticadas no ciclo seguinte |
// | 25/10/2026 | OpenCode / MiMo V2.6 Flash | **testeSistema v1.14 — a suíte achou 2 BUGS REAIS** (R14): (1) `_fotoSniffMime` (uteis.js) — byte[] do Apps Script é **COM SINAL** (`0x89`→`-119`), sniff de PNG caía no fallback jpeg → avatar PNG servido como `data:image/jpeg`; fix `& 0xFF` (regra de `gerarHashSHA256`); (2) `diagnosticarReferenciasDuplicadas` (diagnosticos.js) — cabeçalho `REFERÊNCIA` acentuado não casava `indexOf('REFERENCIA')` e devolvia `{erro}`; fix: normaliza acento (NFD) + fallback `COL_FORN_*`. +3 correções de teste: input `'lixo_sem_id'` era ID válido por design (regex ≥10 chars); contrato real de código inexistente = `'❌ Nenhum Código Único… Nada foi gravado.'`; `_testesRodarCaso_` marca FALHOU com asserções falhosas (antes só exceção marcava). Validado local: node --check, harness AMB-01 18/18, 8 casos de sniff (assinado/unsigned) | ✅ `clasp push` 15/15 (13:58:06) + commit `6eaf573`; **suíte v1.14 VERDE no editor: 330/330, 0 falhas** (14:01, 224s — FOTO-01 16/16, MAN-01 6/6) |
// | 25/10/2026 | OpenCode / MiMo V2.6 Flash | **Diag 14:06 achou 2 falsos positivos → diagnosticos v4.13 + testeSistema v1.15 (R14)**: (1) `usr_integ` só aceitava hash LEGADO 64-hex e marcava como erro o formato NOVO do C09 `sha256$sal$hash` — que o login grava ao migrar (`_migrarSenhaSeLegada`; o dono logou no @456 e o hash "virou erro"); novo helper `_dgHashLoginValido` aceita os dois formatos (contrato do `validarSenha`). (2) `fn_orfas` não seguia a delegação C12 — `_uploadFotoParaDrive` é chamado por `_salvarUsuarioSemLock` (fora do contrato) e saía como órfã; agora anexa corpos `_...SemLock` + remove comentários (padrão do sess_guard). Confirmado em runtime: `sess_guard` ✅ (13 escritas), `proc_agreg` ✅ 100% C49, suíte exibe v4.x por prefixo. `obterEmailSessao` permanece como ÚNICA órfã legítima (C37, mantida p/ regressão AUT-01). Validação local: node --check, harness 18/18, 10 casos do hash/delegação | ✅ `clasp push` 15/15 (14:21:49, commits `e65d18f`→`634899c`) + **diag reexecutado no editor (v4.13, 14:24): 20✅/5⚠️/0❌** — exatamente o esperado. **FASE 1 ENCERRADA** (suíte 330/330 + diag 20/5/0). Aguardando decisão do dono sobre iniciar a Fase 2 |
//
// ## Definição de pronto (por item)
//
// - Código alterado e publicado em nova versão.
// - `diagnosticarSistema()` sem falhas (avisos justificados).
// - Fluxo afetado testado manualmente + PDF gerado quando aplicável.
// - Item marcado `[x]`, histórico atualizado, `sigasMemory.js` regenerado.
// - `Agents.js` e contratos de `diagnosticos.js` atualizados no mesmo ciclo.
// - **Guarda da regra de não-regressão correspondente ativa e passando.**
