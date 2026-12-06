# Decisões Arquiteturais

Registro de decisões técnicas relevantes e suas justificativas.

## [DAR-016] Ponto P, fibras e derivadas exatas no explorador de superfícies
**Data:** 2026-12-06

**Decisão:** Calcular f, ∂f/∂x e ∂f/∂y no ponto escolhido por diferenciação automática direta (números duais) sobre a mesma árvore validada pelo backend, no frontend. As fibras seguem Stewart §14.3: Cₓ é o traço no plano y = y₀ (inclinação ∂f/∂x) e C_y o traço em x = x₀ (∂f/∂y). Pontos críticos só são marcados nos exemplos, onde foram resolvidos analiticamente e conferidos em teste (∇f = 0 e D = f_xx f_yy − f_xy²). Corrigida a convenção da câmera: inclinação positiva = câmera acima do plano horizontal.

**Motivo:** Diferenças finitas dependem do passo e erram perto de singularidades; a derivação automática aplica as regras de derivação e é exata até o arredondamento, sem chamada ao servidor a cada movimento do ponto. Uma busca numérica de pontos críticos em funções livres poderia omitir ou inventar pontos, por isso não é exibida. A convenção anterior mostrava a superfície por baixo.

**Consequências:** Onde f não é derivável (ex.: √x em x = 0, |u| em u = 0), as tangentes não são desenhadas e a página informa. Os gráficos de revolução também passam a ser vistos de cima (inclinação 20°).

## [DAR-015] Centroide no laboratório de aplicações

**Decisão:** Adaptar as duas entradas do projeto do Aurélício, polígono e região entre curvas, usando o frontend React/SVG e a API FastAPI/SymPy existentes. Reutilizar validação, particionamento simbólico e orçamento de execução das aplicações geométricas.

**Motivo:** O cálculo exato dos momentos explica a origem das coordenadas e trata trocas na ordem das curvas. A interface envia a região ao acionar o cálculo. No desenho, o frontend oferece entrada pelo gráfico e pelo teclado.

## [DAR-014] Organização por assunto e revelação progressiva
**Data:** 2026-11-12
**Estado:** Implementado; inspeção e interação real em navegador pendentes.

**Decisão:** Preservar identidade PANDORA e organizar Explicações, Aplicações e Prática em índice de assuntos com um conteúdo principal. Agrupar ferramentas no cabeçalho e usar disclosures HTML para edição avançada, câmera e conteúdos complementares. URLs por hash passam a aceitar `?tema=` com valores cadastrados, mantendo rotas anteriores e histórico nativo.

**Motivo:** A expansão dos módulos acumulou formulários, avisos, exercícios e referências no mesmo campo visual. A unidade de estudo passa a ser uma ideia com interpretação, hipóteses, fórmula e exemplo. Resoluções usam lista contínua de passos e conservam todas as fórmulas da API. Sem dependência de roteamento, novo tema ou alteração de solver.

**Foco e limites:** Mudança de assunto conserva foco no índice; mudança de módulo mantém foco no main. Menus nativos têm fechamento por Escape/click fora e recolhem ao trocar de módulo. Testes cobrem estrutura e navegação lógica, sem substituir interação real. Escopo e evidências em [UX de estudo matemático](../specs/ux-estudo-matematico.md).

## [DAR-013] Aplicações determinísticas e malhas SVG próprias
**Data:** 2026-11-12
**Estado:** Implementado; QA visual/interação em navegador pendente.

**Decisão:** Implementar os laboratórios aprovados em React/Vite e FastAPI/SymPy, sem importar código, assets ou runtime do mat2. Seus recursos gráficos serviram como referência funcional. Usar SVG nativo com projeção paralela e escala uniforme, controle de câmera por ponteiro e sliders HTML, em vez de adicionar JSXGraph. Malhas têm resolução limitada; geometrias são amostras das fronteiras, não certificações do domínio nem algoritmos de união de sólidos.

**Motivo e evidência:** A parametrização cabe em funções matemáticas próprias, verificadas por preservação de distância ao eixo e comparação de valores originais. O build separa revolução e geometria em chunks pequenos, sem pacote/CDN novo. Esta escolha evita também reutilização de trechos da origem sem licença identificada. Comportamento real, legibilidade e fluidez ainda dependem de QA em navegador: a ferramenta disponível retornou inventário vazio e navegador interno indisponível.

**Matemática:** Particionar só com raízes completas certificadas por solveset. Raios são distâncias ao eixo; cruzamento horizontal gera disco sem furo. Cascas e superfície em eixo vertical interior são rejeitadas para não contar sobreposições. Curvas C¹ para arco/superfície. Resultados exatos via primitivas e limites; sem referência ou aproximação fictícia quando não suportados. Gráfico preparado permanece independente do sucesso do solver.

**Operação:** Contratos novos preservam os antigos. Trabalho simbólico novo isolado em processo com orçamento de 12 segundos e término explícito; cliente cancela respostas obsoletas. Árvores nomeadas x/y somente para o contrato multivariável. Validação original de subexpressões continua preservando buracos que simplificação apagaria.

**Verificação:** Casos reais do Python exportados para TypeScript, medidas comparadas com quadratura independente, fórmulas KaTeX, malhas, erros ASGI e término real de worker por timeout. Escopo e pendências em `specs/integracao-mat2-sem-ia.md`.

## [DAR-012] Proposta de integração do mat2 sem IA
**Data:** 2026-11-12
**Status:** Escopo aprovado pelo usuário em 2026-11-12 e implementado conforme DAR-013; revisão em navegador pendente.

**Direção proposta:** Incorporar regiões 2D, revolução 3D e superfícies do mat2 ao frontend React/Vite atual. Substituir chamadas de gráficos pela IA por formulários tipados, mantendo FastAPI/SymPy e a árvore matemática validada. Construir resoluções determinísticas para área entre curvas, volume, arco e superfície lateral, pois o projeto externo delega essas resoluções ao modelo.

**Consequências:** Não importar chat, Chainlit, LangChain, LangGraph, Gemini ou servidor/deploy externos. Avaliar JSXGraph como dependência versionada e carregada sob demanda para 3D, com verificação de licença e navegador antes da adoção. Reutilizar as bases atuais para 2D e avaliação matemática, preservando contratos existentes. Cálculos exigem validação própria de domínio, interseções e geometria; amostragem visual não constitui prova. Superfícies z=f(x,y) serão apenas um explorador, sem integrais duplas.

**Escopo, limites e entregas:** [Integração do mat2 sem IA](../specs/integracao-mat2-sem-ia.md). A adoção de JSXGraph foi substituída por SVG próprio em DAR-013.


## [DAR-011] Proposta de integração das aplicações geométricas e do tutor Torno
**Data:** 2026-11-12

**Status:** Registro histórico superado por DAR-012/DAR-013. Usuário excluiu IA e aprovou as aplicações determinísticas; tutor não integra o escopo.

**Direção proposta:** Preservar React/Vite e FastAPI/SymPy, acrescentando aplicações da integral definida com gráficos 2D/3D. Separar os serviços matemáticos determinísticos do tutor opcional; adaptar o conceito das ferramentas do mat2 sem importar uma segunda interface Chainlit ou sua landing. Avaliar JSXGraph para revolução sem assumir ainda sua adoção.

**Motivo:** A origem fornece conversa com LLM e visualização, mas não solvers específicos das aplicações. A plataforma já possui parser restrito, continuidade e árvore validada que podem sustentar resultados conferidos. Sua validação por amostragem e o componente dependente de Chainlit exigem adaptação.

**Pendências:** Usuário escolher entre aplicações/tutor/ambos, provedor de IA e inclusão de superfícies multivariáveis. Contratos, dependências e recorte matemático serão fechados antes do marco correspondente. Não adotar automaticamente banco, internacionalização completa, novos modelos ou fallback numérico.

**Plano e critérios:** [Integração mat2 / Torno](../specs/aplicacoes-integral-mat2.md). Esta proposta não autoriza implementação.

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
