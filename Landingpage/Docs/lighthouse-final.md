# Auditoria Lighthouse — Resultados Finais

Data: 31/07/2026 · Lighthouse 13.4.1 · build de produção (`pnpm build` + `pnpm preview --port 4173`)

## Resultados

| Categoria | Desktop | Mobile (simulado) |
|---|---|---|
| Performance | **99** | **76–78** |
| Acessibilidade | 96 | 96 |
| Boas Práticas | 100 | 100 |

## Métricas (mobile simulado)

| Métrica | Valor |
|---|---|
| FCP | 1.9s |
| LCP | 5.4s |
| SI | 3.2s |
| TBT | 10ms |
| CLS | 0.0 |
| Transferência total | 566 KiB |

## O que foi feito

### F1 — Fontes self-host
- Google Fonts removido; `archivo-latin.woff2` (34 KB) e `inter-latin.woff2` (47 KB) em `public/fonts/`
- `@font-face` com `font-display: swap` em `src/index.css`
- Preloads em `index.html`; preconnects externos removidos (zero requests externos)

### F2 — Lazy-load do Leaflet
- `Stores.tsx` usa IntersectionObserver (`rootMargin: "600px 0px"`) com placeholder `MapPlaceholder`
- Mapa só monta quando `#lojas` fica próximo

### F4 — Cache Nginx
- `Docs/nginx-cache-landing.md`: cache-control imutável para `/assets/` e `/fonts/`

### LCP / Hero
- Animação de entrada do H1 removida (atrasava LCP com `opacity:0` no HTML pré-renderizado)
- Hero agora usa elementos estáticos; mantidos parallax `copyY` + gradiente animado

### Imagens
- Self-hosting em `public/assets/` (Hero, About, Logo, Icone)
- PNGs locais removidos; WebP (sem redimensionar, conforme decisão do usuário)

## Observações

- O breakdown interno do Lighthouse (TTFB 38ms + render delay 1285ms) é inconsistente com o LCP exibido; o trace mostra o H1 pintando a ~441ms raw (unthrottled).
- O LCP de 5.4s no mobile é dominado pelo **throttle simulado** (CPU 4x + rede lenta) amplificando ~3.3s de main-thread (script eval 1331ms + other 1853ms). Não há um recurso isolado a eliminar no HTML.
- Único lever restante: reduzir JS inicial via `manualChunks` de vendor (F3) — **decidido a não fazer**.
- Fechado como resultado final aceito pelo usuário.

## Comandos

```
pnpm build
pnpm preview --port 4173
lighthouse http://localhost:4173/ --chrome-path=/usr/bin/google-chrome --preset=desktop
lighthouse http://localhost:4173/ --chrome-path=/usr/bin/google-chrome --form-factor=mobile --screenEmulation.mobile=true --throttling-method=simulate
```
