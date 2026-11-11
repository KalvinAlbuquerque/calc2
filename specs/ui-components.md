# Spec: Componentes de UI

**Módulo:** `frontend/components`
**Status:** Em desenvolvimento
**Última atualização:** 2026-09-27

---

## Filosofia Visual
- Limpo, moderno, acadêmico — não infantil
- Fundo escuro ou claro (modo toggle)
- Equações grandes e legíveis (KaTeX mínimo 1.2em)
- Animações suaves nos passos (Framer Motion)
- Cores com significado: cada técnica tem cor de destaque distinta

---

## Páginas

### `/` — Home / Solver
Página principal. Contém:
- Header com título e navegação
- `ExpressionInput` — campo de entrada da expressão
- `TechniqueSelector` — seletor opcional de técnica
- `SolveButton`
- `SolutionDisplay` — resultado com passos

### `/tabelas` — Tabelas de Referência
- `DerivativeTable` — tabela de derivadas comuns
- `IntegralTable` — tabela de integrais imediatas
- Pesquisa por função

### `/sobre` — Sobre o Projeto (opcional)

---

## Componentes

### `ExpressionInput`
Campo de entrada da expressão matemática.

**Props:**
```ts
interface ExpressionInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isLoading: boolean
}
```

**Comportamento:**
- Aceita texto livre (ex: `x^2 * sin(x)`)
- Preview em tempo real com KaTeX (renderiza enquanto digita)
- Botões de símbolo rápido: x², √, ∫, sin, cos, eˣ, ln
- Enter submete

---

### `SolutionDisplay`
Exibe a solução completa com todos os passos.

**Props:**
```ts
interface SolutionDisplayProps {
  solution: SolutionResponse | null
  isLoading: boolean
}
```

**Comportamento:**
- Exibe badge com nome da técnica identificada (cor por técnica)
- Lista de passos animados (aparecem um a um com Framer Motion)
- Cada passo: número + descrição + expressão KaTeX
- Resultado final destacado em caixa separada

---

### `StepCard`
Card individual de um passo da solução.

**Props:**
```ts
interface StepCardProps {
  stepNumber: number
  description: string
  expressionLatex: string
  isLast: boolean
}
```

**Visual:**
- Número do passo em círculo colorido
- Descrição em texto normal com fórmulas KaTeX em linha nos trechos delimitados por `$...$`
- Expressão renderizada em KaTeX centralizada
- Linha conectora entre passos (não no último)

---

### `TechniqueBadge`
Badge colorido indicando a técnica usada.

| Técnica | Cor |
|---------|-----|
| Imediata | Verde |
| Integral Semi-imediata | Verde |
| Substituição de Variável | Azul |
| Integração por Partes | Roxo |
| Substituição Trigonométrica | Laranja |

---

### `DerivativeTable` / `IntegralTable`
Tabelas de referência com:
- Coluna: f(x) (KaTeX)
- Coluna: f'(x) ou ∫f(x)dx (KaTeX)
- Campo de busca por nome/função
- Click na linha copia para o `ExpressionInput`

---

### `KatexRenderer`
Wrapper reutilizável para renderizar LaTeX.

**Props:**
```ts
interface KatexRendererProps {
  latex: string
  displayMode?: boolean  // block vs inline
  className?: string
}
```

---

## Tipos TypeScript

```ts
// src/types/solution.ts

export interface Step {
  step_number: number
  description: string
  expression: string
  expression_latex: string
}

export interface SolutionResponse {
  expression: string
  technique: string
  technique_name: string
  steps: Step[]
  result: string
  result_latex: string
}

export interface SolveRequest {
  expression: string
  variable?: string
}
```

---

## Critérios de Aceite Visual
- [ ] Equações renderizam sem erros em todos os casos de teste
- [ ] Animação de passos funciona em mobile e desktop
- [ ] Tabelas são consultáveis e responsivas
- [ ] Input aceita expressões complexas sem travar preview
- [ ] Tempo de renderização KaTeX < 100ms por expressão
