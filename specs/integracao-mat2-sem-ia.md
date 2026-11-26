# Spec: aplicações da integral e visualizações do mat2, sem IA

**Data:** 2026-11-12
**Status:** Escopo aprovado e implementação dos marcos 1–5 concluída; integração documental e automatizada do marco 6 concluída, QA visual/interação em navegador pendente.
**Origem analisada:** `C:\Users\kalvi\Downloads\mat2-main\mat2-main`.
**Base:** plataforma React/TypeScript/Vite + FastAPI/SymPy deste repositório.

## Objetivo

Integrar os recursos matemáticos e gráficos do mat2 à plataforma atual, com entrada por formulários, exemplos guiados e resolução determinística. Criar o módulo **Aplicações da integral**, conectando interpretação geométrica, montagem da integral e avaliação pelo motor existente. Preservar o laboratório de Riemann e os solvers atuais.

Esta spec amplia `plataforma-unificada.md` com uma segunda origem externa. A proposta original abaixo foi aprovada pelo usuário em 2026-11-12. O acompanhamento registra a implementação e distingue as verificações que permanecem pendentes.

## Acompanhamento — implementação de 2026-11-12

Implementados `/#/aplicacoes` e `/#/superficies`, com quatro aplicações geométricas, exemplos locais, funções/limites/eixo livres, anotações exatas, regiões 2D, malhas 3D, câmera/θ/reset, passos, hipóteses, comparação de área com integral com sinal e atividades específicas. Links adicionados à home, explicações, referências e prática. Edição e aplicação separadas, requisições canceláveis e preservação da última geometria válida. O solver exige backend; girar e explorar exemplos não faz chamadas de IA ou servidor.

Endpoints implementados conforme `api-contract.md`, com processos limitados a 12 segundos. Área e volume usam interseções/partições completas certificadas; casos que não podem ser comprovados são recusados sem invalidar o gráfico preparado. Arco e superfície lateral exigem derivada contínua finita. Superfícies x/y recebem árvore validada e omitem células inválidas sem afirmar continuidade.

**Ajuste técnico da proposta:** JSXGraph não foi necessário. Foi escrita uma projeção SVG própria, com escala uniforme e malhas limitadas (revolução: 24×32 por curva; superfície: 24×24), sem biblioteca, CDN, JessieCode ou cópia de código/assets da origem. Não há pendência de licença de código copiado. A malha de revolução mostra fronteiras giradas, inclusive superfícies internas/sobrepostas; o cálculo utiliza a geometria certificada, não a malha. DAR-013 registra a escolha e sua evidência.

**Verificação automatizada:** 188 testes de backend passaram em 10,52 s; 71 testes de frontend passaram. Incluem 10 casos reais de aplicações e 3 superfícies exportados pelo Python, quadratura independente em TypeScript, fórmulas KaTeX, raios/eixos deslocados, domínio parcial, ASGI e término real do processo após timeout. Build aprovado; lint sem erros, somente aviso preexistente em NotInScope.tsx.

**Pendência explícita:** ferramenta de navegador retornou inventário vazio e `Browser is not available: iab`. Não foram feitos revisão visual real, cliques, teclado/toque ou medição de fluidez no navegador. Testes atuais de UI usam renderização no servidor e cliente HTTP simulado. O aceite completo do marco 6 permanece aberto por essa limitação de ambiente.

## Revisão realizada e limites da evidência

Análise estática de `src/mat2/{server,chat,expressions,plot_tools}.py`, `public/elements/Plot.jsx`, `pyproject.toml`, testes de expressões/gráficos, landing e estrutura de arquivos. Comparação com navegação, schemas, serviço de integral definida e avaliador matemático atuais. O README externo está vazio. Não foram encontrados AGENTS.md/AGENT.md na origem nem arquivo de licença na raiz; conferir atribuição/permissão de reutilização antes de incorporar trechos ou assets.

O projeto externo não foi instalado, iniciado ou testado nesta revisão. Não há afirmação de QA visual, desempenho medido ou testes passando. As descrições de comportamento derivam do código. Não foram lidas credenciais nem arquivos `.env`.

## Inventário e destino

| Recurso externo | Estado observado | Destino proposto |
|---|---|---|
| Região plana entre f(x) e g(x) | Curvas, preenchimento, limites, até oito pontos/marcações; constantes como pi/4 | Laboratório de área entre curvas, com formulário e anotações |
| Sólido de revolução | Rotação 3D, segunda curva opcional, eixo horizontal/vertical deslocado, controle de ângulo | Laboratório de volume com região geradora e sólido sincronizados |
| Superfície z=f(x,y) | Gráfico 3D em domínio retangular | Explorador separado, sem prometer integrais duplas |
| Comprimento de arco | Tópico e fórmula na landing/prompt; gráfico reutiliza região | Construir cálculo, passos e destaque da curva |
| Área de superfície de revolução | Tópico no prompt/landing e visualização de revolução | Construir cálculo e representação apenas da superfície lateral |
| Parser de expressões | AST com lista de operações e funções; exportação JessieCode | Aproveitar casos de teste e normalizações úteis; manter uma representação validada na plataforma |
| Chat, resolução e explicação de exercícios | Produzidos por Gemini via LangChain/Chainlit | Excluir; substituir por formulários e passos matemáticos programados |
| Landing, tema e idiomas | Identidade Torno, claro/escuro e pt-BR/en-US | Reaproveitar ideias didáticas; manter identidade e pt-BR atuais nesta entrega |
| Servidor/deploy externos | FastAPI monta Chainlit e landing estática | Não importar servidor, Docker ou infraestrutura paralela |

**Distinção central:** `plot_tools.py` prepara gráficos e limites; não calcula áreas, volumes, comprimentos ou áreas de superfície. Essas resoluções são produzidas pela IA no projeto original e precisam ser implementadas explicitamente aqui.

## Exclusão de IA

Não incluir chat, interpretação de enunciado em linguagem natural, prompts, modelos primário/fallback, chamadas de tools por LLM, histórico de conversa, chaves Gemini, LangChain, LangGraph ou Chainlit. A aplicação deve funcionar sem credencial de IA e sem tráfego a provedores de modelos. Recursos gráficos deverão receber props tipadas e dados validados por ações explícitas do estudante.

## Problemas encontrados que impedem copiar diretamente

1. `Plot.jsx` depende de `props` injetado pelo ambiente Chainlit; não é um componente React comum com contrato explícito.
2. `plot_tools.py` importa Chainlit até para o caminho de preparação geométrica. Extrair conceitos e schemas sem carregar o runtime do chat.
3. O gráfico carrega JSXGraph por CDN e compila strings com JessieCode. Proposta: biblioteca instalada e versionada, carregada apenas no módulo 3D, recebendo funções da árvore validada; não executar texto livre do usuário.
4. `_values` descarta avaliações inválidas e aceita domínio parcialmente definido. Amostrar 200 pontos (40×40 para superfícies) não certifica continuidade nem ausência de singularidades. Não conectar curvas através de buracos nem apresentar a amostragem como prova.
5. O gráfico de superfície comprime z silenciosamente e não mostra graduação nos eixos 3D. Exibir escala real ou declarar a transformação visual e mostrar valores originais.
6. Desenhar duas superfícies de revolução não determina automaticamente raios interno/externo nem resolve sobreposição quando a região cruza o eixo. Cálculo de volume requer validação geométrica própria.
7. Sem g, a região usada na rotação horizontal vai até y=k; na vertical, até y=0. Tornar a fronteira explícita, compartilhada entre desenho e cálculo, em vez de um padrão dependente do eixo.
8. O sólido original inclui tampas. Área de superfície lateral deve distinguir a curva girada das tampas e de uma segunda superfície.
9. Controle θ começa em 0,05 rad e só oferece slider dentro do canvas. Suportar 0°–360° e controles HTML por teclado/toque; oferecer reset da câmera e alternativa textual.

## Experiência proposta

Na visualização 3D, o plano de corte móvel destaca a interseção com a malha no nível selecionado. Em superfícies `z=f(x,y)`, a projeção aparece em uma vista 2D própria e acompanha o corte ativo. Curvas amostradas mantêm segmentos locais, inclusive em células com quatro cruzamentos. Em revolução, o terceiro eixo se chama Z. A volta completa é a vista inicial, com discos ou arruelas para volumes em torno de eixos horizontais. A superfície lateral continua sendo gerada pela curva f sem tampas. No giro parcial, as fronteiras podem se sobrepor quando a região cruza o eixo.

Adicionar `/#/aplicacoes` à navegação, com seções Área entre curvas, Volume de revolução, Comprimento de arco e Área de superfície. Superfícies de duas variáveis ficam em `/#/superficies`, acessível também pela home/referências, sem sobrecarregar a navegação principal.

Cada aplicação segue: **Conceito → Exemplo guiado → Informar funções e limites → Visualizar → Montar e resolver → Praticar**. Explicações e Referências compartilham fórmulas e links para o laboratório correspondente. Prática recebe questões fixas verificadas, sem geração por IA.

Formulários distinguem edição e aplicação; erros mantêm a última entrada válida. Gráfico, resultado e passos compartilham a versão da entrada aplicada. Cancelar requisições ao alterar/aplicar/sair. Exemplos predefinidos podem ser explorados localmente; entradas livres dependem da validação no backend. Girar a câmera ou ajustar θ não dispara cálculo no servidor.

## Escopo matemático e limites

### Área entre curvas

- Funções reais contínuas y=f(x), y=g(x), com g=0 explícito se omitida; intervalo finito a<b.
- Área geométrica A=∫|f−g| dx, distinguindo de ∫(f−g) dx. Identificar interseções e dividir o intervalo quando necessário.
- Só declarar lista completa de cruzamentos/ordenação quando verificável simbolicamente. Se não for possível certificar, explicar a limitação; um gráfico amostrado continua sendo visualização, sem resultado exato certificado.
- Marcas manuais são anotações, não comprovação de interseção. Aceitar coordenadas exatas, rótulos curtos e até oito anotações no total, renderizadas como texto.

### Volume de revolução

- Região explícita entre f e g em [a,b], eixo y=k ou x=k e θ de 0° a 360°. O resultado corresponde sempre à volta completa; θ é exploração visual.
- Para eixo horizontal: discos/arruelas com raios medidos como distâncias ao eixo; se o segmento gerador atravessa o eixo, raio interno é zero. Particionar mudanças de configuração comprovadas.
- Para eixo vertical: cascas V=2π∫|x−k|·|f−g| dx somente quando a região fica em um lado do eixo e não há contagem duplicada. Na primeira versão, bloquear o cálculo por cascas se o eixo atravessar o interior do intervalo; a UI deve explicar por quê.
- Não escolher raio por sinal ou nome da função. Não somar volumes sobrepostos como se fossem disjuntos.
- Inicialmente, arruelas usando y como variável e regiões gerais não descritas por duas funções de x ficam fora do escopo.

### Comprimento de arco

- Curva y=f(x), a<b, com derivada e integrando válidos no intervalo: L=∫sqrt(1+(f')²) dx.
- Primeiro suporte: funções C¹ no intervalo fechado com validação verificável. Derivada infinita nos extremos (ex.: sqrt(x) em [0,4]) exige tratamento futuro; não reutilizar cegamente o exemplo de volume nesse tópico.
- Mostrar derivada, substituição na fórmula, integral montada e avaliação suportada. Nenhuma medida aproximada do desenho deve aparecer como comprimento exato.

### Área de superfície de revolução

- Rotacionar uma curva, com raio r=|f(x)−k| para eixo horizontal e r=|x−k| para vertical: S=2π∫r·sqrt(1+(f')²) dx.
- Mesmas condições C¹ do arco; restringir inicialmente a geometrias sem multiplicidade/sobreposição. Não incluir tampas nem somar automaticamente superfícies de duas curvas.
- Desenho e texto distinguem superfície lateral de volume.

### Superfícies de duas variáveis

- Entrada z=f(x,y), domínio retangular finito e limites ordenados; rotação de câmera, reset e exemplos.
- Amostragem limitada, com células inválidas omitidas e mensagem sobre domínio parcial; nunca preencher buracos artificialmente. Não alegar certificação de continuidade em duas variáveis.
- Sem cálculo de integral dupla, volume sob superfície ou área geral de superfície nesta integração.

### Política de resultados

Reutilizar o solver exato quando suas hipóteses forem satisfeitas. Integral sem avaliação simbólica suportada deve retornar limitação explícita, mantendo a visualização. Não adicionar fallback numérico silencioso ou chamar aproximação de resultado exato. Quadratura geral com tolerância e estimativa de erro é uma ampliação futura, separada desta proposta.

## Arquitetura e contratos propostos

- Preservar React/Vite, navegação por hash, KaTeX, tokens, FastAPI/SymPy e endpoints atuais.
- Separar componentes de região, sólido e superfície; formulários e conteúdo por aplicação. Reutilizar SVG atual no 2D quando adequado.
- Avaliar JSXGraph como dependência para 3D, com versão fixada, carregamento sob demanda, cleanup e tratamento de falha. Confirmar licença, tamanho e comportamento em navegador antes de adotá-lo. Se incompatível, revisar esta decisão antes de introduzir outro motor.
- Extrair utilitários compartilhados de parsing/validação sem enfraquecer as restrições de domínio do laboratório existente. Preservar subexpressões anteriores à simplificação.
- Estender a árvore validada para variáveis nomeadas apenas no contrato novo de superfícies; manter compatibilidade do `EvaluationNode` atual.
- Serviço próprio monta integrais de aplicações usando objetos SymPy e devolve passos estruturados. Não reconstruir integrais removendo `+ K` de strings, nem usar parsing de passos textuais como motor.
- Rotas candidatas: `POST /api/v1/applications/prepare`, `POST /api/v1/applications/solve` e `POST /api/v1/plots/surface/prepare`. Atualizar `api-contract.md` durante a implementação antes de conectar clientes.
- Preparação recebe tipo, f/g, limites exatos, eixo e posição quando aplicáveis; retorna versão, árvores validadas, domínio e geometria explícita. Anotações podem ser dados locais validados, sem cálculo simbólico implícito.
- Resolução retorna tipo, entrada normalizada, hipóteses verificadas, partições, fórmula/integrando em LaTeX, passos, resultado exato e valor numérico associado. Falhas distinguem entrada inválida de cálculo não suportado, seguindo o contrato existente.
- Fixar limites de tamanho/profundidade da expressão, malha, quantidade de anotações e orçamento de computação simbólica; requisições pesadas não devem bloquear indefinidamente o servidor. Definir valores concretos com medições na implementação.

## Plano de ação após aprovação

1. **Base e área entre curvas:** estabelecer contratos e validação compartilhada, rota de aplicações, laboratório 2D, interseções/partições suportadas, área com passos, exemplos e primeira atividade. Fazer QA do fluxo novo e da navegação/laboratório atual, cuja revisão visual já estava pendente.
2. **Volumes e revolução 3D:** validar a biblioteca em navegador, adicionar componente independente, região sincronizada, θ/câmera acessíveis, discos/arruelas e cascas no escopo acima. Entregar cálculo e visualização juntos.
3. **Comprimento de arco:** derivada validada, fórmula e resultado conectados à curva, exemplos e atividade específica.
4. **Área de superfície de revolução:** reaproveitar câmera e malha, separar superfície lateral/tampas e entregar fórmula, raio e resolução com exemplos.
5. **Explorador z=f(x,y):** preparação de duas variáveis, malha com buracos de domínio, escala declarada, controles e exemplos; sem novo solver multivariável.
6. **Integração e aceite:** conectar home, explicações, referências e prática; revisar regressões, responsividade, teclado/toque, cancelamento, descarte de gráficos e desempenho. Atualizar specs, decisões e changelog com evidência real por entrega.

Cada marco é demonstrável por si só e inclui UI, matemática/serviço quando necessário, testes e documentação. A aprovação desta proposta autoriza iniciar o marco 1 e seguir a sequência; mudanças materiais de escopo serão apresentadas antes de executar.

## Casos de referência para validação

| Aplicação | Entrada | Resultado esperado |
|---|---|---|
| Área | f=x, g=x², [0,1] | 1/6 |
| Área com troca de ordem | f=x, g=0, [-1,1] | área 1; integral com sinal 0 |
| Região anotada | sen(x), cos(x), [0,pi] | cruzamento pi/4; coordenada sqrt(2)/2 |
| Volume por discos | f=sqrt(x), g=0, [0,4], eixo y=0 | 8pi |
| Volume por arruelas | f=2, g=1, [0,1], eixo y=0 | 3pi |
| Volume cruzando eixo horizontal | f=1, g=-1, [0,1], eixo y=0 | pi, sem subtrair raios iguais |
| Volume por cascas | f=x, g=0, [0,1], eixo x=0 | 2pi/3 |
| Eixo deslocado | f=2, g=1, [0,1], eixo y=3 | 3pi |
| Arco | f=x, [0,1] | sqrt(2) |
| Superfície lateral | f=1, [0,2], eixo y=0 | 4pi, sem tampas |
| Superfície z=f(x,y) | x²+y² em [-1,1]² | z(0,0)=0 e z(1,1)=2; sem compressão oculta |

Testar também singularidade 1/x em [-1,1], domínio parcial sqrt(x), eixo vertical atravessando região, resultados não suportados, funções iguais, constantes, valores não finitos, limites simbólicos, rótulos maliciosos e troca de entrada durante requisição. Intervalos a≥b devem ter erro específico nos módulos geométricos, sem alterar a aceitação de limites invertidos/iguais no laboratório de integral com sinal.

## Critérios de aceite

- [x] Fluxos funcionam sem IA, chat ou chave externa de modelo.
- [x] Uma navegação e identidade visual; nenhum iframe ou servidor Chainlit.
- [x] Formulários substituem todas as entradas anteriormente fornecidas pela IA.
- [x] Entrada aplicada separada da edição e resultados associados à requisição cancelável; confirmação por interação real pendente.
- [x] Área, volume, arco e superfície lateral têm resultados e hipóteses verificados nos casos de referência.
- [x] Casos de domínio/geométricos não suportados são explicados sem resultados inventados.
- [ ] Gráficos 3D podem girar/resetar; θ cobre 0°–360° com alternativa por teclado e texto.
- [x] Superfícies multivariáveis têm domínio e escala explícitos, sem alegar solver de integrais duplas.
- [ ] Testes matemáticos independentes, contrato Python/TypeScript, estados de UI e regressão dos módulos existentes passam.
- [ ] Build/lint e QA real de navegador desktop/mobile concluídos; fórmulas, foco, toque e desempenho verificados.
- [ ] Dependências/licenças verificadas e evidências reais registradas; nenhuma execução futura apresentada como já realizada.

## Fora desta proposta

IA e chat; OCR/upload de exercícios; autenticação; progresso salvo; migração de tema/idiomas/marca; integrais impróprias; curvas paramétricas/polares; regiões gerais em y; solução universal de interseções; integral dupla; estimativa numérica geral de erro. Essas ampliações não são necessárias para integrar os recursos identificados.
