# Spec: Integração do mat2 / Torno

> Atualização de escopo: o usuário excluiu a IA. Para a proposta atual de aprovação, consultar [Integração do mat2 sem IA](integracao-mat2-sem-ia.md). As opções de tutor abaixo não fazem parte do plano atual.

**Data:** 2026-11-12

**Status:** Registro histórico superado por `integracao-mat2-sem-ia.md`. Escopo sem IA aprovado e implementado; QA em navegador pendente. As opções de tutor deste documento não foram autorizadas.

**Origem:** `C:\Users\kalvi\Downloads\mat2-main\mat2-main`

## Objetivo e limite desta etapa

Integrar à plataforma os recursos pertinentes do segundo projeto complementar: aplicações geométricas da integral definida, visualizações 2D/3D e, se aprovado, tutor conversacional. Esta entrega é análise e planejamento documental. Não instalar dependências, chamar modelos, copiar a aplicação ou iniciar implementação antes da aprovação do usuário.

As escolhas abaixo são propostas, não decisões aprovadas. A aprovação deve identificar o escopo escolhido e os marcos autorizados; respostas às dúvidas, isoladamente, não iniciam implementação.

## Análise realizada

Leitura estática dos serviços Python, componente Plot, configuração Chainlit, testes de expressões/gráficos/chat, internacionalização, textos da landing, Docker e manifestos; comparação com parser/solver de integral definida, avaliador TypeScript, gráfico de pares, navegação e dependências desta plataforma. README.md e chainlit.md estão vazios. Não foram encontrados arquivos AGENT/AGENTS/CLAUDE ou licença na busca realizada na origem.

O projeto externo não foi instalado, executado ou validado visualmente. Os testes foram lidos, não executados. Compatibilidade de dependências, disponibilidade dos modelos e comportamento real de streaming/3D permanecem por verificar na implementação aprovada. Os identificadores de modelo mencionados abaixo são os encontrados no código, não uma confirmação de disponibilidade no provedor.

### Inventário da origem

| Parte | Implementação observada | Implicação para integração |
|---|---|---|
| Aplicação | FastAPI monta landing estática em `/` e Chainlit em `/chat` | Há backend próprio, diferentemente do primeiro projeto externo |
| Tutor Torno | ChatGoogleGenerativeAI, streaming, histórico de sessão | Depende de API externa; chave somente no servidor |
| Modelos | `gemini-3.1-flash-lite`, fallback `gemini-3.5-flash-lite` | Tornar configuração explícita e verificar disponibilidade antes de adotar |
| Ferramentas | PlotRegion, PlotRevolution, PlotSurface | Geram parâmetros de visualização; não calculam as aplicações simbolicamente |
| Região 2D | f/g, intervalo, preenchimento, marcas e pontos com rótulos exatos | Útil para interseções e divisão em trechos |
| Revolução 3D | Eixos horizontal/vertical deslocados por k, f/g, controle angular e rotação de câmera | Reaproveitar a ideia e parametrização com revisão geométrica |
| Superfície 3D | z=f(x,y), domínio retangular | Requer representação multivariável que nossa árvore ainda não possui |
| Expressões | AST permitido, aliases, exportação JessieCode | Apesar do comentário inicial mencionar nunca usar eval, a avaliação Python usa compile/eval após whitelist |
| Validação de gráficos | 200 amostras univariáveis; grade 40×40 em superfícies | Não prova continuidade nem encontra todos os extremos/singularidades |
| Renderizador | JSXGraph 1.13.3 via CDN com SRI, custom element Chainlit | Usa `props` injetadas pelo host; precisa adaptação para React/TypeScript |
| Idiomas | pt-BR/en-US, cookie e JSON compartilhados | Decidir se a plataforma receberá internacionalização; não copiar remendos de navigator/DOM |
| Histórico | Em memória de sessão, corte por mensagem humana, alvo de 40 mensagens | Não há persistência própria/banco identificados; uma única rodada longa pode exceder o alvo |
| Limites do agente | Até três rodadas de ferramentas, última resposta textual | Não limita por si só tokens, chamadas por rodada ou consumo total |
| Testes | Parser, props de gráficos, traduções e chat com modelos simulados | Não comprovam exatidão matemática das respostas do modelo nem interação no navegador |
| Infraestrutura | Python >=3.12, uv, Docker, API Google | Não copiar lockfile/manifestações sobre as dependências atuais |

### Conteúdo pedagógico versus capacidade computacional

O prompt e a landing destacam quatro assuntos: área entre curvas, volume de revolução, comprimento de arco e área de superfície de revolução. As resoluções são geradas pela LLM. Não foram identificados serviços determinísticos específicos para essas quatro aplicações, nem ferramenta para conferir o resultado no SymPy. PlotSurface é um recurso adicional; não equivale a um módulo de cálculo multivariável.

O chat recebe o texto da mensagem. Não foi identificada no handler uma integração de leitura de imagens/PDFs; configurações genéricas de upload do Chainlit não comprovam essa capacidade.

## Complementaridade com a plataforma

| Capacidade | Estado atual | Contribuição possível |
|---|---|---|
| Primitivas e derivadas | Solvers com passos | Manter como base matemática |
| Integral definida | Parser restrito, continuidade, TFC e árvore validada | Reutilizar infraestrutura, sem prometer suportar todos os novos integrandos |
| Gráficos 2D | Riemann e pares de funções em SVG | Acrescentar região entre curvas e anotações |
| Aplicações geométricas | Sem módulo específico | Novo percurso conectado à integral definida |
| Gráficos 3D | Ausentes | Revolução e, opcionalmente, superfícies |
| Dúvidas em linguagem natural | Ausentes | Tutor opcional conectado aos serviços matemáticos |

## Escopo a decidir com o usuário

1. **Modalidade:** aplicações com conteúdo/gráficos e tutor; aplicações sem IA por enquanto; ou somente tutor e seus gráficos.
2. **Provedor:** manter Gemini ou escolher depois. Se incluído, definir modelo, fallback e limite de uso antes de ativar chamadas reais; não é necessário fornecer chave nesta fase.
3. **Superfícies z=f(x,y):** incluir agora ou adiar para concentrar a entrega nas quatro aplicações da integral definida.

Proposta inicial para revisão: módulo “Aplicações da integral” com entrada livre, exemplos guiados e resultados verificados; tutor como camada opcional independente. Priorizar as quatro aplicações e deixar superfícies multivariáveis para um marco separado. Isso amplia a origem com serviços determinísticos e precisa de aprovação expressa de escopo.

Convenções propostas para o primeiro marco: português, identidade visual atual, sem nova landing/marca, sem contas ou persistência, funções y=f(x) e y=g(x) em intervalos finitos informados. Manter o nome Torno no tutor é uma escolha editorial a confirmar caso ele seja incluído. Não abranger automaticamente curvas paramétricas/polares, regiões implícitas, integrais impróprias, interpretação de anexos ou múltiplas curvas arbitrárias.

## Experiência proposta

Nova rota hash `/#/aplicacoes-integral`, acessível pela navegação e pelo módulo de integral definida. Quatro assuntos, cada um com conceito, laboratório, resolução e exemplos. Usar os componentes e tokens comuns, com carregamento do 3D apenas onde necessário.

Fluxo: selecionar assunto → informar função(s), intervalo e eixo quando aplicável → aplicar/validar → explorar região ou sólido → resolver → acompanhar montagem do integrando, limites e resultado. Edição e estado aplicado separados, cancelamento de requisições e resultados vinculados à versão, como no laboratório atual.

Se aprovado, tutor em `/#/tutor`, com ação para enviar o problema aplicado como contexto explícito. Conversa e formulário não podem divergir silenciosamente. O tutor poderá propor parâmetros; só a validação dos serviços poderá substituí-los no laboratório. Falha da IA não deve impedir uso dos solvers e gráficos manuais.

## Arquitetura proposta

- Manter uma SPA React/Vite e um backend FastAPI. Não incorporar landing externa, iframe ou CSS global do Chainlit.
- Separar ferramentas matemáticas e gráficas de transporte de chat. Adaptar o loop conversacional se aprovado, com histórico isolado por sessão e configuração externa de modelos.
- Preservar os endpoints atuais. Novos contratos de aplicações e tutor serão detalhados em `api-contract.md` depois da definição de escopo.
- Reutilizar/refatorar o parser restrito e a árvore validada; não introduzir um segundo parser com semântica divergente ou JessieCode fornecido diretamente pela LLM.
- Uniformizar `e`/`E`, `abs`/`Abs`, aliases, `^`, limites simbólicos e limites de complexidade. Novas funções hiperbólicas ou expoentes variáveis exigem contrato e testes próprios.
- Para 3D, avaliar JSXGraph como candidato por corresponder à origem. Antes de escolhê-lo, verificar licença, versão, tamanho, integração Vite/React e teclado/toque. Preferir pacote versionado e funções avaliadas pela árvore validada; não depender do objeto global `props` do Chainlit. Se essa adaptação não for viável, registrar alternativa antes de alterar o plano.
- Não atualizar FastAPI/Pydantic/Uvicorn apenas para igualar o mat2. Os mínimos declarados na origem diferem dos pins atuais; resolver compatibilidade só com as dependências realmente necessárias. LangGraph está declarado na origem, mas o loop observado é manual.
- Se houver tutor, preferir transporte HTTP com streaming por fetch e eventos tipados. Eventos propostos: início, trecho de texto, gráfico validado, cálculo verificado, erro e fim. Definir cancelamento, ordem, desconexão, timeout e erros antes de implementar.
- Chaves no servidor, sem envio ao frontend. Definir limites de entrada, tokens, ferramentas por rodada, tempo e requisições; histórico efêmero com limite real e exclusão ao reiniciar. Renderizar conteúdo sem HTML arbitrário. Não apresentar texto da IA como resultado conferido.

## Requisitos matemáticos por assunto

### Área entre curvas

Calcular A=∫|f−g| dx em intervalo geométrico ordenado. Determinar interseções e trechos onde a curva superior muda, verificando completude quando possível. Sem prova suficiente, solicitar partição explícita validada ou declarar limitação; uma amostragem não estabelece todas as raízes. Destacar limites e interseções no gráfico e distinguir área não negativa de integral com sinal.

### Volume de revolução

Discos/arruelas: integrar π(R²−r²), com raios como distâncias ao eixo horizontal y=k. Se o segmento entre curvas atravessa o eixo, o raio interno é zero; usar simplesmente f²−g² pode estar errado. Mudanças de configuração exigem partição verificada.

Cascas em torno de eixo vertical x=k: 2π∫raio×altura dx somente quando não há contagem duplicada de cascas que ocupam o mesmo sólido. Para intervalos que atravessam o eixo, provar a decomposição ou rejeitar esse modo com explicação. Troca entre discos e cascas não é automática sem mudar a descrição da região/variável.

Mostrar raio, altura/espessura, eixo deslocado e região geradora. A malha desenhada não prova correção do volume, sobretudo quando há sobreposição ou eixo cruzando a região.

### Comprimento de arco

Para y=f(x), L=∫sqrt(1+(f′)²) dx. Exigir condições de regularidade do trecho e validar o integrando derivado; continuidade de f sozinha não basta. Casos com derivada singular nos extremos podem exigir integrais impróprias e ficam fora do primeiro recorte. Não usar ausência de primitiva elementar como prova de inexistência do comprimento.

### Área de superfície de revolução

S=2π∫r(x)sqrt(1+(f′)²) dx, com r=|f−k| em torno de y=k ou r=|x−k| em torno de x=k. Explicitar hipóteses para evitar contagem de superfícies sobrepostas. Representar somente a superfície gerada pela curva, sem tampas de volume. O renderizador da origem desenha tampas e segunda superfície quando fornecida: exige modo específico para este assunto.

### Resultados e limites

Manter distinção entre exato, aproximação numérica e resultado não suportado. Proposta inicial: serviço tenta resultado simbólico e apresenta limitação quando indisponível; não acrescentar fallback numérico novo implicitamente. Se desejado, quadratura com método/tolerância/erro será uma ampliação explícita. Superfícies gerais, se aprovadas, precisam contrato multivariável próprio; não reinterpretar silenciosamente a árvore univariável existente.

## Plano de ação após aprovação

| Marco | Entrega vertical | Validação necessária |
|---|---|---|
| 0 — Fechar decisões | Registrar escolhas, contratos e recorte matemático; verificar dependências/licenças | Spec e decisões sem pendências que impeçam o marco seguinte |
| 1 — Área entre curvas | Rota, conteúdo, formulário, serviço de área e gráfico anotado | Área positiva, troca de ordem, cruzamentos, domínio e coerência gráfico/passos |
| 2 — Volume | Serviço de discos/arruelas e cascas no recorte aceito, gráfico 3D e controle angular | Raios/eixos deslocados, não sobreposição, domínio e interação 3D |
| 3 — Arco e superfície | Serviços, passos, visualização específica sem tampas e exemplos | Derivação, regularidade, integrandos e áreas/comprimentos conhecidos |
| 4 — Tutor opcional | Chat nativo, provedor configurado, ferramentas validadas e ligação aos solvers | Streaming, isolamento, limites, cancelamento e falhas, primeiro com modelo simulado |
| 5 — QA integrado | Desktop/mobile, teclado/toque, foco, fórmulas, desempenho e regressão | Saídas reais de testes/build/lint e evidências de navegador registradas |

Se a escolha for somente tutor e gráficos, substituir os marcos 1–3 por visualizadores validados, sem anunciar solvers das aplicações; ferramentas de conferência se limitam às capacidades existentes. Se IA for adiada, o marco 4 fica fora da aprovação. Superfícies z=f(x,y), se escolhidas, recebem marco próprio antes do QA final.

O QA pendente do laboratório atual continua registrado; ao iniciar a integração, obter uma linha de base e verificar as rotas existentes sem declarar a pendência anterior encerrada.

## Casos de aceite propostos

- Área entre x e x² em [0,1]: 1/6; entre x e −x em [−1,1]: 2, com divisão em zero.
- Volume de sqrt(x), [0,4], eixo x: 8π.
- Arruelas entre x² e 4, [−2,2], eixo y=−1: 1088π/15.
- Cascas de f=x, g=0, [0,1], eixo y: 2π/3; casos que atravessam o eixo não podem duplicar volume.
- Arco de y=x, [0,1]: sqrt(2).
- Superfície de y=1, [0,2], eixo x: 4π, sem tampas.
- Singularidade, domínio parcial, entradas complexas/grandes e interseções não certificáveis não produzem resultado apresentado como verificado.
- O backend da origem descarta amostras indefinidas em `_values`; a integração deve rejeitar ou segmentar explicitamente domínio inválido em vez de desenhar atravessando buracos.
- Superfície z=f(x,y), se incluída: conferir coordenadas e comunicar qualquer alteração de escala. O componente original comprime z visualmente.
- Ferramentas da IA não executam texto arbitrário; chamadas inválidas não substituem o último gráfico válido. Texto, gráfico e resultado conferido referem-se à mesma entrada.
- Testes de tutor usam modelos simulados para sequências de ferramentas, falhas 429/5xx, cancelamento, histórico e mistura de sessões. Uma chamada real controlada depende da configuração aprovada.
- Interface manual funciona sem chave de IA. Rotas anteriores e contratos de integrais/derivadas permanecem funcionais.
- QA de navegador inclui rotação, θ, reset, troca de assunto, reentrada na rota, múltiplos gráficos e limpeza dos recursos 3D.

## Estado ao encerrar esta análise

Spec aberta; dúvidas de modalidade, provedor e superfícies enviadas ao usuário. Nenhuma dessas escolhas foi presumida como aprovada. Nenhuma implementação ou chamada paga realizada. Próximo passo: incorporar respostas, apresentar o escopo final para aprovação e só então iniciar os marcos autorizados.
