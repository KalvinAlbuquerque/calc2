# AGENT.md — Cálculo 2: Plataforma de Resolução de Problemas

## Visão Geral
Plataforma web didática para resolução passo a passo de problemas de Cálculo 2 (integrais e derivadas), com interface visual e explicações pedagógicas.

---

## Stack

| Camada       | Tecnologia                          |
|--------------|-------------------------------------|
| Frontend     | React + TypeScript (Vite)           |
| Estilo       | Tailwind CSS + shadcn/ui            |
| Animações    | Framer Motion                       |
| Math Render  | KaTeX                               |
| Backend      | FastAPI (Python 3.11+)              |
| CAS Engine   | SymPy                               |
| Testes Back  | Pytest                              |
| Testes Front | Vitest + React Testing Library      |
| Deploy       | Frontend → Vercel · Backend → Railway |

---

## Regras de Desenvolvimento

### Entregas Incrementais (Vertical Slice)
- Cada entrega implementa uma técnica completa: backend + frontend juntos
- Nenhum módulo backend é entregue sem sua contraparte visual no frontend
- Cada entrega deve ser demonstrável e funcional ao professor

### Código Performático
- Backend: endpoints assíncronos com `async/await`; respostas tipadas com Pydantic
- Frontend: componentes memoizados onde necessário; KaTeX no lugar de MathJax; lazy loading de rotas
- Sem dependências desnecessárias; justificar cada pacote adicionado

### Documentação Obrigatória
- Toda alteração → atualizar este `AGENT.md` na seção Changelog
- Toda nova feature → spec criada ou atualizada em `specs/`
- Toda decisão arquitetural → registrada em `docs/decisoes.md`

### Testes e PoW (Proof of Work)
- Toda entrega inclui testes unitários cobrindo os casos da técnica implementada
- PoW = output real de teste passando, registrado no Changelog abaixo
- Backend: `pytest` com casos conhecidos (ex: ∫x² dx = x³/3 + C)
- Frontend: teste de renderização do componente de passos

---

## Estrutura do Projeto

```
calculo2/
├── AGENT.md                  ← este arquivo
├── specs/                    ← especificações por módulo
│   ├── integral-indefinida.md
│   ├── ui-components.md
│   └── api-contract.md
├── docs/                     ← documentação pedagógica e técnica
│   ├── decisoes.md
│   ├── tabela-derivadas.md
│   └── tabela-integrais.md
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── routers/
│   │   │   └── integral.py
│   │   ├── services/
│   │   │   └── integral_solver.py
│   │   └── models/
│   │       └── schemas.py
│   ├── tests/
│   │   └── test_integral.py
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/       ← chamadas à API
    │   └── types/
    ├── package.json
    └── vite.config.ts
```

---

## Entregas

### Entrega 1 — Integral Indefinida (concluída)
**Escopo:**
- [x] Scaffold backend + frontend alinhados
- [x] Integrais Imediatas (UI conectada)
- [x] Integrais Semi-imediatas (UI conectada)
- [x] Substituição de Variável (UI conectada)
- [x] Integração por Partes (UI conectada)
- [x] Substituição Trigonométrica (UI conectada)

**Status:** Entrega 1 completa — todas as técnicas funcionando no backend e desbloqueadas no frontend

---

## Changelog

### [Superfícies e curvas de nível: ponto P, fibras e escalas] — 2026-12-06
Página renomeada para “Superfícies e curvas de nível”. Câmera corrigida: a inclinação positiva mostrava a superfície por baixo do plano xy e o eixo y ficava encurtado. Agora a convenção é inclinação positiva = vista de cima, com vista inicial de livro-texto (azimute 120°, inclinação 25°: x vindo para a esquerda, y para a direita, z para cima). “Visão superior” usa 90°. Eixos x, y e z com marcas numéricas (passos 1, 2, 2,5 ou 5 × 10ᵏ), setas e grade xy; o plano XY também ganhou escala.

Ponto P(x₀, y₀) em qualquer superfície, escolhido por controles deslizantes, campos numéricos ou arrastando no plano XY. Animações “Percorrer Cₓ” (x varia), “Percorrer C_y” (y varia) e, no paraboloide, “Seguir a curva de nível”. Camadas novas: “Fibras Cₓ e C_y” (traços nos planos y = y₀ e x = x₀, convenção de Stewart §14.3), “Linhas de projeção” (P → plano xy → eixos, com x₀, y₀ e z₀), “Retas tangentes” (inclinações ∂f/∂x e ∂f/∂y) e “Curva de nível de P” (malha 96 × 96). Derivadas no ponto por diferenciação automática (números duais) sobre a árvore validada, sem diferenças finitas. Pontos críticos dos exemplos marcados e classificados (DAR-016). O vetor gradiente continua fora da página, conforme a decisão de 2026-11-25.

**Ajustes na mesma data:** coordenadas ao lado de P no 3D, P(x₀; y₀; z₀), e no plano XY, (x₀; y₀). Painel de edição rápida ao lado do gráfico com z = f(x,y), domínio e x₀/y₀ (aceita vírgula decimal, valida o domínio; z₀ = f(x₀,y₀) é calculado, não editável). O formulário recolhido “Testar minha função” foi substituído por esse painel.

**PoW:** frontend `npm test`: **89 passed, 0 failed** (7 testes novos: derivadas automáticas × fórmulas analíticas e × diferenças centrais para todas as regras, pontos críticos com ∇f = 0 e teste da segunda derivada, convenção da câmera, escalas, fibras e curva de nível de P). `npm run build` e `tsc` aprovados; lint só com o aviso preexistente em `NotInScope.tsx`. Capturas estáticas do paraboloide e da sela em Chrome headless conferidas; arrastar e animar no navegador ainda precisam de revisão ao vivo.

### [Integração em uma variável com parâmetros] — 2026-11-25
A Teoria agora apresenta a integração de funções de várias variáveis em relação a x ou y, mantendo a outra variável fixa. O exemplo mostra as primitivas com C(y) e C(x) e uma integral definida em x cujo resultado continua dependendo de y. O link do explorador abre esse capítulo.

**PoW:** 82 testes de frontend aprovados e build concluído.

### [Exemplo de integral dupla] — 2026-11-25
A Teoria apresenta o capítulo Gráficos de funções de duas variáveis e, em Integrais duplas, a resolução do volume sob o paraboloide no domínio do explorador. Superfícies 3D oferece um link para o cálculo.

O índice de A Teoria agora exibe apenas os títulos dos tópicos Centroide e Gráficos de funções de duas variáveis. Os 82 testes de frontend passaram após o ajuste.

**PoW:** 82 testes de frontend aprovados, build concluído e lint com o aviso preexistente em `NotInScope.tsx`.

### [Interface de desenho do centroide] — 2026-11-25
O modo Desenhar polígono tem plano cartesiano ampliado com vértices identificados e fechamento tracejado. Os campos, a tabela de coordenadas e os controles ficam ao lado do plano em telas largas e abaixo em telas estreitas.

**PoW:** 82 testes de frontend aprovados, build concluído e lint com o aviso preexistente em `NotInScope.tsx`. Conferência visual em navegador pendente.

### [Centroide de regiões planas] — 2026-11-25
Adaptadas as duas entradas do projeto do Aurélício em Aplicações da integral. O laboratório calcula o centroide de uma região entre curvas por integração simbólica dos momentos ou de um polígono simples pela soma orientada das arestas. A interface marca o centroide no gráfico e permite desenhar ou digitar vértices. A Teoria e Tabelas incluem o tópico. Contrato e escopo em `specs/api-contract.md` e `specs/centroide.md`, com decisão em DAR-015.

**PoW:** 215 testes de backend e 82 de frontend aprovados. Build aprovado e lint com o aviso preexistente em `NotInScope.tsx`. Clique, toque e aparência aguardam revisão em navegador.

### [Demonstrações de curvas de nível] — 2026-11-25
A sela e a superfície de dois anéis têm animações de corte com pausa automática nas alturas em que os contornos mudam. No paraboloide, um ponto nas duas vistas percorre uma curva de nível ou atravessa níveis em direção a alturas maiores. Capítulo e explorador de superfícies concentram o conteúdo em curvas de nível, com a seção de gradiente removida.

O exemplo “Domínio parcial” foi removido do seletor. A suíte de frontend voltou a passar com 81 testes.

**PoW:** 81 testes de frontend aprovados, incluindo a conectividade dos contornos do exemplo de dois anéis. Build concluído e lint com o aviso preexistente em `NotInScope.tsx`. Interação e ritmo das animações aguardam revisão em navegador.

### [Teoria e laboratório de superfícies de duas variáveis] — 2026-11-25
Adicionados o capítulo de superfícies em A Teoria e o acesso direto a Superfícies 3D no menu. O laboratório começa com o paraboloide cortado em z=0,5 e a projeção XY sincronizada. Os quatro exemplos aplicam imediatamente função, domínio e corte. Função personalizada e gradiente ficam em painéis expansíveis.

**PoW:** 80 testes de frontend aprovados, build concluído e lint com apenas o aviso preexistente em `NotInScope.tsx`. Revisão visual e de interação em navegador pendente.

### [Contraste do plano Z] — 2026-11-25
Com o plano de corte ativo, a malha perde os contornos de cada célula e as camadas auxiliares ficam atenuadas. O plano recebe preenchimento mais visível e a interseção ganha um contorno claro no gráfico 3D e na projeção xy.

**PoW:** 79 testes de frontend aprovados, build concluído e lint com o aviso preexistente em `NotInScope.tsx`. Conferência visual em navegador pendente.

### [Cortes e malhas de revolução] — 2026-11-25
Corrigido o encadeamento das curvas de nível e adicionados o corte móvel da malha e sua projeção em uma vista xy. Gráficos de revolução usam o rótulo Z e começam em 360°. Volumes de eixo horizontal usam os raios interno e externo da região na volta completa, incluindo discos quando a região cruza o eixo. A superfície lateral usa apenas a curva geradora.

**PoW:** Frontend com 79 testes aprovados, build concluído e lint com apenas o aviso preexistente em `NotInScope.tsx`. Revisão visual e de interação em navegador pendente. A malha do giro parcial ainda pode apresentar sobreposição quando a região cruza o eixo.

### [UX de estudo matemático] — 2026-11-12
Reorganizado o frontend mantendo PANDORA: cabeçalho com ferramentas agrupadas, índices de assunto em Explicações/Aplicações/Prática, uma atividade por vez e controles avançados recolhidos. Explicações agora oferece capítulos próprios de área, volume, arco e superfície, com interpretação, hipóteses e exemplos desenvolvidos. Laboratórios iniciam pelo exemplo/gráfico; resoluções usam lista contínua de passos; câmera, propriedades e conteúdo complementar abrem sob demanda. Links com `?tema=` conectam teoria, prática e laboratórios e preservam histórico; mudança de assunto conserva o foco local. Spec em `specs/ux-estudo-matematico.md`; DAR-014 registra a organização.

**PoW:** `npm test`: **77 passed, 0 failed**; build TypeScript/Vite aprovado (468 módulos); lint sem erros e somente aviso preexistente em NotInScope.tsx. Cobertura adicional de capítulos, fórmulas KaTeX, links diretos, atividade única, disclosures iniciais, destinos da navegação e preservação das respostas reais da API. Backend e contratos não alterados; suíte Python não reexecutada nesta etapa.

**Limite:** A ferramenta de navegador retornou inventário vazio. Sem alegação de revisão visual/interação real desktop/mobile; teclado, histórico real e fluidez devem ser conferidos ao vivo. Nenhuma dependência nova.

---

### [Derivadas parciais + gradiente + curvas de nível + visão superior] — 2026-11-25

**Escopo:**
- [x] Renomear "Explicações" → "A Teoria" e "Referências" → "Tabelas" na navegação
- [x] Diagrama bidirecional f ↔ F (derivar/integrar) na seção de primitivas em A Teoria
- [x] Backend: `prepare_surface` retorna `gradient_x_latex` e `gradient_y_latex` (SymPy diff + to_latex)
- [x] Frontend: `PreparedSurface` ampliada com campos de gradiente; `INITIAL_SURFACE` com `2x`/`2y`
- [x] `surfaceMesh` retorna `{mesh, grid}` em vez de `Mesh` para expor a malha interna
- [x] `levelCurves(grid)` — marching squares para curvas z=c na superfície 3D
- [x] `contourProjection(curves)` — projeção das curvas no plano xy (z=0)
- [x] `fibersX(grid)` / `fibersY(grid)` — cortes x=const e y=const
- [x] `GeometryView` com checkboxes de camadas (Superfície, Curvas z=c, Projeção xy, Fibras x, Fibras y)
- [x] Botão "Visão superior" na câmera → elevation=90° (top-down)
- [x] `SurfacesPage` passa todas as camadas ao `GeometryView` e exibe painel de gradiente ∇f
- [x] Backend: solver `solve_partial` (SymPy diff por variável, passos didáticos, gradiente vetorial)
- [x] Rota `POST /api/v1/partial/solve` com schemas `PartialRequest` / `PartialResponse`
- [x] Frontend: tipos `PartialEntry`/`PartialResponse` em `solution.ts`, método `solvePartial` em `api.ts`
- [x] Página `/derivadas-parciais` com exemplos pré-definidos, formulário e StepCard por variável
- [x] Navegação: "Derivadas parciais" no grupo Resolver; `'parciais'` no `SECONDARY_NAVIGATION`

**PoW:** `pytest -q` (backend): **207 passed, 0 failed**; `npm test --run` (frontend): **77 passed, 0 failed**; `npm run build`: TypeScript/Vite aprovado sem erros; `npm run lint`: somente aviso preexistente em `NotInScope.tsx`. Fixtures JSON regeneradas via `export_application_fixtures.py` para incluir `gradient_x_latex`/`gradient_y_latex`.

**Limite:** Revisão visual (curvas de nível, checkboxes, visão superior) não verificada em browser real — deve ser confirmada ao vivo. Marching squares gera segmentos individuais (não polylines contínuas), o que pode causar gaps visuais em curvas complexas.

### [Aplicações geométricas e superfícies sem IA] — 2026-11-12
Implementado o escopo aprovado de `specs/integracao-mat2-sem-ia.md`: área entre curvas, discos/arruelas/cascas, arco, superfície lateral e explorador z=f(x,y). Formulários e exemplos, regiões e anotações exatas, malhas SVG com escala uniforme, θ/câmera/reset, passos determinísticos e atividades. Links à home, explicações, referências e prática. Novos endpoints FastAPI com validação e orçamento de 12 segundos em processos descartáveis. Sem código/assets copiados da origem, pacote gráfico ou dependência de IA. DAR-013 registra a alternativa SVG ao JSXGraph proposto.

**PoW real:** Backend `pytest -q`: **188 passed in 10.52s**. Frontend `npm test`: **71 passed, 0 failed**. Build aprovado (460 módulos); lint sem erros, somente aviso preexistente em NotInScope.tsx. Dez aplicações e três superfícies exportadas do Python verificam contratos, quadratura independente e fórmulas no TypeScript. Testes incluem domínio, geometria, rotas ASGI e encerramento real do worker por timeout.

**Limite de validação:** Inventário da ferramenta de navegador vazio; tentativa de abrir IAB retornou `Browser is not available: iab`. QA visual, cliques, teclado/toque e desempenho real continuam pendentes. Implementação e checks automatizados concluídos; não declarar aceite completo do marco 6.

**Verificação local HTTP:** Frontend em `http://127.0.0.1:5173` e API em `http://127.0.0.1:8000`, iniciados para revisão. `/health` pelo proxy respondeu `ok`; resolução de área entre x e x² em [0,1] pelo proxy retornou `1/6` e cinco passos. Última regressão completa do backend: **188 passed in 11.61s**. Retomada e roteiro de QA em `docs/retomada-2026-11-12.md`.

### [Planejamento — integração do mat2 sem IA] — 2026-11-12
Revisão estática do projeto `Downloads/mat2-main/mat2-main` e nova proposta em `specs/integracao-mat2-sem-ia.md`: aplicações da integral (área, volume, arco e superfície lateral) e explorador de superfícies 3D. Identificada a separação entre gráficos existentes e resoluções atualmente geradas pela IA. Planejados formulários, validação e cálculos determinísticos, sem Chainlit/LangChain/Gemini. Proposta arquitetural em DAR-012, aguardando aprovação do usuário antes de implementar.

**Validação:** análise de código e conferência documental; nenhuma aplicação alterada, dependência instalada ou suíte executada. QA de navegador continua pendente.

### [Planejamento — integração mat2 / Torno] — 2026-11-12
Análise estática do segundo projeto externo em `Downloads/mat2-main/mat2-main`. Aberta `specs/aplicacoes-integral-mat2.md` com inventário do tutor Gemini/Chainlit e gráficos 2D/3D, diferenças entre visualização e cálculo verificado, propostas de arquitetura, escopo matemático, dúvidas e marcos de integração. Implementação depende de aprovação explícita do usuário. Proposta arquitetural em DAR-011.

**Validação:** Leitura do código/configuração/testes da origem e comparação com pontos de entrada atuais. Nenhuma dependência instalada, chamada de IA ou implementação realizada; testes de aplicação e QA visual não executados nesta etapa documental.

### [Terminologia de integrais semi-imediatas] — 2026-11-10
Padronizado o rótulo “Integral Semi-imediata” na interface e nas especificações. O identificador `quasi_immediate` mantém a compatibilidade com a API.

**PoW:** Frontend `npm test`: **51 testes passaram**. Backend `pytest -q`: **151 testes passaram**. Build aprovado.

### [Explicações de integrais definidas e seleção no laboratório] — 2026-11-10
A aba Explicações apresenta área com sinal, somas de Riemann, TFC e um exemplo resolvido. Selecionar um exemplo no laboratório aplica imediatamente a função, o intervalo e a referência exata. Funções digitadas continuam passando pela validação ao aplicar.

**PoW:** Frontend `npm test`: **50 testes passaram**. Build aprovado. Lint com o aviso preexistente em `NotInScope.tsx`. Interação em navegador pendente.

### [Notação e explicações] — 2026-11-10
Entradas, exemplos e campos textuais da API usam `^` para potências. A API aceita a sintaxe legada com dois asteriscos. As explicações das integrais imediatas e semi-imediatas e os passos dos solvers exibem fórmulas em linha com KaTeX.

**PoW:** Backend `pytest -q`: **151 testes passaram**. Frontend `npm test`: **49 testes passaram**. Build aprovado. Lint com o aviso preexistente em `NotInScope.tsx`.

### [Encerramento e retomada] — 2026-11-09
**Registro:** `docs/retomada-2026-11-09.md` reúne objetivo, escopo implementado, limites, comandos, resultados reais dos testes e sequência de retomada. Implementação enviada em `5e6be75` para `origin/main`. Próxima etapa: QA visual e interação em navegador, ainda pendentes; depois analisar o próximo projeto informado. Registro apenas documental, sem nova execução das suítes ou encerramento de processos.

### [1.5.0 — Laboratório geral] — 2026-11-08
**O que foi feito:** Entrada livre de f(x), limites e g(x); preparação validada pelo backend com árvore matemática interpretada localmente. Gráfico com sinais negativos e limites invertidos/iguais, acumulação da função aplicada, propriedades numéricas e gráficos para funções informadas. Exemplos fixos viraram atalhos/explicações guiadas. Sem valor exato fictício: referência vinculada à versão e obtida pelo TFC. Edição separada de aplicação, cancelamento e preservação do último gráfico válido. Contrato da API, README, spec e DAR-010 atualizados.

**PoW real:** Backend `pytest -q`: **151 passed in 8.88s**. Frontend `npm test`: **49 passed, 0 failed**. Casos reais exportados de Python e interpretados em TypeScript validam 12 funções/intervalos; cobertura adicional para domínio, signos, limites, extremos de amostragem e rotas ASGI. `npm run build`: aprovado; `npm run lint`: sem erros e somente aviso preexistente em `NotInScope.tsx`. Não foi feita revisão visual ou interação real em navegador; essa pendência continua explícita.

### [Planejamento — laboratório geral] — 2026-11-08
**O que foi feito:** Entrada livre de função e limites adicionada explicitamente ao plano de `specs/plataforma-unificada.md`, incluindo gráfico com sinal, somas, TFC, aplicação às propriedades e validação de domínio. Separadas as pendências de implementação, QA em navegador e futuras integrações. Alteração somente documental, sem novos testes executados.

### [1.4.0 — Conteúdo didático] — 2026-11-08
**O que foi feito:** TFC partes I e II com gráfico de acumulação e leitura de taxa instantânea; quatro propriedades com gráficos e controles (orientação, divisão, coeficientes e comparação); questão de Riemann com radios nativos, conferência explícita, dicas específicas e nova tentativa. Atividade no módulo e em `/#/pratica`, com componente compartilhado. Hipóteses matemáticas e limites da atividade explícitos. Sem dependências ou alterações de backend.

**PoW real:** `npm test`: **27 passed, 0 failed**. Novos testes verificam identidades por quadratura, derivada por diferenças finitas, sintaxe KaTeX, renderização e transições do estado da questão. `npm run build`: TypeScript + Vite aprovado, 447 módulos. `npm run lint`: 0 erros, aviso preexistente em `NotInScope.tsx`. Backend não reexecutado nesta etapa; último resultado: 121 testes passando na entrega 1.3.0. Revisão visual e interações reais no navegador permanecem pendentes.

### [1.3.0] — 2026-11-08
**O que foi feito:** Entrega vertical da ponte entre Riemann e TFC. Novo endpoint `/api/v1/integral/definite/solve`, schemas e serviço com parser restrito, continuidade no intervalo e avaliação simbólica dos limites. Frontend com botão de resolução, passos, tratamento de erros/cancelamento e comparação atualizada localmente. Expressões do catálogo mapeadas para SymPy e limite `pi` preservado. Contrato, spec e DAR-008 atualizados.

**PoW real:** Backend `pytest -q`: **121 passed in 4.47s** (34 novos casos, incluindo os seis exemplos, domínio, limites invertidos/iguais, erro 501 e aplicação ASGI). Frontend `npm test`: **18 passed, 0 failed**. `npm run build`: aprovado, 442 módulos. `npm run lint`: 0 erros, aviso preexistente em `NotInScope.tsx`. Revisão visual e interação em navegador permanecem pendentes; testes de UI são de renderização estática e cliente HTTP simulado.

### [1.2.0 — Frontend] — 2026-11-08
**O que foi feito:** Primeiro marco da plataforma unificada: home com gráfico, navegação por URL hash e histórico, páginas com lazy loading, referências acessíveis separadamente e módulo de integral definida com seis funções, três somas de Riemann, 2–1.000 retângulos e lupa acessível por controles. Catálogo, funções numéricas e gráfico foram separados. Introdução anterior às primitivas preservada em Explicações. Backend e solvers não alterados.

**Docs:** Acompanhamento em `specs/plataforma-unificada.md`; decisões em DAR-007. A ponte com o backend, TFC completo, propriedades e prática permanecem para próximas entregas.

**PoW real:** `npm test`: 14 passed, 0 failed (cálculos e renderização estática, incluindo o componente de passos existente). `npm run build`: TypeScript + Vite aprovado, 441 módulos transformados. `npm run lint`: 0 erros; aviso preexistente de parâmetro não usado em `NotInScope.tsx`. Backend: `python3.13.exe -m pytest -q` pelo caminho absoluto instalado, **87 passed in 3.05s**. Sem navegador conectado: revisão visual e interação desktop/mobile pendentes.

### [Planejamento] — 2026-11-08
**O que foi feito:** Análise estática do Integral Lab (`Downloads/calc2-main/calc2-main`) e abertura de `specs/plataforma-unificada.md`, com inventário, complementaridade, integração de frontend/backend, entregas e critérios de aceite. Proposta arquitetural registrada em DAR-006 de `docs/decisoes.md`.

**Validação:** Conferência documental contra código e configurações dos dois projetos. Nenhum código de aplicação foi alterado; build, testes e validação visual não foram executados nesta entrega documental. Os números de PoW anteriores não representam uma nova execução.

### [1.1.0] — 2026-10-26
**O que foi feito:** Desbloqueio de todas as técnicas de integração + handler SqrtQuadraticRule

**Backend:**
- `integral_solver.py`: adicionado handler `SqrtQuadraticRule` (SymPy 1.13 usa este tipo para `sqrt(a − cx²)` e `sqrt(a + cx²)` em vez de `TrigSubstitutionRule`) — mostra a substituição trigonométrica adequada (sin ou tan conforme o sinal de `c`)
- `integral_solver.py`: adicionado handler `TrigSubstitutionRule` (presente em versões mais antigas do SymPy, mantido por compatibilidade)

**Frontend:**
- `learningGate.ts`: desbloqueadas técnicas `substitution`, `integration_by_parts`, `trigonometric_substitution`
- `IntegraisPage.tsx`: badges atualizados com todas as 5 técnicas; descrição atualizada

**Testes:**
- `test_correctness.py`: +10 casos (substituição: tan, cot, x/(x²+1), sin·cos; IBP: x·eˣ, x·sin, x·cos; trig sub: √(1−x²), √(4−x²))
- Duplicatas tan/cot removidas (estavam em duas seções)

**PoW — 87 passed in 1.84s** (56 correctness + 31 legacy)

---

### [0.1.0] — 2026-09-27
**O que foi feito:**
- Estrutura completa do projeto criada
- `AGENT.md`, specs (`integral-indefinida.md`, `api-contract.md`, `ui-components.md`) e docs (`tabela-derivadas.md`, `tabela-integrais.md`, `decisoes.md`) criados
- Backend: FastAPI + SymPy + Pydantic — solver funcional com detecção de técnica e geração de passos
- Frontend: Vite + React + TypeScript + Tailwind CSS + KaTeX + Framer Motion scaffolded
- Componentes criados: `KatexRenderer`, `TechniqueBadge`, `StepCard`, `SolutionDisplay`, `ExpressionInput`
- Proxy Vite → FastAPI configurado (`/api` → `localhost:8000`)
- TypeScript: 0 erros de compilação

**PoW — Testes Backend (12/12 passando):**
```
tests/test_integral.py::test_integral_power          PASSED
tests/test_integral.py::test_integral_constant       PASSED
tests/test_integral.py::test_integral_exp            PASSED
tests/test_integral.py::test_integral_sin            PASSED
tests/test_integral.py::test_integral_cos            PASSED
tests/test_integral.py::test_integral_one_over_x     PASSED
tests/test_integral.py::test_integral_x_exp          PASSED
tests/test_integral.py::test_integral_x_sin          PASSED
tests/test_integral.py::test_steps_have_descriptions PASSED
tests/test_integral.py::test_steps_numbered_sequentially PASSED
tests/test_integral.py::test_invalid_expression_raises PASSED
tests/test_integral.py::test_result_contains_C       PASSED
======================== 12 passed in 1.14s ========================
```

### [0.2.0] — 2026-09-27
**O que foi feito:** Aplicação completa do PANDORA Design System v1.2 no frontend

**Mudanças:**
- `index.css`: todos os tokens PANDORA como variáveis CSS (`--bg-base`, `--brand-blue`, `--text-primary`, etc.) — nenhum hex hardcoded em `.tsx`
- `index.html`: fontes Inter + JetBrains Mono via Google Fonts; título e lang corrigidos
- `App.tsx`: dark mode como default (`var(--bg-base)`); azul neon substituiu violet; cards com `bg-surface` + `border-subtle` + zero sombra; rounded-lg (8px industrial); hover universal azul neon
- `TechniqueBadge.tsx`: cores semânticas PANDORA por técnica (verde=imediata, azul=substituição, amarelo=IBP, vermelho=trig)
- `StepCard.tsx`: número do passo com token azul neon; trilha vertical com `var(--border)`; expressão em `bg-elevated`
- `ExpressionInput.tsx`: input com `font-mono-data` (JetBrains Mono); hover universal azul neon nos botões de símbolo
- `SolutionDisplay.tsx`: resultado final com border azul neon sem sombra; spinner com token

**Regras PANDORA cumpridas:**
- Zero hex hardcoded em `.tsx` ✓
- Dark mode como default ✓
- Hover universal azul neon ✓
- Zero sombra, zero gradiente ✓
- Inter + JetBrains Mono ✓
- rounded-lg 8px (industrial, não arredondado) ✓
- 4 cores semânticas nos badges ✓

**PoW:** `npx tsc --noEmit` — 0 erros de compilação

### [0.3.0] — 2026-09-27
**O que foi feito:** Layout full-width + escala tipográfica aumentada

**Mudanças:**
- `App.tsx`: removido `max-w-3xl` → layout full-width com `px-10`; header mais alto (`h-16`); título da página `3.2rem`; padding de cards aumentado para `p-8`
- `index.css`: `font-size` base aumentado de 16px → 18px; KaTeX base `1.4em`; classes `.katex-step` (`1.7em`) e `.katex-result` (`2.2em`) para escalonamento por contexto
- `ExpressionInput.tsx`: input com `font-size: 1.4rem` e `padding: 1rem`; botões de símbolo `px-4 py-2 text-base`; preview `text-2xl`
- `StepCard.tsx`: número do passo `w-10 h-10`; descrição `text-xl`; expressão com classe `.katex-step`
- `SolutionDisplay.tsx`: título "Solução" em `1.6rem`; resultado final com classe `.katex-result` e `py-10`

**PoW:** `npx tsc --noEmit` — 0 erros de compilação

### [0.4.0] — 2026-09-27
**O que foi feito:** Entrega vertical — Derivadas + Tabelas (backend + frontend juntos)

**Backend:**
- `derivative_solver.py`: solver passo a passo com 8 regras — constante, variável, soma, constante×função, quociente, produto, potência, funções elementares (sin/cos/tan/cot/sec/csc/exp/log/arcsin/arccos/arctan) com regra da cadeia automática
- `routers/derivative.py`: `POST /api/v1/derivative/solve`
- `tests/test_derivative.py`: 19 novos testes

**Frontend:**
- `pages/IntegraisPage.tsx`, `DerivadasPage.tsx`, `TabelasPage.tsx`: 3 páginas independentes
- `data/tables.ts`: 18 derivadas + 21 integrais + 5 regras (dados estáticos com KaTeX)
- `App.tsx`: navegação por estado entre 3 páginas
- `ExpressionInput.tsx`: prop `submitLabel` para override do botão

**PoW:**
```
31 passed in 0.83s  (19 derivadas + 12 integrais)
npx tsc --noEmit — 0 erros
```

### [0.5.0] — 2026-09-27
**O que foi feito:** Migração dark mode → light mode (PANDORA Light)

**Mudanças:**
- `index.css`: tokens completos do PANDORA light mode (`--bg-base: #F8FAFC`, `--text-primary: #09090B`, `--brand-blue: #0077CC`, etc.); `color-scheme: light`; novos tokens `--blue-tint`, `--blue-bg`, `--blue-border`, `--blue-border-active`, `--red-tint`, `--red-border` para eliminar rgba hardcoded nos componentes
- Todos os 8 arquivos com rgba hardcoded atualizados para usar `var()`: `App.tsx`, `StepCard.tsx`, `SolutionDisplay.tsx`, `ExpressionInput.tsx`, `TechniqueBadge.tsx`, `IntegraisPage.tsx`, `DerivadasPage.tsx`, `TabelasPage.tsx`
- `TabelasPage.tsx`: hover de linha usa `var(--bg-elevated)` em vez de `rgba` escuro

**PoW:** `npx tsc --noEmit` — 0 erros de compilação

### [1.0.0] — 2026-09-27
**O que foi feito:** Suite de validação matemática + correção dos bugs encontrados por ela

**Problema:** Os testes anteriores usavam string matching frágil (`"cos(x)" in result`) e cobriam poucos casos. Bugs passavam sem ser detectados.

**Novo arquivo:** `tests/test_correctness.py`
- 17 integrais imediatas + 9 semi-imediatas — todas verificadas matematicamente
- 22 derivadas cobrindo todas as regras da tabela
- Validação via SymPy: `simplify(parsed_result - integrate(expr, x)) == 0`
- Verificação: técnica correta, passos não são fallback, LaTeX usa `\ln`, constante K presente

**Bugs encontrados e corrigidos pelos testes:**

| Caso | Bug | Fix |
|---|---|---|
| `sqrt(x)` | Classificado como `trigonometric_substitution` | Bloco `Pow` movido antes do bloco sqrt |
| `1/sqrt(1-x²)` | Idem + `ArcsinRule` sem handler | Handler adicionado + fix de classificação |
| `1/(1+x²)` | `ArctanRule` sem handler → fallback genérico | Handler adicionado |
| `1/cos(x)²`, `1/sin(x)²` | `DontKnowRule` → fallback genérico | Handler com descrição específica |
| LaTeX arctan | `\operatorname{atan}` em vez de `\arctan` | `latex_utils.py`: replace adicionado |

**PoW — 80 passed in 1.92s** (31 legacy + 49 novos)

### [0.9.0] — 2026-09-27
**O que foi feito:** Integral de tan(x) corrigida + `\ln` global + valor absoluto em log de trig

**Problemas:**
1. `∫tan(x) dx` exibia `-log(cos(x))` — faltava módulo e usava `log` em vez de `ln`
2. `RewriteRule` (gerado pelo SymPy para tan) não tinha handler → caía no fallback genérico
3. SymPy usa `\log` no LaTeX mas o padrão brasileiro é `\ln`

**Correções:**
- `latex_utils.py`: adicionado `ln_notation=True` na chamada de `_sympy_latex` — agora **todos** os resultados usam `\ln` em vez de `\log`
- `integral_solver.py`:
  - `_add_abs_to_log_trig()`: pós-processa o resultado substituindo `log(f_trig)` por `log(Abs(f_trig))` para qualquer trig (sin, cos, tan, cot, sec, csc)
  - `RewriteRule` adicionado em `_extract_rule_steps`: mostra "Reescrevemos usando identidade: tan(x) = sin(x)/cos(x)" e delega os sub-passos
  - Imports: adicionados `cot`, `sec`, `csc`, `Abs`

**Resultado para tan(x):** `- \ln{\left(\left|{\cos{\left(x \right)}}\right| \right)} + K` ✓

**PoW — 31 passed in 0.83s**

### [0.8.0] — 2026-09-27
**O que foi feito:** Correção da API do `integral_steps` (SymPy 1.13+) + caso especial n = -1 na regra da potência

**Problema 1:** `_extract_rule_steps` usava API antiga do SymPy (`rule.context`, `rule.n`, `rule.components`, `rule.other`) que não existe mais em SymPy 1.13+. A função falhava silenciosamente e todo integral caia no fallback genérico de 2 passos.

**Problema 2:** A regra da potência não mostrava a condição `n ≠ -1` nem o caso especial `1/x → ln|x|`.

**Correção — `integral_solver.py`:**
- `_extract_rule_steps` reescrito com API atual: `rule.integrand`, `rule.variable`, `rule.eval()`, `rule.substep`, `rule.substeps`
- `PowerRule` (n concreto): "Regra da potência (vale para n ≠ -1): ... Aqui n = {n}"
- `PowerRule` (n simbólico): menciona explicitamente o caso especial n = -1 com ln|x|
- `ReciprocalRule` (1/x): passo dedicado explicando que é o caso n = -1 e por que xⁿ⁺¹/(n+1) não se aplica
- `AlternativeRule` adicionado (SymPy 1.13 retorna este tipo para semi-imediatas)
- `SinRule`, `CosRule`, `ExpRule` com descrições específicas

**PoW — 31 passed in 0.80s**

### [0.7.0] — 2026-09-27
**O que foi feito:** Correção da detecção de técnica (imediata vs semi-imediata) + texto do aviso de fora de escopo

**Problema:** `sin(x)`, `cos(x)`, `exp(x)` eram classificados como `quasi_immediate` porque a detecção usava `expr.has(sin)` sem verificar se o argumento era exatamente `x`.

**Correção — `integral_solver.py`:**
- `_detect_technique` reescrito com lógica precisa:
  - Imediata: função elementar com argumento `x` direto (sin(x), cos(x), exp(x), log(x), xⁿ, etc.)
  - Semi-imediata: função elementar com argumento linear `ax+b` (sin(2x), exp(3x+1), (2x+1)³, etc.)
  - Para `Add`: delega a cada termo e retorna a técnica mais complexa
- Mapa `_TECHNIQUE_NAMES` e `_TECHNIQUE_ORDER` extraídos como constantes

**Correção — `NotInScope.tsx`:**
- Título alterado de "Ainda não estudado" → "Função não implementada ainda"

**PoW — 31 passed in 0.84s:**
```
Classificações verificadas:
sin(x)       -> immediate      ✓
cos(x)       -> immediate      ✓
exp(x)       -> immediate      ✓
log(x)       -> immediate      ✓
x**3         -> immediate      ✓
sin(2*x)     -> quasi_immediate ✓
cos(3*x+1)   -> quasi_immediate ✓
exp(2*x)     -> quasi_immediate ✓
(2*x+1)**3   -> quasi_immediate ✓
x*sin(x)     -> integration_by_parts ✓
```

### [0.6.0] — 2026-09-27
**O que foi feito:** Gate de aprendizado — frontend restrito a imediatas (backend intacto)

**Decisão:** Backend mantém suporte completo a todas as técnicas. O frontend filtra com base no estágio atual. Para avançar o escopo, editar `utils/learningGate.ts`.

**Arquivos novos:**
- `utils/learningGate.ts`: `ALLOWED_INTEGRAL_TECHNIQUES`, `isIntegralInScope()`, `isDerivativeInScope()`, `blockedTechniqueName()`
- `components/NotInScope.tsx`: aviso visual quando técnica está fora do escopo

**Arquivos alterados:**
- `IntegraisPage.tsx`: gate de integrais + badge "Conteúdo atual"
- `DerivadasPage.tsx`: gate de derivadas + cards reduzidos a Potência/Constante/Soma/Exp-Log/Trig

**PoW:** `npx tsc --noEmit` — 0 erros
