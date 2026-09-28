# Tabela de Integrais

Referência rápida das integrais fundamentais usadas em Cálculo 2.
Todas com constante de integração C omitida na tabela (adicionar sempre ao resultado final).

---

## Funções Potência e Racionais

| f(x)        | ∫f(x)dx               | Observação          |
|-------------|-----------------------|---------------------|
| c           | c·x                   | c = constante       |
| xⁿ          | xⁿ⁺¹/(n+1)            | n ≠ -1              |
| 1/x         | ln\|x\|               | x ≠ 0               |
| 1/x²        | -1/x                  |                     |
| √x          | (2/3)·x^(3/2)         |                     |
| 1/√x        | 2√x                   |                     |

---

## Funções Exponenciais e Logarítmicas

| f(x)        | ∫f(x)dx               | Observação          |
|-------------|-----------------------|---------------------|
| eˣ          | eˣ                    |                     |
| aˣ          | aˣ/ln(a)              | a > 0, a ≠ 1        |
| ln(x)       | x·ln(x) - x           | IBP                 |
| log_a(x)    | x·log_a(x) - x/ln(a)  | IBP                 |

---

## Funções Trigonométricas

| f(x)         | ∫f(x)dx               | Observação          |
|--------------|-----------------------|---------------------|
| sen(x)       | -cos(x)               |                     |
| cos(x)       | sen(x)                |                     |
| tg(x)        | -ln\|cos(x)\|         | = ln\|sec(x)\|      |
| cotg(x)      | ln\|sen(x)\|          |                     |
| sec(x)       | ln\|sec(x)+tg(x)\|    |                     |
| csc(x)       | -ln\|csc(x)+cotg(x)\| |                     |
| sec²(x)      | tg(x)                 |                     |
| csc²(x)      | -cotg(x)              |                     |
| sec(x)tg(x)  | sec(x)                |                     |
| csc(x)cotg(x)| -csc(x)               |                     |
| sen²(x)      | x/2 - sen(2x)/4       | Identidade duplo arco|
| cos²(x)      | x/2 + sen(2x)/4       | Identidade duplo arco|

---

## Funções Trigonométricas Inversas (Arco)

| f(x)              | ∫f(x)dx           | Observação        |
|-------------------|-------------------|-------------------|
| 1/√(1-x²)         | arcsen(x)         | \|x\| < 1         |
| -1/√(1-x²)        | arccos(x)         | \|x\| < 1         |
| 1/(1+x²)          | arctg(x)          |                   |
| 1/(a²+x²)         | (1/a)·arctg(x/a)  | a ≠ 0             |
| 1/√(a²-x²)        | arcsen(x/a)       | \|x\| < a         |

---

## Substituição Trigonométrica — Formas Padrão

| Expressão      | Substituição      | Resultado pós-subst.   |
|----------------|-------------------|------------------------|
| √(a²-x²)       | x = a·sen(θ)      | a·cos(θ)               |
| √(a²+x²)       | x = a·tg(θ)       | a·sec(θ)               |
| √(x²-a²)       | x = a·sec(θ)      | a·tg(θ)                |

---

## Integrais com IBP Comuns

| ∫f(x)dx           | Resultado                    |
|-------------------|------------------------------|
| ∫x·eˣ dx          | eˣ(x-1) + C                  |
| ∫x·sen(x) dx      | sen(x) - x·cos(x) + C        |
| ∫x·cos(x) dx      | cos(x) + x·sen(x) + C        |
| ∫x²·eˣ dx         | eˣ(x²-2x+2) + C              |
| ∫ln(x) dx         | x·ln(x) - x + C              |
| ∫x·ln(x) dx       | (x²/2)·ln(x) - x²/4 + C     |
| ∫eˣ·sen(x) dx     | (eˣ/2)·(sen(x)-cos(x)) + C   |
| ∫eˣ·cos(x) dx     | (eˣ/2)·(sen(x)+cos(x)) + C   |
