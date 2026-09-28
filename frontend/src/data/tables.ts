export interface TableRow {
  fx: string        // texto legível
  fx_latex: string  // KaTeX
  result: string
  result_latex: string
  note?: string
}

export const DERIVATIVE_TABLE: TableRow[] = [
  { fx: 'c (constante)', fx_latex: 'c', result: '0', result_latex: '0', note: 'c = constante' },
  { fx: 'x', fx_latex: 'x', result: '1', result_latex: '1' },
  { fx: 'xⁿ', fx_latex: 'x^n', result: 'n·xⁿ⁻¹', result_latex: 'n \\cdot x^{n-1}', note: 'Regra da potência' },
  { fx: '√x', fx_latex: '\\sqrt{x}', result: '1/(2√x)', result_latex: '\\dfrac{1}{2\\sqrt{x}}', note: 'x > 0' },
  { fx: '1/x', fx_latex: '\\dfrac{1}{x}', result: '-1/x²', result_latex: '-\\dfrac{1}{x^2}', note: 'x ≠ 0' },
  { fx: 'eˣ', fx_latex: 'e^x', result: 'eˣ', result_latex: 'e^x' },
  { fx: 'aˣ', fx_latex: 'a^x', result: 'aˣ·ln(a)', result_latex: 'a^x \\cdot \\ln(a)', note: 'a > 0, a ≠ 1' },
  { fx: 'ln(x)', fx_latex: '\\ln(x)', result: '1/x', result_latex: '\\dfrac{1}{x}', note: 'x > 0' },
  { fx: 'logₐ(x)', fx_latex: '\\log_a(x)', result: '1/(x·ln(a))', result_latex: '\\dfrac{1}{x \\cdot \\ln(a)}' },
  { fx: 'sen(x)', fx_latex: '\\sin(x)', result: 'cos(x)', result_latex: '\\cos(x)' },
  { fx: 'cos(x)', fx_latex: '\\cos(x)', result: '-sen(x)', result_latex: '-\\sin(x)' },
  { fx: 'tg(x)', fx_latex: '\\tan(x)', result: 'sec²(x)', result_latex: '\\sec^2(x)' },
  { fx: 'cotg(x)', fx_latex: '\\cot(x)', result: '-csc²(x)', result_latex: '-\\csc^2(x)' },
  { fx: 'sec(x)', fx_latex: '\\sec(x)', result: 'sec(x)·tg(x)', result_latex: '\\sec(x)\\tan(x)' },
  { fx: 'csc(x)', fx_latex: '\\csc(x)', result: '-csc(x)·cotg(x)', result_latex: '-\\csc(x)\\cot(x)' },
  { fx: 'arcsen(x)', fx_latex: '\\arcsin(x)', result: '1/√(1−x²)', result_latex: '\\dfrac{1}{\\sqrt{1-x^2}}', note: '|x| < 1' },
  { fx: 'arccos(x)', fx_latex: '\\arccos(x)', result: '-1/√(1−x²)', result_latex: '-\\dfrac{1}{\\sqrt{1-x^2}}', note: '|x| < 1' },
  { fx: 'arctg(x)', fx_latex: '\\arctan(x)', result: '1/(1+x²)', result_latex: '\\dfrac{1}{1+x^2}' },
]

export const INTEGRAL_TABLE: TableRow[] = [
  { fx: 'c (constante)', fx_latex: 'c', result: 'c·x', result_latex: 'c \\cdot x' },
  { fx: 'xⁿ', fx_latex: 'x^n', result: 'xⁿ⁺¹/(n+1)', result_latex: '\\dfrac{x^{n+1}}{n+1}', note: 'n ≠ −1' },
  { fx: '1/x', fx_latex: '\\dfrac{1}{x}', result: 'ln|x|', result_latex: '\\ln|x|' },
  { fx: 'eˣ', fx_latex: 'e^x', result: 'eˣ', result_latex: 'e^x' },
  { fx: 'aˣ', fx_latex: 'a^x', result: 'aˣ/ln(a)', result_latex: '\\dfrac{a^x}{\\ln(a)}', note: 'a > 0, a ≠ 1' },
  { fx: 'ln(x)', fx_latex: '\\ln(x)', result: 'x·ln(x) − x', result_latex: 'x \\cdot \\ln(x) - x', note: 'IBP' },
  { fx: 'sen(x)', fx_latex: '\\sin(x)', result: '−cos(x)', result_latex: '-\\cos(x)' },
  { fx: 'cos(x)', fx_latex: '\\cos(x)', result: 'sen(x)', result_latex: '\\sin(x)' },
  { fx: 'tg(x)', fx_latex: '\\tan(x)', result: '−ln|cos(x)|', result_latex: '-\\ln|\\cos(x)|' },
  { fx: 'cotg(x)', fx_latex: '\\cot(x)', result: 'ln|sen(x)|', result_latex: '\\ln|\\sin(x)|' },
  { fx: 'sec²(x)', fx_latex: '\\sec^2(x)', result: 'tg(x)', result_latex: '\\tan(x)' },
  { fx: 'csc²(x)', fx_latex: '\\csc^2(x)', result: '−cotg(x)', result_latex: '-\\cot(x)' },
  { fx: 'sec(x)·tg(x)', fx_latex: '\\sec(x)\\tan(x)', result: 'sec(x)', result_latex: '\\sec(x)' },
  { fx: 'sen²(x)', fx_latex: '\\sin^2(x)', result: 'x/2 − sen(2x)/4', result_latex: '\\dfrac{x}{2} - \\dfrac{\\sin(2x)}{4}', note: 'Identidade duplo arco' },
  { fx: 'cos²(x)', fx_latex: '\\cos^2(x)', result: 'x/2 + sen(2x)/4', result_latex: '\\dfrac{x}{2} + \\dfrac{\\sin(2x)}{4}' },
  { fx: '1/√(1−x²)', fx_latex: '\\dfrac{1}{\\sqrt{1-x^2}}', result: 'arcsen(x)', result_latex: '\\arcsin(x)', note: '|x| < 1' },
  { fx: '1/(1+x²)', fx_latex: '\\dfrac{1}{1+x^2}', result: 'arctg(x)', result_latex: '\\arctan(x)' },
  { fx: '1/(a²+x²)', fx_latex: '\\dfrac{1}{a^2+x^2}', result: '(1/a)·arctg(x/a)', result_latex: '\\dfrac{1}{a}\\arctan\\!\\left(\\dfrac{x}{a}\\right)', note: 'a ≠ 0' },
  { fx: 'x·eˣ', fx_latex: 'x \\cdot e^x', result: 'eˣ(x−1)', result_latex: 'e^x(x-1)', note: 'IBP' },
  { fx: 'x·sen(x)', fx_latex: 'x \\cdot \\sin(x)', result: 'sen(x)−x·cos(x)', result_latex: '\\sin(x) - x\\cos(x)', note: 'IBP' },
  { fx: 'x·cos(x)', fx_latex: 'x \\cdot \\cos(x)', result: 'cos(x)+x·sen(x)', result_latex: '\\cos(x) + x\\sin(x)', note: 'IBP' },
]

export const DERIVATIVE_RULES: TableRow[] = [
  { fx: 'Constante múltipla', fx_latex: '(c \\cdot f)\'', result: "c·f'", result_latex: "c \\cdot f'" },
  { fx: 'Soma / Diferença', fx_latex: '(f \\pm g)\'', result: "f' ± g'", result_latex: "f' \\pm g'" },
  { fx: 'Produto', fx_latex: '(f \\cdot g)\'', result: "f'·g + f·g'", result_latex: "f'g + fg'" },
  { fx: 'Quociente', fx_latex: '\\left(\\dfrac{f}{g}\\right)\'', result: "(f'·g − f·g') / g²", result_latex: '\\dfrac{f\'g - fg\'}{g^2}' },
  { fx: 'Cadeia', fx_latex: '(f \\circ g)\'', result: "f'(g(x))·g'(x)", result_latex: "f'(g(x)) \\cdot g'(x)" },
]
