---
name: eco-context-compression
description: Compactar pedidos, conversas, históricos e resultados de ferramentas para reduzir tokens sem perder intenção, requisitos, fatos ou capacidade do modelo. Use antes de enviar contexto longo a um agente, ao resumir uma conversa, ao preparar handoff entre agentes, ao reduzir saídas de ferramentas ou ao projetar memória de longo prazo.
metadata:
  opencode/slash: "true"
---

# Eco Context Compression

Reduza tokens sem “deixar o modelo menor”. O objetivo é remover trabalho textual redundante, não remover informação necessária para decidir ou agir.

## Princípio operacional

Aplique compressão em camadas, nesta ordem:

1. **Deduplicar** conteúdo repetido ou já disponível.
2. **Selecionar** somente o contexto relevante para a tarefa atual.
3. **Estruturar** o restante em campos curtos e recuperáveis.
4. **Abreviar** linguagem de baixo risco.
5. **Resumir** semanticamente apenas o que for seguro resumir.
6. **Validar** que a versão compacta preserva a ação esperada.

Não trate “menos caracteres” como sucesso. Sucesso = menos tokens com a mesma decisão, ação, restrições e evidências necessárias.

## Quando usar

Use para compactar:

- mensagens longas do usuário;
- históricos de conversa antes de um novo turno;
- resultados repetidos de ferramentas, logs e consultas;
- contexto para handoff entre agentes;
- memória de tarefas longas;
- documentos recuperados para uma pergunta específica.

Não compacte automaticamente system prompts, políticas, instruções de segurança, contratos, código-fonte, esquemas, argumentos de ferramentas ou texto que precise ser reproduzido literalmente.

## Fluxo obrigatório

### 1. Identificar a tarefa atual

Extraia primeiro:

- **objetivo**: o resultado que o usuário quer agora;
- **entregável**: formato, local e critério de conclusão;
- **restrições**: limites, preferências, proibições e requisitos de qualidade;
- **entradas**: dados, arquivos, URLs, exemplos e decisões já tomadas;
- **estado**: o que já foi feito e o que falta;
- **perguntas abertas**: ambiguidades que realmente bloqueiam a execução.

Se a compressão apagar o objetivo ou uma restrição, ela falhou.

### 2. Classificar cada trecho

Marque cada trecho como:

- `I` — invariável: instrução, requisito, número, nome, identificador, negação, prazo, formato, código, URL, parâmetro ou evidência necessária;
- `C` — contexto útil: explicação que ajuda a interpretar `I`;
- `R` — redundante: repetição, saudação, justificativa já implícita, metacomentário ou saída já presente;
- `E` — externalizável: detalhe grande que pode ficar em arquivo, banco, URL, hash, referência ou consulta recuperável;
- `U` — incerto: trecho ambíguo, conflitante ou sem fonte.

Preserve `I`. Comprima `C` conservadoramente. Remova `R` somente quando a informação estiver representada em outro lugar. Transforme `E` em ponteiro recuperável. Não “resolva” `U` por inferência silenciosa.

### 3. Escolher o nível de compressão

**Nível 0 — perda zero:** deduplicação, limpeza de formatação, remoção de saudações e referências a conteúdo já carregado. Use por padrão.

**Nível 1 — estrutural:** converter prosa em campos, listas curtas, pares chave-valor e estado. Use para conversas, tickets, requisitos e handoffs.

**Nível 2 — seletivo:** manter somente trechos relevantes à pergunta atual e guardar ponteiros para o restante. Use em RAG, logs e documentos grandes.

**Nível 3 — semântico:** resumir ou reescrever. Use apenas em `C` de baixo risco e valide contra o original. Nunca use como primeira opção para `I`.

Se a tarefa for jurídica, financeira, médica, de segurança, operacional crítica ou exigir reprodução literal, limite-se a Nível 0–2 e mantenha evidências apontáveis.

### 4. Aplicar transformações seguras

Faça estas transformações antes de resumir:

- remova cumprimentos, agradecimentos, justificativas e metalinguagem sem efeito;
- elimine repetições exatas e quase exatas;
- substitua “como eu disse anteriormente” pelo conteúdo único correspondente;
- una frases que expressam a mesma restrição;
- troque prosa por `chave: valor`;
- use datas ISO, unidades consistentes e números sem palavras extras;
- preserve a ordem quando ela indicar precedência, sequência ou dependência;
- troque conteúdo repetido por uma referência estável, por exemplo `REF[log-abc123]`;
- mantenha só a janela relevante de logs, mas preserve erro, causa, arquivo:linha, comando e estado de saída;
- carregue detalhes grandes sob demanda por caminho, URL, consulta, intervalo de linhas ou hash.

Não invente abreviações que possam ser confundidas. Não substitua um termo técnico, nome próprio, comando, código ou parâmetro por sinônimo.

### 5. Preservar itens de alto risco

Mantenha literalmente, ou quase literalmente, o seguinte:

- `não`, `nunca`, `somente`, `exceto`, `obrigatório`, `não faça` e outras negações;
- números, valores monetários, percentuais, datas, fusos, quantidades e unidades;
- nomes, IDs, versões, nomes de arquivos, caminhos, endpoints e URLs;
- código, regex, SQL, JSON, YAML, XML, Markdown estrutural e argumentos de ferramenta;
- critérios de aceite, condições de parada e casos-limite;
- diferenças entre “já feito”, “em andamento” e “pendente”;
- fonte, incerteza, conflito e nível de confiança;
- segredos e credenciais: nunca copie, resuma, indexe ou envie valores secretos.

Se houver dúvida se um detalhe é importante, classifique-o como invariável até verificar.

## Formato compacto padrão

Use este formato quando o agente receptor não exigir outro formato:

```text
[TASK]
objetivo: ...
entregável: ...

[CONSTRAINTS]
- obrigatório: ...
- proibido: ...
- formato/limite: ...

[INPUTS]
- fato/arquivo/URL: ...
- fato/arquivo/URL: ...

[STATE]
feito: ...
em andamento: ...
pendente: ...
decisões: ...

[EVIDENCE]
- REF[id]: descrição curta; fonte/path/hash/intervalo

[OPEN]
- ambiguidade bloqueadora: ...

[NEXT]
ação imediata: ...
critério de conclusão: ...
```

Omitir seções vazias. Não repita em `[STATE]` algo que já esteja em `[CONSTRAINTS]`. A seção `[EVIDENCE]` deve apontar para o original quando a perda de detalhe puder importar.

## Compactação de conversa

Converta o histórico em estado, não em narrativa. Preserve apenas:

1. objetivo vigente do usuário;
2. requisitos e preferências confirmados;
3. decisões tomadas e seus motivos quando ainda relevantes;
4. artefatos criados, caminhos e versões;
5. resultados de ferramentas que mudam a próxima ação;
6. falhas, tentativas e o que não deve ser repetido;
7. perguntas abertas e próximo passo.

Remova turnos cujo conteúdo já esteja representado no estado. Dê prioridade ao pedido mais recente, mas não descarte uma restrição anterior sem confirmar conflito. Em caso de conflito, registre ambos e marque a decisão necessária.

## Resultados de ferramentas e deduplicação

Antes de repetir uma saída, verifique se o agente já recebeu o mesmo conteúdo. Se sim, use uma referência curta com hash, origem e escopo. Para uma saída parcialmente repetida, envie somente o delta com contexto mínimo suficiente.

Compressão específica por tipo:

- **testes/build:** mantenha falhas, assertions, comando, arquivo:linha e status; remova sucesso repetido;
- **logs:** mantenha janela temporal, eventos de erro, transições de estado e amostras representativas;
- **JSON:** remova campos nulos e metadados duplicados somente se não forem usados pelo agente; preserve esquema e IDs úteis;
- **tabelas:** remova padding visual, não colunas ou unidades;
- **git diff/código:** não resuma o código que será editado; para orientação, use assinaturas e intervalos, mas deixe o conteúdo recuperável;
- **stack traces, migrações, SQL DDL e credenciais:** passe sem compressão destrutiva; no máximo remova cores ANSI e adicione referência segura.

Uma referência só é válida se o agente puder recuperar o original. Caso contrário, trate a transformação como irreversível e aplique as regras de risco.

## Compressão seletiva e recuperação just-in-time

Não carregue um corpus inteiro para responder uma pergunta pequena. Mantenha índices leves — caminho, título, data, tipo, tamanho, hash, intervalo e resumo de uma linha — e recupere o conteúdo exato quando a decisão exigir.

Use seleção query-aware: pergunte “qual parte muda a resposta ou a próxima ação?”. Não descarte contexto apenas por baixa similaridade sem verificar dependências, negações, exceções e referências cruzadas.

Para tarefas longas, mantenha uma nota externa curta com `objetivo`, `decisões`, `invariantes`, `pendências`, `evidências` e `próxima ação`. Atualize-a após marcos; não acumule o histórico bruto indefinidamente.

## Uso de compressores automáticos

Ferramentas como LLMLingua podem ser úteis para prosa longa e contexto de baixo risco, especialmente quando há um orçamento de tokens definido. Elas não substituem a classificação acima.

Antes de usar um compressor semântico:

1. separe instruções, código, dados estruturados e segredos;
2. comprima apenas segmentos permitidos;
3. force a preservação de quebras, números, nomes e tokens especiais necessários;
4. compare objetivo, restrições e resposta esperada antes/depois;
5. mantenha fallback para o original quando a validação falhar.

Não confie em alegações de “até Nx” como garantia universal. A taxa segura depende do modelo, idioma, domínio, tarefa e posição do trecho no contexto.

## Validação mínima

Antes de enviar a versão compacta, confira:

- **cobertura:** cada objetivo, restrição, entrada crítica e critério de conclusão ainda aparece;
- **fidelidade:** números, negações, nomes, parâmetros, URLs e estados estão iguais;
- **não contradição:** a versão não cria instruções incompatíveis;
- **ação:** outro agente consegue executar a próxima ação sem reler o original;
- **recuperação:** cada referência aponta para uma fonte recuperável;
- **economia:** conte tokens antes/depois; não aceite redução que introduza ambiguidade;
- **reversibilidade:** registre quais trechos foram removidos versus resumidos.

Se qualquer teste falhar, restaure o trecho afetado. Prefira uma redução menor e correta a uma redução maior e ambígua.

## Pseudocódigo

```text
compress(context, task, budget):
    state = extract_goal_constraints_state_inputs(context, task)
    chunks = classify(context, state)  # I, C, R, E, U
    out = keep_all(chunks where type in {I, U})
    out += deduplicate_and_reference(chunks where type == R or E)
    out += structure(chunks where type == C)
    if tokens(out) > budget:
        out = query_select(out, task)
        out = semantic_compress_only_low_risk(out)
    if not validate_coverage_fidelity_action_recovery(out, context, task):
        return safer_previous_version(out)
    return out
```

## Exemplo

Entrada:

```text
Como eu já expliquei, preciso corrigir o bug do login. É muito importante que você não altere a API pública. O teste `pytest tests/test_auth.py -q` falha em `test_expired_token`, linha 84. Já tentei atualizar a dependência, mas não resolveu. Quero um patch pequeno e testes passando.
```

Saída:

```text
[TASK]
objetivo: corrigir bug de login
entregável: patch pequeno + testes passando

[CONSTRAINTS]
- proibido: alterar API pública

[STATE]
falha: pytest tests/test_auth.py -q; test_expired_token; tests/test_auth.py:84
já tentado: atualizar dependência; sem efeito

[NEXT]
ação imediata: investigar expiração de token e corrigir sem mudar a API
critério de conclusão: teste citado e suíte relevante passando
```

## Referências

[1]: https://github.com/microsoft/LLMLingua "Microsoft LLMLingua"
[2]: https://arxiv.org/abs/2310.05736 "LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models"
[3]: https://www.anthropic.com/research/effective-context-engineering-for-ai-agents "Effective context engineering for AI agents"
[4]: https://github.com/ojuschugh1/sqz "sqz: Context compression for AI coding agents"
[5]: https://github.com/YerbaPage/Awesome-Agent-Context-Compression "Awesome Agent Context Compression"
[6]: https://www.ibm.com/think/tutorials/prompt-compression "Prompt compression tutorial"
