# SIGAS — Sistema Integrado de Gestão de Aquisição e Suprimentos

Sistema de gestão de licitações, recebimentos e fornecedores construído em
**Google Apps Script (V8)** com **Google Sheets** como banco de dados e
**HtmlService** como frontend.

## Estrutura

- `config.js` — constantes, abas, colunas, rotas e contratos de autorização.
- `uteis.js` — sessão, login, logs, hash, Drive/fotos, helpers globais e a
  camada de autorização (`exigirSessao`, `exigirLeitura`, `exigirAdminManutencao`).
- `mdusuarios.js`, `mdFornecedores.js`, `mdlicitados.js` — regras de negócio.
- `diagnosticos.js` — suíte de diagnóstico (23 testes) e contratos.
- `testeSistema.js` — suíte de testes automatizados (rodar no editor).
- `index.html`, `menuPrincipal.html`, `modulo*.html` — interface.
- `Agents.js` — documento mestre de arquitetura e regras.
- `sigasMemory.md` — checklist vivo de correções + **regras de não-regressão**
  (fonte canônica).
- `sigasMemory.js` — espelho da memória em comentários, enviado pelo clasp.

### Fora do push (não sobem ao Apps Script)

`.claspignore`, `.clasp.json`, `verificar-escopo-clasp.ps1`,
`gerar-espelho-memoria.ps1`, `backup/**`, `test-router.js`, `package*.json`,
`node_modules/**`, `README.md`, `.clasprc.json`.

## Desenvolvimento

```bash
npm install -g @google/clasp
clasp login
clasp clone <scriptId>   # ou use este repositório, que já tem .clasp.json
```

O escopo de envio está em `.claspignore` + `.clasp.json`
(`skipSubdirectories: true`). Só sobem os 15 arquivos reais do Apps Script.

**Antes de todo `clasp push`:**

```powershell
powershell -ExecutionPolicy Bypass -File verificar-escopo-clasp.ps1
```

O script confere que o conjunto rastreado é exatamente o esperado e falha
(exit 1) se algo entrar ou sair — é o guarda contra o item C06 (push com
`backup/`, `test-router.js` ou segredos).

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
- **Nunca** commitar `.clasprc.json`, `backup/`, `node_modules/` ou
  `test-router.js` (script externo que já teve uma chave exposta — item C05).
- A chave do OpenRouter deve ser **revogada/rotacionada** no provedor: ela foi
  removida do código, mas a credencial antiga pode continuar ativa.
- O repositório recomendado é **privado**, pois contém regras de negócio e
  identificadores internos.

## Continuidade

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
