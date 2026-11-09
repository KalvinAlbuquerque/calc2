export const PROPERTY_LESSONS = [
  { id: 'orientation', title: 'Inversão dos limites', formula: '\\int_a^b f(x)\\,dx=-\\int_b^a f(x)\\,dx', explanation: 'Trocar os limites muda a orientação e o sinal da integral. A área geométrica da região continua a mesma.' },
  { id: 'addition', title: 'Aditividade', formula: '\\int_a^c f(x)\\,dx=\\int_a^b f(x)\\,dx+\\int_b^c f(x)\\,dx', explanation: 'Dividir o intervalo permite somar as contribuições de suas partes. Aqui, o ponto de divisão fica entre os extremos.' },
  { id: 'linearity', title: 'Linearidade', formula: '\\int_a^b[\\alpha f(x)+\\beta g(x)]\\,dx=\\alpha\\int_a^b f(x)\\,dx+\\beta\\int_a^b g(x)\\,dx', explanation: 'Integrar uma combinação linear equivale a combinar as integrais com os mesmos coeficientes. A propriedade também vale para coeficientes negativos.' },
  { id: 'comparison', title: 'Comparação', formula: 'f(x)\\le g(x)\\implies\\int_a^b f(x)\\,dx\\le\\int_a^b g(x)\\,dx', explanation: 'Se f ≤ g em todo o intervalo e a ≤ b, a integral de f não supera a de g. Neste exemplo, x² ≤ x em [0,1].' },
] as const

export function accumulationAt(x: number) {
  return { area: x ** 3 / 3, derivative: x ** 2 }
}

export function splitIntegral(b: number) {
  return { first: b ** 2 / 2, second: 8 - b ** 2 / 2, total: 8 }
}

export function linearIntegral(alpha: number, beta: number) {
  return 2 * alpha + 2 * beta
}

export function comparisonIntegral(b: number) {
  return { lower: b ** 3 / 3, upper: b ** 2 / 2 }
}

export const RIEMANN_QUESTION = {
  prompt: 'Para f(x) = x² em [0,2], qual expressão representa a soma de Riemann usando extremidades à direita e n partes iguais?',
  options: [
    '\\sum_{i=1}^{n}\\left(\\frac{2i}{n}\\right)^2\\frac{2}{n}',
    '\\sum_{i=1}^{n}\\left(\\frac{i}{n}\\right)^2\\frac{1}{n}',
    '\\sum_{i=0}^{n}\\frac{2i}{n}\\frac{2}{n}',
    '\\lim_{n\\to0}\\sum_{i=1}^{n}x_i^2',
  ],
  correct: 0,
  hints: [
    '',
    'O intervalo mede 2, não 1. Revise tanto a largura Δx quanto o ponto xᵢ.',
    'Precisamos elevar a altura ao quadrado e somar exatamente n retângulos, de i=1 até n.',
    'Para refinar a partição, n cresce sem limite; não tende a zero. A soma também precisa da largura Δx.',
  ],
} as const

export type QuizState = { selected: number | null; submitted: boolean }
export const INITIAL_QUIZ_STATE: QuizState = { selected: null, submitted: false }
export type QuizAction = { type: 'select'; index: number } | { type: 'submit' } | { type: 'reset' }
export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  if (action.type === 'reset') return INITIAL_QUIZ_STATE
  if (action.type === 'select' && !state.submitted && Number.isInteger(action.index) && action.index >= 0 && action.index < RIEMANN_QUESTION.options.length) return { selected: action.index, submitted: false }
  if (action.type === 'submit' && state.selected !== null) return { ...state, submitted: true }
  return state
}
