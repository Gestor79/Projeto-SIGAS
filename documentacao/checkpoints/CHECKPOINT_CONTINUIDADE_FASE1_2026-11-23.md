# CHECKPOINT DE CONTINUIDADE — Correções visuais + Fase 1 do pré-carregamento (23/11/2026)

> **PONTO DE PARADA.** Implementado, validado, publicado no `@HEAD` e sincronizado.
> Git ↔ `@HEAD`: **18/18 SHA-256**. **Produção permanece em @581** — nenhuma
> promoção de versão foi feita; depende de autorização explícita do proprietário.
> Não havia nada pendente ao encerrar.

---

## 1. Estado atual

| Item | Valor |
|---|---|
| Produção | **@581** (deployment `AKfycbwgfTogb7m-…`, URL `/exec` inalterada) |
| `@HEAD` / `/dev` | Sincronizado com o Git — **18/18 SHA-256** |
| Suíte (`--suite --diag`, `/dev`) | **50 casos · 801/801 · 0 falhas** |
| Diagnóstico D1 | **23 ok / 5 avisos / 0 falhas** (avisos conhecidos: `infra_abas`, `sess_saude`, `forn_integ`, `proc_regras`, `fn_orfas`) |
| Escopo clasp | **18 arquivos** (`../../.claspignore` inalterado) |
| Commits | ver `git log` — último: sincronização clasp/git/memória desta data |

---

## 2. O que foi entregue hoje

### 2.1 Correções visuais da expansão de Licitações (`../../moduloLicitados.html`)

Solicitadas pelo proprietário a partir de print da tela real:

- `#licListWrap .lic-form-col label` e `.lic-acoes-linha label`: `display:block`
  + `margin-bottom:4px` + `line-height:1.2` — labels deixaram de colar nos campos.
  Causa raiz: não existia regra global de `label` no arquivo; os labels eram `inline`.
- `#licListWrap .lic-detalhe-row > td`: `white-space:normal` (o `td` global
  herdava `nowrap` e impedia quebra de texto).
- `#licListWrap .lic-detalhe`: `align-items:start` — cards curtos não são mais
  forçados à altura do card vizinho (fim do espaço morto visível no print).
- `.lic-hist`: `overflow:hidden` + `overflow-wrap:anywhere` — histórico longo
  não vaza mais para fora do card.
- Classe divergente corrigida: o HTML gera `lic-detalhe-loading`, o CSS só
  estilizava `.lic-det-loading`; agora ambos são estilizados.
- Campos e botões do acordeão padronizados ao restante do sistema:
  - `.lic-form-col .fc` e `.lic-acoes-linha .fc`: `border:1px solid #2563eb`,
    `border-radius:var(--r-md)`, Poppins `.85rem`, `background:#fff`.
  - `.lic-btn-row .btn`: fundo `var(--brand)`, texto branco, raio 8px,
    `:hover` com `--brand-dark`, `:disabled` com opacidade.
  - `.btn-solicitar-lic`: azul sólido (gradiente violeta removido).
  - `.lic-acoes-card .lic-det-titulo`: `var(--brand)`.

### 2.2 Fase 1 do pré-carregamento — guards de troca de aba

- `var recebidosLoaded = false` e `var recebimentoLoaded = false`.
- `window.loader_recebidos`: só chama `carregarAnos()` + `carregarRegistros()`
  se `!recebidosLoaded`.
- `window.loader_recebimento`: segue chamando `initRecebimento()` e
  `mostrarListaRecebimento()` toda vez (estado da UI), mas só chama
  `carregarAnosRec()` + `carregarRecebimentos()` se `!recebimentoLoaded`.
- Flags marcadas `true` no `withSuccessHandler` de `carregarRegistros()` e
  `carregarRecebimentos()`.
- **Invalidação preservada**: os pontos de escrita (armazenar, excluir, editar,
  confirmar recebimento) chamam `carregarRegistros()` / `carregarRecebimentos()`
  diretamente, sem passar pelo loader — voltam a buscar do servidor.

**Evidência comportamental (CDP no `/dev`):** ao sair e voltar para Recebidos e
Recebimento, as flags permanecem `true`, as tabelas mantêm **621** e **140**
linhas e não aparece "Carregando" — nenhuma reconsulta ao servidor.

---

## 3. Decisões travadas (não reabrir sem pedido)

- Tudo o que está na seção 3 do checkpoint de 19/11 continua válido
  (`BdProrrogAta`, prorrogação, filtros, ordenação, cards do topo etc.).
- **A5 / CacheService para listagens grandes: rejeitado.** Limite de 100.000
  bytes por entrada; payload real de 1,45 MB. Não reabrir sem medição de tempo.
- Paginação é **no cliente** (C29), nunca no servidor.
- Não implementar P2 (SPA no iframe / agregação no servidor) sem ciclo próprio.
- Não promover versão de produção sem autorização explícita.
- Rollback = `git revert` do commit + `versionNumber` anterior, nunca `reset --hard`.

---

## 4. Próximos ciclos (não implementados)

1. **Fase 2** — paginação/virtualização cliente de Licitações (2.527 linhas sem
   paginação). Molde: C29 em Recebidos (`PAGINA_RECEBIDOS_TAM = 1000`, zero
   `google.script.run` na troca de página). Pré-requisito para a Fase 3.
2. **Fase 3** — pré-carregamento híbrido: aba ativa primeiro, demais em
   `requestIdleCallback` sequencial, `window.__moduloCache[aba]`, TTL curto,
   invalidação centralizada em escrita e fallback por aba.
3. **Fase 4** — estender a Itens/Recebimento e depois Usuários/Fornecedores,
   sempre com `--probe` antes/depois.

Estimativas dadas ao proprietário: Fase 0 ~30 min; Fase 1 ~1–1,5 h (**feita**);
Fase 2 ~3–5 h; Fase 3 ~5–10 h; Fase 4 ~3–6 h por módulo.

---

## 5. Como retomar

1. Ler este checkpoint, `../../AGENTS.md`, `../../Agents.js`, `../../sigasMemory.md`.
2. Seguir a ordem da seção 4, com medição `--probe` antes de cada mudança.
3. Validar sempre com `node smoke-p1-1\robo-smoke.mjs --suite --diag` no `/dev`.
   O robô aceita `SIGAS_TOKEN` por variável de ambiente quando a sessão do
   perfil `.perfil` expira (usar o token da sessão ativa do Chrome remoto).
4. Manter Git ↔ `@HEAD` sincronizados 18/18 SHA-256.
5. Promoção em produção só com autorização; reconferir 18/18 antes e depois.
