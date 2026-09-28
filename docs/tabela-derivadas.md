# Tabela de Derivadas

Referência rápida das derivadas fundamentais usadas em Cálculo 2.

---

## Funções Elementares

| f(x)       | f'(x)          | Observação            |
|------------|----------------|-----------------------|
| c          | 0              | c = constante         |
| x          | 1              |                       |
| xⁿ         | n·xⁿ⁻¹         | Regra da potência     |
| √x         | 1/(2√x)        | x > 0                 |
| 1/x        | -1/x²          | x ≠ 0                 |
| 1/xⁿ       | -n/xⁿ⁺¹        |                       |

---

## Funções Exponenciais e Logarítmicas

| f(x)       | f'(x)          | Observação            |
|------------|----------------|-----------------------|
| eˣ         | eˣ             |                       |
| aˣ         | aˣ·ln(a)       | a > 0, a ≠ 1          |
| ln(x)      | 1/x            | x > 0                 |
| log_a(x)   | 1/(x·ln(a))    | a > 0, a ≠ 1          |

---

## Funções Trigonométricas

| f(x)       | f'(x)          | Observação            |
|------------|----------------|-----------------------|
| sen(x)     | cos(x)         |                       |
| cos(x)     | -sen(x)        |                       |
| tg(x)      | sec²(x)        |                       |
| cotg(x)    | -csc²(x)       |                       |
| sec(x)     | sec(x)·tg(x)   |                       |
| csc(x)     | -csc(x)·cotg(x)|                       |

---

## Funções Trigonométricas Inversas

| f(x)         | f'(x)              | Domínio           |
|--------------|--------------------|-------------------|
| arcsen(x)    | 1/√(1-x²)          | \|x\| < 1         |
| arccos(x)    | -1/√(1-x²)         | \|x\| < 1         |
| arctg(x)     | 1/(1+x²)           | ℝ                 |
| arccotg(x)   | -1/(1+x²)          | ℝ                 |
| arcsec(x)    | 1/(|x|·√(x²-1))    | \|x\| > 1         |
| arccsc(x)    | -1/(|x|·√(x²-1))   | \|x\| > 1         |

---

## Regras de Derivação

| Regra              | Fórmula                                  |
|--------------------|------------------------------------------|
| Constante          | (c·f)' = c·f'                            |
| Soma/Diferença     | (f ± g)' = f' ± g'                       |
| Produto            | (f·g)' = f'·g + f·g'                     |
| Quociente          | (f/g)' = (f'·g - f·g') / g²             |
| Cadeia (Chain Rule)| (f∘g)' = f'(g(x))·g'(x)                 |
