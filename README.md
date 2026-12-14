# SIGAS — Sistema Integrado de Gestão de Aquisição e Suprimentos

Sistema de gestão de licitações, recebimentos e fornecedores construído em
**Google Apps Script (V8)** com **Google Sheets** como banco de dados e
**HtmlService** como frontend.

## 14/12 - Processos: cabecalho enxuto e modal exclusivo de item (deploy manual @639)

O workspace de Novo/Editar Processo agora mantem no cabecalho somente os dados comuns. Item/descricao, BR, codigo de licitacoes, ata, validade, fornecedor, AUTONOMIA, QTD e Codigo Unico ficam em `modalProcItem`. Add Item abre o modal; o item entra na lista do workspace e so e gravado ao confirmar o processo. Na edicao, o conjunto completo continua carregado; cada linha abre o modal preenchido e salva a alteracao no snapshot antes da gravacao final. Itens ja gravados nao podem ser removidos nesse workspace. O modal original de Recebimento foi restaurado/preservado; `procAnoProcesso` e `procAnoEmpenho` seguem ocultos para o backend. Select2 usa `dropdownParent: #modalProcItem` e mantem o fallback nativo.

- Contrato UI e criterios PROC-01 atualizados; suite v1.46, catalogo de 52 casos; diagnostico continua v4.25/119 funcoes.
- O proprietario fez deploy manual para testes. `clasp deployments` confirmou `AKfycbzoIYWtmSNN1a1Ub7jpOcEJ-jiWXFL-YXHa87DjwhHyrxJKKk6LzCGmIwtTvu87E5G2Iw` em **@639**. O registro confirma a implantacao, ainda sem validacao funcional.
- Validacao local antes do deploy: `node --check` 11/11, `git diff --check` limpo e escopo clasp 19/19. Suite no editor, diagnostico real, navegador e smoke continuam pendentes; @616 era o deploy anterior conhecido.
## Estrutura

> **Organização de 03/12/2026:** a documentação histórica saiu da raiz e foi
> para `documentacao/` (`checkpoints/`, `relatorios/`, `prompts/`, `consultas/`
> e `artefatos/`). Scripts locais antigos ficam em `scripts/legado/` e o
> projeto-modelo em `projetos/modelSistemPerformance/`. Nada foi apagado e
> nenhum arquivo do push do clasp saiu da raiz. Mapa completo:
> `documentacao/LEIA-ME.md`.

### Código e arquivos que sobem ao Apps Script (raiz obrigatória)

- `config.js` — constantes, abas, colunas, rotas e contratos de autorização.
- `uteis.js` — sessão, login, logs, hash, Drive/fotos, helpers globais e a
  camada de autorização (`exigirSessao`, `exigirLeitura`, `exigirAdminManutencao`).
- `mdusuarios.js`, `mdFornecedores.js`, `mdlicitados.js` — regras de negócio.
- `diagnosticos.js` — suíte de diagnóstico (28 testes) e contratos.
- `testeSistema.js` — suíte de testes automatizados (rodar no editor).
- `index.html`, `menuPrincipal.html`, `modulo*.html` — interface.
- `Agents.js` — documento mestre de arquitetura e regras.
- `sigasMemory.md` — checklist vivo de correções + **regras de não-regressão**
  (fonte canônica).
- `sigasMemory.js` — espelho da memória em comentários, enviado pelo clasp.

### Documentação (todas fora do push)

- `documentacao/checkpoints/` — pontos de parada e checkpoints.
- `documentacao/relatorios/` — relatórios de diagnóstico e performance.
- `documentacao/prompts/` — instruções/passos de trabalho para agentes.
- `documentacao/consultas/` — material de consulta ANVISA/CNPJ.
- `documentacao/artefatos/` — diffs e logs antigos (somente histórico).
- `documentacao/LEIA-ME.md` — índice e regras da organização.

### Fora do push (não sobem ao Apps Script)

`.claspignore`, `.clasp.json`, `verificar-escopo-clasp.ps1`,
`gerar-espelho-memoria.ps1`, `backup/**`, `node_modules/**` (se recriado),
`README.md`, `.clasprc.json`.

## Desenvolvimento

```bash
npm install -g @google/clasp
clasp login
clasp clone <scriptId>   # ou use este repositório, que já tem .clasp.json
```

O escopo de envio está em `.claspignore` + `.clasp.json`
(`skipSubdirectories: true`). Só sobem os 19 arquivos reais do Apps Script
(inclui `anvisa.js`).

**Antes de todo `clasp push`:**

```powershell
powershell -ExecutionPolicy Bypass -File verificar-escopo-clasp.ps1
```

O script confere que o conjunto rastreado é exatamente o esperado e falha
(exit 1) se algo entrar ou sair — é o guarda contra o item C06 (push com
`backup/`, scripts externos ou segredos).

**Ao alterar a memória:**

```powershell
powershell -ExecutionPolicy Bypass -File gerar-espelho-memoria.ps1
```

## Segurança

- **Autorização server-side em três camadas:** escritas (`exigirSessao` +
  `PERMISSAO_COLAB`), leituras (`exigirLeitura`, *fail-closed*) e manutenções
  destrutivas (`exigirAdminManutencao`: token ADMIN ou execução no editor pelo
  proprietário). O Web App é `access: ANYONE` — o guard de leitura é o que
  impede a exposição da planilha.
- **Nenhum hash de senha sai do servidor**; `obterDadosUsuario(email)` foi
  removida porque enumerava e-mails sem autenticação.
- **Nunca** commitar `.clasprc.json`, `backup/` ou `node_modules/`.
- O SIGAS **não usa serviços externos de LLM**. Qualquer CLI ou artefato Node
  desse tipo foi **removido** do projeto (21/10/2026); não recrie dependências
  Node sem necessidade.
- O repositório recomendado é **privado**, pois contém regras de negócio e
  identificadores internos.

## Continuidade

> **Deploy anterior (10/12):** **@616** — aba **Processos** completa no
> padrão do sistema (commit `c4f5019`): 6 cards clicáveis, filtros, tabela 15 colunas,
> workspace e CRUD em BDPROCESSOS (escrita só colunas 0..21). Smoke 8/8 PASSOU.
> Rollback = 603. Ver `sigasMemory.md` § 10/12. ⚠️ Todo deploy exige `clasp push --force`
> antes de `clasp version`/`clasp deploy`.

> **Ajustes finos da aba Processos (10/12, local — SEM deploy):** ano padrão dinâmico,
> 3 caixas independentes de ocultos (tramitação `ARQUIVADO` × STATUSFINAL col. 58
> `ARQUIVADO` × status geral `CANCELADO`, com cards sobre a base filtrada), filtro
> EMPENHO, botões à direita, Select2 no Item/Descrição e múltiplos itens como
> 1 linha/item (`salvarProcessoAquisicaoLote`, com validação prévia, preserva 22..58).
>
> **Retomada 14/12 (incluída no deploy manual @639):** as 3 pendências da revisão foram
> corrigidas: `btnLimparProc` restaura o ano atual; `editarProcesso` carrega todos
> os itens do mesmo **nProcesso** (o número embute o ano; chave vazia não agrupa);
> `salvarProcessoAquisicaoLote` usa rollback por snapshot em falha parcial
> (`_gravarProcessoLoteComRollback`), sem tocar STATUS OF (22)/23..58 — e NÃO é
> chamado de atômico. Suíte **v1.44/52 casos** (PROC-01 estendido + PROC-02 de
> rollback; 51 no HEAD), diagnóstico v4.25 (119 funções),
> NAV-11. Validação local: harness 18/18, PROC-01 27/27, PROC-02 8/8. O deployment
> @639 foi confirmado em `clasp deployments` e aguarda validação funcional. Ver
> `sigasMemory.md` § 14/12.

> **Ajustes 14/12 (2º lote, local — SEM deploy):** Código Único com OF de 4 dígitos
> com zeros (frontend + servidor); AUTONOMIA (`COL_PA_PRIORIDADE`) vinda da CMM
> (col. 26) pelo Código BR (LISTA ITEMS col. 0 → CMM col. 1; sem correspondência
> mantém o enviado); card Finalizados só com DATA DE FINALIZAÇÃO (col. 49);
> card Última OF com a maior sequência numérica do ano filtrado. Filtros já eram
> dinâmicos (conferido). Suíte v1.45 (PROC-01 estendido), NAV-12, runner/nav v1.5.
> ⚠️ Colisões de `nProcesso` entre CCUSTOs na base real seguem **não verificadas**
> (sem acesso de leitura à planilha neste ambiente). O deploy manual @639 está pendente
> de validação funcional.

> **Retomada anterior (10/12):** as três pendências acima foram tratadas em 14/12;
> o estado de código é o parágrafo "Retomada 14/12"; deploy manual @639 registrado.
> **Estado anterior (09/12):** produção em **@603** — lupa de Consulta Anvisa ao lado do
> campo Anvisa no Recebimento (commit `862eb17`): 1 resultado gera PDF direto, >1 abre
> lista, 0 avisa; botão antigo do modal permanece. PDF validado em navegador real,
> smoke 8/8 PASSOU. @602 = ajuste manual do botão "Consultar" (CSS `.btn-filter`);
> @601 = botão "Consulta Anvisa" no modal Recebimento. Rollback = 602. ⚠️ Todo deploy
> exige `clasp push --force` antes de `clasp version`/`clasp deploy`. Ver `sigasMemory.md` § 09/12.

> **Sincronização obrigatória (04/12):** ao registrar qualquer mudança de
> estado (concluído/versão/contagem/deploy/próximo passo), atualize no **mesmo
> commit**: `Agents.js`, `sigasMemory.md`, `sigasMemory.js` (regenerado pelo
> script), `README.md`, `AGENTS.md` e o checkpoint recente. Antes de marcar algo
> como "pendente", confira o código real — texto histórico desatualizado não é
> fonte de verdade. Divergência entre fontes é defeito de documentação.

Antes de alterar código, leia `sigasMemory.md` e `Agents.js` §1.3. Depois de
cada correção, atualize a memória, regenere `sigasMemory.js` e registre o
próximo passo.

**Regras de não-regressão:** a tabela `R1–R12` em `sigasMemory.md` amarra cada
problema já corrigido a um guarda automático (teste do diagnóstico, teste da
suíte ou script local). Se um guarda acusar regressão, **não desligue o
guarda** — corrija o código ou atualize o guarda e a memória no mesmo commit.

## Diagnóstico

No Apps Script, execute `testarSistemaCompleto()` e `diagnosticarSistema()` e
confirme a suíte sem falhas.
