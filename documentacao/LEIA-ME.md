# Mapa do repositório SIGAS — reorganização de 03/12/2026

Esta reorganização é **documental**: nenhum arquivo foi apagado e nenhum
arquivo do contrato do `clasp` saiu da raiz. Os documentos rastreados foram
movidos com `git mv` (o Git registra como renomeação); os demais, com
`Move-Item`. Todas as referências de caminho em `Agents.js`, `sigasMemory.md`,
`README.md`, `AGENTS.md`, nos próprios documentos e nos comentários de
`testeSistema.js`/`testesRunner.js` foram atualizadas.

### Saneamento de divergências (03/12, documental)

| Item | Antes | Agora | Onde |
|---|---|---|---|
| R6 (escopo do push) | 18 arquivos | **19** (`anvisa.js`) | `../sigasMemory.md` |
| Versão do `Agents.js` | v5.56 em tabela/rodapé | **v5.59** | `../Agents.js` |
| Cabeçalho da suíte | v1.18 | **v1.42 / 49 casos** | `../testeSistema.js:3,403` |
| Contrato do diagnóstico | 111 funções (mensagem) | **113** | `../diagnosticos.js:1056` |
| `moduloLicitados.html` | v2.9 no início / v2.8 no fim | **v2.9** nos dois | `../moduloLicitados.html` |
| Checkpoint retomada | "atualizado em 27/11" | **02/12** | `../sigasMemory.md` |
| P1-5 / P2 | "backlog opcional" | **P1-5 feito @585 / P2 encerrado** | `../sigasMemory.md` |
| Token no checkpoint 02/12 | registrado em texto claro | **removido** | `checkpoints/CHECKPOINT_CONTINUIDADE_2026-12-02.md` |

Números menores que aparecem no corpo histórico de `Agents.js` e
`sigasMemory.md` são registros de ciclos passados, não valores correntes.

## 📌 Regra de sincronização (04/12/2026 — obrigatória)

Toda mudança de estado (item concluído, versão, contagem, deploy, próximo
passo) vai no **mesmo commit** em: `Agents.js` (fonte de verdade),
`sigasMemory.md` (memória canônica), `sigasMemory.js` (espelho — **regenerado**
por `gerar-espelho-memoria.ps1`, nunca à mão), `README.md`, `AGENTS.md` e o
checkpoint mais recente.

**Antes de declarar algo como "pendente" ou "não implementado", confira o
código real.** Texto histórico desatualizado não é fonte de verdade.
Divergência entre fontes é **defeito de documentação**, não interpretação.

Exemplo real corrigido em 04/12: `Agents.js:38-44` dizia que o pré-carregamento
híbrido era "próximo ciclo, não implementado" (texto de 19/11), mas as Fases 3
e 4 foram concluídas em 24/11 e estão no código das 3 telas. Conferir sempre
`moduloLicitados.html`, `moduloUsuarios.html` e `moduloFornecedores.html`.

Validação obrigatória: `node --check` + `git diff --check` +
`verificar-escopo-clasp.ps1`.

## Estrutura final

```
SIGAS/
├── (raiz) — contrato do clasp + config + memória viva
│   ├── appsscript.json, *.js, *.html   (19 arquivos enviados ao Apps Script)
│   ├── .clasp.json, .claspignore, .gitattributes, .gitignore, .clasprc.json
│   ├── Agents.js       (fonte de verdade, v5.59)
│   ├── sigasMemory.md  (memória canônica)  +  sigasMemory.js (espelho gerado)
│   ├── AGENTS.md, README.md
│   ├── verificar-escopo-clasp.ps1, gerar-espelho-memoria.ps1
│   ├── modelos/        (imagens citadas em checkpoint/expansão LIC)
│   └── pastas de ferramentas/credenciais: .git, .opencode, .openclaude,
│       .qoder, .freebuff, .perfil, node_modules, backup, smoke-p1-1,
│       Skill1.0, extracted_skill
│
├── documentacao/
│   ├── LEIA-ME.md        ← este arquivo
│   ├── checkpoints/      (11 CHECKPOINT_*.md)
│   ├── relatorios/       (RELATORIO_*.md / .txt — 4 arquivos)
│   ├── prompts/          (5 PROMPT_*.md)
│   ├── consultas/        (Documentação_consulta_ANVISA.txt / CNPJ.txt)
│   └── artefatos/        (configdiff, config_from_git, diagnosticosdiff,
│                          diagnosticos_from_git, gitlog, original — só histórico)
│
├── scripts/legado/       (extract.ps1, fix_dup.ps1, test-gateway.mjs — não usados)
└── projetos/
    └── modelSistemPerformance/  (projeto Apps Script separado, com .clasp.json próprio)
```

## Por que alguns arquivos ficaram na raiz

| Item | Motivo |
|---|---|
| `*.js`, `*.html`, `appsscript.json` | `.clasp.json` tem `skipSubdirectories: true`. Se entrassem em subpasta, o próximo `clasp push` os removeria do projeto remoto. |
| `.clasp.json`, `.claspignore`, `.gitattributes`, `.gitignore` | Configuração lida na raiz por `clasp`/Git. |
| `verificar-escopo-clasp.ps1`, `gerar-espelho-memoria.ps1` | Chamados por comando a partir da raiz; o gerador lê `sigasMemory.md` e grava `sigasMemory.js` na raiz. |
| `Agents.js`, `sigasMemory.md/.js`, `AGENTS.md`, `README.md` | Fonte de verdade, memória canônica e portas de entrada. Referenciadas por nome em todo o projeto. |
| `modelos/` | As duas imagens são citadas por caminho em `checkpoints/CHECKPOINT_CONTINUIDADE_LIC_EXPANSAO_2026-11-18.md` e na memória. |

## Convenção de caminhos nos documentos movidos

- `../../<arquivo>` → arquivo que ficou na raiz (`../../Agents.js`,
  `../../verificar-escopo-clasp.ps1`).
- `../<pasta>/<arquivo>` → documento em outra subpasta de `documentacao/`.
- nome simples → irmão na mesma pasta.
- Comandos devem ser executados a partir da **raiz**; quando um prompt mostra
  `..\..\verificar-escopo-clasp.ps1`, ele está sendo visto de dentro de
  `documentacao/prompts/`.

## Validação (antes de qualquer push)

```powershell
powershell -ExecutionPolicy Bypass -File verificar-escopo-clasp.ps1
powershell -ExecutionPolicy Bypass -File gerar-espelho-memoria.ps1
node --check Agents.js
git diff --check
```

O espelho `sigasMemory.js` **nunca** é editado à mão: ele é regenerado a partir
de `sigasMemory.md` pelo script oficial, no mesmo commit da alteração da memória.

## Regra para arquivos novos

- Código/HTML do Apps Script: **raiz**.
- Documentação nova: `documentacao/<tipo>/`.
- Script local que não faz parte do Apps Script: `scripts/`.
- Projeto/estudo independente: `projetos/`.
