# SIGAS — Sistema Integrado de Gestão de Aquisição e Suprimentos

Sistema de gestão de licitações, recebimentos e fornecedores construído em
**Google Apps Script (V8)** com **Google Sheets** como banco de dados e
**HtmlService** como frontend.

## Estrutura

- `config.js` — constantes, abas, colunas e rotas.
- `uteis.js` — sessão, login, logs, hash, Drive/fotos e helpers globais.
- `mdusuarios.js`, `mdFornecedores.js`, `mdlicitados.js` — regras de negócio.
- `diagnosticos.js` — suíte de diagnóstico e contratos.
- `index.html`, `menuPrincipal.html`, `modulo*.html` — interface.
- `Agents.js` — documento mestre de arquitetura e regras.
- `sigasMemory.md` — checklist vivo de correções (fonte canônica).
- `sigasMemory.js` — espelho da memória em comentários, enviado pelo clasp.

## Desenvolvimento

```bash
npm install -g @google/clasp
clasp login
clasp clone <scriptId>   # ou use este repositório, que já tem .clasp.json
clasp push
```

O escopo de envio está em `.claspignore` + `.clasp.json`
(`skipSubdirectories: true`). Só sobem os arquivos reais do Apps Script.

## Segurança

- **Nunca** commitar `.clasprc.json`, `backup/`, `node_modules/` ou
  `test-router.js` (script externo que já teve uma chave exposta — item C05).
- A chave do OpenRouter deve ser revogada/rotacionada no provedor.
- O repositório recomendado é **privado**, pois contém regras de negócio e
  identificadores internos.

## Continuidade

Antes de alterar código, leia `sigasMemory.md` e `Agents.js` §1.3. Depois de
cada correção, atualize a memória, regenere `sigasMemory.js` e registre o
próximo passo.

## Diagnóstico

No Apps Script, execute `diagnosticarSistema()` e confirme a suíte sem falhas.
