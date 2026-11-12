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
}
