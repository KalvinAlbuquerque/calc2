# Decisões Arquiteturais

Registro de decisões técnicas relevantes e suas justificativas.

## [DAR-010] Árvore matemática validada para funções livres no laboratório
**Data:** 2026-11-08

**Decisão:** Acrescentar uma etapa de preparação que verifica domínio e continuidade no backend e serializa a árvore matemática original. O frontend avalia apenas operações e funções explicitamente permitidas, sem executar texto do usuário. O endpoint de preparação não integra a função; a resolução simbólica continua separada.

**Motivo:** Compartilhar a entrada entre SymPy e a avaliação numérica, evitando dois parsers independentes e requisições a cada movimento dos controles. Validar no intervalo finito resolve casos trigonométricos que SymPy não certificava ao manipular o domínio real inteiro. Subexpressões preservam restrições que poderiam desaparecer por simplificação.

**Estado:** Formulário em edição separado da função aplicada. Requisições canceláveis, painéis remontados por versão e referências exatas associadas à mesma versão evitam exibir referência de outra função. Falhas mantêm a última função válida. Aplicar f ou g requer backend; depois disso as somas e explorações são locais.

**Matemática e limitações:** Gráficos e somas admitem valores negativos e limites invertidos/iguais; escala inclui zero. Propriedades aplicadas usam aproximações, com divisão da mesma partição para aditividade. Comparação amostrada não comprova a hipótese global da propriedade. Valores exatos só vêm do solver, exceto pela referência conhecida do exemplo inicial restaurável. Sem novas dependências. Contratos Python/TypeScript cobertos por fixtures geradas do serviço real.

## [DAR-009] Demonstrações didáticas locais e prática compartilhada
**Data:** 2026-11-08

**Decisão:** Manter as demonstrações de TFC e propriedades como exemplos analíticos locais, separados do solver de expressões livres. Os controles atualizam identidades conhecidas sem tráfego ao backend. Catálogo de fórmulas e funções matemáticas separado dos componentes para verificação independente por quadratura.

**Prática:** Um componente de questão reutilizado no módulo e na página própria. Radios e submissão nativos, feedback específico sem revelar a alternativa correta após erro, reset para nova tentativa e solução no acerto. Estado em reducer testável, sem pontuação ou persistência. A navegação usa botões comuns para selecionar propriedades, sem simular abas ARIA com navegação incompleta.

**Consequências:** As demonstrações não constituem prova das propriedades gerais; textos explicitam hipóteses e os intervalos do exemplo. Testes verificam matemática, estrutura e transições de estado; não substituem revisão de interação/foco e layout no navegador.

## [DAR-008] Integral definida com validação de domínio e primitiva própria
**Data:** 2026-11-08

**Decisão:** Criar um serviço independente para integral definida usando objetos SymPy, sem remover constantes das strings do solver indefinido. Validar continuidade real no intervalo fechado antes de aplicar F(b)−F(a), inclusive subexpressões anteriores à simplificação. Aceitar somente operações matemáticas listadas em um parser AST restrito.

**Integração:** Os seis exemplos numéricos possuem mapeamento simbólico explícito; `pi` é preservado. A API roda em threadpool. O frontend solicita a resolução por ação do usuário, cancela requisições ao sair do exemplo e compara localmente novas somas com o resultado obtido. Erros da API são normalizados para mensagens legíveis.

**Limite aceito:** Esta entrega retorna somente avaliação simbólica exata com aproximação numérica. Sem prova de continuidade ou primitiva avaliável, responde 501; integrais impróprias ficam fora do escopo. O primeiro passo identifica a primitiva, mas não reproduz toda a técnica para obtê-la. Não foram adicionadas dependências.

## [DAR-006] Proposta de integração modular do Integral Lab
**Data:** 2026-11-08
**Status:** Proposta para implementação, sem migração executada.

**Direção proposta:** Construir uma experiência unificada sobre React + TypeScript + Vite e FastAPI + SymPy, portando os componentes cliente do Integral Lab. O projeto externo não contém backend próprio; suas simulações locais serão conectadas ao nosso serviço simbólico por um novo módulo de integral definida.

**Motivo:** Reaproveitar os dois conjuntos de recursos sem duplicar aplicações ou infraestrutura. Manter somas de Riemann locais para interação fluida e avaliação simbólica no servidor. Compartilhar navegação, renderização matemática e linguagem visual; o design final ainda será definido.

**Consequências:** Extrair o componente monolítico externo, adaptar CSS e dependências, estabelecer catálogo equivalente entre TypeScript e Python e criar contrato específico para integral definida. Não exige adotar Next.js nem altera a decisão DAR-001.

**Escopo e critérios:** [Plataforma unificada](../specs/plataforma-unificada.md).

## [DAR-007] Primeira entrega da plataforma unificada
**Data:** 2026-11-08

**Decisão:** Implementar navegação por hash com links nativos e carregamento sob demanda, sem biblioteca de roteamento adicional. Isso permite links diretos e histórico em hospedagem estática sem exigir regras de fallback no servidor. Adotar os tokens PANDORA existentes, uma home centrada no gráfico e um módulo próprio para o laboratório.

**Integração:** Extrair catálogo, cálculo e gráfico para módulos independentes. A simulação permanece local; valores exatos do catálogo são explicitamente apresentados como conhecidos. Manter FastAPI e seus contratos intactos nesta entrega. A ponte simbólica é a próxima entrega vertical.

**Verificação:** Usar o runner de testes nativo do Node com TypeScript já instalado para cálculo e renderização React no servidor. O comando `npm test` requer Node 24 ou compatível com `module.registerHooks`. Não foram adicionadas dependências. Revisão visual e testes de interação reais ainda são necessários.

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
