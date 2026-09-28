# Decisões Arquiteturais

Registro de decisões técnicas relevantes e suas justificativas.

---

## [DAR-001] Vite em vez de Next.js para o Frontend
**Data:** 2026-09-27
**Decisão:** Usar Vite + React ao invés de Next.js

**Motivo:**
- A aplicação é uma SPA (Single Page Application) — não há necessidade de SSR ou SSG
- Vite é significativamente mais rápido em desenvolvimento (HMR quase instantâneo)
- Menor complexidade de configuração para o escopo do projeto
- Next.js traria overhead desnecessário (app router, server components, etc.)

**Tradeoff aceito:** Sem SSR/SEO otimizado, mas não é um requisito para plataforma de estudo.

---

## [DAR-002] KaTeX em vez de MathJax para Renderização Matemática
**Data:** 2026-09-27
**Decisão:** Usar KaTeX

**Motivo:**
- KaTeX é ~10x mais rápido que MathJax para renderização inicial
- KaTeX renderiza de forma síncrona (sem flash de conteúdo não renderizado)
- Suporte suficiente para todas as expressões de Cálculo 2
- Bundle menor

**Tradeoff aceito:** KaTeX suporta menos macros obscuras que MathJax, mas nenhuma delas é necessária aqui.

---

## [DAR-003] SymPy como Motor CAS
**Data:** 2026-09-27
**Decisão:** Usar SymPy (Python) no backend em vez de CAS JavaScript (Nerdamer, Algebrite)

**Motivo:**
- SymPy é o CAS Python mais completo e confiável
- Suporte nativo a `integrate()` com passos via `manualintegrate()`
- Comunidade ativa, documentação extensa
- JavaScript CAS disponíveis são menos robustos para substituição trigonométrica

**Tradeoff aceito:** Requer backend Python separado; maior latência que solução client-side.

---

## [DAR-004] Entregas Verticais (Vertical Slice)
**Data:** 2026-09-27
**Decisão:** Backend e frontend desenvolvidos juntos por técnica, não por camada

**Motivo:**
- Cada entrega ao professor deve ser demonstrável e funcional
- Evita situação de "backend pronto mas sem UI para mostrar"
- Alinha com metodologia ágil e necessidade de feedback incremental

---

## [DAR-005] FastAPI como Framework Backend
**Data:** 2026-09-27
**Decisão:** Usar FastAPI em vez de Flask ou Django

**Motivo:**
- Tipagem nativa com Pydantic (validação automática de request/response)
- Documentação OpenAPI gerada automaticamente (`/docs`)
- Suporte a async/await nativo
- Performance superior ao Flask para este caso de uso
