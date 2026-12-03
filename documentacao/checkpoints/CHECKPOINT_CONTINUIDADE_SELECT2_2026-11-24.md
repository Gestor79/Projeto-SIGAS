# CHECKPOINT DE CONTINUIDADE — Correção CSS do Select2 (24/11/2026)

> **PONTO DE PARADA.** Implementado, validado e sincronizado. Git ↔ `@HEAD`
> **18/18 SHA-256**. **Produção permanece @581** — nenhuma promoção de versão.

## 1. Estado atual

| Item | Valor |
|---|---|
| Produção | **@581** (deployment `AKfycbwgfTogb7m-…`, URL `/exec` inalterada) |
| `@HEAD` / `/dev` | Sincronizado com o Git — **18/18 SHA-256** |
| Suíte (`--suite --diag`, `/dev`) | **50 casos · 801/801 · 0 falhas** |
| Diagnóstico D1 | **24 ok / 4 avisos / 0 falhas** (avisos: `infra_abas`, `forn_integ`, `proc_regras`, `fn_orfas`) |
| Escopo clasp | **18 arquivos** |

## 2. O que foi entregue hoje

Correção do CSS do Select2 em `../../moduloLicitados.html` e `../../moduloUsuarios.html`.

**Causa raiz:** o CSS do CDN `select2@4.1.0-rc.0` é injetado em `document.head`
pelo `sigasLazy.css()` (linha ~2700) **depois** do `<style>` inline do app. Com
especificidade igual, a regra do CDN vence por cascata, produzindo borda
`#aaa`, raio `4px`, fonte `16px`, altura `28px` — diferente do padrão do sistema.

**Correção:** regras com prefixo `body` (especificidade maior que o CDN),
vals copiados do campo nativo `.fc` de cada contexto:

- Base: borda `1px solid #2563eb`, raio `var(--r-md)` (8px), fundo branco,
  Poppins `.82rem`, altura 34px, padding `4px 10px`.
- `.select2-selection__rendered`: fonte/line-height/cor iguais ao `.fc`.
- `.select2-selection__placeholder`: `var(--muted)`.
- `.select2-selection__arrow`: altura 32px.
- Dropdown, search field e results: borda/raio Poppins.
- `.filter-bar`: borda `var(--border)`, fundo `#f8fafc`.
- `.ws-grid`: altura 29px (igual ao `.fc` do workspace).
- `.modal-overlay`: altura **43px** (igual aos `.fc` do modal — `padding
  10.4px 13.6px`), com rendered/placeholder/arrow em `line-height:41px`.

> **2ª passada:** a 1ª tentativa usou 29px também no modal; o proprietário
> apontou a diferença de altura no print. Corrigido para 43px e confirmado por
> CDP: `select2 43px = nativo 43px`. Ao validar no Chrome remoto, recarregar com
> `_cb=` — o iframe guarda o HTML em cache e mostra a versão antiga.

Nenhuma lógica, ID, função, atributo ou contrato alterado — somente CSS.

**Evidência CDP no `/dev`:** `.select2-selection--single` do workspace passou de
`border #aaa / radius 4px / font 16px / height 28px` para
`border #2563eb / radius 8px / font 13.12px / height 29px`; no modal, para
`height 43px`, idêntico ao `.fc` nativo. Print final: `modal-final.png`.

## 2b. Cards de processo — 3 estados e ordem (24/11/2026)

- `renderizarDetalheLic()` (`../../moduloLicitados.html`): classe `.lic-sem-of`
  (azul, borda `#2563eb`) quando `numeroOF` vazio; `.lic-pendente` (vermelho)
  quando tem OF e `pendente > 0`; verde (padrão) quando tem OF sem pendência.
  Antes, sem OF caía no verde porque a decisão era só `pendente > 0`.
- `_ordenarProcessosPorPendencia()` (`../../mdlicitados.js`): níveis `0 vermelho,
  1 azul, 2 verde`, desempate por Nº Processo. Função única usada nos dois
  caminhos (pré-carga em lote e clique). Antes era pendência decrescente com
  zero por último.
- Validado: `node --check ../../mdlicitados.js` OK; suíte 50/50, 801/801; D1 24/4/0.

## 3. Decisões travadas

Todas as do checkpoint de 19/11 e 23/11 continuam válidas. Em particular:
A5/CacheService rejeitado, paginação só no cliente, P2 fora do lote, produção
só com autorização, rollback por `git revert` + versão anterior.

## 4. Próximos ciclos

1. **Fase 0** — medição `--probe` baseline (ainda não feita formalmente).
2. **Fase 2** — paginação cliente de Licitações (2.527 linhas).
3. **Fase 3** — pré-carregamento híbrido em idle.
4. **Fase 4** — extensão aos demais módulos.

## 5. Como retomar

Ler este checkpoint + `CHECKPOINT_CONTINUIDADE_FASE1_2026-11-23.md` +
`CHECKPOINT_CONTINUIDADE_EXPANSAO_LIC_2026-11-19.md`, `../../AGENTS.md`, `../../Agents.js`,
`../../sigasMemory.md`. Validar com `node smoke-p1-1\robo-smoke.mjs --suite --diag`
no `/dev` (token via `SIGAS_TOKEN` se a sessão do perfil expirar). Manter
Git ↔ `@HEAD` 18/18. Promoção em produção só com autorização.
