# SIGAS — Relatório V2 de problemas e plano de execução controlada

**Data:** 05/11/2026  
**Objetivo:** orientar agentes humanos ou de IA a corrigir o SIGAS sem decisões livres que possam quebrar contratos existentes.  
**Escopo desta versão:** especificação de implementação. Este arquivo não autoriza a execução das alterações.

## 1. Regra principal

Nenhum agente deve implementar uma melhoria deste documento sem:

1. ler `../../Agents.js` e `../../sigasMemory.md`;
2. verificar o estado atual do código;
3. confirmar que o item ainda está pendente;
4. declarar os arquivos que serão alterados;
5. criar ou atualizar os testes exigidos pelo item;
6. obter autorização para o lote correspondente;
7. validar em `/dev` antes de qualquer deploy de produção.

Se o código atual divergir deste documento, não escolher uma interpretação. Registrar a divergência e pedir decisão.

## 2. Classificação obrigatória

- **P0:** baixo risco e ganho imediato. Pode ser implementado isoladamente.
- **P1:** muda fluxo ou payload. Exige testes de contrato e validação do frontend.
- **P2:** reestruturação. Só iniciar depois dos P0/P1 aprovados.
- **Segurança:** não pode ser relaxado para obter desempenho.

## 3. Contratos que não podem mudar

As seguintes regras são invariáveis:

- `doGet()` continua exigindo token para páginas em `PAGINAS_PROTEGIDAS`.
- Toda leitura pública continua chamando `exigirLeitura(token)`.
- Toda escrita continua exigindo `exigirSessao(token, PERMISSAO_COLAB)` ou guard equivalente já contratado.
- Manutenção destrutiva continua exigindo `exigirAdminManutencao(token)`.
- Nenhuma função de leitura pode devolver hash de senha.
- `SPREADSHEET_ID` continua resolvido por Script Property/ambiente validado.
- `SPREADSHEET_ID` pode ser trocado pela suíte C48 para uma cópia temporária.
- `COL_*` e nomes das abas em `../../config.js` continuam sendo a única referência de posições.
- Zeros à esquerda de códigos continuam significativos.
- A régua de saldo continua usando `STATUS EMPENHO` e `_pendStatusSaldo()`.
- `CANCELADO` e `SALDO CANCELADO` continuam protegidos pela trava de status.
- A rota legada `?page=foto` não deve ser reintroduzida.
- O código enviado ao Apps Script não pode usar `require`, `fs`, `process`, npm ou módulos Node.
- Nenhum token, senha, hash ou credencial pode ser registrado em `Logger` ou enviado ao HTML.

## 4. Lote P0-1 — Reativar cache por execução de `_ssSigas()`

### Problema confirmado

Em `../../uteis.js`, `_ssSigas()` limpa `_SIGAS_SS_CACHE` no início de toda chamada. O comentário diz que há cache por execução, mas a implementação reabre a planilha sempre.

### Arquivo autorizado

- `../../uteis.js`
- `../../testeSistema.js`, somente para teste de regressão se necessário
- `../../sigasMemory.md` e `../../sigasMemory.js`, após a correção, conforme o protocolo do projeto

Não alterar `../../config.js` neste lote.

### Implementação obrigatória

O comportamento deve ser exatamente:

1. Obter `id = String(SPREADSHEET_ID || '')`.
2. Se `_SIGAS_SS_CACHE.id === id` e `_SIGAS_SS_CACHE.ss` existir, retornar `_SIGAS_SS_CACHE.ss`.
3. Caso contrário, executar `SpreadsheetApp.openById(id)` uma única vez.
4. Salvar `{ id: id, ss: ss }` no cache.
5. Retornar `ss`.
6. Se `SPREADSHEET_ID` mudar, abrir a nova planilha.
7. `_esquecerSsSigas()` deve continuar limpando o cache.

### Proibido

- usar `CacheService` para guardar o objeto Spreadsheet;
- guardar o objeto entre execuções;
- remover `_esquecerSsSigas()`;
- usar cache sem verificar o ID;
- alterar a resolução do ID;
- alterar os guards de autorização.

### Testes obrigatórios

- teste estático confirmando que `_ssSigas()` não zera o cache antes de consultar;
- teste de isolamento C48;
- `testarSistemaCompleto()`;
- `diagnosticarSistema()`;
- verificação de escopo do clasp.

### Aprovação

O lote só passa se a suíte continuar verde e a cópia temporária da suíte não for confundida com a planilha original.

### Rollback

Reverter somente a alteração de `_ssSigas()` e manter os testes/documentação coerentes. Não usar `git reset --hard`.

## 5. Lote P0-2 — Bootstrap único das telas

### Problema

Cada HTML faz chamadas separadas para versão, parâmetros, usuário, token e avatar.

### Arquivos autorizados

- novo helper em `../../uteis.js` ou `../../config.js`, preferencialmente `../../uteis.js` se usar sessão;
- `../../index.html`;
- `../../menuPrincipal.html`;
- `../../moduloUsuarios.html`;
- `../../moduloFornecedores.html`;
- `../../moduloLicitados.html`;
- `../../telaTestes.html`;
- `../../config.js` somente se o novo endpoint exigir configuração;
- testes e diagnósticos correspondentes.

### Contrato recomendado

Criar uma única função pública, por exemplo:

```javascript
obterBootstrapTela(token, pagina)
```

Retorno mínimo permitido:

```javascript
{
  sucesso: true,
  versao: '...',
  usuario: { id: '...', nome: '...', email: '...', permissao: '...' },
  parametrosSessao: { timeoutMin: 20, avisoSegundos: 20 },
  foto: '',
  pagina: 'menu'
}
```

### Implementação obrigatória

1. Validar o token no servidor antes de montar a resposta.
2. Usar somente dados públicos do usuário.
3. Não incluir senha, hash, token ou dados de outros usuários.
4. Validar `pagina` contra uma lista fixa.
5. Não fazer a função devolver dados de negócio das abas.
6. Substituir chamadas duplicadas apenas depois de o novo bootstrap funcionar.
7. Manter `withFailureHandler()` no frontend.

### Proibido

- juntar no bootstrap listagens de licitados, logs ou fornecedores;
- remover a validação periódica da sessão;
- confiar no parâmetro `pagina` vindo do navegador;
- remover as chamadas server-side de autorização das operações posteriores.

### Testes

- token vazio, falso, expirado e válido;
- usuário sem permissão;
- ausência de foto;
- resposta sem campo de senha/hash;
- boot das seis telas;
- `html_guard` e `sess_guard`;
- teste real no `/dev`.

### Rollback

Manter temporariamente o fluxo antigo atrás de uma flag local somente durante o teste. Após aprovação, remover a duplicação sem mudar os contratos de negócio.

## 6. Lote P0-3 — Reduzir validações repetidas de sessão

### Problema

`validarTokenSessao()` e `_tokenRotaValido()` leem `SESSOES` inteira em chamadas repetidas.

### Arquivos autorizados

- `../../uteis.js`;
- `../../config.js`, somente para constantes de TTL;
- `../../testeSistema.js`;
- `../../diagnosticos.js`, se for criado contrato de cache.

### Implementação obrigatória

1. Criar chave de cache derivada por hash do token, nunca pelo token em texto puro.
2. Armazenar somente resultado mínimo: e-mail, permissão, validade e timestamp.
3. Usar TTL curto, inicialmente 30–60 segundos.
4. Revalidar na planilha quando o cache não existir.
5. Invalidar no logout, expiração, alteração de senha e encerramento de sessão.
6. Nunca usar esse cache para ignorar `exigirAdminManutencao()`.
7. Não armazenar senha, hash ou dados completos de usuário.

### Proibido

- TTL longo;
- cache de autorização de manutenção;
- chave com token puro;
- aceitar cache se o status tiver sido explicitamente encerrado;
- remover a leitura real da sessão em caso de cache ausente.

### Testes

- token válido;
- token expirado;
- token encerrado;
- logout seguido de tentativa de leitura;
- concorrência C12;
- força bruta C20;
- `sess_guard` e `leit_guard`.

## 7. Lote P1-1 — Leitura por colunas e paginação

### Problema

Listagens usam `getDataRange().getValues()` e carregam tabelas inteiras, especialmente `BDPROCESSOS DE AQUISIÇÃO`.

### Arquivos autorizados

- `../../mdlicitados.js`;
- `../../mdusuarios.js`;
- `../../mdFornecedores.js`;
- HTML do módulo correspondente;
- `../../config.js` somente se forem necessárias constantes de paginação;
- testes e diagnósticos.

### Ordem obrigatória

1. Não alterar todas as telas simultaneamente.
2. Começar por `listarRegistrosLicitados()`.
3. Registrar o payload atual e o novo payload.
4. Criar função interna de leitura por intervalo.
5. Implementar filtro server-side.
6. Adicionar paginação.
7. Só depois migrar `listarRecebimentos()` e demais listagens.

### Contrato recomendado

```javascript
listarRegistrosLicitadosPaginado(filtros, pagina, tamanho, token)
```

Retorno:

```javascript
{
  sucesso: true,
  itens: [],
  pagina: 1,
  tamanho: 100,
  totalEstimado: 0,
  temProxima: false
}
```

### Regras obrigatórias

- tamanho padrão máximo: 100 ou valor aprovado explicitamente;
- limite absoluto para impedir payload ilimitado;
- ordenação estável;
- filtros aplicados antes do retorno;
- mesma normalização de datas, códigos e zeros à esquerda;
- token como último argumento;
- retorno vazio/falha fechada sem sessão.

### Proibido

- remover a função antiga antes de migrar e testar o HTML;
- mudar o formato dos itens sem atualizar todos os consumidores;
- filtrar somente no navegador;
- ler 59 colunas quando a consulta precisa de menos, salvo justificativa documentada;
- alterar nomes ou posições das colunas.

### Testes

- resultado sem filtro;
- cada filtro individual;
- filtros combinados;
- primeira, última e página inexistente;
- datas BR/ISO;
- códigos com zeros à esquerda;
- token inválido;
- comparação entre função antiga e nova em dados de teste;
- teste visual da tabela e filtros.

## 8. Lote P1-2 — Escritas em lote em recebimentos

### Problema

`confirmarRecebimento()` realiza várias escritas por item.

### Arquivos autorizados

- `../../mdlicitados.js`;
- `../../testeSistema.js`;
- `../../diagnosticos.js` somente se o diagnóstico medir o contrato.

### Algoritmo obrigatório

1. Entrar no `LockService` já usado pelo fluxo.
2. Validar token e permissões antes de ler dados de negócio.
3. Validar todos os itens sem escrever.
4. Ler uma vez os dados necessários.
5. Calcular todas as linhas de `BDCAD-REC` em memória.
6. Calcular todas as atualizações de `BDPROCESSOS DE AQUISIÇÃO` em memória.
7. Gravar cada conjunto em lote.
8. Aplicar formatos somente em lote, se necessário.
9. Registrar um log resumido sem senha/token.
10. Invalidar caches dependentes.

### Regras de negócio obrigatórias

- manter `_pendStatusSaldo()`;
- manter `_statusTravado()`;
- não sobrescrever `CANCELADO` ou `SALDO CANCELADO` indevidamente;
- preservar datas, quantidades, NF e fornecedor;
- não duplicar lançamento em uma segunda submissão;
- não confirmar parcialmente sem registrar erro claro.

### Proibido

- remover o lock;
- escrever antes de validar todos os itens;
- trocar a regra por cálculos somente no frontend;
- usar `appendRow()` dentro de loop sem justificativa;
- eliminar logs.

### Testes

- recebimento com um item;
- recebimento com vários itens;
- item inválido no meio do lote;
- saldo cancelado;
- excedente;
- repetição da mesma requisição;
- concorrência;
- leitura posterior comparada com o resultado anterior.

## 9. Lote P1-3 — Fotos e thumbnails

### Problema

`obterFotosDataUrls()` baixa fotos de todos os usuários e envia Base64 ao navegador.

### Arquivos autorizados

- `../../uteis.js`;
- `../../mdusuarios.js` somente se o payload do usuário precisar mudar;
- `../../moduloUsuarios.html`;
- `../../menuPrincipal.html` e módulos que carregam avatar;
- testes de foto.

### Implementação obrigatória

1. Manter na planilha somente o ID do Drive.
2. Para lista, buscar thumbnail pequena e sob demanda.
3. Para o usuário logado, carregar avatar separadamente.
4. Não baixar todas as fotos no boot da tela.
5. Validar MIME e tamanho no upload.
6. Manter fallback visual sem foto.
7. Não reintroduzir `?page=foto`.

### Proibido

- devolver blob original para a lista inteira;
- aceitar MIME arbitrário;
- expor ID de arquivo sem guard;
- remover os testes de PNG/JPEG;
- gravar URL pública permanente se isso quebrar o modelo atual de autorização.

## 10. Lote P1-4 — Bibliotecas externas e carregamento tardio

### Arquivos autorizados

- HTML que usa jQuery, Select2, jsPDF e AutoTable;
- testes de navegador.

### Regras

1. Não remover uma biblioteca antes de localizar todos os usos.
2. Carregar PDF somente ao acionar PDF.
3. Carregar Select2 somente quando uma tela que depende dele for inicializada.
4. Manter versões fixas.
5. Adicionar SRI quando tecnicamente compatível.
6. Ter fallback de erro para CDN indisponível.

### Proibido

- trocar versões durante a mesma correção de desempenho;
- introduzir outra biblioteca sem aprovação;
- mover scripts para o servidor Apps Script;
- quebrar o sandbox do HtmlService.

## 11. Lote P1-5 — Senha padrão

Este item não deve ser alterado junto com desempenho.

### Estado atual

`123456` é usada na criação/reset de usuário.

### Caminho recomendado

1. Criar requisito de troca obrigatória no primeiro login.
2. Criar senha temporária aleatória ou fluxo de convite.
3. Migrar usuários existentes de forma planejada.
4. Atualizar documentação e treinamento.
5. Criar testes de criação, reset e primeiro login.

### Proibido

- simplesmente trocar `123456` por outro literal;
- quebrar contas existentes sem migração;
- registrar a senha temporária em log;
- fazer reset em massa sem backup e autorização.

## 12. Lote P2 — Navegação e divisão dos HTMLs

Não iniciar antes de P0 e P1.

### Regras

- manter `doGet()` e C21;
- não remover IDs contratados;
- não dividir arquivos sem atualizar `../../diagnosticos.js`;
- preservar funções chamadas por `google.script.run`;
- migrar uma tela por vez;
- manter fallback para navegação completa durante a transição;
- medir tempo antes/depois.

Uma SPA parcial só deve ser aprovada se reduzir reload sem transformar o token em autorização client-side.

## 13. Processo de validação por lote

Para cada lote:

1. `git status --short`.
2. Registrar o baseline.
3. Aplicar somente o lote autorizado.
4. Verificar sintaxe.
5. Rodar o teste específico.
6. Rodar `testarSistemaCompleto()`.
7. Rodar `diagnosticarSistema()`.
8. Rodar `../../verificar-escopo-clasp.ps1`.
9. Testar `/dev`.
10. Comparar logs e tempos.
11. Atualizar `../../sigasMemory.md`.
12. Regenerar `../../sigasMemory.js`.
13. Só então considerar deploy.

Se qualquer diagnóstico obrigatório falhar, o lote não está concluído.

## 14. Rollback geral

O rollback deve ser feito por lote, preservando alterações do usuário e sem comandos destrutivos.

- não usar `git reset --hard`;
- não apagar backups;
- preservar diagnóstico da falha;
- restaurar apenas os arquivos do lote;
- executar novamente a suíte e o diagnóstico após rollback;
- registrar a causa e o próximo passo na memória do projeto.

## 15. Estado recomendado para o próximo agente

O próximo agente deve começar somente pelo **P0-1 — cache de `_ssSigas()`**, porque:

- o problema foi confirmado no código atual;
- o ajuste é pequeno e isolável;
- existe contrato claro;
- o risco é menor que o de alterar paginação ou payload;
- o resultado pode ser validado sem mudar a interface.

Depois do P0-1 aprovado, seguir para P0-2. Não implementar P1 ou P2 em paralelo.

## 16. Critério final de conclusão

O plano só estará concluído quando:

- todos os lotes implementados tiverem teste e diagnóstico;
- nenhum guard tiver sido removido ou enfraquecido;
- a suíte atual passar, não apenas a versão histórica;
- `diagnosticarSistema()` não tiver falhas;
- o Web App de produção apontar para a versão validada;
- as métricas de desempenho antes/depois estiverem registradas;
- a memória do projeto estiver sincronizada;
- nenhum segredo estiver no escopo do clasp;
- cada item pendente tiver status explícito: concluído, parcial, pendente ou bloqueado.
