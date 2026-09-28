# Spec: Integral Indefinida (Família de Primitivas)

**Módulo:** `integral-indefinida`
**Status:** Em desenvolvimento
**Última atualização:** 2026-09-27

---

## Objetivo

Dado uma expressão matemática como input, o sistema deve:
1. Identificar automaticamente a técnica de integração adequada
2. Resolver a integral passo a passo
3. Retornar cada passo com: expressão intermediária + explicação em português
4. Retornar o resultado final com `+ C`

---

## Técnicas Suportadas (ordem de tentativa)

### 1. Integrais Imediatas
**Definição:** Integrais que correspondem diretamente a uma entrada da tabela de integrais.

**Casos:**
- ∫ xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ -1)
- ∫ 1/x dx = ln|x| + C
- ∫ eˣ dx = eˣ + C
- ∫ aˣ dx = aˣ/ln(a) + C
- ∫ sen(x) dx = -cos(x) + C
- ∫ cos(x) dx = sen(x) + C
- ∫ sec²(x) dx = tg(x) + C
- ∫ csc²(x) dx = -cotg(x) + C
- ∫ sec(x)tg(x) dx = sec(x) + C
- ∫ 1/√(1-x²) dx = arcsen(x) + C
- ∫ 1/(1+x²) dx = arctg(x) + C

**Identificação:** Verificar se a expressão normalizada casa com um padrão da tabela.

---

### 2. Integrais Quasi-imediatas
**Definição:** Integrais que se reduzem a imediatas com ajuste multiplicativo de constante.

**Exemplo:** ∫ sen(3x) dx
- Reconhece padrão ∫ sen(u) du mas u = 3x
- Ajusta: ∫ sen(3x) dx = (1/3) · (-cos(3x)) + C

**Identificação:** Padrão imediato com argumento linear `ax + b`.

---

### 3. Substituição de Variável (u-substitution)
**Definição:** ∫ f(g(x)) · g'(x) dx = F(g(x)) + C

**Passos a mostrar:**
1. Identificar u = g(x)
2. Calcular du = g'(x) dx
3. Reescrever integral em termos de u
4. Resolver integral em u
5. Substituir u de volta por g(x)

**Identificação:** Presença de função composta onde a derivada do argumento interno aparece no integrando.

---

### 4. Integração por Partes (IBP)
**Definição:** ∫ u dv = uv − ∫ v du

**Regra LIATE para escolha de u:**
- L — Logarítmica
- I — Inversa trigonométrica
- A — Algébrica (polinômios)
- T — Trigonométrica
- E — Exponencial

**Passos a mostrar:**
1. Identificar u e dv pela regra LIATE
2. Calcular du e v
3. Aplicar a fórmula ∫ u dv = uv − ∫ v du
4. Resolver a integral restante
5. Simplificar resultado

**Identificação:** Produto de duas funções de categorias diferentes (ex: x · eˣ, x · ln(x), x · sen(x)).

---

### 5. Substituição Trigonométrica
**Definição:** Substituição padrão para expressões com radicais quadráticos.

**Casos:**
| Expressão | Substituição | Identidade usada |
|-----------|-------------|-----------------|
| √(a²-x²) | x = a·sen(θ) | 1-sen²=cos² |
| √(a²+x²) | x = a·tg(θ)  | 1+tg²=sec² |
| √(x²-a²) | x = a·sec(θ) | sec²-1=tg² |

**Passos a mostrar:**
1. Identificar o padrão na expressão
2. Definir a substituição x = f(θ)
3. Calcular dx
4. Substituir e simplificar usando identidade trigonométrica
5. Resolver integral em θ
6. Retornar para variável original x (triângulo retângulo)

---

## Formato de Resposta da API

```json
{
  "expression": "x * exp(x)",
  "technique": "integration_by_parts",
  "technique_name": "Integração por Partes",
  "steps": [
    {
      "step_number": 1,
      "description": "Identificamos um produto de funções algébrica e exponencial. Pela regra LIATE, escolhemos u = x (algébrica) e dv = eˣ dx (exponencial).",
      "expression": "u = x,  dv = eˣ dx"
    },
    {
      "step_number": 2,
      "description": "Calculamos du e v.",
      "expression": "du = dx,  v = eˣ"
    },
    {
      "step_number": 3,
      "description": "Aplicamos a fórmula ∫ u dv = uv − ∫ v du.",
      "expression": "∫ x·eˣ dx = x·eˣ − ∫ eˣ dx"
    },
    {
      "step_number": 4,
      "description": "Resolvemos a integral restante.",
      "expression": "∫ eˣ dx = eˣ"
    },
    {
      "step_number": 5,
      "description": "Resultado final.",
      "expression": "x·eˣ − eˣ + C = eˣ(x − 1) + C"
    }
  ],
  "result": "exp(x)*(x - 1) + C",
  "result_latex": "e^{x}(x-1) + C"
}
```

---

## Critérios de Aceite

- [ ] Identifica corretamente a técnica para ao menos 10 casos por técnica
- [ ] Cada passo tem descrição em português compreensível
- [ ] Resultado confere com SymPy `integrate()`
- [ ] Tempo de resposta < 2 segundos para expressões comuns
- [ ] Frontend renderiza todos os passos com KaTeX sem erros
