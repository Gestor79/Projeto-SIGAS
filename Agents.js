// === INICIO DO AGENTS_SIGAS v5.24 ==========================================
//
// # SIGAS — Documento Mestre de Configuração, Arquitetura e Continuidade
//
// > Fonte de verdade do projeto. Este documento deve ser atualizado no mesmo
// > commit de qualquer mudança de regra, contrato, estrutura de dados, fluxo,
// > diagnóstico ou comportamento protegido.
// >
// > Regra de segurança: a IA deve consultar este documento antes de propor ou
// > aplicar alterações. Se houver conflito entre este documento, o código e
// > uma mensagem recente, a alteração não deve ser presumida: o conflito deve
// > ser identificado e confirmado pelo proprietário.
// > REGRA DE LEITURA: Você vai ler os anexos e textos enviados linha por linha,
// > caractere por caractere. Nunca vai deduzir ou imaginar nada, pois os backups
// > e cópias que envio dos arquivos são copiados diretamente do Apps Script — portanto,
// > são exatamente o código que está rodando naquele momento.
//
// --------------------------------------------------------------------------
//
// ## 0. Controle do documento
//
// - Projeto: SIGAS — Gestão de Aquisição e Suprimentos de insumos de saúde
// - Documento: AGENTS_SIGAS
// - Versão do documento: 5.24 - SUÍTE VERDE 330/330 + 2 FALSOS POSITIVOS DO
//   DIAG CORRIGIDOS (25/10/2026, R14): `testarSistemaCompleto()` v1.14 fechou
//   **330 asserções / 330 ✅ / 0 falhas** (Fase 1 validada no editor; FOTO-01
//   16/16 e MAN-01 6/6 confirmam os fixes de sniff assinado e cabeçalho
//   acentuado; `sess_guard` ✅ em runtime). O `diagnosticarSistema()` das
//   14:06 achou 2 falsos positivos novos, corrigidos em diagnosticos v4.13:
//   (1) `usr_integ` só aceitava o hash LEGADO (64 hex) e marcava como erro o
//   formato NOVO do C09 ('sha256$sal$hash') — que o próprio login grava ao
//   migrar (_migrarSenhaSeLegada), por isso o dono "virou erro" após logar no
//   app; helper `_dgHashLoginValido` aceita os dois formatos (contrato do
//   validarSenha). (2) `fn_orfas` não seguia a delegação C12: o chamador de
//   `_uploadFotoParaDrive` está em `_salvarUsuarioSemLock` (fora do contrato)
//   — agora anexa corpos `_...SemLock` e remove comentários (padrão do
//   sess_guard). testeSistema v1.15: regressões no DIAG-01 (hash C09 ×
//   legado × inválido + órfãs sem _uploadFotoParaDrive). Anterior: 5.23 -
//   A SUÍTE ACHOU 2 BUGS REAIS (25/10/2026, R14): testeSistema v1.14 fecha a
//   Fase 1. (1) uteis v1.12: _fotoSniffMime
//   normaliza o byte[] COM SINAL do Apps Script (& 0xFF) — 0x89 chegava como
//   -119 e o sniff de PNG caía no fallback jpeg (avatar PNG era servido como
//   data:image/jpeg; achado pelo FOTO-01). (2) diagnosticos v4.12:
//   diagnosticarReferenciasDuplicadas normaliza o acento do cabeçalho
//   ('REFERÊNCIA') e cai no fallback das constantes COL_FORN_* — antes
//   devolvia {erro} em vez do array (achado pelo MAN-01). +3 correções de
//   teste: input 'lixo_sem_id' era ID puro válido por design (regex ≥10
//   chars); contrato real de código inexistente é '❌ Nenhum Código Único…
//   Nada foi gravado.'; _testesRodarCaso_ passa a marcar FALHOU quando há
//   asserções falhosas (antes só exceção marcava). 1ª execução da suíte
//   v1.13 no editor: 329 asserções / 322 ✅ / 7 ❌ (13:32, 175s) — cobertura
//   75/75 e teardowns OK. Anterior: 5.22 - Cobertura 100% das 75 funções
//   (25/10/2026, Fase 1 encerrada): testeSistema v1.13 com 7 casos novos
//   (SESS-02 ciclo de sessão real; TRIG-01 triggers por INSPEÇÃO DE FONTE —
//   nunca executa instalar/desinstalarTriggerLimpezaSessoes, pois o gatilho é
//   do projeto e afetaria a produção; USER-01 CRUD de usuário; FOTO-01 ciclo
//   de foto no Drive com teardown; LIC-01 CRUD de recebidos [TESTE_AUTO];
//   REC-01 consultas de recebimento; MAN-01 manutenção só em SIMULAÇÃO).
//   TESTES_COBERTURA_FALTA_MAX = 0 (trava em 100%). Também: scanner
//   `sess_guard` corrigido (diagnosticos v4.11.1 — segue a delegação C12 →
//   `_...SemLock`, fim do falso positivo); wrappers C42
//   (`reparoC42Cancelados*`/`_c42CodigosCandidatos`) REMOVIDOS do
//   mdlicitados (reparo já aplicado e validado); produção republicada como
//   **@456** (mesmo deployment ID/URL; `clasp deploy -i`). Anterior: 5.21 -
//   Fase 1 do Ambiente de Testes (25/10/2026, plano
//   `PROMPT_AMBIENTE_TESTES.md` aprovado): testeSistema v1.12 com CATÁLOGO
//   de casos (metadados), estados XFAIL/XPASSO/IGNORADO, TESTES_MAPA_ERROS
//   (código→causa→correção→arquivo), trava de regressão de cobertura,
//   relatório com tabela de casos + JSON copiável e o validador
//   `validarCatalogoTestes()`; tudo dentro do testeSistema.js (escopo clasp
//   continua 15). Anterior: 5.20 - C49 (25/10/2026): STATUS EMPENHO (col. 18)
//   vira o fator decisivo de CANCELADO/SALDO CANCELADO em `_pendStatusSaldo`
//   (4º argumento); com o reparo aplicado (7 linhas, STATUS EMPENHO →
//   CANCELADO) o proc_agreg foi de 505 → 0. Diagnóstico v4.11,
//   testes v1.11→v1.12, config V.1.12.0. Anterior: 5.19 — suíte completa validada
//   no editor: 236/236 (23/10/2026), com dois bugs de teste corrigidos
//   (C37 e C02); runner temporário `?page=runner` removido. Lote A
//   (C07/C08/C10/C12/C13/C14/C15/C16-XSS/C36/C37/C40); C05 confirmado (chave OpenRouter revogada em
//   23/10/2026); C11 (SPREADSHEET_ID por Script Property + fallback validado);
//   canal remoto **descartado** (GCP fora de escopo — validação manual no
//   editor); C48 implementado (suíte isolada em cópia temporária da planilha);
//   C09 implementado (sal por usuário + migração no login);
//   C47/C21/C18 aguardam validação
// - Última revisão: 25/10/2026
// - Último ciclo técnico registrado: v1.13 - testes v1.13 (cobertura 75/75 =
//   100%; AMB-01 18/18 no harness local; aguarda `testarSistemaCompleto()` no
//   editor), Fase 1 validada no editor (267/267 em 48,3s, v1.12), C49 fechado
//   de ponta a ponta (reparo aplicado 25/10: proc_agreg 505→0, cards 2026
//   140/9/1), `sess_guard` com o scanner corrigido (falso positivo zerado),
//   produção **@456** (deploy via `clasp deploy -i`, mesma URL).
// - Idioma operacional: português brasileiro
// - Formato da versão Apps Script: arquivo somente com comentários de linha //
// - Política de atualização: não sobrescrever backups datados
//
// ### 0.1 Regra de prioridade
//
// 1. Segurança, legalidade e limitações reais da plataforma.
// 2. Regras de ouro e contratos deste documento.
// 3. Estado e decisões aprovadas do projeto.
// 4. Objetivo da tarefa atual.
// 5. Preferências de estilo e formato.
//
// Se duas instruções tiverem conflito, PARAR, registrar o conflito e pedir
// confirmação. Uma resposta da IA não altera este documento por conta própria.
//
// --------------------------------------------------------------------------
//
// ## 1. Contrato operacional para a IA
//
// Ao trabalhar neste projeto, a IA deve:
//
// 1. Ler as seções relevantes antes de alterar código.
// 2. Não inventar arquivos, funções, IDs, classes, colunas, rotas ou contratos.
// 3. Diferenciar claramente fato observado, inferência, hipótese e proposta.
// 4. Informar quando não tiver acesso ao arquivo, ao ambiente, ao deploy ou ao diagnóstico.
// 5. Procurar uma definição existente antes de criar outra.
// 6. Preservar blocos protegidos e restaurar somente a partir de backup verificável.
// 7. Não considerar uma regra esquecida só porque ela não aparece na mensagem mais recente.
// 8. Não alterar regra, decisão aprovada ou contrato sem autorização explícita.
// 9. Antes de uma alteração relevante, declarar: arquivos afetados, contratos afetados,
//    risco, validação e plano de rollback.
// 10. Depois de uma alteração, atualizar este documento no mesmo commit.
// 11. Em conversa longa, produzir um checkpoint de continuidade antes de prosseguir
//     se houver risco de perda de contexto.
// 12. Entregar código como bloco completo marcado ou arquivo inteiro — nunca como trecho isolado.
// 13. Ler sigasMemory.md (checklist viva) antes de iniciar qualquer correção e
//     atualizá-la no mesmo ciclo, marcando o ID corrigido e o próximo passo.
// 14. Manter sigasMemory.md e o espelho sigasMemory.js sincronizados: o .md é a
//     fonte canônica; o .js (comentários //) é o que viaja pelo clasp.
// 15. Não declarar um item corrigido sem validação real; se não puder validar,
//     registrar como pendente e explicar o que falta.
//
// ### 1.1 Protocolo de conflito
//
// Se a nova solicitação parecer contradizer uma regra ou decisão:
//
//   CONFLITO DETECTADO
//   Regra/decisão afetada:
//   Instrução nova:
//   Consequência técnica:
//   Opções possíveis:
//   Confirmação necessária: sim
//
// ### 1.2 Protocolo de continuidade
//
// Quando a conversa ficar longa, quando um resumo for solicitado ou quando houver
// dúvida sobre o estado, gerar:
//
//   CHECKPOINT DE CONTINUIDADE
//   Versão do documento:
//   Objetivo atual:
//   Regras ativas relevantes:
//   Arquivos e versões:
//   Decisões aprovadas:
//   Hipóteses ainda não confirmadas:
//   Pendências:
//   Riscos/pontos frágeis:
//   Última validação executada:
//   Próxima ação segura:
//   Informações que podem ter sido perdidas:
//
// ### 1.3 Memória de correções (obrigatória)
//
// A memória viva do projeto é o arquivo `sigasMemory.md` (fonte canônica).
// O espelho `sigasMemory.js` contém o mesmo conteúdo em comentários `//` e é o
// arquivo que viaja no clasp, porque o Apps Script não aceita `.md`.
//
// Regras:
//
// 1. Antes de qualquer correção, ler `sigasMemory.md`. Se ele não existir
//    (ex.: após um `clasp pull` limpo), usar `sigasMemory.js` como fonte e
//    recriar o `.md` removendo o prefixo `// ` de cada linha.
// 2. Antes de editar, declarar os itens do checklist que serão tocados.
// 3. Depois da correção validada, marcar `[x]` no item, registrar data/agente
//    no histórico e atualizar o "próximo passo".
// 4. Regenerar `sigasMemory.js` no mesmo ciclo (mesmo conteúdo, linha a linha,
//    prefixado com `// `). Nunca editar o espelho manualmente.
// 5. Se a correção mudar função, aba, coluna, rota, ID ou contrato, atualizar
//    também `diagnosticos.js` e este documento no mesmo commit.
// 6. Item sem validação real permanece pendente; não marcar por suposição.
// 7. R14: todo bug corrigido ganha um teste de regressão em `testeSistema.js`
//    no mesmo ciclo. Se o fluxo não for executável no editor (ex.: manutenção
//    destrutiva), documentar o motivo e cobrir por diagnóstico/contrato; nunca
//    publicar a correção sem teste.
//
// --------------------------------------------------------------------------
//
// ## 2. Estado atual do sistema
//
// ### 2.1 O que o sistema faz hoje
//
// SIGAS é um sistema 100% Google:
//
// - Backend: Google Apps Script V8.
// - Banco: Google Sheets.
// - Frontend: HtmlService em IFRAME.
// - Login por e-mail/senha com três papéis.
// - Autorização server-side em três camadas (C02/C03/C04, 20/10/2026):
//   escritas (exigirSessao + PERMISSAO_COLAB), leituras (exigirLeitura,
//   fail-closed) e manutenções destrutivas (exigirAdminManutencao: token ADMIN
//   ou execução no editor pelo proprietário). O Web App é access:ANYONE —
//   o guard de leitura é o que impede a exposição da planilha.
// - Nenhum hash de senha sai do servidor; obterDadosUsuario(email) removida.
// - Sessão v2.1: timeout configurado por TIMEOUT_INATIVIDADE_MINUTOS=20,
//   validade de 24h, uma sessão ativa com autocura, modal de permanência de 20s,
//   watchdog v2.6 e faxina diária às 05h.
// - Foto de usuário: crop quadrado 320x320 no navegador; coluna FOTO guarda ID
//   do Drive; exibição sempre por Data URL via google.script.run.
// - Menu por papel.
// - Módulo Usuários: CRUD, logs, PDF, PDF diagnóstico e console do diagnóstico
//   (v3.12, opção B — permanece até fechar o dialog).
// - Módulo Licitados: Recebidos, Itens (BDBR + BDBRList), Recebimento, cards,
//   filtros, PDFs e regras de saldo/CANCELADO.
// - Módulo Fornecedores: CRUD operativo, filtro dinâmico, modal de detalhes e
//   PDF proporcional de 11 colunas.
// - DIAGNOSTICOS Suite v4.8: 25 testes; PDF com tabelas estruturadas ordenadas
//   FALHA -> AVISO -> OK; auditoria de cards v2.9 (EXCEDENTE em Entregues +
//   card Saldo Cancelado); leitura de HTML via
//   getRawContent() (sem Apps Script API); `diag_guard` (C46); `infra_rotas`
//   exige o gate C21 e proíbe a rota de foto (C18).
//
// ### 2.2 Fila atual
//
// - P0 (dados, em validação): C42 + C47 + **C49** — **6 de 12 linhas do C42
//   corrigidas** em 21/10/2026 12:46 (205, 1109, 1256, 2092, 3039, 3073); `proc_agreg`
//   caiu de 12 para **6 ❌**. Em 23/10/2026 o proprietário decidiu (D1-D3): status
//   novo **SALDO CANCELADO** com **card próprio**; padronização ampliada (D2); e a
//   trava é **pegajosa** (D3): CANCELADO e SALDO CANCELADO nunca são
//   sobrescritos, e pendência negativa mantém o status com WARN no
//   `proc_regras`. `cancelarSaldoPendenteBdProcessos` foi reescrito (grava
//   STATUS=SALDO CANCELADO **e STATUS EMPENHO=CANCELADO desde o C49**, padroniza
//   só-status quando o saldo já está correto, pula recebida==0 mantendo CANCELADO,
//   avisa divergência col.QTDREC sem lançamentos); wrappers com descoberta
//   automática `_c42CodigosCandidatos()`. EXCEDENTE passou a contar no card
//   Entregues (decisão do proprietário).
//   ⚠️ **C49 (25/10/2026, correção da regra C47):** o proprietário apontou que a
//   v2.9 estava ERRADA: derivava CANCELADO/SALDO CANCELADO da coluna SALDO
//   CANCELADO e classificava ~499 linhas históricas ENTREGUE como SALDO
//   CANCELADO (proc_agreg ❌). A regra corrigida usa o **STATUS EMPENHO**
//   (COL_PA_STATUSEMP, col. 18) como fator decisivo, com os 4 exemplos
//   canônicos: (1) empenho VALIDO + saldo 20 + recebida 80 + pend 0 →
//   ENTREGUE; (2) empenho CANCELADO + recebida 80 → SALDO CANCELADO (pend
//   zera); (3) empenho VALIDO + tudo recebido → ENTREGUE; (4) empenho VALIDO +
//   falta 20 → PENDENTE. Coluna vazia = empenho ainda não existe → fluxo
//   normal. **Nenhum dado muda** — só a régua. Planilha revertida pelo
//   proprietário para 24/10/2026 (reparo C47 desfeito nos dados; reaplicar
//   após publicar o C49).
// - P0 (validado em 21/10/2026): C02/C03/C04 — guards server-side + C44.
//   Evidências: validarTudoRapido 117/117; validarConsultas 18/18; CRUDs 5/5,
//   4/4, 3/3; login/menu confirmados.
// - P0 (fechado em 21/10/2026): C45 — helpers de sessão/proprietário/teste
//   privados; AUTORIZACAO_C02 45/45 e GUARDS_C03_C04 27/27 (10 skips de runtime
//   no editor); validarCRUDFornecedor 5/5; versão 452 em @445/@446.
// - P0 (fechado em 21/10/2026): C46 — diagnósticos que leem dados
//   (`diagnosticarSistema`, `listarLancamentosPorCodigo`,
//   `diagnosticarCardsRecebimento`, `diagnosticarReferenciasDuplicadas`)
//   passaram a exigir `exigirLeitura(token)`; wrapper/impl de cards; contrato
//   `FUNCOES_DIAGNOSTICO_COM_GUARD`; `diag_guard` 1/1. Evidências:
//   validarTudoRapido 125/125 (DIAGNOSTICOS_C46 8/8); validarDiagnosticosC46 3/3;
//   versão 453 em @445/@446.
// - P0 (fechado em 21/10/2026): C20 — contador de falhas por e-mail no
//   CacheService (5 tentativas/15 min, bloqueio de 5 min, TTL 20 min) em
//   `processarLogin`, `processarLoginForcado` e `alterarSenhaUsuario`;
//   chave hasheada, LockService e limpeza no sucesso. Evidências:
//   validarTudoRapido 141/141 (LOGIN_C20 16/16); validarLoginC20 16/16;
//   login real no menu; versão 454 em @445/@446.
//   Residual: bloqueio por e-mail permite DoS temporário de uma conta
//   conhecida; sem IP confiável no Apps Script e sem limite global.
// - Próximo P0 (validação no editor, 23/10): rodar `reparoC42CanceladosSimular()`
//   e conferir os logs `[SIM]` (descoberta automática ~13 candidatas), depois
//   `reparoC42CanceladosAplicar()`; em seguida `diagnosticarSistema` deve dar
//   proc_agreg 0 ❌; então remover os wrappers temporários
//   (`reparoC42Cancelados*` e `_c42CodigosCandidatos`).
// - Próximo P0 (deploy): C21 mudou o `doGet` — exige **novo deploy da versão do
//   Web App** para o gate valer na produção; validar antes com /dev.
// - P0 (implementado em 23/10/2026, aguarda validação no editor): C18 — rota
//   `?page=foto` removida do doGet;
//   `_fotoBlobVazio` excluído; `_fotoUrlServivel` devolve o ID puro; exibição
//   via Data URL (que era já o padrão da UI); `infra_rotas` e a suíte de testes
//   inverteram a asserção (rota agora PROIBIDA).
// - P0 (decisão registrada, 23/10): C21 — gate `_tokenRotaValido(t)` em
//   `PAGINAS_PROTEGIDAS` (menu/usuarios/licitados/fornecedores), fail-closed
//   para o login; token por `?t=` em todas as navegações (helper `_urlPagina`)
//   + strip da URL no iframe (history.replaceState). Residual aceito: a URL da
//   aba principal mantém `?t=` enquanto estiver aberta (TTL da sessão limita).
// - P0 (decisão registrada, 23/10): C39 — campo "Auton. Projetada" PERMANECE no
//   modal/PDF; a implantação da coluna de origem será feita posteriormente.
// - Lote A (implementado em 23/10/2026, aguarda validação no editor): C07
//   `_parseDataFiltroLocal` (data local no filtro); C08 status `SUCESSO` nos
//   logs de exclusão; C10 token/ID de sessão via `Utilities.getUuid`; C12
//   `_executarComLock` em `salvarUsuario`, `confirmarRecebimento`,
//   `salvarItemBR` e `salvarItemBDBRList` (ID gerado dentro do lock); C13
//   faxina marca sessão ATIVA vencida como EXPIRADA; C15 fallback de DOM só
//   roda sem `recWorkspace`/`modalAddItem` reais; C16-XSS `exibirMsg` com
//   `textContent` e `escJs` neutralizando `"`; C37 `renovarSessao` e
//   `removerFotoUsuario` removidas e `fn_orfas` ajustado; C40 cabeçalhos
//   críticos com warning de deslocamento. **C09** (sal por usuário + migração
//   no login) e **C48** (suíte destrutiva em cópia temporária da planilha).
//   Testes: 44 asserções novas; suíte total **236 asserções**, aprovada
//   236/236 no editor em 23/10/2026 (as duas falhas restantes eram dos próprios
//   testes: C37 lia retorno estruturado como string e C02 não seguia a
//   delegação `_executarComLock` → `_...SemLock`).
// - Backlog de arquitetura: trocar `USER_ACCESSING` por `USER_DEPLOYING` para
//   deixar a planilha privada. Decisão de 21/10: manter o acesso atual por ora;
//   a troca exige hardening do `_emailDoUsuarioAtivo`, das funções de teste, do
//   gate de rotas e rate limit do login. Ver C46 na memória.
// - P1: investigar linhas 2092/3073 com listarLancamentosPorCodigo.
// - P2: semântica de CANCELADO DECIDIDA (21-23/10, CORRIGIDA EM C49 25/10):
//   CANCELADO = empenho CANCELADO + recebida 0; SALDO CANCELADO = empenho
//   CANCELADO + recebimento parcial (status novo, card próprio, trava pegajosa).
//   O fator decisivo é o STATUS EMPENHO (col. 18) — saldo cancelado > 0 com
//   empenho VALIDO NÃO muda o status (fica ENTREGUE).
// - Criar módulo de cancelamento: SALDO CANCELADO + recalcularAgregadosCodigoUnico;
//   caso 0115/2026.
// - Processos a Cobrar e Agendamento de Entrega: tabs 1/3 de fornecedores.
// - Telas completas de Licitações, Processos e OFs.
// - Módulo Notificações e Sanções.
// - Decidir saneamento das referências duplicadas em BDFORNECEDORES (linhas 409/415/430).
// - Normalização opcional de fotos legadas não quadradas.
// - Avaliar cache de fornecedores quando a base crescer.
//
// ### 2.3 Decisões recentes
//
// - Aparência atual dos cards de estatísticas está CONGELADA.
// - Higienização de "lixos" está suspensa; remover somente com prova de fn_orfas
//   e decisão pontual.
// - RECEBER-BINDING-PATCH foi removido pelo proprietário.
// - Restauração de Recebimento deve ser somente verbatim de backup; nunca
//   reconstruir HTML de memória.
// - Console do diagnóstico: OPÇÃO B (12/10) — permanece aberto até fechar o
//   dialog; limpeza no evento nativo 'close' do <dialog>.
// - Leitura de HTML server: APENAS via getRawContent() (Apps Script API não
//   habilitada no projeto GCP Padrão).
// - Reestruturação de BDPROCESSOS (20/10/2026): DOC JUSTIFICATIVA (41) e
//   PROXIMA COBRANÇA (42) no meio; bloco seguinte +2; Em Breve 4/5 removidas.
//   "Auton. Projetada" ficou sem coluna de origem (pendência C39).
// - Acesso (21/10/2026): manter `USER_ACCESSING` + compartilhamento da planilha.
//   A troca para `USER_DEPLOYING` (planilha privada) fica no backlog de
//   arquitetura e exige hardening do `_emailDoUsuarioAtivo`, das funções de
//   teste, do gate de rotas e do login.
// - Decisões do proprietário (23/10/2026): **D1** card próprio "Saldo
//   Cancelado"; **D2 (SIM)** padronização ampliada das 7 linhas extras;
//   **D3 (SIM)** status pegajoso (trava); **D4** campo "Auton. Projetada"
//   permanece — implantação da coluna depois (C39 aberto); **D5** descontinuar
//   o proxy de foto (C18 fechado, Data URL). EXCEDENTE conta no card Entregues.
// - Cards de Recebimento (23/10): seis — SOLICITADOS (OFs-Itens), Entregues
//   (ENTREGUE + EXCEDENTE), Pendentes, Cancelados, **Saldo Cancelado**,
//   Fornecedores (mesma contagem no PDF e na auditoria `_dtCards`).
// - C09 (23/10/2026): sal por usuário no próprio campo SENHA
//   (`sha256$<salt>$<hash>`), hash legado de 64 hex aceito e regravado no
//   próximo login. **Sem reset em massa**; a senha padrão `123456` permanece,
//   agora com sal.
// - C16 (23/10/2026): manter o token em `localStorage` (decisão do
//   proprietário); a correção foi só de XSS (`textContent`/`escJs`).
// - C42 (23/10/2026): **nunca aplicar sem simulação prévia** e autorização do
//   proprietário. Reparo APLICADO e validado em 25/10 (proc_agreg 505→0 via
//   C49); os wrappers `reparoC42Cancelados*` foram REMOVIDOS. O fluxo vigente
//   para cancelamento de saldo é `cancelarSaldoPendenteBdProcessos(true, tok,
//   codigos)` (simulação) → `false` (gravação), com lista de códigos obrigatória.
// - C48 (23/10/2026): a suíte destrutiva roda em **cópia temporária** da
//   planilha (`SIGAS_TESTE_*`), com restauração do ID e `setTrashed` no
//   `finally`. Funções `testarCiclo*` chamadas diretamente ainda são residuais
//   de C19.
//
// --------------------------------------------------------------------------
//
// ## 3. Arquitetura e execução
//
// ### 3.1 Tecnologias e bibliotecas
//
// - Apps Script V8, LockService, CacheService, PropertiesService.
// - Uma planilha com sete abas; COL_* são índices posicionais.
// - HTMLs com jQuery 3.7.1, Select2 4.1, jsPDF 2.5.1, autoTable 3.8.1,
//   Font Awesome 6.5.1 e Poppins.
// - Entrada: doGet(e) com ?page=login|menu|usuarios|licitados|fornecedores;
//   as páginas internas exigem `?t=<token>` (gate C21, fail-closed) e não há
//   mais rota de foto (C18 removido; exibição via Data URL).
// - /dev reflete alterações para teste; /exec exige nova versão após salvar.
//
// ### 3.2 Manutenção disponível
//
// ⚠️ Desde 20/10/2026 (C03) as manutenções DESTRUTIVAS exigem ADMIN:
//    um token de sessão ADMIN **ou** a execução no editor do Apps Script pelo
//    proprietário. Se o proprietário não for ADMIN na aba LOGIN, rode
//    _configurarEmailProprietario() uma vez no editor.
//
//   reparoGeralBdProcessosV2(true|false)  // simula por padrão
//   cancelarSaldoPendenteBdProcessos(sim, tok, codigos)  // C47/C49: lista de códigos obrigatória
//   recalcularAgregadosTodos()
//   repararValoresNfZerados()
//   limparSessoesMortas()                  // também é o handler do trigger
//   instalarTriggerLimpezaSessoes()        // executar uma vez
//   desinstalarTriggerLimpezaSessoes()
//   repararFotosUrl()                      // executar uma vez
//   _configurarEmailProprietario()         // executar uma vez (só se precisar)
//   diagnosticarSistema([categoria])
//   diagnosticarCardsRecebimento(ano)
//   testeFotoDataUrl()
//   listarLancamentosPorCodigo(cod)        // somente leitura
//   diagnosticarReferenciasDuplicadas()    // somente leitura
//
// ⚠️ `diagnosticarFotoAtual()` NÃO EXISTE no código (divergência do doc antigo).
//
// ### 3.3 Pós-deploy obrigatório
//
// 1. Publicar nova versão.
// 2. Executar testarSistemaCompleto() e obter ZERO FALHA.
// 3. Executar diagnosticarSistema() e obter ZERO FALHA.
// 4. Executar diagnosticarCardsRecebimento(ano).
// 5. Fazer Ctrl+F5.
// 6. Verificar console sem Uncaught.
// 7. Executar fumaça do fluxo alterado.
// 8. Gerar PDF do módulo alterado.
// 9. Gerar PDF Diagnóstico.
// 10. Testar, conforme escopo: login; Usuários; PDFs de logs e diagnóstico;
//    Licitados; editar/armazenar/receber; PDFs; avatar/foto; Fornecedores;
//    adicionar/editar/detalhes/filtrar/PDF/excluir; logs de fornecedor.
//
// --------------------------------------------------------------------------
//
// ## 4. Mapa de arquivos e responsabilidades
//
// | Arquivo                | Versão viva              | Responsabilidade                                              |
// |------------------------|--------------------------|---------------------------------------------------------------|
// | CONFIG.GS              | v1.12                    | Constantes, índices, rotas (gate C21 via PAGINAS_PROTEGIDAS, sem rota de foto), ID_PASTA_FOTOS_DRIVE, BDFORNECEDORES 11 cols, contratos de guard (FUNCOES_ESCRITA/LEITURA/MANUTENCAO_COM_GUARD); C11: SPREADSHEET_ID por Script Property + fallback validado. VERSAO_SISTEMA V.1.12.0 (C49). |
// | UTEIS.GS               | v1.12                    | Globais únicas, hash (C09: sal por usuário `sha256$salt$hash` + migração do legado), sessões (C10: UUID; C13: faxina marca ATIVA vencida), `_executarComLock` (C12), logs, login, helpers Drive/foto (C18: exibição via Data URL; v1.12: _fotoSniffMime normaliza byte[] COM SINAL com & 0xFF — sniff de PNG funcionava errado no runtime), reparo de fotos, AUTORIZAÇÃO (exigirSessao/exigirLeitura/exigirAdminManutencao/exigirNivel) e gate de rota `_tokenRotaValido` (C21). |
// | MDUSUARIOS.GS          | v2.7                     | CRUD de usuários (C09: senha com sal; C12: lock), foto, exclusão com lixeira, logs e opções de log. Leituras com exigirLeitura(token). |
// | MDLICITADOS.GS         | v3.1                     | Helpers _str, _numBR, _codKey, _pendStatusSaldo (C49: STATUS EMPENHO col. 18 decide CANCELADO/SALDO CANCELADO; 4º argumento) + _statusEmpenhoCancelado + _statusTravado, CRUD, recálculo, reparos (C42 com descoberta), cache e Recebimento (trava R9 no status); C07 data local no filtro; C08 status SUCESSO nos logs; C12 lock nas escritas com ID. Leituras com exigirLeitura(token); manutenção com exigirAdminManutencao(token). |
// | MDFORNECEDORES.GS      | v1.0                     | CRUD exclusivo da tela; grava somente BDFORNECEDORES e LOGS. Leituras com exigirLeitura(token). |
// | DIAGNOSTICOS.GS        | v4.13                    | Suite de 25 testes, contratos, leitura de HTML, payload tabela, cards e PDF; somente leitura; diag_guard (C46); infra_rotas exige C21 e proíbe rota de foto (C18); self-check do SPREADSHEET_ID (C11); C40 confere cabeçalhos críticos (warning de deslocamento); C49: proc_agreg repassa STATUS EMPENHO à régua e proc_regras avisa status cancelado sem empenho marcado / empenho cancelado com status comum. v4.12: diagnosticarReferenciasDuplicadas normaliza acento do cabeçalho + fallback COL_FORN_*. v4.13: usr_integ aceita hash C09 (_dgHashLoginValido) e fn_orfas segue delegação _...SemLock; scanner sess_guard segue a delegação C12 (fim do falso positivo). |
// | index.html             | v1.6                     | Login, modal de sessão, senhas, anti-loop, successState e navegação com ?t=token (C21). |
// | menuPrincipal.html     | v2.6                     | Menu por papel, watchdog v2.6, avatar Data URL, card Fornecedores e navegação com ?t=token + strip (C21). |
// | moduloUsuarios.html    | v3.5 / w2.6 / PDF v3.12  | CRUD, logs, PDFs, fotos, watchdog, relatório diagnóstico + CONSOLE DO DIAGNÓSTICO (v3.12 opção B) e navegação com ?t=token + strip (C21). |
// | moduloLicitados.html   | v2.7 / w2.6              | Cinco abas, Recebimento restaurado, PDFs (6 cards: + Saldo Cancelado, EXCEDENTE em Entregues), loader guard, restore idempotente, watchdog e navegação com ?t=token + strip (C21). |
// | moduloFornecedores.html| v1.3 / w2.6              | Três tabs, cadastro operativo, cache local, modais, filtro, PDF de 11 colunas, watchdog e navegação com ?t=token + strip (C21). |
// | AGENTS.GS              | documento (v5.24)        | Somente comentários de linha; não usar /* ... */. |
// | SIGASMEMORY.MD         | memória viva (v5)        | Checklist de correções + REGRAS DE NÃO-REGRESSÃO (R1-R15); fonte canônica. Não é enviado pelo clasp (extensão .md). |
// | SIGASMEMORY.JS         | espelho da memória (v5)  | Mesmo conteúdo do .md em comentários //; é o arquivo que viaja no clasp. Gerar com gerar-espelho-memoria.ps1. |
// | TESTESISTEMA.GS        | v1.15                    | Suíte de testes: parsers (C09), regra de saldo + trava (C47/C49: 4 exemplos canônicos do proprietário com STATUS EMPENHO), autorização (escritas, leituras, manutenção, diagnósticos), gate C21, rota de foto removida (C18), força bruta no login, CONFIG_C11 (C11), Lote A (C07/C08/C10/C12/C13/C15/C16/C37/C40), isolamento C48 (cópia temporária), CATÁLOGO de 30 casos (Fase 1, cobertura 75/75 com trava em 100%, XFAIL/XPASSO/IGNORADO, TESTES_MAPA_ERROS) e regressão por bug (R14 — v1.14: 2 bugs reais; v1.15: regressões dos falsos positivos do diag: hash C09 e órfãs via _...SemLock). Rodar no editor (canal @HEAD + devMode descartado). |
// | (fora do push)         | —                        | .claspignore, .clasp.json, verificar-escopo-clasp.ps1, gerar-espelho-memoria.ps1, backup/**, README.md, .clasprc.json. |
//
// ### 4.1 Regra de definição única
//
// - Escopo global ou usado por dois ou mais módulos: UTEIS.
// - Escopo de uma tela: arquivo do módulo.
// - Antes de criar função, pesquisar o projeto inteiro.
// - Não duplicar _str, _numBR, _codKey, _pendStatusSaldo, obterParametrosSessao
//   ou diagnósticos.
//
// --------------------------------------------------------------------------
//
// ## 5. Fluxos protegidos
//
// ### 5.1 Login e sessão
//
// processarLogin -> hash -> autocura -> token novo -> log -> salvarToken -> menu.
//
// Watchdog v2.6: calibração por obterParametrosSessao; interação chama ping/
// validarToken a cada pelo menos 20s; heartbeat de 60s; modal de aviso em
// timeout-20s; ausência de clique encerra e redireciona para login?expired=1;
// falha inicial exibe "Sessão expirada"; núcleos chamam window.sigasSessaoExpirada.
//
// ### 5.2 Fotos
//
// Fluxo oficial:
//
// 1. Input de até 2 MB.
// 2. Canvas com crop quadrado 320x320, bias 0.35, JPEG .85 e preview WYSIWYG.
// 3. salvarUsuario(10 args).
// 4. _uploadFotoParaDrive grava ID puro em FOTO, manda antiga para lixeira e
//    recusa upload vazio.
// 5. Leitura por obterFotosDataUrls, obterMinhaFotoDataUrl ou obterFotoDataUrlPorId.
// 6. Renderização com object-fit: cover e object-position inline.
//
// Nunca apontar <img> para /exec, lh3, drive/uc ou thumbnail. MIME deve ser
// identificado por magic bytes; não confiar em getContentType() de thumbnail.
//
// ### 5.3 Usuários, Licitados e Fornecedores
//
// - Usuários: autoria via exigirSessao(token, PERMISSAO_COLAB); CONVIDADO não
//   acessa o módulo. obterEmailSessao(token) é só log/legado e NÃO autoriza.
// - C02: as 14 escritas de usuários/licitados/fornecedores chamam
//   exigirSessao(token, PERMISSAO_COLAB) antes de qualquer gravação.
//   FUNCOES_ESCRITA_COM_GUARD (CONFIG) é o contrato verificado por
//   testeSistema.js e diagnosticos.js (sess_guard).
//   alterarSenhaUsuario é pré-login: valida a senha atual e, se receber token,
//   exige que ele pertença ao mesmo e-mail.
// - C04: as 18 leituras de FUNCOES_LEITURA_COM_GUARD recebem token como último
//   parâmetro e chamam exigirLeitura(token). Sem sessão válida devolvem VAZIO
//   (fail-closed). Os HTMLs passam tokenAtual (ver html_guard).
// - C03: as manutenções destrutivas de FUNCOES_MANUTENCAO_COM_GUARD exigem
//   exigirAdminManutencao(token) — token ADMIN OU execução no editor pelo
//   proprietário (_editorDoProprietario). O trigger de faxina tem caminho
//   próprio (_ehInvocacaoDeTrigger, confere triggerUid real).
// - C04/C17: NENHUMA função devolve o hash da senha. Só _autenticarUsuario
//   compara a senha. buscarUsuario exige sessão e devolve o registro público.
//   obterDadosUsuario(email) foi REMOVIDA (enumerava e-mails sem autenticação).
// - C44: obterDadosUsuarioFromToken NÃO chama leitura protegida; usa a busca
//   interna _buscarUsuarioPorEmail. auth_ciclo no diagnóstico + asserção do
//   caminho feliz no testeSistema impedem a volta da recursão no login/menu.
// - Licitados: saldo, pendência e status ENTREGUE/PENDENTE/EXCEDENTE/CANCELADO;
//   CANCELADO é pegajoso.
// - Fornecedores: listarFornecedores carrega allFornecedores; filtro com debounce
//   de 300 ms; detalhes leem o cache local por design de acesso instantâneo; PDF
//   possui 11 colunas com larguras proporcionais aos pesos x usableW.
//
// ### 5.4 Diagnóstico e PDF
//
// Testes retornam {status,msg,detalhes} e nunca gravam.
//
// Extensão obrigatória:
//
// - Aba nova -> _dgContratoAbas.
// - Função nova -> _dgContratoFuncoes.
// - Regra nova -> novo objeto em _dgSuite().
// - Tabela nova no PDF -> payload tabela no retorno do teste.
//
// O servidor monta {titulo, notas[], head[], widths[], body[][]}; limite de 40
// por grupo com linha (+ N ... ver Logger). O cliente apenas renderiza/sanitiza,
// em ordem FALHA -> AVISO -> OK, usando pesoOrd com guarda de undefined. Bullets
// somente para testes sem tabela.
//
// ### 5.5 Console do diagnóstico (v3.12)
//
// - Abre dentro do <dialog id="confgDiag"> ao clicar em "PDF - Diagnóstico do Sistema".
// - Exibe cronômetro visível e dump linha a linha dos 19 testes.
// - FALHA/AVISO mostram até 5 detalhes indentados.
// - OPÇÃO B (12/10): console permanece aberto até fechar o dialog; limpeza no
//   evento nativo 'close' do <dialog>.
// - IDs contratados em ui_contratos: diagConsoleWrap, diagConsole, diagConsoleClock.
// - Payload server inclui campo suite (v4.3) exibido na meta do PDF.
//
// --------------------------------------------------------------------------
//
// ## 6. Banco e contratos de dados
//
// - LOGIN (6): ID, USUARIO, EMAIL, SENHA(hash), PERMISSAO, FOTO(ID Drive ou vazio).
// - LOGS (7).
// - SESSOES (7).
// - BDCAD-REC (14).
// - BDPROCESSOS (59): 0-40 núcleo/recebimento; 41 DOC JUSTIFICATIVA;
//   42 PROXIMA COBRANÇA; 43 QUARENTENA; 44 MOTIVO; 45 ENTRADA; 46 SAÍDA;
//   47 TROC. MARC.; 48 CART. TROCA; 49 DATA FIN.; 50 APTONOTIF;
//   51 PROCNOTIF; 52 PUBLICADO; 53 SOLICSANC; 54 PROCSANC;
//   55-57 EMBREVE1-3; 58 STATUSFINAL. Em Breve 4/5 removidas em 20/10/2026.
// - BDLICITAÇÕES (20).
// - BDFORNECEDORES (11): ID, FORNECEDOR, REFERENCIA, E-MAIL, E-MAIL ALT, CONTATO,
//   FONE1, CONTATO2, FONE2, SITE, OBS.
//
// ### 6.1 Contratos críticos
//
// 1. COL_* é posicional: coluna nova somente no fim. Inserção no meio (ex.:
//    BDPROCESSOS 41/42 em 20/10/2026) exige deslocar todos os COL_* seguintes,
//    o payload e os contratos no mesmo ciclo.
// 2. Alterar uma coluna exige ajustar CONFIG, módulos, diagnósticos e deploy no mesmo ciclo.
// 3. Zeros à esquerda de CODIGO UNICO são significativos; usar _codKey exata.
// 4. Há aproximadamente 1,19 mil linhas sem Nº OF fora do fluxo por design.
// 5. Cards RECEBIDOS e RECEBIMENTO usam bases de ano diferentes: lançamento x processo.
// 6. REFERENCIA de BDFORNECEDORES é chave de mapeamento para OFs; há duplicadas
//    conhecidas nas linhas 409/415/430.
// 7. BDPROCESSOS linha 1109 possui #REF! manual conhecido e deve ser corrigido na
//    planilha antes do reparo destrutivo.
// 8. Contrato de PDF diagnóstico tabela exige ajuste servidor e cliente no mesmo deploy;
//    larguras A4 paisagem devem somar 287.
//
// --------------------------------------------------------------------------
//
// ## 7. Regras de ouro
//
// 1. Uma definição única por escopo; pesquisar antes de duplicar.
// 2. Colunas novas somente no fim e CONFIG no mesmo deploy.
// 3. Blocos com marcadores INÍCIO/FINAL devem ser substituídos inteiros; nunca mesclar.
// 4. /exec exige nova versão após save; /dev é para teste.
// 5. Diagnóstico centralizado em DIAGNOSTICOS.GS; não copiar para outros arquivos.
// 6. Fotos sempre por Data URL via google.script.run.
// 7. MIME de foto por magic bytes.
// 8. Upload deve gerar JPEG quadrado 320 no cliente e rejeitar base64 vazio no servidor.
// 9. Arquivos de anotação usam somente comentários //; blocos /* */ são proibidos.
// 10. Toda função, aba ou regra nova entra nos contratos da Suite no mesmo commit.
// 11. Entrega de código: bloco completo marcado ou arquivo inteiro; nunca trecho.
// 12. Ordenação por status/peso usa guarda de undefined; nunca map[x] || N quando zero é válido.
// 13. Backups são datados e nunca sobrescritos: backup/SIGAS_AAAA-MM-DD_desc.txt.
// 14. Toda colagem de bloco exige validação dos IDs críticos antes de publicar.
// 15. Emenda de <script> deve conferir })(); -> </script> -> marcadores -> <script>.
// 16. Restauração de HTML somente verbatim de backup; nunca reconstruir IDs/classes de memória.
// 17. Qualquer mudança em Recebimento exige fumaça completa do fluxo.
// 18. Não ativar Apps Script API para ler HTML; usar somente
//     HtmlService.createTemplateFromFile(nome).getRawContent().
// 19. R14: todo bug corrigido ganha teste de regressão em `testeSistema.js`
//     no mesmo ciclo; se o fluxo não for executável no editor, cobrir por
//     diagnóstico/contrato e registrar o motivo. Nunca publicar sem teste.
//
// --------------------------------------------------------------------------
//
// ## 8. Pontos frágeis e não regressão
//
// - Zeros à esquerda em CODIGO UNICO.
// - Sessões: não editar datas manualmente.
// - Cards com bases de ano diferentes.
// - Fotos em IFRAME sandbox: /exec, Drive e thumbnails quebram; Data URL é o canal oficial.
// - getThumbnail() pode atrasar ou retornar octet-stream; usar magic bytes e fallback getBlob().
// - Incidente real de upload de 0 bytes: manter guards de decode, teste fotos_saude,
//   avatar/preview com limite 400000.
// - Fotos legadas não quadradas dependem de object-fit: cover e object-position: center 30%.
// - Rota ?page=foto foi REMOVIDA (C18, 23/10): exibição é via Data URL; qualquer
//   reintrodução da rota é regressão (guard `infra_rotas` + suíte de testes).
// - Páginas internas do Web App exigem `?t=<token>` (C21): não retirar o gate do
//   doGet nem o helper `_urlPagina` dos HTMLs; a URL pode manter `?t=` na aba
//   (residual aceito) e o iframe limpa a própria URL ao carregar.
// - Não remover onerror do avatar nem window.aplicarAvatarTopo.
// - PDF WinAnsi: emojis e símbolos podem quebrar; usar pdfTextoSeguro().
// - MDFORNECEDORES e DIAGNOSTICOS dependem das colunas COL_FORN_EMAIL...COL_FORN_OBS
//   de CONFIG v1.9.
// - PDF de fornecedores deve ocupar 100% da largura útil; usar pesos x usableW.
// - PDF diagnóstico deve manter tabela, caps, linha de omissão e ordem por pesoOrd.
// - infra_rotas inspeciona doGet.toString() e cria templates dos HTMLs; renomear
//   arquivo/rota exige atualizar contrato.
// - Modal de detalhes de fornecedores usa cache local por design; não trocar por
//   chamada server por clique.
// - Recebimento é bloco HTML único sensível a colagem; nunca fatiar.
// - RECEBER-RESTORE v2.5.2 só cria DOM ausente e é idempotente; removê-lo elimina
//   a rede de segurança.
// - Dialog confgDiag: console do diagnóstico ligado ao evento nativo 'close' — não
//   remover o listener sem substituí-lo.
//
// --------------------------------------------------------------------------
//
// ## 9. Performance e segurança
//
// ### Performance
//
// - CacheService para listagens de recebimentos/registros, TTL de 3–5 minutos e
//   invalidação em writes.
// - Batch único em recalcularAgregadosCodigoUnico.
// - Uma leitura de getDataRange por função.
// - SESSOES/LOGS: ler somente últimas N linhas.
// - PropertiesService para dados quase estáticos.
// - Avaliar cache do mapa de fotos acima de 20 fotos.
// - Avaliar cache de fornecedores para bases maiores que aproximadamente 200 linhas;
//   base atual tinha 464.
//
// ### Segurança
//
// - Sal/pepper no SHA-256. (PENDENTE — C09)
// - Guard server-side com exigirSessao (token + usuário + permissão) em todas as
//   escritas; validarTokenSessao continua sendo a base, inclusive em fotos.
// - C04: guard server-side nas LEITURAS (exigirLeitura) — fail-closed, sem
//   sessão o chamador recebe vazio, nunca dados. O Web App é access:ANYONE,
//   então o guard de leitura é o que impede a exposição da planilha.
// - C03: guard server-side nas MANUTENÇÕES destrutivas (exigirAdminManutencao):
//   token ADMIN ou execução no editor pelo proprietário.
// - Nenhum hash de senha sai do servidor: só _autenticarUsuario compara a
//   senha; buscarUsuario devolve o registro público e exige sessão.
// - Anti-força-bruta com janela móvel por e-mail: 5 falhas/15 min, bloqueio de
//   5 min; cobre login, login forçado e troca de senha. (C20)
// - Rotação de token ao alterar senha ou permissão. (PENDENTE — C09)
// - SheetProtection em LOGS e SESSOES. (PENDENTE — C32)
// - Nunca registrar senha ou token.
// - Whitelist em doGet.
// - Rota de foto valida a pasta-mãe antes de servir.
// - Nenhum CLI externo, `package*.json` ou `node_modules/` no projeto (C05);
//   a chave antiga do OpenRouter foi revogada em 23/10/2026 e nenhuma nova foi
//   criada; o SIGAS não usa serviço externo de LLM. Escopo do push travado por
//   .claspignore + verificar-escopo-clasp.ps1 (C06).
// - C44: caminho de autenticação não chama leitura protegida; usa a busca
//   interna _buscarUsuarioPorEmail; guard auth_ciclo no diagnóstico.
// - Regras de não-regressão: sigasMemory.md §"REGRAS DE NÃO-REGRESSÃO" (R1–R14).
//   R14: todo bug corrigido ganha teste de regressão em testeSistema.js.
//
// --------------------------------------------------------------------------
//
// ## 10. Histórico recente e incidentes
//
// - 01/10: v2.6/v2.7; _codKey exata; CANCELADO com trava; fim de duplicadas.
// - 02/10: saneamento UTEIS x MDUSUARIOS; sessões v2.0/v2.1; watchdog v2; index v1.4.
// - 04/10: DIAGNOSTICOS v3.0->v3.2.
// - 05/10: foto de usuário; CONFIG v1.7; UTEIS v1.9; MDUSUARIOS v2.6; usuários v3.3;
//   watchdog v2.6; DIAGNOSTICOS v3.3; Fornecedores.
// - 06/10: DIAGNOSTICOS v3.6->v3.9; payload genérico tabela; client v3.9/v3.10;
//   módulo Fornecedores.
// - 07/10: incidente de Recebimento: bloco perdido em colagem, medições DOM em
//   contexto errado e reconstrução com IDs/classes inventados.
// - 08/10: DIAGNOSTICOS v4.0 com 19 testes; Recebimento restaurado verbatim; loader
//   guard e restore idempotente; ciclo validado.
// - 09/10: DIAGNOSTICOS v4.1->v4.2 — DENY-list de built-ins JS no scanner
//   chamadas_html (eliminando falso-positivos do LOADER GUARD); chamadores
//   server->server via toString() no fn_orfas; msg curta; adição dos IDs do dialog
//   (btnAbrirConfig, confgDiag, btnFecharConfig) ao contrato ui_contratos.
// - 12/10: DIAGNOSTICOS v4.3 + client v3.12 — console do diagnóstico dentro do
//   dialog confgDiag (OPÇÃO B: permanece aberto até fechar o dialog; limpeza no
//   evento nativo 'close'); meta do PDF com campo suite (v4.3).
// - 12a/10: consolidação estrutural do moduloUsuarios.html — CSS do console
//   reposicionado como <style> próprio antes de </head> (removido o lixo
//   sintático `< !--` malformado e o </style> órfão). Zero mudança funcional.
// - 20/10: C01 validado (infra_abas OK); C02 implementado — exigirSessao +
//   FUNCOES_ESCRITA_COM_GUARD, 14 escritas protegidas, testeSistema v1.1
//   (AUTORIZACAO_SERVIDOR) e diagnosticos v4.4 (sess_guard).
// - 20/10: C03/C04/C05 + reforço do C06 — exigirLeitura (18 leituras, fail-closed)
//   e exigirAdminManutencao (8 manutenções, com caminho de trigger e de editor);
//   buscarUsuario deixou de devolver o hash; obterDadosUsuario removida (C17);
//   21 chamadas de leitura nos HTMLs passaram a enviar tokenAtual;
//   diagnosticos v4.5 (19→23 testes: leit_guard, manut_guard, html_guard);
//   testeSistema v1.2 (GUARD_LEITURA_MANUTENCAO); credencial do script externo
//   removida do código; verificar-escopo-clasp.ps1 e gerar-espelho-memoria.ps1 local;
//   sigasMemory v3 com a tabela de REGRAS DE NÃO-REGRESSÃO (R1–R12).
// - 21/10: C44 — regressão do C04 no login/menu (obterDadosUsuarioFromToken →
//   buscarUsuario → exigirLeitura → exigirSessao → obterDadosUsuarioFromToken).
//   Corrigida com _buscarUsuarioPorEmail interno; auth_ciclo e asserção do
//   caminho feliz no testeSistema; skip seguro da manutenção destrutiva no editor.
// - 21/10: C02/C03/C04 validados — validarTudoRapido 114/114; validarC02C04v2
//   21/21; validarConsultas 18/18; CRUDs 5/5, 4/4, 3/3; login/menu confirmados;
//   versão 448 (código) / 450 (docs) em @445/@446; sigasMemory v4 e R14.
// - 21/10: C45 (P0) - _registrarSessao, _configurarEmailProprietario,
//   _verificarSessaoAtiva e _encerrarSessoesAnteriores privados; _podeRodarTestes;
//   _primeiroTokenAtivo valida expiração/permissão; guards em
//   _obterTokenTesteParaCrud e nos helpers de foto; testeSistema v1.4.
//   Validado: validarTudoRapido 117/117 (AUTORIZACAO_C02 45/45; GUARDS 27/27 com
//   10 skips de runtime) e validarCRUDFornecedor 5/5; pontos de entrada
//   permanentes no testeSistema; versão 452 em @445/@446.
// - 21/10: C46 (P0) - diagnosticarSistema, diagnosticarCardsRecebimento,
//   listarLancamentosPorCodigo e diagnosticarReferenciasDuplicadas passaram a
//   exigir exigirLeitura(token); wrapper público + impl privada de cards;
//   contrato FUNCOES_DIAGNOSTICO_COM_GUARD; diag_guard no suite (25 testes);
//   testeSistema v1.5 (DIAGNOSTICOS_C46). Validado: validarTudoRapido 125/125,
//   validarDiagnosticosC46 3/3, diag_guard 1/1; versão 453 em @445/@446.
// - 21/10: C20 (P0) - processarLogin, processarLoginForcado e
//   alterarSenhaUsuario passaram a usar contador de falhas por e-mail no
//   CacheService (5/15 min, bloqueio de 5 min, TTL 20 min), chave hasheada,
//   LockService, bloqueio antes da planilha e limpeza no sucesso. Regressão:
//   testeSistema v1.6 (LOGIN_FORCA_BRUTA_C20, 16 asserções). Validado:
//   validarTudoRapido 141/141, validarLoginC20 16/16, login real no menu;
//   versão 454 em @445/@446.
// - 21/10: C05 (encerrado) - CLI externo, package.json, package-lock.json,
//   node_modules/ e a cópia em backup foram removidos, assim como as
//   referências ao serviço; nenhuma credencial no workspace e o Git nunca
//   versionou o CLI. O SIGAS não usa serviço externo de LLM.
//   23/10: o proprietário confirmou a revogação da chave antiga no OpenRouter;
//   nenhuma chave nova foi criada.
// - 21/10: diagnóstico v4.7 - `leit_guard` deixou de acusar falha falsa no
//   editor: o runtime fail-closed é skipado quando o proprietário está ativo
//   (design do C03/C04) e continua coberto pelo `testeSistema` no Web App.
//   Validado no editor (12:17): 18 leituras, tudo OK.
// - 21/10: C42 simulado (12:23) - 12 linhas confirmadas; 6 seguras e 6
//   CANCELADO com saldo 0 bloqueadas; `reparoGeralBdProcessosV2` v2.8 passou a
//   aceitar lista de Código Único (3º parâmetro) para aplicar só as aprovadas.
//   Nada foi gravado.
// - 21/10: C42 aplicado (12:46) - as 6 linhas seguras foram corrigidas e o
//   diagnóstico caiu de 12 para 6 ❌; 3039 virou EXCEDENTE (Entregues
//   519→518); wrappers temporários removidos após a validação.
// - 21/10: semântica de CANCELADO confirmada - entrega parcial + cancelamento
//   é legítima (status CANCELADO, pendência 0). Criada
//   `cancelarSaldoPendenteBdProcessos` para gravar o SALDO CANCELADO das 6
//   linhas restantes, com simulação e wrappers; nada gravado ainda.
// - 23/10: C47/C21/C18 publicados (clasp push 15/15) e no GitHub; C11
//   implementado (`_resolverSpreadsheetId`). Canal remoto por API DESCARTADO
//   (GCP fora de escopo) — validação segue manual no editor.
// - 23/10 (Lote A): C07/C08/C10/C12/C13/C14/C15/C16-XSS/C36/C37/C40
//   implementados. C09: sal por usuário + migração do legado no login. C48:
//   suíte destrutiva em cópia temporária `SIGAS_TESTE_*` (`makeCopy` +
//   `setTrashed`, `SPREADSHEET_ID` de `const` para `var`). Versões: uteis
//   v1.11, mdusuarios v2.7, mdlicitados v3.0, diagnosticos v4.10, testeSistema
//   v1.9, index v1.6, licitados v2.7, usuarios v3.5, fornecedores v1.3.
//   Testes: 44 asserções novas. `node --check` e
//   `verificar-escopo-clasp.ps1` OK.
// - 23/10 (validação): `testarSistemaCompleto()` → **236/236** no editor, em
//   90s, com a cópia `SIGAS_TESTE_*` isolando o CRUD. Dois bugs **de teste**
//   corrigidos: C37 tratava o objeto de `_dtFnOrfas()` como string (abortava a
//   suíte com `out.indexOf is not a function`) e C02 não enxergava a guarda
//   dentro dos helpers `_...SemLock`. `testeSistema` v1.10; runner temporário
//   `?page=runner` removido do `config.js` (nunca commitado). Versão 454 de
//   produção intocada. Validadores no editor: `validarTudoRapido` 197/197
//   (PARSERS 29, SALDO_CANCELADO 21, AUTORIZACAO_C02 44, GUARDS 28,
//   DIAGNOSTICOS_C46 8, LOGIN_C20 16, CONFIG_C11 4), `validarConsultas` 27/27,
//   `validarDiagnosticosC46` 3/3, `validarLoginC20` 16/16. Nota: o deploy
//   `AKfycb…Ow` foi republicado pelo proprietário como @455 (sem descrição).
// - 25/10: workspace atrás do GitHub; `git pull` → f05c40c (15/15 arquivos
//   idênticos ao editor, dif. só CRLF/LF no sigasMemory.js). Comparativo dos
//   diagnósticos (com reparo × revertido 24/10) provou que o reparo C47
//   funciona (proc_agreg 505→499; CANCELADO c/ recebimento 7→0; sem saldo
//   82→75; card Saldo Cancelado 0→1). `sess_guard` ❌ diagnosticado como
//   FALSO POSITIVO do scanner (não segue a delegação C12 → `_...SemLock`);
//   correção do scanner ainda pendente.
// - 25/10 (C49): proprietário apontou que a regra v2.9 do C47 estava ERRADA
//   (4 exemplos canônicos); `_pendStatusSaldo` passou a receber o STATUS
//   EMPENHO (col. 18) como fator decisivo. mdlicitados v3.1 (regra +
//   `_statusEmpenhoCancelado` + cancel module grava EMPENHO CANCELADO +
//   trava R9 no `confirmarRecebimento`), diagnosticos v4.11 (proc_agreg com
//   STATUSEMP; proc_regras refeito), testeSistema v1.11 (bloco C49 com os 4
//   exemplos), config V.1.12.0, Agents v5.20. **Nenhum dado alterado.**
//   `node --check` OK. Aguarda `verificar-escopo-clasp.ps1` + `clasp push` +
//   validação no editor (`testarSistemaCompleto()` e `diagnosticarSistema()`).
// - 25/10 (Fase 1 validada): `testarSistemaCompleto()` → **267/267 em 48,3s**
//   no editor (v1.12); commits 5570875 + 299d078 no GitHub.
// - 25/10 (deploy @456): produção republicada via `clasp deploy -i` no MESMO
//   deployment ID (`AKfycb…Ow`) — URL inalterada; agora roda C49 + Fase 1.
// - 25/10 (faxina): scanner `sess_guard` corrigido em diagnosticos.js — segue
//   a delegação `_executarComLock` → `_...SemLock` e remove comentários antes
//   de comparar (fim do falso positivo das 4 escritas); wrappers C42
//   `reparoC42CanceladosSimular/Aplicar` e `_c42CodigosCandidatos` removidos
//   do mdlicitados (reparo já aplicado e validado; Agents tabela limpa).
// - 25/10 (cobertura 100%): testeSistema v1.13 — 7 casos novos (SESS-02,
//   TRIG-01 por inspeção de fonte, USER-01, FOTO-01, LIC-01, REC-01, MAN-01)
//   + obterEmailSessao coberto em AUT-01; TESTES_COBERTURA_FALTA_MAX=0.
//   Harness local: AMB-01 18/18, catálogo com 30 casos, cobertura 75/75.
//   `node --check` e `verificar-escopo-clasp.ps1` OK.
//
// ### 10.1 Lição principal do incidente 07/10
//
// A ausência aparente no wrapper não prova ausência no IFRAME. Diagnosticar DOM
// somente pela própria página, pelo log de carga ou por Elements-search. Não
// reconstruir HTML de memória. Restaurar somente verbatim de backup.
//
// ### 10.2 Lição dos falso-positivos v4.1 (09/10)
//
// Monkey-patch (Object.create, .apply, .call) em google.script.run gera falso-
// positivo em scanners textuais. Corrigido com DENY-list de built-ins + exigência
// de "(" imediato após o nome + bail-out em forma de atribuição. Helpers server
// chamados por outros servers não são órfãos; corrigido com varredura do toString()
// das funções contratadas.
//
// --------------------------------------------------------------------------
//
// ## 11. Procedimento obrigatório para cada alteração
//
// ### Antes
//
// 1. Ler este documento e localizar regras afetadas.
// 2. Fazer busca global pela função, ID, classe, coluna ou contrato.
// 3. Identificar arquivo e bloco completo.
// 4. Criar backup datado.
// 5. Declarar risco e plano de rollback.
//
// ### Durante
//
// 1. Alterar o menor escopo compatível com a regra.
// 2. Não fatiar blocos marcados.
// 3. Não criar duplicatas.
// 4. Atualizar contratos de diagnóstico no mesmo ciclo.
// 5. Manter mudanças de servidor e cliente sincronizadas.
//
// ### Depois
//
// 1. Validar sintaxe e IDs críticos.
// 2. Executar diagnósticos relevantes.
// 3. Executar fumaça do fluxo.
// 4. Gerar PDFs necessários.
// 5. Atualizar versões e este documento.
// 6. Registrar data, motivo, arquivos, testes e resultado.
// 7. Só então publicar nova versão /exec.
//
// ### Registro de mudança
//
//   CHANGELOG
//   Data:
//   Versão do documento:
//   Motivo:
//   Arquivos alterados:
//   Contratos alterados:
//   Regras afetadas:
//   Backup:
//   Testes executados:
//   Resultado:
//   Riscos remanescentes:
//   Rollback:
//
// --------------------------------------------------------------------------
//
// ## 12. Checklist de auditoria da IA
//
// Antes de concluir qualquer tarefa, responder internamente e, se relevante,
// informar ao proprietário:
//
// - [ ] Consultei a versão correta deste documento?
// - [ ] A mudança contradiz alguma regra ou decisão?
// - [ ] Pesquisei definições existentes?
// - [ ] Preservei colunas posicionais e contratos server/client?
// - [ ] Entreguei bloco completo ou arquivo inteiro?
// - [ ] Atualizei diagnósticos e versão?
// - [ ] Fiz backup datado?
// - [ ] Executei testes e fumaça?
// - [ ] Registrei o resultado?
// - [ ] Há alguma incerteza que precisa de confirmação?
//
// --------------------------------------------------------------------------
//
// ## 13. Template para próxima atualização
//
//   ATUALIZAÇÃO DO AGENTS_SIGAS
//   Versão anterior:
//   Nova versão:
//   Data:
//   Resumo em uma linha:
//
//   O QUE MUDOU
//   - 
//
//   ARQUIVOS E VERSÕES
//   - 
//
//   CONTRATOS/REGRAS AFETADOS
//   - 
//
//   DIAGNÓSTICOS ADICIONADOS OU ALTERADOS
//   - 
//
//   TESTES E DEPLOY
//   - 
//
//   NOVOS PONTOS FRÁGEIS
//   - 
//
//   FILA REVISADA
//   - 
//
//   BACKUP
//   - caminho:
//
// > Regra final: o diagnóstico deve se adequar ao sistema. Toda função, aba, regra,
// > rota, ID ou contrato novo precisa entrar neste documento e na Suite de diagnóstico
// > no mesmo ciclo.
//
// === FIM DO AGENTS_SIGAS v5.24 =============================================