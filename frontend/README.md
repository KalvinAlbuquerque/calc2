# Frontend da plataforma Cálculo 2

## Executar e verificar

Com Node 24 e dependências instaladas, executar nesta pasta:

```sh
npm run dev
npm test
npm run build
npm run lint
```

O exemplo inicial e os controles locais funcionam sem backend. Aplicar uma função/limites ou uma segunda função exige validação pelo backend; a resolução simbólica também exige o backend. As chamadas usam o proxy `/api` para FastAPI em `http://localhost:8000`.

Rotas: `/#/`, `/#/integrais`, `/#/integral-definida`, `/#/derivadas`, `/#/explicacoes`, `/#/referencias` e `/#/pratica`. A navegação por hash funciona em hospedagem estática e mantém o histórico do navegador.

Integral definida inclui função e limites livres, conceito, laboratório, duas partes do TFC, propriedades interativas e uma questão com dicas. Informe, por exemplo, `cos(x)`, `0` e `pi` e clique em Aplicar. Use multiplicação explícita (`2*x`); os atalhos `^`, `ln`, `sen` e `abs` são normalizados. O backend precisa comprovar continuidade real no intervalo fechado. A mesma questão específica de x² está disponível em Prática, sem nota ou progresso salvo.

Os seis exemplos aplicam imediatamente a função e o intervalo. Entradas digitadas só mudam o gráfico ao aplicar. A entrada aplicada alimenta somas, gráfico, acumulação, propriedades e o botão “Resolver pelo Teorema Fundamental”. Inversão e aditividade usam f; linearidade/comparação usam g validada nos mesmos limites. Alterar sliders não chama o backend. A comparação amostrada não prova desigualdades globais. Se o TFC não obtiver resultado simbólico, a simulação pode continuar sem referência exata ou erro absoluto.

`npm test` usa o runner nativo do Node, o TypeScript instalado e renderização React no servidor. Cobre matemática, contrato compartilhado de avaliação, estrutura renderizada e cliente HTTP simulado; não executa interação ou inspeção visual em navegador. Fixtures compartilhadas são geradas pelo serviço real: na pasta backend, executar `python -m tests.export_lab_fixtures` para regenerar. A suíte Python também verifica essas fixtures.

## Aplicações da integral e superfícies (2026-11-12)

Atualização de UX: Explicações, Aplicações e Prática apresentam um assunto por vez, com índice e links diretos como `/#/explicacoes?tema=volume`, `/#/aplicacoes?tema=volume` e `/#/pratica?tema=volume`. Os laboratórios começam com um exemplo selecionável; funções livres e controles avançados ficam em seções expansíveis. As explicações das aplicações incluem hipóteses e exemplos desenvolvidos. Tabelas ficam na página Referências. Detalhes em `specs/ux-estudo-matematico.md`.

`/#/aplicacoes`: área entre curvas, volumes por discos/arruelas e cascas, comprimento de arco e superfície lateral. Exemplos locais, entrada livre de f/g/limites/eixo, marcações exatas, região 2D, giro e câmera 3D. Aplicar valida no backend; Montar e resolver verifica a geometria e apresenta passos/resultado exato. Curvas com interseções não certificáveis ou primitivas não suportadas mantêm o desenho, sem resultado inventado. Arco e superfície exigem derivada contínua finita no intervalo fechado; eixo vertical interior não é suportado. Superfície lateral não inclui tampas.

`/#/superficies`: z=f(x,y), domínio retangular, câmera e reset, sem integrais duplas. Malha limitada omite células com pontos inválidos e mostra aviso de domínio parcial. Escala uniforme, sem compressão oculta de z. A malha não comprova continuidade entre amostras.

SVG/React próprios, sem IA, credenciais, Chainlit, CDN ou nova dependência. Resoluções usam os endpoints FastAPI novos, com timeout de processo de 12 segundos. A documentação de todos os campos fica em `specs/api-contract.md`.

Para regenerar os contratos de referência, na pasta backend execute `python -m tests.export_application_fixtures`. Os testes TypeScript comparam os resultados reais do Python com quadratura independente e verificam fórmulas/malhas. Estes testes não substituem QA de interação/foco/toque ou inspeção visual no navegador, ainda pendentes.

## Notas do scaffold original

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
