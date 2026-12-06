# UX: uma ideia matemática por vez

**Data:** 2026-11-12
**Estado:** Implementado por solicitação do usuário; revisão real no navegador pendente.

## Objetivo

Reduzir a poluição visual preservando a identidade que o usuário aprovou. Priorizar leitura matemática, exploração de exemplos e demonstração do cálculo. A interface deve oferecer profundidade por assunto sem exibir todos os conteúdos e ferramentas simultaneamente.

## Direção visual

Manter PANDORA claro: fundo #F8FAFC, superfície #FFFFFF, texto #09090B, texto secundário #52525B, azul #0077CC e azul escuro #005599. Usar os tokens existentes, Inter no texto, KaTeX nas fórmulas e JetBrains Mono somente onde ajuda a digitar expressões. Evitar novo tema, bibliotecas, cartões decorativos e animações adicionais.

Composição: título curto, índice de assuntos e uma área principal de estudo. Em textos, limitar a largura; nos laboratórios, dar espaço ao gráfico. Hipóteses, fórmulas e exemplos pertencem ao mesmo assunto. Campos e ajustes que não são necessários para começar ficam em disclosures HTML acessíveis.

## Entrega

A página **Superfícies e curvas de nível** tem eixos com escala numérica, ponto P(x₀, y₀) móvel (controles, campos ou arraste no plano XY), fibras Cₓ (y = y₀) e C_y (x = x₀) com inclinações ∂f/∂x e ∂f/∂y, linhas de projeção até os eixos, curva de nível de P e pontos críticos classificados nos exemplos (DAR-016). O menu principal oferece acesso direto a **Superfícies 3D**. Em **A Teoria**, um capítulo próprio explica domínio, altura e curvas de nível. O paraboloide em `z=0,5` abre o laboratório com a superfície em 3D e a projeção XY sincronizadas. No celular, as vistas ficam empilhadas. Os exemplos são aplicados localmente e a edição da função e dos limites fica em um painel expansível.

- **Paraboloide:** mover um ponto ao longo da curva de nível mantém sua altura em 0,5. Afastá-lo radialmente da origem aumenta a altura até 1. As duas vistas mostram a posição do ponto.
- **Sela:** a animação do plano pausa em `z=0` para mostrar as retas que se cruzam antes de os ramos abrirem na outra direção.
- **Dois anéis viram um:** para `z=(x²−1)²+y²`, a animação pausa em `z=1`, quando os dois contornos se encontram. As duas animações oferecem pausa, retomada e atalhos para três alturas.

Em **A Teoria**, **Gráficos de funções de duas variáveis** explica as visualizações e **Integração de funções de várias variáveis** usa o paraboloide para mostrar integrais em uma variável por vez. Os exemplos comparam as primitivas em x e em y, explicam a função de integração e incluem um cálculo com limites fixos em x cujo resultado depende de y.

- Cabeçalho com Explicações, Laboratórios, Resolver, Prática e Referências. Menus de Laboratórios/Resolver agrupam ferramentas sem remover URLs existentes. Fecham ao escolher outro módulo, clicar fora ou pressionar Escape; o assunto atual mantém indicação visual.
- Explicações com índice para técnicas, integral definida, área, volume, arco, superfície e revisão de primitivas. Um capítulo por vez. As aplicações têm interpretação, fórmula, hipóteses, exemplo desenvolvido e cuidado conceitual. Não ficam mais anexadas ao fim de todos os assuntos. Tabelas permanecem em Referências, com acesso por link.
- Aplicações com índice lateral, exemplo selecionável e gráfico na área principal. Funções livres, limites e anotações ficam em “Definir minhas funções e limites”. A comparação de áreas e a distinção de superfícies sem tampas são preservadas. Fórmula de volume acompanha o método horizontal/vertical aplicado.
- Resolução em lista de passos matemáticos, sem uma sequência de cartões grandes ou animações. Todas as expressões exatas vindas da API são preservadas. Resultado recebido move foco à resolução; “Rever resolução” reutiliza o resultado sem outra requisição.
- Câmera e intervalos numéricos dos gráficos 3D em disclosure. Giro da região permanece visível. Avisos de domínio parcial continuam visíveis e não são escondidos por ajustes avançados.
- Riemann com seleção compacta de exemplo. Conceito, função livre, acumulação, propriedades e prática abrem sob demanda; gráfico, método, n, soma e acesso ao TFC continuam no fluxo principal.
- Prática com uma atividade por assunto, em vez de cinco exercícios empilhados. Trocar de assunto reinicia a atividade; recolher um disclosure conserva seu estado enquanto o componente permanece montado.
- Superfícies com função e ação principal visíveis, domínio expansível e ajuda separada. Validação nativa abre o domínio se um campo recolhido estiver inválido.
- Home com três caminhos de estudo e uma linha de ferramentas auxiliares, evitando repetir blocos para cada recurso.

## Navegação e estado

Links `#/explicacoes?tema=volume`, `#/aplicacoes?tema=volume` e `#/pratica?tema=volume` identificam assunto e módulo. `pageFromHash` preserva a rota antes de `?`; `tema` é escolhido somente entre os valores cadastrados. Tema desconhecido retorna ao assunto inicial. Histórico nativo é preservado.

Trocar assunto dentro do módulo conserva o foco no índice e não provoca scroll global ao topo. Trocar módulo mantém o comportamento de foco no conteúdo principal. Os estados de preparação/resolução, cancelamento e preservação da última função aplicada continuam vigentes. O recolhimento dos controles não altera a matemática ou os contratos de API.

## Verificação

PoW: 77 testes do frontend passaram, build TypeScript/Vite aprovado (468 módulos) e lint sem erros, somente aviso preexistente em NotInScope.tsx. Backend não foi alterado nem reexecutado nesta etapa.

Testes incluem links diretos, assunto inválido, conteúdo isolado por capítulo, uma questão por vez, controles inicialmente recolhidos, presença de todos os destinos na navegação e preservação dos passos exatos de dez respostas reais do backend. Fórmulas dos capítulos são verificadas com KaTeX; regressões matemáticas e gráficas existentes continuam na suíte.

Revisão visual desktop/mobile, leitura por teclado, Escape/click fora e histórico real em navegador permanecem pendentes: a ferramenta retornou inventário vazio nesta sessão. A evidência automatizada não equivale a teste de interação real. Não houve alteração do backend, API ou dependências.
