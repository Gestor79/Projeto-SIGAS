# CHECKPOINT DE CONTINUIDADE — Fase 3 (pré-carregamento híbrido) (24/11/2026)

> **PONTO DE PARADA.** Fase 3 concluída, validada e sincronizada.
> Git ↔ `@HEAD` **18/18 SHA-256**. **Produção permanece @581** — nenhuma
> promoção de versão.

## 1. Estado atual

| Item | Valor |
|---|---|
| Produção | **@581** (deployment `AKfycbwgfTogb7m-…`) |
| `@HEAD` / `/dev` | Sincronizado com Git — **18/18 SHA-256** |
| Suíte (`--suite --diag`) | **50 casos · 807/807 · 0 falhas** |
| D1 | **24 ok / 4 avisos / 0 falhas** |
| Escopo clasp | 18 arquivos |

## 2. O que foi entregue (Fase 3)

Arquivo: `../../moduloLicitados.html`. Nenhuma lógica de negócio alterada — só
orquestração de carga e invalidação.

### Núcleo do cache (logo após o boot, ~4092)
```
window.__moduloCache = {};
var MODULO_TTL_MS = 60000;
__moduloFresco(aba)   // ts dentro do TTL
__moduloMarca(aba)    // registra ts no sucesso do loader
__moduloInvalida(aba) // apaga a entrada (escrita)
__moduloPreCarregar() // fila ['recebidos','recebimento','itens'] em idle sequencial
```

### Loaders conectados ao cache
- `loader_licitacoes` (~6383), `loader_recebidos` (~4161),
  `loader_recebimento` (~4839), `loader_itens` (~6193).
- Cada um: se fresco → retorna; se expirado → limpa a flag da aba e recarrega.
- Marcas no sucesso: `carregarRegistros` (~4178), `carregarRecebimentos`
  (~4930), `carregarItens`/loader itens (~6197), `_licCarregarLista` (~6410).

### Gatilho da pré-carga
No boot, após chamar o loader da aba ativa (~4084):
```
if (typeof window.__moduloPreCarregar === 'function') window.__moduloPreCarregar();
```

### Invalidação — 15 escritas mapeadas
| Escrita | Ação no sucesso | Aba invalidada |
|---|---|---|
| `armazenarItemLicitado` | `carregarRegistros()` | recebidos |
| `excluirRegistroLicitado` | `carregarRegistros()` | recebidos |
| `atualizarRegistroLicitado` | `carregarRegistros()` | recebidos |
| `confirmarRecebimento` | `carregarRecebimentos()` | recebimento |
| `salvarItemBR` / `excluirItemBR` | `carregarItens()` | itens |
| `salvarItemBDBRList` / `excluirItemBDBRList` | `carregarListaItens()` | itens |
| `salvarLicitacaoLote` / `salvarLicitacao` / `excluirAtaLicitacao` / `excluirLicitacao` / `prorrogarAta` | `licLoaded=false; carregarLicitacoes()` | licitacoes |
| `salvarControleProrrogacao` / `excluirControleProrrogacao` | `carregarControleLic()` | licitacoes |

### Evidência CDP no `/dev`
- Após o boot: 4 abas no cache com timestamps sequenciais (pré-carga em idle).
- Trocar `licitacoes → recebidos → itens → licitacoes`: timestamps **não**
  mudam, flags permanecem `true`, linhas estáveis (350 / 621 / 140 / 1169).
- `__moduloInvalida('recebidos')` remove a entrada do cache.

⚠️ Licitações leva ~17 s (obterOpções + listarLicitacoes); medições com 15 s
podem mostrar `licLoaded:false` falsamente — esperar ~20 s.

## 3. Decisões travadas

Todas as anteriores continuam válidas. Em particular: A5/CacheService
rejeitado (aqui o cache é só em memória da página, sem persistência), paginação
só no cliente, P2 fora do lote, produção só com autorização, rollback por
`git revert` + versão anterior.

## 4. Próximo ciclo

**Fase 4** — estender o padrão (cache + paginação + pré-carga) para Itens/
Recebimento e depois Usuários/Fornecedores, sempre com `--probe` antes.

## 5. Como retomar

Ler este checkpoint + `CHECKPOINT_CONTINUIDADE_FASE2_2026-11-24.md` +
`CHECKPOINT_CONTINUIDADE_SELECT2_2026-11-24.md` +
`CHECKPOINT_CONTINUIDADE_FASE1_2026-11-23.md` +
`CHECKPOINT_CONTINUIDADE_EXPANSAO_LIC_2026-11-19.md`, `../../AGENTS.md`, `../../Agents.js`,
`../../sigasMemory.md`. Validar com `node smoke-p1-1\robo-smoke.mjs --suite --diag`
no `/dev` (token via `SIGAS_TOKEN`). Medir com `--probe` antes de cada mudança.
Manter Git ↔ `@HEAD` 18/18. Promoção só com autorização.
