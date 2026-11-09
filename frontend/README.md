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

Os seis exemplos preenchem o formulário; o gráfico só muda ao aplicar. A entrada aplicada alimenta somas, gráfico, acumulação, propriedades e o botão “Resolver pelo Teorema Fundamental”. Inversão e aditividade usam f; linearidade/comparação usam g validada nos mesmos limites. Alterar sliders não chama o backend. A comparação amostrada não prova desigualdades globais. Se o TFC não obtiver resultado simbólico, a simulação pode continuar sem referência exata ou erro absoluto.

`npm test` usa o runner nativo do Node, o TypeScript instalado e renderização React no servidor. Cobre matemática, contrato compartilhado de avaliação, estrutura renderizada e cliente HTTP simulado; não executa interação ou inspeção visual em navegador. Fixtures compartilhadas são geradas pelo serviço real: na pasta backend, executar `python -m tests.export_lab_fixtures` para regenerar. A suíte Python também verifica essas fixtures.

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
