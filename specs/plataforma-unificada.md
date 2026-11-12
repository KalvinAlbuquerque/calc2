# Spec: Plataforma unificada de Cálculo 2

**Status:** Quatro marcos implementados, incluindo entrada livre — revisão visual e testes de interação em navegador pendentes
**Data:** 2026-11-08
**Primeira origem externa:** `C:\Users\kalvi\Downloads\calc2-main\calc2-main` (Integral Lab)

## Objetivo

**Segunda origem integrada (2026-11-12):** `mat2-main`, com acompanhamento próprio em [Integração do mat2 sem IA](integracao-mat2-sem-ia.md). Aplicações da integral e visualizações 3D implementadas sem IA. Testes automatizados aprovados; QA real em navegador pendente. O estado dos quatro marcos abaixo permanece separado dessa integração.

Construir uma nova experiência de plataforma reunindo os módulos deste repositório e de projetos complementares, com navegação, linguagem visual, contratos e recursos compartilhados. A integração deve conectar os conteúdos pedagogicamente e tecnicamente. Novos projetos serão inventariados nesta spec antes de ampliar o escopo.

O inventário abaixo registra a análise inicial. A seção de acompanhamento registra o que já foi implementado e suas limitações.

## Segunda origem — mat2 / Torno (2026-11-12)

Registro inicial em [Integração mat2 / Torno](aplicacoes-integral-mat2.md), superado pela [spec sem IA aprovada](integracao-mat2-sem-ia.md). Implementadas regiões entre curvas, volume, arco, superfície lateral e explorador z=f(x,y), com contratos determinísticos e malhas SVG próprias. Tutor e dependências de IA excluídos. O QA pendente dos marcos anteriores permanece aberto junto da revisão em navegador dos módulos novos.

## Acompanhamento — 2026-11-08

Implementado o primeiro marco: nova página inicial, navegação compartilhada por hash com links diretos e histórico nativo, carregamento de páginas sob demanda, acesso separado às referências e módulo de integral definida com seis exemplos, três métodos, 2–1.000 retângulos, explicações de conceito e lupa com posição/zoom controláveis por teclado e toque. Os solvers existentes continuam nas páginas originais. Explicações inclui técnicas de integração e uma aba de integrais definidas com área com sinal, somas de Riemann, TFC e um exemplo resolvido.

O laboratório foi adaptado em componentes e catálogo próprios, usando os tokens atuais e o renderizador KaTeX compartilhado, sem adotar Next.js ou adicionar dependências. A lupa usa um painel de ampliação sobre o gráfico em vez de depender da roda do mouse. O indicador percentual de precisão foi substituído por erro absoluto. Retângulos mantêm largura matemática mesmo em partições densas.

Validação executada: `npm test` (14 testes passando, cálculo e renderização estática), `npm run build` (TypeScript + Vite aprovado), `npm run lint` (sem erros, aviso preexistente em NotInScope.tsx) e regressão do backend com Python 3.13 (`87 passed in 3.05s`). Testes de renderização não substituem testes de interação no navegador. Revisão visual desktop/mobile e interação real permanecem pendentes: nenhum navegador estava conectado nesta sessão.

### Segundo marco — ponte simbólica

Implementado `POST /api/v1/integral/definite/solve`, com parser matemático restrito, validação de continuidade real em intervalo fechado e avaliação simbólica. A UI envia expressão e limites exatos do exemplo ao clicar em “Resolver pelo Teorema Fundamental”. Exibe primitiva, avaliações nos limites e resultado, comparado à soma atual. Ajustar contagem ou método não dispara requisição; trocar o exemplo desmonta o painel anterior e cancela a requisição pendente. O limite senoidal é enviado como `pi`, preservando a exatidão.

O backend admite limites invertidos e iguais quando válidos, e rejeita singularidades e domínios não reais, inclusive buracos apagados por simplificação. Uma primitiva pode ser por partes, como no exemplo triangular. Operações sem continuidade verificável ou primitiva avaliável retornam 501 com explicação; fallback apenas numérico permanece fora desta entrega. O laboratório continua exibindo referências conhecidas sem depender da disponibilidade do backend.

PoW do segundo marco: backend **121 passed in 4.47s**; frontend **18 passed**, incluindo contratos do cliente, cancelamento enviado, mensagens de erro e comparação renderizada; build TypeScript + Vite aprovado, 442 módulos; lint sem erros, mesmo aviso preexistente. A rota também foi verificada pela aplicação ASGI (200/422). Os testes de UI são de renderização estática e cliente HTTP simulado: não representam teste de interação no navegador. Revisão visual permanece pendente.

### Terceiro marco — percurso didático

Implementadas as duas partes do TFC: acumulação com limite móvel para f(t)=t², integral acumulada e taxa instantânea, além da explicação de avaliação por primitiva e exemplo resolvido. A hipótese de continuidade é explícita, e as taxas nos extremos são descritas como laterais.

Quatro propriedades possuem demonstrações SVG e controles locais: inversão dos limites, aditividade com ponto de divisão de 0 a 4, linearidade com dois coeficientes e comparação de x² com x em [0,b], 0≤b≤1. As leituras numéricas acompanham os parâmetros e possuem alternativas textuais. São demonstrações de exemplos fixos; não fazem novas chamadas ao backend.

A questão de Riemann foi integrada ao final do percurso e à rota `/#/pratica`, usando o mesmo componente. Alternativas com radios nativos, envio explícito, dica específica por erro, nova tentativa e explicação completa no acerto. Há uma questão, sem nota ou persistência. Trocar de página reinicia o estado da atividade.

Validação desta entrega: **27 testes do frontend passando**, incluindo quadratura independente das identidades, derivada por diferenças finitas, fórmulas KaTeX, renderização dos controles e transições de resposta/dica/reset/acerto. `npm run build` aprovado (447 módulos); lint sem erros, mesmo aviso preexistente. Backend não alterado nesta etapa; última execução da suíte: 121 testes passando no segundo marco. Sem nova alegação de teste real em navegador: revisão visual, foco e interação desktop/mobile continuam pendentes.

### Quarto marco — função e limites livres

Implementado formulário de f(x), a e b com aplicação explícita. Selecionar um dos seis exemplos atualiza imediatamente o formulário, o gráfico e o valor exato cadastrado. O backend valida continuidade real no intervalo e devolve uma árvore matemática restrita por `/integral/definite/prepare`; o frontend interpreta essa árvore sem eval. Expressão e limites aplicados alimentam gráfico, somas, acumulação e resolução simbólica. Editar ou falhar na validação preserva a última função aplicada, com aviso de alterações pendentes. Edição, troca de exemplo, reset e saída cancelam a requisição anterior; referências exatas possuem versão associada à função aplicada.

Gráfico com escala que inclui zero e sinais negativos, retângulos com dimensões não negativas, orientação preservada e intervalo degenerado sem divisão por zero. A acumulação com limite móvel agora usa a função aplicada. O exemplo fixo das duas partes do TFC foi mantido como explicação guiada, explicitamente identificado.

Propriedades aplicadas à entrada: inversão reutiliza os mesmos retângulos, aditividade divide a partição em uma de suas bordas, e linearidade/comparação aceitam g(x) validada no mesmo intervalo. Coeficientes podem ser negativos. Há gráficos de combinação/comparação e leituras aproximadas. A comparação relata apenas observações de 1.001 amostras e não declara prova de f≤g no intervalo. As demonstrações fixas anteriores ficam em exemplos guiados. A questão de prática continua identificada como exercício específico de x².

Referência exata de uma função livre só aparece após resposta do solver; não há referência cadastrada nem erro absoluto fictício. Uma função preparada pode funcionar numericamente mesmo se a avaliação simbólica não for suportada. A UI mostra o erro do TFC e mantém a simulação.

PoW: **151 testes de backend passando em 8.88s**; **49 testes de frontend passando**; build TypeScript + Vite aprovado (451 módulos); lint sem erros e somente aviso preexistente de NotInScope.tsx. Doze casos reais exportados pelo serviço Python verificam a mesma avaliação em TypeScript; backend também verifica correspondência dessas fixtures. Inclui funções fora do catálogo, sinais negativos, limites pi/invertidos/iguais, domínio inválido, contrato ASGI e interpretação restrita. Os testes de UI continuam de renderização estática e cliente simulado; não comprovam foco/interação real no navegador. A validação visual permanece pendente.

## Base analisada e estado real na análise inicial

- Projeto atual: `AGENT.md`, todos os arquivos de `specs/` e `docs/`, navegação, páginas, cliente de API, schemas e inicialização do backend.
- Projeto externo: README, AGENTS, CLAUDE, package.json, configuração Next, entradas de aplicação, CSS e `components/calculus-lab.tsx`.
- A análise é estática. O projeto externo não foi instalado, executado ou validado no navegador; aparência e comportamento descritos derivam do código.
- As specs antigas estão parcialmente desatualizadas: derivadas já existem; a navegação real usa estado React; tabelas estão incorporadas em Explicações; o changelog registra cinco técnicas de integração liberadas. O código prevalece para este inventário.

## Resumo do Integral Lab

Aplicação didática sobre integral definida, implementada em Next.js com React, TypeScript, CSS próprio, KaTeX e ícones Lucide. A página monta `CalculusLab`, um componente cliente que concentra dados, contas, gráficos SVG, conteúdo e estados de interação.

Não foram encontrados backend próprio, rotas de API, banco, autenticação ou persistência. Next.js hospeda a interface; as somas são calculadas em JavaScript no navegador. Os valores de referência das integrais são constantes cadastradas, e não resultados de um CAS.

### Recursos existentes

1. Introdução visual em quatro etapas: partição, altura dos retângulos, soma e limite, com explicação dos símbolos.
2. Laboratório de Riemann: esquerda, direita e ponto médio; de 2 a 1.000 retângulos; reset; curva, retângulos e pontos de amostragem em SVG.
3. Lupa acima de 100 retângulos, com zoom pela roda do mouse, para examinar detalhes.
4. Indicadores de soma aproximada, valor de referência, erro absoluto e um percentual chamado “Precisão”. Erros pequenos são apresentados em notação científica.
5. Teorema Fundamental do Cálculo: acumulação e derivação, avaliação por primitiva e exemplo de integral de x² entre 0 e 2.
6. Quatro propriedades com gráficos e controles: inversão de limites, aditividade, linearidade e comparação.
7. Uma questão de múltipla escolha sobre soma à direita para x² em [0,2], com feedback e nova tentativa. Não constitui um banco de exercícios.

### Catálogo atual do laboratório

| Função | Intervalo | Valor de referência |
|---|---|---|
| x² | [0, 2] | 8/3 |
| sen(x) | [0, π] | 2 |
| √x | [0, 4] | 16/3 |
| 2 − abs(x−2) | [0, 4] | 4 |
| √(4−(x−2)²) | [0, 4] | 2π |
| (3−x)² | [0, 3] | 9 |

As funções e seus limites são predefinidos. Não há entrada livre de expressão ou edição geral de limites no laboratório. Todos esses exemplos são não negativos nos intervalos cadastrados; o gráfico não pode ser generalizado diretamente para funções com valores negativos.

## O que cada projeto oferece

| Área | Plataforma atual | Integral Lab | Integração proposta |
|---|---|---|---|
| Integrais indefinidas | Solver SymPy com passos e cinco técnicas | Texto sobre primitivas | Preservar solver e reutilizar na ponte para o TFC |
| Derivadas | Solver e interface próprios | Explicação da relação com acumulação | Preservar e conectar conceitualmente |
| Integral definida | Sem endpoint específico | Conceito e exemplos fixos | Adicionar módulo e serviço de avaliação |
| Somas de Riemann | Sem laboratório equivalente | Simulação interativa | Incorporar os três métodos e seis exemplos |
| Propriedades | Referências e explicações de técnicas | Quatro demonstrações visuais | Incorporar ao percurso de integral definida |
| Prática | Sem banco de exercícios identificado | Uma questão com feedback | Incorporar questão e extrair componente reutilizável |
| Fórmulas | KatexRenderer e tabelas | Formula e SvgFormula | Unificar renderização, mantendo suporte a SVG |
| Interface | PANDORA claro; Inter e JetBrains Mono | Editorial; creme, azul e laranja; DM Sans, Playfair e DM Mono | Criar identidade única aproveitando as duas composições |

## Plataforma e experiência propostas

Navegação por módulos: Início, Integrais indefinidas, Integral definida, Derivadas, Referências e Prática. Dentro de Integral definida: Conceito → Laboratório → Teorema Fundamental → Propriedades → Prática.

Fluxo central: escolher x² em [0,2], observar os retângulos, comparar os métodos e abrir “Resolver pelo Teorema Fundamental”. A mesma expressão e limites devem alimentar o solver: obter F(x)=x³/3, avaliar F(2)−F(0)=8/3 e comparar com a aproximação. Para funções que exigem tratamento por partes ou sem passos disponíveis, a interface deve declarar essa limitação sem inventar uma resolução.

Reaproveitar a sequência narrativa, as ilustrações e os controles do Integral Lab, junto do teclado matemático, passos, badges e tabelas atuais. Compartilhar cabeçalho, botões, painéis, espaçamento, tipografia, estados de erro/carregamento e tokens de cor. O visual final será objeto da etapa de design; não importar o CSS global externo sobre o atual.

## Arquitetura proposta

### Frontend único

- Manter React + TypeScript + Vite como base técnica, coerente com DAR-001. A experiência pode ser nova sem reescrever o motor existente.
- Portar os componentes cliente do laboratório; não manter duas aplicações, dois cabeçalhos ou um iframe.
- Extrair `RiemannGraph`, conceito, propriedades, questão, catálogo e funções numéricas do componente monolítico.
- Centralizar KaTeX, tipos e tokens. Adaptar os elementos editoriais a um sistema visual comum.
- Adotar rotas por URL e carregamento por módulo, substituindo gradualmente a seleção exclusivamente por estado. A escolha de biblioteca de roteamento fica para implementação, com justificativa.
- Verificar compatibilidade de versões antes de importar dependências; não copiar package.json ou lockfile externo integralmente.

### Backend único e cálculo híbrido

- Manter FastAPI + SymPy e os endpoints atuais de integral indefinida e derivada.
- Não há backend externo a mesclar neste primeiro projeto. O trabalho consiste em conectar o laboratório ao nosso backend e ampliar seus serviços.
- Calcular somas de exemplos conhecidos localmente para manter o controle de retângulos fluido. Não fazer uma requisição a cada movimento do slider.
- Centralizar no backend a avaliação simbólica da integral definida, a validação de expressão/domínio e os passos de avaliação nos limites.
- Manter funções simbólicas no servidor: não extrair resultados de strings com `+ C`/`+ K` para calcular F(b)−F(a).
- Usar identificadores estáveis e testes de equivalência entre exemplos numéricos do frontend e expressões SymPy do backend.

### Contrato implementado

Endpoints: `POST /api/v1/integral/definite/prepare` para validar e preparar avaliação local e `POST /api/v1/integral/definite/solve` para resolver simbolicamente.

Entrada: `expression`, `variable`, `lower_bound`, `upper_bound`. Os limites devem admitir valores simbólicos como `pi`; não restringir o contrato a floats.

Preparação retorna expressão/LaTeX, limites textuais/números e árvore de avaliação. Resolução retorna primitiva, passos, resultado exato e aproximação numérica, usando schemas próprios e reutilizando `Step`. A resolução sem avaliação simbólica suportada responde 501; não há resposta de fallback apenas numérico. A simulação numérica é independente e pode continuar sem referência.

Limites iguais/invertidos, domínio real e singularidades são tratados antes da aplicação do TFC. O escopo aceita expressões da lista suportada em intervalos finitos cuja continuidade seja verificável. Integrais impróprias permanecem fora do escopo. Contratos detalhados em `api-contract.md`.

## Ajustes necessários antes de generalizar

- Distinguir integral com sinal de área geométrica. Os exemplos positivos externos ocultam essa diferença.
- Explicitar condições do TFC e das propriedades. Não prometer convergência de qualquer função nem erro estritamente menor a cada aumento de n.
- Rever “Precisão”: o percentual atual é `max(0, 100 − 100*erro/abs(valor_exato))`. É um indicador de erro relativo, não uma garantia; precisa de outro tratamento se o valor exato for zero.
- Não rotular erro de ponto flutuante igual a zero como prova de exatidão matemática.
- Adaptar a lupa para toque e teclado; conferir navegação das abas, foco e alternativas textuais dos gráficos.
- Tornar IDs SVG exclusivos por instância antes de reutilizar gráficos em várias partes da plataforma.
- Corrigir geometria dos retângulos para sinais negativos e revisar o uso de largura mínima de 1 px em partições muito densas.
- Não estender o `Math.max(0, ...)` do semicírculo a expressões arbitrárias: fora do exemplo ele pode esconder erro de domínio.

## Entregas verticais propostas

1. **Base visual e primeiro módulo:** navegação comum e módulo de integral definida com conceito, catálogo e laboratório; preservar acesso às funcionalidades atuais.
2. **Ponte simbólica:** endpoint de integral definida e ação do laboratório que abre primitiva, avaliação dos limites e comparação numérica no mesmo fluxo.
3. **Percurso completo:** incorporar TFC, propriedades e questão ao sistema comum; concluir responsividade e acessibilidade.
4. **Laboratório com entrada livre (implementado):** informar função e limites; usar a mesma entrada validada no gráfico, nas três somas, acumulação, propriedades e resolução pelo TFC. Os seis exemplos podem ser aplicados diretamente, sem requisição ao backend. Validação visual/interação real pendente.
5. **Verificação final:** testar o fluxo completo em navegador, revisar desktop/mobile, teclado/toque, foco, fórmulas e desempenho. Concluir os critérios que dependem de interação real.
6. **Expansão por outros projetos:** analisar cada próxima origem antes de especificar novos assuntos. Novos métodos numéricos, contas de usuário e progresso salvo continuam fora do escopo atual.

### Escopo implementado: função e limites informados pelo usuário

- Formulário de expressão e limites a/b, com preview matemático, validação e ação explícita para aplicar. Alterações não aplicadas não podem misturar gráfico antigo com resolução de outra expressão.
- Uma representação validada da função e dos limites deve alimentar o gráfico, os pontos de amostragem e a resolução simbólica. Não executar texto fornecido pelo usuário como JavaScript.
- Avaliar funções suportadas em intervalos reais finitos, com escala automática que inclua valores negativos e o zero. Retângulos abaixo do eixo devem contribuir negativamente; limites invertidos devem preservar a orientação.
- Tratar limites iguais sem divisão por zero na escala. Preservar constantes como pi. Expressão inválida, ponto fora do domínio ou singularidade deve produzir mensagem clara, sem traçar curvas que atravessem regiões indefinidas.
- Manter controles de Riemann fluidos sem uma chamada ao servidor por retângulo ou movimento do slider. Definir a representação compartilhada e o contrato de amostragem/avaliação durante a implementação.
- Obter valor de referência do backend quando disponível; não usar valor cadastrado como resultado de função livre. Se não houver resultado simbólico suportado, explicar a limitação e não exibir erro absoluto contra referência inexistente.
- Conectar as propriedades à função aplicada: inversão e aditividade podem reutilizar uma função; linearidade e comparação exigem duas funções e coeficientes. Não presumir f≤g em todo o intervalo apenas por amostragem; declarar condições não comprovadas. Os exemplos didáticos guiados podem continuar como atalhos.
- Preservar a questão atual como exercício de exemplo específico, sem sugerir que suas alternativas são geradas para qualquer função.

Critérios adicionais: testar função fora do catálogo (`cos(x)`), função que muda de sinal (`x` em [-1,1]), limite simbólico, intervalo invertido, intervalo degenerado, singularidade (`1/x` em [-1,1]), entrada inválida e troca de função durante requisição. Verificar correspondência da expressão entre gráfico, soma e passos.

## Critérios de aceite da implementação futura

- [x] Uma plataforma com navegação por URL e componentes/tokens compartilhados; avaliação visual final pendente.
- [ ] Integrais indefinidas, derivadas e referências continuam acessíveis e corretas.
- [ ] Seis exemplos externos e três métodos reproduzidos; limites de 2 e 1.000 retângulos funcionam.
- [x] Catálogo validado com os seis valores exatos; soma de x² em [0,2], n=2: esquerda=1, direita=5, ponto médio=2,5.
- [ ] Para x² em [0,2], UI mostra primitiva, avaliação e resultado 8/3, conectado ao mesmo exemplo do gráfico.
- [x] Limites invertidos produzem sinal invertido; iguais produzem zero quando a operação é bem definida; singularidades são rejeitadas nos testes do solver.
- [ ] Testes matemáticos de backend e testes de interação/renderização dos componentes integrados, incluindo seleção, controles e feedback da questão.
- [ ] QA visual em desktop/mobile, teclado/toque, fórmulas sem corte e comportamento com 1.000 retângulos.
- [ ] Saídas reais dos checks registradas no changelog; nenhuma validação futura declarada como já executada.

## Próximas decisões de produto

Validar a direção visual comum e a prioridade das entregas. A recomendação inicial é preservar o motor atual e integrar primeiro integral definida/Riemann, porque preenchem uma lacuna clara e criam a ligação direta entre exploração visual e resolução simbólica.
