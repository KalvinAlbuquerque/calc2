import type { ApplicationKind, ApplicationRequest, PreparedApplication, PreparedSurface } from '../types/applications'
import type { EvaluationNode, PreparedIntegral } from '../types/solution'

const n = (value: number): EvaluationNode => ({ op: 'number', value: String(value), children: [] })
const x: EvaluationNode = { op: 'variable', value: null, children: [] }
const square: EvaluationNode = { op: 'pow', value: null, children: [x, n(2)] }
const sqrt: EvaluationNode = { op: 'call', value: 'sqrt', children: [x] }
export const APPLICATION_LESSONS: Record<ApplicationKind, { title: string; description: string; formula: string; note: string }> = {
  area: { title: 'Área entre curvas', description: 'Veja qual curva fica acima e divida a região onde elas se encontram.', formula: 'A=\\int_a^b|f(x)-g(x)|\\,dx', note: 'Área é uma medida não negativa. A integral com sinal pode se cancelar quando as curvas trocam de ordem.' },
  volume: { title: 'Volume de revolução', description: 'Gire uma região e acompanhe os raios que formam discos, arruelas ou cascas.', formula: 'V=\\pi\\int_a^b(R^2-r^2)\\,dx', note: 'Eixo horizontal: discos e arruelas. Eixo vertical: cascas, com a região em um único lado do eixo. O cálculo é sempre de uma volta completa.' },
  arc: { title: 'Comprimento de arco', description: 'A derivada descreve a inclinação; a integral acumula pequenos comprimentos.', formula: 'L=\\int_a^b\\sqrt{1+[f\\prime(x)]^2}\\,dx', note: 'Esta versão exige derivada contínua e finita no intervalo fechado. Curvas com tangente vertical nos extremos precisam de outro tratamento.' },
  surface: { title: 'Área de superfície', description: 'Gire somente a curva e meça a superfície lateral que ela descreve.', formula: 'S=2\\pi\\int_a^b r(x)\\sqrt{1+[f\\prime(x)]^2}\\,dx', note: 'O raio é a distância ao eixo. Esta medida inclui somente a superfície lateral gerada por f, sem tampas e sem segunda curva.' },
}
function curve(expression: string, latex: string, tree: EvaluationNode, a: string, b: string): PreparedIntegral {
  return { expression, expression_latex: latex, variable: 'x', lower_bound: a, upper_bound: b, a: Number(a), b: Number(b), tree }
}
function example(kind: ApplicationKind, title: string, f: string, ft: EvaluationNode, g: string, gt: EvaluationNode, a: string, b: string, axis: ApplicationRequest['axis'] = 'horizontal', k = '0') {
  const request: ApplicationRequest = { kind, f, g, a, b, axis, k, annotations: [] }
  const prepared: PreparedApplication = { request, f: curve(f, f==='sqrt(x)'?'\\sqrt{x}':f, ft, a, b), g: curve(g, g, gt, a, b), k: Number(k), annotations: [] }
  return { title, prepared }
}
export const APPLICATION_EXAMPLES = {
  area: [example('area', 'Entre x e x²', 'x', x, 'x^2', square, '0', '1'), example('area', 'Área e cancelamento', 'x', x, '0', n(0), '-1', '1')],
  volume: [example('volume', 'Discos de √x', 'sqrt(x)', sqrt, '0', n(0), '0', '4'), example('volume', 'Arruelas', '2', n(2), '1', n(1), '0', '1'), example('volume', 'Cascas de x', 'x', x, '0', n(0), '0', '1', 'vertical'), example('volume', 'Região atravessa o eixo', '1', n(1), '-1', n(-1), '0', '1')],
  arc: [example('arc', 'Segmento inclinado', 'x', x, '0', n(0), '0', '1'), example('arc', 'Parábola', 'x^2', square, '0', n(0), '0', '1')],
  surface: [example('surface', 'Cilindro sem tampas', '1', n(1), '0', n(0), '0', '2'), example('surface', 'Cone sem base', 'x', x, '0', n(0), '0', '1')],
}
export const INITIAL_SURFACE: PreparedSurface = {
  request: { expression: 'x^2+y^2', x_min: '-1', x_max: '1', y_min: '-1', y_max: '1' },
  expression_latex: 'x^2+y^2', bounds: [[-1, 1], [-1, 1]],
  tree: { op: 'add', value: null, children: [square, { op: 'pow', value: null, children: [{ op: 'variable', value: 'y', children: [] }, n(2)] }] },
  gradient_x_latex: '2 x', gradient_y_latex: '2 y',
}

const surfaceY: EvaluationNode = { op: 'variable', value: 'y', children: [] }
const ySquared: EvaluationNode = { op: 'pow', value: null, children: [surfaceY, n(2)] }
const sum = (...children: EvaluationNode[]): EvaluationNode => ({ op: 'add', value: null, children })
const product = (...children: EvaluationNode[]): EvaluationNode => ({ op: 'mul', value: null, children })
const call = (value: string, child: EvaluationNode): EvaluationNode => ({ op: 'call', value, children: [child] })
const doubleWell = surfaceExample('(x^2-1)^2+y^2', '(x^2-1)^2+y^2',
  sum({ op: 'pow', value: null, children: [sum(square, n(-1)), n(2)] }, ySquared), '4x(x^2-1)', '2y')
doubleWell.bounds = [[-1.8, 1.8], [-1.5, 1.5]]
doubleWell.request = { ...doubleWell.request, x_min: '-1.8', x_max: '1.8', y_min: '-1.5', y_max: '1.5' }

function surfaceExample(expression: string, expression_latex: string, tree: EvaluationNode, gradient_x_latex: string, gradient_y_latex: string): PreparedSurface {
  return { ...INITIAL_SURFACE, request: { ...INITIAL_SURFACE.request, expression }, expression_latex, tree, gradient_x_latex, gradient_y_latex }
}

/**
 * Critical points inside each example domain, found by solving grad f = 0 by hand and
 * classified with the second-derivative test D = f_xx f_yy - f_xy^2 (verified in tests).
 */
export interface CriticalPoint { x: number; y: number; z: number; kind: 'mínimo local' | 'máximo local' | 'ponto de sela' }

export const SURFACE_EXAMPLES = [
  { label: 'Paraboloide', prepared: INITIAL_SURFACE, level: .5, observation: 'Aumente z e observe os círculos crescerem. Nos níveis mais altos, o domínio recorta os círculos.',
    critical: [{ x: 0, y: 0, z: 0, kind: 'mínimo local' }] as CriticalPoint[], walkLevel: true },
  { label: 'Sela', prepared: surfaceExample('x^2-y^2', 'x^2-y^2', sum(square, product(n(-1), ySquared)), '2x', '-2y'), level: 0,
    observation: 'Veja o corte antes e depois de z = 0. Em que direção os ramos abrem?', animation: { levels: [-.65, 0, .65] as const, criticalNote: 'Em z = 0, aparecem as retas y = x e y = −x.' },
    critical: [{ x: 0, y: 0, z: 0, kind: 'ponto de sela' }] as CriticalPoint[] },
  { label: 'Dois anéis viram um', prepared: doubleWell, level: .4,
    observation: 'Comece com dois contornos separados. Em que altura eles se encontram?', animation: { levels: [.4, 1, 1.6] as const, criticalNote: 'Em z = 1, os contornos se encontram na origem e formam um oito.' },
    critical: [{ x: -1, y: 0, z: 0, kind: 'mínimo local' }, { x: 1, y: 0, z: 0, kind: 'mínimo local' }, { x: 0, y: 0, z: 1, kind: 'ponto de sela' }] as CriticalPoint[] },
  { label: 'Ondas', prepared: surfaceExample('sin(x)*cos(y)', '\\sin(x)\\cos(y)', product(call('sin', x), call('cos', surfaceY)), '\\cos(x)\\cos(y)', '-\\sin(x)\\sin(y)'), level: 0, observation: 'Em z = 0, o corte passa por x = 0. Mova o plano para comparar níveis positivos e negativos.',
    critical: [] as CriticalPoint[] },
]
