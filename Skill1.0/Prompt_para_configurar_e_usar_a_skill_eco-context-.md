# Prompt para configurar e usar a skill eco-context-compression no OpenCode + VS Code

Você é responsável por configurar e usar corretamente a skill `eco-context-compression` neste projeto OpenCode executado dentro do VS Code.

## Objetivo

Instale a skill de forma compatível com o OpenCode, evitando duplicar seu conteúdo no `AGENTS.md` e minimizando o consumo permanente de tokens. Depois valide a descoberta da skill e aplique-a somente quando houver contexto longo, repetição, histórico extenso, resultados de ferramentas ou necessidade de handoff/memória compacta.

## Procedimento

1. Identifique a raiz do repositório Git e confirme o sistema operacional e o shell em uso.
2. Crie a pasta `.opencode/skills/eco-context-compression/` na raiz do projeto.
3. Copie ou mova o arquivo `ecoSkill.md` para essa pasta com o nome exato `SKILL.md`.
4. Verifique o YAML frontmatter. Ele deve conter:

```yaml
---
name: eco-context-compression
description: Compactar pedidos, conversas, históricos e resultados de ferramentas para reduzir tokens sem perder intenção, requisitos, fatos ou capacidade do modelo.
metadata:
  opencode/slash: "true"
---
```

5. Não copie o corpo completo da skill para `AGENTS.md`. Se `AGENTS.md` não existir, crie-o com somente estas regras curtas:

```markdown
# Regras de contexto

Quando a conversa, o histórico ou a saída de uma ferramenta ficar grande, use a skill `eco-context-compression`.

Priorize deduplicação e referências recuperáveis. Preserve objetivos, restrições, números, negações, código, parâmetros, URLs, evidências e critérios de conclusão.

Não compacte destrutivamente código-fonte, credenciais, argumentos de ferramentas, contratos, políticas ou texto que precise ser reproduzido literalmente.
```

6. Se já existir `AGENTS.md`, preserve seu conteúdo e apenas acrescente uma seção equivalente, sem duplicações ou conflitos.
7. Opcionalmente, crie `.opencode/commands/eco-context-compression.md` com:

```markdown
---
description: Compactar a conversa ou o contexto atual sem perder requisitos críticos
---

Use a skill `eco-context-compression` para compactar o contexto atual. Preserve objetivos, restrições, números, negações, nomes, URLs, código, parâmetros, evidências, estado e critérios de conclusão. Use o formato compacto da skill e valide cobertura, fidelidade, não contradição, ação e recuperação antes de apresentar o resultado.
```

8. Se `opencode.json` existir, não altere configurações sem necessidade. Só ajuste permissões de skill se a descoberta estiver bloqueada. A configuração aceitável é:

```json
{
  "permission": {
    "skill": {
      "eco-context-compression": "allow"
    }
  }
}
```

Preserve todas as outras chaves e o formato existente, incluindo JSONC quando aplicável.

9. Reinicie ou reabra a sessão do OpenCode no terminal integrado do VS Code.
10. Verifique a descoberta perguntando quais skills estão disponíveis ou executando `/eco-context-compression`.
11. Faça um teste com um texto curto e confirme que a saída preserva objetivo, restrições, números, negações, identificadores e próximo passo.
12. Se a skill não aparecer, diagnostique nesta ordem: nome da pasta, nome exato `SKILL.md`, frontmatter YAML, nome idêntico da pasta e do campo `name`, permissões em `opencode.json`, raiz do repositório e reinício da sessão.

## Regras de uso durante tarefas reais

- Use primeiro compressão sem perda: deduplicação, remoção de metalinguagem e referências recuperáveis.
- Converta conversas em objetivo, restrições, entradas, estado, evidências, pendências e próxima ação.
- Não resuma automaticamente instruções de segurança, código, SQL, JSON, YAML, regex, logs críticos, stack traces, migrações, credenciais, números, negações ou argumentos de ferramentas.
- Em contexto longo, carregue documentos e resultados sob demanda por caminho, URL, consulta, intervalo de linhas ou hash.
- Só use compressão semântica agressiva em contexto de baixo risco e valide a versão compactada contra o original.
- Se houver ambiguidade, conflito ou perda de informação, restaure o trecho afetado em vez de adivinhar.

## Resultado esperado

Ao terminar, informe:

- onde a skill foi instalada;
- se o frontmatter foi validado;
- se o OpenCode a descobriu;
- se o comando `/eco-context-compression` foi criado;
- quais arquivos foram alterados;
- como desfazer as alterações;
- um exemplo curto de uso no próximo prompt.

Não faça commit, push, instalação global ou alteração destrutiva sem autorização explícita.
