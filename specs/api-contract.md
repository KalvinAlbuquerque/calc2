# Spec: Contrato da API

**Módulo:** `api`
**Status:** Em desenvolvimento
**Última atualização:** 2026-11-12

---

## Base URL

- Desenvolvimento: `http://localhost:8000`
- Produção: `https://calculo2-api.railway.app` (a definir)

---

## Endpoints

### POST /api/v1/applications/centroid

- Entre curvas: `{"mode":"curves","f":"x","g":"x^2","a":"0","b":"1"}`. Exige funções contínuas e limites crescentes. Cruzamentos separam os trechos onde a ordem das curvas é constante.
- Polígono: `{"mode":"polygon","points":[[0,0],[3,0],[0,3]]}`. Aceita de 3 a 32 pares de coordenadas finitas com módulo até 10.000, em ordem de contorno.
- A resposta inclui `area_latex`, `x_latex`, `y_latex`, coordenadas numéricas `x` e `y` e `steps`. Em curvas, `prepared` traz a região no contrato `PreparedApplication`. Em polígono, `prepared` é nulo.
- Entradas inválidas retornam 422. Cálculo simbólico indisponível ou acima de 12 segundos retorna 501.

### Aplicações geométricas — 2026-11-12

`POST /api/v1/applications/prepare` e `POST /api/v1/applications/solve` recebem:

```json
{
  "kind": "area",
  "f": "x",
  "g": "x^2",
  "a": "0",
  "b": "1",
  "axis": "horizontal",
  "k": "0",
  "annotations": [{"x": "1/2", "y": "1/4", "label": "P"}]
}
```

- `kind`: `area`, `volume`, `arc` ou `surface` (superfície lateral de revolução, não z=f(x,y)). `f` é obrigatório; g=0, a=0, b=1, axis=horizontal, k=0 são padrões.
- Expressões f/g: até 300 caracteres; limites e eixo: strings de até 80 caracteres. Sintaxe AST restrita da integral definida. UI normaliza `ln`, `sen`, `abs` e `^`. Limites/eixo têm módulo máximo de 10.000; exige a<b. Arco e superfície lateral usam apenas f.
- `axis`: horizontal significa y=k; vertical significa x=k. Cascas e superfície em torno de eixo vertical rejeitam a<k<b para evitar multiplicidade. Região g=0 é explícita e independe do eixo.
- Até oito anotações. Coordenadas são constantes exatas; y=null ou omitido representa linha vertical; label tem até 24 caracteres e é renderizado como texto. Não certificam interseções.
- Preparação responde `{request, f, g, k, annotations}`. f/g seguem `PreparedIntegral`; k e coordenadas das anotações são números finitos. Prepara sem exigir interseções certificáveis ou primitiva. A versão da entrada é controlada pelo cliente, que cancela requisições e mantém resultados associados à entrada aplicada.
- Resolução responde `{kind, method, formula_latex, steps, result, result_latex, numeric_value, partitions, intersections, coincident, signed_value_latex, conditions}`. `partitions` e `intersections` são listas de constantes exatas textuais; interseções incluem contatos e extremos. Curvas idênticas usam `coincident=true`, sem fingir uma lista finita de interseções. Área inclui a integral com sinal para comparação quando avaliável. `steps` usa o schema compartilhado `Step`.
- Área: partições com todas as raízes certificadas de f−g e integral por trechos da distância. Volume horizontal: raízes adicionais de f−k, g−k e f+g−2k certificam mudanças dos raios; disco sem furo quando a região atravessa o eixo. Volume vertical: cascas em um lado do eixo. Arco/superfície: derivada real, contínua e finita no intervalo fechado.
- Máximo de 32 pontos de partição. As operações novas rodam em processo descartável com espera de até 12 segundos após iniciar o processo; o processo é encerrado ao exceder o orçamento. Cancelamento HTTP no cliente impede aplicar respostas antigas; um cálculo já recebido pelo servidor pode continuar até seu limite.
- HTTP 422 para entrada/domínio/geometria inválidos, 501 para certificação/primitiva não suportada ou tempo esgotado; `detail.message` contém orientação. Sem fallback numérico silencioso. Endpoints antigos e seus limites invertidos/iguais não mudam.

### POST /api/v1/plots/surface/prepare

Explorador multivariável, sem integração simbólica:

```json
{"expression":"x^2+y^2","x_min":"-1","x_max":"1","y_min":"-1","y_max":"1"}
```

Resposta: `{request, expression_latex, tree, bounds}`. `bounds` contém [[x inicial,x final],[y inicial,y final]] em números. Apenas x/y são variáveis; `EvaluationNode` neste contrato usa `value: "x"` ou `"y"` nos nós `variable`. O contrato univariável antigo continua com value=null. Expressão até 300 caracteres, cada limite até 80, constantes de módulo até 10.000 e início<fim.

Preparação verifica sintaxe e limites, sem alegar continuidade multivariável. Frontend amostra malha 24×24, omite células tocando nós indefinidos ou valores acima de 1.000.000 em módulo e preserva o gráfico anterior se não houver células válidas. A escala 3D é uniforme e os intervalos amostrados são exibidos. Malha parcial não prova validade entre amostras. Mesma política de tempo e erros das aplicações.

### POST /api/v1/integral/definite/prepare

Valida expressão e limites para o laboratório sem exigir uma primitiva. Recebe o mesmo corpo de `/definite/solve`. Expressão e limites precisam estar na sintaxe matemática restrita descrita abaixo; a UI normaliza os atalhos `^`, `ln`, `sen` e `abs` antes do envio.

Resposta para `cos(x)`, de `0` até `pi`:
```json
{
  "expression": "cos(x)",
  "expression_latex": "\\cos{\\left(x \\right)}",
  "variable": "x",
  "lower_bound": "0",
  "upper_bound": "pi",
  "a": 0,
  "b": 3.141592653589793,
  "tree": {
    "op": "call",
    "value": "cos",
    "children": [{ "op": "variable", "value": null, "children": [] }]
  }
}
```

A árvore `EvaluationNode` usa `op`, `value` (texto ou null) e `children`. Operações: `number`, `variable`, `add`, `sub`, `mul`, `div`, `pow`, `neg` e `call`. Somente funções da lista permitida podem aparecer em `call`. Ela preserva as operações originais, mesmo quando SymPy simplifica a expressão para apresentação. Não contém código executável. O frontend interpreta a árvore com operações matemáticas explícitas e rejeita valores não finitos.

Limites textuais exatos são preservados para a resolução simbólica; `a`/`b` são aproximações para o gráfico. Limites distintos que colapsam no mesmo float são rejeitados. Erros: 422 para entrada ou domínio inválidos; 501 (`unsupported_domain`) quando não é possível comprovar continuidade. A validação ocorre no intervalo finito, incluindo as subexpressões originais. Preparar uma função não garante que `/solve` consiga apresentar uma avaliação simbólica; nesse caso a simulação continua disponível sem valor exato nem erro absoluto de referência.

Ao aplicar f ou g, a UI chama este endpoint uma vez. Movimentos dos controles usam a árvore localmente. A resolução pelo TFC é uma ação separada, com a mesma expressão e limites aplicados.

### POST /api/v1/integral/definite/solve

Avalia integrais reais em intervalos finitos e contínuos, com primitiva e passos pelo Teorema Fundamental. Implementado; não altera `/integral/solve`.

**Request:**
```json
{
  "expression": "x^2",
  "variable": "x",
  "lower_bound": "0",
  "upper_bound": "2"
}
```

Expressão obrigatória de até 500 caracteres, variável opcional de uma letra (`x` por padrão), limites obrigatórios como string ou número. Strings preservam constantes como `pi`, `E` e aritmética exata. Operadores: `+`, `-`, `*`, `/`, `^`; funções: `sin`, `cos`, `tan`, `exp`, `log`, `sqrt`, `Abs`, `asin`, `acos`, `atan`. Usar multiplicação explícita, sem LaTeX. Parser por AST restrito a essas operações, com limites de complexidade e expoentes numéricos.

**Response 200 — campos principais (os três passos completos também são retornados):**
```json
{
  "expression": "x^2",
  "variable": "x",
  "lower_bound": "0",
  "upper_bound": "2",
  "status": "exact",
  "primitive": "x^3/3",
  "primitive_latex": "\\frac{x^{3}}{3}",
  "result": "8/3",
  "result_latex": "\\frac{8}{3}",
  "numeric_value": 2.6666666666666665
}
```

`steps` usa o schema `Step`: primitiva sem constante, valores nos limites e subtração. Não extrai a primitiva de strings do solver indefinido. Para módulo, a primitiva pode ser por partes. Constantes se cancelam na diferença. O campo `numeric_value` é aproximado; `result` e `result_latex` representam o resultado simbólico.

**Erros:** 422 com `detail` textual para expressão/domínio/limites inválidos; validação Pydantic usa `detail` como lista. 501 com `detail: {"error": "unsupported_definite_integral", "message": "..."}` quando não é possível comprovar continuidade ou obter avaliação simbólica suportada. Não existe fallback exclusivamente numérico nesta entrega. A UI trata texto, objeto e lista de validação.

Limites invertidos preservam a orientação; iguais retornam zero somente se o ponto estiver no domínio. Singularidades, funções não reais e integrais impróprias são rejeitadas antes da aplicação do TFC, inclusive quando uma simplificação poderia apagar um ponto indefinido. Trabalho simbólico executado em threadpool para não ocupar o event loop.

### GET /health
Verificação de saúde da API.

**Response:**
```json
{ "status": "ok", "version": "0.1.0" }
```

---

### POST /api/v1/integral/solve
Resolve uma integral indefinida com passos didáticos.

**Request Body:**
```json
{
  "expression": "x * exp(x)",
  "variable": "x"
}
```

| Campo        | Tipo   | Obrigatório | Descrição                          |
|--------------|--------|-------------|-------------------------------------|
| `expression` | string | sim         | Expressão em sintaxe de calculadora, como `x^2` |
| `variable`   | string | não         | Variável de integração (default: `x`) |

**Response 200:**
```json
{
  "expression": "x * exp(x)",
  "technique": "integration_by_parts",
  "technique_name": "Integração por Partes",
  "steps": [
    {
      "step_number": 1,
      "description": "...",
      "expression": "...",
      "expression_latex": "..."
    }
  ],
  "result": "exp(x)*(x - 1) + C",
  "result_latex": "e^{x}(x-1) + C"
}
```

**Response 422 (expressão inválida):**
```json
{
  "error": "invalid_expression",
  "message": "Não foi possível interpretar a expressão: 'x ^'",
  "detail": "..."
}
```

**Response 501 (técnica não suportada ainda):**
```json
{
  "error": "unsupported_technique",
  "message": "Esta expressão requer uma técnica ainda não implementada.",
  "technique_hint": "partial_fractions"
}
```

---

### POST /api/v1/derivative/solve
Resolve uma derivada com passos (Entrega futura).

**Request Body:**
```json
{
  "expression": "x^3 * sin(x)",
  "variable": "x",
  "order": 1
}
```

---

## Convenções

### Sintaxe de Expressões (input)
O frontend envia expressões em texto com a sintaxe da calculadora:
- Potência: `x^2`. A API também aceita a sintaxe legada com dois asteriscos.
- Multiplicação explícita: `2*x` (não `2x`)
- Funções: `sin(x)`, `cos(x)`, `exp(x)`, `log(x)`, `sqrt(x)`

O frontend também aceita LaTeX do usuário e converte antes de enviar.

### LaTeX no Response
Os campos `*_latex` usam sintaxe compatível com KaTeX. Em `steps[].description`, trechos delimitados por `$...$` são fórmulas KaTeX em linha. Os campos textuais de expressão e resultado usam `^` para potências.

---

## Versionamento
- Versão atual: `v1`
- Prefixo: `/api/v1/`
- Breaking changes → novo prefixo `/api/v2/`

---

## CORS
Permitido para `http://localhost:5173` (dev) e domínio Vercel (prod).
