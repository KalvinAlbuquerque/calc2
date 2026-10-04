export interface TableRow {
  fx: string
  fx_latex: string
  result: string
  result_latex: string
  note?: string
  group?: string
}

export const DERIVATIVE_TABLE: TableRow[] = [
  { group: 'Algébricas', fx: 'c (constante)', fx_latex: 'c', result: '0', result_latex: '0', note: 'c constante' },
  { group: 'Algébricas', fx: 'x', fx_latex: 'x', result: '1', result_latex: '1' },
  { group: 'Algébricas', fx: 'xⁿ', fx_latex: 'x^n', result: 'n·xⁿ⁻¹', result_latex: 'n x^{n-1}', note: 'Regra da potência' },
  { group: 'Algébricas', fx: '√x', fx_latex: '\\sqrt{x}', result: '1/(2√x)', result_latex: '\\frac{1}{2\\sqrt{x}}', note: 'x > 0' },
  { group: 'Algébricas', fx: '1/x', fx_latex: '\\frac{1}{x}', result: '-1/x²', result_latex: '-\\frac{1}{x^2}', note: 'x ≠ 0' },
  { group: 'Exponenciais e Logarítmicas', fx: 'eˣ', fx_latex: 'e^x', result: 'eˣ', result_latex: 'e^x' },
  { group: 'Exponenciais e Logarítmicas', fx: 'aˣ', fx_latex: 'a^x', result: 'aˣ·ln(a)', result_latex: 'a^x \\ln(a)', note: 'a > 0, a ≠ 1' },
  { group: 'Exponenciais e Logarítmicas', fx: 'ln(x)', fx_latex: '\\ln(x)', result: '1/x', result_latex: '\\frac{1}{x}', note: 'x > 0' },
  { group: 'Exponenciais e Logarítmicas', fx: 'logₐ(x)', fx_latex: '\\log_a(x)', result: '1/(x·ln(a))', result_latex: '\\frac{1}{x \\ln(a)}' },
  { group: 'Trigonométricas', fx: 'sen(x)', fx_latex: '\\sin(x)', result: 'cos(x)', result_latex: '\\cos(x)' },
  { group: 'Trigonométricas', fx: 'cos(x)', fx_latex: '\\cos(x)', result: '-sen(x)', result_latex: '-\\sin(x)' },
  { group: 'Trigonométricas', fx: 'tg(x)', fx_latex: '\\tan(x)', result: 'sec²(x)', result_latex: '\\sec^2(x)' },
  { group: 'Trigonométricas', fx: 'cotg(x)', fx_latex: '\\cot(x)', result: '-csc²(x)', result_latex: '-\\csc^2(x)' },
  { group: 'Trigonométricas', fx: 'sec(x)', fx_latex: '\\sec(x)', result: 'sec(x)·tg(x)', result_latex: '\\sec(x)\\tan(x)' },
  { group: 'Trigonométricas', fx: 'csc(x)', fx_latex: '\\csc(x)', result: '-csc(x)·cotg(x)', result_latex: '-\\csc(x)\\cot(x)' },
  { group: 'Trigonométricas Inversas', fx: 'arcsen(x)', fx_latex: '\\arcsin(x)', result: '1/√(1−x²)', result_latex: '\\frac{1}{\\sqrt{1-x^2}}', note: '|x| < 1' },
  { group: 'Trigonométricas Inversas', fx: 'arccos(x)', fx_latex: '\\arccos(x)', result: '-1/√(1−x²)', result_latex: '-\\frac{1}{\\sqrt{1-x^2}}', note: '|x| < 1' },
  { group: 'Trigonométricas Inversas', fx: 'arctg(x)', fx_latex: '\\arctan(x)', result: '1/(1+x²)', result_latex: '\\frac{1}{1+x^2}' },
]

export const INTEGRAL_TABLE: TableRow[] = [
  { group: 'Potências e Racionais', fx: 'c (constante)', fx_latex: 'c', result: 'c·x', result_latex: 'cx' },
  { group: 'Potências e Racionais', fx: 'xⁿ', fx_latex: 'x^n', result: 'xⁿ⁺¹/(n+1)', result_latex: '\\frac{x^{n+1}}{n+1}', note: 'n ≠ −1' },
  { group: 'Potências e Racionais', fx: '1/x', fx_latex: '\\frac{1}{x}', result: 'ln|x|', result_latex: '\\ln|x|' },
  { group: 'Exponenciais e Logarítmicas', fx: 'eˣ', fx_latex: 'e^x', result: 'eˣ', result_latex: 'e^x' },
  { group: 'Exponenciais e Logarítmicas', fx: 'aˣ', fx_latex: 'a^x', result: 'aˣ/ln(a)', result_latex: '\\frac{a^x}{\\ln(a)}', note: 'a > 0, a ≠ 1' },
  { group: 'Exponenciais e Logarítmicas', fx: 'ln(x)', fx_latex: '\\ln(x)', result: 'x·ln(x) − x', result_latex: 'x\\ln(x) - x', note: 'IBP' },
  { group: 'Trigonométricas', fx: 'sen(x)', fx_latex: '\\sin(x)', result: '−cos(x)', result_latex: '-\\cos(x)' },
  { group: 'Trigonométricas', fx: 'cos(x)', fx_latex: '\\cos(x)', result: 'sen(x)', result_latex: '\\sin(x)' },
  { group: 'Trigonométricas', fx: 'tg(x)', fx_latex: '\\tan(x)', result: '−ln|cos(x)|', result_latex: '-\\ln|\\cos(x)|' },
  { group: 'Trigonométricas', fx: 'cotg(x)', fx_latex: '\\cot(x)', result: 'ln|sen(x)|', result_latex: '\\ln|\\sin(x)|' },
  { group: 'Trigonométricas', fx: 'sec²(x)', fx_latex: '\\sec^2(x)', result: 'tg(x)', result_latex: '\\tan(x)' },
  { group: 'Trigonométricas', fx: 'csc²(x)', fx_latex: '\\csc^2(x)', result: '−cotg(x)', result_latex: '-\\cot(x)' },
  { group: 'Trigonométricas', fx: 'sec(x)·tg(x)', fx_latex: '\\sec(x)\\tan(x)', result: 'sec(x)', result_latex: '\\sec(x)' },
  { group: 'Trigonométricas', fx: 'sen²(x)', fx_latex: '\\sin^2(x)', result: 'x/2 − sen(2x)/4', result_latex: '\\frac{x}{2} - \\frac{\\sin(2x)}{4}', note: 'duplo arco' },
  { group: 'Trigonométricas', fx: 'cos²(x)', fx_latex: '\\cos^2(x)', result: 'x/2 + sen(2x)/4', result_latex: '\\frac{x}{2} + \\frac{\\sin(2x)}{4}', note: 'duplo arco' },
  { group: 'Trigonométricas Inversas', fx: '1/√(1−x²)', fx_latex: '\\frac{1}{\\sqrt{1-x^2}}', result: 'arcsen(x)', result_latex: '\\arcsin(x)', note: '|x| < 1' },
  { group: 'Trigonométricas Inversas', fx: '1/(1+x²)', fx_latex: '\\frac{1}{1+x^2}', result: 'arctg(x)', result_latex: '\\arctan(x)' },
  { group: 'Trigonométricas Inversas', fx: '1/(a²+x²)', fx_latex: '\\frac{1}{a^2+x^2}', result: '(1/a)·arctg(x/a)', result_latex: '\\frac{1}{a}\\arctan\\!\\left(\\frac{x}{a}\\right)', note: 'a ≠ 0' },
]

export const DERIVATIVE_RULES: TableRow[] = [
  { fx: 'Constante múltipla', fx_latex: "(c \\cdot f)'", result: "c·f'", result_latex: "c \\cdot f'" },
  { fx: 'Soma / Diferença',   fx_latex: "(f \\pm g)'",   result: "f' ± g'", result_latex: "f' \\pm g'" },
  { fx: 'Produto',             fx_latex: "(f \\cdot g)'", result: "f'·g + f·g'", result_latex: "f'g + fg'" },
  { fx: 'Quociente', fx_latex: "\\left(\\frac{f}{g}\\right)'", result: "(f'·g − f·g') / g²", result_latex: '\\frac{f\'g - fg\'}{g^2}' },
  { fx: 'Cadeia',              fx_latex: "(f \\circ g)'", result: "f'(g(x))·g'(x)", result_latex: "f'(g(x)) \\cdot g'(x)" },
]
