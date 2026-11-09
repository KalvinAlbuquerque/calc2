export type RiemannMethod = 'left' | 'mid' | 'right'

export const RIEMANN_EXAMPLES = [
  { id: 'quadratic', name: 'Parábola crescente', latex: 'x^2', a: 0, b: 2, exact: 8 / 3, exactLatex: '\\frac{8}{3}', fn: (x: number) => x * x },
  { id: 'sine', name: 'Arco senoidal', latex: '\\sin(x)', a: 0, b: Math.PI, exact: 2, exactLatex: '2', fn: (x: number) => Math.sin(x) },
  { id: 'sqrt', name: 'Raiz crescente', latex: '\\sqrt{x}', a: 0, b: 4, exact: 16 / 3, exactLatex: '\\frac{16}{3}', fn: (x: number) => Math.sqrt(x) },
  { id: 'triangle', name: 'Região triangular', latex: '2-|x-2|', a: 0, b: 4, exact: 4, exactLatex: '4', fn: (x: number) => 2 - Math.abs(x - 2) },
  { id: 'semicircle', name: 'Semicírculo', latex: '\\sqrt{4-(x-2)^2}', a: 0, b: 4, exact: 2 * Math.PI, exactLatex: '2\\pi', fn: (x: number) => Math.sqrt(Math.max(0, 4 - (x - 2) ** 2)) },
  { id: 'decreasing', name: 'Parábola decrescente', latex: '(3-x)^2', a: 0, b: 3, exact: 9, exactLatex: '9', fn: (x: number) => (3 - x) ** 2 },
] as const

export type RiemannExample = (typeof RIEMANN_EXAMPLES)[number]

export interface PlotFunction {
  id: string
  name: string
  latex: string
  a: number
  b: number
  fn: (x: number) => number
  exact?: number
}

const SYMBOLIC_EXPRESSIONS: Record<RiemannExample['id'], string> = {
  quadratic: 'x**2', sine: 'sin(x)', sqrt: 'sqrt(x)', triangle: '2-Abs(x-2)',
  semicircle: 'sqrt(4-(x-2)**2)', decreasing: '(3-x)**2',
}

export function definiteRequestFor(example: RiemannExample) {
  return { expression: SYMBOLIC_EXPRESSIONS[example.id], variable: 'x',
    lower_bound: String(example.a), upper_bound: example.id === 'sine' ? 'pi' : String(example.b) }
}

export function riemannSum(example: PlotFunction, count: number, method: RiemannMethod) {
  if (!Number.isInteger(count) || count < 2 || count > 1000) throw new RangeError('Use de 2 a 1.000 retângulos.')
  const dx = (example.b - example.a) / count
  const offset = method === 'left' ? 0 : method === 'right' ? 1 : 0.5
  const rectangles = Array.from({ length: count }, (_, i) => {
    const x = example.a + (example.b - example.a) * (i / count)
    const sampleX = example.a + (example.b - example.a) * ((i + offset) / count)
    const y = example.fn(sampleX)
    if (!Number.isFinite(y)) throw new RangeError('A função não pode ser avaliada como número real finito nesta partição.')
    return { x, sampleX, y }
  })
  const sum = rectangles.reduce((total, rect) => total + rect.y * dx, 0)
  if (!Number.isFinite(sum)) throw new RangeError('A soma ultrapassa a precisão numérica disponível. Use outro intervalo.')
  return { dx, rectangles, sum, error: example.exact === undefined ? null : Math.abs(sum - example.exact) }
}

export function formatNumber(value: number) {
  if (value !== 0 && Math.abs(value) < 0.00001) return value.toExponential(2).replace('.', ',')
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 5 })
}
