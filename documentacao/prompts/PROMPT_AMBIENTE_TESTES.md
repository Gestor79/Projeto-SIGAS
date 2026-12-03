# Prompt: Gerar o "Ambiente de Testes" em outra planilha (Apps Script)

> Cole este prompt em um agente de código (OpenCode/Claude) que tenha acesso ao projeto Apps Script alvo. O agente deve implementar, do zero, o mesmo Ambiente de Testes que existe no projeto CAF Inventário, adaptado ao domínio da planilha alvo. **Não copiar dados de negócio; apenas a infraestrutura de testes.**

---

## 1. Objetivo

Criar um **Ambiente de Testes isolado** para uma planilha Google Sheets + WebApp Apps Script, com estas propriedades:

1. A suíte roda em uma **cópia isolada** da planilha (`DriveApp.makeCopy`). A planilha original (dados de negócio) **nunca é alterada** durante a execução; apenas o histórico `TESTES`/`TESTES_DETALHES` e o `LOG` de auditoria são gravados na original.
2. Execução **fatiada**: o navegador chama o servidor uma vez por teste, evitando o limite de 6 minutos do Apps Script.
3. **Catálogo** de casos com metadados (id, módulo, nome, severidade, `limpar`, `codigoErro`, `cobre`, `correcao`, `executar`).
4. **Cobertura** das funções públicas: meta 100%; o runner reprova se faltar função.
5. **Mapa de erros** (código → causa provável → correção → arquivo) e relatório copiável/exportável (JSON/CSV).
6. **Testes de navegador** executados no cliente e registrados no servidor, sem alterar dados de produção.
7. Estados de resultado: `PASSOU`, `FALHOU`, `ERRO`, `FALHA_CONHECIDA` (XFAIL), `IGNORADO`.
8. **Forçar limpeza** para descartar cópia órfã.
9. Modos **rápido** (default) e **completo** (inclui documentos/gatilhos reais).

---

## 2. Arquitetura do runner (servidor)

Arquivo sugerido: `Testes.js`. Funções públicas mínimas:

| Função | Responsabilidade |
|---|---|
| `testesIniciar(modo, filtros)` | Valida permissão, trava com `LockService`, cria cópia da planilha, prepara a cópia (inicializa abas + aba `_TESTES_RESULTADOS`), registra execução ativa, retorna `{runId, token, total, proximo}`. |
| `testesExecutarProximo(runId, token)` | Executa **um** teste (o próximo), persiste a linha de resultado, avança o índice, devolve `{resultado, concluido, proximo}`. |
| `testesFinalizar(runId, token)` | Consolida, grava histórico em `TESTES`/`TESTES_DETALHES`, descarta a cópia, remove a execução ativa. |
| `testesForcarLimpeza()` | Descarta cópia órfã e remove a execução ativa. |
| `testarAmbiente()` | Diagnóstico rápido (versão, abas, usuário, planilha) sem UI de planilha. |

### Estado da execução

Guardar em `PropertiesService` (chave `CAF_TESTES_ATIVO` ou equivalente) um objeto com:
`{runId, token, usuario, inicio, modo, filtroModulo, planilhaOriginal, planilhaTeste, nomeCopia, ids[], indice, total, status, clientesRegistrados, ultimoResultado}`.

### Isolamento (regra de ouro)

```js
var idAntes = SPREADSHEET_ID;
try {
  SPREADSHEET_ID = run.planilhaTeste;   // aponta para a CÓPIA
  if (def.limpar !== false) testesResetarDados_();   // reseta abas de trabalho na cópia
  detalhe = def.executar(ctx);
} catch (erro) { ... }
finally {
  try { CONFIG = JSON.parse(configAntes); } catch (e) {}
  SPREADSHEET_ID = idAntes;   // restaura SEMPRE
}
```

- Antes de cada teste: snapshot `CONFIG` (`JSON.stringify`) e restaurar no `finally`.
- `testesResetarDados_()` limpa as abas de trabalho na cópia (ESTOQUE/AJUSTES/CONFERENCIA/contagens) para o estado inicial.
- A cópia é descartada ao final (`setTrashed(true)`); em caso de falha antes de haver execução ativa, descartar imediatamente.

### Contexto do teste (`ctx`)

```js
testesCriarContexto_(run) -> {
  run, evidencia[],
  log(msg),                 // acumula evidência
  assert(cond, msg),        // lança se falso
  assertIgual(actual, esperado, msg),
  assertContem(texto, trecho, msg),
  prepararEstoque(),         // grava TESTES_FIXTURE_ESTOQUE na ESTOQUE
  lerEstoque(),             // lê a ESTOQUE atual
  limparAba(nome)           // limpa aba de trabalho
}
```

Cada caso retorna `{esperado, obtido, status?, observacao?, causaProvavel?, codigoErro?}`. Lançar exceção = `FALHOU` (ou `FALHA_CONHECIDA` se `def.esperaFalha`).

### Definição de um caso

```js
{
  id: 'MOD-NN', modulo: 'Módulo', nome: 'Nome legível',
  severidade: 'alta', limpar: true, modo: 'rapido'|'completo',
  codigoErro: 'CODIGO_DO_MAPA',       // obrigatório, do mapa de erros
  arquivo: 'Arquivo (função)', cobre: ['funcaoPublica1', 'funcaoPublica2'],
  correcao: 'Descrição da correção esperada',
  esperaFalha: false,                 // true = XFAIL
  executar: testeModNN
}
```

### Catálogo

Funções `testesDefinicoesInfra_()`, `testesDefinicoesContrato_()`, `testesDefinicoesDados_()`, `testesDefinicoesOperacao_()`, `testesDefinicoesDocumentos_()` retornam arrays. `testesCatalogo_()` concatena tudo. `testesDefinicaoPorId_(id)` busca.

### Cobertura

`TESTES_FUNCOES_PUBLICAS` = lista de todas as funções públicas do projeto. O validador externo (`validar-catalogo.js`) garante que cada função apareça em pelo menos um `cobre` de algum caso. **Meta: 100%**; falha de entrega se faltar.

### Inferência de erro

`testesInferirErro_(mensagem)` mapeia a mensagem de exceção para `{codigo, causa, correcao, arquivo, severidade}` por regex. `testesBugPorCodigo_(codigo)` consulta o registro de bugs (`Regras.js` → `bugs`).

---

## 3. Fixtures (dados de teste)

Definir em `Testes.js` (ou arquivo separado) fixtures estáticas:
- `TESTES_FIXTURE_ESTOQUE` — matriz no formato oficial da aba `ESTOQUE` (13 colunas).
- `TESTES_FIXTURE_IMPORT_CAF` — formato de importação CAF.
- `TESTES_FIXTURE_HORUS` / `..._CONTINUACAO` — formato HÓRUS (incluindo continuação de linha longa).
- `TESTES_FIXTURE_CLIENTE` — casos de navegador (array de `{id, modulo, nome, severidade, cobre, codigoErro, correcao}`).

Ajustar os fixtures ao domínio da planilha alvo (colunas e produtos daquele negócio).

---

## 4. Abas de histórico (na planilha original)

- `TESTES` — uma linha por execução: data, hora, usuário, modo, total, passou, falhou, erro, XFAIL, ignorado, duração, observação.
- `TESTES_DETALHES` — uma linha por caso: id execução, id teste, módulo, nome, status, severidade, duração, esperado, obtido, evidência, código erro, causa, correção, arquivo.
- `CONFIG.ABAS.TESTES` e `CONFIG.ABAS.TESTES_DETALHES` registrados; `inicializarSistema` cria as abas se ausentes.

---

## 5. Testes de navegador

Arquivo: `TestesNavegador.html` (incluído via `include` no `Index.html`).

- Objeto `TESTES_NAVEGADOR` com casos `{id, modulo, nome, severidade, cobre, codigoErro, correcao, executar}`.
- `testesExecutarNavegador(catalogo)` roda todos e devolve `{resultados[]}`.
- Os casos exercitam **funções puras** do frontend (escapeHtml, sanitizarLote, parseQtde, formatarData, normalizadores, etc.) — **sem** alterar dados de produção.
- Ao final, o cliente envia os resultados ao servidor (`testesRegistrarResultadosNavegador`), que grava na aba `_TESTES_RESULTADOS` e consolida no histórico.
- IDs devem ser únicos em todo o documento (todas as páginas coexistem no `Index`).

---

## 6. Frontend da tela de testes

Arquivo: `TestesUI.html` (tela `?tela=testes`).

Elementos mínimos:
- Botões: **Execução rápida**, **Execução completa**, **Forçar limpeza**.
- Barra de progresso + contador `indice/total`.
- Tabela de resultados (status com cor + texto, nunca só cor).
- Painel de cobertura: funções públicas sem teste.
- Mapa de erros: tabela pesquisável/filtrável, botões copiar/exportar JSON/CSV.
- Histórico: execuções anteriores com detalhe.

Chamadas `google.script.run` com `withSuccessHandler` e `withFailureHandler`, encerrando o loading em ambos.

---

## 7. Integração com o app

- Menu da planilha (`onOpen`): item **Ambiente de Testes** → `abrirTestes()` abre o WebApp na tela de testes.
- WebApp (`doGet`): rota `?tela=testes` renderiza a tela.
- `obterInfoSistema()` centraliza versão/usuário/planilha/data.
- `testarAmbiente()` retorna objeto com versão, abas, usuário e planilha; usa `getUi()` apenas dentro de `try/catch`.

---

## 8. Adaptação a um projeto novo (checklist)

1. Definir `TESTES_FUNCOES_PUBLICAS` com **todas** as funções públicas do projeto alvo.
2. Criar fixtures no formato real das abas do projeto alvo.
3. Criar casos em `TestesCasos*.js` cobrindo cada função pública (meta 100%).
4. Preencher `Regras.js` → `bugs` e `mapaErros` com os códigos usados pelos casos.
5. Registrar `TESTES`/`TESTES_DETALHES` em `CONFIG.ABAS` e em `inicializarSistema`.
6. Criar `TestesUI.html` e `TestesNavegador.html`, incluir no `Index.html`.
7. Validar com `syntax.js`, `validar-catalogo.js`, `check_regras.js`, `check_cobertura.js`, `validar-chamadas.js`.
8. Rodar a suíte no Apps Script e comparar com a linha de base (nenhuma falha nova).

---

## 9. Restrições (não violar)

- Testes **nunca** alteram dados de negócio na planilha original (cópia isolada + restauração de `SPREADSHEET_ID` no `finally`).
- `SPREADSHEET_ID` restaurado no `finally` mesmo em exceção.
- Falha conhecida vira `FALHA_CONHECIDA` (XFAIL), nunca escondida nem removida.
- Sem dados pessoais/segredos em logs ou evidências.
- PDFs de teste vão para a lixeira ao final.
- Gatilhos criados por teste removidos no `finally`.
- Sem `clasp push`/publicação sem autorização explícita.

---

## 10. Entregável esperado

- Arquivos: `Testes.js`, `TestesCasosInfra.js`, `TestesCasosContrato.js`, `TestesCasosDados.js` (ou por domínio), `TestesCasosDocumentos.js`, `TestesUI.html`, `TestesNavegador.html`.
- `CONFIG.ABAS.TESTES` e `CONFIG.ABAS.TESTES_DETALHES`.
- `Regras.js` com `bugs`, `mapaErros`, `mudancas`.
- `../../AGENTS.md` com checklist de revisão e seção 10 assinada.
- Validadores locais passando e suíte executada no Apps Script com relatório anexado.