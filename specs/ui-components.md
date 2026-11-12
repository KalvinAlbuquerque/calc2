# Spec: Componentes de UI

**Módulo:** `frontend/components`
**Status:** Em desenvolvimento
**Última atualização:** 2026-09-27

## Extensão de aplicações geométricas — 2026-11-12

**Atualização de UX:** `StudyIndex`, `PlatformNavigation`, `ApplicationTheory` e `ApplicationSolution` organizam conteúdo por assunto, menus de ferramentas e passos de leitura contínua. Funções avançadas, câmera e conteúdos complementares usam disclosures nativos. Explicações deixa de receber aplicações como bloco global anexado. Prática apresenta uma questão por assunto. Fluxos, rotas com `?tema=` e limites de validação em [UX de estudo matemático](ux-estudo-matematico.md).

`ApplicationsPage` reúne quatro laboratórios com formulário, exemplos, entrada aplicada, resolução e prática. `SurfacesPage` explora z=f(x,y). `RegionGraph` desenha curvas, região e até oito anotações; rótulos são texto React. `RevolutionGraph` conecta θ de 0° a 360°, curva geradora e eixo. `GeometryView` oferece câmera por arraste e sliders HTML, reset, limites numéricos dos eixos e avisos de domínio parcial, mantendo escala uniforme. Renderização nativa SVG, sem pacote gráfico ou CDN adicional.

Aplicações compartilham tokens PANDORA, KaTeX e StepCard. `ApplicationReferences` conecta fórmulas, hipóteses e links a Explicações/Referências; `ApplicationPractice` oferece uma questão fixa por assunto no laboratório e em Prática. Responsividade implementada em CSS; inspeção/interação real desktop/mobile pendentes por indisponibilidade de navegador na sessão. Detalhes em `integracao-mat2-sem-ia.md`.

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
